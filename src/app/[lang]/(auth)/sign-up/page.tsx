import type { Metadata } from "next";
import Link from "next/link";
import { SignUpForm } from "@/components/auth-forms";
import { AuthShell, GoogleButton } from "@/components/auth-shell";
import { getDictionary, resolveLocale } from "@/i18n";
import { href } from "@/i18n/config";
import { capabilities } from "@/lib/env";

type Props = PageProps<"/[lang]/sign-up">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDictionary(resolveLocale(lang)).auth.signUpTitle };
}

export default async function SignUpPage({ params }: Props) {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  const dict = getDictionary(locale);
  const t = dict.auth;

  return (
    <AuthShell
      title={t.signUpTitle}
      lead={t.signUpLead}
      footer={
        <p>
          {t.haveAccount}{" "}
          <Link
            href={href(locale, "/sign-in")}
            className="font-medium text-ink underline underline-offset-4 transition-colors duration-300 ease-settle hover:text-accent"
          >
            {dict.common.signIn}
          </Link>
        </p>
      }
    >
      {capabilities.google ? <GoogleButton locale={locale} label={t.google} divider={t.or} /> : null}
      <SignUpForm locale={locale} t={t} />
    </AuthShell>
  );
}
