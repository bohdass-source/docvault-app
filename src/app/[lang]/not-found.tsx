import { lang } from "next/root-params";
import { ButtonLink } from "@/components/button";
import { getDictionary } from "@/i18n";
import { defaultLocale, hasLocale, href } from "@/i18n/config";

// not-found receives no props, so the language comes from the root
// parameter. An unknown language (for example /xx/page) falls back to
// English instead of failing inside the 404 page itself.
export default async function NotFound() {
  const raw = await lang();
  const locale = hasLocale(raw) ? raw : defaultLocale;
  const t = getDictionary(locale).notFound;

  return (
    <main id="content" className="flex flex-1 flex-col justify-center px-4 py-24">
      <div className="mx-auto flex w-full max-w-[680px] flex-col items-start gap-6">
        <p className="label figure">404</p>
        <h1 className="text-4xl font-medium">{t.title}</h1>
        <p className="text-lg text-ink-muted">{t.body}</p>
        <ButtonLink href={href(locale)} variant="secondary">
          {t.cta}
        </ButtonLink>
      </div>
    </main>
  );
}
