"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { localeNames, locales, type Locale } from "@/i18n/config";

/**
 * Links to the same page in the other language. The proxy remembers the
 * choice in a cookie as soon as the prefixed page is requested.
 */
export function LocaleSwitch({ current, label }: { current: Locale; label: string }) {
  const pathname = usePathname();
  const query = useSearchParams().toString();
  // Keep the query string: the reset page carries its token there.
  const rest = pathname.replace(/^\/[^/]+/, "") + (query ? `?${query}` : "");

  return (
    <nav aria-label={label} className="flex items-center gap-1">
      {locales.map((locale) => {
        const active = locale === current;
        return (
          <Link
            key={locale}
            href={`/${locale}${rest}`}
            hrefLang={locale}
            lang={locale}
            aria-current={active ? "true" : undefined}
            aria-label={localeNames[locale]}
            className={
              "figure rounded-md px-2 py-1 text-xs uppercase transition-colors duration-300 ease-settle " +
              (active ? "bg-surface-hover text-ink" : "text-ink-faint hover:text-ink")
            }
          >
            {locale}
          </Link>
        );
      })}
    </nav>
  );
}
