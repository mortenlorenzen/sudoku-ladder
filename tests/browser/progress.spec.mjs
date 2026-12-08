// Build step 7 (PRD F20, F21): the game, notes, undo history, hints, mode and
// settings survive a reload; a solved puzzle stays solved and marked; export
// and import of all progress; the reminder to export.
import { test, expect } from "@playwright/test";
import { readFileSync } from "node:fs";

const bank = JSON.parse(readFileSync("data/puzzles.json", "utf8"));
const p1 = bank[0];
const empties = (p) => [...p.givens].flatMap((c, i) => (c === "0" ? [i] : []));

async function open(page, path = "./") {
  await page.goto(path);
  await expect(page.locator("html")).toHaveAttribute("data-i18n-ready", "true");
  await expect(page.locator(".sl-cell")).toHaveCount(81);
}

const cell = (page, i) => page.locator(`.sl-cell[data-index="${i}"]`);

// Plays the puzzle to the end through the real controls, synchronously in the page.
const solve = (page, p) =>
  page.evaluate((p) => {
    for (let i = 0; i < 81; i++) {
      const c = document.querySelector(`.sl-cell[data-index="${i}"]`);
      if (p.givens[i] !== "0" || c.querySelector(".sl-value").textContent === p.solution[i]) continue;
      c.click();
      document.querySelector(`.sl-digit[data-digit="${p.solution[i]}"]`).click();
    }
  }, p);

const saved = (page) =>
  page.evaluate(() => Object.fromEntries(Object.keys(localStorage).filter((k) => k.startsWith("sudoku-ladder.")).map((k) => [k, localStorage.getItem(k)])));

test("F20: digits, notes, undo history, hint, mode and settings survive a reload", async ({ page }) => {
  await open(page);
  const [a, b, c] = empties(p1);
  await cell(page, a).click();
  await page.locator(`.sl-digit[data-digit="${p1.solution[a]}"]`).click();
  await page.locator('.sl-mode[data-mode="snyder"]').click();
  await cell(page, b).click();
  await page.locator('.sl-digit[data-digit="4"]').click();
  await page.locator('.sl-digit[data-digit="7"]').click();
  await page.locator('.sl-mode[data-mode="candidates"]').click();
  await cell(page, c).click();
  await page.locator('.sl-digit[data-digit="2"]').click();
  await page.locator(".sl-snyder-check").uncheck();
  await page.locator(".sl-show-errors").check();
  await page.locator(".sl-handwriting-toggle").check();
  await page.locator('[data-action="hint"]').click();
  await page.locator('[data-action="hint"]').click();
  await expect(page.locator("#board")).toHaveAttribute("data-hint-level", "2");
  const hintText = await page.locator(".sl-hint-text").textContent();

  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-i18n-ready", "true");
  await expect(cell(page, a).locator(".sl-value")).toHaveText(p1.solution[a]);
  await expect(cell(page, b)).toHaveAttribute("data-snyder", "47");
  await expect(cell(page, c)).toHaveAttribute("data-candidates", "2");
  await expect(page.locator("#board")).toHaveAttribute("data-mode", "candidates");
  await expect(page.locator(".sl-snyder-check")).not.toBeChecked();
  await expect(page.locator(".sl-show-errors")).toBeChecked();
  await expect(page.locator(".sl-handwriting-toggle")).toBeChecked();
  await expect(page.locator("#board")).toHaveAttribute("data-hint-level", "2");
  await expect(page.locator(".sl-hint-text")).toHaveText(hintText);

  // The undo history came back too: three undos take the notes and the digit away.
  for (let k = 0; k < 4; k++) await page.locator('[data-action="undo"]').click();
  await expect(cell(page, c)).toHaveAttribute("data-candidates", "");
  await expect(cell(page, b)).toHaveAttribute("data-snyder", "");
  await expect(cell(page, a).locator(".sl-value")).toHaveText("");
  await expect(page.locator('[data-action="undo"]')).toBeDisabled();
  await expect(page.locator('[data-action="redo"]')).toBeEnabled();

  // The statistics data (F23) is saved with the game: hints and notation level.
  const game = JSON.parse((await saved(page))[`sudoku-ladder.game.${p1.id}`]);
  expect(game.hints).toEqual([2]);
  expect(game.notation).toBe(2);
  expect(game.elapsed_ms).toBeGreaterThan(0);
});

