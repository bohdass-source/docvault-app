import { ButtonLink } from "@/components/button";
import { getDictionary, resolveLocale } from "@/i18n";
import { href } from "@/i18n/config";

// Phase 1 placeholder: the promise and the one call to action.
// The full landing page is built in phase 5.
export default async function HomePage({ params }: PageProps<"/[lang]">) {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  const dict = getDictionary(locale);

  return (
    <main id="content" className="flex flex-1 flex-col justify-center px-4 py-24">
      <div className="mx-auto flex w-full max-w-[680px] flex-col items-start gap-6">
        <p className="label">{dict.home.eyebrow}</p>
        <h1 className="bg-linear-to-r from-hero-from to-hero-to bg-clip-text text-4xl font-medium text-transparent sm:text-6xl">
          {dict.home.headline.map((line) => (
            <span key={line} className="block">
              {line}
            </span>
          ))}
        </h1>
        <p className="text-lg text-ink-muted">{dict.home.subheadline}</p>
        <ButtonLink href={href(locale, "/sign-up")}>{dict.home.cta}</ButtonLink>
        <p className="text-sm text-ink-faint">{dict.home.proof}</p>
      </div>
    </main>
  );
}
