"use client";

import { DownloadSimpleIcon } from "@phosphor-icons/react";
import { useState, useTransition } from "react";
import { changePasswordAction, deleteAccountAction, exportDataAction } from "@/actions/account";
import { Button } from "@/components/button";
import { Field, FormMessage } from "@/components/field";
import type { Dictionary, Locale } from "@/i18n";
import { emptyFormState } from "@/lib/form-state";
import { useFormAction } from "@/lib/use-form-action";

type Props = { locale: Locale; t: Dictionary["account"] };

export function ChangePasswordForm({ locale, t }: Props) {
  const [state, onSubmit, pending, action] = useFormAction(changePasswordAction, emptyFormState);

  return (
    <form action={action} onSubmit={onSubmit} className="flex flex-col gap-4">
      <input type="hidden" name="locale" value={locale} />
      {state.message ? <FormMessage tone={state.ok ? "success" : "error"}>{state.message}</FormMessage> : null}
      <Field
        name="currentPassword"
        type="password"
        label={t.currentPassword}
        autoComplete="current-password"
        error={state.fieldErrors?.currentPassword}
      />
      <Field
        name="newPassword"
        type="password"
        label={t.newPassword}
        hint={t.passwordHint}
        autoComplete="new-password"
        minLength={8}
        error={state.fieldErrors?.newPassword}
      />
      <Button type="submit" variant="secondary" pending={pending} pendingLabel={t.saving}>
        {t.changePassword}
      </Button>
    </form>
  );
}

/** Builds the export on the server and hands it to the browser as a file download. */
export function ExportData({ t }: { t: Dictionary["account"] }) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState(false);

  function download() {
    setError(false);
    startTransition(async () => {
      try {
        const { fileName, json } = await exportDataAction();
        const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
        const link = document.createElement("a");
        link.href = url;
        link.download = fileName;
        link.click();
        URL.revokeObjectURL(url);
      } catch {
        setError(true);
      }
    });
  }

  return (
    <div className="flex flex-col gap-3">
      {error ? <FormMessage tone="error">{t.errors.generic}</FormMessage> : null}
      <Button variant="secondary" onClick={download} pending={pending} pendingLabel={t.exporting} className="self-start">
        <DownloadSimpleIcon size={18} aria-hidden="true" />
        {t.export}
      </Button>
    </div>
  );
}

/** Account deletion: needs the password and an explicit tick, and says plainly that it cannot be undone. */
export function DeleteAccountForm({ locale, t }: Props) {
  const [state, onSubmit, pending, action] = useFormAction(deleteAccountAction, emptyFormState);

  return (
    <form action={action} onSubmit={onSubmit} className="flex flex-col gap-4">
      <input type="hidden" name="locale" value={locale} />
      {state.message ? <FormMessage tone="error">{state.message}</FormMessage> : null}
      <Field
        name="password"
        type="password"
        label={t.passwordToConfirm}
        autoComplete="current-password"
        error={state.fieldErrors?.password}
      />
      <div className="flex flex-col gap-2">
        <label className="flex cursor-pointer items-start gap-3 text-sm text-ink-muted">
          <input type="checkbox" name="confirm" className="mt-1 h-4 w-4 shrink-0 accent-danger" />
          {t.deleteConfirm}
        </label>
        {state.fieldErrors?.confirm ? <p className="text-sm text-danger">{state.fieldErrors.confirm}</p> : null}
      </div>
      <Button type="submit" variant="danger" pending={pending} pendingLabel={t.deleting} className="self-start">
        {t.delete}
      </Button>
    </form>
  );
}
