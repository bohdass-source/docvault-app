"use client";

import { useActionState } from "react";
import {
  requestPasswordResetAction,
  resetPasswordAction,
  signInAction,
  signUpAction,
} from "@/actions/auth";
import { Button } from "@/components/button";
import { Field, FormMessage } from "@/components/field";
import type { Dictionary, Locale } from "@/i18n";
import { emptyFormState } from "@/lib/form-state";

type AuthText = Dictionary["auth"];

type Props = { locale: Locale; t: AuthText };

export function SignInForm({ locale, t }: Props) {
  const [state, action, pending] = useActionState(signInAction, emptyFormState);

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="locale" value={locale} />
      {state.message ? <FormMessage tone="error">{state.message}</FormMessage> : null}
      <Field
        name="email"
        type="email"
        label={t.email}
        autoComplete="email"
        inputMode="email"
        autoCapitalize="none"
        spellCheck={false}
        required
        defaultValue={state.values?.email}
        error={state.fieldErrors?.email}
      />
      <Field
        name="password"
        type="password"
        label={t.password}
        autoComplete="current-password"
        required
        error={state.fieldErrors?.password}
      />
      <Button type="submit" pending={pending} pendingLabel={t.pending}>
        {t.submitSignIn}
      </Button>
    </form>
  );
}

export function SignUpForm({ locale, t }: Props) {
  const [state, action, pending] = useActionState(signUpAction, emptyFormState);

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="locale" value={locale} />
      {state.message ? <FormMessage tone="error">{state.message}</FormMessage> : null}
      <Field
        name="name"
        label={t.name}
        autoComplete="name"
        required
        defaultValue={state.values?.name}
        error={state.fieldErrors?.name}
      />
      <Field
        name="email"
        type="email"
        label={t.email}
        autoComplete="email"
        inputMode="email"
        autoCapitalize="none"
        spellCheck={false}
        required
        defaultValue={state.values?.email}
        error={state.fieldErrors?.email}
      />
      <Field
        name="password"
        type="password"
        label={t.password}
        autoComplete="new-password"
        required
        minLength={8}
        hint={t.passwordHint}
        error={state.fieldErrors?.password}
      />
      <Button type="submit" pending={pending} pendingLabel={t.pending}>
        {t.submitSignUp}
      </Button>
    </form>
  );
}

export function ForgotPasswordForm({ locale, t }: Props) {
  const [state, action, pending] = useActionState(requestPasswordResetAction, emptyFormState);

  if (state.ok && state.message) {
    return <FormMessage tone="success">{state.message}</FormMessage>;
  }

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="locale" value={locale} />
      <Field
        name="email"
        type="email"
        label={t.email}
        autoComplete="email"
        inputMode="email"
        autoCapitalize="none"
        spellCheck={false}
        required
        defaultValue={state.values?.email}
        error={state.fieldErrors?.email}
      />
      <Button type="submit" pending={pending} pendingLabel={t.pending}>
        {t.submitForgot}
      </Button>
    </form>
  );
}

export function ResetPasswordForm({ locale, t, token }: Props & { token: string }) {
  const [state, action, pending] = useActionState(resetPasswordAction, emptyFormState);

  return (
    <form action={action} className="flex flex-col gap-4" noValidate>
      <input type="hidden" name="locale" value={locale} />
      <input type="hidden" name="token" value={token} />
      {state.message ? <FormMessage tone="error">{state.message}</FormMessage> : null}
      <Field
        name="password"
        type="password"
        label={t.newPassword}
        autoComplete="new-password"
        required
        minLength={8}
        hint={t.passwordHint}
        error={state.fieldErrors?.password}
      />
      <Button type="submit" pending={pending} pendingLabel={t.pending}>
        {t.submitReset}
      </Button>
    </form>
  );
}
