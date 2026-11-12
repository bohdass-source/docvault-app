"use client";

import { useEffect, useState } from "react";
import {
  createDocumentAction,
  updateDocumentAction,
  type DocumentFormState,
} from "@/actions/documents";
import { Button } from "@/components/button";
import { Field, FormMessage, inputClass } from "@/components/field";
import { OffsetChips, toggleOffset } from "@/components/offset-chips";
import type { Dictionary, Locale } from "@/i18n";
import { documentTypes, isDocumentKind, type DocumentKind } from "@/lib/documents";
import { fill } from "@/lib/format";
import { useFormAction } from "@/lib/use-form-action";

export type DocumentFormValues = {
  type: DocumentKind;
  title: string;
  holderName: string;
  /** ISO date or empty. */
  expiresOn: string;
};

type Props = {
  locale: Locale;
  t: Dictionary["documents"];
  initial: DocumentFormValues;
  /** Present when editing an existing document. */
  documentId?: string;
  source?: "SCAN" | "MANUAL";
  /** Called once after a successful create, with the new document id. */
  onCreated?: (documentId: string) => void;
  /** Edit mode: the account's default lead times and this document's own, if any. */
  reminders?: { defaults: number[]; custom: number[] };
};

const emptyState: DocumentFormState = {};

export function DocumentForm({
  locale,
  t,
  initial,
  documentId,
  source = "MANUAL",
  onCreated,
  reminders,
}: Props) {
  const editing = Boolean(documentId);
  const [state, onSubmit, pending] = useFormAction(
    editing ? updateDocumentAction : createDocumentAction,
    emptyState,
  );

  const [type, setType] = useState<DocumentKind>(initial.type);
  const [title, setTitle] = useState(initial.title || t.types[initial.type]);
  const [customSchedule, setCustomSchedule] = useState(Boolean(reminders && reminders.custom.length > 0));
  const [offsets, setOffsets] = useState<number[]>(
    reminders && reminders.custom.length > 0 ? reminders.custom : (reminders?.defaults ?? []),
  );

  const createdId = state.documentId;
  useEffect(() => {
    if (createdId) onCreated?.(createdId);
  }, [createdId, onCreated]);

  function changeType(next: DocumentKind) {
    // Keep the name in step with the type until the user writes their own.
    const untouched = title.trim() === "" || title === t.types[type];
    setType(next);
    if (untouched) setTitle(t.types[next]);
  }

  const busy = pending || Boolean(createdId);

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="source" value={source} />
      {documentId ? <input type="hidden" name="id" value={documentId} /> : null}

      {state.message ? (
        <FormMessage tone={state.ok ? "success" : "error"}>{state.message}</FormMessage>
      ) : null}

      <div className="flex flex-col gap-2">
        <label htmlFor="field-type" className="text-sm font-medium text-ink">
          {t.fields.type}
        </label>
        <select
          id="field-type"
          name="type"
          value={type}
          onChange={(event) => {
            if (isDocumentKind(event.target.value)) changeType(event.target.value);
          }}
          aria-invalid={state.fieldErrors?.type ? true : undefined}
          className={inputClass}
        >
          {documentTypes.map((kind) => (
            <option key={kind} value={kind}>
              {t.types[kind]}
            </option>
          ))}
        </select>
        {state.fieldErrors?.type ? <p className="text-sm text-danger">{state.fieldErrors.type}</p> : null}
      </div>

      <Field
        name="title"
        label={t.fields.title}
        hint={t.fields.titleHint}
        value={title}
        onChange={(event) => setTitle(event.target.value)}
        maxLength={120}
        required
        error={state.fieldErrors?.title}
      />

      <Field
        name="holderName"
        label={t.fields.holder}
        hint={t.fields.holderHint}
        defaultValue={initial.holderName}
        maxLength={80}
        autoComplete="off"
        error={state.fieldErrors?.holderName}
      />

      <Field
        name="expiresOn"
        type="date"
        label={t.fields.expiresOn}
        defaultValue={initial.expiresOn}
        min="2000-01-01"
        max="2100-12-31"
        required
        className="figure"
        error={state.fieldErrors?.expiresOn}
      />

      {reminders ? (
        <fieldset className="flex flex-col gap-3">
          <legend className="text-sm font-medium text-ink">{t.reminders.title}</legend>
          <label className="flex cursor-pointer items-center gap-3 text-sm text-ink-muted">
            <input
              type="checkbox"
              name="customReminders"
              checked={customSchedule}
              onChange={(event) => setCustomSchedule(event.target.checked)}
              className="h-4 w-4 accent-accent"
            />
            {t.reminders.custom}
          </label>
          {customSchedule ? (
            <OffsetChips
              selected={offsets}
              onToggle={(days) => setOffsets((current) => toggleOffset(current, days))}
              dayOne={t.reminders.dayOne}
              days={t.reminders.days}
            />
          ) : (
            <p className="text-sm text-ink-faint">
              {fill(t.reminders.usingDefaults, {
                list: [...reminders.defaults].sort((a, b) => b - a).join(", "),
              })}
            </p>
          )}
        </fieldset>
      ) : null}

      <Button type="submit" pending={busy} pendingLabel={t.saving}>
        {editing ? t.saveChanges : t.save}
      </Button>
    </form>
  );
}
