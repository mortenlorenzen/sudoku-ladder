// The paper for players (paper.qmd, specs/2026-12-07-paper): an English page
// linked from "Om Sudoku Ladder", naming the six player profiles that the
// profile book uses, readable in both themes (N8).
import { test, expect } from "@playwright/test";
import { createRequire } from "node:module";
import { readFileSync } from "node:fs";

// Quarto's script turns relative links into absolute ones after load, so the
// rendered files are checked for relative paths and the live links by suffix.
const axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js");
const PROFILES = ["Newcomer", "Relaxer", "Improver", "Speed solver", "Expert", "Aesthete"];

test("the front page links to the paper from the about section", async ({ page }) => {
  await page.goto("./");
  const link = page.locator("#about .sl-about-paper a");
  await expect(link).toHaveAttribute("href", /(^|\/sudoku-ladder\/)paper\.html$/);
  await expect(link).toContainText("paper på engelsk");
  await link.click();
  await expect(page).toHaveURL(/\/sudoku-ladder\/paper\.html$/);
  await expect(page.locator("h1.sl-paper-title")).toHaveText("Sudokus that feel good");
});

test("the paper is in English, names the three phases and six profiles, and links back", async ({ page }) => {
  await page.goto("paper.html");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await expect(page).toHaveTitle(/Sudokus that feel good/);
  const text = await page.locator(".sl-paper").innerText();
  for (const word of ["Pen", "Snyder notes", "Candidates", "Find your profile", ...PROFILES]) {
    expect(text, word).toContain(word);
  }
  const back = page.locator(".sl-paper-back a").first();
  await expect(back).toHaveAttribute("href", /(^\.\/|\/sudoku-ladder\/)$/);
  await back.click();
  await expect(page.locator(".sl-cell")).toHaveCount(81);
});

test("the rendered links are relative", () => {
  expect(readFileSync("_site/index.html", "utf8")).toContain('href="paper.html"');
  expect(readFileSync("_site/paper.html", "utf8")).toContain('<a href="./">');
});

for (const scheme of ["light", "dark"]) {
  test(`N8: no axe violations on the paper in the ${scheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto("paper.html");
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
