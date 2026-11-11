"use client";

import { useState } from "react";
import { updateSettingsAction } from "@/actions/settings";
import { Button } from "@/components/button";
import { FormMessage, inputClass } from "@/components/field";
import type { Dictionary, Locale } from "@/i18n";
import { localeNames, locales } from "@/i18n/config";
import { REMINDER_OFFSET_CHOICES } from "@/lib/documents";
import { fill } from "@/lib/format";
import { emptyFormState } from "@/lib/form-state";
import { useFormAction } from "@/lib/use-form-action";

export function SettingsForm({
  locale,
  t,
  offsets,
  emailLocale,
}: {
  locale: Locale;
  t: Dictionary["settings"];
  offsets: number[];
  emailLocale: Locale;
}) {
  const [state, onSubmit, pending] = useFormAction(updateSettingsAction, emptyFormState);

  const [selected, setSelected] = useState<number[]>(offsets);
  const [language, setLanguage] = useState<Locale>(emailLocale);

  function toggle(days: number) {
    setSelected((current) =>
      current.includes(days) ? current.filter((value) => value !== days) : [...current, days],
    );
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-6">
      <input type="hidden" name="locale" value={locale} />

      {state.message ? (
        <FormMessage tone={state.ok ? "success" : "error"}>{state.message}</FormMessage>
      ) : null}

      <fieldset className="flex flex-col gap-3">
        <legend className="text-sm font-medium text-ink">{t.remindersTitle}</legend>
        <p className="text-sm text-ink-muted">{t.remindersLead}</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {REMINDER_OFFSET_CHOICES.map((days) => (
            <label
              key={days}
              className={
                "figure flex cursor-pointer items-center justify-center rounded-lg border border-line bg-surface-raised px-3 py-3 text-sm " +
                "text-ink-muted transition-colors duration-300 ease-settle hover:bg-surface-hover " +
                "has-[:checked]:border-accent has-[:checked]:text-ink " +
                "has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-accent"
              }
            >
              <input
                type="checkbox"
                name="reminderOffsets"
                value={days}
                checked={selected.includes(days)}
                onChange={() => toggle(days)}
                className="sr-only"
              />
              {days === 1 ? t.dayOne : fill(t.days, { days })}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col gap-2">
        <label htmlFor="field-emailLocale" className="text-sm font-medium text-ink">
          {t.emailLanguage}
        </label>
        <select
          id="field-emailLocale"
          name="emailLocale"
          value={language}
          onChange={(event) => {
            const next = locales.find((value) => value === event.target.value);
            if (next) setLanguage(next);
          }}
          className={inputClass}
        >
          {locales.map((value) => (
            <option key={value} value={value}>
              {localeNames[value]}
            </option>
          ))}
        </select>
      </div>

      <Button type="submit" pending={pending} pendingLabel={t.saving}>
        {t.save}
      </Button>
    </form>
  );
}
