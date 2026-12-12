import { DEFAULT_REMINDER_OFFSETS, daysUntil } from "@/lib/documents";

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

export type Notice = {
  /** "due": a lead time has been reached. "expired": the date has passed. */
  kind: "due" | "expired";
  /** The day this notice appeared. Compared with when the user last looked. */
  since: Date;
  daysLeft: number;
};

const DAY_MS = 86_400_000;

/**
 * What the in-app notifications show for one document: the same lead
 * times as the emails, so the bell and the inbox never disagree.
 * Nothing before the first lead time; an expired document stays until
 * it is renewed or removed.
 */
export function noticeFor(expiresOn: Date, offsets: number[], today: Date): Notice | null {
  const daysLeft = daysUntil(expiresOn, today);
  if (daysLeft < 0) return { kind: "expired", since: expiresOn, daysLeft };

  const reached = offsets.filter((offset) => daysLeft <= offset).sort((a, b) => a - b)[0];
  if (reached === undefined) return null;
  return { kind: "due", since: new Date(expiresOn.getTime() - reached * DAY_MS), daysLeft };
}

export type SubjectKind = "one" | "onePayment" | "oneTrial" | "many" | "manyMixed";

/**
 * Which subject line a reminder digest gets. Subscriptions are payments,
 * not expiries, so a digest that holds any of them uses neutral wording.
 */
export function subjectKind(items: ReadonlyArray<{ subscription: boolean; trial: boolean }>): SubjectKind {
  const [first] = items;
  if (items.length === 1 && first) return first.trial ? "oneTrial" : first.subscription ? "onePayment" : "one";
  return items.some((item) => item.subscription || item.trial) ? "manyMixed" : "many";
}
