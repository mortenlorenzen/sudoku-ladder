// Build step 6 (PRD 7): hints in four levels (F16–F18) and the review after
// solving (F19) on the real board in WebKit. The hint engine itself is tested
// in tests/unit/ladder.test.mjs; these tests check that the board shows it.
import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";
import { findHint, hintLines } from "../../js/hints.js";
import { rate, parseGrid } from "../../js/sudoku.js";
import { translate } from "../../js/i18n.js";

const da = JSON.parse(readFileSync("i18n/da.json", "utf8"));
const t = (key, params) => translate(da, key, params);
const bank = JSON.parse(readFileSync("data/puzzles.json", "utf8"));
const DEMO = bank[0];
const cell = (page, i) => page.locator(`.sl-cell[data-index="${i}"]`);
const digitBtn = (page, d) => page.locator(`.sl-digit[data-digit="${d}"]`);
const hintBtn = (page) => page.locator('[data-action="hint"]');
const lines = (page) => page.locator(".sl-hint-line");

test.beforeEach(async ({ page }) => {
  await page.goto("./");
  await expect(page.locator("html")).toHaveAttribute("data-i18n-ready", "true");
  await expect(page.locator(".sl-cell")).toHaveCount(81);
});

const expected = (() => {
  const hint = findHint({ grid: parseGrid(DEMO.givens), solution: parseGrid(DEMO.solution) });
  return { hint, text: hintLines(t, hint, 4) };
})();

test("F17: each tap on Hint shows the next of four levels for the same move", async ({ page }) => {
  const root = page.locator("#board");
  await expect(lines(page)).toHaveCount(0);
  await hintBtn(page).click();
  await expect(root).toHaveAttribute("data-hint-level", "1");
  await expect(lines(page)).toHaveText(expected.text.slice(0, 1));
  await expect(page.locator(".sl-hint-area, .sl-hint-cell, .sl-hint-target")).toHaveCount(0);

  await hintBtn(page).click(); // level 2: the area (a block: 9 cells)
  await expect(lines(page)).toHaveText(expected.text.slice(0, 2));
  await expect(page.locator(".sl-hint-area")).toHaveCount(9);
  await expect(page.locator(".sl-hint-cell")).toHaveCount(0);

  await hintBtn(page).click(); // level 3: the cell
  await expect(lines(page)).toHaveText(expected.text.slice(0, 3));
  const target = cell(page, expected.hint.move.cell);
  await expect(target).toHaveClass(/sl-hint-cell/);
  await expect(target).toHaveAttribute("aria-label", /hint-felt/);

  await hintBtn(page).click(); // level 4: the placement, made by the user
  await expect(lines(page)).toHaveText(expected.text);
  await expect(target).toHaveClass(/sl-hint-target/);
  await expect(target).toHaveAttribute("aria-label", /hintets træk/);
  await expect(target.locator(".sl-value")).toHaveText("");

  await hintBtn(page).click(); // stays on level 4
  await expect(root).toHaveAttribute("data-hint-level", "4");
  await expect(lines(page)).toHaveCount(4);

  // Selecting a cell is not a change of the board; the hint stays.
  await cell(page, 0).click();
  await expect(lines(page)).toHaveCount(4);
  // The user makes the move: the board changes, and the hint is reset.
  await target.click();
  await digitBtn(page, expected.hint.move.digit).click();
  await expect(lines(page)).toHaveCount(0);
  await expect(root).toHaveAttribute("data-hint-level", "0");
  await expect(page.locator(".sl-hint-area, .sl-hint-cell, .sl-hint-target")).toHaveCount(0);
  // The next hint starts at level 1 again, for the next move.
  await hintBtn(page).click();
  await expect(lines(page)).toHaveCount(1);
});

test("N8: hint marks are frames of different shapes, not colour alone", async ({ page }) => {
  for (let k = 0; k < 4; k++) await hintBtn(page).click();
  const style = (sel) => page.locator(sel).first().evaluate((e) => getComputedStyle(e, "::before").borderTopStyle);
  expect(await style(".sl-hint-area:not(.sl-hint-cell)")).toBe("dotted");
  expect(await style(".sl-hint-target")).toBe("solid");
  await cell(page, 0).click();
  await digitBtn(page, 9).click(); // a given: no change, the hint stays
  await expect(lines(page)).toHaveCount(4);
});

