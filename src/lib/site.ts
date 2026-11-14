/** Client-safe facts about the public site. */

export const siteName = "DocVault";

/**
 * Raster outputs (Open Graph image, touch icon, web manifest) cannot
 * read CSS custom properties, so the three brand colours they need are
 * mirrored here. The source of truth for the UI stays in globals.css.
 */
export const brand = {
  canvas: "#131209",
  ink: "#f4f1e8",
  inkMuted: "#a9a595",
  accent: "#c8f169",
} as const;

/** Guide pages, one per search intent. Same slug in every language. */
export const guideSlugs = [
  "personal-document-management",
  "personal-document-management-software",
  "personal-document-management-system",
  "personal-document-management-software-for-mac",
] as const;

export type GuideSlug = (typeof guideSlugs)[number];

export const comparisonPath = "/alternatives/evernote";

/** Every public, indexable path (without the locale prefix). */
export const publicPaths = [
  "/",
  "/premium",
  ...guideSlugs.map((slug) => `/${slug}`),
  comparisonPath,
] as const;

export const legalPaths = ["/privacy", "/terms", "/imprint"] as const;
