import type { Locale } from "@/i18n/config";
import { urgencyOf, type Urgency } from "@/lib/documents";
import { formatDaysLeft } from "@/lib/format";

const tone: Record<Urgency, string> = {
  expired: "text-danger",
  critical: "text-danger",
  soon: "text-warn",
  upcoming: "text-ok",
  later: "text-ink-muted",
};

/** "in 12 days", coloured by how close the expiry is. */
export function ExpiryBadge({
  daysLeft,
  locale,
  expiredLabel,
}: {
  daysLeft: number;
  locale: Locale;
  expiredLabel: string;
}) {
  const urgency = urgencyOf(daysLeft);
  return (
    <span
      className={`figure shrink-0 rounded-md border border-line bg-surface-raised px-2 py-1 text-xs whitespace-nowrap ${tone[urgency]}`}
    >
      {urgency === "expired" ? expiredLabel : formatDaysLeft(daysLeft, locale)}
    </span>
  );
}
