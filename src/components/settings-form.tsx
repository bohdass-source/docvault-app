"use client";

import { useState } from "react";
import { updateSettingsAction } from "@/actions/settings";
import { Button } from "@/components/button";
import { FormMessage, inputClass } from "@/components/field";
import { OffsetChips, toggleOffset } from "@/components/offset-chips";
import type { Dictionary, Locale } from "@/i18n";
import { localeNames, locales } from "@/i18n/config";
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
  const [state, onSubmit, pending, action] = useFormAction(updateSettingsAction, emptyFormState);

  const [selected, setSelected] = useState<number[]>(offsets);
  const [language, setLanguage] = useState<Locale>(emailLocale);

  return (
    <form action={action} onSubmit={onSubmit} className="flex flex-col gap-6">
      <input type="hidden" name="locale" value={locale} />

      {state.message ? (
        <FormMessage tone={state.ok ? "success" : "error"}>{state.message}</FormMessage>
      ) : null}

      <fieldset className="flex flex-col gap-3">
        <legend className="text-sm font-medium text-ink">{t.remindersTitle}</legend>
        <p className="text-sm text-ink-muted">{t.remindersLead}</p>
        <OffsetChips
          selected={selected}
          onToggle={(days) => setSelected((current) => toggleOffset(current, days))}
          dayOne={t.dayOne}
          days={t.days}
        />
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
