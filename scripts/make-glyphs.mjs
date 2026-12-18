// Turns the outlines of Archivo's capitals into src/scene/glyphs.json, which the
// 3D board extrudes into the movable letters. Run again only to change the weights
// or add characters:  node scripts/make-glyphs.mjs
import { writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import opentype from "opentype.js";

const CHARACTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789&+-.!?'";
const WEIGHTS = { regular: 500, bold: 800 };
const CODES = { M: 0, L: 1, Q: 2, C: 3, Z: 4 };

const require = createRequire(import.meta.url);
const out = {};
for (const [name, weight] of Object.entries(WEIGHTS)) {
  const file = require.resolve(
    `@fontsource/archivo/files/archivo-latin-${weight}-normal.woff`,
  );
  const font = opentype.loadSync(file);
  const glyphs = {};
  for (const char of CHARACTERS) {
    const glyph = font.charToGlyph(char);
    const path = glyph.path.commands.flatMap(({ type, x1, y1, x2, y2, x, y }) =>
      [CODES[type], x1, y1, x2, y2, x, y].filter((v) => v !== undefined),
    );
    glyphs[char] = { advance: glyph.advanceWidth, path };
  }
  out[name] = {
    unitsPerEm: font.unitsPerEm,
    capHeight: font.tables.os2.sCapHeight,
    space: font.charToGlyph(" ").advanceWidth,
    glyphs,
  };
}
writeFileSync(
  new URL("../src/scene/glyphs.json", import.meta.url),
  `${JSON.stringify(out)}\n`,
);
console.log("Wrote src/scene/glyphs.json");
