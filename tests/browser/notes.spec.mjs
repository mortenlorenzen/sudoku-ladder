// Build step 5 (PRD 7): notes on the real board (F7-F10a) in WebKit.
// The rules themselves are tested on the board's state in
// tests/unit/notes.test.mjs; these tests check that the board shows them.
import { test, expect } from "@playwright/test";

const cell = (page, i) => page.locator(`.sl-cell[data-index="${i}"]`);
const digitBtn = (page, d) => page.locator(`.sl-digit[data-digit="${d}"]`);
const mode = (page, m) => page.locator(`.sl-mode[data-mode="${m}"]`);
const at = (r, c) => r * 9 + c;

test.beforeEach(async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("html")).toHaveAttribute("data-i18n-ready", "true");
  await expect(page.locator(".sl-cell")).toHaveCount(81);
});

async function note(page, i, d, m = "snyder") {
  await cell(page, i).click();
  await mode(page, m).click();
  await digitBtn(page, d).click();
}

test("F7: several Snyder notes in one cell next to candidates, from the start", async ({ page }) => {
  await note(page, at(0, 2), 2);
  await note(page, at(0, 2), 9);
  await note(page, at(0, 2), 1, "candidates");
  await expect(cell(page, at(0, 2))).toHaveAttribute("data-snyder", "29");
  await expect(cell(page, at(0, 2))).toHaveAttribute("data-candidates", "1");
  await expect(cell(page, at(0, 2)).locator(".sl-snyder .sl-note")).toHaveCount(2);
});

test("F8: the Snyder check is on by default and marks notes by colour, frame and name", async ({ page }) => {
  const toggle = page.locator(".sl-snyder-check");
  await expect(toggle).toBeChecked();
  await note(page, at(3, 1), 1); // one of 1's two places in block 4
  await note(page, at(3, 2), 1); // not a place of 1
  await note(page, at(2, 0), 1); // 1's only place in block 1
  await expect(cell(page, at(3, 1))).toHaveAttribute("data-snyder-bad", "");
  await expect(cell(page, at(3, 2))).toHaveAttribute("data-snyder-bad", "1");
  await expect(cell(page, at(2, 0))).toHaveAttribute("data-snyder-single", "1");
  await expect(cell(page, at(3, 2))).toHaveAttribute("aria-label", /Snyder-tjek: 1 bryder reglen/);
  await expect(cell(page, at(2, 0))).toHaveAttribute("aria-label", /Snyder-tjek: 1 har kun denne plads/);
  const bad = cell(page, at(3, 2)).locator(".sl-note-bad");
  await expect(bad).toHaveCount(1);
  const style = await bad.evaluate((e) => getComputedStyle(e).outlineStyle);
  expect(style).toBe("dashed");
  const single = await cell(page, at(2, 0)).locator(".sl-note-single").evaluate((e) => getComputedStyle(e).outlineStyle);
  expect(single).toBe("solid");
  // The check only marks: the note is still there. Switched off, nothing is marked.
  await expect(cell(page, at(3, 2))).toHaveAttribute("data-snyder", "1");
  await toggle.uncheck();
  await expect(page.locator(".sl-note-bad, .sl-note-single")).toHaveCount(0);
  await expect(cell(page, at(3, 2))).toHaveAttribute("data-snyder", "1");
  await toggle.check();
  await expect(page.locator(".sl-note-bad")).toHaveCount(1);
});

test("F9: a Pen digit in one cell of a Snyder pair frames the other cell until the next action", async ({ page }) => {
  await note(page, at(3, 1), 1);
  await note(page, at(5, 1), 1);
  await cell(page, at(3, 1)).click();
  await mode(page, "pen").click();
  await digitBtn(page, 1).click();
  await expect(cell(page, at(5, 1))).toHaveClass(/sl-push/);
  await expect(cell(page, at(5, 1))).toHaveAttribute("aria-label", /skubbet af Snyder-par/);
  const border = await cell(page, at(5, 1)).evaluate((e) => getComputedStyle(e, "::after").borderTopStyle);
  expect(border).toBe("dashed");
  // Selecting the pushed cell is not an action; writing in it is.
  await cell(page, at(5, 1)).click();
  await expect(cell(page, at(5, 1))).toHaveClass(/sl-push/);
  await digitBtn(page, 7).click();
  await expect(page.locator(".sl-push")).toHaveCount(0);
});

test("F10 and F10a: fill candidates in one tap, cleanup after a Pen digit, one undo step each", async ({ page }) => {
  await note(page, at(1, 1), 4); // a Snyder note in the block of r1c3
  await note(page, at(0, 3), 9, "candidates"); // replaced by the fill
  await page.locator('[data-action="fill"]').click();
  await expect(cell(page, at(0, 2))).toHaveAttribute("data-candidates", "124");
  await expect(cell(page, at(0, 3))).toHaveAttribute("data-candidates", "26");
  await expect(cell(page, at(1, 1))).toHaveAttribute("data-snyder", "4"); // kept
  const filled = await page.locator('.sl-cell:not([data-candidates=""])').count();
  expect(filled).toBe(51); // every empty cell of the demo puzzle

  // Place 4 in r1c3: 4 leaves the candidates of row, column and block and
  // the Snyder note in the block.
  await cell(page, at(0, 2)).click();
  await mode(page, "pen").click();
  await digitBtn(page, 4).click();
  await expect(cell(page, at(0, 5))).toHaveAttribute("data-candidates", "268"); // was 2468, same row
  await expect(cell(page, at(1, 1))).toHaveAttribute("data-snyder", "");
  const withFour = await page.evaluate(() =>
    [...document.querySelectorAll(".sl-cell")].filter((c) => {
      const i = Number(c.dataset.index);
      const peer = Math.floor(i / 9) === 0 || i % 9 === 2 || (Math.floor(i / 27) === 0 && i % 9 < 3);
      return peer && c.dataset.candidates.includes("4");
    }).length,
  );
  expect(withFour).toBe(0);

  // One undo brings back the digit and every note it cleaned.
  await page.locator('[data-action="undo"]').click();
  await expect(cell(page, at(0, 2)).locator(".sl-value")).toHaveText("");
  await expect(cell(page, at(1, 1))).toHaveAttribute("data-snyder", "4");
  // One more undo removes the whole fill.
  await page.locator('[data-action="undo"]').click();
  await expect(cell(page, at(0, 2))).toHaveAttribute("data-candidates", "");
  await expect(cell(page, at(0, 3))).toHaveAttribute("data-candidates", "9");
});
