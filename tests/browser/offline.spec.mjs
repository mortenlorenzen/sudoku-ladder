// Build step 7 (PRD N1, N2, N5): the service worker caches the whole app at
// the first visit, so it opens offline, also with ?p=… in the address; a new
// version is announced with "Ny version – genindlæs"; the manifest and icons
// exist; and the site stays within its size limits.
import { test, expect } from "@playwright/test";
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { serve } from "../serve.mjs";
import { cacheList } from "../../scripts/post-render.mjs";

test.use({ serviceWorkers: "allow" });

const bank = JSON.parse(readFileSync("data/puzzles.json", "utf8"));

// Waits until the service worker has cached everything and is active.
async function swReady(page) {
  await page.evaluate(async () => {
    const reg = await navigator.serviceWorker.ready;
    return reg.active.state;
  });
}

const firstEmpty = (p) => [...p.givens].findIndex((c) => c === "0");

test("N1: after the first visit the app opens offline, with and without ?p=, and the game is kept", async ({ page, context }) => {
  await page.goto("./");
  await expect(page.locator("html")).toHaveAttribute("data-i18n-ready", "true");
  await swReady(page);

  const p = bank[0];
  const i = firstEmpty(p);
  await page.locator(`.sl-cell[data-index="${i}"]`).click();
  await page.locator(`.sl-digit[data-digit="${p.solution[i]}"]`).click();

  await context.setOffline(true);
  // Really offline: a file that is not cached cannot be fetched.
  const uncached = await page.evaluate(() => fetch(`missing-${Date.now()}.txt`).then(() => "fetched", () => "failed"));
  expect(uncached).toBe("failed");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-i18n-ready", "true");
  await expect(page.locator(".sl-cell")).toHaveCount(81);
  await expect(page.locator(`.sl-cell[data-index="${i}"] .sl-value`)).toHaveText(p.solution[i]);
  await expect(page.locator(".sl-puzzle")).toHaveCount(bank.length);

  // F22 links carry the puzzle in the query string; the cache ignores it.
  await page.goto(`./?p=${bank[1].givens}`);
  await expect(page.locator("html")).toHaveAttribute("data-i18n-ready", "true");
  await expect(page.locator(".sl-cell")).toHaveCount(81);
  await page.goto("./index.html");
  await expect(page.locator(".sl-cell")).toHaveCount(81);
  await context.setOffline(false);
});

test("N1: a new version is announced and loaded only when the player taps it", async ({ browser }) => {
  // A copy of the site on its own port, so the test can publish a "new version".
  const dir = mkdtempSync(join(tmpdir(), "sl-site-"));
  cpSync("_site", dir, { recursive: true });
  const port = 4300 + Math.floor(Math.random() * 500);
  const server = serve(dir, port);
  await new Promise((r) => server.on("listening", r));
  const context = await browser.newContext({ serviceWorkers: "allow", baseURL: `http://127.0.0.1:${port}/sudoku-ladder/` });
  try {
    const page = await context.newPage();
    await page.goto("./");
    await swReady(page);
    // The first visit has no older version, so no banner.
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-i18n-ready", "true");
    expect(await page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);
    await expect(page.locator("#update")).toBeHidden();

    const sw = join(dir, "sw.js");
    const old = readFileSync(sw, "utf8");
    const oldVersion = old.match(/const VERSION = "(\w+)"/)[1];
    writeFileSync(sw, old.replace(oldVersion, "test-next"));
    await page.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());

    const button = page.locator("#update .sl-update-btn");
    await expect(button).toBeVisible();
    await expect(button).toHaveText("Ny version – genindlæs");
    await Promise.all([page.waitForEvent("load"), button.click()]);
    await expect(page.locator("html")).toHaveAttribute("data-i18n-ready", "true");
    await expect(page.locator("#update")).toBeHidden();
    const keys = await page.evaluate(() => caches.keys());
    expect(keys).toEqual(["sudoku-ladder-test-next"]);
  } finally {
    await context.close();
    server.close();
    rmSync(dir, { recursive: true, force: true });
  }
});

test("N1: sw.js in _site has a version and lists files that exist", () => {
  const src = readFileSync("_site/sw.js", "utf8");
  expect(src).not.toContain("__SL_");
  const files = JSON.parse(src.match(/const FILES = (\[.*\]);/)[1]);
  expect(files).toEqual(cacheList("_site"));
  for (const f of ["index.html", "js/app.js", "i18n/da.json", "data/puzzles.json", "css/board.css", "fonts/patrick-hand-latin-400.woff2", "manifest.webmanifest"]) {
    expect(files).toContain(f);
  }
  for (const f of files) expect(existsSync(join("_site", f)), f).toBe(true);
  expect(files.some((f) => f.startsWith("node_modules/"))).toBe(false);
});

const pngSize = (buf) => {
  expect(buf.subarray(1, 4).toString("ascii")).toBe("PNG");
  return [buf.readUInt32BE(16), buf.readUInt32BE(20)];
};

test("N2: the manifest parses and points to files in _site; apple-touch-icon is a PNG", async ({ page }) => {
  const manifest = JSON.parse(readFileSync("_site/manifest.webmanifest", "utf8"));
  expect(manifest.name).toBe("Sudoku Ladder");
  expect(manifest.display).toBe("standalone");
  expect(manifest.start_url).toBe("./");
  expect(manifest.icons.length).toBeGreaterThanOrEqual(2);
  for (const icon of manifest.icons) {
    const [w, h] = pngSize(readFileSync(join("_site", icon.src)));
    expect(`${w}x${h}`).toBe(icon.sizes);
  }
  expect(manifest.icons.map((i) => i.sizes)).toEqual(expect.arrayContaining(["192x192", "512x512"]));

  await page.goto("./");
  const href = await page.locator('link[rel="manifest"]').getAttribute("href");
  expect((await page.request.get(href)).ok()).toBe(true);
  const touch = await page.locator('link[rel="apple-touch-icon"]').getAttribute("href");
  expect(pngSize(readFileSync(join("_site", touch)))).toEqual([180, 180]);
});

test("N5: the app's own files are under 1 MB and everything cached under 3 MB", () => {
  const size = (f) => readFileSync(join("_site", f)).length;
  const files = cacheList("_site");
  const own = [...files.filter((f) => !f.startsWith("site_libs/")), "sw.js"];
  const ownBytes = own.reduce((s, f) => s + size(f), 0);
  const allBytes = files.reduce((s, f) => s + size(f), 0) + size("sw.js");
  console.log(`N5: own files ${(ownBytes / 1024).toFixed(0)} KB, cached ${(allBytes / 1024).toFixed(0)} KB`);
  expect(ownBytes).toBeLessThan(1024 * 1024);
  expect(allBytes).toBeLessThan(3 * 1024 * 1024);
});
