import type { MetadataRoute } from "next";
import { en } from "@/i18n/dictionaries/en";
import { brand, siteName } from "@/lib/site";

/**
 * Makes DocVault installable to the Home Screen. An installed app is
 * also what iOS is most willing to grant persistent storage to, which
 * is where the encrypted scans live.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteName,
    short_name: siteName,
    description: en.meta.description,
    // The proxy adds the visitor's language and the session gate does the rest.
    start_url: "/vault",
    display: "standalone",
    background_color: brand.canvas,
    theme_color: brand.canvas,
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
