"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDictionary } from "@/i18n";
import { href, locales } from "@/i18n/config";
import { countDocuments, getAccount } from "@/lib/data";
import { db } from "@/lib/db";
import {
  currencies,
  documentTypes,
  FREE_DOCUMENT_LIMIT,
  isPremium,
  parseAmount,
  parseIsoDate,
  recurrences,
  REMINDER_OFFSET_CHOICES,
  TRIAL_REMINDER_OFFSETS,
  type RecurrenceKind,
} from "@/lib/documents";
import { localeFrom, text, type FormState } from "@/lib/form-state";
import { requireUser } from "@/lib/session";

export type DocumentFormState = FormState & {
  /** Set after a successful create, so the client can file the scan under it. */
  documentId?: string;
  /** True when the free plan limit blocked the save. */
  limitReached?: boolean;
};

const fields = z.object({
  type: z.enum(documentTypes),
  title: z.string().trim().min(1).max(120),
  holderName: z.string().trim().max(80),
  notes: z.string().trim().max(2000),
  expiresOn: z.string(),
});

type DocumentData = {
  type: (typeof documentTypes)[number];
  title: string;
  holderName: string | null;
  notes: string | null;
  expiresOn: Date;
  folderId: string | null;
  amountCents: number | null;
  currency: string | null;
  recurrence: RecurrenceKind;
  trial: boolean;
};

type Parsed = { ok: true; data: DocumentData } | { ok: false; state: DocumentFormState };

async function parseDocument(formData: FormData, userId: string): Promise<Parsed> {
  const t = getDictionary(localeFrom(formData)).documents;
  const values = {
    type: text(formData, "type"),
    title: text(formData, "title"),
    holderName: text(formData, "holderName"),
    notes: text(formData, "notes"),
    expiresOn: text(formData, "expiresOn"),
  };

  const parsed = fields.safeParse(values);
  const expiresOn = parseIsoDate(values.expiresOn);
  const fieldErrors: Record<string, string> = {};

  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0]);
      if (field === "title") fieldErrors.title = t.errors.titleRequired;
      if (field === "type") fieldErrors.type = t.errors.typeRequired;
      if (field === "holderName") fieldErrors.holderName = t.errors.holderTooLong;
      if (field === "notes") fieldErrors.notes = t.errors.notesTooLong;
    }
  }
  if (!expiresOn || expiresOn.getUTCFullYear() < 2000 || expiresOn.getUTCFullYear() > 2100) {
    fieldErrors.expiresOn = t.errors.dateRequired;
  }

  // Cost and renewal cycle only apply to subscriptions.
  const isSubscription = values.type === "SUBSCRIPTION";
  const rawAmount = text(formData, "amount");
  const amountCents = isSubscription && rawAmount.trim() ? parseAmount(rawAmount) : null;
  if (isSubscription && rawAmount.trim() && amountCents === null) {
    fieldErrors.amount = t.errors.amountInvalid;
  }
  const currency = currencies.find((code) => code === text(formData, "currency")) ?? "EUR";
  const recurrence = isSubscription
    ? (recurrences.find((kind) => kind === text(formData, "recurrence")) ?? "NONE")
    : "NONE";

  // A folder id from the form is only accepted if the folder is the user's own.
  const rawFolder = text(formData, "folderId");
  let folderId: string | null = null;
  if (rawFolder) {
    const folder = await db.folder.findFirst({ where: { id: rawFolder, userId }, select: { id: true } });
    folderId = folder?.id ?? null;
  }

  if (!parsed.success || !expiresOn || Object.keys(fieldErrors).length > 0) {
    return { ok: false, state: { fieldErrors, values } };
  }

  return {
    ok: true,
    data: {
      type: parsed.data.type,
      title: parsed.data.title,
      holderName: parsed.data.holderName || null,
      notes: parsed.data.notes || null,
      expiresOn,
      folderId,
      amountCents,
      currency: amountCents === null ? null : currency,
      recurrence,
      trial: isSubscription && text(formData, "trial") === "on",
    },
  };
}

function revalidateVault() {
  for (const locale of locales) revalidatePath(`/${locale}/vault`, "layout");
}

export async function createDocumentAction(
  _prev: DocumentFormState,
  formData: FormData,
): Promise<DocumentFormState> {
  const user = await requireUser();
  const t = getDictionary(localeFrom(formData)).documents;

  const parsed = await parseDocument(formData, user.id);
  if (!parsed.ok) return parsed.state;

  // The paywall lives here, on the server. The UI only mirrors it.
  const [account, count] = await Promise.all([getAccount(user.id), countDocuments(user.id)]);
  if (!isPremium(account.premiumUntil) && count >= FREE_DOCUMENT_LIMIT) {
    return { limitReached: true, message: t.errors.limitReached };
  }

  const source = text(formData, "source") === "SCAN" ? "SCAN" : "MANUAL";
  const document = await db.document.create({
    // A trial ends in a charge: remind shortly before it, not months ahead.
    data: {
      ...parsed.data,
      userId: user.id,
      source,
      reminderOffsets: parsed.data.trial ? [...TRIAL_REMINDER_OFFSETS] : [],
    },
    select: { id: true },
  });

  await db.usageEvent.createMany({
    data: [
      ...(source === "SCAN"
        ? [{ userId: user.id, type: "SCAN_CONFIRMED" as const, documentId: document.id }]
        : []),
      { userId: user.id, type: "DOC_CREATED" as const, documentId: document.id },
    ],
  });

  // No revalidation here on purpose. It would re-render the scan screen
  // this action was called from and reset it before the client has
  // stored the photo and moved on. The vault is rendered per request, so
  // the navigation that follows loads the new list anyway.
  return { ok: true, documentId: document.id };
}

export async function updateDocumentAction(
  _prev: DocumentFormState,
  formData: FormData,
): Promise<DocumentFormState> {
  const user = await requireUser();
  const t = getDictionary(localeFrom(formData)).documents;
  const id = text(formData, "id");

  const parsed = await parseDocument(formData, user.id);
  if (!parsed.ok) return parsed.state;

  // Scoped to the owner: updating someone else's id matches zero rows.
  const existing = await db.document.findFirst({
    where: { id, userId: user.id, archivedAt: null },
    select: { expiresOn: true },
  });
  if (!existing) return { message: t.errors.notFound };

  const offsets = formData
    .getAll("reminderOffsets")
    .map((value) => Number(value))
    .filter((value) => (REMINDER_OFFSET_CHOICES as readonly number[]).includes(value));
  const customOffsets =
    text(formData, "customReminders") === "on"
      ? [...new Set(offsets)]
      : parsed.data.trial
        ? [...TRIAL_REMINDER_OFFSETS]
        : [];

  await db.document.update({
    where: { id },
    data: { ...parsed.data, reminderOffsets: customOffsets },
  });

  if (parsed.data.expiresOn.getTime() > existing.expiresOn.getTime()) {
    await db.usageEvent.create({ data: { userId: user.id, type: "DOC_RENEWED", documentId: id } });
  }

  revalidateVault();
  return { ok: true, message: t.saved };
}

export async function deleteDocumentAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const locale = localeFrom(formData);
  const id = text(formData, "id");

  await db.document.deleteMany({ where: { id, userId: user.id } });

  revalidateVault();
  redirect(href(locale, "/vault"));
}

/** Retention signal: the user pointed the camera at something. */
export async function trackScanStartedAction(): Promise<void> {
  const user = await requireUser();
  await db.usageEvent.create({ data: { userId: user.id, type: "SCAN_STARTED" } });
}
