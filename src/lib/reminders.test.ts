import { describe, expect, it } from "vitest";
import { dueReminder, effectiveOffsets } from "./reminders";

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
