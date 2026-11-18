// Copies the OCR engine, its language data and the PDF reader into public
// so the browser loads them from our own origin. Nothing is fetched from a
// CDN: documents are read on the device, and the Content Security Policy
// can stay limited to 'self'.
//
// Runs on postinstall. The output is build output, not source: it is
// ignored by git and recreated on every install.
import { copyFileSync, cpSync, existsSync, mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const modules = join(root, "node_modules");
const out = join(root, "public", "ocr");

const files = [
  ["tesseract.js/dist/worker.min.js", "worker.min.js"],
  // LSTM-only cores. The worker picks one by CPU feature detection.
  ["tesseract.js-core/tesseract-core-lstm.wasm.js", "tesseract-core-lstm.wasm.js"],
  ["tesseract.js-core/tesseract-core-simd-lstm.wasm.js", "tesseract-core-simd-lstm.wasm.js"],
  ["tesseract.js-core/tesseract-core-relaxedsimd-lstm.wasm.js", "tesseract-core-relaxedsimd-lstm.wasm.js"],
  ["@tesseract.js-data/eng/4.0.0_best_int/eng.traineddata.gz", "lang/eng.traineddata.gz"],
  ["@tesseract.js-data/deu/4.0.0_best_int/deu.traineddata.gz", "lang/deu.traineddata.gz"],
];

let copied = 0;
for (const [from, to] of files) {
  const source = join(modules, from);
  if (!existsSync(source)) {
    console.warn(`[ocr-assets] missing ${from}, skipped`);
    continue;
  }
  const target = join(out, to);
  mkdirSync(dirname(target), { recursive: true });
  copyFileSync(source, target);
  copied += 1;
}

console.log(`[ocr-assets] ${copied}/${files.length} files copied to public/ocr`);

// PDF reader (pdf.js): the worker, the standard fonts for PDFs that do not
// embed theirs, and the WebAssembly decoders for scanned images inside PDFs.
const pdfOut = join(root, "public", "pdf");
const pdfSource = join(modules, "pdfjs-dist");
if (existsSync(pdfSource)) {
  mkdirSync(pdfOut, { recursive: true });
  copyFileSync(join(pdfSource, "build", "pdf.worker.min.mjs"), join(pdfOut, "pdf.worker.min.mjs"));
  cpSync(join(pdfSource, "standard_fonts"), join(pdfOut, "standard_fonts"), { recursive: true });
  cpSync(join(pdfSource, "wasm"), join(pdfOut, "wasm"), { recursive: true });
  console.log("[ocr-assets] pdf.js worker, fonts and decoders copied to public/pdf");
} else {
  console.warn("[ocr-assets] pdfjs-dist missing, PDF reading skipped");
}
