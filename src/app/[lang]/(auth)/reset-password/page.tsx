import type { Metadata } from "next";
import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/auth-forms";
import { AuthShell } from "@/components/auth-shell";
import { ButtonLink } from "@/components/button";
import { FormMessage } from "@/components/field";
import { getDictionary, resolveLocale, type Dictionary, type Locale } from "@/i18n";
import { href } from "@/i18n/config";

type Props = PageProps<"/[lang]/reset-password">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDictionary(resolveLocale(lang)).auth.resetTitle };
}

/** The token arrives in the query string, so this part streams in. */
async function ResetContent({
  searchParams,
  locale,
  t,
}: {
  searchParams: Props["searchParams"];
  locale: Locale;
  t: Dictionary["auth"];
}) {
  const { token, error } = await searchParams;

  if (typeof token !== "string" || !token || error) {
    return (
      <>
        <FormMessage tone="error">{t.resetInvalid}</FormMessage>
        <ButtonLink href={href(locale, "/forgot-password")} variant="secondary">
          {t.requestNewLink}
        </ButtonLink>
      </>
    );
  }

  return <ResetPasswordForm locale={locale} t={t} token={token} />;
}

export default async function ResetPasswordPage({ params, searchParams }: Props) {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  const t = getDictionary(locale).auth;

  return (
    <AuthShell title={t.resetTitle} lead={t.resetLead}>
      <Suspense fallback={<div className="h-24 rounded-lg bg-surface-raised motion-safe:animate-pulse" />}>
        <ResetContent searchParams={searchParams} locale={locale} t={t} />
      </Suspense>
    </AuthShell>
  );
}
