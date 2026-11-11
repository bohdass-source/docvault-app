/**
 * Finds dates in OCR text and decides which one is the expiry date.
 *
 * A document usually prints several dates (birth, issue, purchase,
 * expiry). The label next to a date tells them apart, so each date is
 * paired with the nearest label and scored by what that label means.
 */

export type DateCandidate = {
  /** ISO date, YYYY-MM-DD. */
  iso: string;
  index: number;
  end: number;
  /** Day and month could be swapped (for example 03/04/2027). */
  ambiguous: boolean;
};

export type AnchorKind = "expiry" | "birth" | "issue" | "purchase" | "start";

type Anchor = { kind: AnchorKind; index: number; end: number };

export type ScoredDate = DateCandidate & { score: number; anchor: AnchorKind | "range-end" | null };

const MONTHS: Record<string, number> = {
  jan: 1, january: 1, januar: 1, jän: 1, jänner: 1,
  feb: 2, february: 2, februar: 2,
  mar: 3, march: 3, mär: 3, märz: 3, maerz: 3, mrz: 3,
  apr: 4, april: 4,
  may: 5, mai: 5,
  jun: 6, june: 6, juni: 6,
  jul: 7, july: 7, juli: 7,
  aug: 8, august: 8,
  sep: 9, sept: 9, september: 9,
  oct: 10, october: 10, okt: 10, oktober: 10,
  nov: 11, november: 11,
  dec: 12, december: 12, dez: 12, dezember: 12,
};

const MONTH_PATTERN = Object.keys(MONTHS)
  .sort((a, b) => b.length - a.length)
  .join("|");

function iso(year: number, month: number, day: number): string | null {
  if (year < 1950 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) return null;
  const date = new Date(Date.UTC(year, month - 1, day));
  if (date.getUTCMonth() !== month - 1 || date.getUTCDate() !== day) return null;
  return date.toISOString().slice(0, 10);
}

function lastDayOfMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

/** Two digit years: 00 to 60 are read as 2000s, the rest as 1900s (birth dates). */
function fullYear(raw: string): number {
  const value = Number(raw);
  if (raw.length === 4) return value;
  return value <= 60 ? 2000 + value : 1900 + value;
}

export function findDates(text: string, options: { dayFirst?: boolean } = {}): DateCandidate[] {
  const dayFirst = options.dayFirst ?? true;
  // Impossible dates are kept as blockers (iso: null) until overlaps are
  // resolved. Otherwise "31.02.2027" would be dropped and its tail
  // "02.2027" would slip through as a month and year.
  const found: Array<Omit<DateCandidate, "iso"> & { iso: string | null }> = [];

  const push = (match: RegExpExecArray, value: string | null, ambiguous = false) => {
    found.push({ iso: value, index: match.index, end: match.index + match[0].length, ambiguous });
  };

  let match: RegExpExecArray | null;

  // 2027-03-15, 2027/03/15, 2027.03.15
  const isoPattern = /\b((?:19|20)\d{2})[-./](\d{1,2})[-./](\d{1,2})\b/g;
  while ((match = isoPattern.exec(text))) {
    push(match, iso(Number(match[1]), Number(match[2]), Number(match[3])));
  }

  // 15.03.2027, 15/03/27, 03-15-2027
  const numeric = /\b(\d{1,2})([./-])(\d{1,2})\2(\d{4}|\d{2})\b/g;
  while ((match = numeric.exec(text))) {
    const a = Number(match[1]);
    const b = Number(match[3]);
    const year = fullYear(match[4] ?? "");
    const separator = match[2];
    let day = a;
    let month = b;
    let ambiguous = false;
    if (a > 12 && b <= 12) {
      [day, month] = [a, b];
    } else if (b > 12 && a <= 12) {
      [day, month] = [b, a];
    } else {
      // Dots are the German convention and always day first.
      const dmy = separator === "." || dayFirst;
      [day, month] = dmy ? [a, b] : [b, a];
      ambiguous = separator !== "." && a !== b;
    }
    push(match, iso(year, month, day), ambiguous);
  }

  // 15 March 2027, 15. März 2027, 15 MAR /MARS 27 (passport visual zone)
  const dayMonthYear = new RegExp(
    `\\b(\\d{1,2})\\.?\\s*(${MONTH_PATTERN})\\.?(?:\\s*/\\s*[a-zà-ÿ]+\\.?)?,?\\s+(\\d{4}|\\d{2})\\b`,
    "gi",
  );
  while ((match = dayMonthYear.exec(text))) {
    const month = MONTHS[(match[2] ?? "").toLowerCase()];
    if (month) push(match, iso(fullYear(match[3] ?? ""), month, Number(match[1])));
  }

  // March 15, 2027
  const monthDayYear = new RegExp(
    `\\b(${MONTH_PATTERN})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(\\d{4})\\b`,
    "gi",
  );
  while ((match = monthDayYear.exec(text))) {
    const month = MONTHS[(match[1] ?? "").toLowerCase()];
    if (month) push(match, iso(Number(match[3]), month, Number(match[2])));
  }

  // 08/2027, March 2027: no day printed, so the last day of the month.
  const monthYear = /\b(\d{1,2})[./]((?:19|20)\d{2})\b/g;
  while ((match = monthYear.exec(text))) {
    const month = Number(match[1]);
    const year = Number(match[2]);
    if (month >= 1 && month <= 12) push(match, iso(year, month, lastDayOfMonth(year, month)));
  }
  const monthNameYear = new RegExp(`\\b(${MONTH_PATTERN})\\.?\\s+((?:19|20)\\d{2})\\b`, "gi");
  while ((match = monthNameYear.exec(text))) {
    const month = MONTHS[(match[1] ?? "").toLowerCase()];
    const year = Number(match[2]);
    if (month) push(match, iso(year, month, lastDayOfMonth(year, month)));
  }

  // Keep the longest match where patterns overlap ("15.03.2027" also contains "03.2027").
  found.sort((x, y) => x.index - y.index || y.end - x.end);
  const result: DateCandidate[] = [];
  let coveredUntil = -1;
  for (const candidate of found) {
    if (candidate.index < coveredUntil) continue;
    coveredUntil = candidate.end;
    if (candidate.iso) result.push({ ...candidate, iso: candidate.iso });
  }
  return result;
}

