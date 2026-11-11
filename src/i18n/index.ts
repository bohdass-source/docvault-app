import { notFound } from "next/navigation";
import { hasLocale, type Locale } from "./config";
import { de } from "./dictionaries/de";
import { en, type Dictionary } from "./dictionaries/en";

const dictionaries: Record<Locale, Dictionary> = { en, de };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

/** Narrows the raw `[lang]` route param, or renders the 404 page. */
export function resolveLocale(lang: string): Locale {
  if (!hasLocale(lang)) notFound();
  return lang;
}

export type { Dictionary, Locale };
