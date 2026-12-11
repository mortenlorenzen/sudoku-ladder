import { defineConfig, devices } from "@playwright/test";

const PORT = 4173;

export default defineConfig({
  testDir: "tests/browser",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["list"], ["github"]] : "list",
  use: {
    baseURL: `http://127.0.0.1:${PORT}/sudoku-ladder/`,
    trace: "off",
    // The app follows the browser language (N10); tests run in Danish unless
    // a test asks for English (tests/browser/language.spec.mjs).
    locale: "da-DK",
    // Blocked by default, so a service worker never answers requests a test
    // routes itself. tests/browser/offline.spec.mjs turns it on (N1).
    serviceWorkers: "block",
    // Most tests start in the practice book on its first puzzle, as the app
    // did before "Find din profil" became the first book a new player sees
    // (specs/2026-12-08-oevebogen). A test of the first visit clears this.
    storageState: {
      cookies: [],
      origins: [{ origin: `http://127.0.0.1:${PORT}`, localStorage: [{ name: "sudoku-ladder.current", value: JSON.stringify("p0001") }] }],
    },
  },
  // WebKit only, with an iPhone viewport and a desktop Safari viewport (PRD N7).
  projects: [
    { name: "iphone-webkit", use: { ...devices["iPhone 13"] } },
    { name: "desktop-webkit", use: { ...devices["Desktop Safari"] } },
  ],
  webServer: {
    command: `node tests/serve.mjs`,
    env: { PORT: String(PORT) },
    url: `http://127.0.0.1:${PORT}/sudoku-ladder/`,
    reuseExistingServer: !process.env.CI,
  },
});
