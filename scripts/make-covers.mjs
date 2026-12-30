// Draws the cover pictures for the blog categories and the picture that
// link previews show, and writes them as PNG files.
// Usage: node scripts/make-covers.mjs
//
// The pictures are drawn here, as SVG, so that they match the identity
// (paper, ink, one accent, the eyes) and hold no metadata. Run the script
// again after you change a drawing, then commit the PNG files.
import { mkdir, writeFile } from "node:fs/promises";
import sharp from "sharp";

// The colours of src/styles/global.css. A PNG cannot read a CSS variable,
// so the values are repeated here: keep the two files in step.
const LIGHT = {
  paper: "#f5f0e6",
  raised: "#fbf8f1",
  ink: "#17150f",
  accent: "#c2321a",
  line: "#d8d0c0",
  eyeWhite: "#ffffff",
  eyeInk: "#17150f",
};
const DARK = {
  paper: "#12110e",
  raised: "#1b1a16",
  ink: "#f0eadc",
  accent: "#ff6a45",
  line: "#37342d",
  eyeWhite: "#f0eadc",
  eyeInk: "#12110e",
};

/** One eye. `look` moves the pupil: x and y from -1 to 1. */
function eye(c, cx, cy, r, [lookX, lookY]) {
  const reach = r * 0.38;
  const px = cx + lookX * reach;
  const py = cy + lookY * reach;
  return `
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${c.eyeWhite}" stroke="${c.ink}" stroke-width="${r * 0.09}"/>
    <circle cx="${px}" cy="${py}" r="${r * 0.49}" fill="${c.accent}"/>
    <circle cx="${px}" cy="${py}" r="${r * 0.245}" fill="${c.eyeInk}"/>
    <circle cx="${px + r * 0.155}" cy="${py - r * 0.18}" r="${r * 0.1}" fill="${c.eyeWhite}"/>`;
}

const eyes = (c, cx, cy, r, look) =>
  eye(c, cx - r * 1.155, cy, r, look) + eye(c, cx + r * 1.155, cy, r, look);

const line = (colour, width = 10) =>
  `fill="none" stroke="${colour}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"`;

// What the eyes look at, one drawing a category, in a 560 by 560 box.
// Corners are square, as everywhere in the identity.
const MOTIFS = {
  // A question and the answer that is quoted back.
  "aeo-seo": (c) => `
    <rect x="40" y="60" width="380" height="200" ${line(c.ink)}/>
    <path d="M110 260 l0 70 l80 -70" ${line(c.ink)}/>
    <path d="M100 130 h250 M100 190 h170" ${line(c.ink)}/>
    <rect x="200" y="330" width="320" height="170" fill="${c.accent}"/>
    <path d="M260 395 h200 M260 445 h130" ${line(c.paper)}/>`,
  // Sparks: a tool that makes things.
  ai: (c) => `
    <path d="M280 40 C300 200 360 260 520 280 C360 300 300 360 280 520 C260 360 200 300 40 280 C200 260 260 200 280 40 Z" fill="${c.accent}"/>
    <path d="M470 60 C478 110 492 124 540 132 C492 140 478 154 470 204 C462 154 448 140 400 132 C448 124 462 110 470 60 Z" fill="${c.ink}"/>
    <path d="M100 380 C106 420 118 432 158 438 C118 444 106 456 100 496 C94 456 82 444 42 438 C82 432 94 420 100 380 Z" fill="${c.ink}"/>`,
  // A gauge with the needle at the fast end.
  performance: (c) => `
    <path d="M60 400 A220 220 0 0 1 500 400" ${line(c.ink)}/>
    <path d="M60 400 A220 220 0 0 1 124 244" ${line(c.accent)}/>
    <path d="M280 400 L440 250" ${line(c.ink)}/>
    <circle cx="280" cy="400" r="26" fill="${c.ink}"/>
    <path d="M120 480 h320" ${line(c.ink)}/>`,
  // A focus ring around a control.
  accessibility: (c) => `
    <rect x="40" y="170" width="480" height="220" fill="none" stroke="${c.accent}" stroke-width="10" stroke-dasharray="34 22"/>
    <rect x="90" y="220" width="380" height="120" fill="${c.ink}"/>
    <path d="M150 280 h180" ${line(c.paper, 12)}/>
    <path d="M400 258 l30 22 l-30 22" ${line(c.paper, 12)}/>`,
  // A browser window with a page in it.
  "case-studies": (c) => `
    <rect x="40" y="70" width="480" height="420" fill="${c.raised}" stroke="${c.ink}" stroke-width="10"/>
    <path d="M40 160 h480" ${line(c.ink)}/>
    <circle cx="96" cy="116" r="14" fill="${c.accent}"/>
    <circle cx="146" cy="116" r="14" fill="${c.ink}"/>
    <path d="M100 240 h260 M100 300 h360 M100 360 h360 M100 420 h200" ${line(c.ink)}/>`,
  // A lectern and the talk above it.
  events: (c) => `
    <path d="M190 300 h180 l-30 200 h-120 Z" fill="${c.ink}"/>
    <path d="M280 300 v-90" ${line(c.ink)}/>
    <circle cx="280" cy="180" r="34" fill="${c.accent}"/>
    <path d="M150 150 a150 150 0 0 1 0 -110 M410 150 a150 150 0 0 0 0 -110" ${line(c.ink)}/>
    <path d="M90 190 a230 230 0 0 1 0 -190 M470 190 a230 230 0 0 0 0 -190" ${line(c.line)}/>
    <path d="M100 500 h360" ${line(c.ink)}/>`,
  // Steps going up.
  career: (c) => `
    <path d="M40 500 h130 v-110 h130 v-110 h130 v-110 h100" ${line(c.ink)}/>
    <path d="M400 80 l70 -50 l10 86" ${line(c.accent)}/>
    <path d="M300 200 L470 34" ${line(c.accent)}/>`,
};

/** A cover: the eyes on the left look at the drawing on the right. */
function cover(motif, c) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="900" viewBox="0 0 1600 900">
    <rect width="1600" height="900" fill="${c.paper}"/>
    ${eyes(c, 470, 450, 170, [0.85, 0.05])}
    <g transform="translate(930 170)">${motif(c)}</g>
  </svg>`;
}

/** The picture for link previews: the eyes alone, looking at the reader. */
function socialCard() {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
    <rect width="1200" height="630" fill="${LIGHT.paper}"/>
    <rect y="606" width="1200" height="24" fill="${LIGHT.accent}"/>
    ${eyes(LIGHT, 600, 300, 170, [0, 0.1])}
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
  await write(`src/assets/covers/${category}.png`, cover(motif, LIGHT));
  // Shown when the reader's system asks for dark pages.
  await write(`src/assets/covers/${category}-dark.png`, cover(motif, DARK));
}
await write("public/social-card.png", socialCard());
