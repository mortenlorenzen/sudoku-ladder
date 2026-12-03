// N7: works portrait and landscape from 320 CSS px; F14: every button under
// the board is at least 44x44 CSS px; the picker's filter chips at least 30.
import { test, expect } from "@playwright/test";

const viewports = [
  { name: "320 portrait", width: 320, height: 568 },
  { name: "320 landscape", width: 568, height: 320 },
  { name: "iPhone landscape", width: 844, height: 390 },
];

async function checkLayout(page) {
  await page.goto("./");
  await expect(page.locator(".sl-cell")).toHaveCount(81);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, "no horizontal scrolling").toBeLessThanOrEqual(0);
  const sizes = await page.locator("#board .sl-btn").evaluateAll((els) =>
    els.map((e) => ({ label: e.getAttribute("aria-label") ?? e.textContent, ...e.getBoundingClientRect().toJSON() })),
  );
  expect(sizes.length).toBe(17); // 3 modes + 9 digits + erase, undo, redo, fill candidates, hint
  for (const s of sizes) {
    expect(s.width, `${s.label} width`).toBeGreaterThanOrEqual(44);
    expect(s.height, `${s.label} height`).toBeGreaterThanOrEqual(44);
  }
  // The first list items of the picker (F5) are touch targets too. The filter
  // chips are smaller on purpose (owner's wish), but above WCAG 2.5.8's 24 px.
  const rows = await page.locator(".sl-puzzle-list li:nth-child(-n+3) .sl-puzzle").evaluateAll((els) =>
    els.map((e) => ({ label: e.dataset.id, ...e.getBoundingClientRect().toJSON() })),
  );
  expect(rows.length).toBe(3);
  for (const s of rows) {
    expect(s.width, `${s.label} width`).toBeGreaterThanOrEqual(44);
    expect(s.height, `${s.label} height`).toBeGreaterThanOrEqual(44);
  }
  const chips = await page.locator(".sl-chip").evaluateAll((els) =>
    els.map((e) => ({ label: e.textContent, ...e.getBoundingClientRect().toJSON() })),
  );
  expect(chips.length).toBeGreaterThan(3);
  for (const s of chips) {
    expect(s.width, `${s.label} width`).toBeGreaterThanOrEqual(30);
    expect(s.height, `${s.label} height`).toBeGreaterThanOrEqual(30);
  }
  const grid = await page.locator(".sl-grid").boundingBox();
  expect(grid.x).toBeGreaterThanOrEqual(0);
  expect(grid.x + grid.width).toBeLessThanOrEqual(page.viewportSize().width);
  expect(Math.abs(grid.width - grid.height)).toBeLessThan(2);
}

test("N7/F14: layout on this project's device", async ({ page }) => {
  await checkLayout(page);
});

for (const vp of viewports) {
  test(`N7/F14: layout at ${vp.name}`, async ({ page }, info) => {
    test.skip(info.project.name !== "iphone-webkit", "viewport sweep runs once");
    await page.setViewportSize({ width: vp.width, height: vp.height });
    await checkLayout(page);
  });
}

test("F14: digits 1-9 form a 3x3 keypad with Slet, Fortryd, Gentag and Hint in a fourth column", async ({ page }) => {
  await page.goto("./");
  await expect(page.locator(".sl-cell")).toHaveCount(81);
  const box = async (sel) => page.locator(sel).boundingBox();
  const d = [];
  for (let n = 1; n <= 9; n++) d[n] = await box(`.sl-digit[data-digit="${n}"]`);
  const near = (a, b) => Math.abs(a - b) < 1;
  for (const row of [[1, 2, 3], [4, 5, 6], [7, 8, 9]]) {
    for (const n of row) expect(near(d[n].y, d[row[0]].y), `${n} on the row of ${row[0]}`).toBe(true);
  }
  for (const col of [[1, 4, 7], [2, 5, 8], [3, 6, 9]]) {
    for (const n of col) expect(near(d[n].x, d[col[0]].x), `${n} in the column of ${col[0]}`).toBe(true);
  }
  expect(d[4].y).toBeGreaterThan(d[1].y);
  expect(d[7].y).toBeGreaterThan(d[4].y);
  for (const [name, row] of [["erase", 1], ["undo", 4], ["redo", 7]]) {
    const b = await box(`[data-action="${name}"]`);
    expect(near(b.y, d[row].y), `${name} on the row of ${row}`).toBe(true);
    expect(b.x).toBeGreaterThan(d[3].x);
  }
  // Udfyld kandidater (F10) is a small button under 9 (owner's wish: it is an
  // aid, not the default), and Hint (F17) sits under Gentag in the fourth column.
  const fill = await box('[data-action="fill"]');
  const erase = await box('[data-action="erase"]');
  const hint = await box('[data-action="hint"]');
  expect(fill.y).toBeGreaterThan(d[7].y);
  expect(near(fill.x, d[9].x)).toBe(true);
  expect(near(fill.width, d[9].width)).toBe(true);
  expect(near(hint.y, fill.y)).toBe(true);
  expect(near(hint.x, erase.x)).toBe(true);
  expect(near(hint.x + hint.width, erase.x + erase.width)).toBe(true);
});

test("N7/F14: the review after solving fits at 320 px, with buttons of at least 44x44", async ({ page }, info) => {
  test.skip(info.project.name !== "iphone-webkit", "runs once");
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("./");
  await expect(page.locator(".sl-cell")).toHaveCount(81);
  const p = await page.evaluate(async () => (await (await fetch("data/puzzles.json")).json())[0]);
  await page.evaluate((q) => {
    for (let i = 0; i < 81; i++) {
      if (q.givens[i] !== "0") continue;
      document.querySelector(`.sl-cell[data-index="${i}"]`).click();
      document.querySelector(`.sl-digit[data-digit="${q.solution[i]}"]`).click();
    }
  }, p);
  await page.locator(".sl-review-open").click();
  const sizes = await page.locator("#review .sl-btn:visible").evaluateAll((els) =>
    els.map((e) => ({ label: e.getAttribute("aria-label") ?? e.textContent, ...e.getBoundingClientRect().toJSON() })),
  );
  expect(sizes.length).toBe(5); // first, previous, next, last, close
  for (const s of sizes) {
    expect(s.width, `${s.label} width`).toBeGreaterThanOrEqual(44);
    expect(s.height, `${s.label} height`).toBeGreaterThanOrEqual(44);
  }
  // The step list's rows are as easy to hit as buttons (F14).
  const row = await page.locator(".sl-review-step").first().boundingBox();
  expect(row.height).toBeGreaterThanOrEqual(44);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow, "no horizontal scrolling").toBeLessThanOrEqual(0);
});

test("F5: the puzzle book's filters take less than half of an iPhone 12 screen", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto("./");
  await expect(page.locator(".sl-chip").first()).toBeVisible();
  const top = await page.locator(".sl-filter-phase").boundingBox();
  const tags = await page.locator(".sl-filter-tags").boundingBox();
  expect(tags.y + tags.height - top.y).toBeLessThan(664 / 2);
  // Phase and status share a line.
  expect(Math.abs((await page.locator(".sl-filter-status").boundingBox()).y - top.y)).toBeLessThan(2);
});
