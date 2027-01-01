// What the sitemap says about a page, read from the page as it was built.
// The built page is the one source: a page that asks to stay out of search
// results is left out here too, with no second list to keep in step.

/** True when the page asks search engines to leave it out. */
export const isNoindex = (html: string) =>
  /<meta name="robots" content="[^"]*\bnoindex\b/.test(html);

/** When a post last changed: the day it was updated, or else published. */
export function lastModified(html: string): string | undefined {
  const time = (property: string) =>
    new RegExp(`<meta property="article:${property}" content="([^"]+)"`).exec(html)?.[1];
  return time("modified_time") ?? time("published_time");
}