test("F20: the last puzzle opens again, and an unsolved game continues when picked again", async ({ page }) => {
  await open(page);
  const other = bank[300];
  const i = empties(other)[0];
  await page.locator(`.sl-puzzle[data-id="${other.id}"]`).click();
  await cell(page, i).click();
  await page.locator(`.sl-digit[data-digit="${other.solution[i]}"]`).click();
  await page.locator(`.sl-puzzle[data-id="${p1.id}"]`).click();
  await expect(cell(page, i).locator(".sl-value")).toHaveText(p1.givens[i] === "0" ? "" : p1.givens[i]);
  await page.locator(`.sl-puzzle[data-id="${other.id}"]`).click();
  await expect(cell(page, i).locator(".sl-value")).toHaveText(other.solution[i]);

  await page.reload();
  await expect(page.locator("#puzzle-info")).toHaveAttribute("data-id", other.id);
  await expect(cell(page, i).locator(".sl-value")).toHaveText(other.solution[i]);
  await expect(page.locator(`.sl-puzzle[data-id="${other.id}"]`)).toHaveAttribute("aria-current", "true");
});

test("F20: a solved puzzle stays solved and marked after a reload; picking it again shows the solution, and Spil forfra starts again", async ({ page }) => {
  await open(page);
  await solve(page, p1);
  await expect(page.locator("#board")).toHaveAttribute("data-solved", "true");

  await page.reload();
  await expect(page.locator("#board")).toHaveAttribute("data-solved", "true");
  await expect(page.locator(".sl-review")).toBeVisible();
  await expect(page.locator(`.sl-puzzle[data-id="${p1.id}"]`)).toHaveClass(/sl-is-solved/);

  const results = JSON.parse((await saved(page))["sudoku-ladder.results"]);
  expect(results[p1.id]).toHaveLength(1);
  expect(results[p1.id][0]).toMatchObject({ hints: [], notation: 0 });

  // Another puzzle and back: the solution is shown with the review.
  await page.locator(`.sl-puzzle[data-id="${bank[1].id}"]`).click();
  await expect(page.locator("#board")).toHaveAttribute("data-solved", "false");
  await expect(page.locator(".sl-review")).toBeHidden();
  await page.locator(`.sl-puzzle[data-id="${p1.id}"]`).click();
  await expect(page.locator("#board")).toHaveAttribute("data-solved", "true");
  await expect(page.locator(".sl-review")).toBeVisible();
  await expect(page.locator(".sl-review-open")).toBeVisible();

  // Spil forfra: a new game; the result stays.
  await page.locator(".sl-review-restart").click();
  await expect(page.locator("#board")).toHaveAttribute("data-solved", "false");
  await expect(page.locator(".sl-review")).toBeHidden();
  await expect(cell(page, empties(p1)[0]).locator(".sl-value")).toHaveText("");
  await expect(page.locator(`.sl-puzzle[data-id="${p1.id}"]`)).toHaveClass(/sl-is-solved/);
  expect(JSON.parse((await saved(page))["sudoku-ladder.results"])[p1.id]).toHaveLength(1);

  // A started new game continues when picked again; an untouched one shows the solution again.
  await cell(page, empties(p1)[0]).click();
  await page.locator(`.sl-digit[data-digit="${p1.solution[empties(p1)[0]]}"]`).click();
  await page.locator(`.sl-puzzle[data-id="${bank[1].id}"]`).click();
  await page.locator(`.sl-puzzle[data-id="${p1.id}"]`).click();
  await expect(page.locator("#board")).toHaveAttribute("data-solved", "false");
  await expect(cell(page, empties(p1)[0]).locator(".sl-value")).toHaveText(p1.solution[empties(p1)[0]]);
});

test("F20: a solved puzzle whose solved game was replaced by an untouched one still opens solved", async ({ page }) => {
  await open(page);
  await solve(page, p1);
  await page.locator(".sl-review-restart").click();
  await expect(page.locator("#board")).toHaveAttribute("data-solved", "false");
  await page.locator(`.sl-puzzle[data-id="${bank[1].id}"]`).click();
  await page.locator(`.sl-puzzle[data-id="${p1.id}"]`).click();
  await expect(page.locator("#board")).toHaveAttribute("data-solved", "true");
  await expect(page.locator(".sl-review")).toBeVisible();
  const shown = await page.locator(".sl-cell .sl-value").allTextContents();
  expect(shown.join("")).toBe(p1.solution);
});

