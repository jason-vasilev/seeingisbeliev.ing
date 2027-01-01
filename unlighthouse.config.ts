import { defineUnlighthouseConfig } from "unlighthouse/config";

// Why: every page must score 100 in all four Lighthouse categories.
// Do not run unlighthouse-ci by hand. `npm run lighthouse` runs
// scripts/lighthouse.mjs, which serves the built site, passes the address
// and the list of pages to this scan, and then checks that every page was
// measured.
export default defineUnlighthouseConfig({
  outputPath: ".unlighthouse",
  ci: {
    // This budget does not decide the result: scripts/lighthouse.mjs ignores
    // Unlighthouse's exit code, and scripts/lighthouse-gate.mjs holds the
    // rule. It is kept at 100 so that Unlighthouse's own log agrees.
    budget: {
      performance: 100,
      accessibility: 100,
      "best-practices": 100,
      seo: 100,
    },
    // Scores and the main metrics (LCP, CLS, TBT) for each page.
    reporter: "jsonExpanded",
    // Builds .unlighthouse/index.html, so the report that CI uploads can be
    // opened and browsed.
    buildStatic: true,
  },
  scanner: {
    device: "mobile",
    // The median of three runs keeps one noisy run from failing a page.
    // scripts/lighthouse.mjs asks for one run when it scans the whole site,
    // and uses these three for a page that failed and for a page you name.
    samples: 3,
    // The script passes the list of pages, so nothing is sampled or crawled.
    dynamicSampling: false,
    maxRoutes: false,
    crawler: false,
    sitemap: false,
    // robots.txt turns crawlers away until launch.
    robotsTxt: false,
  },
  // One page at a time: two scans that share a processor slow each other
  // down and lower the score.
  puppeteerClusterOptions: { maxConcurrency: 1 },
  lighthouseOptions: {
    // Lighthouse's own mobile preset: slow 4G and a processor four times
    // slower. Unlighthouse's `throttle` option leaves the processor at full
    // speed, which makes scores better than those of Chrome and PageSpeed.
    throttlingMethod: "simulate",
    throttling: {
      rttMs: 150,
      throughputKbps: 1638.4,
      requestLatencyMs: 562.5,
      downloadThroughputKbps: 1474.56,
      uploadThroughputKbps: 675,
      cpuSlowdownMultiplier: 4,
    },
    // Some pages tell crawlers to stay away on purpose: every page until
    // launch (robots.txt), and after it the 404 page and each tag page with
    // one post. This audit would fail them. tests/e2e/links.spec.ts holds
    // the rule instead: it names the pages that may be hidden, and fails if
    // any other page is.
    skipAudits: ["is-crawlable"],
  },
});
