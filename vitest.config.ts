/// <reference types="vitest/config" />
import { getViteConfig } from "astro/config";

// getViteConfig lets unit tests import the same modules the site does.
export default getViteConfig({
  test: {
    include: ["tests/unit/**/*.test.ts"],
  },
});
