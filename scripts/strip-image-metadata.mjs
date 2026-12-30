// Removes EXIF, XMP and IPTC metadata, text chunks and comments from
// images, in place.
// Usage: node scripts/strip-image-metadata.mjs <file> [<file> ...]
//
// The file is encoded again, at high quality, because that is the only way
// sharp can drop the metadata. Keep your original somewhere outside the
// repository. Stage the file again afterwards: `git add <file>`.
import { readFile, writeFile } from "node:fs/promises";
import sharp from "sharp";

// High settings: Astro compresses the image again for the built site, so
// the copy in the repository should lose as little as possible.
const ENCODERS = {
  jpeg: { quality: 95, mozjpeg: true },
  png: {},
  webp: { quality: 95 },
  gif: {},
  avif: { quality: 90 },
};

const ADVICE = {
  svg: "An SVG is a drawing: remove its <metadata> element and the inkscape: and sodipodi: attributes by hand.",
  tiff: "Convert it to PNG, which loses nothing, and commit that.",
};

const files = process.argv.slice(2);
if (files.length === 0) {
  console.error("Usage: node scripts/strip-image-metadata.mjs <file> [<file> ...]");
  process.exit(1);
}

function refuse(file, reason) {
  console.error(`Not changed: ${file}. ${reason}`);
  process.exitCode = 1;
}

for (const file of files) {
  // One file that fails must not stop the files after it.
  try {
    const input = await readFile(file);
    // animated: true keeps every frame of an animated GIF or WebP.
    const image = sharp(input, { animated: true });
    const { format, compression, orientation, pages = 1 } = await image.metadata();
    // sharp calls an AVIF file "heif" with AV1 compression.
    const target = format === "heif" && compression === "av1" ? "avif" : format;
    const encoder = ENCODERS[target];
    if (!encoder) {
      refuse(file, ADVICE[target] ?? `It is ${target ?? "an unknown format"}. Convert it to JPEG, PNG, WebP or AVIF first.`);
      continue;
    }
    // The orientation lives in the metadata, so apply it to the pixels
    // before it goes, or the picture turns on its side. Animations carry none.
    const upright = orientation && orientation !== 1 && pages === 1 ? image.rotate() : image;
    // sharp drops metadata unless asked to keep it.
    await writeFile(file, await upright.toFormat(target, encoder).toBuffer());
    console.log(`Stripped ${file} (encoded again as ${target}). Now run: git add ${file}`);
  } catch (error) {
    refuse(file, `It could not be read as an image: ${String(error.message).split("\n")[0]}`);
  }
}
