import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DeleteDocument } from "@/components/delete-document";
import { DocumentForm } from "@/components/document-form";
import { ExpiryBadge } from "@/components/expiry-badge";
import { ScanPreview } from "@/components/scan-preview";
import { CardSkeleton } from "@/components/skeleton";
import { getDictionary, type Dictionary, type Locale } from "@/i18n";
import { href } from "@/i18n/config";
import { currentLocale } from "@/i18n/server";
import { getAccount, getDocument } from "@/lib/data";
import { daysUntil, toIsoDate, utcToday } from "@/lib/documents";
import { fill, formatDate } from "@/lib/format";
import { effectiveOffsets } from "@/lib/reminders";
import { requireUser } from "@/lib/session";

type Props = PageProps<"/[lang]/vault/[id]">;

const DAY_MS = 86_400_000;

export async function generateMetadata(): Promise<Metadata> {
  return { title: getDictionary(await currentLocale()).vault.title };
}

const card = "flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6";

async function DocumentContent({ id, locale, dict }: { id: string; locale: Locale; dict: Dictionary }) {
  const user = await requireUser(locale);
  const [document, account] = await Promise.all([getDocument(user.id, id), getAccount(user.id)]);
  if (!document) notFound();

  const t = dict.detail;
  const today = utcToday();
  const daysLeft = daysUntil(document.expiresOn, today);

  const sentOffsets = new Set(
    document.reminders
      // "Sent" means an email really went out for that lead time.
      .filter((reminder) => !reminder.skipped && reminder.expiresOn.getTime() === document.expiresOn.getTime())
      .map((reminder) => reminder.offsetDays),
  );
  const schedule = effectiveOffsets(document.reminderOffsets, account.reminderOffsets).map((offset) => {
    const date = new Date(document.expiresOn.getTime() - offset * DAY_MS);
    const status = sentOffsets.has(offset) ? "sent" : date.getTime() < today.getTime() ? "passed" : "scheduled";
    return { offset, date, status } as const;
  });

  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl font-medium">{document.title}</h1>
        <p className="flex flex-wrap items-center gap-3 text-base text-ink-muted">
          <span>
            {t.expires} <span className="figure text-ink">{formatDate(document.expiresOn, locale)}</span>
          </span>
          <ExpiryBadge daysLeft={daysLeft} locale={locale} expiredLabel={dict.documents.expired} />
        </p>
      </header>

      <section className={card}>
        <h2 className="label">{t.remindersTitle}</h2>
        <p className="text-sm text-ink-muted">{t.remindersLead}</p>
        <ul className="flex flex-col gap-2">
          {schedule.map(({ offset, date, status }) => (
            <li key={offset} className="flex items-baseline justify-between gap-4 text-sm">
              <span className="flex flex-wrap items-baseline gap-x-2 text-ink">
                {offset === 1 ? t.dayOne : fill(t.days, { days: offset })}
                <span className="figure whitespace-nowrap text-ink-muted">{formatDate(date, locale)}</span>
              </span>
              <span
                className={`figure text-xs ${
                  status === "sent" ? "text-ok" : status === "passed" ? "text-ink-faint" : "text-ink-muted"
                }`}
              >
                {t[status]}
              </span>
            </li>
          ))}
        </ul>
      </section>

      <section className={card}>
        <h2 className="label">{t.scanTitle}</h2>
        {document.source === "SCAN" ? (
          <ScanPreview
            documentId={document.id}
            alt={fill(t.scanAlt, { title: document.title })}
            missingText={t.scanMissing}
          />
        ) : (
          <p className="text-sm text-ink-muted">{t.scanNone}</p>
        )}
      </section>

      <section className={card}>
        <h2 className="label">{t.editTitle}</h2>
        <p className="text-sm text-ink-muted">{t.renewHint}</p>
        <DocumentForm
          locale={locale}
          t={dict.documents}
          documentId={document.id}
          source={document.source}
          reminders={{ defaults: account.reminderOffsets, custom: document.reminderOffsets }}
          initial={{
            type: document.type,
            title: document.title,
            holderName: document.holderName ?? "",
            expiresOn: toIsoDate(document.expiresOn),
          }}
        />
      </section>

      <section className={card}>
        <h2 className="label">{t.deleteTitle}</h2>
        <p className="text-sm text-ink-muted">{t.deleteBody}</p>
        <DeleteDocument
          documentId={document.id}
          locale={locale}
          label={t.deleteCta}
          confirmLabel={t.deleteConfirm}
          cancelLabel={dict.common.cancel}
        />
      </section>
    </div>
  );
}

async function DocumentLoader({ params, locale, dict }: { params: Props["params"]; locale: Locale; dict: Dictionary }) {
  const { id } = await params;
  return <DocumentContent id={id} locale={locale} dict={dict} />;
}

export default async function DocumentPage({ params }: Props) {
  // Only the locale is known at build time. The document id is read
  // inside the Suspense boundary so the shell stays static.
  const locale = await currentLocale();
  const dict = getDictionary(locale);

  return (
    <div className="flex flex-col gap-6">
      <Link
        href={href(locale, "/vault")}
        className="self-start text-sm text-ink-muted underline underline-offset-4 transition-colors duration-300 ease-settle hover:text-ink"
      >
        {dict.detail.back}
      </Link>
      <Suspense fallback={<CardSkeleton label={dict.common.loading} />}>
        <DocumentLoader params={params} locale={locale} dict={dict} />
      </Suspense>
    </div>
  );
}
