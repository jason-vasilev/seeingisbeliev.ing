// Draws the cover pictures for the blog categories and the picture that
// link previews show, and writes them as PNG files.
// Usage: node scripts/make-covers.mjs
//
// The pictures are drawn here, as SVG, so that they match the identity
// (paper, ink, one accent, the eyes) and hold no metadata. Run the script
// again after you change a drawing, then commit the PNG files.
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

const PAPER = "#f5f0e6";
const RAISED = "#fbf8f1";
const INK = "#17150f";
const ACCENT = "#c2321a";
const LINE = "#d8d0c0";

/** One eye. `look` moves the pupil: x and y from -1 to 1. */
function eye(cx, cy, r, [lookX, lookY]) {
  const reach = r * 0.38;
  const px = cx + lookX * reach;
  const py = cy + lookY * reach;
  return `
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" stroke="${INK}" stroke-width="${r * 0.09}"/>
    <circle cx="${px}" cy="${py}" r="${r * 0.49}" fill="${ACCENT}"/>
    <circle cx="${px}" cy="${py}" r="${r * 0.245}" fill="${INK}"/>
    <circle cx="${px + r * 0.155}" cy="${py - r * 0.18}" r="${r * 0.1}" fill="#fff"/>`;
}

const eyes = (cx, cy, r, look) => eye(cx - r * 1.155, cy, r, look) + eye(cx + r * 1.155, cy, r, look);

const stroke = `fill="none" stroke="${INK}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"`;
const accentStroke = `fill="none" stroke="${ACCENT}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"`;

// What the eyes look at, one drawing a category, in a 560 by 560 box.
const MOTIFS = {
  // A question and the answer that is quoted back.
  "aeo-seo": `
    <rect x="40" y="60" width="380" height="200" rx="24" ${stroke}/>
    <path d="M110 260 l0 70 l80 -70" ${stroke}/>
    <path d="M100 130 h250 M100 190 h170" ${stroke}/>
    <rect x="200" y="330" width="320" height="170" rx="24" fill="${ACCENT}"/>
    <path d="M260 395 h200 M260 445 h130" fill="none" stroke="${PAPER}" stroke-width="10" stroke-linecap="round"/>`,
  // Sparks: a tool that makes things.
  ai: `
    <path d="M280 40 C300 200 360 260 520 280 C360 300 300 360 280 520 C260 360 200 300 40 280 C200 260 260 200 280 40 Z" fill="${ACCENT}"/>
    <path d="M470 60 C478 110 492 124 540 132 C492 140 478 154 470 204 C462 154 448 140 400 132 C448 124 462 110 470 60 Z" fill="${INK}"/>
    <path d="M100 380 C106 420 118 432 158 438 C118 444 106 456 100 496 C94 456 82 444 42 438 C82 432 94 420 100 380 Z" fill="${INK}"/>`,
  // A gauge with the needle at the fast end.
  performance: `
    <path d="M60 400 A220 220 0 0 1 500 400" ${stroke}/>
    <path d="M60 400 A220 220 0 0 1 124 244" ${accentStroke}/>
    <path d="M280 400 L440 250" ${stroke}/>
    <circle cx="280" cy="400" r="26" fill="${INK}"/>
    <path d="M120 480 h320" ${stroke}/>`,
  // A focus ring around a control.
  accessibility: `
    <rect x="40" y="170" width="480" height="220" rx="40" fill="none" stroke="${ACCENT}" stroke-width="10" stroke-dasharray="34 22" stroke-linecap="round"/>
    <rect x="90" y="220" width="380" height="120" rx="20" fill="${INK}"/>
    <path d="M150 280 h180" fill="none" stroke="${PAPER}" stroke-width="12" stroke-linecap="round"/>
    <path d="M400 258 l30 22 l-30 22" fill="none" stroke="${PAPER}" stroke-width="12" stroke-linecap="round" stroke-linejoin="round"/>`,
  // A browser window with a page in it.
  "case-studies": `
    <rect x="40" y="70" width="480" height="420" rx="24" fill="${RAISED}" stroke="${INK}" stroke-width="10"/>
    <path d="M40 160 h480" ${stroke}/>
    <circle cx="96" cy="116" r="14" fill="${ACCENT}"/>
    <circle cx="146" cy="116" r="14" fill="${INK}"/>
    <path d="M100 240 h260 M100 300 h360 M100 360 h360 M100 420 h200" ${stroke}/>`,
  // A lectern and the talk above it.
  events: `
    <path d="M190 300 h180 l-30 200 h-120 Z" fill="${INK}"/>
    <path d="M280 300 v-90" ${stroke}/>
    <circle cx="280" cy="180" r="34" fill="${ACCENT}"/>
    <path d="M150 150 a150 150 0 0 1 0 -110 M410 150 a150 150 0 0 0 0 -110" ${stroke}/>
    <path d="M90 190 a230 230 0 0 1 0 -190 M470 190 a230 230 0 0 0 0 -190" fill="none" stroke="${LINE}" stroke-width="10" stroke-linecap="round"/>
    <path d="M100 500 h360" ${stroke}/>`,
  // Steps going up.
  career: `
    <path d="M40 500 h130 v-110 h130 v-110 h130 v-110 h100" ${stroke}/>
    <path d="M400 80 l70 -50 l10 86" ${accentStroke}/>
    <path d="M300 200 L470 34" ${accentStroke}/>`,
};

/** A cover: the eyes on the left look at the drawing on the right. */
function cover(motif) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
    <rect width="1600" height="900" fill="${PAPER}"/>
    <path d="M0 780 h1600" stroke="${LINE}" stroke-width="4"/>
    ${eyes(470, 450, 170, [0.85, 0.05])}
    <g transform="translate(930 170)">${motif}</g>
  </svg>`;
}

/** The picture for link previews: the eyes alone, looking at the reader. */
function socialCard() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="${PAPER}"/>
    <rect y="606" width="1200" height="24" fill="${ACCENT}"/>
    ${eyes(600, 300, 170, [0, 0.1])}
  </svg>`;
}

async function write(file, svg) {
  // No metadata is kept, and the palette is small, so the files stay light.
  const png = await sharp(Buffer.from(svg)).png({ compressionLevel: 9, palette: true, colours: 64 }).toBuffer();
  await writeFile(file, png);
  console.log(`${file} ${(png.length / 1024).toFixed(0)} KB`);
}

await mkdir("src/assets/covers", { recursive: true });
for (const [category, motif] of Object.entries(MOTIFS)) {
  await write(`src/assets/covers/${category}.png`, cover(motif));
}
await write("public/social-card.png", socialCard());