test("F18: a wrong Pen digit is pointed out first, even with Vis fejl off", async ({ page }) => {
  await expect(page.locator(".sl-show-errors")).not.toBeChecked();
  await cell(page, 2).click();
  await digitBtn(page, 1).click(); // wrong: r1c3 is 4
  await hintBtn(page).click();
  await expect(lines(page)).toHaveText(["Et tal på brættet er forkert."]);
  await hintBtn(page).click();
  await hintBtn(page).click();
  await hintBtn(page).click();
  await expect(lines(page)).toHaveText(["Et tal på brættet er forkert.", "Se på blok 1.", "Se på r1k3.", "Slet 1 i r1k3."]);
  await expect(cell(page, 2)).toHaveClass(/sl-hint-target/);
});

test("F16: on a phase 3 puzzle the hint skips eliminations the user made in the candidates", async ({ page }) => {
  const fixture = JSON.parse(readFileSync("tests/fixtures/ladder.json", "utf8")).find((f) => f.hint_move.technique === "x-wing");
  const puzzle = bank.find((p) => p.givens === fixture.givens);
  await page.locator(".sl-chip[data-phase='3']").click();
  await page.locator(`.sl-puzzle[data-id="${puzzle.id}"]`).click();
  await expect(page.locator("#puzzle-info")).toHaveAttribute("data-id", puzzle.id);
  // Put the fixture's board on the real board: Pen digits, then candidates.
  await page.evaluate((f) => {
    const click = (sel) => document.querySelector(sel).click();
    for (let i = 0; i < 81; i++) {
      if (f.givens[i] !== "0" || f.board[i] === "0") continue;
      click(`.sl-cell[data-index="${i}"]`);
      click(`.sl-digit[data-digit="${f.board[i]}"]`);
    }
    click('.sl-mode[data-mode="candidates"]');
    click('[data-action="fill"]');
    // Remove the candidates the solver had already eliminated.
    for (let i = 0; i < 81; i++) {
      if (f.board[i] !== "0") continue;
      const have = document.querySelector(`.sl-cell[data-index="${i}"]`).dataset.candidates;
      for (const d of have) {
        if (f.candidates[i].includes(d)) continue;
        click(`.sl-cell[data-index="${i}"]`);
        click(`.sl-digit[data-digit="${d}"]`);
      }
    }
  }, fixture);
  await hintBtn(page).click();
  await expect(lines(page)).toHaveText(fixture.hint.slice(0, 1));
  for (let k = 0; k < 3; k++) await hintBtn(page).click();
  await expect(lines(page)).toHaveText(fixture.hint);
});

