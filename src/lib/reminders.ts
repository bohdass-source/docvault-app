import { DEFAULT_REMINDER_OFFSETS } from "@/lib/documents";

/** A document's own lead times, or the user's defaults when it has none. */
export function effectiveOffsets(documentOffsets: number[], userOffsets: number[]): number[] {
  const source =
    documentOffsets.length > 0
      ? documentOffsets
      : userOffsets.length > 0
        ? userOffsets
        : [...DEFAULT_REMINDER_OFFSETS];
  return [...new Set(source)].filter((days) => days > 0).sort((a, b) => b - a);
}

export type DueReminder = {
  /** The lead time this reminder is for. */
  offsetDays: number;
  /**
   * Larger lead times that were passed without a reminder (cron outage,
   * or a document added close to its expiry). They are recorded as
   * handled so one email goes out, not three.
   */
  skipped: number[];
};

/**
 * Decides whether a reminder is due today.
 *
 * A lead time is "reached" once the days left drop to it or below.
 * Only the most urgent reached lead time is ever sent, and only once.
 * Because the check is "reached", not "exactly today", a missed cron
 * run is caught up on the next one.
 */
export function dueReminder(daysLeft: number, offsets: number[], alreadySent: number[]): DueReminder | null {
  if (daysLeft < 0) return null;

  const reached = offsets.filter((offset) => daysLeft <= offset).sort((a, b) => a - b);
  const mostUrgent = reached[0];
  if (mostUrgent === undefined || alreadySent.includes(mostUrgent)) return null;

  return {
    offsetDays: mostUrgent,
    skipped: reached.slice(1).filter((offset) => !alreadySent.includes(offset)),
  };
}
