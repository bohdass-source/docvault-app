import type { Metadata } from "next";
import { Suspense } from "react";
import { ButtonLink } from "@/components/button";
import { ScanFlow } from "@/components/scan-flow";
import { CardSkeleton } from "@/components/skeleton";
import { getDictionary, resolveLocale, type Dictionary, type Locale } from "@/i18n";
import { href } from "@/i18n/config";
import { countDocuments, getAccount, listFolders } from "@/lib/data";
import { FREE_DOCUMENT_LIMIT, isPremium } from "@/lib/documents";
import { requireUser } from "@/lib/session";

type Props = PageProps<"/[lang]/scan">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDictionary(resolveLocale(lang)).scan.title };
}

async function ScanContent({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const user = await requireUser(locale);
  const [account, count, folders] = await Promise.all([
    getAccount(user.id),
    countDocuments(user.id),
    listFolders(user.id),
  ]);
  const t = dict.scan;

  // Mirrors the server-side limit in createDocumentAction, so a full
  // vault is explained up front instead of failing at the last step.
  if (!isPremium(account.premiumUntil) && count >= FREE_DOCUMENT_LIMIT) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-2xl border border-line bg-surface p-6">
        <h2 className="text-2xl font-medium">{t.limitTitle}</h2>
        <p className="text-base text-ink-muted">{t.limitBody}</p>
        <ButtonLink href={href(locale, "/premium")}>{t.limitCta}</ButtonLink>
      </div>
    );
  }

  return (
    <ScanFlow
      locale={locale}
      t={t}
      documents={dict.documents}
      files={dict.files}
      folders={folders.map(({ id, name }) => ({ id, name }))}
      backLabel={dict.common.back}
    />
  );
}

export default async function ScanPage({ params }: Props) {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  const dict = getDictionary(locale);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-medium">{dict.scan.title}</h1>
        <p className="text-base text-ink-muted">{dict.scan.lead}</p>
      </div>
      <Suspense fallback={<CardSkeleton label={dict.common.loading} />}>
        <ScanContent locale={locale} dict={dict} />
      </Suspense>
    </div>
  );
}
