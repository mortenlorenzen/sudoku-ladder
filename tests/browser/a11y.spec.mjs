// N8: light and dark theme from prefers-color-scheme, contrast >= 4.5:1
// checked with axe-core, and meaning never carried by colour alone.
// axe-core is a dev dependency injected by the test; it is not part of the site.
import { test, expect } from "@playwright/test";
import { createRequire } from "node:module";

const axePath = createRequire(import.meta.url).resolve("axe-core/axe.min.js");

// Put the board in a state that shows every kind of marking.
async function decorate(page) {
  await page.locator('.sl-cell[data-index="5"]').click();
  await page.locator('.sl-digit[data-digit="8"]').click(); // correct Pen digit
  await page.locator('.sl-cell[data-index="2"]').click();
  await page.locator('.sl-digit[data-digit="1"]').click(); // wrong Pen digit
  await page.locator(".sl-show-errors").check();
  await page.locator('.sl-cell[data-index="3"]').click();
  await page.locator('.sl-mode[data-mode="snyder"]').click();
  await page.locator('.sl-digit[data-digit="2"]').click();
  await page.locator('.sl-mode[data-mode="candidates"]').click();
  await page.locator('.sl-digit[data-digit="6"]').click();
  await page.locator('.sl-digit[data-digit="2"]').click();
  // Fill (F10), Snyder check (F8: singles in r1c4 and r7c1, a bad note in r6c3)
  // and a Snyder push (F9).
  await page.locator('[data-action="fill"]').click();
  await page.locator('.sl-mode[data-mode="snyder"]').click();
  for (const [i, d] of [[54, 9], [47, 5], [28, 1], [46, 1]]) {
    await page.locator(`.sl-cell[data-index="${i}"]`).click();
    await page.locator(`.sl-digit[data-digit="${d}"]`).click();
  }
  await page.locator('.sl-mode[data-mode="pen"]').click();
  await page.locator('.sl-cell[data-index="28"]').click();
  await page.locator('.sl-digit[data-digit="1"]').click(); // pushes to r6c2
  await expect(page.locator(".sl-note-bad")).not.toHaveCount(0);
  await expect(page.locator(".sl-note-single")).not.toHaveCount(0);
  await expect(page.locator(".sl-push")).toHaveCount(1);
  await page.locator('.sl-cell[data-index="1"]').click(); // given 3: peers + same digit
  // A hint on level 4 (F17): text, area, cell and move marks.
  for (let k = 0; k < 4; k++) await page.locator('[data-action="hint"]').click();
  await expect(page.locator(".sl-hint-line")).toHaveCount(4);
  await expect(page.locator(".sl-hint-area")).not.toHaveCount(0);
}

// Solve the first puzzle and open the review on a step (F19).
async function openReview(page) {
  const p = await page.evaluate(async () => (await (await fetch("data/puzzles.json")).json())[0]);
  await page.evaluate((q) => {
    for (let i = 0; i < 81; i++) {
      if (q.givens[i] !== "0") continue;
      document.querySelector(`.sl-cell[data-index="${i}"]`).click();
      document.querySelector(`.sl-digit[data-digit="${q.solution[i]}"]`).click();
    }
  }, p);
  await page.locator(".sl-review-open").click();
  for (let k = 0; k < 3; k++) await page.locator(".sl-review-next").click();
  await expect(page.locator(".sl-review-move")).toHaveCount(1);
}

for (const scheme of ["light", "dark"]) {
  test(`N8: no axe violations (WCAG 2 A/AA, incl. contrast) in the ${scheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto("./");
    await expect(page.locator(".sl-cell")).toHaveCount(81);
    await decorate(page);
    await page.addScriptTag({ path: axePath });
    const result = await page.evaluate(() =>
      // eslint-disable-next-line no-undef
      axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } }),
    );
    const summary = result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`);
    expect(summary).toEqual([]);
    const contrast = [...result.passes, ...result.incomplete].find((r) => r.id === "color-contrast");
    expect(contrast, "the contrast rule ran").toBeTruthy();
  });

  test(`N8: no axe violations in the review after solving, ${scheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto("./");
    await expect(page.locator(".sl-cell")).toHaveCount(81);
    await openReview(page);
    await page.addScriptTag({ path: axePath });
    const result = await page.evaluate(() =>
      // eslint-disable-next-line no-undef
      axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } }),
    );
    expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
    const low = await page.evaluate(boardContrast);
    expect(low.low).toEqual([]);
  });
}

// Build step 7: the update banner, the reminder and the import confirmation.
for (const scheme of ["light", "dark"]) {
  test(`N8: no axe violations with the banners and the import confirmation shown, ${scheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto("./");
    await expect(page.locator(".sl-cell")).toHaveCount(81);
    await openReview(page); // a solve without an export shows the reminder (F21)
    await expect(page.locator("#reminder")).toBeVisible();
    await page.evaluate(() => (document.getElementById("update").hidden = false));
    await expect(page.locator("#update .sl-update-btn")).toBeVisible();
    const file = JSON.stringify({ schema_version: 1, app: "sudoku-ladder", exported_at: new Date().toISOString(), current: null, settings: {}, games: {}, results: {} });
    await page.locator(".sl-import-file").setInputFiles({ name: "x.json", mimeType: "application/json", buffer: Buffer.from(file) });
    await expect(page.locator(".sl-import-confirm")).toBeVisible();
    await page.addScriptTag({ path: axePath });
    const result = await page.evaluate(() =>
      // eslint-disable-next-line no-undef
      axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } }),
    );
    expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });
}

