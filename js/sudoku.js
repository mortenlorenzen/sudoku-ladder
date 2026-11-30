// Sudoku logic for Sudoku Ladder (PRD 6.1): pure functions without
// dependencies, imported by Node (tests, generator) and by the browser.
//
// Build step 3 implements phase 1 of the phase rule (PRD 4.1.1): the solver
// remembers only the placed digits. It scans one digit at a time, may use
// "invisible walls" (pointing and box-line) for that digit only, and places
// Hidden Singles (a), Naked Singles in nearly full areas (b) and other Naked
// Singles (c). Phases 2 and 3 (techniques d–g) come in build step 6.
//
// countSolutions() is a separate brute force counter (F2). It is never used
// for phase, tags or hints, so the solver itself never guesses (PRD 6.2).

/**
 * The one technique table from PRD 4.1.2, in the order the solver and the
 * hint engine try them. Row 8–10 carry two tags each.
 */
export const TECHNIQUES = [
  { row: 1, tags: ["hidden-single"], letter: "a", phase: 1, move: "place" },
  { row: 2, tags: ["near-full-single"], letter: "b", phase: 1, move: "place" },
  { row: 3, tags: ["naked-single"], letter: "c", phase: 1, move: "place" },
  { row: 4, tags: ["snyder-single"], letter: "d", phase: 2, move: "place" },
  { row: 5, tags: ["snyder-hidden-pair"], letter: "d", phase: 2, move: "eliminate" },
  { row: 6, tags: ["snyder-stacked-pairs"], letter: "d", phase: 2, move: "eliminate" },
  { row: 7, tags: ["candidate-single"], letter: "a / c", phase: 3, move: "place" },
  { row: 8, tags: ["pointing", "box-line"], letter: "a", phase: 3, move: "eliminate" },
  { row: 9, tags: ["naked-pair", "naked-triple"], letter: "e", phase: 3, move: "eliminate" },
  { row: 10, tags: ["hidden-pair", "hidden-triple"], letter: "f", phase: 3, move: "eliminate" },
  { row: 11, tags: ["x-wing"], letter: "g", phase: 3, move: "eliminate" },
];

/** All tags in table order. `techniques` in a rating is sorted this way. */
export const TAG_ORDER = TECHNIQUES.flatMap((t) => t.tags);

// ---------------------------------------------------------------------------
// Geometry. Cells are 0..80, row by row. Units are numbered blocks 0–8,
// rows 9–17 and columns 18–26: the order in which the solver scans them.

export const rowOf = (cell) => Math.floor(cell / 9);
export const colOf = (cell) => cell % 9;
export const blockOf = (cell) => Math.floor(rowOf(cell) / 3) * 3 + Math.floor(colOf(cell) / 3);

const range9 = [0, 1, 2, 3, 4, 5, 6, 7, 8];
const BLOCK_CELLS = range9.map((b) =>
  range9.map((i) => (Math.floor(b / 3) * 3 + Math.floor(i / 3)) * 9 + (b % 3) * 3 + (i % 3)),
);
const ROW_CELLS = range9.map((r) => range9.map((c) => r * 9 + c));
const COL_CELLS = range9.map((c) => range9.map((r) => r * 9 + c));

/** The 27 units in scan order: blocks, rows, columns. */
export const UNITS = [
  ...BLOCK_CELLS.map((cells, index) => ({ type: "block", index, cells })),
  ...ROW_CELLS.map((cells, index) => ({ type: "row", index, cells })),
  ...COL_CELLS.map((cells, index) => ({ type: "col", index, cells })),
];

const ROW_UNIT = (cell) => UNITS[9 + rowOf(cell)];
const COL_UNIT = (cell) => UNITS[18 + colOf(cell)];
const BLOCK_UNIT = (cell) => UNITS[blockOf(cell)];

const ALL = 0x1ff; // digits 1..9 as bits 0..8
const bit = (digit) => 1 << (digit - 1);
const popcount = (mask) => {
  let n = 0;
  for (let m = mask; m; m &= m - 1) n++;
  return n;
};
const lowestDigit = (mask) => 31 - Math.clz32(mask & -mask) + 1;

