import { describe, expect, it } from "vitest";
import { dueReminder, effectiveOffsets, noticeFor, subjectKind } from "./reminders";

describe("effectiveOffsets", () => {
  it("prefers the document's own lead times", () => {
    expect(effectiveOffsets([14, 60], [90, 30, 7])).toEqual([60, 14]);
  });

  it("falls back to the user's defaults, then to 90/30/7", () => {
    expect(effectiveOffsets([], [30, 7])).toEqual([30, 7]);
    expect(effectiveOffsets([], [])).toEqual([90, 30, 7]);
  });

  it("drops duplicates and non-positive values", () => {
    expect(effectiveOffsets([7, 7, 0, -3, 30], [])).toEqual([30, 7]);
  });
});

describe("dueReminder", () => {
  const offsets = [90, 30, 7];

  it("is silent before the first lead time", () => {
    expect(dueReminder(120, offsets, [])).toBeNull();
    expect(dueReminder(91, offsets, [])).toBeNull();
  });

  it("fires each lead time once, on the day it is reached", () => {
    expect(dueReminder(90, offsets, [])).toEqual({ offsetDays: 90, skipped: [] });
    expect(dueReminder(89, offsets, [90])).toBeNull();
    expect(dueReminder(30, offsets, [90])).toEqual({ offsetDays: 30, skipped: [] });
    expect(dueReminder(7, offsets, [90, 30])).toEqual({ offsetDays: 7, skipped: [] });
    expect(dueReminder(6, offsets, [90, 30, 7])).toBeNull();
  });

  it("catches up after a missed cron run", () => {
    // The 30 day run never happened. Two days later it still goes out.
    expect(dueReminder(28, offsets, [90])).toEqual({ offsetDays: 30, skipped: [] });
  });

  it("sends one reminder, not three, for a document added close to expiry", () => {
    expect(dueReminder(5, offsets, [])).toEqual({ offsetDays: 7, skipped: [30, 90] });
  });

  it("still reminds on the expiry day and stops afterwards", () => {
    expect(dueReminder(0, offsets, [90, 30])).toEqual({ offsetDays: 7, skipped: [] });
    expect(dueReminder(-1, offsets, [])).toBeNull();
  });
});

describe("subscriptions", () => {
  it("rolls a monthly renewal forward to the next future date", async () => {
    const { rollForward } = await import("./documents");
    const today = new Date("2026-11-13T00:00:00Z");
    expect(rollForward(new Date("2026-08-31T00:00:00Z"), "MONTHLY", today).toISOString().slice(0, 10)).toBe("2026-11-30");
    expect(rollForward(new Date("2025-03-01T00:00:00Z"), "YEARLY", today).toISOString().slice(0, 10)).toBe("2027-03-01");
    expect(rollForward(new Date("2026-12-01T00:00:00Z"), "MONTHLY", today).toISOString().slice(0, 10)).toBe("2026-12-01");
    expect(rollForward(new Date("2020-01-01T00:00:00Z"), "NONE", today).toISOString().slice(0, 10)).toBe("2020-01-01");
  });

  it("parses amounts typed with a comma or a point", async () => {
    const { parseAmount, monthlyCents } = await import("./documents");
    expect(parseAmount("9,99")).toBe(999);
    expect(parseAmount("12")).toBe(1200);
    expect(parseAmount("abc")).toBeNull();
    expect(monthlyCents(12000, "YEARLY")).toBe(1000);
  });
});

describe("noticeFor", () => {
  const today = new Date(Date.UTC(2026, 10, 25));
  const inDays = (days: number) => new Date(today.getTime() + days * 86_400_000);
  const offsets = [90, 30, 7];

  it("stays quiet before the first lead time", () => {
    expect(noticeFor(inDays(120), offsets, today)).toBeNull();
  });

  it("dates the notice to the most urgent lead time reached", () => {
    // 20 days left: the 30 day mark was reached 10 days ago.
    expect(noticeFor(inDays(20), offsets, today)).toEqual({ kind: "due", since: inDays(-10), daysLeft: 20 });
    expect(noticeFor(inDays(7), offsets, today)).toEqual({ kind: "due", since: today, daysLeft: 7 });
  });

  it("keeps an expired document, dated to its expiry", () => {
    expect(noticeFor(inDays(-3), offsets, today)).toEqual({ kind: "expired", since: inDays(-3), daysLeft: -3 });
  });
});

describe("subjectKind", () => {
  const doc = { subscription: false, trial: false };
  const sub = { subscription: true, trial: false };
  const trial = { subscription: true, trial: true };

  it("names a single item by what is due", () => {
    expect(subjectKind([doc])).toBe("one");
    expect(subjectKind([sub])).toBe("onePayment");
    expect(subjectKind([trial])).toBe("oneTrial");
  });

  it("keeps expiry wording only when every item is a document", () => {
    expect(subjectKind([doc, doc])).toBe("many");
    expect(subjectKind([doc, sub])).toBe("manyMixed");
  });
});
