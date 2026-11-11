import "server-only";
import type { Metadata } from "next";
import { defaultLocale, href, locales, type Locale } from "@/i18n/config";
import { appUrl } from "@/lib/env";
import { siteName } from "@/lib/site";

const ogLocale: Record<Locale, string> = { en: "en_GB", de: "de_DE" };

type PageMeta = {
  locale: Locale;
  /** Path without the locale prefix, for example "/premium". */
  path: string;
  title: string;
  description: string;
  /** False keeps the page out of search results (legal drafts, private areas). */
  index?: boolean;
  /** Use the title as is, without the " · DocVault" suffix. */
  absoluteTitle?: boolean;
};

/**
 * The one place titles, descriptions, canonical URLs, hreflang links and
 * Open Graph tags are assembled, so every public page is wired the same way.
 */
export function pageMetadata({
  locale,
  path,
  title,
  description,
  index = true,
  absoluteTitle = false,
}: PageMeta): Metadata {
  const url = `${appUrl}${href(locale, path)}`;
  const languages: Record<string, string> = {};
  for (const other of locales) languages[other] = `${appUrl}${href(other, path)}`;
  languages["x-default"] = `${appUrl}${href(defaultLocale, path)}`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    alternates: { canonical: url, languages },
    openGraph: {
      type: "website",
      siteName,
      title,
      description,
      url,
      locale: ogLocale[locale],
    },
    twitter: { card: "summary_large_image", title, description },
    ...(index ? {} : { robots: { index: false, follow: false } }),
  };
}

export const metadataBase = new URL(appUrl);
