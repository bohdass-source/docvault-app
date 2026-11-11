import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ButtonLink } from "@/components/button";
import { ExpiryBadge } from "@/components/expiry-badge";
import { RowsSkeleton } from "@/components/skeleton";
import { getDictionary, resolveLocale, type Dictionary, type Locale } from "@/i18n";
import { href } from "@/i18n/config";
import { getAccount, listDocuments } from "@/lib/data";
import {
  daysUntil,
  FREE_DOCUMENT_LIMIT,
  isPremium,
  utcToday,
  type DocumentKind,
} from "@/lib/documents";
import { fill, formatDate } from "@/lib/format";
import { requireUser } from "@/lib/session";

type Props = PageProps<"/[lang]/vault">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDictionary(resolveLocale(lang)).vault.title };
}

type Row = Awaited<ReturnType<typeof listDocuments>>[number] & { daysLeft: number };

function DocumentRow({ row, locale, dict }: { row: Row; locale: Locale; dict: Dictionary }) {
  return (
    <li>
      <Link
        href={href(locale, `/vault/${row.id}`)}
        className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-4 transition-colors duration-300 ease-settle hover:bg-surface-raised"
      >
        <span className="flex min-w-0 flex-col gap-1">
          <span className="truncate text-base font-medium text-ink">{row.title}</span>
          {/* Date first: when space runs out, the name is what gets cut. */}
          <span className="truncate text-sm text-ink-muted">
            <span className="figure">{formatDate(row.expiresOn, locale)}</span>
            {row.holderName ? ` · ${row.holderName}` : ""}
          </span>
        </span>
        <ExpiryBadge daysLeft={row.daysLeft} locale={locale} expiredLabel={dict.documents.expired} />
      </Link>
    </li>
  );
}

async function VaultContent({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const user = await requireUser(locale);
  const [account, documents] = await Promise.all([getAccount(user.id), listDocuments(user.id)]);
  const t = dict.vault;

  if (documents.length === 0) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-2xl border border-line bg-surface p-6">
        <h2 className="text-2xl font-medium">{t.emptyTitle}</h2>
        <p className="text-base text-ink-muted">{t.emptyBody}</p>
        <ButtonLink href={href(locale, "/scan")}>{t.emptyCta}</ButtonLink>
      </div>
    );
  }

  const today = utcToday();
  const rows: Row[] = documents.map((document) => ({
    ...document,
    daysLeft: daysUntil(document.expiresOn, today),
  }));

  // Rows arrive sorted by expiry, so groups appear in order of their most urgent document.
  const groups = new Map<DocumentKind, Row[]>();
  for (const row of rows) {
    groups.set(row.type, [...(groups.get(row.type) ?? []), row]);
  }

  const next = rows.find((row) => row.daysLeft >= 0) ?? rows[0];
  const premium = isPremium(account.premiumUntil);
  const used = Math.min(rows.length, FREE_DOCUMENT_LIMIT);

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col gap-4">
        <p className="flex items-baseline gap-3">
          <span className="figure text-6xl font-medium text-ink">{rows.length}</span>
          <span className="text-base text-ink-muted">
            {rows.length === 1 ? t.watchingOne : t.watchingMany}
          </span>
        </p>

        {next && rows.length > 1 ? (
          <div className="flex flex-col gap-2">
            <p className="label">{t.nextUp}</p>
            <ul>
              <DocumentRow row={next} locale={locale} dict={dict} />
            </ul>
          </div>
        ) : null}

        <ButtonLink href={href(locale, "/scan")} className="self-start">
          {t.add}
        </ButtonLink>

        {!premium ? (
          <div className="flex flex-col gap-2">
            <div className="h-1 overflow-hidden rounded-full bg-surface-hover" aria-hidden="true">
              <div
                className="h-full origin-left rounded-full bg-accent"
                style={{ transform: `scaleX(${used / FREE_DOCUMENT_LIMIT})` }}
              />
            </div>
            <p className="figure text-xs text-ink-faint">
              {fill(t.freeUsage, { count: used, limit: FREE_DOCUMENT_LIMIT })}
              {rows.length >= FREE_DOCUMENT_LIMIT ? (
                <>
                  {" · "}
                  <Link
                    href={href(locale, "/premium")}
                    className="text-ink underline underline-offset-4 transition-colors duration-300 ease-settle hover:text-accent"
                  >
                    {t.upgrade}
                  </Link>
                </>
              ) : null}
            </p>
          </div>
        ) : null}
      </section>

      {[...groups.entries()].map(([type, items]) => (
        <section key={type} className="flex flex-col gap-3">
          <h2 className="label flex items-baseline justify-between">
            <span>{dict.documents.types[type]}</span>
            <span className="figure">{items.length}</span>
          </h2>
          <ul className="flex flex-col gap-3">
            {items.map((row) => (
              <DocumentRow key={row.id} row={row} locale={locale} dict={dict} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

// The page is a static shell. Everything that depends on the session
// lives in a child behind Suspense and streams in.
export default async function VaultPage({ params }: Props) {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  const dict = getDictionary(locale);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-medium">{dict.vault.title}</h1>
      <Suspense fallback={<RowsSkeleton label={dict.common.loading} />}>
        <VaultContent locale={locale} dict={dict} />
      </Suspense>
    </div>
  );
}
