import { lang } from "next/root-params";
import { resolveLocale } from "@/i18n";
import type { Locale } from "@/i18n/config";

/**
 * The locale of the current route, read as a root parameter.
 *
 * Pages with further dynamic segments (for example /vault/[id]) must use
 * this instead of `await params`: awaiting `params` there also waits for
 * the id, which is only known at request time and would stop the page
 * shell from being prerendered. `lang` alone is known at build time.
 */
export async function currentLocale(): Promise<Locale> {
  return resolveLocale(await lang());
}
