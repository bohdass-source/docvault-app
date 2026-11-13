import type { Locale } from "@/i18n/config";

const intlLocale: Record<Locale, string> = { en: "en-GB", de: "de-DE" };

/** 15 Mar 2027 / 15. März 2027. Expiry dates are stored at UTC midnight. */
export function formatDate(date: Date, locale: Locale): string {
  return new Intl.DateTimeFormat(intlLocale[locale], {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/**
 * "in 12 days", "tomorrow", "in 5 months", "in 5 years" in the reader's
 * language. Days are exact up to two months out, where they matter;
 * beyond that months and then years read better than "in 1,877 days".
 */
export function formatDaysLeft(daysLeft: number, locale: Locale): string {
  const format = new Intl.RelativeTimeFormat(intlLocale[locale], { numeric: "auto" });
  const distance = Math.abs(daysLeft);
  if (distance <= 60) return format.format(daysLeft, "day");
  if (distance < 730) return format.format(Math.round(daysLeft / 30.44), "month");
  return format.format(Math.trunc(daysLeft / 365.25), "year");
}

export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? `{${key}}`));
}

/** 999, "EUR" -> "9,99 €" / "€9.99". */
export function formatMoney(cents: number, currency: string, locale: Locale): string {
  return new Intl.NumberFormat(intlLocale[locale], { style: "currency", currency }).format(cents / 100);
}
