// The English version (specs/2026-12-11-engelsk): the app follows the browser
// language, a switch in the header changes it and is remembered, and the
// about page has an English twin, about.html.
import { test, expect } from "@playwright/test";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";

const axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const da = JSON.parse(readFileSync("i18n/da.json", "utf8"));
const en = JSON.parse(readFileSync("i18n/en.json", "utf8"));

async function open(page) {
  await page.goto("./");
  await expect(page.locator("html")).toHaveAttribute("data-i18n-ready", "true");
  await expect(page.locator(".sl-cell")).toHaveCount(81);
}

test.describe("with an English browser", () => {
  test.use({ locale: "en-GB" });

  test("the app is in English, with links to the English about page", async ({ page }) => {
    await open(page);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.locator(".sl-header-about")).toHaveText("About");
    await expect(page.locator(".sl-header-about")).toHaveAttribute("href", /about\.html$/);
    await expect(page.locator(".sl-footer a")).toHaveText(en["footer.about"]);
    await expect(page.locator(".sl-footer a")).toHaveAttribute("href", /about\.html$/);
    await expect(page.locator(".sl-library-profile a")).toHaveAttribute("href", /about\.html#profiles$/);
    await expect(page.locator("#sl-help-title")).toHaveText("Help");
    await expect(page.getByRole("button", { name: "Undo" })).toBeVisible();
    // Books come with their English titles.
    await expect(page.locator(".sl-picker-title")).toHaveText("The practice book");
    await expect(page.locator(".sl-cover-title", { hasText: "Find your profile" })).toHaveCount(1);
    await expect(page.locator("#puzzle-info")).toContainText("Puzzle p0001");
  });

  test("the switch says DA, changes to Danish and is remembered", async ({ page }) => {
    await open(page);
    const sw = page.locator("#language-switch");
    await expect(sw).toHaveText("DA");
    await expect(sw).toHaveAttribute("title", "Skift til dansk");
    await expect(sw).toHaveAttribute("lang", "da");
    await sw.click();
    await expect(page.locator("html")).toHaveAttribute("lang", "da");
    await expect(page.locator(".sl-header-about")).toHaveText(da["header.about"]);
    await expect(page.locator("#language-switch")).toHaveText("EN");
    await page.reload();
    await expect(page.locator("html")).toHaveAttribute("data-i18n-ready", "true");
    await expect(page.locator(".sl-header-about")).toHaveText("Om");
  });

  test("a game in progress survives the language switch", async ({ page }) => {
    await open(page);
    const cell = page.locator(".sl-cell:not(.sl-given)").first();
    const index = await cell.getAttribute("data-index");
    await cell.click();
    await page.locator('.sl-digit[data-digit="5"]').click();
    await page.locator("#language-switch").click();
    await expect(page.locator("html")).toHaveAttribute("lang", "da");
    await expect(page.locator(`.sl-cell[data-index="${index}"]`)).toContainText("5");
  });
});

test("with a Danish browser the switch says EN and changes to English", async ({ page }) => {
  await open(page);
  await expect(page.locator("html")).toHaveAttribute("lang", "da");
  const sw = page.locator("#language-switch");
  await expect(sw).toHaveText("EN");
  await expect(sw).toHaveAttribute("title", "Switch to English");
  await sw.click();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page.locator(".sl-header-about")).toHaveText("About");
  await expect(page.locator("#language-switch")).toHaveText("DA");
});

// The header holds the name, "Om"/"About", the language and the theme switch
// from 320 px up, in both languages. It is one line with the usual system
// fonts; with a wider font the tools wrap to their own line, right-aligned,
// so nothing runs off the page or overlaps (N7).
for (const lang of ["da", "en"]) {
  test(`the header fits at every width in ${lang}`, async ({ page }, info) => {
    test.skip(info.project.name !== "iphone-webkit", "width sweep runs once");
    await page.addInitScript((l) => localStorage.setItem("sudoku-ladder.settings.language", JSON.stringify(l)), lang);
    for (const width of [320, 360, 375, 390, 430, 480, 640, 641, 768]) {
      await page.setViewportSize({ width, height: 700 });
      await open(page);
      const header = await page.locator(".sl-header").boundingBox();
      const title = await page.locator(".sl-title").boundingBox();
      const tools = await page.locator(".sl-header-tools").boundingBox();
      for (const sel of [".sl-title", ".sl-header-about", "#language-switch", "#theme-switch"]) {
        const b = await page.locator(sel).boundingBox();
        expect(b.x, `${sel} at ${width}`).toBeGreaterThanOrEqual(header.x - 0.5);
        expect(b.x + b.width, `${sel} at ${width}`).toBeLessThanOrEqual(header.x + header.width + 0.5);
        if (sel !== ".sl-title") expect(b.height, `${sel} at ${width}`).toBeGreaterThanOrEqual(44);
      }
      const sameLine = tools.y < title.y + title.height;
      if (sameLine) expect(title.x + title.width, `title and tools at ${width}`).toBeLessThanOrEqual(tools.x + 0.5);
      else expect(tools.x + tools.width, `wrapped tools at ${width}`).toBeGreaterThan(header.x + header.width - 1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth), `page at ${width}`).toBeLessThanOrEqual(width);
    }
  });
}

test("the English about page has the profiles first and links to the Danish one", async ({ page }) => {
  await page.goto("about.html");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page).toHaveTitle(/Sudokus that feel good/);
  const headings = await page.locator(".sl-paper h2").allInnerTexts();
  expect(headings.slice(0, 3)).toEqual(["1. Six kinds of players", "2. Find your profile", "3. A ladder instead of a difficulty level"]);
  const text = await page.locator(".sl-paper").innerText();
  for (const word of ["Newcomer", "Relaxer", "Improver", "Speed solver", "Expert", "Aesthete", "The practice book"]) expect(text, word).toContain(word);
  await expect(page.locator(".sl-paper-byline a")).toHaveAttribute("href", /om\.html$/);
  await page.goto("about.html#profiles");
  await expect(page.locator("#profiles")).toBeInViewport();
  await page.goto("om.html");
  await expect(page.locator(".sl-paper-byline a")).toHaveAttribute("href", /about\.html$/);
});

for (const scheme of ["light", "dark"]) {
  test(`N8: no axe violations on the English about page in the ${scheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto("about.html");
    await expect(page.locator("html")).toHaveAttribute("data-theme", scheme);
    await page.locator(".sl-about-tech summary").click();
    await page.addScriptTag({ path: axePath });
    const result = await page.evaluate(() =>
      // eslint-disable-next-line no-undef
      axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } }),
    );
    const summary = result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
    expect(summary).toEqual([]);
  });
}
