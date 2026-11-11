import type { Metadata } from "next";
import { Suspense } from "react";
import { ButtonLink } from "@/components/button";
import { SiteHeader } from "@/components/site-header";
import { getDictionary, resolveLocale, type Dictionary, type Locale } from "@/i18n";
import { href } from "@/i18n/config";
import { stripe, syncSubscription } from "@/lib/billing";
import { requireUser } from "@/lib/session";

type Props = PageProps<"/[lang]/premium/success">;

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

type Outcome = "active" | "pending" | "invalid";

/**
 * Stripe redirects here right after payment, usually before its webhook
 * arrives. Syncing the subscription now means the buyer never lands in
 * a vault that still shows the free limit.
 */
async function confirm(sessionId: string, userId: string): Promise<Outcome> {
  if (!stripe) return "pending";

  let session;
  try {
    session = await stripe.checkout.sessions.retrieve(sessionId, { expand: ["subscription"] });
  } catch {
    return "invalid";
  }

  // The id comes from the URL. Only the account that started this
  // checkout may use it to activate anything.
  if (session.client_reference_id !== userId) return "invalid";

  const subscription = session.subscription;
  if (session.status !== "complete" || !subscription || typeof subscription === "string") {
    return "pending";
  }

  const synced = await syncSubscription(subscription);
  return synced?.userId === userId ? "active" : "pending";
}

async function Result({
  searchParams,
  locale,
  t,
}: {
  searchParams: Props["searchParams"];
  locale: Locale;
  t: Dictionary["premium"];
}) {
  const user = await requireUser(locale);
  const { session_id: sessionId } = await searchParams;
  const outcome = typeof sessionId === "string" && sessionId ? await confirm(sessionId, user.id) : "invalid";

  if (outcome === "active") {
    return (
      <>
        <h1 className="text-4xl font-medium">{t.successTitle}</h1>
        <p className="text-lg text-ink-muted">{t.successBody}</p>
        <ButtonLink href={href(locale, "/vault")}>{t.successCta}</ButtonLink>
      </>
    );
  }

  return (
    <>
      <h1 className="text-4xl font-medium">{t.title}</h1>
      <p className="text-lg text-ink-muted">{outcome === "pending" ? t.successPending : t.successInvalid}</p>
      <ButtonLink href={href(locale, "/premium")} variant="secondary">
        {t.backToPremium}
      </ButtonLink>
    </>
  );
}

export default async function PremiumSuccessPage({ params, searchParams }: Props) {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  const dict = getDictionary(locale);

  return (
    <>
      <SiteHeader locale={locale} dict={dict} />
      <main id="content" className="mx-auto flex w-full max-w-2xl flex-1 flex-col items-start gap-6 px-4 py-16">
        <Suspense fallback={<div className="h-32 w-full rounded-2xl bg-surface motion-safe:animate-pulse" />}>
          <Result searchParams={searchParams} locale={locale} t={dict.premium} />
        </Suspense>
      </main>
    </>
  );
}
