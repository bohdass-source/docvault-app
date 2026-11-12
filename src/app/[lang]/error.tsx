"use client";

import { useParams } from "next/navigation";
import { useEffect } from "react";
import { Button, ButtonLink } from "@/components/button";
import { defaultLocale, hasLocale } from "@/i18n/config";
import { de } from "@/i18n/dictionaries/de";
import { en } from "@/i18n/dictionaries/en";

const text = { en: en.error, de: de.error };

/**
 * Error boundary for every page. Says plainly that something failed and
 * that the user's data is unaffected, and offers a retry. The technical
 * detail goes to the console, not to the reader.
 */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const params = useParams<{ lang?: string }>();
  const locale = hasLocale(params.lang) ? params.lang : defaultLocale;
  const t = text[locale];

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="content" className="flex flex-1 flex-col justify-center px-4 py-24">
      <div className="mx-auto flex w-full max-w-[680px] flex-col items-start gap-6">
        <h1 className="text-4xl font-medium">{t.title}</h1>
        <p className="text-lg text-ink-muted">{t.body}</p>
        <div className="flex flex-wrap gap-3">
          <Button onClick={reset}>{t.retry}</Button>
          <ButtonLink href={`/${locale}`} variant="secondary">
            {t.home}
          </ButtonLink>
        </div>
        {error.digest ? <p className="figure text-xs text-ink-faint">{error.digest}</p> : null}
      </div>
    </main>
  );
}
