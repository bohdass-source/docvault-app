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
import {
  currencies,
  documentTypes,
  isDocumentKind,
  recurrences,
  subscriptionPresets,
  type DocumentKind,
  type RecurrenceKind,
} from "@/lib/documents";
import { fill } from "@/lib/format";
import { useFormAction } from "@/lib/use-form-action";

export type DocumentFormValues = {
  type: DocumentKind;
  title: string;
  holderName: string;
  /** ISO date or empty. */
  expiresOn: string;
  notes?: string;
  folderId?: string;
  /** Decimal string such as "9.99", or empty. */
  amount?: string;
  currency?: string;
  recurrence?: RecurrenceKind;
  /** Subscription in a free trial. */
  trial?: boolean;
};

type Props = {
  locale: Locale;
  t: Dictionary["documents"];
  initial: DocumentFormValues;
  folders: Array<{ id: string; name: string }>;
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
  folders,
  documentId,
  source = "MANUAL",
  onCreated,
  reminders,
}: Props) {
  const editing = Boolean(documentId);
  const [state, onSubmit, pending, action] = useFormAction(
    editing ? updateDocumentAction : createDocumentAction,
    emptyState,
  );

  const [type, setType] = useState<DocumentKind>(initial.type);
  const [title, setTitle] = useState(initial.title || t.types[initial.type]);
  const [recurrence, setRecurrence] = useState<RecurrenceKind>(initial.recurrence ?? "MONTHLY");
  const [trial, setTrial] = useState(Boolean(initial.trial));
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

  /** One tap on a popular service: it becomes the name of a monthly subscription. */
  function pickPreset(name: string) {
    setType("SUBSCRIPTION");
    setTitle(name);
    setRecurrence("MONTHLY");
  }

  const busy = pending || Boolean(createdId);
  const isSubscription = type === "SUBSCRIPTION";

  return (
    <form action={action} onSubmit={onSubmit} className="flex flex-col gap-4" noValidate>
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

      {isSubscription && !editing ? (
        <div className="flex flex-col gap-2">
          <p className="text-sm font-medium text-ink">{t.presets.title}</p>
          <ul className="flex flex-wrap gap-2">
            {subscriptionPresets.map((name) => (
              <li key={name}>
                <button
                  type="button"
                  onClick={() => pickPreset(name)}
                  aria-pressed={title === name}
                  className={
                    "rounded-lg border px-3 py-2 text-sm transition-colors duration-300 ease-settle " +
                    (title === name
                      ? "border-accent bg-surface-hover text-ink"
                      : "border-line bg-surface-raised text-ink-muted hover:text-ink")
                  }
                >
                  {name}
                </button>
              </li>
            ))}
          </ul>
          <p className="text-sm text-ink-faint">{t.presets.hint}</p>
        </div>
      ) : null}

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

      {isSubscription ? (
        <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-line bg-surface-raised p-4">
          <input
            type="checkbox"
            name="trial"
            checked={trial}
            onChange={(event) => setTrial(event.target.checked)}
            className="mt-0.5 h-4 w-4 shrink-0 accent-accent"
          />
          <span className="flex flex-col gap-1">
            <span className="text-sm font-medium text-ink">{t.fields.trial}</span>
            <span className="text-sm text-ink-muted">{t.fields.trialHint}</span>
          </span>
        </label>
      ) : null}

      <Field
        name="expiresOn"
        type="date"
        label={isSubscription ? (trial ? t.fields.trialEndsOn : t.fields.renewsOn) : t.fields.expiresOn}
        hint={isSubscription ? (trial ? t.fields.trialEndsOnHint : t.fields.renewsOnHint) : undefined}
        defaultValue={initial.expiresOn}
        min="2000-01-01"
        max="2100-12-31"
        required
        className="figure"
        error={state.fieldErrors?.expiresOn}
      />

      {isSubscription ? (
        <div className="grid grid-cols-2 gap-3">
          <Field
            name="amount"
            label={trial ? t.fields.amountAfterTrial : t.fields.amount}
            defaultValue={initial.amount ?? ""}
            inputMode="decimal"
            autoComplete="off"
            className="figure"
            error={state.fieldErrors?.amount}
          />
          <div className="flex flex-col gap-2">
            <label htmlFor="field-currency" className="text-sm font-medium text-ink">
              {t.fields.currency}
            </label>
            <select
              id="field-currency"
              name="currency"
              defaultValue={initial.currency ?? "EUR"}
              className={`${inputClass} figure`}
            >
              {currencies.map((code) => (
                <option key={code} value={code}>
                  {code}
                </option>
              ))}
            </select>
          </div>
          <div className="col-span-2 flex flex-col gap-2">
            <label htmlFor="field-recurrence" className="text-sm font-medium text-ink">
              {t.fields.recurrence}
            </label>
            <select
              id="field-recurrence"
              name="recurrence"
              value={recurrence}
              onChange={(event) => {
                const next = recurrences.find((kind) => kind === event.target.value);
                if (next) setRecurrence(next);
              }}
              className={inputClass}
            >
              {recurrences.map((kind) => (
                <option key={kind} value={kind}>
                  {t.recurrences[kind]}
                </option>
              ))}
            </select>
            <p className="text-sm text-ink-faint">{t.fields.recurrenceHint}</p>
          </div>
        </div>
      ) : null}

      <div className="flex flex-col gap-2">
        <label htmlFor="field-folderId" className="text-sm font-medium text-ink">
          {t.fields.folder}
        </label>
        <select
          id="field-folderId"
          name="folderId"
          defaultValue={initial.folderId ?? ""}
          className={inputClass}
        >
          <option value="">{t.fields.noFolder}</option>
          {folders.map((folder) => (
            <option key={folder.id} value={folder.id}>
              {folder.name}
            </option>
          ))}
        </select>
        {folders.length === 0 ? <p className="text-sm text-ink-faint">{t.fields.folderHint}</p> : null}
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="field-notes" className="text-sm font-medium text-ink">
          {t.fields.notes}
        </label>
        <textarea
          id="field-notes"
          name="notes"
          rows={3}
          maxLength={2000}
          defaultValue={initial.notes ?? ""}
          aria-invalid={state.fieldErrors?.notes ? true : undefined}
          className={inputClass}
        />
        {state.fieldErrors?.notes ? (
          <p className="text-sm text-danger">{state.fieldErrors.notes}</p>
        ) : (
          <p className="text-sm text-ink-faint">{t.fields.notesHint}</p>
        )}
      </div>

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
