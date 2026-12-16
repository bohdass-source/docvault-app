// Renders the sample receipt used for the live scan in the demo.
//   node docs/demo/make-receipt.mjs
// The shop is made up; the receipt only needs a purchase date and a
// warranty period, so the scanner shows how it computes the end date.
import sharp from "sharp";
import { fileURLToPath } from "node:url";

const lines = [
  ["Elektro Lindner", 34, "bold"],
  ["Hauptstraße 12 · 10115 Berlin", 20],
  ["", 14],
  ["KAUFBELEG", 26, "bold"],
  ["Kaufdatum: 03.12.2026", 22],
  ["", 10],
  ["Kaffeevollautomat CX 500        449,00 EUR", 22],
  ["Seriennummer: CX5-88231-DE", 20],
  ["", 10],
  ["Summe                           449,00 EUR", 24, "bold"],
  ["", 14],
  ["24 Monate Herstellergarantie", 22, "bold"],
  ["Bitte Kaufbeleg aufbewahren.", 20],
];

let y = 70;
const text = lines
  .map(([content, size, weight]) => {
    y += size * 1.6;
    return `<text x="50" y="${y}" font-family="Menlo, monospace" font-size="${size}" font-weight="${weight ?? "normal"}" fill="#111">${content}</text>`;
  })
  .join("\n");

const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="820" height="${y + 80}">
<rect width="100%" height="100%" fill="#fff"/>
${text}
</svg>`;

await sharp(Buffer.from(svg)).png().toFile(fileURLToPath(new URL("./garantie-beleg.png", import.meta.url)));
console.log("docs/demo/garantie-beleg.png written");