// ---------------------------------------------------------------------------
// Grids

/**
 * Parses 81 characters, row by row, with `1`–`9` for digits and `0` or `.`
 * for empty cells, into an array of 81 numbers (0 = empty). Throws on any
 * other input. (The lenient parsing for own puzzles, F6, comes in step 8.)
 */
export function parseGrid(text) {
  if (Array.isArray(text)) {
    if (text.length !== 81 || !text.every((d) => Number.isInteger(d) && d >= 0 && d <= 9)) {
      throw new Error("A grid needs 81 digits 0-9");
    }
    return text.slice();
  }
  if (typeof text !== "string" || !/^[0-9.]{81}$/.test(text)) {
    throw new Error("A grid needs 81 characters 1-9, 0 or .");
  }
  return Array.from(text, (ch) => (ch === "." ? 0 : Number(ch)));
}

/** The 81-character form with `0` for empty cells (PRD 6.3). */
export function gridToString(grid) {
  return grid.join("");
}

/** Bitmask of the digits that the placed digits in the cell's row, column and block exclude. */
function seenMask(grid, cell) {
  let mask = 0;
  for (const unit of [ROW_UNIT(cell), COL_UNIT(cell), BLOCK_UNIT(cell)]) {
    for (const other of unit.cells) if (grid[other]) mask |= bit(grid[other]);
  }
  return mask;
}

/**
 * Candidates of an empty cell from the placed digits alone, as a 9-bit mask
 * (bit 0 = digit 1). A filled cell has 0.
 */
export function candidatesOf(grid, cell) {
  return grid[cell] ? 0 : ALL & ~seenMask(grid, cell);
}

const unitHas = (grid, unit, digit) => unit.cells.some((c) => grid[c] === digit);

// ---------------------------------------------------------------------------
// Phase 1 walls (PRD 4.1.1). While scanning digit X, pointing (X's places in
// a block lie on one line) and box-line (X's places on a line lie in one
// block) remove X from cells, repeated until nothing changes. The walls are
// for X only and are forgotten afterwards; they are never moves themselves.

const POINTING = 1;
const BOX_LINE = 2;

/**
 * For digit X, returns `open` (X can stand there by the placed digits) and
 * `wall` (0, or the wall types, as bits, that removed X from that cell,
 * including the types of the walls that wall depended on).
 */
function wallsFor(grid, digit) {
  const open = new Array(81);
  for (let c = 0; c < 81; c++) open[c] = grid[c] === 0 && !(seenMask(grid, c) & bit(digit));
  const wall = new Array(81).fill(0);
  const left = (cells) => cells.filter((c) => open[c] && !wall[c]);
  // The wall types behind the removals that made `cells` (the rest of the
  // source area) lose X.
  const behind = (cells) => cells.reduce((types, c) => (open[c] ? types | wall[c] : types), 0);
  const remove = (cells, types) => {
    let changed = false;
    for (const c of cells) {
      if (open[c] && !wall[c]) {
        wall[c] = types;
        changed = true;
      }
    }
    return changed;
  };

  let changed = true;
  while (changed) {
    changed = false;
    // Pointing: in each block, X's places on one row or one column.
    for (let b = 0; b < 9; b++) {
      const block = UNITS[b];
      if (unitHas(grid, block, digit)) continue;
      const places = left(block.cells);
      if (places.length === 0) continue;
      for (const [lineOf, lineUnit] of [[rowOf, ROW_UNIT], [colOf, COL_UNIT]]) {
        if (!places.every((c) => lineOf(c) === lineOf(places[0]))) continue;
        const offLine = block.cells.filter((c) => lineOf(c) !== lineOf(places[0]));
        const types = POINTING | behind(offLine);
        const targets = lineUnit(places[0]).cells.filter((c) => blockOf(c) !== b);
        if (remove(targets, types)) changed = true;
      }
    }
    // Box-line: on each row and column, X's places in one block.
    for (let u = 9; u < 27; u++) {
      const line = UNITS[u];
      if (unitHas(grid, line, digit)) continue;
      const places = left(line.cells);
      if (places.length === 0) continue;
      const b = blockOf(places[0]);
      if (!places.every((c) => blockOf(c) === b)) continue;
      const types = BOX_LINE | behind(line.cells.filter((c) => blockOf(c) !== b));
      const targets = UNITS[b].cells.filter((c) => !line.cells.includes(c));
      if (remove(targets, types)) changed = true;
    }
  }
  return { open, wall };
}

