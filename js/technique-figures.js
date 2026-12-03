// Small pictures of each technique in the "Hvad betyder teknikkerne?" box.
// Pure data and helpers, no DOM: js/techniques.js draws them, and
// tests/unit/technique-figures.test.mjs checks that every picture is a legal
// sudoku fragment and that its move follows from what it shows.
//
// Cells are written "rc" with 0-based row and column, so "47" is row 5,
// column 8. A figure shows rows rows[0]..rows[1] and columns cols[0]..cols[1].
//   givens  "rc:d ..."    placed digits
//   notesOf "rc:ddd ..."  notes: Snyder notes in the corner when snyder is
//                         true, otherwise candidates in their 3×3 slot
//   auto    true          candidates from the givens (minus `remove`) for
//                         every empty cell without explicit notes
//   hl      "rc:dd ..."   notes that form the pattern (bold, ringed)
//   strike  "rc:dd ..."   notes that the move deletes (red, crossed out)
//   lines   "rc:r|c ..."  a scan line through the row or column of a given
//   area    "r4 c4 b4"    rows, columns and blocks tinted as the area
//   blocked "rc ..."      cells the digit cannot use (hatched)
//   target  "rc:d"        the cell the move fills (green), with its digit
//   poly    "rc rc ..."   a closed outline through the cells (X-Wing), through
//                         the slot of note `polyDigit` when it is set
//   check   how the unit test verifies the move (see the test)

export const PHASES = [1, 2, 3];

