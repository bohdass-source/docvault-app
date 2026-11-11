import { describe, expect, it } from "vitest";
import { classify } from "./classify";
import { addMonths, findDates, findWarrantyMonths } from "./dates";
import { extractDocument } from "./index";
import { checkDigit, parseMrz } from "./mrz";

const today = new Date("2026-11-11T12:00:00Z");

describe("MRZ", () => {
  it("computes ICAO check digits", () => {
    expect(checkDigit("120415")).toBe(9);
    expect(checkDigit("740812")).toBe(2);
    expect(checkDigit("L898902C3")).toBe(6);
  });

  it("reads the ICAO specimen passport (TD3)", () => {
    const text = [
      "PASSPORT",
      "P<UTOERIKSSON<<ANNA<MARIA<<<<<<<<<<<<<<<<<<<",
      "L898902C36UTO7408122F1204159ZE184226B<<<<<10",
    ].join("\n");
    expect(parseMrz(text)).toEqual({
      format: "TD3",
      kind: "PASSPORT",
      expiresOn: "2012-04-15",
      verified: true,
      holderName: "Anna Maria Eriksson",
    });
  });

  it("reads the ICAO specimen ID card (TD1)", () => {
    const text = [
      "I<UTOD231458907<<<<<<<<<<<<<<<",
      "7408122F1204159UTO<<<<<<<<<<<6",
      "ERIKSSON<<ANNA<MARIA<<<<<<<<<<",
    ].join("\n");
    const result = parseMrz(text);
    expect(result?.format).toBe("TD1");
    expect(result?.kind).toBe("ID_CARD");
    expect(result?.expiresOn).toBe("2012-04-15");
    expect(result?.verified).toBe(true);
    expect(result?.holderName).toBe("Anna Maria Eriksson");
  });

  it("tolerates spaces and letter-for-digit OCR errors in the date", () => {
    const text = [
      "P<UTOERIKSSON<<ANNA<MARIA<<<<<<<<<<<<<<<<<<<",
      "L898902C36UTO7408122F12O4I59ZE184226B<<<<<10".replace("7408122", "740812 2"),
    ].join("\n");
    const result = parseMrz(text);
    expect(result?.expiresOn).toBe("2012-04-15");
    expect(result?.verified).toBe(true);
  });

  it("flags a date whose check digit does not match", () => {
    const text = [
      "P<UTOERIKSSON<<ANNA<MARIA<<<<<<<<<<<<<<<<<<<",
      "L898902C36UTO7408122F1204189ZE184226B<<<<<10",
    ].join("\n");
    const result = parseMrz(text);
    expect(result?.expiresOn).toBe("2012-04-18");
    expect(result?.verified).toBe(false);
  });

  it("returns null when there is no machine readable zone", () => {
    expect(parseMrz("Insurance policy\nValid until 31.12.2027")).toBeNull();
  });
});

describe("findDates", () => {
  const isoOf = (text: string, dayFirst = true) => findDates(text, { dayFirst }).map((d) => d.iso);

  it("reads common numeric formats", () => {
    expect(isoOf("15.03.2027")).toEqual(["2027-03-15"]);
    expect(isoOf("2027-03-15")).toEqual(["2027-03-15"]);
    expect(isoOf("15/03/27")).toEqual(["2027-03-15"]);
    expect(isoOf("03/25/2027")).toEqual(["2027-03-25"]);
  });

  it("reads month names in English and German", () => {
    expect(isoOf("15 March 2027")).toEqual(["2027-03-15"]);
    expect(isoOf("15. März 2027")).toEqual(["2027-03-15"]);
    expect(isoOf("March 15, 2027")).toEqual(["2027-03-15"]);
    expect(isoOf("31 Dez 2028")).toEqual(["2028-12-31"]);
    expect(isoOf("12 AUG /AOUT 30")).toEqual(["2030-08-12"]);
  });

  it("reads month and year as the last day of that month", () => {
    expect(isoOf("08/2027")).toEqual(["2027-08-31"]);
    expect(isoOf("February 2028")).toEqual(["2028-02-29"]);
  });

  it("respects the day-first setting only when the date is ambiguous", () => {
    expect(isoOf("03/04/2027", true)).toEqual(["2027-04-03"]);
    expect(isoOf("03/04/2027", false)).toEqual(["2027-03-04"]);
    expect(isoOf("03.04.2027", false)).toEqual(["2027-04-03"]);
  });

  it("rejects impossible dates", () => {
    expect(isoOf("31.02.2027")).toEqual([]);
    expect(isoOf("99.99.2027")).toEqual([]);
  });
});

