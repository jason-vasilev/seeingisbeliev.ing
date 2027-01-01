import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// public/count.js is GoatCounter's script, copied from https://gc.zgo.at/count.js
// and served from this site. It runs on every page, so a change to it must
// be a decision: compare the new file with GoatCounter's, then change this hash.
// Check a copy with: shasum -a 384 public/count.js
const EXPECTED = "d948ef569a6d8382651158092363ddb1cae33a33dc8a5ff817566f20c27cd424a14271034a53c8fa5e0f7e882f4cb622";

describe("the page counter script", () => {
  it("is the copy of GoatCounter's count.js that was reviewed", () => {
    const hash = createHash("sha384").update(readFileSync("public/count.js")).digest("hex");
    expect(hash).toBe(EXPECTED);
  });
});
