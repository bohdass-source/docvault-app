import type { Metadata } from "next";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { legal, operator, operatorComplete, type LegalDocument } from "@/content/legal";
import { getDictionary, resolveLocale, type Locale } from "@/i18n";
import { pageMetadata } from "@/lib/metadata";

type RouteProps = { params: Promise<{ lang: string }> };
type Kind = "privacy" | "terms" | "imprint";

/** The operator's details, or a plain statement that they are not published yet. */
function OperatorBlock({ locale }: { locale: Locale }) {
  const t = legal[locale];
  return (
    <section className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-6">
      <h2 className="label">{t.operatorHeading}</h2>
      {operatorComplete ? (
        <address className="flex flex-col gap-1 text-base text-ink not-italic">
          <span>{operator.name}</span>
          <span>{operator.street}</span>
          <span>{operator.postalCodeAndCity}</span>
          {operator.country ? <span>{operator.country}</span> : null}
          <a
            href={`mailto:${operator.email}`}
            className="figure text-sm text-ink-muted underline underline-offset-4 transition-colors duration-300 ease-settle hover:text-ink"
          >
            {operator.email}
          </a>
        </address>
      ) : (
        <p className="text-base text-warn">{t.operatorMissing}</p>
      )}
    </section>
  );
}

function Sections({ document }: { document: LegalDocument }) {
  return (
    <>
      {document.sections.map((section) => (
        <section key={section.heading} className="flex max-w-[680px] flex-col gap-3">
          <h2 className="text-2xl font-medium">{section.heading}</h2>
          {section.paragraphs?.map((paragraph) => (
            <p key={paragraph} className="text-base text-ink-muted">
              {paragraph}
            </p>
          ))}
          {section.list ? (
            <ul className="flex flex-col gap-2">
              {section.list.map((item) => (
                <li key={item} className="flex gap-3 text-base text-ink-muted">
                  <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                  {item}
                </li>
              ))}
            </ul>
          ) : null}
        </section>
      ))}
    </>
  );
}

/** Builds one of the three legal routes. They stay out of search until the operator is named. */
export function legalRoute(kind: Kind) {
  async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
    const { lang } = await params;
    const locale = resolveLocale(lang);
    const document = legal[locale][kind];
    return pageMetadata({
      locale,
      path: `/${kind}`,
      title: document.title,
      description: document.description,
      index: operatorComplete,
    });
  }

  async function Page({ params }: RouteProps) {
    const { lang } = await params;
    const locale = resolveLocale(lang);
    const dict = getDictionary(locale);
    const t = legal[locale];
    const document = t[kind];

    return (
      <>
        <SiteHeader locale={locale} dict={dict} />
        <main id="content" className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-10 px-4 py-16">
          <header className="flex max-w-[680px] flex-col gap-4">
            <h1 className="text-4xl font-medium sm:text-5xl">{document.title}</h1>
            <p className="text-lg text-ink-muted">{document.intro}</p>
          </header>
          <OperatorBlock locale={locale} />
          {kind === "imprint" ? null : <Sections document={t[kind]} />}
        </main>
        <SiteFooter locale={locale} />
      </>
    );
  }

  return { generateMetadata, Page };
}
