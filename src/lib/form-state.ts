import { defaultLocale, hasLocale, type Locale } from "@/i18n/config";

/** What a form Server Action returns to `useActionState`. */
export type FormState = {
  ok?: boolean;
  /** Form-level message: an error, or a confirmation when `ok` is true. */
  message?: string;
  fieldErrors?: Record<string, string>;
  /** Echoed back so a failed submit does not wipe what the user typed. */
  values?: Record<string, string>;
};

export const emptyFormState: FormState = {};

export function text(formData: FormData, key: string): string {
  const value = formData.get(key);
  return typeof value === "string" ? value : "";
}

/** Forms carry their page locale in a hidden field so errors come back translated. */
export function localeFrom(formData: FormData): Locale {
  const value = text(formData, "locale");
  return hasLocale(value) ? value : defaultLocale;
}
