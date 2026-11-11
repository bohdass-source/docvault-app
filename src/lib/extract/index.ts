import type { DocumentKind } from "@/lib/documents";
import { classify } from "./classify";
import { addMonths, findDates, findWarrantyMonths, pickExpiry, scoreDates } from "./dates";
import { parseMrz } from "./mrz";

export type Extraction = {
  type: DocumentKind;
  /** False means "best guess, please check". */
  typeConfident: boolean;
  /** ISO date, or null when nothing usable was found. */
  expiresOn: string | null;
  confidence: "high" | "medium" | "low" | null;
  /**
   * How the date was found:
   * mrz      read from the machine readable zone
   * label    printed next to an expiry label
   * computed purchase date plus the stated warranty period
   * guess    latest future date, no label
   */
  method: "mrz" | "label" | "computed" | "guess" | "none";
  holderName: string | null;
};

type Options = {
  /** Injected for tests. Defaults to now. */
  today?: Date;
  /** How to read 03/04/2027. True (default) reads it as 3 April. */
  dayFirst?: boolean;
  /** Separate OCR pass over the bottom strip, restricted to MRZ characters. */
  mrzText?: string;
};

/**
 * Turns raw OCR text into a document type and an expiry date.
 * Pure and synchronous: no network, no DOM, safe to unit test.
 */
export function extractDocument(text: string, options: Options = {}): Extraction {
  const todayIso = (options.today ?? new Date()).toISOString().slice(0, 10);
  const classification = classify(text);
  const dates = scoreDates(text, findDates(text, { dayFirst: options.dayFirst }));
  const labelled = pickExpiry(dates, todayIso);

  // The strict bottom-strip read is tried first, the full page second.
  // A result whose check digit verifies beats one that does not.
  const candidates = [options.mrzText ? parseMrz(options.mrzText) : null, parseMrz(text)];
  const mrz = candidates.find((candidate) => candidate?.verified) ?? candidates.find(Boolean) ?? null;

  if (mrz) {
    const agrees = labelled?.method === "label" && labelled.iso === mrz.expiresOn;
    return {
      type: mrz.kind,
      typeConfident: true,
      expiresOn: mrz.expiresOn,
      // A failed check digit means the OCR misread something in the zone.
      confidence: mrz.verified || agrees ? "high" : "medium",
      method: "mrz",
      holderName: mrz.holderName,
    };
  }

  const base = { type: classification.type, typeConfident: classification.confident, holderName: null };

  if (labelled?.method === "label") {
    return { ...base, expiresOn: labelled.iso, confidence: labelled.confidence, method: "label" };
  }

  // Receipts rarely print an end date: "2 year warranty" plus the purchase date.
  const months = findWarrantyMonths(text);
  if (months) {
    const purchase =
      dates.find((date) => date.anchor === "purchase") ?? (dates.length === 1 ? dates[0] : undefined);
    if (purchase) {
      return {
        ...base,
        type: classification.type === "OTHER" ? "WARRANTY" : classification.type,
        expiresOn: addMonths(purchase.iso, months),
        confidence: "medium",
        method: "computed",
      };
    }
  }

  if (labelled) {
    return { ...base, expiresOn: labelled.iso, confidence: labelled.confidence, method: "guess" };
  }

  return { ...base, expiresOn: null, confidence: null, method: "none" };
}