test("F19: after solving, the solver's solution can be paged through step by step", async ({ page }) => {
  const review = page.locator("#review");
  await expect(review).toBeHidden();
  await page.evaluate((p) => {
    for (let i = 0; i < 81; i++) {
      if (p.givens[i] !== "0") continue;
      document.querySelector(`.sl-cell[data-index="${i}"]`).click();
      document.querySelector(`.sl-digit[data-digit="${p.solution[i]}"]`).click();
    }
  }, DEMO);
  await expect(page.locator("#board")).toHaveAttribute("data-solved", "true");
  await expect(hintBtn(page)).toBeDisabled();
  await expect(review).toBeVisible();
  await page.locator(".sl-review-open").click();
  const line = page.locator(".sl-review-line");
  const moves = rate(DEMO.givens).moves;
  await expect(line).toHaveText(`Start: de givne tal. Solveren løser opgaven i ${moves.length} trin.`);
  await expect(page.locator(".sl-review-prev")).toBeDisabled();
  await expect(page.locator(".sl-review-restart")).toBeHidden();
  const reviewCell = (i) => page.locator(`.sl-review-cell[data-index="${i}"]`);
  await expect(reviewCell(moves[0].cell)).toHaveText("");

  await page.locator(".sl-review-next").click();
  await expect(line).toHaveText(`Trin 1 af ${moves.length}: Hidden Single (a). Skriv ${moves[0].digit} i r${Math.floor(moves[0].cell / 9) + 1}k${(moves[0].cell % 9) + 1}.`);
  await expect(reviewCell(moves[0].cell)).toHaveText(String(moves[0].digit));
  await expect(reviewCell(moves[0].cell)).toHaveClass(/sl-review-move/);
  await page.keyboard.press("ArrowRight");
  await expect(review).toHaveAttribute("data-step", "2");
  await page.locator(".sl-review-prev").click();
  await page.locator(".sl-review-prev").click();
  await expect(review).toHaveAttribute("data-step", "0");
  await expect(reviewCell(moves[0].cell)).toHaveText("");

  await page.locator(".sl-review-last").click();
  await expect(line).toContainText(`Trin ${moves.length} af ${moves.length}:`);
  await expect(page.locator(".sl-review-next")).toBeDisabled();
  const shown = await page.locator(".sl-review-cell").allTextContents();
  expect(shown.join("")).toBe(DEMO.solution);

  // F19 (owner's wish): a list of all steps, narrowed to one technique, jumps
  // straight to the step to study.
  const items = page.locator(".sl-review-steps li:not([hidden])");
  await expect(items).toHaveCount(moves.length + 1);
  await page.locator('.sl-review-step[data-goto="5"]').click();
  await expect(review).toHaveAttribute("data-step", "5");
  await expect(page.locator('.sl-review-step[data-goto="5"]')).toHaveAttribute("aria-current", "step");
  await expect(line).toContainText(`Trin 5 af ${moves.length}: ${t(`technique.${moves[4].technique}`)}`);
  const tech = moves.find((m) => m.technique !== moves[0].technique)?.technique ?? moves[0].technique;
  const wanted = moves.flatMap((m, i) => (m.technique === tech ? [i + 1] : []));
  await page.locator(`.sl-review-chips [data-technique="${tech}"]`).click();
  await expect(items).toHaveCount(wanted.length);
  await expect(page.locator(".sl-review-steps li:not([hidden]) .sl-review-step-name").first()).toContainText(t(`technique.${tech}`));
  if (!wanted.includes(5)) await expect(review).toHaveAttribute("data-step", String(wanted[0]));
  await page.locator(".sl-review-first").click();
  await expect(review).toHaveAttribute("data-step", String(wanted[0]));
  if (wanted.length > 1) {
    await page.locator(".sl-review-next").click();
    await expect(review).toHaveAttribute("data-step", String(wanted[1]));
  }
  await page.locator('.sl-review-chips [data-technique=""]').click();
  await expect(items).toHaveCount(moves.length + 1);

  // Another puzzle hides the review again.
  await page.locator(`.sl-puzzle[data-id="${bank[1].id}"]`).click();
  await expect(review).toBeHidden();
});

test("F19: the review of a phase 3 puzzle shows the solver's candidates and eliminations", async ({ page }) => {
  const p = bank.find((x) => x.phase === 3);
  await page.locator(".sl-chip[data-phase='3']").click();
  await page.locator(`.sl-puzzle[data-id="${p.id}"]`).click();
  await page.evaluate((q) => {
    for (let i = 0; i < 81; i++) {
      if (q.givens[i] !== "0") continue;
      document.querySelector(`.sl-cell[data-index="${i}"]`).click();
      document.querySelector(`.sl-digit[data-digit="${q.solution[i]}"]`).click();
    }
  }, p);
  await page.locator(".sl-review-open").click();
  const moves = rate(p.givens).moves;
  const k = moves.findIndex((m) => m.kind === "eliminate" && m.phase === 3) + 1;
  for (let i = 0; i < k; i++) await page.locator(".sl-review-next").click();
  await expect(page.locator(".sl-review-line")).toContainText(`Trin ${k} af ${moves.length}: ${t(`technique.${moves[k - 1].technique}`)} (${moves[k - 1].letter}). Slet`);
  await expect(page.locator(".sl-review-cands").first()).toBeVisible();
  await expect(page.locator(".sl-review-move")).toHaveCount(moves[k - 1].eliminations.length);
});
