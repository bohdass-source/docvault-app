import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ButtonLink } from "@/components/button";
import { CardSkeleton } from "@/components/skeleton";
import { getDictionary, resolveLocale, type Dictionary, type Locale } from "@/i18n";
import { href } from "@/i18n/config";
import { listDocuments } from "@/lib/data";
import {
  daysUntil,
  documentTypes,
  monthlyCents,
  urgencyOf,
  utcToday,
  type DocumentKind,
  type Urgency,
} from "@/lib/documents";
import { formatDate, formatMoney } from "@/lib/format";
import { requireUser } from "@/lib/session";

type Props = PageProps<"/[lang]/stats">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDictionary(resolveLocale(lang)).stats.title };
}

const card = "flex flex-col gap-4 rounded-2xl border border-line bg-surface p-6";

const urgencyOrder: Urgency[] = ["expired", "critical", "soon", "upcoming", "later"];
const urgencyTone: Record<Urgency, string> = {
  expired: "bg-danger",
  critical: "bg-danger",
  soon: "bg-warn",
  upcoming: "bg-ok",
  later: "bg-ink-faint",
};

/** One labelled bar. Width is the share of the largest value in its group. */
function Bar({ label, value, max, tone = "bg-accent" }: { label: string; value: number; max: number; tone?: string }) {
  return (
    <li className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between gap-4 text-sm">
        <span className="text-ink">{label}</span>
        <span className="figure text-ink-muted">{value}</span>
      </div>
      <div className="h-1 overflow-hidden rounded-full bg-surface-hover" aria-hidden="true">
        <div
          className={`h-full origin-left rounded-full ${tone}`}
          style={{ transform: `scaleX(${max === 0 ? 0 : value / max})` }}
        />
      </div>
    </li>
  );
}

