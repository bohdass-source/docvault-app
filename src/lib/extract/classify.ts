import type { DocumentKind } from "@/lib/documents";

type Signal = [pattern: RegExp, weight: number];

/** Keyword signals per document type, English and German. */
const SIGNALS: Record<Exclude<DocumentKind, "OTHER">, Signal[]> = {
  PASSPORT: [
    [/\bpassport\b/i, 4],
    [/\breisepass\b/i, 4],
    [/\bpasseport\b/i, 3],
    [/\bpasaporte\b/i, 3],
  ],
  ID_CARD: [
    [/\bpersonalausweis\b/i, 5],
    [/\bidentity card\b/i, 4],
    [/\bidentit[äa]tskarte\b/i, 4],
    [/\bnational id\b/i, 3],
    [/\bid card\b/i, 3],
    [/\bcarte d['’]identit[ée]\b/i, 3],
  ],
  DRIVER_LICENSE: [
    [/\bf[üu]e?hrerschein\b/i, 5],
    [/\bdriving licen[cs]e\b/i, 5],
    [/\bdriver['’]?s? licen[cs]e\b/i, 5],
    [/\bpermis de conduire\b/i, 4],
    [/\b4a\b[\s\S]{0,40}\b4b\b/i, 2],
  ],
  VISA: [
    [/\bvisa\b/i, 3],
    [/\bvisum\b/i, 4],
    [/\baufenthaltstitel\b/i, 5],
    [/\bresidence permit\b/i, 5],
    [/\baufenthaltserlaubnis\b/i, 5],
  ],
  INSURANCE: [
    [/\bversicherungsschein\b/i, 5],
    [/\bversicherung\w*/i, 3],
    [/\bhaftpflicht\w*/i, 3],
    [/\binsurance\b/i, 4],
    [/\binsured\b/i, 2],
    [/\bpolicy (?:number|no\.?|holder|period)\b/i, 3],
    [/\bpolicen?nummer\b/i, 3],
    [/\bpolice\b/i, 1],
    [/\bpremium\b/i, 1],
    [/\bcoverage\b/i, 2],
    [/\bbeitrag\b/i, 1],
  ],
  WARRANTY: [
    [/\bwarranty\b/i, 4],
    [/\bguarantee\b/i, 3],
    [/\bgarantie\w*/i, 4],
    [/\bgew[äa]hrleistung\b/i, 4],
    [/\bserial (?:number|no\.?)\b/i, 2],
    [/\bseriennummer\b/i, 2],
    [/\bkaufbeleg\b/i, 2],
    [/\breceipt\b/i, 1],
    [/\brechnung\b/i, 1],
  ],
  SUBSCRIPTION: [
    [/\bsubscription\b/i, 4],
    [/\babonnement\b/i, 4],
    [/\babo\b/i, 3],
    [/\bmembership\b/i, 3],
    [/\bmitgliedschaft\b/i, 3],
    [/\b(?:billed|charged) (?:monthly|annually|yearly)\b/i, 3],
  ],
  VEHICLE: [
    [/\bzulassungsbescheinigung\b/i, 5],
    [/\bfahrzeugschein\b/i, 5],
    [/\bvehicle registration\b/i, 5],
    [/\bregistration certificate\b/i, 3],
    [/\bhauptuntersuchung\b/i, 4],
    [/\bt[üu]v\b/i, 3],
    [/\bmot (?:test|certificate)\b/i, 4],
    [/\bkennzeichen\b/i, 2],
    [/\blicen[cs]e plate\b/i, 2],
    [/\bfahrgestellnummer\b/i, 2],
  ],
};

export type Classification = { type: DocumentKind; confident: boolean };

/** Scores the text against each type and returns the best match. */
export function classify(text: string): Classification {
  let best: DocumentKind = "OTHER";
  let bestScore = 0;
  let runnerUp = 0;

  for (const [type, signals] of Object.entries(SIGNALS) as Array<[DocumentKind, Signal[]]>) {
    let score = 0;
    for (const [pattern, weight] of signals) {
      if (pattern.test(text)) score += weight;
    }
    if (score > bestScore) {
      runnerUp = bestScore;
      bestScore = score;
      best = type;
    } else if (score > runnerUp) {
      runnerUp = score;
    }
  }

  if (bestScore < 2) return { type: "OTHER", confident: false };
  return { type: best, confident: bestScore >= 4 && bestScore - runnerUp >= 2 };
}
