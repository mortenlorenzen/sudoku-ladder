// Owner's wish after step 6: an option that shows the player's own digits in
// handwriting. The font is served by the site itself, givens keep their look,
// and the choice survives a reload (F20).
import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

const DEMO_PUZZLE = JSON.parse(readFileSync("data/puzzles.json", "utf8"))[0];
const firstEmpty = [...DEMO_PUZZLE.givens].indexOf("0");
const firstGiven = [...DEMO_PUZZLE.givens].findIndex((c) => c !== "0");
const value = (page, i) => page.locator(`.sl-cell[data-index="${i}"] .sl-value`);
const fontOf = (loc) => loc.evaluate((el) => getComputedStyle(el).fontFamily);

test.beforeEach(async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("html")).toHaveAttribute("data-i18n-ready", "true");
  await page.locator(`.sl-cell[data-index="${firstEmpty}"]`).click();
  await page.locator('.sl-digit[data-digit="5"]').click();
});

test("handwriting is off by default and the font is not fetched", async ({ page }) => {
  await expect(page.locator(".sl-handwriting-toggle")).not.toBeChecked();
  expect(await fontOf(value(page, firstEmpty))).not.toContain("SL Hand");
  const loaded = await page.evaluate(() => [...document.fonts].filter((f) => f.family.includes("SL Hand") && f.status === "loaded").length);
  expect(loaded).toBe(0);
});

test("the setting puts own digits in the hand font, givens unchanged, and is remembered", async ({ page, baseURL }) => {
  const fontRequests = [];
  page.on("request", (req) => {
    if (req.url().endsWith(".woff2")) fontRequests.push(req.url());
  });
  await page.getByLabel("Mine tal i håndskrift").check();
  await expect(page.locator("html")).toHaveClass(/sl-handwriting/);
  expect(await fontOf(value(page, firstEmpty))).toContain("SL Hand");
  expect(await fontOf(value(page, firstGiven))).not.toContain("SL Hand");
  // The font really loads, from the site's own origin (N1, N4).
  await page.evaluate(() => document.fonts.ready);
  await expect
    .poll(() => page.evaluate(() => [...document.fonts].some((f) => f.family.includes("SL Hand") && f.status === "loaded")))
    .toBe(true);
  expect(fontRequests.length).toBeGreaterThan(0);
  for (const url of fontRequests) expect(new URL(url).origin).toBe(new URL(baseURL).origin);

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-i18n-ready", "true");
  await expect(page.locator(".sl-handwriting-toggle")).toBeChecked();
  await expect(page.locator("html")).toHaveClass(/sl-handwriting/);

  await page.getByLabel("Mine tal i håndskrift").uncheck();
  await expect(page.locator("html")).not.toHaveClass(/sl-handwriting/);
});
