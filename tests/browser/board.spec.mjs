// Build step 2 (PRD 7): the first puzzle can be played to the end with the
// keyboard and with touch, plus F11-F15 and N6 in a real browser (WebKit).
import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

// The board opens on the first puzzle of the bank: the example from PRD 6.3.
const DEMO_PUZZLE = JSON.parse(readFileSync("data/puzzles.json", "utf8"))[0];

const empties = [...DEMO_PUZZLE.givens].flatMap((c, i) => (c === "0" ? [i] : []));
const cell = (page, i) => page.locator(`.sl-cell[data-index="${i}"]`);
const digitBtn = (page, d) => page.locator(`.sl-digit[data-digit="${d}"]`);

test.beforeEach(async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("html")).toHaveAttribute("data-i18n-ready", "true");
  await expect(page.locator(".sl-cell")).toHaveCount(81);
});

test("the fixed puzzle can be played to the end with the keyboard", async ({ page }, info) => {
  test.skip(info.project.name !== "desktop-webkit", "keyboard play runs on the desktop project");
  const root = page.locator("#board");
  await page.locator(".sl-cell").first().focus(); // nothing selected yet
  await page.keyboard.press("ArrowRight"); // the first arrow selects r1c1
  await page.keyboard.press("ArrowRight"); // r1c2
  await page.keyboard.press("ArrowRight"); // r1c3, empty

  // Notes with Shift/Alt, mode cycling with Space, undo/redo with Ctrl+Z.
  await page.keyboard.press("Shift+Digit2");
  await page.keyboard.press("Alt+Digit9");
  await expect(cell(page, 2)).toHaveAttribute("data-snyder", "2");
  await expect(cell(page, 2)).toHaveAttribute("data-candidates", "9");
  await page.keyboard.press("Space");
  await expect(root).toHaveAttribute("data-mode", "snyder");
  await page.keyboard.press("Digit2"); // toggles the Snyder 2 off again
  await expect(cell(page, 2)).toHaveAttribute("data-snyder", "");
  await page.keyboard.press("Space");
  await page.keyboard.press("Space");
  await expect(root).toHaveAttribute("data-mode", "pen");
  await page.keyboard.press("Digit7");
  await expect(cell(page, 2).locator(".sl-value")).toHaveText("7");
  await page.keyboard.press("Backspace");
  await expect(cell(page, 2).locator(".sl-value")).toHaveText("");
  await page.keyboard.press("Control+KeyZ");
  await expect(cell(page, 2).locator(".sl-value")).toHaveText("7");
  await page.keyboard.press("Shift+Control+KeyZ");
  await expect(cell(page, 2).locator(".sl-value")).toHaveText("");
  await page.keyboard.press("Delete"); // clears the remaining candidate note
  await expect(cell(page, 2)).toHaveAttribute("data-candidates", "");

  // Walk the board in a snake with the arrow keys and fill every empty cell.
  await page.keyboard.press("ArrowLeft");
  await page.keyboard.press("ArrowLeft"); // back to r1c1
  for (let r = 0; r < 9; r++) {
    const cols = r % 2 === 0 ? [0, 1, 2, 3, 4, 5, 6, 7, 8] : [8, 7, 6, 5, 4, 3, 2, 1, 0];
    for (const [k, c] of cols.entries()) {
      const i = r * 9 + c;
      if (DEMO_PUZZLE.givens[i] === "0") await page.keyboard.press(`Digit${DEMO_PUZZLE.solution[i]}`);
      if (k < 8) await page.keyboard.press(r % 2 === 0 ? "ArrowRight" : "ArrowLeft");
    }
    if (r < 8) await page.keyboard.press("ArrowDown");
  }
  await expect(root).toHaveAttribute("data-solved", "true");
  await expect(page.locator(".sl-status")).toHaveText("Løst! Godt gået.");
  await expect(page.locator(".sl-digit.sl-done")).toHaveCount(9);
});

test("the fixed puzzle can be played to the end with touch", async ({ page }, info) => {
  test.skip(!info.project.use.hasTouch, "touch play runs on the iPhone project");
  const root = page.locator("#board");
  // Notes and controls by touch first.
  await cell(page, 2).tap();
  await page.locator('.sl-mode[data-mode="snyder"]').tap();
  await expect(root).toHaveAttribute("data-mode", "snyder");
  await expect(page.locator('.sl-mode[data-mode="snyder"]')).toHaveAttribute("aria-pressed", "true");
  await digitBtn(page, 4).tap();
  await expect(cell(page, 2)).toHaveAttribute("data-snyder", "4");
  await page.locator('.sl-mode[data-mode="candidates"]').tap();
  await digitBtn(page, 1).tap();
  await expect(cell(page, 2)).toHaveAttribute("data-candidates", "1");
  await page.locator('[data-action="undo"]').tap();
  await expect(cell(page, 2)).toHaveAttribute("data-candidates", "");
  await page.locator('[data-action="redo"]').tap();
  await expect(cell(page, 2)).toHaveAttribute("data-candidates", "1");
  await page.locator('[data-action="erase"]').tap();
  await expect(cell(page, 2)).toHaveAttribute("data-candidates", "");
  await expect(cell(page, 2)).toHaveAttribute("data-snyder", "");
  await page.locator('.sl-mode[data-mode="pen"]').tap();

  for (const i of empties) {
    await cell(page, i).tap();
    await digitBtn(page, DEMO_PUZZLE.solution[i]).tap();
  }
  await expect(root).toHaveAttribute("data-solved", "true");
  await expect(page.locator(".sl-status")).toHaveText("Løst! Godt gået.");
});