describe("classify", () => {
  it("recognises document types in both languages", () => {
    expect(classify("BUNDESREPUBLIK DEUTSCHLAND REISEPASS").type).toBe("PASSPORT");
    expect(classify("Führerschein Bundesrepublik Deutschland").type).toBe("DRIVER_LICENSE");
    expect(classify("DRIVING LICENCE United Kingdom").type).toBe("DRIVER_LICENSE");
    expect(classify("Versicherungsschein Haftpflichtversicherung").type).toBe("INSURANCE");
    expect(classify("Certificate of Insurance. Policy number 55-1234").type).toBe("INSURANCE");
    expect(classify("Herstellergarantie 24 Monate. Seriennummer X1").type).toBe("WARRANTY");
    expect(classify("Zulassungsbescheinigung Teil I").type).toBe("VEHICLE");
    expect(classify("Aufenthaltstitel").type).toBe("VISA");
  });

  it("falls back to OTHER without a clear signal", () => {
    expect(classify("Lorem ipsum 12345")).toEqual({ type: "OTHER", confident: false });
  });
});

describe("extractDocument", () => {
  it("trusts a verified MRZ over anything else on the page", () => {
    const text = [
      "PASSPORT   Date of issue 01 JAN 2022",
      "P<UTOERIKSSON<<ANNA<MARIA<<<<<<<<<<<<<<<<<<<",
      "L898902C36UTO7408122F3201015ZE184226B<<<<<10",
    ].join("\n");
    const result = extractDocument(text, { today });
    expect(result).toMatchObject({
      type: "PASSPORT",
      expiresOn: "2032-01-01",
      confidence: "high",
      method: "mrz",
      holderName: "Anna Maria Eriksson",
    });
  });

  it("picks the expiry date, not the birth or issue date", () => {
    const text = [
      "DRIVING LICENCE",
      "3. Date of birth 12.05.1984",
      "4a. 20.06.2019",
      "4b. 19.06.2034",
    ].join("\n");
    expect(extractDocument(text, { today })).toMatchObject({
      type: "DRIVER_LICENSE",
      expiresOn: "2034-06-19",
      confidence: "high",
      method: "label",
    });
  });

  it("matches a row of labels to a row of dates", () => {
    const text = "Date of issue      Date of expiry\n01.02.2021         31.01.2031";
    expect(extractDocument(text, { today })).toMatchObject({
      expiresOn: "2031-01-31",
      method: "label",
    });
  });

  it("reads a German insurance policy", () => {
    const text = [
      "Versicherungsschein",
      "Privathaftpflichtversicherung",
      "Versicherungsbeginn: 01.01.2026",
      "Versicherungsende: 01.01.2027",
    ].join("\n");
    expect(extractDocument(text, { today })).toMatchObject({
      type: "INSURANCE",
      expiresOn: "2027-01-01",
      confidence: "high",
    });
  });

  it("takes the end of a period written as a range", () => {
    const text = "Certificate of Insurance\nPolicy period: 01/03/2026 to 28/02/2027";
    expect(extractDocument(text, { today })).toMatchObject({
      type: "INSURANCE",
      expiresOn: "2027-02-28",
      method: "label",
    });
  });

  it("reads 'gültig bis' on a German ID card without an MRZ", () => {
    const text = "PERSONALAUSWEIS\nGeburtsdatum 03.09.1990\nGültig bis 14.08.2031";
    expect(extractDocument(text, { today })).toMatchObject({
      type: "ID_CARD",
      expiresOn: "2031-08-14",
      confidence: "high",
    });
  });

  it("computes a warranty end from the purchase date and the stated period", () => {
    const text = "Rechnung\nKaufdatum: 15.10.2026\nWaschmaschine WM 400\n24 Monate Garantie";
    expect(extractDocument(text, { today })).toMatchObject({
      type: "WARRANTY",
      expiresOn: "2028-10-15",
      confidence: "medium",
      method: "computed",
    });
  });

  it("guesses the latest future date when nothing is labelled, and says so", () => {
    const text = "Membership card\n05.01.2024\n05.01.2029";
    expect(extractDocument(text, { today })).toMatchObject({
      expiresOn: "2029-01-05",
      confidence: "low",
      method: "guess",
    });
  });

  it("returns no date rather than inventing one", () => {
    expect(extractDocument("Blurry photo, nothing readable", { today })).toMatchObject({
      type: "OTHER",
      expiresOn: null,
      confidence: null,
      method: "none",
    });
  });

  it("never offers a past, unlabelled date as the expiry", () => {
    expect(extractDocument("Printed 02.03.2021", { today }).expiresOn).toBeNull();
  });
});

describe("warranty helpers", () => {
  it("parses durations", () => {
    expect(findWarrantyMonths("2 year warranty")).toBe(24);
    expect(findWarrantyMonths("Garantie: 36 Monate")).toBe(36);
    expect(findWarrantyMonths("3 Jahre Herstellergarantie")).toBe(36);
    expect(findWarrantyMonths("no duration here")).toBeNull();
  });

  it("adds months without overflowing short months", () => {
    expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
    expect(addMonths("2026-10-15", 24)).toBe("2028-10-15");
  });
});
