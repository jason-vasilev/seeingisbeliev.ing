// Why: unlighthouse-ci alone can pass a page it never measured. It skips a
// page whose Lighthouse run crashed, and it only knows the pages it was
// given. This script serves the built site, gives Unlighthouse every page
// of it, and fails unless each page scores 100 in all four categories.
//
// Usage: node scripts/lighthouse.mjs [--sample] [--samples <n>] [<path> ...]
//   --sample       measure at most two pages of each template (faster)
//   --samples <n>  Lighthouse runs for each page; the median counts
//                  (default: 1 for a scan of the site, 3 for pages you name
//                  and for the second try of a page that failed)
//   <path>         measure only these pages, for example /blog/a-post/
// `npm run lighthouse` builds the site first. This script does not.
import { spawn } from "node:child_process";
import { existsSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import {
  failingPages,
  MAX_SECOND_TRIES,
  readArguments,
  readResults,
  reportFile,
  summary,
  table,
  withSecondTry,
} from "./lighthouse-gate.mjs";
import { samplePages, sitePages } from "./site-pages.mjs";

// Not Astro's default port, so a dev server left running is never measured.
const PORT = 4331;
const SITE = `http://localhost:${PORT}`;
const OUTPUT = ".unlighthouse";
const RESULT = `${OUTPUT}/ci-result.json`;
// Together these stay under the 60 minutes the CI job may take, so a slow
// scan still ends with a table and not with a killed job.
const FIRST_SCAN_MINUTES = 40;
const SECOND_SCAN_MINUTES = 10;
const SERVER_START_SECONDS = 30;

function fail(message) {
  console.error(`lighthouse: ${message}`);
  process.exit(1);
}

const answers = async () => {
  try {
    await fetch(SITE);
    return true;
  } catch {
    return false;
  }
};

let all;
let options;
try {
  options = readArguments(process.argv.slice(2));
  all = sitePages();
} catch (error) {
  fail(error.message);
}
if (all.length === 0) fail("dist/ holds no pages. Run: npm run build");

const unknown = options.paths.filter((path) => !all.includes(path));
if (unknown.length > 0) fail(`not a page of the built site: ${unknown.join(", ")}`);
const pages = options.paths.length > 0 ? options.paths : options.sample ? samplePages(all) : all;

if (await answers()) {
  fail(
    `something already answers at ${SITE}. Find it with: lsof -i :${PORT}\n` +
      "If it is a server that an earlier scan left behind, end it by its process id. Then run this again.",
  );
}

// --ignore-lock keeps the server in the foreground; see playwright.config.ts.
// Its errors are shown, so a server that cannot start says why.
const server = spawn(
  process.execPath,
  ["node_modules/astro/bin/astro.mjs", "preview", "--ignore-lock", "--port", String(PORT)],
  { stdio: ["ignore", "ignore", "inherit"] },
);
let scanner;

// The server and a running scan must not outlive this script, whether it
// ends by itself or by a signal (a tool's time limit, a cancelled CI job).
process.on("exit", () => {
  scanner?.kill();
  server.kill();
});
for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"]) process.on(signal, () => process.exit(1));

for (let tries = 0; !(await answers()); tries += 1) {
  if (tries === SERVER_START_SECONDS * 2 || server.exitCode !== null) fail("the preview server did not start.");
  await new Promise((resolve) => setTimeout(resolve, 500));
}

/**
 * Scans `paths` and resolves to a map from path to its result. Without
 * `samples`, the three runs of unlighthouse.config.ts apply.
 */
function scan(paths, minutes, samples) {
  rmSync(RESULT, { force: true });
  return new Promise((resolve) => {
    scanner = spawn(
      process.execPath,
      [
        "node_modules/@unlighthouse/cli/bin/unlighthouse-ci.mjs",
        "--config-file",
        "unlighthouse.config.ts",
        "--site",
        SITE,
        ...(samples ? ["--samples", samples] : []),
        "--urls",
        paths.join(","),
      ],
      { stdio: "inherit" },
    );
    const limit = setTimeout(() => {
      console.error(`lighthouse: the scan passed its limit of ${minutes} minutes and was ended.`);
      scanner?.kill();
    }, minutes * 60 * 1000);

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      clearTimeout(limit);
      scanner = undefined;
      // Its exit code is not used: the rule in lighthouse-gate.mjs decides.
      try {
        resolve(readResults(JSON.parse(readFileSync(RESULT, "utf8"))));
      } catch {
        // No report at all: every page counts as not measured.
        resolve(new Map());
      }
    };
    scanner.on("error", (error) => {
      console.error(`lighthouse: the scan did not start: ${error.message}`);
      finish();
    });
    scanner.on("close", finish);
  });
}

// A scan of the site runs Lighthouse once a page: three runs a page take
// half an hour for sixty pages. One run can only cost a page points, never
// give it any, and a page that fails is measured again with three.
const firstSamples = options.samples ?? (options.paths.length > 0 ? undefined : "1");
console.log(`lighthouse: measuring ${pages.length} of ${all.length} pages`);
let results = await scan(pages, FIRST_SCAN_MINUTES, firstSamples);
const firstTries = new Map();

// A shared machine can cost a page a point. One more try tells noise from a
// real fault. A page that fails twice is reported, and the table shows the
// first result of every page that needed a second try.
const again = failingPages(pages, results);
if (again.length > MAX_SECOND_TRIES) {
  console.log(`lighthouse: ${again.length} pages failed. That is no noise, so there is no second try.`);
} else if (again.length > 0) {
  // The first table is printed now, in case the second try does not end.
  console.log(`\n${table(pages, results)}\n`);
  console.log(`lighthouse: measuring ${again.length} page(s) again: ${again.join(", ")}`);
  for (const page of again) firstTries.set(page, results.get(page));
  results = withSecondTry(results, await scan(again, SECOND_SCAN_MINUTES, options.samples));
}

// Unlighthouse empties its folder before each scan, so after a second try
// its own files cover only those pages. This file covers all of them. It is
// written only into a folder Unlighthouse made: Unlighthouse refuses to
// empty a folder that it did not make, and every later scan would fail.
if (existsSync(OUTPUT)) {
  writeFileSync(`${OUTPUT}/summary.json`, `${JSON.stringify(summary(pages, results, firstTries), null, 2)}\n`);
}

console.log(`\n${table(pages, results, firstTries)}`);

const failing = failingPages(pages, results);
if (failing.length > 0) {
  console.error(`\nlighthouse: ${failing.length} page(s) below 100 or not measured. The full report of each:`);
  for (const page of failing) {
    console.error(`  ${page}  ${results.has(page) ? `${OUTPUT}/${reportFile(page)}` : "(no report: not measured)"}`);
  }
  process.exit(1);
}
console.log(`\nlighthouse: ${pages.length} page(s) measured. Each scores 100 in every category.`);
process.exit(0);
