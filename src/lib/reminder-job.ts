import "server-only";
import { getDictionary } from "@/i18n";
import { defaultLocale, hasLocale, href, type Locale } from "@/i18n/config";
import { db } from "@/lib/db";
import { daysUntil, rollForward, utcToday } from "@/lib/documents";
import { sendEmail } from "@/lib/email";
import { appUrl } from "@/lib/env";
import { fill, formatDate, formatDaysLeft } from "@/lib/format";
import { dueReminder, effectiveOffsets, subjectKind, type DueReminder } from "@/lib/reminders";

const DAY_MS = 86_400_000;
/** Longest selectable lead time is 180 days. Nothing further out can be due. */
const HORIZON_DAYS = 181;

type DueItem = {
  documentId: string;
  title: string;
  holderName: string | null;
  expiresOn: Date;
  daysLeft: number;
  trial: boolean;
  subscription: boolean;
  due: DueReminder;
};

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
}

function compose(locale: Locale, name: string, items: DueItem[]) {
  const t = getDictionary(locale).reminderEmail;
  const vaultUrl = `${appUrl}${href(locale, "/vault")}`;
  const settingsUrl = `${appUrl}${href(locale, "/settings")}`;

  const lines = items.map((item) => {
    const label = item.holderName ? `${item.title} (${item.holderName})` : item.title;
    return {
      label,
      detail: fill(item.trial ? t.trialLine : item.subscription ? t.paymentLine : t.line, {
        date: formatDate(item.expiresOn, locale),
        when: formatDaysLeft(item.daysLeft, locale),
      }),
    };
  });

  const first = items[0];
  const kind = subjectKind(items);
  const templates = {
    one: t.subjectOne,
    onePayment: t.subjectOnePayment,
    oneTrial: t.subjectOneTrial,
    many: t.subjectMany,
    manyMixed: t.subjectManyMixed,
  } as const;
  const subject = fill(templates[kind], {
    title: first?.title ?? "",
    when: first ? formatDaysLeft(first.daysLeft, locale) : "",
    count: items.length,
  });
  const intro = kind === "many" || kind === "one" ? t.intro : t.introMixed;

  const greeting = fill(t.greeting, { name });
  const text = [
    greeting,
    "",
    intro,
    "",
    ...lines.map((line) => `• ${line.label}: ${line.detail}`),
    "",
    `${t.open}: ${vaultUrl}`,
    "",
    `${t.footer} ${settingsUrl}`,
  ].join("\n");

  const html = [
    `<p>${escapeHtml(greeting)}</p>`,
    `<p>${escapeHtml(intro)}</p>`,
    "<ul>",
    ...lines.map((line) => `<li><strong>${escapeHtml(line.label)}</strong>: ${escapeHtml(line.detail)}</li>`),
    "</ul>",
    `<p><a href="${vaultUrl}">${escapeHtml(t.open)}</a></p>`,
    `<p><small>${escapeHtml(t.footer)} <a href="${settingsUrl}">${escapeHtml(settingsUrl)}</a></small></p>`,
  ].join("\n");

  return { subject, text, html };
}

export type ReminderRunResult = {
  /** Documents inside the reminder horizon that were looked at. */
  checked: number;
  /** Digest emails that went out (or were printed, in development). */
  emails: number;
  /** Documents covered by those emails. */
  reminders: number;
  /** Users whose email failed. Nothing is logged for them, so the next run retries. */
  failed: number;
};

/**
 * The daily job behind /api/cron/reminders.
 *
 * One digest per user per run. A reminder is recorded only after its
 * email was handed to the provider, and the unique key on ReminderLog
 * makes a second run on the same day a no-op.
 */
export async function sendDueReminders(now: Date = new Date()): Promise<ReminderRunResult> {
  const today = utcToday(now);
  const horizon = new Date(today.getTime() + HORIZON_DAYS * DAY_MS);

  // Recurring subscriptions whose renewal date has passed move on to
  // their next period, so they keep producing reminders without the user
  // touching them.
  const lapsed = await db.document.findMany({
    where: { archivedAt: null, recurrence: { not: "NONE" }, expiresOn: { lt: today } },
    select: { id: true, expiresOn: true, recurrence: true },
  });
  for (const item of lapsed) {
    await db.document.update({
      where: { id: item.id },
      // The first charge has happened: whatever was a trial is now paid.
      data: { expiresOn: rollForward(item.expiresOn, item.recurrence, today), trial: false },
    });
  }

  const documents = await db.document.findMany({
    where: { archivedAt: null, expiresOn: { gte: today, lte: horizon } },
    orderBy: { expiresOn: "asc" },
    select: {
      id: true,
      title: true,
      type: true,
      holderName: true,
      expiresOn: true,
      trial: true,
      reminderOffsets: true,
      reminders: { select: { offsetDays: true, expiresOn: true } },
      user: { select: { id: true, email: true, name: true, locale: true, reminderOffsets: true } },
    },
  });

  const byUser = new Map<string, { user: (typeof documents)[number]["user"]; items: DueItem[] }>();

  for (const document of documents) {
    const daysLeft = daysUntil(document.expiresOn, today);
    // Only reminders for the current expiry date count. A renewed
    // document (new date) starts with a clean slate.
    const sent = document.reminders
      .filter((reminder) => reminder.expiresOn.getTime() === document.expiresOn.getTime())
      .map((reminder) => reminder.offsetDays);
    const due = dueReminder(
      daysLeft,
      effectiveOffsets(document.reminderOffsets, document.user.reminderOffsets),
      sent,
    );
    if (!due) continue;

    const group = byUser.get(document.user.id) ?? { user: document.user, items: [] };
    group.items.push({
      documentId: document.id,
      title: document.title,
      holderName: document.holderName,
      expiresOn: document.expiresOn,
      daysLeft,
      trial: document.trial,
      subscription: document.type === "SUBSCRIPTION",
      due,
    });
    byUser.set(document.user.id, group);
  }

  const result: ReminderRunResult = { checked: documents.length, emails: 0, reminders: 0, failed: 0 };

  for (const { user, items } of byUser.values()) {
    const locale = hasLocale(user.locale) ? user.locale : defaultLocale;
    const message = compose(locale, user.name, items);

    let handedOff = false;
    try {
      const outcome = await sendEmail({ to: user.email, ...message });
      handedOff = outcome.delivered || outcome.simulated;
    } catch (error) {
      console.error(`[reminders] Email failed for user ${user.id}:`, error);
    }
    if (!handedOff) {
      result.failed += 1;
      continue;
    }

    await db.$transaction([
      db.reminderLog.createMany({
        data: items.flatMap((item) =>
          [item.due.offsetDays, ...item.due.skipped].map((offsetDays) => ({
            documentId: item.documentId,
            offsetDays,
            expiresOn: item.expiresOn,
            skipped: offsetDays !== item.due.offsetDays,
          })),
        ),
        skipDuplicates: true,
      }),
      db.usageEvent.createMany({
        data: items.map((item) => ({
          userId: user.id,
          type: "REMINDER_SENT" as const,
          documentId: item.documentId,
        })),
      }),
    ]);

    result.emails += 1;
    result.reminders += items.length;
  }

  return result;
}
