import type { Metadata } from "next";
import { Suspense } from "react";
import { signOutAction } from "@/actions/auth";
import { Button } from "@/components/button";
import { LocaleSwitch } from "@/components/locale-switch";
import { Wordmark } from "@/components/wordmark";
import { getDictionary, resolveLocale } from "@/i18n";
import { href } from "@/i18n/config";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

// The shell is static. The session is read by each page behind the
// loading boundary, never at the top of this layout, so the frame paints
// immediately and the private content streams in.
export default async function AppLayout({ children, params }: LayoutProps<"/[lang]">) {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  const dict = getDictionary(locale);

  return (
    <>
      <header className="flex items-center justify-between gap-4 px-4 py-4">
        <Wordmark href={href(locale, "/vault")} />
        <div className="flex items-center gap-2">
          <Suspense fallback={null}>
            <LocaleSwitch current={locale} label={dict.common.language} />
          </Suspense>
          <form action={signOutAction}>
            <input type="hidden" name="locale" value={locale} />
            <Button type="submit" variant="ghost" size="sm">
              {dict.common.signOut}
            </Button>
          </form>
        </div>
      </header>
      <main id="content" className="mx-auto flex w-full max-w-2xl flex-1 flex-col px-4 py-8">
        {children}
      </main>
    </>
  );
}