async function StatsContent({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const user = await requireUser(locale);
  const documents = await listDocuments(user.id);
  const t = dict.stats;

  if (documents.length === 0) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-2xl border border-line bg-surface p-6">
        <p className="text-base text-ink-muted">{t.empty}</p>
        <ButtonLink href={href(locale, "/scan")}>{dict.vault.emptyCta}</ButtonLink>
      </div>
    );
  }

  const today = utcToday();

  const byUrgency = new Map<Urgency, number>();
  const byType = new Map<DocumentKind, number>();
  for (const document of documents) {
    const urgency = urgencyOf(daysUntil(document.expiresOn, today));
    byUrgency.set(urgency, (byUrgency.get(urgency) ?? 0) + 1);
    byType.set(document.type, (byType.get(document.type) ?? 0) + 1);
  }

  // The next twelve calendar months, each with what expires in it.
  const months = Array.from({ length: 12 }, (_, index) => {
    const start = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() + index, 1));
    const end = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 1));
    const count = documents.filter(
      (document) =>
        document.expiresOn.getTime() >= Math.max(start.getTime(), today.getTime()) &&
        document.expiresOn.getTime() < end.getTime(),
    ).length;
    const label = new Intl.DateTimeFormat(locale === "de" ? "de-DE" : "en-GB", {
      month: "short",
      timeZone: "UTC",
    }).format(start);
    return { key: start.toISOString(), label, count };
  });
  const maxMonth = Math.max(...months.map((month) => month.count));

  // Subscription cost per month, kept separate per currency: sums across currencies would be wrong.
  const subscriptions = documents.filter((document) => document.type === "SUBSCRIPTION");
  const totals = new Map<string, number>();
  for (const item of subscriptions) {
    if (item.amountCents === null || !item.currency) continue;
    totals.set(item.currency, (totals.get(item.currency) ?? 0) + monthlyCents(item.amountCents, item.recurrence));
  }

  const maxUrgency = Math.max(...urgencyOrder.map((urgency) => byUrgency.get(urgency) ?? 0));
  const typeRows = documentTypes.filter((type) => byType.has(type));
  const maxType = Math.max(...typeRows.map((type) => byType.get(type) ?? 0));
  const withFile = documents.filter((document) => document.file).length;

  return (
    <div className="flex flex-col gap-6">
      <section className="flex flex-col gap-2">
        <p className="flex items-baseline gap-3">
          <span className="figure text-6xl font-medium text-ink">{documents.length}</span>
          <span className="text-base text-ink-muted">{t.total}</span>
        </p>
        <p className="figure text-sm text-ink-faint">
          {withFile} {t.withFile}
        </p>
      </section>

      <section className={card}>
        <h2 className="label">{t.urgencyTitle}</h2>
        <ul className="flex flex-col gap-3">
          {urgencyOrder.map((urgency) => (
            <Bar
              key={urgency}
              label={t.urgency[urgency]}
              value={byUrgency.get(urgency) ?? 0}
              max={maxUrgency}
              tone={urgencyTone[urgency]}
            />
          ))}
        </ul>
      </section>

      <section className={card}>
        <h2 className="label">{t.timelineTitle}</h2>
        {maxMonth === 0 ? (
          <p className="text-sm text-ink-muted">{t.timelineEmpty}</p>
        ) : (
          <ol className="flex h-32 items-end gap-1">
            {months.map((month) => (
              <li key={month.key} className="flex h-full flex-1 flex-col items-center justify-end gap-2">
                <span className="figure text-xs text-ink-muted">{month.count > 0 ? month.count : ""}</span>
                <div
                  className={`w-full origin-bottom rounded-sm ${month.count > 0 ? "bg-accent" : "bg-surface-hover"}`}
                  style={{ height: `${month.count > 0 ? Math.max(8, (month.count / maxMonth) * 100) : 4}%` }}
                  aria-hidden="true"
                />
                <span className="figure text-xs text-ink-faint">{month.label.slice(0, 3)}</span>
              </li>
            ))}
          </ol>
        )}
      </section>

      <section className={card}>
        <h2 className="label">{t.subscriptionsTitle}</h2>
        {subscriptions.length === 0 ? (
          <p className="text-sm text-ink-muted">{t.subscriptionsEmpty}</p>
        ) : (
          <>
            {[...totals.entries()].map(([currency, cents]) => (
              <p key={currency} className="flex items-baseline gap-3">
                <span className="figure text-3xl font-medium text-ink">{formatMoney(cents, currency, locale)}</span>
                <span className="text-sm text-ink-muted">{t.subscriptionsPerMonth}</span>
              </p>
            ))}
            <ul className="flex flex-col gap-2">
              {subscriptions.map((item) => (
                <li key={item.id}>
                  <Link
                    href={href(locale, `/vault/${item.id}`)}
                    className="flex items-baseline justify-between gap-4 rounded-lg border border-line bg-surface-raised px-3 py-2 text-sm transition-colors duration-300 ease-settle hover:bg-surface-hover"
                  >
                    <span className="flex min-w-0 flex-col">
                      <span className="truncate text-ink">{item.title}</span>
                      <span className="figure text-xs text-ink-faint">{formatDate(item.expiresOn, locale)}</span>
                    </span>
                    {item.amountCents !== null && item.currency ? (
                      <span className="figure shrink-0 text-ink-muted">
                        {formatMoney(item.amountCents, item.currency, locale)}{" "}
                        {item.recurrence === "YEARLY" ? t.perYear : item.recurrence === "MONTHLY" ? t.perMonth : ""}
                      </span>
                    ) : null}
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
      </section>

      <section className={card}>
        <h2 className="label">{t.typesTitle}</h2>
        <ul className="flex flex-col gap-3">
          {typeRows.map((type) => (
            <Bar key={type} label={dict.documents.types[type]} value={byType.get(type) ?? 0} max={maxType} />
          ))}
        </ul>
      </section>
    </div>
  );
}

export default async function StatsPage({ params }: Props) {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  const dict = getDictionary(locale);

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-medium">{dict.stats.title}</h1>
      <Suspense fallback={<CardSkeleton label={dict.common.loading} />}>
        <StatsContent locale={locale} dict={dict} />
      </Suspense>
    </div>
  );
}
