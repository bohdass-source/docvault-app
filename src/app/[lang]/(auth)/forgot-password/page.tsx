import type { Metadata } from "next";
import Link from "next/link";
import { ForgotPasswordForm } from "@/components/auth-forms";
import { AuthShell } from "@/components/auth-shell";
import { getDictionary, resolveLocale } from "@/i18n";
import { href } from "@/i18n/config";

type Props = PageProps<"/[lang]/forgot-password">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDictionary(resolveLocale(lang)).auth.forgotTitle };
}

export default async function ForgotPasswordPage({ params }: Props) {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  const t = getDictionary(locale).auth;

  return (
    <AuthShell
      title={t.forgotTitle}
      lead={t.forgotLead}
      footer={
        <Link
          href={href(locale, "/sign-in")}
          className="font-medium text-ink underline underline-offset-4 transition-colors duration-300 ease-settle hover:text-accent"
        >
          {t.backToSignIn}
        </Link>
      }
    >
      <ForgotPasswordForm locale={locale} t={t} />
    </AuthShell>
  );
}
