import type { MetadataRoute } from "next";
import { locales } from "@/i18n/config";
import { appUrl } from "@/lib/env";

const privateSections = ["vault", "scan", "settings", "stats", "assistant", "notifications", "sign-in", "sign-up", "forgot-password", "reset-password", "check-email"];

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        ...locales.flatMap((locale) => privateSections.map((section) => `/${locale}/${section}`)),
      ],
    },
    sitemap: `${appUrl}/sitemap.xml`,
  };
}
