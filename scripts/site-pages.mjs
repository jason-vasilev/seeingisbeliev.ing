// Lists the pages of the built site as URL paths. The Lighthouse scan and
// the browser tests both use it, so neither can miss a page.
import { existsSync, readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";

function htmlFiles(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return htmlFiles(path);
    return entry.name.endsWith(".html") ? [path] : [];
  });
}

/**
 * The URL path of a built file: "blog/a-post/index.html" gives
 * "/blog/a-post/". The path is percent-encoded, as a browser reports it.
 * "#" and "?" would end the path, and the scan splits its list of pages on
 * commas, so those three are encoded as well.
 */
export function pagePath(file) {
  const path = `/${file.split(sep).join("/")}`.replace(/(^|\/)index\.html$/, "$1");
  return encodeURI(path).replaceAll("#", "%23").replaceAll("?", "%3F").replaceAll(",", "%2C");
}

/**
 * Every HTML file in `dist`, as a path such as "/" or "/blog/a-post/". Each
 * one is taken for a page and must pass every gate. A file that is no page
 * (a redirect stub, a verification file) needs an exception here first.
 */
export function sitePages(dist = "dist") {
  if (!existsSync(dist)) throw new Error(`${dist}/ does not exist. Run: npm run build`);
  return htmlFiles(dist)
    .map((file) => pagePath(relative(dist, file)))
    .toSorted();
}

/**
 * The template a page comes from: "/blog/a-post/" and "/blog/other/" both
 * give "/blog/*". Top-level pages are their own template.
 */
export function templateOf(path) {
  const parts = path.split("/").filter(Boolean);
  if (parts.length < 2) return path;
  return `/${parts.slice(0, -1).join("/")}/*`;
}

/** At most `perTemplate` pages of each template. */
export function samplePages(pages, perTemplate = 2) {
  const counts = new Map();
  return pages.filter((page) => {
    const template = templateOf(page);
    const count = (counts.get(template) ?? 0) + 1;
    counts.set(template, count);
    return count <= perTemplate;
  });
}
