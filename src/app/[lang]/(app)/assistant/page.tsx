import type { Metadata } from "next";
import { Suspense } from "react";
import { AssistantChat } from "@/components/assistant-chat";
import { ButtonLink } from "@/components/button";
import { CardSkeleton } from "@/components/skeleton";
import { getDictionary, resolveLocale, type Dictionary, type Locale } from "@/i18n";
import { href } from "@/i18n/config";
import { getAccount } from "@/lib/data";
import { isPremium } from "@/lib/documents";
import { capabilities } from "@/lib/env";
import { requireUser } from "@/lib/session";

type Props = PageProps<"/[lang]/assistant">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDictionary(resolveLocale(lang)).assistant.title };
}

const card = "flex flex-col items-start gap-4 rounded-2xl border border-line bg-surface p-6";

async function AssistantContent({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const user = await requireUser(locale);
  const account = await getAccount(user.id);
  const t = dict.assistant;

  // The paywall is enforced again inside the action; this only explains it.
  if (!isPremium(account.premiumUntil)) {
    return (
      <div className={card}>
        <h2 className="text-2xl font-medium">{t.premiumTitle}</h2>
        <p className="text-base text-ink-muted">{t.premiumBody}</p>
        <ButtonLink href={href(locale, "/premium")}>{t.premiumCta}</ButtonLink>
      </div>
    );
  }

  if (!capabilities.assistant) {
    return (
      <div className={card}>
        <p className="text-base text-ink-muted">{t.errors.unavailable}</p>
      </div>
    );
  }

  return <AssistantChat locale={locale} t={t} />;
}

export default async function AssistantPage({ params }: Props) {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  const dict = getDictionary(locale);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-medium">{dict.assistant.title}</h1>
      <Suspense fallback={<CardSkeleton label={dict.common.loading} />}>
        <AssistantContent locale={locale} dict={dict} />
      </Suspense>
    </div>
  );
}