const wallTags = (types) => [
  ...(types & POINTING ? ["pointing"] : []),
  ...(types & BOX_LINE ? ["box-line"] : []),
];

const placement = (technique, cell, digit, unit, extraTags = []) => ({
  kind: "place",
  technique,
  letter: TECHNIQUES.find((t) => t.tags.includes(technique)).letter,
  phase: 1,
  cell,
  digit,
  unit: unit ? { type: unit.type, index: unit.index } : null,
  tags: [technique, ...extraTags],
});

// ---------------------------------------------------------------------------
// Phase 1 finders. Each returns the first move in the solver's order, or null.

/**
 * Technique a (PRD 4.1.2 row 1): a Hidden Single found by scanning. First
 * without walls: digits 1–9, and for each digit the blocks, rows and columns.
 * Only when no digit has one does it scan again with each digit's walls; such
 * a single also carries the tag `pointing` and/or `box-line` of the walls it
 * needed. Pass `{ walls: false }` to scan without walls only.
 */
export function findHiddenSingle(grid, { walls = true } = {}) {
  for (let digit = 1; digit <= 9; digit++) {
    for (const unit of UNITS) {
      if (unitHas(grid, unit, digit)) continue;
      const places = unit.cells.filter((c) => grid[c] === 0 && !(seenMask(grid, c) & bit(digit)));
      if (places.length === 1) return placement("hidden-single", places[0], digit, unit);
    }
  }
  if (!walls) return null;
  for (let digit = 1; digit <= 9; digit++) {
    const { open, wall } = wallsFor(grid, digit);
    for (const unit of UNITS) {
      if (unitHas(grid, unit, digit)) continue;
      const places = unit.cells.filter((c) => open[c] && !wall[c]);
      if (places.length !== 1) continue;
      const types = unit.cells.reduce((t, c) => (c !== places[0] && open[c] ? t | wall[c] : t), 0);
      return placement("hidden-single", places[0], digit, unit, wallTags(types));
    }
  }
  return null;
}

/**
 * Technique b (row 2): a Naked Single in a cell whose row, column or block
 * has 1–3 empty cells. The fullest areas are looked at first (1, then 2, then
 * 3 empty cells), each in the order blocks, rows, columns.
 */
export function findNearFullSingle(grid) {
  for (let empties = 1; empties <= 3; empties++) {
    for (const unit of UNITS) {
      const blanks = unit.cells.filter((c) => grid[c] === 0);
      if (blanks.length !== empties) continue;
      for (const cell of blanks) {
        const mask = candidatesOf(grid, cell);
        if (popcount(mask) === 1) return placement("near-full-single", cell, lowestDigit(mask), unit);
      }
    }
  }
  return null;
}

/** Technique c (row 3): any other Naked Single, cells in reading order. */
export function findNakedSingle(grid) {
  for (let cell = 0; cell < 81; cell++) {
    if (grid[cell]) continue;
    const mask = candidatesOf(grid, cell);
    if (popcount(mask) === 1) return placement("naked-single", cell, lowestDigit(mask), null);
  }
  return null;
}

/** The first move in the order of PRD 4.1.2 that phase 1 can make, or null. */
export function findMove(grid) {
  return findHiddenSingle(grid) ?? findNearFullSingle(grid) ?? findNakedSingle(grid);
}

/**
 * Solves from the givens one move at a time (PRD 4.1.1), always taking the
 * first move in the order of 4.1.2. Returns the moves, the final grid and
 * whether it is solved. A solver that gets stuck stops: it never guesses.
 */
