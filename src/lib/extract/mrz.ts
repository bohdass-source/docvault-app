/**
 * Machine readable zone (ICAO 9303) parser.
 *
 * Passports (TD3, 2 lines of 44), ID cards (TD1, 3 lines of 30) and
 * older IDs and visas (TD2, 2 lines of 36) carry the expiry date in a
 * fixed position, protected by a check digit. That lets us verify what
 * the OCR read instead of trusting it.
 */

export type MrzResult = {
  format: "TD1" | "TD2" | "TD3";
  kind: "PASSPORT" | "ID_CARD" | "VISA";
  /** ISO date, YYYY-MM-DD. */
  expiresOn: string;
  /** True when the expiry check digit matches. */
  verified: boolean;
  holderName: string | null;
};

const WEIGHTS = [7, 3, 1] as const;

function charValue(char: string): number {
  if (char === "<") return 0;
  const code = char.charCodeAt(0);
  if (code >= 48 && code <= 57) return code - 48;
  if (code >= 65 && code <= 90) return code - 55;
  return 0;
}

/** ICAO check digit: weighted sum (7, 3, 1 repeating) modulo 10. */
export function checkDigit(field: string): number {
  let sum = 0;
  for (let i = 0; i < field.length; i += 1) {
    sum += charValue(field[i] ?? "<") * (WEIGHTS[i % 3] ?? 1);
  }
  return sum % 10;
}

/** Letters OCR commonly produces where the zone can only hold a digit. */
const DIGIT_FIXES: Record<string, string> = {
  O: "0",
  Q: "0",
  D: "0",
  I: "1",
  L: "1",
  Z: "2",
  S: "5",
  G: "6",
  B: "8",
};

function asDigits(field: string): string {
  return field.replace(/[A-Z]/g, (char) => DIGIT_FIXES[char] ?? char);
}

function normalizeLine(raw: string): string {
  return raw
    .toUpperCase()
    .replace(/[«»]/g, "<<")
    .replace(/[‹›]/g, "<")
    .replace(/\s+/g, "")
    .replace(/[^A-Z0-9<]/g, "");
}

function fit(line: string, width: number): string {
  return line.length >= width ? line.slice(0, width) : line.padEnd(width, "<");
}

function parseExpiry(raw: string): string | null {
  const digits = asDigits(raw);
  if (!/^\d{6}$/.test(digits)) return null;
  const year = 2000 + Number(digits.slice(0, 2));
  const month = Number(digits.slice(2, 4));
  const day = Number(digits.slice(4, 6));
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return date.toISOString().slice(0, 10);
}

function titleCase(word: string): string {
  return word.charAt(0) + word.slice(1).toLowerCase();
}

function parseName(field: string): string | null {
  // OCR often reads the filler "<" as K, L or C. A long run at the end
  // of the name field is filler, never part of a name.
  const cleaned = field.replace(/[KLC<]{4,}$/, "").replace(/<+$/, "");
  const [surnamePart, givenPart] = cleaned.split("<<");
  if (!surnamePart || !givenPart) return null;

  const words = (part: string) =>
    part
      .split("<")
      .filter((word) => /^[A-Z]{2,}$/.test(word))
      .map(titleCase);

  const surname = words(surnamePart);
  const given = words(givenPart);
  if (surname.length === 0 || given.length === 0) return null;
  return [...given, ...surname].join(" ");
}

function kindOf(code: string): MrzResult["kind"] {
  if (code.startsWith("P")) return "PASSPORT";
  if (code.startsWith("V")) return "VISA";
  return "ID_CARD";
}

function build(
  format: MrzResult["format"],
  code: string,
  expiryField: string,
  expiryCheck: string,
  nameField: string,
): MrzResult | null {
  const expiresOn = parseExpiry(expiryField);
  if (!expiresOn) return null;
  const check = asDigits(expiryCheck);
  const verified = /^\d$/.test(check) && checkDigit(asDigits(expiryField)) === Number(check);
  return { format, kind: kindOf(code), expiresOn, verified, holderName: parseName(nameField) };
}

function parseTwoLines(first: string, second: string, width: 36 | 44): MrzResult | null {
  const l1 = fit(first, width);
  const l2 = fit(second, width);
  if (!/^[PVIAC]/.test(l1)) return null;
  return build(width === 44 ? "TD3" : "TD2", l1.slice(0, 2), l2.slice(21, 27), l2.slice(27, 28), l1.slice(5));
}

function parseThreeLines(first: string, second: string, third: string): MrzResult | null {
  const l1 = fit(first, 30);
  const l2 = fit(second, 30);
  const l3 = fit(third, 30);
  if (!/^[IAC]/.test(l1)) return null;
  return build("TD1", l1.slice(0, 2), l2.slice(8, 14), l2.slice(14, 15), l3);
}

const between = (value: number, min: number, max: number) => value >= min && value <= max;

/**
 * Finds and parses a machine readable zone in OCR text.
 * Prefers a result whose check digit verifies.
 */
export function parseMrz(text: string): MrzResult | null {
  const lines = text
    .split(/\r?\n/)
    .map(normalizeLine)
    .filter((line) => line.length >= 27 && line.includes("<"));

  let fallback: MrzResult | null = null;

  for (let i = 0; i < lines.length; i += 1) {
    const [a, b, c] = [lines[i], lines[i + 1], lines[i + 2]];
    if (!a || !b) continue;

    let result: MrzResult | null = null;
    if (a.length >= 40 && b.length >= 40) {
      result = parseTwoLines(a, b, 44);
    } else if (c && between(a.length, 27, 32) && between(b.length, 27, 32) && between(c.length, 27, 32)) {
      result = parseThreeLines(a, b, c);
    } else if (between(a.length, 33, 39) && between(b.length, 33, 39)) {
      result = parseTwoLines(a, b, 36);
    }

    if (result?.verified) return result;
    if (result && !fallback) fallback = result;
  }

  return fallback;
}
