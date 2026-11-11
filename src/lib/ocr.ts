/**
 * On-device OCR. Browser only.
 *
 * The photo is decoded, cleaned up on a canvas and read by Tesseract
 * running as WebAssembly in a Web Worker. Engine and language files are
 * served from /ocr on our own origin. The image is never uploaded.
 */

export type OcrResult = {
  /** Everything read from the page. */
  text: string;
  /** A second, strict read of the bottom strip where passports and IDs print their MRZ. */
  mrzText: string;
};

const MAX_SIDE = 2200;
const MRZ_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789<";

async function decode(file: Blob): Promise<ImageBitmap> {
  try {
    return await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error("unreadable-image");
  }
}

function draw(bitmap: ImageBitmap, maxSide: number): HTMLCanvasElement {
  const scale = Math.min(1, maxSide / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) throw new Error("canvas-unavailable");
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  return canvas;
}

/** Greyscale plus a contrast stretch: flattens coloured backgrounds and security patterns. */
function enhance(canvas: HTMLCanvasElement): void {
  const context = canvas.getContext("2d", { willReadFrequently: true });
  if (!context) return;
  const image = context.getImageData(0, 0, canvas.width, canvas.height);
  const { data } = image;

  const histogram = new Uint32Array(256);
  for (let i = 0; i < data.length; i += 4) {
    const grey = Math.round(0.299 * (data[i] ?? 0) + 0.587 * (data[i + 1] ?? 0) + 0.114 * (data[i + 2] ?? 0));
    data[i] = grey;
    histogram[grey] = (histogram[grey] ?? 0) + 1;
  }

  // Stretch between the 2nd and 98th percentile so glare does not set the range.
  const total = data.length / 4;
  let low = 0;
  let high = 255;
  for (let sum = 0; low < 255; low += 1) {
    sum += histogram[low] ?? 0;
    if (sum > total * 0.02) break;
  }
  for (let sum = 0; high > 0; high -= 1) {
    sum += histogram[high] ?? 0;
    if (sum > total * 0.02) break;
  }
  const range = Math.max(1, high - low);

  for (let i = 0; i < data.length; i += 4) {
    const value = Math.max(0, Math.min(255, (((data[i] ?? 0) - low) * 255) / range));
    data[i] = value;
    data[i + 1] = value;
    data[i + 2] = value;
  }
  context.putImageData(image, 0, 0);
}

/**
 * Reads a photo of a document.
 * `onProgress` receives 0..1 while the main pass runs.
 */
export async function recognizeDocument(file: Blob, onProgress?: (fraction: number) => void): Promise<OcrResult> {
  const bitmap = await decode(file);
  const canvas = draw(bitmap, MAX_SIDE);
  bitmap.close();
  enhance(canvas);

  const { createWorker } = await import("tesseract.js");
  const worker = await createWorker(["eng", "deu"], 1, {
    workerPath: "/ocr/worker.min.js",
    corePath: "/ocr",
    langPath: "/ocr/lang",
    logger: (message) => {
      if (message.status === "recognizing text") onProgress?.(message.progress);
    },
  });

  try {
    const main = await worker.recognize(canvas);

    // Second pass: only MRZ characters, only the bottom of the page.
    await worker.setParameters({ tessedit_char_whitelist: MRZ_ALPHABET });
    const top = Math.round(canvas.height * 0.6);
    const strip = await worker.recognize(canvas, {
      rectangle: { left: 0, top, width: canvas.width, height: canvas.height - top },
    });

    return { text: main.data.text, mrzText: strip.data.text };
  } finally {
    await worker.terminate();
  }
}

/** Downscaled JPEG for the local vault: readable, a fraction of the camera file. */
export async function compressForStorage(file: Blob): Promise<Blob> {
  const bitmap = await decode(file);
  const canvas = draw(bitmap, 2000);
  bitmap.close();
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("encode-failed"))), "image/jpeg", 0.85);
  });
}
