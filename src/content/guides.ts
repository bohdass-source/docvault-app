import type { FaqItem } from "@/components/faq";
import type { Locale } from "@/i18n/config";
import type { GuideSlug } from "@/lib/site";
import { comparisonDe, guidesDe } from "./guides.de";
import { comparisonEn, guidesEn } from "./guides.en-comparison";

/**
 * Guide pages. One page per search intent, each written to answer the
 * query in full. They are data, not components, so adding a language or
 * a page never touches the renderer.
 */

export type GuideSection = {
  heading: string;
  paragraphs?: string[];
  list?: string[];
  table?: { head: string[]; rows: string[][] };
};

export type Guide = {
  /** Short name for footers and link lists. */
  navTitle: string;
  /** Small label above the heading. */
  label: string;
  /** Title tag. */
  title: string;
  /** Meta description. */
  description: string;
  h1: string;
  intro: string;
  sections: GuideSection[];
  /** Small print under the sections, for example a fairness note. */
  note?: string;
  faq: FaqItem[];
  cta: { title: string; body: string };
};

export const guides: Record<Locale, Record<GuideSlug, Guide>> = {
  en: guidesEn,
  de: guidesDe,
};

export const comparison: Record<Locale, Guide> = {
  en: comparisonEn,
  de: comparisonDe,
};
