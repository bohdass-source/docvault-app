import {
  ArrowsClockwiseIcon,
  BellRingingIcon,
  LockKeyIcon,
  ScanIcon,
  UsersThreeIcon,
} from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import { ButtonLink } from "@/components/button";
import { Faq, FaqJsonLd } from "@/components/faq";
import { Reveal } from "@/components/reveal";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { TaglineReveal } from "@/components/tagline-reveal";
import { VaultPreview } from "@/components/vault-preview";
import { landing } from "@/content/landing";
import { getDictionary, resolveLocale } from "@/i18n";
import { href } from "@/i18n/config";
import { pageMetadata } from "@/lib/metadata";

type Props = PageProps<"/[lang]">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  const dict = getDictionary(locale);
  return pageMetadata({
    locale,
    path: "/",
    title: dict.meta.title,
    description: dict.meta.description,
    absoluteTitle: true,
  });
}

const benefitIcons = [ScanIcon, BellRingingIcon, UsersThreeIcon, LockKeyIcon, ArrowsClockwiseIcon];

const section = "mx-auto flex w-full max-w-3xl flex-col gap-8 px-4 py-16";
const sectionHeading = "text-3xl font-medium sm:text-4xl";

export default async function HomePage({ params }: Props) {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  const dict = getDictionary(locale);
  const content = landing[locale];
  const signUp = href(locale, "/sign-up");

  return (
    <>
      <SiteHeader locale={locale} dict={dict} />

      <main id="content" className="flex flex-1 flex-col">
        {/* Hero: one promise, one action, one proof line. */}
        <section className="mx-auto flex w-full max-w-3xl flex-col gap-10 px-4 pt-16 pb-16 sm:pt-24">
          <div className="flex flex-col items-start gap-6">
            <p className="label">{dict.home.eyebrow}</p>
            <h1 className="max-w-[680px] bg-linear-to-r from-hero-from to-hero-to bg-clip-text text-4xl font-medium text-transparent sm:text-5xl">
              {dict.home.headline.map((line) => (
                <span key={line} className="sm:block">
                  {line}{" "}
                </span>
              ))}
            </h1>
            <p className="max-w-[680px] text-lg text-ink-muted">{dict.home.subheadline}</p>
            <ButtonLink href={signUp}>{dict.home.cta}</ButtonLink>
            <p className="text-sm text-ink-faint">{dict.home.proof}</p>
          </div>
          <VaultPreview preview={content.preview} />
        </section>

        {/* Problem to solution */}
        <Reveal>
          <section className={section}>
            <div className="flex flex-col gap-4">
              <p className="label">{content.problem.label}</p>
              <h2 className={sectionHeading}>{content.problem.title}</h2>
            </div>
            <div className="flex max-w-[680px] flex-col gap-4">
              {content.problem.body.map((paragraph) => (
                <p key={paragraph} className="text-lg text-ink-muted">
                  {paragraph}
                </p>
              ))}
            </div>
          </section>
        </Reveal>

        {/* Benefits */}
        <Reveal>
          <section className={section}>
            <div className="flex flex-col gap-4">
              <p className="label">{content.benefits.label}</p>
              <h2 className={sectionHeading}>{content.benefits.title}</h2>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2">
              {content.benefits.items.map((item, index) => {
                const Icon = benefitIcons[index] ?? ScanIcon;
                return (
                  <li
                    key={item.title}
                    // An odd last card spans the row instead of sitting alone.
                    className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-6 sm:last:odd:col-span-2"
                  >
                    <Icon size={24} className="text-accent" aria-hidden="true" />
                    <h3 className="text-xl font-medium">{item.title}</h3>
                    <p className="text-base text-ink-muted">{item.body}</p>
                  </li>
                );
              })}
            </ul>
          </section>
        </Reveal>

        {/* How it works */}
        <Reveal>
          <section className={section}>
            <div className="flex flex-col gap-4">
              <p className="label">{content.steps.label}</p>
              <h2 className={sectionHeading}>{content.steps.title}</h2>
            </div>
            <ol className="grid gap-4 sm:grid-cols-3">
              {content.steps.items.map((step, index) => (
                <li
                  key={step.title}
                  className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-6"
                >
                  <span className="figure text-sm text-accent">{String(index + 1).padStart(2, "0")}</span>
                  <h3 className="text-xl font-medium">{step.title}</h3>
                  <p className="text-base text-ink-muted">{step.body}</p>
                </li>
              ))}
            </ol>
          </section>
        </Reveal>

        {/* Tagline, revealed word by word */}
        <section className="mx-auto w-full max-w-3xl px-4 py-24">
          <div className="max-w-[680px]">
            <TaglineReveal lines={content.tagline} />
          </div>
        </section>

        {/* Product facts in place of social proof: there are no users to quote yet. */}
        <Reveal>
          <section className={section}>
            <p className="label">{content.facts.label}</p>
            <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
              {content.facts.items.map((fact) => (
                <div
                  key={fact.caption}
                  className="flex flex-col gap-2 rounded-2xl border border-line bg-surface p-4"
                >
                  <dt className="order-2 text-sm text-ink-muted">{fact.caption}</dt>
                  <dd className="figure order-1 text-2xl font-medium text-ink">{fact.figure}</dd>
                </div>
              ))}
            </dl>
          </section>
        </Reveal>

        {/* FAQ */}
        <Reveal>
          <section className={section}>
            <div className="flex flex-col gap-4">
              <p className="label">{content.faq.label}</p>
              <h2 className={sectionHeading}>{content.faq.title}</h2>
            </div>
            <Faq items={content.faq.items} />
            <FaqJsonLd items={content.faq.items} />
          </section>
        </Reveal>

        {/* Final call to action, same as the top */}
        <Reveal>
          <section className="mx-auto w-full max-w-3xl px-4 py-16">
            <div className="flex flex-col items-start gap-4 rounded-3xl border border-line bg-surface p-6 sm:p-10">
              <h2 className={sectionHeading}>{content.final.title}</h2>
              <p className="text-lg text-ink-muted">{content.final.body}</p>
              <ButtonLink href={signUp}>{dict.home.cta}</ButtonLink>
            </div>
          </section>
        </Reveal>
      </main>

      <SiteFooter locale={locale} />
    </>
  );
}
