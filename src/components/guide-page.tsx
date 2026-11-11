import type { Metadata } from "next";
import { ButtonLink } from "@/components/button";
import { Faq, FaqJsonLd } from "@/components/faq";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { comparison, guides, type Guide } from "@/content/guides";
import { getDictionary, resolveLocale, type Locale } from "@/i18n";
import { href } from "@/i18n/config";
import { pageMetadata } from "@/lib/metadata";
import { comparisonPath, type GuideSlug } from "@/lib/site";

type RouteProps = { params: Promise<{ lang: string }> };

/** Renders one guide: heading, sections, optional table, FAQ and a single call to action. */
function GuideArticle({ locale, guide }: { locale: Locale; guide: Guide }) {
  const dict = getDictionary(locale);

  return (
    <>
      <SiteHeader locale={locale} dict={dict} />
      <main id="content" className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-16">
        <article className="flex flex-col gap-12">
          <header className="flex max-w-[680px] flex-col gap-6">
            <p className="label">{guide.label}</p>
            <h1 className="text-4xl font-medium sm:text-5xl">{guide.h1}</h1>
            <p className="text-lg text-ink-muted">{guide.intro}</p>
          </header>

          {guide.sections.map((section) => (
            <section key={section.heading} className="flex flex-col gap-4">
              <h2 className="text-2xl font-medium sm:text-3xl">{section.heading}</h2>

              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph} className="max-w-[680px] text-base text-ink-muted">
                  {paragraph}
                </p>
              ))}

              {section.list ? (
                <ul className="flex max-w-[680px] flex-col gap-2">
                  {section.list.map((item) => (
                    <li key={item} className="flex gap-3 text-base text-ink-muted">
                      <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-accent" aria-hidden="true" />
                      {item}
                    </li>
                  ))}
                </ul>
              ) : null}

              {section.table ? (
                // Wide tables scroll inside their own box, never the page.
                <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
                  <table className="w-full min-w-[560px] border-collapse text-left text-sm">
                    <thead>
                      <tr>
                        {section.table.head.map((cell, index) => (
                          <th key={`${cell}-${index}`} scope="col" className="label p-4 font-normal">
                            {cell}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {section.table.rows.map((row) => (
                        <tr key={row[0]}>
                          {row.map((cell, index) =>
                            index === 0 ? (
                              <th key={index} scope="row" className="p-4 align-top font-medium text-ink">
                                {cell}
                              </th>
                            ) : (
                              <td key={index} className="p-4 align-top text-ink-muted">
                                {cell}
                              </td>
                            ),
                          )}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}
            </section>
          ))}

          {guide.note ? <p className="max-w-[680px] text-sm text-ink-faint">{guide.note}</p> : null}

          <section className="flex flex-col gap-4">
            <Faq items={guide.faq} />
            <FaqJsonLd items={guide.faq} />
          </section>

          <section className="flex flex-col items-start gap-4 rounded-3xl border border-line bg-surface p-6 sm:p-10">
            <h2 className="text-3xl font-medium">{guide.cta.title}</h2>
            <p className="text-lg text-ink-muted">{guide.cta.body}</p>
            <ButtonLink href={href(locale, "/sign-up")}>{dict.home.cta}</ButtonLink>
          </section>
        </article>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}

function route(path: string, pick: (locale: Locale) => Guide) {
  async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
    const { lang } = await params;
    const locale = resolveLocale(lang);
    const guide = pick(locale);
    return pageMetadata({ locale, path, title: guide.title, description: guide.description, absoluteTitle: true });
  }

  async function Page({ params }: RouteProps) {
    const { lang } = await params;
    const locale = resolveLocale(lang);
    return <GuideArticle locale={locale} guide={pick(locale)} />;
  }

  return { generateMetadata, Page };
}

/** Builds the page and its metadata for one guide. Each route file is three lines. */
export function guideRoute(slug: GuideSlug) {
  return route(`/${slug}`, (locale) => guides[locale][slug]);
}

export function comparisonRoute() {
  return route(comparisonPath, (locale) => comparison[locale]);
}
