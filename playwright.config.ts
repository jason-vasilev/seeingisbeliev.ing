import { defineConfig, devices } from "@playwright/test";

// Tests run against the built site, the same files that go to production.
// The port is not Astro's default, so a dev server left running is never
// tested by mistake.
const port = 4329;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${port}`,
    trace: "on-first-retry",
  },
  projects: [
    { name: "desktop", use: { ...devices["Desktop Chrome"] } },
    { name: "mobile", use: { ...devices["Pixel 7"] } },
  ],
  webServer: {
    // Serves dist/ as it is. `npm run test:e2e` builds it first; CI tests
    // the artifact of the build job.
    // --ignore-lock keeps the server in the foreground. Without it, Astro
    // moves the server to the background when a coding agent runs the tests,
    // and Playwright then reports that the server exited early.
    command: `npx astro preview --ignore-lock --port ${port}`,
    url: `http://localhost:${port}`,
    reuseExistingServer: false,
    timeout: 120_000,
  },
});
