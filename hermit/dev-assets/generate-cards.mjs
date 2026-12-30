// Run with Node.js and FFmpeg: node hermit/dev-assets/generate-cards.mjs
// Each tile is 11×16. Rows and columns follow Suit and Rank in src/Card.ts.
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const width = 11;
const height = 16;
const suits = ["hearts", "clubs", "diamonds", "spades"];
const ranks = ["A", "2", "3", "4", "5", "6", "7", "8", "9", "10", "J", "Q", "K"];
const glyphs = {
  A: ["010", "101", "111", "101", "101"],
  0: ["111", "101", "101", "101", "111"],
  1: ["010", "110", "010", "010", "111"],
  2: ["111", "001", "111", "100", "111"],
  3: ["111", "001", "111", "001", "111"],
  4: ["101", "101", "111", "001", "001"],
  5: ["111", "100", "111", "001", "111"],
  6: ["111", "100", "111", "101", "111"],
  7: ["111", "001", "010", "010", "010"],
  8: ["111", "101", "111", "101", "111"],
  9: ["111", "101", "111", "001", "111"],
  J: ["001", "001", "001", "101", "111"],
  Q: ["01110", "10001", "10001", "10101", "01110", "00001"],
  K: ["101", "101", "110", "101", "101"],
};

const assetPath = (name) =>
  fileURLToPath(new URL(`../public/assets/${name}.png`, import.meta.url));

const sheetWidth = width * ranks.length;
const sheetHeight = height * suits.length;
const sheet = Buffer.alloc(sheetWidth * sheetHeight * 4);

for (const [row, suit] of suits.entries()) {
  const template = execFileSync("ffmpeg", [
    "-v", "error", "-i", assetPath(suit),
    "-frames:v", "1", "-f", "rawvideo", "-pix_fmt", "rgba", "-",
  ]);
  if (template.length !== width * height * 4) {
    throw new Error(`Unexpected size for ${suit}.png`);
  }

  const background = template.readUInt32BE(width * 4);
  const symbolPixels = [];
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const offset = (y * width + x) * 4;
      const color = template.readUInt32BE(offset);
      if (template[offset + 3] !== 0 && color !== background) {
        symbolPixels.push({ x, y, color });
      }
    }
  }

  // Keep the original symbol pixels and center them in the lower 8 rows.
  const minY = Math.min(...symbolPixels.map(({ y }) => y));
  const maxY = Math.max(...symbolPixels.map(({ y }) => y));
  const dy = 7 + Math.floor((8 - (maxY - minY + 1)) / 2) - minY;
  const ink = symbolPixels[0].color;
  const blank = Buffer.from(template);
  for (const { x, y } of symbolPixels) {
    blank.writeUInt32BE(background, (y * width + x) * 4);
  }

  for (const [column, rank] of ranks.entries()) {
    const card = Buffer.from(blank);
    for (const { x, y, color } of symbolPixels) {
      card.writeUInt32BE(color, ((y + dy) * width + x) * 4);
    }

    // Center the rank, with a one-pixel gap between glyphs.
    const rankGlyphs = [...rank].map((character) => glyphs[character]);
    const rankWidth = rankGlyphs.reduce(
      (sum, glyph) => sum + glyph[0].length,
      rankGlyphs.length - 1,
    );
    let glyphX = Math.floor((width - rankWidth) / 2);
    for (const glyph of rankGlyphs) {
      for (const [y, line] of glyph.entries()) {
        for (const [x, pixel] of [...line].entries()) {
          if (pixel === "1") {
            card.writeUInt32BE(ink, ((y + 1) * width + glyphX + x) * 4);
          }
        }
      }
      glyphX += glyph[0].length + 1;
    }

    for (let y = 0; y < height; y++) {
      const offset = ((row * height + y) * sheetWidth + column * width) * 4;
      card.copy(sheet, offset, y * width * 4, (y + 1) * width * 4);
    }
  }
}

execFileSync("ffmpeg", [
  "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgba",
  "-s", `${sheetWidth}x${sheetHeight}`, "-i", "-",
  "-frames:v", "1", "-update", "1", assetPath("cards"),
], { input: sheet });