export const TECHNIQUE_FIGURES = [
  {
    tag: "hidden-single",
    phase: 1,
    figures: [
      {
        label: "easy", rows: [0, 2], cols: [0, 8], size: 20,
        givens: "04:5 17:5 00:3 02:1 20:9 21:8",
        lines: "04:r 17:r", blocked: "01 10 11 12", target: "22:5",
        check: { kind: "hidden", unit: "b0" },
      },
      {
        label: "hard", rows: [0, 8], cols: [0, 8], size: 17,
        givens: "15:5 38:5 51:5 83:5 00:2 07:9 22:8 34:7 46:1 62:4 70:6 77:3 86:2",
        lines: "15:c 38:r 51:r 83:c", blocked: "33 35 43 45 53 54 55", target: "44:5",
        check: { kind: "hidden", unit: "b4" },
      },
    ],
  },
  {
    tag: "near-full-single",
    phase: 1,
    figures: [
      {
        label: "easy", rows: [0, 0], cols: [0, 8], size: 24,
        givens: "00:7 01:2 03:9 04:4 05:1 06:6 07:8 08:5",
        area: "r0", target: "02:3",
        check: { kind: "naked" },
      },
      {
        label: "hard", rows: [0, 4], cols: [0, 8], size: 20,
        givens: "00:7 01:2 03:9 04:4 05:1 07:6 08:5 32:3 11:5 24:2 36:4 41:9",
        area: "r0", lines: "32:c", target: "02:8",
        check: { kind: "naked" },
      },
    ],
  },
  {
    tag: "naked-single",
    phase: 1,
    figures: [
      {
        label: "easy", rows: [0, 8], cols: [0, 8], size: 17,
        givens: "40:1 41:2 47:3 04:4 24:5 84:6 33:7 55:8",
        area: "r4 c4 b4", target: "44:9",
        check: { kind: "naked" },
      },
      {
        label: "hard", rows: [0, 8], cols: [0, 8], size: 17,
        givens: "40:1 41:2 47:3 48:6 04:4 14:5 74:6 84:2 33:7 35:8 53:1 55:4 10:9 27:9 62:8 66:7 21:3",
        area: "r4 c4 b4", target: "44:9",
        check: { kind: "naked" },
      },
    ],
  },
  {
    tag: "snyder-single",
    phase: 2,
    figures: [
      {
        label: "easy", rows: [0, 2], cols: [0, 8], size: 26, snyder: true,
        givens: "00:7 20:9 14:1 15:2 16:4 17:5 18:6",
        notesOf: "02:8 22:8", hl: "02:8 22:8", target: "11:3",
        check: { kind: "snyder" },
      },
      {
        label: "hard", rows: [0, 2], cols: [0, 2], size: 36, snyder: true,
        givens: "00:1 02:5 11:6 20:9 22:2",
        notesOf: "01:78 10:48 12:47", hl: "01:78 10:48 12:47", target: "21:3",
        check: { kind: "snyder" },
      },
    ],
  },
  {
    tag: "snyder-hidden-pair",
    phase: 2,
    figures: [
      {
        label: "easy", rows: [0, 2], cols: [0, 2], size: 36, snyder: true,
        givens: "00:1 02:5 11:6 20:8 22:4",
        notesOf: "01:29 10:29", hl: "01:29 10:29",
        check: { kind: "snyder-pair", cells: "01 10", digits: [2, 9] },
      },
      {
        label: "hard", rows: [0, 2], cols: [0, 2], size: 36, snyder: true,
        givens: "00:1 11:6 20:8",
        notesOf: "02:279 21:29 12:7", hl: "02:29 21:29", strike: "02:7", target: "12:7",
        check: { kind: "snyder-pair", cells: "02 21", digits: [2, 9] },
      },
    ],
  },
  {
    tag: "snyder-stacked-pairs",
    phase: 2,
    figures: [
      {
        label: "easy", rows: [0, 8], cols: [0, 2], size: 24, snyder: true,
        givens: "02:6 31:2 52:9 62:1 82:8",
        notesOf: "10:4 11:4 40:4 41:4", hl: "10:4 11:4 40:4 41:4",
        blocked: "60 61 70 71 80 81", target: "72:4",
        check: { kind: "stacked", digit: 4 },
      },
      {
        label: "hard", rows: [0, 8], cols: [0, 2], size: 24, snyder: true,
        givens: "11:7 42:3 62:1 82:8",
        notesOf: "00:4 21:4 31:4 50:4", hl: "00:4 21:4 31:4 50:4",
        blocked: "60 61 70 71 80 81", target: "72:4",
        check: { kind: "stacked", digit: 4 },
      },
    ],
  },
  {
    tag: "candidate-single",
    phase: 3,
    figures: [
      {
        label: "naked", rows: [0, 2], cols: [0, 2], size: 36,
        givens: "00:1 01:7 12:4 20:3 22:9",
        notesOf: "02:258 10:25 11:6 21:258", hl: "11:6", target: "11:6",
        check: { kind: "cand-naked" },
      },
      {
        label: "hidden", rows: [0, 2], cols: [0, 2], size: 36,
        givens: "00:1 01:7 12:4",
        notesOf: "02:3589 10:3569 11:25689 20:3569 21:3568 22:359", hl: "11:2", target: "11:2",
        check: { kind: "cand-hidden", unit: "b0" },
      },
    ],
  },
  {
    tag: "pointing",
    phase: 3,
    figures: [
      {
        label: "easy", rows: [0, 2], cols: [0, 8], size: 30,
        givens: "00:3 01:8 02:6 11:4 20:2 21:9 22:1",
        notesOf: "10:5 12:5 03:5 14:5 25:5 17:5 26:5 08:5", hl: "10:5 12:5", strike: "14:5 17:5",
        area: "b0",
        check: { kind: "pointing", digit: 5, box: "b0", line: "r1" },
      },
      {
        label: "hard", rows: [0, 2], cols: [0, 8], size: 30, auto: true,
        givens: "00:3 02:6 11:4 21:9 05:7 07:1 13:8 16:3 24:2 28:6",
        remove: "01:5 20:5 22:5",
        hl: "10:5 12:5", strike: "14:5 15:5 17:5 18:5",
        area: "b0",
        check: { kind: "pointing", digit: 5, box: "b0", line: "r1" },
      },
    ],
  },
  {
    tag: "box-line",
    phase: 3,
    figures: [
      {
        label: "easy", rows: [0, 2], cols: [0, 8], size: 30,
        givens: "11:4 13:2 14:8 15:1 16:7 17:9 18:3",
        notesOf: "10:5 12:5 01:5 22:5 04:5 27:5", hl: "10:5 12:5", strike: "01:5 22:5",
        area: "r1",
        check: { kind: "box-line", digit: 5, box: "b0", line: "r1" },
      },
      {
        label: "hard", rows: [0, 2], cols: [0, 8], size: 30, auto: true,
        givens: "00:3 21:9 11:4 13:2 14:8 15:1 16:7 17:9 18:3 05:6 26:1",
        hl: "10:5 12:5", strike: "01:5 02:5 20:5 22:5",
        area: "r1",
        check: { kind: "box-line", digit: 5, box: "b0", line: "r1" },
      },
    ],
  },
  {
    tag: "naked-pair",
    phase: 3,
    figures: [
      {
        label: "easy", rows: [0, 0], cols: [0, 8], size: 34,
        givens: "01:9 04:1 07:5",
        notesOf: "00:37 02:2348 03:37 05:2678 06:3468 08:24678",
        hl: "00:37 03:37", strike: "02:3 05:7 06:3 08:7",
        area: "r0",
        check: { kind: "naked-subset", unit: "r0", cells: "00 03" },
      },
      {
        label: "hard", rows: [0, 2], cols: [0, 2], size: 36,
        givens: "00:1 12:6 21:4",
        notesOf: "01:25789 02:37 10:23579 11:28 20:37 22:35789",
        hl: "02:37 20:37", strike: "01:7 10:37 22:37",
        area: "b0",
        check: { kind: "naked-subset", unit: "b0", cells: "02 20" },
      },
    ],
  },
  {
    tag: "naked-triple",
    phase: 3,
    figures: [
      {
        label: "example", rows: [0, 0], cols: [0, 8], size: 34,
        givens: "02:6 05:2 08:9",
        notesOf: "00:14 01:48 03:18 04:1357 06:3478 07:1578",
        hl: "00:14 01:48 03:18", strike: "04:1 06:48 07:18",
        area: "r0",
        check: { kind: "naked-subset", unit: "r0", cells: "00 01 03" },
      },
    ],
  },
  {
    tag: "hidden-pair",
    phase: 3,
    figures: [
      {
        label: "example", rows: [0, 0], cols: [0, 8], size: 34,
        givens: "01:4 05:9 08:1",
        notesOf: "00:358 02:2368 03:3578 04:578 06:2567 07:3578",
        hl: "02:26 06:26", strike: "02:38 06:57",
        area: "r0",
        check: { kind: "hidden-subset", unit: "r0", digits: [2, 6] },
      },
    ],
  },
  {
    tag: "hidden-triple",
    phase: 3,
    figures: [
      {
        label: "example", rows: [0, 0], cols: [0, 8], size: 34,
        givens: "00:8 04:3 07:6",
        notesOf: "01:1259 02:257 03:25 05:1457 06:257 08:4579",
        hl: "01:19 05:14 08:49", strike: "01:25 05:57 08:57",
        area: "r0",
        check: { kind: "hidden-subset", unit: "r0", digits: [1, 4, 9] },
      },
    ],
  },
  {
    tag: "x-wing",
    phase: 3,
    figures: [
      {
        label: "example", rows: [0, 8], cols: [0, 8], size: 34,
        givens: "10:3 11:8 18:2 60:5 61:1 68:9",
        notesOf: "12:7 16:7 62:7 66:7 32:7 42:7 36:7 86:7 30:7 44:7 88:7 51:7 25:7 23:7 78:7",
        hl: "12:7 16:7 62:7 66:7", strike: "32:7 42:7 36:7 86:7",
        poly: "12 16 66 62", polyDigit: 7,
        check: { kind: "x-wing", digit: 7, rows: [1, 6], cols: [2, 6] },
      },
    ],
  },
];