export function solve(givens) {
  const grid = parseGrid(givens);
  const moves = [];
  for (;;) {
    if (!grid.includes(0)) return { solved: true, grid, moves };
    const move = findMove(grid);
    if (!move) return { solved: false, grid, moves };
    grid[move.cell] = move.digit;
    moves.push(move);
  }
}

/**
 * Rates a puzzle by the phase rule (PRD 4.1.1) and returns the fields of the
 * data model (6.3): `solution`, `phase`, `phase_breaks`, `techniques` and
 * `steps`, plus `solved` and the `moves` themselves (for hints and the review
 * after solving, F16–F19).
 *
 * A puzzle the solver cannot finish has `phase: null` and `solution: null`.
 * In build step 3 that means "not phase 1"; from step 6 it means "outside the
 * ladder" (F6).
 *
 * A puzzle the solver finishes has exactly one solution: every move is forced
 * by the placed digits, so any solution contains it, and a full grid built
 * without repeating a digit in a unit is a solution.
 */
export function rate(givens) {
  const { solved, grid, moves } = solve(givens);
  const used = new Set(moves.flatMap((m) => m.tags));
  const techniques = TAG_ORDER.filter((tag) => used.has(tag));
  if (!solved) {
    return { solved, solution: null, phase: null, phase_breaks: null, techniques, steps: moves.length, moves };
  }
  const phase = moves.reduce((p, m) => Math.max(p, m.phase), 1);
  // Moves from the puzzle's own phase are breakthroughs: the solver only uses
  // a higher phase when no lower phase has a move. Phase 1 always has 0.
  const phase_breaks = phase === 1 ? 0 : moves.filter((m) => m.phase === phase).length;
  return { solved, solution: gridToString(grid), phase, phase_breaks, techniques, steps: moves.length, moves };
}

// ---------------------------------------------------------------------------
// Phase 2 knowledge (PRD 4.1.1). Build step 5 needs the "possible places" of
// phase 2 for the Snyder check (F8); the phase 2 moves themselves (rows 4–6
// of 4.1.2) come in build step 6 and build on this.

/**
 * The possible places of every digit by phase 2 of the phase rule, from the
 * placed digits alone: the placed digits, the walls for each digit (pointing
 * and box-line, which includes a Snyder pair on one line) and the three
 * derivations from the Snyder notes, repeated until nothing changes. A
 * Snyder note for X is in a block where X has exactly 2 possible places.
 * The derivations:
 *   1. other digits are excluded from a cell outside X's pair (that is the
 *      pair itself: X's places are the two cells);
 *   2. Hidden Pair: two digits whose pairs in a block are the same two cells
 *      take those cells, so no other digit can stand there;
 *   3. stacked pairs: X's pairs in two blocks of one block column lie in the
 *      same two columns, so X leaves those columns in the third block (and
 *      the same for rows in one block row).
 *
 * Returns 81 masks (bit 0 = digit 1): the digits that can still stand in
 * each empty cell. A filled cell has 0.
 */
