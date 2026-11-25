import { BellIcon } from "@phosphor-icons/react/dist/ssr";
import Link from "next/link";
import type { Locale } from "@/i18n";
import { href } from "@/i18n/config";
import { countFreshNotices } from "@/lib/data";
import { fill } from "@/lib/format";
import { getSession } from "@/lib/session";

const linkClass =
  "relative flex size-10 items-center justify-center rounded-lg text-ink-muted transition-colors duration-300 ease-settle hover:bg-surface-hover hover:text-ink";

/** The bell without a count: what shows while the count loads. */
export function BellLink({ locale, label }: { locale: Locale; label: string }) {
  return (
    <Link href={href(locale, "/notifications")} aria-label={label} className={linkClass}>
      <BellIcon size={24} aria-hidden="true" />
    </Link>
  );
}

/** Header bell with the number of notifications the user has not seen yet. */
export async function NotificationBell({
  locale,
  label,
  unreadLabel,
}: {
  locale: Locale;
  label: string;
  unreadLabel: string;
}) {
  const session = await getSession();
  if (!session) return <BellLink locale={locale} label={label} />;

  const count = await countFreshNotices(session.user.id);
  if (count === 0) return <BellLink locale={locale} label={label} />;

  return (
    <Link
      href={href(locale, "/notifications")}
      aria-label={`${label}. ${fill(unreadLabel, { count })}`}
      className={linkClass}
    >
      <BellIcon size={24} weight="fill" aria-hidden="true" />
      <span className="figure absolute top-0.5 right-0.5 flex min-w-5 items-center justify-center rounded-full bg-danger px-1 text-xs font-medium text-on-accent">
        {count > 9 ? "9+" : count}
      </span>
    </Link>
  );
}
