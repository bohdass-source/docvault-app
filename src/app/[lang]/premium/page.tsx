import { CheckIcon, ClockIcon } from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import { Suspense } from "react";
import { openPortalAction, startCheckoutAction } from "@/actions/billing";
import { Button, ButtonLink } from "@/components/button";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { getDictionary, resolveLocale, type Dictionary, type Locale } from "@/i18n";
import { href } from "@/i18n/config";
import { getPlanPrice } from "@/lib/billing";
import { getBilling } from "@/lib/data";
import { isPremium } from "@/lib/documents";
import { capabilities } from "@/lib/env";
import { fill, formatDate } from "@/lib/format";
import { pageMetadata } from "@/lib/metadata";
import { getSession } from "@/lib/session";

type Props = PageProps<"/[lang]/premium">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  const t = getDictionary(locale).premium;
  return pageMetadata({ locale, path: "/premium", title: t.title, description: t.description });
}

/** Price from Stripe. Cached, so it is part of the static shell. */
async function Price({ locale, t }: { locale: Locale; t: Dictionary["premium"] }) {
  const price = await getPlanPrice();
  if (!price) return null;

  const amount = new Intl.NumberFormat(locale === "de" ? "de-DE" : "en-GB", {
    style: "currency",
    currency: price.currency.toUpperCase(),
    minimumFractionDigits: price.unitAmount % 100 === 0 ? 0 : 2,
  }).format(price.unitAmount / 100);

  return (
    <p className="flex items-baseline gap-2">
      <span className="figure text-5xl font-medium text-ink">{amount}</span>
      <span className="text-base text-ink-muted">{t.perMonth}</span>
    </p>
  );
}

/** The call to action depends on who is looking, so it streams in. */
async function PlanAction({ locale, t }: { locale: Locale; t: Dictionary["premium"] }) {
  const session = await getSession();

  if (!session) {
    return <ButtonLink href={href(locale, "/sign-up")}>{t.ctaSignedOut}</ButtonLink>;
  }

  const billing = await getBilling(session.user.id);

  if (isPremium(billing.premiumUntil) && billing.subscription) {
    const date = formatDate(billing.subscription.currentPeriodEnd, locale);
    return (
      <div className="flex flex-col items-start gap-4">
        <p className="text-base text-ok">
          {fill(billing.subscription.cancelAtPeriodEnd ? t.endsOn : t.activeUntil, { date })}
        </p>
        <form action={openPortalAction}>
          <input type="hidden" name="locale" value={locale} />
          <Button type="submit" variant="secondary">
            {t.manage}
          </Button>
        </form>
      </div>
    );
  }

  if (!capabilities.stripe) {
    return <p className="text-base text-ink-muted">{t.notLive}</p>;
  }

  return (
    <form action={startCheckoutAction}>
      <input type="hidden" name="locale" value={locale} />
      <Button type="submit">{t.cta}</Button>
    </form>
  );
}

export default async function PremiumPage({ params }: Props) {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  const dict = getDictionary(locale);
  const t = dict.premium;

  return (
    <>
      <SiteHeader locale={locale} dict={dict} />
      <main id="content" className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-8 px-4 py-16">
        <div className="flex flex-col gap-4">
          <p className="label">{t.title}</p>
          <h1 className="text-4xl font-medium sm:text-5xl">{t.headline}</h1>
          <p className="text-lg text-ink-muted">{t.lead}</p>
        </div>

        <section className="flex flex-col gap-6 rounded-2xl border border-line bg-surface p-6">
          <div className="flex flex-col gap-2">
            <h2 className="text-2xl font-medium">{t.planName}</h2>
            <Price locale={locale} t={t} />
          </div>

          <div className="flex flex-col gap-3">
            <h3 className="label">{t.includesTitle}</h3>
            <ul className="flex flex-col gap-2">
              {t.includes.map((item) => (
                <li key={item} className="flex items-start gap-3 text-base text-ink">
                  <CheckIcon size={20} weight="bold" className="mt-1 shrink-0 text-accent" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <Suspense fallback={<div className="h-10 w-48 rounded-lg bg-surface-raised motion-safe:animate-pulse" />}>
            <PlanAction locale={locale} t={t} />
          </Suspense>

          <p className="text-sm text-ink-faint">{t.terms}</p>
        </section>

        <section className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-6">
          <h2 className="label">{t.plannedTitle}</h2>
          <ul className="flex flex-col gap-2">
            {t.planned.map((item) => (
              <li key={item} className="flex items-start gap-3 text-base text-ink-muted">
                <ClockIcon size={20} className="mt-1 shrink-0 text-ink-faint" aria-hidden="true" />
                {item}
              </li>
            ))}
          </ul>
          <p className="text-sm text-ink-faint">{t.plannedNote}</p>
        </section>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