test("N6: a tap updates state and DOM synchronously in the same handler", async ({ page }) => {
  const result = await page.evaluate(() => {
    const c = document.querySelector('.sl-cell[data-index="2"]');
    const four = document.querySelector('.sl-digit[data-digit="4"]');
    const before = four.querySelector(".sl-count").dataset.n;
    c.click();
    const selected = c.classList.contains("sl-selected");
    four.click();
    // No await between the clicks and these reads: the DOM must already be updated.
    return { selected, value: c.querySelector(".sl-value").textContent, before, after: four.querySelector(".sl-count").dataset.n };
  });
  expect(result.selected).toBe(true);
  expect(result.value).toBe("4");
  expect(Number(result.after)).toBe(Number(result.before) - 1);
});

test("F11: selecting a cell highlights its row, column, block and its digit", async ({ page }) => {
  await cell(page, 0).click(); // given 5 at r1c1
  await expect(page.locator(".sl-cell.sl-peer")).toHaveCount(20);
  const fives = [...DEMO_PUZZLE.givens].filter((c) => c === "5").length;
  await expect(page.locator(".sl-cell.sl-same")).toHaveCount(fives);
  // A digit chosen on the buttons highlights that digit and its notes everywhere.
  await cell(page, 2).click();
  await page.locator('.sl-mode[data-mode="candidates"]').click();
  await digitBtn(page, 8).click();
  const eights = [...DEMO_PUZZLE.givens].filter((c) => c === "8").length;
  await expect(page.locator(".sl-cell.sl-same")).toHaveCount(eights);
  await expect(cell(page, 2).locator(".sl-note-hl")).toHaveAttribute("data-n", "8");
});

test("F12: the number buttons count down and show a finished digit", async ({ page }) => {
  const fives = [...DEMO_PUZZLE.givens].filter((c) => c === "5").length;
  await expect(digitBtn(page, 5).locator(".sl-count")).toHaveAttribute("data-n", String(9 - fives));
  for (const i of empties.filter((i) => DEMO_PUZZLE.solution[i] === "5")) {
    await cell(page, i).click();
    await digitBtn(page, 5).click();
  }
  await expect(digitBtn(page, 5)).toHaveClass(/sl-done/);
  await expect(digitBtn(page, 5).locator(".sl-count")).toHaveAttribute("data-n", "✓");
  await expect(digitBtn(page, 5)).toHaveAttribute("aria-label", "5, færdig");
});

test("F12: the drawn count goes down when a digit is written, by tap and by key", async ({ page }) => {
  const drawn = (d) =>
    digitBtn(page, d).locator(".sl-count").evaluate((e) => getComputedStyle(e, "::before").content.replaceAll('"', ""));
  const before = Number(await drawn(4));
  await cell(page, 2).click();
  await digitBtn(page, 4).click();
  expect(Number(await drawn(4))).toBe(before - 1);
  await cell(page, 3).click();
  await page.keyboard.press("Digit4");
  expect(Number(await drawn(4))).toBe(before - 2);
  await page.keyboard.press("Control+KeyZ");
  expect(Number(await drawn(4))).toBe(before - 1);
});

test("F15: errors are off by default and, when on, marked by colour and underline", async ({ page }) => {
  const toggle = page.locator(".sl-show-errors");
  await expect(toggle).not.toBeChecked();
  await cell(page, 2).click();
  await digitBtn(page, 1).click(); // wrong: should be 4
  await expect(cell(page, 2)).not.toHaveClass(/sl-error/);
  await toggle.check();
  await expect(cell(page, 2)).toHaveClass(/sl-error/);
  await expect(cell(page, 2)).toHaveAttribute("aria-label", /fejl/);
  const deco = await cell(page, 2).locator(".sl-value").evaluate((e) => getComputedStyle(e).textDecorationLine);
  expect(deco).toContain("underline");
  // Givens cannot be changed.
  await cell(page, 0).click();
  await digitBtn(page, 9).click();
  await expect(cell(page, 0).locator(".sl-value")).toHaveText("5");
});

test("Start again clears the board, and Undo brings it back", async ({ page }) => {
  const restart = page.locator("#restart .sl-restart");
  // Nothing written yet: the button keeps its place but is not shown.
  await expect(restart).toBeDisabled();
  await expect(restart).toBeHidden();
  const [a, b] = empties;
  await cell(page, a).click();
  await digitBtn(page, DEMO_PUZZLE.solution[a]).click();
  await cell(page, b).click();
  await page.locator('.sl-mode[data-mode="snyder"]').click();
  await digitBtn(page, 2).click();
  await expect(restart).toBeVisible();
  await expect(restart).toHaveText("↺ Start forfra");
  const box = await restart.boundingBox();
  expect(box.height).toBeGreaterThanOrEqual(44);
  // The puzzle line and the button share one line above the board.
  const info = await page.locator("#puzzle-info").boundingBox();
  expect(Math.abs(info.y + info.height / 2 - (box.y + box.height / 2))).toBeLessThan(12);

  await restart.click();
  await expect(cell(page, a).locator(".sl-value")).toHaveText("");
  await expect(cell(page, b)).toHaveAttribute("data-snyder", "");
  await expect(page.locator(".sl-status")).toContainText("Fortryd");
  await expect(restart).toBeDisabled();

  await page.locator('[data-action="undo"]').click();
  await expect(cell(page, a).locator(".sl-value")).toHaveText(DEMO_PUZZLE.solution[a]);
  await expect(cell(page, b)).toHaveAttribute("data-snyder", "2");
  await expect(page.locator(".sl-status")).toHaveText("");

  // Saved like any other move: a reload shows the cleared board.
  await restart.click();
  await page.reload();
  await expect(page.locator(".sl-cell")).toHaveCount(81);
  await expect(cell(page, a).locator(".sl-value")).toHaveText("");
});
