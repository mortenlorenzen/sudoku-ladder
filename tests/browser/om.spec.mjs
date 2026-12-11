// The about page (om.qmd, specs/2026-12-08-om-siden): the paper for players
// in Danish, reached from "Om" in the header, the footer and the library.
// Profiles come first; "Om Sudoku" and "Om Sudoku Ladder" moved here from
// the front page. Readable in both themes (N8).
import { test, expect } from "@playwright/test";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";

// Quarto's script turns relative links into absolute ones after load, so the
// rendered files are checked for relative paths and the live links by suffix.
const axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const PROFILES = ["Nybegynder", "Afslapper", "Klatrer", "Lynløser", "Ekspert", "Æstet"];

test("'Om' in the header, the footer and the library lead to the about page", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator(".sl-header-about")).toHaveAttribute("href", /(^|\/sudoku-ladder\/)om\.html$/);
  await expect(page.locator(".sl-footer a")).toHaveAttribute("href", /(^|\/sudoku-ladder\/)om\.html$/);
  await expect(page.locator(".sl-footer a")).toHaveText("Om Sudoku Ladder og de seks profiler");
  await expect(page.locator(".sl-library-profile a")).toHaveAttribute("href", /om\.html#profiler$/);
  await page.locator(".sl-header-about").click();
  await expect(page).toHaveURL(/\/sudoku-ladder\/om\.html$/);
  await expect(page.locator("h1.sl-paper-title")).toHaveText("Sudokuer, der føles gode");
});

test("the about page is Danish, puts the profiles first and keeps the old about texts", async ({ page }) => {
  await page.goto("om.html");
  await expect(page.locator("html")).toHaveAttribute("lang", "da");
  await expect(page).toHaveTitle(/Sudokuer, der føles gode/);
  const headings = await page.locator(".sl-paper h2").allInnerTexts();
  expect(headings.slice(0, 3)).toEqual(["1. Seks slags spillere", "2. Find din profil", "3. En stige i stedet for en sværhedsgrad"]);
  expect(headings).toContain("7. Ny i Sudoku?");
  expect(headings).toContain("8. Om Sudoku Ladder");
  const text = await page.locator(".sl-paper").innerText();
  for (const word of ["Pen", "Snyder-noter", "Kandidater", "Biblioteket", "Øvebogen", ...PROFILES]) expect(text, word).toContain(word);
  // The one-line method from the front page opens the page.
  await expect(page.locator(".sl-paper-lead")).toContainText("så få noter som muligt");
  // Rules and the privacy promise moved here from the front page.
  expect(text).toContain("hver række, hver kolonne og hver 3 × 3-blok");
  expect(text).toContain("ingen cookies");
  // The tech stack is a section of its own, not folded (the page is long already).
  await expect(page.locator("details")).toHaveCount(0);
  await expect(page.locator("#teknikken")).toContainText("Teknikken bag");
  await expect(page.getByText("En statisk HTML-side bygget med Quarto")).toBeVisible();

  const back = page.locator(".sl-paper-back a").first();
  await expect(back).toHaveAttribute("href", /(^\.\/|\/sudoku-ladder\/)$/);
  await back.click();
  await expect(page.locator(".sl-cell")).toHaveCount(81);
});

test("the profile link opens the profiles section", async ({ page }) => {
  await page.goto("om.html#profiler");
  await expect(page.locator("#profiler")).toBeInViewport();
});

test("the rendered links are relative, and the English paper is gone", () => {
  const index = readFileSync("_site/index.html", "utf8");
  expect(index).toContain('href="om.html"');
  expect(index).not.toContain("paper.html");
  expect(readFileSync("_site/om.html", "utf8")).toContain('<a href="./">');
});

for (const scheme of ["light", "dark"]) {
  test(`N8: no axe violations on the about page in the ${scheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto("om.html");
    await expect(page.locator("html")).toHaveAttribute("data-theme", scheme);
    await page.addScriptTag({ path: axePath });
    const result = await page.evaluate(() =>
      // eslint-disable-next-line no-undef
      axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } }),
    );
    const summary = result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
    expect(summary).toEqual([]);
  });
}
