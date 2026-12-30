// Fails if an image still holds metadata. Called by
// scripts/check-image-metadata.sh, which explains the three sources.
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { text } from "node:stream/consumers";
import sharp from "sharp";

const source = process.argv[2];
if (!["index", "objects", "disk"].includes(source)) {
  console.error(`check-image-metadata: unknown source "${source}". Use: index, objects or disk`);
  process.exit(1);
}

const git = (...args) =>
  execFileSync("git", args, { maxBuffer: 512 * 1024 * 1024, stdio: ["ignore", "pipe", "pipe"] });

/** One line of input becomes the file's path, the name to report and the bytes to check. */
function read(line) {
  if (source === "index") return { path: line, name: line, bytes: git("cat-file", "blob", `:${line}`) };
  if (source === "disk") return { path: line, name: line, bytes: readFileSync(line) };
  const space = line.indexOf(" ");
  const id = line.slice(0, space);
  const path = line.slice(space + 1);
  return { path, name: `${path} (blob ${id.slice(0, 12)})`, bytes: git("cat-file", "blob", id) };
}

/**
 * A JPEG can carry free text in a comment segment, which sharp does not
 * report. The segments before the picture data are walked to find one.
 */
function hasJpegComment(bytes) {
  let at = 2; // after the start-of-image marker
  while (at + 4 <= bytes.length && bytes[at] === 0xff) {
    const marker = bytes[at + 1];
    if (marker === 0xfe) return true;
    if (marker === 0xda) return false; // the picture data starts here
    at += marker === 0xff ? 1 : 2 + bytes.readUInt16BE(at + 2);
  }
  return false;
}

/** What kinds of metadata the image holds. Throws if it cannot tell. */
async function kindsOf(path, bytes) {
  if (/\.svg$/i.test(path)) {
    // Drawing programs write the author's file paths into these.
    const editorData = /<metadata[\s>]|\b(?:sodipodi|inkscape):[\w-]+\s*=/i.test(bytes.toString("utf8"));
    return editorData ? ["editor metadata"] : [];
  }
  const { format, exif, xmp, iptc, comments } = await sharp(bytes).metadata();
  // A TIFF keeps its tags (copyright, device, location) in its own
  // structure, where sharp reports none of them.
  if (format === "tiff") throw new Error("a TIFF cannot be checked for metadata");
  return [
    exif && "EXIF",
    xmp && "XMP",
    iptc && "IPTC",
    comments?.length && "PNG text",
    format === "jpeg" && hasJpegComment(bytes) && "JPEG comment",
  ].filter(Boolean);
}

const lines = (await text(process.stdin)).split("\n").filter(Boolean);
const tagged = [];
const unreadable = [];

for (const line of lines) {
  let name = line;
  try {
    const image = read(line);
    name = image.name;
    const kinds = await kindsOf(image.path, image.bytes);
    if (kinds.length > 0) tagged.push(`  ${name}: ${kinds.join(", ")}`);
  } catch (error) {
    // The first line of the error says why: not an image, or git failed.
    unreadable.push(`  ${name}: ${String(error.message).split("\n")[0]}`);
  }
}

if (tagged.length > 0) {
  console.error("check-image-metadata: these images hold metadata, which may include a location or a file path:");
  console.error(tagged.join("\n"));
  if (source === "index") {
    console.error("Photos: run `node scripts/strip-image-metadata.mjs <file>`, then stage the file again with `git add`.");
    console.error("SVG: remove the <metadata> element and the inkscape: and sodipodi: attributes, then stage the file again.");
  } else if (source === "objects") {
    console.error("They are in a commit, on some branch or stash. Find it: git log --all --oneline --find-object=<blob id>");
    console.error("Never pushed? Remove that commit or stash. Pushed? Tell the owner.");
  } else {
    console.error("Find the source file of each one, most likely in public/, and remove its metadata.");
  }
}
if (unreadable.length > 0) {
  // An unread image is not a checked image, so it fails too.
  console.error("check-image-metadata: these images could not be checked:");
  console.error(unreadable.join("\n"));
  console.error("Convert each one to JPEG, PNG, WebP or AVIF, or check it by hand and tell the owner.");
}
if (tagged.length > 0 || unreadable.length > 0) process.exit(1);
