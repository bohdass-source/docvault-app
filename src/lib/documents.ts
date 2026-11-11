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
  "OTHER",
] as const;

export type DocumentKind = (typeof documentTypes)[number];

export function isDocumentKind(value: unknown): value is DocumentKind {
  return typeof value === "string" && (documentTypes as readonly string[]).includes(value);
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
