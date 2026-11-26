import { PaperclipIcon } from "@phosphor-icons/react/dist/ssr";
import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ButtonLink } from "@/components/button";
import { ExpiryBadge } from "@/components/expiry-badge";
import { RowsSkeleton } from "@/components/skeleton";
import { getDictionary, resolveLocale, type Dictionary, type Locale } from "@/i18n";
import { href } from "@/i18n/config";
import { getAccount, listDocuments } from "@/lib/data";
import { daysUntil, FREE_DOCUMENT_LIMIT, isPremium, utcToday } from "@/lib/documents";
import { fill, formatDate, formatMoney } from "@/lib/format";
import { requireUser } from "@/lib/session";

type Props = PageProps<"/[lang]/vault">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDictionary(resolveLocale(lang)).vault.title };
}

const sorts = ["expiry", "newest", "oldest", "name"] as const;
const groups = ["type", "folder", "none"] as const;
type Sort = (typeof sorts)[number];
type Group = (typeof groups)[number];

type Row = Awaited<ReturnType<typeof listDocuments>>[number] & { daysLeft: number };

function DocumentRow({ row, locale, dict }: { row: Row; locale: Locale; dict: Dictionary }) {
  const price =
    row.amountCents !== null && row.currency ? formatMoney(row.amountCents, row.currency, locale) : null;
  const details = [row.trial ? dict.documents.trialBadge : null, row.holderName, price].filter(Boolean).join(" · ");

  return (
    <li>
      <Link
        href={href(locale, `/vault/${row.id}`)}
        className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-4 transition-colors duration-300 ease-settle hover:bg-surface-raised"
      >
        <span className="flex min-w-0 flex-col gap-1">
          <span className="flex items-center gap-2">
            <span className="truncate text-base font-medium text-ink">{row.title}</span>
            {row.file ? (
              <PaperclipIcon size={16} className="shrink-0 text-ink-faint" aria-hidden="true" />
            ) : null}
          </span>
          {/* Date first: when space runs out, the rest is what gets cut. */}
          <span className="truncate text-sm text-ink-muted">
            <span className="figure">{formatDate(row.expiresOn, locale)}</span>
            {details ? ` · ${details}` : ""}
          </span>
        </span>
        <ExpiryBadge daysLeft={row.daysLeft} locale={locale} expiredLabel={dict.documents.expired} />
      </Link>
    </li>
  );
}

/** A row of links that switch one query parameter and keep the other. */
function Switcher<T extends string>({
  label,
  options,
  current,
  labels,
  hrefFor,
}: {
  label: string;
  options: readonly T[];
  current: T;
  labels: Record<T, string>;
  hrefFor: (value: T) => string;
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className="label">{label}</p>
      <div className="flex flex-wrap gap-2">
        {options.map((option) => (
          <Link
            key={option}
            href={hrefFor(option)}
            aria-current={option === current ? "true" : undefined}
            className={
              "rounded-lg border px-3 py-1 text-sm transition-colors duration-300 ease-settle " +
              (option === current
                ? "border-accent bg-surface-raised text-ink"
                : "border-line bg-surface text-ink-muted hover:text-ink")
            }
          >
            {labels[option]}
          </Link>
        ))}
      </div>
    </div>
  );
}

async function VaultContent({
  locale,
  dict,
  searchParams,
}: {
  locale: Locale;
  dict: Dictionary;
  searchParams: Props["searchParams"];
}) {
  const user = await requireUser(locale);
  const [account, documents, query] = await Promise.all([
    getAccount(user.id),
    listDocuments(user.id),
    searchParams,
  ]);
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

  const sort: Sort = sorts.find((value) => value === query.sort) ?? "expiry";
  const group: Group = groups.find((value) => value === query.group) ?? "type";

  const today = utcToday();
  const rows: Row[] = documents.map((document) => ({
    ...document,
    daysLeft: daysUntil(document.expiresOn, today),
  }));

  // The most urgent item is always computed from expiry, whatever the sort.
  const next = rows.find((row) => row.daysLeft >= 0) ?? rows[0];

  const sorted = [...rows].sort((a, b) => {
    if (sort === "newest") return b.createdAt.getTime() - a.createdAt.getTime();
    if (sort === "oldest") return a.createdAt.getTime() - b.createdAt.getTime();
    if (sort === "name") return a.title.localeCompare(b.title, locale);
    return a.expiresOn.getTime() - b.expiresOn.getTime();
  });

  // Groups keep the order in which their first row appears.
  const sections = new Map<string, { title: string | null; items: Row[] }>();
  for (const row of sorted) {
    const key = group === "type" ? row.type : group === "folder" ? (row.folder?.id ?? "") : "all";
    const title =
      group === "type"
        ? dict.documents.types[row.type]
        : group === "folder"
          ? (row.folder?.name ?? dict.folders.unfiled)
          : null;
    const section = sections.get(key) ?? { title, items: [] };
    section.items.push(row);
    sections.set(key, section);
  }

  const premium = isPremium(account.premiumUntil);
  const used = Math.min(rows.length, FREE_DOCUMENT_LIMIT);
  const link = (nextSort: Sort, nextGroup: Group) =>
    `${href(locale, "/vault")}?sort=${nextSort}&group=${nextGroup}`;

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

      {rows.length > 1 ? (
        <section className="flex flex-col gap-4">
          <Switcher
            label={t.groupLabel}
            options={groups}
            current={group}
            labels={t.group}
            hrefFor={(value) => link(sort, value)}
          />
          <Switcher
            label={t.sortLabel}
            options={sorts}
            current={sort}
            labels={t.sort}
            hrefFor={(value) => link(value, group)}
          />
        </section>
      ) : null}

      {[...sections.entries()].map(([key, section]) => (
        <section key={key} className="flex flex-col gap-3">
          {section.title ? (
            <h2 className="label flex items-baseline justify-between">
              <span>{section.title}</span>
              <span className="figure">{section.items.length}</span>
            </h2>
          ) : null}
          <ul className="flex flex-col gap-3">
            {section.items.map((row) => (
              <DocumentRow key={row.id} row={row} locale={locale} dict={dict} />
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}

// The page is a static shell. Everything that depends on the session or
// the query string lives in a child behind Suspense and streams in.
export default async function VaultPage({ params, searchParams }: Props) {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  const dict = getDictionary(locale);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-medium">{dict.vault.title}</h1>
      <Suspense fallback={<RowsSkeleton label={dict.common.loading} />}>
        <VaultContent locale={locale} dict={dict} searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
