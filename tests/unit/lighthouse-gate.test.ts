import { describe, expect, it } from "vitest";
import {
  failingPages,
  passes,
  readArguments,
  readResults,
  reportFile,
  summary,
  table,
  withSecondTry,
} from "../../scripts/lighthouse-gate.mjs";

const route = (path: string, scores: (number | null | undefined)[]) => ({
  path,
  categories: {
    performance: { score: scores[0] },
    accessibility: { score: scores[1] },
    "best-practices": { score: scores[2] },
    seo: { score: scores[3] },
  },
  metrics: { "largest-contentful-paint": { displayValue: "0.6 s" } },
});

describe("the Lighthouse gate", () => {
  it("passes a page with 100 in all four categories", () => {
    const results = readResults({ routes: [route("/", [1, 1, 1, 1])] });
    expect(results.get("/")?.scores).toEqual([100, 100, 100, 100]);
    expect(passes(results.get("/"))).toBe(true);
    expect(failingPages(["/"], results)).toEqual([]);
  });

  it.each([
    ["performance", [0.99, 1, 1, 1]],
    ["accessibility", [1, 0.98, 1, 1]],
    ["best practices", [1, 1, 0.96, 1]],
    ["SEO", [1, 1, 1, 0.92]],
  ])("fails a page below 100 in %s", (_name, scores) => {
    const results = readResults({ routes: [route("/", scores)] });
    expect(failingPages(["/"], results)).toEqual(["/"]);
  });

  it("fails a page whose score is missing or null", () => {
    const results = readResults({ routes: [route("/a/", [1, 1, 1, null]), route("/b/", [1, undefined, 1, 1])] });
    expect(failingPages(["/a/", "/b/"], results)).toEqual(["/a/", "/b/"]);
  });

  it("fails a page with no categories at all", () => {
    const results = readResults({ routes: [{ path: "/" }] });
    expect(failingPages(["/"], results)).toEqual(["/"]);
  });

  it("fails a page that was not measured", () => {
    const results = readResults({ routes: [route("/", [1, 1, 1, 1])] });
    expect(failingPages(["/", "/blog/"], results)).toEqual(["/blog/"]);
  });

  it("fails every page when there is no report", () => {
    expect(failingPages(["/", "/blog/"], readResults(undefined))).toEqual(["/", "/blog/"]);
    expect(failingPages(["/"], readResults({}))).toEqual(["/"]);
    expect(passes(undefined)).toBe(false);
  });

  it("shows the first result of a page that needed a second try", () => {
    const first = readResults({ routes: [route("/", [0.99, 1, 1, 1])] });
    const second = readResults({ routes: [route("/", [1, 1, 1, 1])] });
    const text = table(["/", "/blog/"], second, new Map([["/", first.get("/")]]));
    expect(text).toContain("second try; first: 99  100  100  100");
    expect(text).toContain("not measured");
  });
});

describe("a score just below 100", () => {
  it("does not round up into a pass", () => {
    const results = readResults({ routes: [route("/", [0.995, 1, 1, 1])] });
    expect(results.get("/")?.scores[0]).toBe(99);
    expect(failingPages(["/"], results)).toEqual(["/"]);
  });
});

describe("a second try", () => {
  const first = readResults({ routes: [route("/a/", [0.99, 1, 1, 1]), route("/b/", [0.99, 1, 1, 1]), route("/c/", [1, 1, 1, 1])] });

  it("passes a page that reaches 100 the second time", () => {
    const merged = withSecondTry(first, readResults({ routes: [route("/a/", [1, 1, 1, 1]), route("/b/", [1, 1, 1, 1])] }));
    expect(failingPages(["/a/", "/b/", "/c/"], merged)).toEqual([]);
  });

  it("fails a page that fails twice", () => {
    const merged = withSecondTry(first, readResults({ routes: [route("/a/", [0.98, 1, 1, 1]), route("/b/", [1, 1, 1, 1])] }));
    expect(failingPages(["/a/", "/b/", "/c/"], merged)).toEqual(["/a/"]);
    expect(merged.get("/a/")?.scores[0]).toBe(98);
  });

  it("fails a page the second scan did not measure", () => {
    const merged = withSecondTry(first, readResults({ routes: [route("/a/", [1, 1, 1, 1])] }));
    expect(failingPages(["/a/", "/b/", "/c/"], merged)).toEqual(["/b/"]);
  });

  it("fails every page when the second scan left no report", () => {
    const merged = withSecondTry(first, readResults(undefined));
    expect(failingPages(["/a/", "/b/", "/c/"], merged)).toEqual(["/a/", "/b/"]);
  });
});

describe("the arguments", () => {
  it("reads none as a full scan", () => {
    expect(readArguments([])).toEqual({ sample: false, samples: undefined, paths: [] });
  });

  it("reads the sample flag, the number of runs and pages", () => {
    expect(readArguments(["--sample", "--samples", "1", "/", "/blog/a-post/"])).toEqual({
      sample: true,
      samples: "1",
      paths: ["/", "/blog/a-post/"],
    });
  });

  it.each([
    [["blog/a-post/"], /unknown argument/],
    [["--samples=1"], /unknown argument/],
    [["--smaple"], /unknown argument/],
    [["--samples"], /whole number/],
    [["--samples", "0"], /whole number/],
    [["--samples", "/blog/"], /whole number/],
  ])("refuses %j", (args, message) => {
    expect(() => readArguments(args)).toThrow(message);
  });
});

describe("the summary file", () => {
  it("names every page, with null for one that was not measured, and the verdict", () => {
    const results = readResults({ routes: [route("/", [1, 1, 1, 1])] });
    const firstTries = new Map([["/crashed/", undefined]]);
    const written = JSON.parse(JSON.stringify(summary(["/", "/crashed/"], results, firstTries)));
    expect(written.passed).toBe(false);
    expect(written.failing).toEqual(["/crashed/"]);
    expect(Object.keys(written.pages)).toEqual(["/", "/crashed/"]);
    expect(written.pages["/crashed/"]).toBeNull();
    expect(written.firstTries).toEqual({ "/crashed/": null });
  });

  it("says so when every page passes", () => {
    const results = readResults({ routes: [route("/", [1, 1, 1, 1])] });
    expect(summary(["/"], results)).toMatchObject({ passed: true, failing: [] });
  });
});

describe("reportFile", () => {
  it.each([
    ["/", "reports/lighthouse.html"],
    ["/404.html", "reports/404/lighthouse.html"],
    ["/blog/", "reports/blog/lighthouse.html"],
    ["/blog/a-post/", "reports/blog/a-post/lighthouse.html"],
  ])("puts the report of %s at %s", (page, file) => {
    expect(reportFile(page)).toBe(file);
  });
});
