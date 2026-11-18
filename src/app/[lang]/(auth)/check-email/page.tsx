import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth-shell";
import { getDictionary, resolveLocale } from "@/i18n";
import { href } from "@/i18n/config";

type Props = PageProps<"/[lang]/check-email">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDictionary(resolveLocale(lang)).auth.checkEmailTitle };
}

export default async function CheckEmailPage({ params }: Props) {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  const t = getDictionary(locale).auth;

  return (
    <AuthShell
      title={t.checkEmailTitle}
      lead={t.checkEmailLead}
      footer={
        <Link
          href={href(locale, "/sign-in")}
          className="font-medium text-ink underline underline-offset-4 transition-colors duration-300 ease-settle hover:text-accent"
        >
          {t.backToSignIn}
        </Link>
      }
    >
      <p className="text-base text-ink">{t.checkEmailSentTo}</p>
      <p className="text-sm text-ink-muted">{t.checkEmailHint}</p>
    </AuthShell>
  );
}