// axe skips text it cannot resolve (the board digits sit in aria-hidden spans,
// note digits are generated content), so contrast on the board is also
// measured directly: every text colour against the cell or button behind it.
function boardContrast() {
  const rgb = (c) => (c.match(/[\d.]+/g) || []).map(Number);
  const lum = ([r, g, b]) => {
    const f = (v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
    return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
  };
  const ratio = (a, b) => {
    const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
    return (x + 0.05) / (y + 0.05);
  };
  const background = (el) => {
    for (let e = el; e; e = e.parentElement) {
      const c = rgb(getComputedStyle(e).backgroundColor);
      if (c.length === 3 || (c.length === 4 && c[3] > 0)) return c.slice(0, 3);
    }
    return [255, 255, 255];
  };
  const low = [];
  const targets = document.querySelectorAll(
    ".sl-cell .sl-value, .sl-note, .sl-cand[data-n], .sl-count, .sl-digit-num, .sl-btn, .sl-status, .sl-settings span, .sl-hint-line, .sl-review-cell, .sl-review-cands, .sl-review-line, .sl-review-counter",
  );
  for (const el of targets) {
    if (!el.textContent && !el.dataset.n) continue;
    const r = ratio(rgb(getComputedStyle(el).color).slice(0, 3), background(el));
    if (r < 4.5) low.push(`${el.className} in ${el.closest("[data-index],[data-digit],[data-mode],[data-action]")?.outerHTML.slice(0, 60)}: ${r.toFixed(2)}`);
  }
  return { checked: targets.length, low };
}

for (const scheme of ["light", "dark"]) {
  test(`N8: board text has contrast >= 4.5:1 in every state, ${scheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto("./");
    await expect(page.locator(".sl-cell")).toHaveCount(81);
    await decorate(page);
    const first = await page.evaluate(boardContrast);
    expect(first.low).toEqual([]);
    // Notes inside the selected cell, and a selected wrong digit.
    await page.locator('.sl-cell[data-index="3"]').click();
    const second = await page.evaluate(boardContrast);
    expect(second.low).toEqual([]);
    await page.locator('.sl-cell[data-index="2"]').click();
    const third = await page.evaluate(boardContrast);
    expect(third.low).toEqual([]);
    expect(first.checked).toBeGreaterThan(81);
  });
}

test("N8: the theme follows the system setting", async ({ page }) => {
  const bg = async (scheme) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto("./");
    await expect(page.locator(".sl-cell")).toHaveCount(81);
    return page.evaluate(() => getComputedStyle(document.body).backgroundColor);
  };
  const light = await bg("light");
  const dark = await bg("dark");
  expect(light).toBe("rgb(255, 255, 255)");
  expect(dark).not.toBe(light);
});

test("N8: givens and Pen digits differ by weight, not only colour", async ({ page }) => {
  await page.goto("./");
  await page.locator('.sl-cell[data-index="2"]').click();
  await page.locator('.sl-digit[data-digit="4"]').click();
  const weight = (i) =>
    page.locator(`.sl-cell[data-index="${i}"] .sl-value`).evaluate((e) => Number(getComputedStyle(e).fontWeight));
  expect(await weight(0)).toBeGreaterThanOrEqual(700);
  expect(await weight(2)).toBeLessThanOrEqual(400);
});

// The technique pictures in the filter help: tabs, buttons and figures.
for (const scheme of ["light", "dark"]) {
  test(`N8: no axe violations in the technique pictures, ${scheme} theme`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: scheme });
    await page.goto("./");
    await expect(page.locator(".sl-cell")).toHaveCount(81);
    await page.locator(".sl-filters-tags summary").click();
    await page.locator('.sl-tech-tab[data-phase="3"]').click();
    await page.locator('.sl-tech-pick[data-tag="naked-pair"]').click();
    await expect(page.locator(".sl-tech-fig svg")).toHaveCount(2);
    await page.addScriptTag({ path: axePath });
    const result = await page.evaluate(() =>
      // eslint-disable-next-line no-undef
      axe.run(document, { runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] } }),
    );
    expect(result.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });
}
