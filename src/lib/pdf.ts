/**
 * Reads PDF files on the device. Browser only.
 *
 * pdf.js runs from /pdf on our own origin, in a worker, like the OCR
 * engine. Nothing is uploaded to read a PDF.
 */

export type PdfText = {
  /** Text of the first pages, or of the OCR pass when the PDF is a scan. */
  text: string;
  /** MRZ-only OCR of the bottom strip, present when the page went through OCR. */
  mrzText?: string;
  /** "text" when the PDF carried a text layer, "ocr" when the page image was read. */
  via: "text" | "ocr";
};

const MAX_PAGES = 3;
/** Fewer readable characters than this means the PDF is a picture of paper. */
const MIN_TEXT = 40;

async function load(file: Blob) {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf/pdf.worker.min.mjs";
  const data = new Uint8Array(await file.arrayBuffer());
  return pdfjs.getDocument({
    data,
    standardFontDataUrl: "/pdf/standard_fonts/",
    wasmUrl: "/pdf/wasm/",
  }).promise;
}

/** Joins text items, starting a new line wherever pdf.js marks one. */
function joinItems(items: Array<{ str?: string; hasEOL?: boolean }>): string {
  return items.map((item) => (item.str ?? "") + (item.hasEOL ? "\n" : " ")).join("");
}

/**
 * Returns the PDF's text. Digital PDFs give their text layer directly;
 * scanned PDFs have their first page rendered and read by OCR.
 */
export async function readPdf(file: Blob, onProgress?: (fraction: number) => void): Promise<PdfText> {
  let pdf;
  try {
    pdf = await load(file);
  } catch {
    throw new Error("unreadable-pdf");
  }

  try {
    const pages = Math.min(pdf.numPages, MAX_PAGES);
    const parts: string[] = [];
    for (let number = 1; number <= pages; number += 1) {
      const page = await pdf.getPage(number);
      const content = await page.getTextContent();
      parts.push(joinItems(content.items as Array<{ str?: string; hasEOL?: boolean }>));
      onProgress?.((number / pages) * 0.3);
    }
    const text = parts.join("\n");
    if (text.replace(/\s/g, "").length >= MIN_TEXT) {
      onProgress?.(1);
      return { text, via: "text" };
    }

    // No text layer: render page one sharply enough for OCR.
    const page = await pdf.getPage(1);
    const base = page.getViewport({ scale: 1 });
    const viewport = page.getViewport({ scale: Math.min(3, 2200 / Math.max(base.width, base.height)) });
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(viewport.width);
    canvas.height = Math.round(viewport.height);
    // A white page, not a transparent one: OCR reads transparent margins as black.
    await page.render({ canvas, viewport, background: "#ffffff" }).promise;

    const image = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("render-failed"))), "image/png"),
    );
    const { recognizeDocument } = await import("@/lib/ocr");
    const result = await recognizeDocument(image, (fraction) => onProgress?.(0.3 + fraction * 0.7));
    return { text: result.text, mrzText: result.mrzText, via: "ocr" };
  } finally {
    await pdf.loadingTask.destroy();
  }
}
