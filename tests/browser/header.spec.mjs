// Header (owner's wish after step 7): logo and name, the short promise, a
// theme switch that is remembered, and a random animal on a solved puzzle.
import { test, expect } from "@playwright/test";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";

const axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const bank = JSON.parse(readFileSync("data/puzzles.json", "utf8"));
const da = JSON.parse(readFileSync("i18n/da.json", "utf8"));

async function open(page) {
  await page.goto("./");
  await expect(page.locator("html")).toHaveAttribute("data-i18n-ready", "true");
  await expect(page.locator(".sl-cell")).toHaveCount(81);
}

const solve = (page, p) =>
  page.evaluate((p) => {
    for (let i = 0; i < 81; i++) {
      if (p.givens[i] !== "0") continue;
      document.querySelector(`.sl-cell[data-index="${i}"]`).click();
      document.querySelector(`.sl-digit[data-digit="${p.solution[i]}"]`).click();
    }
  }, p);

test("the header shows the logo, the name and a link to the about page", async ({ page }) => {
  await open(page);
  const title = page.locator("h1.sl-title");
  await expect(title).toHaveText("Sudoku Ladder");
  // Quarto's own title block is hidden, so the page has one visible heading.
  await expect(page.locator("h1:visible")).toHaveCount(1);
  const logo = title.locator("img.sl-logo");
  await expect(logo).toBeVisible();
  expect(await logo.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
  // The short promise moved into the help (owner's wish): nothing between header and board.
  await expect(page.locator("#guide .sl-tagline")).toHaveText(da["app.tagline"]);
  await expect(page.locator(".sl-tagline")).toBeHidden();
  const about = page.locator(".sl-header .sl-header-about");
  await expect(about).toHaveText(da["header.about"]);
  await expect(about).toHaveAttribute("href", /paper\.html$/);
  const box = await about.boundingBox();
  expect(box.height).toBeGreaterThanOrEqual(44);
});

test("the theme switch overrides the system and is remembered", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await open(page);
  const html = page.locator("html");
  const sw = page.locator("#theme-switch");
  await expect(html).toHaveAttribute("data-theme", "light");
  await expect(sw).toHaveAttribute("role", "switch");
  await expect(sw).toHaveAttribute("aria-checked", "false");
  await expect(sw).toHaveAccessibleName("Mørkt tema");
  const lightBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);

  await sw.click();
  await expect(html).toHaveAttribute("data-theme", "dark");
  await expect(sw).toHaveAttribute("aria-checked", "true");
  expect(await page.evaluate(() => getComputedStyle(document.body).backgroundColor)).not.toBe(lightBg);

  // Remembered after a reload, and applied before the app's code runs.
  await page.reload();
  expect(await page.evaluate(() => document.documentElement.dataset.theme)).toBe("dark");
  await expect(sw).toHaveAttribute("aria-checked", "true");

  // The saved choice wins over the system.
  await page.emulateMedia({ colorScheme: "light" });
  await expect(html).toHaveAttribute("data-theme", "dark");
  await sw.click();
  await expect(html).toHaveAttribute("data-theme", "light");
});

test("without a saved choice the page follows the system", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await open(page);
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.emulateMedia({ colorScheme: "light" });
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");
});

test("N8: no axe violations in the dark theme chosen with the switch", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await open(page);
  await page.locator("#theme-switch").click();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await page.addScriptTag({ path: axePath });
  const result = await page.evaluate(() =>
    // eslint-disable-next-line no-undef
    axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } }),
  );
  expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
});

test("a random animal cheers a new solution and closes on a tap", async ({ page }) => {
  await open(page);
  const cheer = page.locator("#celebrate");
  await expect(cheer).toBeHidden();
  const id = await page.locator("#puzzle-info").getAttribute("data-id");
  const p = bank.find((q) => q.id === id);
  await solve(page, p);
  await expect(page.locator("#board")).toHaveAttribute("data-solved", "true");
  await expect(cheer).toBeVisible();
  await expect(cheer).toHaveAttribute("aria-hidden", "true");
  const animal = await cheer.getAttribute("data-animal");
  await expect(cheer.locator(".sl-celebrate-animal")).toHaveText(da[`celebrate.${animal}.emoji`]);
  await expect(cheer.locator(".sl-celebrate-text")).toHaveText(da[`celebrate.${animal}.text`]);
  // It stays for a while, and a tap on it closes it.
  await page.waitForTimeout(5000);
  await expect(cheer).toBeVisible();
  await cheer.click();
  await expect(cheer).toBeHidden();

  // Reopening the solved game does not cheer again.
  await page.reload();
  await expect(page.locator("#board")).toHaveAttribute("data-solved", "true");
  await expect(cheer).toBeHidden();
});

test("the animal leaves by itself after 12 seconds", async ({ page }) => {
  await page.clock.install();
  await open(page);
  const id = await page.locator("#puzzle-info").getAttribute("data-id");
  await solve(page, bank.find((q) => q.id === id));
  const cheer = page.locator("#celebrate");
  await expect(cheer).toBeVisible();
  await page.clock.runFor(11000);
  await expect(cheer).toBeVisible();
  await page.clock.runFor(2000);
  await expect(cheer).toBeHidden();
});
