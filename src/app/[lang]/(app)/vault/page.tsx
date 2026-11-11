import type { Metadata } from "next";
import { Suspense } from "react";
import { RowsSkeleton } from "@/components/skeleton";
import { getDictionary, resolveLocale, type Dictionary, type Locale } from "@/i18n";
import { requireUser } from "@/lib/session";

type Props = PageProps<"/[lang]/vault">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDictionary(resolveLocale(lang)).app.nav.vault };
}

// Phase 2 stub: proves the session gate. The library arrives in phase 3.
async function VaultContent({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const user = await requireUser(locale);

  return (
    <p className="text-base text-ink-muted">
      {dict.app.signedInAs} <span className="figure text-ink">{user.email}</span>
    </p>
  );
}

// The page itself stays a static shell. Everything that depends on the
// session lives in a child behind Suspense and streams in.
export default async function VaultPage({ params }: Props) {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  const dict = getDictionary(locale);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-medium">{dict.app.nav.vault}</h1>
      <Suspense fallback={<RowsSkeleton label={dict.common.loading} />}>
        <VaultContent locale={locale} dict={dict} />
      </Suspense>
    </div>
  );
}