export function snyderPlaces(givens) {
  const grid = parseGrid(givens);
  const poss = grid.map((_, c) => candidatesOf(grid, c));
  let changed = true;
  const drop = (cells, mask) => {
    for (const c of cells) {
      if (poss[c] & mask) {
        poss[c] &= ~mask;
        changed = true;
      }
    }
  };
  const placesIn = (cells, m) => cells.filter((c) => poss[c] & m);

  while (changed) {
    changed = false;
    for (let digit = 1; digit <= 9; digit++) {
      const m = bit(digit);
      // Walls: pointing in each block, box-line on each row and column.
      for (let b = 0; b < 9; b++) {
        const places = placesIn(UNITS[b].cells, m);
        if (places.length === 0) continue;
        if (places.every((c) => rowOf(c) === rowOf(places[0]))) {
          drop(ROW_UNIT(places[0]).cells.filter((c) => blockOf(c) !== b), m);
        }
        if (places.every((c) => colOf(c) === colOf(places[0]))) {
          drop(COL_UNIT(places[0]).cells.filter((c) => blockOf(c) !== b), m);
        }
      }
      for (let u = 9; u < 27; u++) {
        const line = UNITS[u];
        const places = placesIn(line.cells, m);
        if (places.length === 0) continue;
        const b = blockOf(places[0]);
        if (places.every((c) => blockOf(c) === b)) drop(UNITS[b].cells.filter((c) => !line.cells.includes(c)), m);
      }
    }

    // The Snyder notes: pairs[digit][block] = the two cells, or null.
    const pairs = [null];
    for (let digit = 1; digit <= 9; digit++) {
      pairs.push(range9.map((b) => {
        const places = placesIn(UNITS[b].cells, bit(digit));
        return places.length === 2 ? places : null;
      }));
    }

    // Derivation 2: Hidden Pair in a block.
    for (let b = 0; b < 9; b++) {
      for (let x = 1; x <= 9; x++) {
        const px = pairs[x][b];
        if (!px) continue;
        for (let y = x + 1; y <= 9; y++) {
          const py = pairs[y][b];
          if (py && py[0] === px[0] && py[1] === px[1]) drop(px, ALL & ~(bit(x) | bit(y)));
        }
      }
    }

    // Derivation 3: stacked pairs, columns in a block column, rows in a block row.
    for (let digit = 1; digit <= 9; digit++) {
      const m = bit(digit);
      for (const [stackOf, lineOf, firstLine] of [
        [(k) => [k, k + 3, k + 6], colOf, 18],
        [(k) => [3 * k, 3 * k + 1, 3 * k + 2], rowOf, 9],
      ]) {
        for (let k = 0; k < 3; k++) {
          const blocks = stackOf(k);
          for (let i = 0; i < 3; i++) {
            for (let j = i + 1; j < 3; j++) {
              const p = pairs[digit][blocks[i]];
              const q = pairs[digit][blocks[j]];
              if (!p || !q) continue;
              const lp = p.map(lineOf).sort((a, b) => a - b);
              const lq = q.map(lineOf).sort((a, b) => a - b);
              if (lp[0] === lp[1] || lp[0] !== lq[0] || lp[1] !== lq[1]) continue;
              const third = blocks[3 - i - j];
              drop(lp.flatMap((l) => UNITS[firstLine + l].cells).filter((c) => blockOf(c) === third), m);
            }
          }
        }
      }
    }
  }
  return poss;
}

/**
 * Counts the solutions of the givens by brute force, stopping at `limit`
 * (F2). Givens that already repeat a digit in a unit have 0 solutions.
 */
export function countSolutions(givens, limit = 2) {
  const grid = parseGrid(givens);
  const rows = new Array(9).fill(0);
  const cols = new Array(9).fill(0);
  const blocks = new Array(9).fill(0);
  for (let c = 0; c < 81; c++) {
    const d = grid[c];
    if (!d) continue;
    const m = bit(d);
    const r = rowOf(c), k = colOf(c), b = blockOf(c);
    if ((rows[r] | cols[k] | blocks[b]) & m) return 0;
    rows[r] |= m;
    cols[k] |= m;
    blocks[b] |= m;
  }
  let count = 0;
  const search = () => {
    // Most constrained empty cell first.
    let best = -1, bestMask = 0, bestCount = 10;
    for (let c = 0; c < 81; c++) {
      if (grid[c]) continue;
      const mask = ALL & ~(rows[rowOf(c)] | cols[colOf(c)] | blocks[blockOf(c)]);
      const n = popcount(mask);
      if (n < bestCount) {
        best = c;
        bestMask = mask;
        bestCount = n;
        if (n <= 1) break;
      }
    }
    if (best < 0) {
      count++;
      return count >= limit;
    }
    const r = rowOf(best), k = colOf(best), b = blockOf(best);
    for (let mask = bestMask; mask; mask &= mask - 1) {
      const m = mask & -mask;
      grid[best] = lowestDigit(m);
      rows[r] |= m;
      cols[k] |= m;
      blocks[b] |= m;
      const done = search();
      rows[r] &= ~m;
      cols[k] &= ~m;
      blocks[b] &= ~m;
      grid[best] = 0;
      if (done) return true;
    }
    return false;
  };
  if (limit > 0) search();
  return count;
}