test("F21: export, then import into a fresh browser after confirming", async ({ page, browser }) => {
  await open(page);
  const [a, b] = empties(p1);
  await cell(page, a).click();
  await page.locator(`.sl-digit[data-digit="${p1.solution[a]}"]`).click();
  await page.locator(".sl-handwriting-toggle").check();
  await expect(page.locator(".sl-backup-last")).toHaveText("Du har ikke eksporteret endnu.");

  // Export and import sit in the folded help part "Gem og flyt dit fremskridt".
  await expect(page.locator("#backup .sl-export")).toBeHidden();
  await page.locator("#help summary", { hasText: "Gem og flyt" }).click();
  const [download] = await Promise.all([page.waitForEvent("download"), page.locator("#backup .sl-export").click()]);
  expect(download.suggestedFilename()).toMatch(/^sudoku-ladder-\d{4}-\d{2}-\d{2}\.json$/);
  const text = readFileSync(await download.path(), "utf8");
  const data = JSON.parse(text);
  expect(data.schema_version).toBe(1);
  expect(data.current).toBe(p1.id);
  expect(data.settings.handwriting).toBe(true);
  expect(data.games[p1.id].values[a]).toBe(p1.solution[a]);
  await expect(page.locator(".sl-backup-last")).toContainText("Sidst eksporteret");

  // A fresh browser with another game in progress.
  const context = await browser.newContext();
  const fresh = await context.newPage();
  await open(fresh);
  await fresh.locator(`.sl-cell[data-index="${b}"]`).click();
  await fresh.locator('.sl-digit[data-digit="1"]').click();
  await fresh.locator(".sl-import-file").setInputFiles({ name: "backup.json", mimeType: "application/json", buffer: Buffer.from(text) });
  await expect(fresh.locator(".sl-import-confirm")).toBeVisible();
  await expect(fresh.locator(".sl-import-summary")).toContainText("1 spil i gang og 0 løste opgaver");

  // Cancel changes nothing.
  await fresh.locator(".sl-import-cancel").click();
  await expect(fresh.locator(".sl-import-confirm")).toBeHidden();
  await expect(fresh.locator(".sl-backup-status")).toHaveText("Intet er ændret.");
  await expect(fresh.locator(`.sl-cell[data-index="${b}"] .sl-value`)).toHaveText("1");

  await fresh.locator(".sl-import-file").setInputFiles({ name: "backup.json", mimeType: "application/json", buffer: Buffer.from(text) });
  await Promise.all([fresh.waitForEvent("load"), fresh.locator(".sl-import-replace").click()]);
  await expect(fresh.locator("html")).toHaveAttribute("data-i18n-ready", "true");
  await expect(fresh.locator(`.sl-cell[data-index="${a}"] .sl-value`)).toHaveText(p1.solution[a]);
  await expect(fresh.locator(`.sl-cell[data-index="${b}"] .sl-value`)).toHaveText("");
  await expect(fresh.locator(".sl-handwriting-toggle")).toBeChecked();
  await context.close();
});

test("F21: a file with an unknown or invalid format is rejected without changing anything", async ({ page }) => {
  await open(page);
  const i = empties(p1)[0];
  await cell(page, i).click();
  await page.locator(`.sl-digit[data-digit="${p1.solution[i]}"]`).click();
  const before = await saved(page);
  const files = [
    "not json at all",
    JSON.stringify({ schema_version: 99, app: "sudoku-ladder" }),
    JSON.stringify({ schema_version: 1, app: "sudoku-ladder", exported_at: "2026-11-30T10:00:00Z", settings: {}, games: { p0001: { givens: "1" } }, results: {} }),
  ];
  for (const body of files) {
    await page.locator(".sl-import-file").setInputFiles({ name: "x.json", mimeType: "application/json", buffer: Buffer.from(body) });
    await expect(page.locator(".sl-backup-status")).toContainText("Intet er ændret.");
    await expect(page.locator(".sl-import-confirm")).toBeHidden();
    expect(await saved(page)).toEqual(before);
  }
});

test("F21: the reminder shows after a solve with no export, and goes away after exporting", async ({ page }) => {
  await open(page);
  await expect(page.locator("#reminder")).toBeHidden();
  await solve(page, p1);
  await expect(page.locator("#reminder")).toBeVisible();
  await expect(page.locator("#reminder")).toContainText("Eksportér");
  await Promise.all([page.waitForEvent("download"), page.locator("#reminder .sl-export").click()]);
  await expect(page.locator("#reminder")).toBeHidden();
});

test("F21: the reminder needs a solve since an export more than 14 days old", async ({ page }) => {
  const day = 24 * 60 * 60 * 1000;
  const setup = async (lastExportDaysAgo, solvedDaysAgo) => {
    await page.evaluate(
      ({ last, solved }) => {
        localStorage.clear();
        localStorage.setItem("sudoku-ladder.lastExport", JSON.stringify(new Date(last).toISOString()));
        localStorage.setItem(
          "sudoku-ladder.results",
          JSON.stringify({ p0001: [{ solved_at: new Date(solved).toISOString(), time_ms: 1000, hints: [], notation: 0 }] }),
        );
      },
      { last: Date.now() - lastExportDaysAgo * day, solved: Date.now() - solvedDaysAgo * day },
    );
    await open(page);
  };
  await open(page);
  await setup(15, 1);
  await expect(page.locator("#reminder")).toBeVisible();
  await setup(15, 16); // solved before the last export
  await expect(page.locator("#reminder")).toBeHidden();
  await setup(3, 1); // the export is recent
  await expect(page.locator("#reminder")).toBeHidden();
});