// ---------------------------------------------------------------------------
// Parsing helpers, shared by the drawing code and the test.

/** "47" -> 4 * 9 + 7. */
export const cellOf = (rc) => Number(rc[0]) * 9 + Number(rc[1]);

const tokens = (text) => (text ? text.trim().split(/\s+/) : []);

/** "rc:ddd ..." -> Map(cell -> [digits]). */
export function digitMap(text) {
  const map = new Map();
  for (const tok of tokens(text)) {
    const [rc, ds] = tok.split(":");
    map.set(cellOf(rc), Array.from(ds, Number));
  }
  return map;
}

/** "rc rc ..." -> [cells]. */
export const cellList = (text) => tokens(text).map(cellOf);

/** "rc:r|c ..." -> [{ cell, dir }]. */
export const lineList = (text) =>
  tokens(text).map((tok) => {
    const [rc, dir] = tok.split(":");
    return { cell: cellOf(rc), dir };
  });

/** The cells of "r4", "c4" or "b4". */
export function unitCells(name) {
  const k = Number(name.slice(1));
  const out = [];
  for (let i = 0; i < 9; i++) {
    if (name[0] === "r") out.push(k * 9 + i);
    else if (name[0] === "c") out.push(i * 9 + k);
    else out.push((Math.floor(k / 3) * 3 + Math.floor(i / 3)) * 9 + (k % 3) * 3 + (i % 3));
  }
  return out;
}

/** "r4 c4 b4" -> Set of cells. */
export function areaCells(text) {
  const set = new Set();
  for (const tok of tokens(text)) for (const c of unitCells(tok)) set.add(c);
  return set;
}

/** The 81-cell grid of a figure's givens (0 = empty). */
export function figureGrid(fig) {
  const grid = Array(81).fill(0);
  for (const [cell, [d]] of digitMap(fig.givens)) grid[cell] = d;
  return grid;
}

const peers = (a, b) =>
  Math.floor(a / 9) === Math.floor(b / 9) ||
  a % 9 === b % 9 ||
  (Math.floor(a / 27) === Math.floor(b / 27) && Math.floor((a % 9) / 3) === Math.floor((b % 9) / 3));

/** Digits 1–9 that no given in the cell's row, column or block shows. */
export function seenFree(grid, cell) {
  const seen = new Set();
  for (let o = 0; o < 81; o++) if (o !== cell && grid[o] && peers(o, cell)) seen.add(grid[o]);
  return [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => !seen.has(d));
}

/**
 * The notes a figure shows: Map(cell -> [digits]). Explicit `notesOf` wins;
 * with `auto`, every empty cell in view gets its candidates from the givens,
 * minus `remove` (eliminations made earlier).
 */
export function figureNotes(fig) {
  const notes = digitMap(fig.notesOf);
  if (!fig.auto) return notes;
  const grid = figureGrid(fig);
  const removed = digitMap(fig.remove);
  for (let r = fig.rows[0]; r <= fig.rows[1]; r++) {
    for (let c = fig.cols[0]; c <= fig.cols[1]; c++) {
      const cell = r * 9 + c;
      if (grid[cell] || notes.has(cell)) continue;
      const gone = removed.get(cell) ?? [];
      notes.set(cell, seenFree(grid, cell).filter((d) => !gone.includes(d)));
    }
  }
  return notes;
}
