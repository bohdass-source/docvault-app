/**
 * Shared, client-safe document constants and date helpers.
 * Mirrors the DocumentType enum in prisma/schema.prisma.
 */
export const documentTypes = [
  "PASSPORT",
  "ID_CARD",
  "DRIVER_LICENSE",
  "VISA",
  "INSURANCE",
  "WARRANTY",
  "VEHICLE",
  "SUBSCRIPTION",
  "OTHER",
] as const;

export type DocumentKind = (typeof documentTypes)[number];

export function isDocumentKind(value: unknown): value is DocumentKind {
  return typeof value === "string" && (documentTypes as readonly string[]).includes(value);
}

export const recurrences = ["NONE", "MONTHLY", "YEARLY"] as const;
export type RecurrenceKind = (typeof recurrences)[number];

export const currencies = ["EUR", "USD", "GBP", "CHF"] as const;

/**
 * Popular services offered as one tap names when adding a subscription.
 * Names only: prices differ by country and plan, so the user enters theirs.
 */
export const subscriptionPresets = [
  "Netflix",
  "Spotify",
  "YouTube Premium",
  "Disney+",
  "Amazon Prime",
  "Apple Music",
  "iCloud+",
  "SoundCloud Go+",
  "DAZN",
  "ChatGPT Plus",
  "Claude Pro",
  "GitHub Copilot",
  "Microsoft 365",
  "Adobe Creative Cloud",
  "Google One",
  "Dropbox",
  "Notion",
  "Canva",
] as const;

/** A free trial ends with a charge: remind 3 days and 1 day before it. */
export const TRIAL_REMINDER_OFFSETS = [3, 1] as const;

/** Upload limits, enforced in the upload action. */
export const MAX_FILE_BYTES = 4 * 1024 * 1024;
export const ALLOWED_FILE_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"] as const;

/** Moves a recurring date forward by whole periods until it is no longer in the past. */
export function rollForward(date: Date, recurrence: RecurrenceKind, today: Date): Date {
  if (recurrence === "NONE") return date;
  const months = recurrence === "MONTHLY" ? 1 : 12;
  const day = date.getUTCDate();
  let next = date;
  let step = 0;
  while (next.getTime() < today.getTime() && step < 1200) {
    step += 1;
    const target = new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months * step, 1));
    const last = new Date(Date.UTC(target.getUTCFullYear(), target.getUTCMonth() + 1, 0)).getUTCDate();
    target.setUTCDate(Math.min(day, last));
    next = target;
  }
  return next;
}

/** "9,99" or "9.99" -> 999. Null when empty or not a sensible amount. */
export function parseAmount(raw: string): number | null {
  const cleaned = raw.trim().replace(",", ".");
  if (!/^\d{1,7}(\.\d{1,2})?$/.test(cleaned)) return null;
  return Math.round(Number(cleaned) * 100);
}

/** What a subscription costs per month, for totals. */
export function monthlyCents(amountCents: number, recurrence: RecurrenceKind): number {
  return recurrence === "YEARLY" ? Math.round(amountCents / 12) : amountCents;
}

/** Free plan limit. Premium removes it. Enforced inside the create action. */
export const FREE_DOCUMENT_LIMIT = 5;

export const DEFAULT_REMINDER_OFFSETS = [90, 30, 7] as const;

/** Lead times a user can pick from, in days before expiry. */
export const REMINDER_OFFSET_CHOICES = [180, 90, 60, 30, 14, 7, 3, 1] as const;

const DAY_MS = 86_400_000;

/** "2027-03-15" -> Date at UTC midnight, or null when not a real calendar date. */
export function parseIsoDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return null;
  const [year, month, day] = [Number(match[1]), Number(match[2]), Number(match[3])];
  const date = new Date(Date.UTC(year, month - 1, day));
  const real =
    date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
  return real ? date : null;
}

export function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/** The current day at UTC midnight. Expiry dates are stored the same way. */
export function utcToday(now: Date = new Date()): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
}

/** Whole days from today until the expiry date. Negative once expired. */
export function daysUntil(expiresOn: Date, today: Date = utcToday()): number {
  return Math.round((expiresOn.getTime() - today.getTime()) / DAY_MS);
}

export type Urgency = "expired" | "critical" | "soon" | "upcoming" | "later";

export function urgencyOf(daysLeft: number): Urgency {
  if (daysLeft < 0) return "expired";
  if (daysLeft <= 7) return "critical";
  if (daysLeft <= 30) return "soon";
  if (daysLeft <= 90) return "upcoming";
  return "later";
}

export function isPremium(premiumUntil: Date | null | undefined, now: Date = new Date()): boolean {
  return Boolean(premiumUntil && premiumUntil.getTime() > now.getTime());
}
