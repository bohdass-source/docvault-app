import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { SignInForm } from "@/components/auth-forms";
import { AuthShell, GoogleButton } from "@/components/auth-shell";
import { FormMessage } from "@/components/field";
import { getDictionary, resolveLocale } from "@/i18n";
import { href } from "@/i18n/config";
import { capabilities } from "@/lib/env";

type Props = PageProps<"/[lang]/sign-in">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDictionary(resolveLocale(lang)).auth.signInTitle };
}

/** Confirmation shown after a successful password reset. Reads the query, so it streams. */
async function ResetNotice({
  searchParams,
  message,
}: {
  searchParams: Props["searchParams"];
  message: string;
}) {
  const { reset } = await searchParams;
  return reset === "done" ? <FormMessage tone="success">{message}</FormMessage> : null;
}

const linkClass =
  "font-medium text-ink underline underline-offset-4 transition-colors duration-300 ease-settle hover:text-accent";

export default async function SignInPage({ params, searchParams }: Props) {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  const t = getDictionary(locale).auth;

  return (
    <AuthShell
      title={t.signInTitle}
      lead={t.signInLead}
      footer={
        <p>
          {t.noAccount}{" "}
          <Link href={href(locale, "/sign-up")} className={linkClass}>
            {getDictionary(locale).common.signUp}
          </Link>
        </p>
      }
    >
      <Suspense fallback={null}>
        <ResetNotice searchParams={searchParams} message={t.resetDone} />
      </Suspense>
      {capabilities.google ? <GoogleButton locale={locale} label={t.google} divider={t.or} /> : null}
      <SignInForm locale={locale} t={t} />
      <Link href={href(locale, "/forgot-password")} className={`${linkClass} text-sm`}>
        {t.forgotLink}
      </Link>
    </AuthShell>
  );
}
