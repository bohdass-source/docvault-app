import { describe, expect, it } from "vitest";
import { stretch, stretchBounds } from "./contrast";

function histogramOf(shares: Record<number, number>, total = 1_000_000): Uint32Array {
  const histogram = new Uint32Array(256);
  for (const [value, share] of Object.entries(shares)) histogram[Number(value)] = Math.round(share * total);
  return histogram;
}

describe("stretchBounds", () => {
  it("keeps paper light when a white page surrounds the document", () => {
    // 55% white margin, 44.6% paper, 0.4% dark text: the case that used to fail.
    const bounds = stretchBounds(histogramOf({ 255: 0.55, 240: 0.446, 20: 0.004 }));
    expect(stretch(240, bounds)).toBeGreaterThan(200);
    expect(stretch(20, bounds)).toBeLessThan(40);
  });

  it("still stretches a dull, low contrast photo", () => {
    const bounds = stretchBounds(histogramOf({ 70: 0.1, 120: 0.6, 150: 0.3 }));
    expect(stretch(70, bounds)).toBeLessThan(20);
    expect(stretch(150, bounds)).toBeGreaterThan(220);
  });

  it("ignores a few specks of glare", () => {
    const bounds = stretchBounds(histogramOf({ 255: 0.001, 200: 0.7, 30: 0.299 }));
    expect(bounds.high).toBeLessThan(255);
  });

  it("handles an empty image", () => {
    expect(stretchBounds(new Uint32Array(256))).toEqual({ low: 0, high: 255 });
  });
});
