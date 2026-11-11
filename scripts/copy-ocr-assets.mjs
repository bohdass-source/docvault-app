// Copies the OCR engine and language data into public/ocr so the browser
// loads them from our own origin. Nothing is fetched from a CDN, which
// keeps the "your scan never leaves the device" promise honest and lets
// a strict Content Security Policy stay strict.
//
// Runs on postinstall. The output is build output, not source: it is
// ignored by git and recreated on every install.
import { copyFileSync, existsSync, mkdirSync } from "node:fs";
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