const ANCHORS: Array<[AnchorKind, RegExp]> = [
  [
    "expiry",
    /date of expir(?:y|ation)|expir(?:y|ation) date|expir(?:es|y|ation)(?: on)?|\bexp\b\.?|valid (?:until|thru|through|till|to)\b|good (?:thru|through)|g[üu]e?ltig bis|ablaufdatum|l[äa]uft ab(?: am)?|ablauf|verfallsdatum|verf[äa]llt(?: am)?|garantie bis|gew[äa]hrleistung bis|versicherungsende|vertragsende|ende der (?:versicherung|laufzeit|garantie)|coverage end(?:s| date)?|policy end(?: date)?|end date|warranty (?:until|ends?|expires)|n[äa]chste hu|next (?:inspection|mot)|date d['’]expiration|\b4b\b\.?/gi,
  ],
  ["birth", /date of birth|birth ?date|\bborn\b|geburtsdatum|geburtstag|\bgeboren\b|\bgeb\.|\bdob\b|date de naissance/gi],
  [
    "issue",
    /date of issue|issue date|issued(?: on)?|ausstellungsdatum|ausgestellt(?: am)?|ausstellung|date de d[ée]livrance|\b4a\b\.?/gi,
  ],
  [
    "purchase",
    /purchase date|date of purchase|purchased(?: on)?|kaufdatum|gekauft am|rechnungsdatum|invoice date|order date|bestelldatum|lieferdatum/gi,
  ],
  [
    "start",
    /valid from|g[üu]e?ltig (?:ab|von)|versicherungsbeginn|vertragsbeginn|start date|effective(?: date)?|coverage start|policy start|inception/gi,
  ],
];

function findAnchors(text: string): Anchor[] {
  const all: Anchor[] = [];
  for (const [kind, pattern] of ANCHORS) {
    pattern.lastIndex = 0;
    let match: RegExpExecArray | null;
    while ((match = pattern.exec(text))) {
      all.push({ kind, index: match.index, end: match.index + match[0].length });
    }
  }
  // Longest label wins where two overlap ("ablaufdatum" over "ablauf").
  all.sort((x, y) => x.index - y.index || y.end - x.end);
  const result: Anchor[] = [];
  for (const anchor of all) {
    const last = result[result.length - 1];
    if (last && anchor.index < last.end) continue;
    result.push(anchor);
  }
  return result;
}

const ANCHOR_SCORE: Record<AnchorKind, number> = {
  expiry: 3,
  birth: -3,
  issue: -3,
  purchase: -3,
  start: -2,
};

/** How far back a label may sit and still belong to a date. */
const ANCHOR_WINDOW = 120;

const RANGE_JOINER = /^\s*(?:to|until|till|through|thru|bis(?: zum)?|[–—-])\s*$/i;

/**
 * Pairs every date with its label and scores it.
 *
 * A single label followed by a single date is the simple case. Forms
 * often print a row of labels and then a row of values ("Date of issue
 * Date of expiry" / "01.01.2020 01.01.2030"); there the labels are
 * matched to the dates in order, aligned from the end.
 */
export function scoreDates(text: string, dates: DateCandidate[]): ScoredDate[] {
  const anchors = findAnchors(text);
  const scored: ScoredDate[] = dates.map((date) => ({ ...date, score: 0, anchor: null }));

  let anchorCursor = 0;
  let i = 0;

  while (i < scored.length) {
    const first = scored[i];
    if (!first) break;

    // Labels printed before this date and not yet used.
    const pending: Anchor[] = [];
    while (anchorCursor < anchors.length) {
      const anchor = anchors[anchorCursor];
      if (!anchor || anchor.index >= first.index) break;
      if (first.index - anchor.end <= ANCHOR_WINDOW) pending.push(anchor);
      anchorCursor += 1;
    }

    // The run of dates that follows with no label in between.
    const nextAnchorIndex = anchors[anchorCursor]?.index ?? Number.POSITIVE_INFINITY;
    let runEnd = i;
    while (runEnd + 1 < scored.length && (scored[runEnd + 1]?.index ?? 0) < nextAnchorIndex) {
      runEnd += 1;
    }
    const run = scored.slice(i, runEnd + 1);

    if (pending.length >= 2 && run.length >= 2) {
      run.forEach((date, position) => {
        const anchor = pending[pending.length - run.length + position];
        if (anchor) {
          date.anchor = anchor.kind;
          date.score = ANCHOR_SCORE[anchor.kind];
        }
      });
    } else {
      const anchor = pending[pending.length - 1];
      if (anchor) {
        first.anchor = anchor.kind;
        first.score = ANCHOR_SCORE[anchor.kind];
      }
    }

    i = runEnd + 1;
  }

  // "01.01.2026 to 31.12.2026": the second date ends a period.
  for (let k = 0; k + 1 < scored.length; k += 1) {
    const start = scored[k];
    const end = scored[k + 1];
    if (!start || !end) continue;
    if (RANGE_JOINER.test(text.slice(start.end, end.index)) && end.iso > start.iso) {
      if (end.score <= 0) {
        end.score = 2;
        end.anchor = "range-end";
      }
      if (start.score >= 0) start.score = -1;
    }
  }

  return scored;
}

export type ExpiryPick = {
  iso: string;
  confidence: "high" | "medium" | "low";
  method: "label" | "guess";
};

/** Chooses the expiry date among scored candidates. */
export function pickExpiry(scored: ScoredDate[], todayIso: string): ExpiryPick | null {
  const labelled = scored.filter((date) => date.score > 0);
  if (labelled.length > 0) {
    const best = labelled.reduce((a, b) => (b.score > a.score || (b.score === a.score && b.iso > a.iso) ? b : a));
    const confidence = best.score >= 3 && !best.ambiguous ? "high" : "medium";
    return { iso: best.iso, confidence, method: "label" };
  }

  // No label at all: the latest future date is the best guess, flagged as one.
  const future = scored.filter((date) => date.score === 0 && date.iso > todayIso);
  if (future.length > 0) {
    const latest = future.reduce((a, b) => (b.iso > a.iso ? b : a));
    return { iso: latest.iso, confidence: "low", method: "guess" };
  }

  return null;
}

const DURATION =
  /(\d{1,2})\s*[- ]?\s*(year|yr|jahr|month|monat)[a-z]*\.?\s+(?:[a-zäöü]+\s+){0,2}?[a-zäöü]*(?:warranty|guarantee|garantie|gew[äa]hrleistung)|(?:warranty|guarantee|garantie|gew[äa]hrleistung)[^\d\n]{0,24}(\d{1,2})\s*[- ]?\s*(year|yr|jahr|month|monat)/i;

/** "2 year warranty", "24 Monate Garantie" -> months. */
export function findWarrantyMonths(text: string): number | null {
  const match = DURATION.exec(text);
  if (!match) return null;
  const amount = Number(match[1] ?? match[3]);
  const unit = (match[2] ?? match[4] ?? "").toLowerCase();
  if (!amount) return null;
  const months = unit.startsWith("month") || unit.startsWith("monat") ? amount : amount * 12;
  return months > 0 && months <= 240 ? months : null;
}

export function addMonths(isoDate: string, months: number): string {
  const [year = 0, month = 1, day = 1] = isoDate.split("-").map(Number);
  const target = new Date(Date.UTC(year, month - 1 + months, 1));
  const last = lastDayOfMonth(target.getUTCFullYear(), target.getUTCMonth() + 1);
  target.setUTCDate(Math.min(day, last));
  return target.toISOString().slice(0, 10);
}
