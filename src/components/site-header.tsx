import { Suspense } from "react";
import { ButtonLink } from "@/components/button";
import { LocaleSwitch } from "@/components/locale-switch";
import { ThemePicker } from "@/components/theme-picker";
import { Wordmark } from "@/components/wordmark";
import type { Dictionary, Locale } from "@/i18n";
import { href } from "@/i18n/config";
import { getSession } from "@/lib/session";

/** "Vault" for signed-in visitors, "Sign in" for everyone else. Streams in. */
async function AccountLink({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const session = await getSession();
  return session ? (
    <ButtonLink href={href(locale, "/vault")} variant="secondary" size="sm">
      {dict.app.nav.vault}
    </ButtonLink>
  ) : (
    <ButtonLink href={href(locale, "/sign-in")} variant="secondary" size="sm">
      {dict.common.signIn}
    </ButtonLink>
  );
}

/**
 * Header for the public pages: a compact bar that floats off the top
 * edge over a blurred, translucent surface.
 */
export function SiteHeader({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  return (
    <header className="sticky top-4 z-40 mx-4">
      <div className="mx-auto flex max-w-3xl items-center justify-between gap-4 rounded-2xl border border-line bg-surface/80 px-4 py-2 backdrop-blur-md">
        <Wordmark href={href(locale)} />
        <div className="flex items-center gap-2">
          <Suspense fallback={null}>
            <LocaleSwitch current={locale} label={dict.common.language} />
          </Suspense>
          {/* Same footprint as the button, so the bar does not shift when it arrives. */}
          <Suspense fallback={<span className="h-8 w-20 rounded-lg bg-surface-raised" aria-hidden="true" />}>
            <AccountLink locale={locale} dict={dict} />
          </Suspense>
        </div>
      </div>
      <div className="mx-auto mt-2 flex max-w-3xl justify-end px-2">
        <ThemePicker label={dict.common.theme} names={dict.common.themes} />
      </div>
    </header>
  );
}
