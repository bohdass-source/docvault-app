import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { ButtonLink } from "@/components/button";
import { ExpiryBadge } from "@/components/expiry-badge";
import { MarkSeen } from "@/components/mark-seen";
import { CardSkeleton } from "@/components/skeleton";
import { getDictionary, resolveLocale, type Dictionary, type Locale } from "@/i18n";
import { href } from "@/i18n/config";
import { listNotices } from "@/lib/data";
import { fill, formatDate } from "@/lib/format";
import { requireUser } from "@/lib/session";

type Props = PageProps<"/[lang]/notifications">;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  return { title: getDictionary(resolveLocale(lang)).notifications.title };
}

async function NotificationsContent({ locale, dict }: { locale: Locale; dict: Dictionary }) {
  const user = await requireUser(locale);
  const notices = await listNotices(user.id);
  const t = dict.notifications;

  if (notices.length === 0) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-2xl border border-line bg-surface p-6">
        <MarkSeen />
        <h2 className="text-2xl font-medium">{t.emptyTitle}</h2>
        <p className="text-base text-ink-muted">{t.emptyBody}</p>
        <ButtonLink href={href(locale, "/settings")} variant="secondary">
          {t.settingsCta}
        </ButtonLink>
      </div>
    );
  }

  return (
    <ul className="flex flex-col gap-2">
      <MarkSeen />
      {notices.map((notice) => {
        const date = formatDate(notice.expiresOn, locale);
        const line =
          notice.kind === "expired"
            ? fill(t.expiredOn, { date })
            : fill(notice.trial ? t.trialEndsOn : notice.type === "SUBSCRIPTION" ? t.paymentOn : t.expiresOn, { date });
        return (
          <li key={notice.id}>
            <Link
              href={href(locale, `/vault/${notice.id}`)}
              className="flex items-center justify-between gap-4 rounded-2xl border border-line bg-surface p-4 transition-colors duration-300 ease-settle hover:bg-surface-raised"
            >
              <span className="flex min-w-0 flex-col gap-1">
                <span className="truncate text-base font-medium text-ink">{notice.title}</span>
                <span className="truncate text-sm text-ink-muted">
                  {line}
                  {notice.holderName ? ` · ${notice.holderName}` : ""}
                </span>
              </span>
              <ExpiryBadge daysLeft={notice.daysLeft} locale={locale} expiredLabel={dict.documents.expired} />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default async function NotificationsPage({ params }: Props) {
  const { lang } = await params;
  const locale = resolveLocale(lang);
  const dict = getDictionary(locale);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-medium">{dict.notifications.title}</h1>
        <p className="text-base text-ink-muted">{dict.notifications.intro}</p>
      </div>
      <Suspense fallback={<CardSkeleton label={dict.common.loading} />}>
        <NotificationsContent locale={locale} dict={dict} />
      </Suspense>
    </div>
  );
}
