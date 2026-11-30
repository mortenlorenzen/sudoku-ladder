// N7: works portrait and landscape from 320 CSS px; F14: every button under
// the board is at least 44x44 CSS px.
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
  const sizes = await page.locator(".sl-btn").evaluateAll((els) =>
    els.map((e) => ({ label: e.getAttribute("aria-label") ?? e.textContent, ...e.getBoundingClientRect().toJSON() })),
  );
  expect(sizes.length).toBe(16); // 3 modes + 9 digits + erase, undo, redo, fill candidates
  for (const s of sizes) {
    expect(s.width, `${s.label} width`).toBeGreaterThanOrEqual(44);
    expect(s.height, `${s.label} height`).toBeGreaterThanOrEqual(44);
  }
  // The picker's chips and the first list items (F5) are touch targets too.
  const picker = await page.locator(".sl-chip, .sl-puzzle-list li:nth-child(-n+3) .sl-puzzle").evaluateAll((els) =>
    els.map((e) => ({ label: e.dataset.id ?? e.textContent, ...e.getBoundingClientRect().toJSON() })),
  );
  expect(picker.length).toBeGreaterThan(3);
  for (const s of picker) {
    expect(s.width, `${s.label} width`).toBeGreaterThanOrEqual(44);
    expect(s.height, `${s.label} height`).toBeGreaterThanOrEqual(44);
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

test("F14: digits 1-9 form a 3x3 keypad with Slet, Fortryd, Gentag in a fourth column", async ({ page }) => {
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
  // Udfyld kandidater (F10) spans the row under the keypad.
  const fill = await box('[data-action="fill"]');
  const erase = await box('[data-action="erase"]');
  expect(fill.y).toBeGreaterThan(d[7].y);
  expect(near(fill.x, d[1].x)).toBe(true);
  expect(near(fill.x + fill.width, erase.x + erase.width)).toBe(true);
});
