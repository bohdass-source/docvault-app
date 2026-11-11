import type { MetadataRoute } from "next";
import { defaultLocale, href, locales } from "@/i18n/config";
import { appUrl } from "@/lib/env";
import { publicPaths } from "@/lib/site";

/** Every indexable page in every language, each pointing at its translations. */
export default function sitemap(): MetadataRoute.Sitemap {
  return publicPaths.flatMap((path) => {
    const languages: Record<string, string> = {};
    for (const locale of locales) languages[locale] = `${appUrl}${href(locale, path)}`;
    languages["x-default"] = `${appUrl}${href(defaultLocale, path)}`;

    return locales.map((locale) => ({
      url: `${appUrl}${href(locale, path)}`,
      changeFrequency: path === "/" ? ("weekly" as const) : ("monthly" as const),
      priority: path === "/" ? 1 : 0.7,
      alternates: { languages },
    }));
  });
}
