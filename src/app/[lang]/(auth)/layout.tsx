import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LegalLinks } from "@/components/legal-links";
import { LocaleSwitch } from "@/components/locale-switch";
import { ThemePicker } from "@/components/theme-picker";
import { Wordmark } from "@/components/wordmark";
import { getDictionary, resolveLocale, type Locale } from "@/i18n";
import { href } from "@/i18n/config";
import { getSession } from "@/lib/session";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

/** Signed-in visitors have no use for the auth screens. Streams in, renders nothing. */
async function RedirectIfSignedIn({ locale }: { locale: Locale }) {
  const session = await getSession();
  if (session) redirect(href(locale, "/vault"));
  return null;
}

export default async function AuthLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  const dict = getDictionary(locale);

  return (
    <>
      <header className="flex items-center justify-between px-4 py-4">
        <Wordmark href={href(locale)} />
        <Suspense fallback={null}>
          <LocaleSwitch current={locale} label={dict.common.language} />
        </Suspense>
      </header>
      <div className="flex justify-end px-4">
        <ThemePicker label={dict.common.theme} names={dict.common.themes} />
      </div>
      <main id="content" className="flex flex-1 flex-col items-center px-4 py-12">
        <div className="w-full max-w-sm">{children}</div>
      </main>
      <footer className="flex justify-center px-4 pb-8">
        <LegalLinks locale={locale} />
      </footer>
      <Suspense fallback={null}>
        <RedirectIfSignedIn locale={locale} />
      </Suspense>
    </>
  );
}
