"use server";

import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { getDictionary } from "@/i18n";
import { href } from "@/i18n/config";
import { auth } from "@/lib/auth";
import { appUrl, capabilities } from "@/lib/env";
import { localeFrom, text, type FormState } from "@/lib/form-state";
import { clientIp, LIMITS, withinLimit } from "@/lib/rate-limit";

const email = z.email().max(254);
const password = z.string().min(8).max(128);

function errorCode(error: unknown): string | null {
  if (error instanceof APIError) {
    const code = (error.body as { code?: unknown } | undefined)?.code;
    return typeof code === "string" ? code : "UNKNOWN";
  }
  return null;
}

export async function signUpAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const locale = localeFrom(formData);
  const t = getDictionary(locale).auth;
  const values = { name: text(formData, "name").trim(), email: text(formData, "email").trim() };

  const parsed = z
    .object({ name: z.string().min(1).max(80), email, password })
    .safeParse({ ...values, password: text(formData, "password") });

  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const field = String(issue.path[0]);
      if (field === "name") fieldErrors.name = t.errors.nameRequired;
      if (field === "email") fieldErrors.email = t.errors.emailInvalid;
      if (field === "password") fieldErrors.password = t.errors.passwordLength;
    }
    return { fieldErrors, values };
  }

  if (!(await withinLimit(`sign-up:ip:${await clientIp()}`, ...LIMITS.signUpPerIp))) {
    return { message: t.errors.tooManyAttempts, values };
  }

  try {
    await auth.api.signUpEmail({
      // Where the confirmation link lands once the address is verified.
      body: { ...parsed.data, locale, callbackURL: href(locale, "/scan") },
      headers: await headers(),
    });
  } catch (error) {
    const code = errorCode(error);
    if (code === null) throw error;
    if (code.startsWith("USER_ALREADY_EXISTS")) {
      return { fieldErrors: { email: t.errors.emailTaken }, values };
    }
    if (code === "PASSWORD_TOO_SHORT" || code === "PASSWORD_TOO_LONG") {
      return { fieldErrors: { password: t.errors.passwordLength }, values };
    }
    return { message: t.errors.generic, values };
  }

  // No session yet: the account opens once the address is confirmed.
  redirect(href(locale, "/check-email"));
}

export async function signInAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const locale = localeFrom(formData);
  const t = getDictionary(locale).auth;
  const values = { email: text(formData, "email").trim() };

  const parsed = z
    .object({ email, password: z.string().min(1).max(128) })
    .safeParse({ ...values, password: text(formData, "password") });

  if (!parsed.success) {
    return { message: t.errors.invalidCredentials, values };
  }

  // Better Auth's own limiter only guards its HTTP routes; Server Actions
  // call auth.api directly, so they count attempts here.
  const ip = await clientIp();
  const allowed =
    (await withinLimit(`sign-in:ip:${ip}`, ...LIMITS.signInPerIp)) &&
    (await withinLimit(`sign-in:email:${parsed.data.email.toLowerCase()}`, ...LIMITS.signInPerEmail));
  if (!allowed) return { message: t.errors.tooManyAttempts, values };

  try {
    // callbackURL is where a fresh confirmation link lands if the address is not verified yet.
    await auth.api.signInEmail({
      body: { ...parsed.data, callbackURL: href(locale, "/vault") },
      headers: await headers(),
    });
  } catch (error) {
    const code = errorCode(error);
    if (code === null) throw error;
    // The password was right but the address is not confirmed yet.
    // Better Auth has just sent a fresh link.
    if (code === "EMAIL_NOT_VERIFIED") return { message: t.errors.emailNotVerified, values };
    // One message for every credential failure: never reveal which part was wrong.
    return { message: t.errors.invalidCredentials, values };
  }

  redirect(href(locale, "/vault"));
}

export async function googleSignInAction(formData: FormData): Promise<void> {
  const locale = localeFrom(formData);
  if (!capabilities.google) redirect(href(locale, "/sign-in"));

  const result = await auth.api.signInSocial({
    body: {
      provider: "google",
      callbackURL: href(locale, "/vault"),
      errorCallbackURL: href(locale, "/sign-in"),
    },
    headers: await headers(),
  });

  redirect(result.url ?? href(locale, "/sign-in"));
}

export async function signOutAction(formData: FormData): Promise<void> {
  const locale = localeFrom(formData);
  await auth.api.signOut({ headers: await headers() });
  redirect(href(locale));
}

export async function requestPasswordResetAction(
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const locale = localeFrom(formData);
  const t = getDictionary(locale).auth;
  const values = { email: text(formData, "email").trim() };

  const parsed = email.safeParse(values.email);
  if (!parsed.success) {
    return { fieldErrors: { email: t.errors.emailInvalid }, values };
  }

  // Over the limit, no email goes out, but the answer stays the same, so
  // the form never tells whether an account exists.
  const allowed =
    (await withinLimit(`reset:ip:${await clientIp()}`, ...LIMITS.resetPerIp)) &&
    (await withinLimit(`reset:email:${parsed.data.toLowerCase()}`, ...LIMITS.resetPerEmail));
  if (!allowed) return { ok: true, message: t.resetSent };

  try {
    await auth.api.requestPasswordReset({
      body: { email: parsed.data, redirectTo: `${appUrl}${href(locale, "/reset-password")}` },
      headers: await headers(),
    });
  } catch (error) {
    if (errorCode(error) === null) throw error;
    // Fall through: the answer is the same whether or not the account exists.
  }

  return { ok: true, message: t.resetSent };
}

export async function resetPasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const locale = localeFrom(formData);
  const t = getDictionary(locale).auth;

  const parsed = z
    .object({ token: z.string().min(1), newPassword: password })
    .safeParse({ token: text(formData, "token"), newPassword: text(formData, "password") });

  if (!parsed.success) {
    const tokenIssue = parsed.error.issues.some((issue) => issue.path[0] === "token");
    return tokenIssue
      ? { message: t.resetInvalid }
      : { fieldErrors: { password: t.errors.passwordLength } };
  }

  try {
    await auth.api.resetPassword({ body: parsed.data, headers: await headers() });
  } catch (error) {
    const code = errorCode(error);
    if (code === null) throw error;
    if (code === "PASSWORD_TOO_SHORT" || code === "PASSWORD_TOO_LONG") {
      return { fieldErrors: { password: t.errors.passwordLength } };
    }
    return { message: t.resetInvalid };
  }

  redirect(`${href(locale, "/sign-in")}?reset=done`);
}
