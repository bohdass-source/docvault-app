/**
 * Contrast stretch bounds for OCR preprocessing. Pure, so it can be tested.
 *
 * The stretch maps `low` to black and `high` to white. Both are read from
 * the brightness histogram, but they are clamped so a mostly light page
 * cannot turn its own paper black.
 *
 * Without the clamp, a document on a white background (a PDF page with
 * margins, a card photographed on a white table) has so few dark text
 * pixels that the low percentile lands on the paper colour. Paper and
 * text then both map to black and the text disappears.
 */

/** Share of pixels ignored at each end, so glare and specks do not set the range. */
const TAIL = 0.005;
/** `low` never rises above this: mid greys and paper stay readable. */
const MAX_LOW = 96;
/** `high` never falls below this: a dark photo is not blown out. */
const MIN_HIGH = 160;

export function stretchBounds(histogram: ArrayLike<number>): { low: number; high: number } {
  let total = 0;
  for (let value = 0; value < 256; value += 1) total += histogram[value] ?? 0;
  if (total === 0) return { low: 0, high: 255 };

  let low = 0;
  for (let sum = 0; low < 255; low += 1) {
    sum += histogram[low] ?? 0;
    if (sum > total * TAIL) break;
  }

  let high = 255;
  for (let sum = 0; high > 0; high -= 1) {
    sum += histogram[high] ?? 0;
    if (sum > total * TAIL) break;
  }

  low = Math.min(low, MAX_LOW);
  high = Math.max(high, MIN_HIGH);
  return { low, high: Math.max(high, low + 1) };
}

/** Where a grey value lands after the stretch. */
export function stretch(value: number, { low, high }: { low: number; high: number }): number {
  return Math.max(0, Math.min(255, ((value - low) * 255) / (high - low)));
}
