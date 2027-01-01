// The rules of the Lighthouse scan: what passes, which arguments the script
// takes, what the summary holds. They are kept apart from
// scripts/lighthouse.mjs, which starts servers and browsers, so that
// tests/unit/lighthouse-gate.test.ts can test them.

export const CATEGORIES = ["performance", "accessibility", "best-practices", "seo"];

// Noise costs one or two pages a point. When more pages than this fail, the
// fault is real, and a second try would only cost time.
export const MAX_SECOND_TRIES = 5;

// Lighthouse gives a score from 0 to 1. Only a full 1 may show as 100: a
// score such as 0.995 must not round up into a pass.
const outOf100 = (score) => (score === 1 ? 100 : Math.min(99, Math.round(score * 100)));

/**
 * Reads Unlighthouse's ci-result.json (the jsonExpanded reporter) into a map
 * from page path to its scores, 0 to 100, in the order of CATEGORIES.
 * A score that is missing becomes NaN, which can never pass.
 */
export function readResults(report) {
  const routes = Array.isArray(report?.routes) ? report.routes : [];
  return new Map(
    routes.map(({ path, categories, metrics }) => [
      path,
      {
        scores: CATEGORIES.map((name) => {
          const score = categories?.[name]?.score;
          return typeof score === "number" ? outOf100(score) : Number.NaN;
        }),
        lcp: metrics?.["largest-contentful-paint"]?.displayValue ?? "?",
        cls: metrics?.["cumulative-layout-shift"]?.displayValue ?? "?",
        tbt: metrics?.["total-blocking-time"]?.displayValue ?? "?",
      },
    ]),
  );
}

/** A page passes only with a result and 100 in all four categories. */
export const passes = (result) =>
  result !== undefined && result.scores.length === CATEGORIES.length && result.scores.every((score) => score === 100);

/** The pages that are below 100 or have no result at all. */
export const failingPages = (pages, results) => pages.filter((page) => !passes(results.get(page)));

/**
 * The results after a second try. The second result of a page replaces its
 * first. A page the second scan did not measure keeps its first result,
 * which failed, so no page can pass by going missing.
 */
export const withSecondTry = (first, second) => new Map([...first, ...second]);

/**
 * Reads the script's arguments. An argument it does not know is an error:
 * ignoring it would start a full scan nobody asked for.
 */
export function readArguments(args) {
  const options = { sample: false, samples: undefined, paths: [] };
  for (let index = 0; index < args.length; index += 1) {
    const arg = args[index];
    if (arg === "--sample") {
      options.sample = true;
    } else if (arg === "--samples") {
      index += 1;
      const value = args[index] ?? "";
      if (!/^[1-9]\d*$/.test(value)) throw new Error("--samples needs a whole number, for example: --samples 1");
      options.samples = value;
    } else if (arg.startsWith("/")) {
      options.paths.push(arg);
    } else {
      throw new Error(`unknown argument "${arg}". A page starts with "/", for example /blog/a-post/`);
    }
  }
  return options;
}

/**
 * Where Unlighthouse writes a page's full report, inside its output folder:
 * "/" gives "reports/lighthouse.html", "/blog/a-post/" gives
 * "reports/blog/a-post/lighthouse.html", "/404.html" "reports/404/lighthouse.html".
 */
export const reportFile = (page) => `reports${page.replace(/\.html$/, "").replace(/\/$/, "")}/lighthouse.html`;

/**
 * What summary.json holds: every page that was to be measured, with null for
 * a page that has no result, and the verdict. A reader of the file alone
 * must see the same failures as a reader of the printed table.
 */
export const summary = (pages, results, firstTries = new Map()) => ({
  passed: failingPages(pages, results).length === 0,
  failing: failingPages(pages, results),
  pages: Object.fromEntries(pages.map((page) => [page, results.get(page) ?? null])),
  firstTries: Object.fromEntries([...firstTries].map(([page, result]) => [page, result ?? null])),
});

const cell = (score) => String(Number.isNaN(score) ? "-" : score).padStart(4);

/**
 * One line a page. `firstTries` holds the result of the first scan for each
 * page that was measured twice, so a page that needed a second try shows it.
 */
export function table(pages, results, firstTries = new Map()) {
  const lines = [`${"page".padEnd(48)} perf a11y best  seo   LCP    CLS   TBT`];
  for (const page of pages) {
    const result = results.get(page);
    const scores = result ? result.scores.map(cell).join(" ") : "not measured       ";
    const metrics = result ? `${result.lcp}  ${result.cls}  ${result.tbt}` : "";
    const first = firstTries.get(page);
    const note = firstTries.has(page)
      ? `  second try; first: ${first ? first.scores.map(cell).join(" ").trim() : "not measured"}`
      : "";
    lines.push(`${page.padEnd(48)} ${scores}  ${metrics}${note}`);
  }
  return lines.join("\n");
}
