// Sudoku logic for Sudoku Ladder (PRD 6.1): pure functions without
// dependencies, imported by Node (tests, generator) and by the browser.
//
// The solver follows the phase rule (PRD 4.1.1) and the technique table
// (4.1.2). It takes one move at a time (a placement or an elimination) and
// always takes the first move in the table's order, starting with phase 1:
//   phase 1 remembers only the placed digits: Hidden Singles with walls for
//     one digit at a time (a), Naked Singles in nearly full areas (b) and
//     other Naked Singles (c);
//   phase 2 adds the Snyder notes: singles they reveal, Hidden Pairs and
//     stacked pairs (d);
//   phase 3 writes all candidates and remembers each elimination: singles,
//     pointing and box-line on the candidates, Naked and Hidden Pairs and
//     Triples (e, f) and X-Wing (g).
// The same moves are the hints (F16) and the review after solving (F19).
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

const areaOf = (unit) => ({ type: unit.type, index: unit.index });
const techniqueOf = (tag) => TECHNIQUES.find((t) => t.tags.includes(tag));

/**
 * A placement move. `unit` is the area the single was found in (null for a
 * Naked Single), `areas` the area a hint points to (F17 level 2) and `cells`
 * the cells it points to (level 3).
 */
const placement = (technique, cell, digit, unit, extraTags = [], { phase = 1, letter, noteDigits } = {}) => ({
  kind: "place",
  technique,
  letter: letter ?? techniqueOf(technique).letter,
  phase,
  cell,
  digit,
  unit: unit ? areaOf(unit) : null,
  areas: [areaOf(unit ?? BLOCK_UNIT(cell))],
  cells: [cell],
  tags: [technique, ...extraTags],
  ...(noteDigits ? { noteDigits } : {}),
});

/**
 * An elimination move: one pattern (`cells`, `digits` in `areas`) and the
 * candidates it removes, as `eliminations` [{ cell, digits }] in cell order.
 */
const elimination = (technique, phase, { cells, digits, areas, targets, noteDigits }) => ({
  kind: "eliminate",
  technique,
  letter: techniqueOf(technique).letter,
  phase,
  cells: [...cells].sort((a, b) => a - b),
  digits: [...digits].sort((a, b) => a - b),
  unit: areas[0],
  areas,
  eliminations: [...targets.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([cell, mask]) => ({ cell, digits: maskToDigits(mask) })),
  tags: [technique],
  ...(noteDigits ? { noteDigits } : {}),
});

export function maskToDigits(mask) {
  const out = [];
  for (let d = 1; d <= 9; d++) if (mask & bit(d)) out.push(d);
  return out;
}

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

/** The first phase 1 move in the order of PRD 4.1.2, or null. */
export function findPhase1Move(grid) {
  return findHiddenSingle(grid) ?? findNearFullSingle(grid) ?? findNakedSingle(grid);
}

// ---------------------------------------------------------------------------
// Phase 2 (PRD 4.1.1): the placed digits plus the Snyder notes. A Snyder note
// for X is in a block where X has exactly 2 possible places. "Possible
// places" come from the placed digits and the walls for each digit (pointing
// and box-line, which includes a Snyder pair on one line), repeated until
// nothing changes, and from the three derivations:
//   1. other digits are excluded from a cell outside X's pair, which makes
//      more singles visible (a cell can only hold digits it is a place of);
//   2. Hidden Pair: two digits whose pairs in a block are the same two cells
//      take those cells, so no other digit can stand there;
//   3. stacked pairs: X's pairs in two blocks of one block column lie in the
//      same two columns, so X leaves those columns in the third block (and
//      the same for rows in one block row).

const PEERS = Array.from({ length: 81 }, (_, cell) => {
  const set = new Set([...ROW_UNIT(cell).cells, ...COL_UNIT(cell).cells, ...BLOCK_UNIT(cell).cells]);
  set.delete(cell);
  return [...set];
});

/**
 * The possible places by phase 2 as 81 masks. `elim` (81 masks) are
 * eliminations the solver has already made with derivations 2 and 3; with
 * `derive` the derivations themselves are applied too, until nothing changes.
 */
function phase2Places(grid, { elim = null, derive = true } = {}) {
  const poss = grid.map((_, c) => candidatesOf(grid, c) & ~(elim ? elim[c] : 0));
  let changed = true;
  const drop = (cells, mask) => {
    for (const c of cells) {
      if (poss[c] & mask) {
        poss[c] &= ~mask;
        changed = true;
      }
    }
  };
  while (changed) {
    changed = false;
    // Without the derivations, a box-line wall that only stacked pairs show
    // is left for the stacked-pairs move (row 6), which finds it by name.
    applyWalls(poss, drop, { stacked: derive });
    if (!derive) continue;
    const pairs = snyderPairs(poss);
    for (const p of hiddenPairPatterns(pairs)) drop(p.cells, ALL & ~p.mask);
    for (const p of stackedPairPatterns(pairs)) drop(p.targets, bit(p.digit));
  }
  return poss;
}

/**
 * Walls: pointing in each block and box-line on each line, for every digit.
 * With `stacked: false`, a box-line wall is skipped when the digit's Snyder
 * pairs in the line's two other blocks of the stack lie in the stack's two
 * other lines: that wall is exactly derivation 3 (stacked pairs), which the
 * solver then takes as its own move.
 */
function applyWalls(poss, drop, { stacked = true } = {}) {
  const placesIn = (cells, m) => cells.filter((c) => poss[c] & m);
  for (let digit = 1; digit <= 9; digit++) {
    const m = bit(digit);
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
      if (!places.every((c) => blockOf(c) === b)) continue;
      if (!stacked && isStackedWall(poss, m, line, b)) continue;
      drop(UNITS[b].cells.filter((c) => !line.cells.includes(c)), m);
    }
  }
}

/** True when the box-line wall of `line` into block `b` is what two stacked Snyder pairs show. */
function isStackedWall(poss, m, line, b) {
  const lineOf = line.type === "col" ? colOf : rowOf;
  const others = line.type === "col"
    ? [b % 3, b % 3 + 3, b % 3 + 6].filter((x) => x !== b)
    : [b - (b % 3), b - (b % 3) + 1, b - (b % 3) + 2].filter((x) => x !== b);
  return others.every((o) => {
    const places = UNITS[o].cells.filter((c) => poss[c] & m);
    if (places.length !== 2) return false;
    const lines = places.map(lineOf);
    return lines[0] !== lines[1] && !lines.includes(line.index);
  });
}

/** pairs[digit][block] = the two cells of the digit's Snyder note in the block, or null. */
function snyderPairs(poss) {
  const pairs = [null];
  for (let digit = 1; digit <= 9; digit++) {
    pairs.push(range9.map((b) => {
      const places = UNITS[b].cells.filter((c) => poss[c] & bit(digit));
      return places.length === 2 ? places : null;
    }));
  }
  return pairs;
}

/** Derivation 2: two digits with the same pair in a block, in block and digit order. */
function hiddenPairPatterns(pairs) {
  const out = [];
  for (let b = 0; b < 9; b++) {
    for (let x = 1; x <= 9; x++) {
      const px = pairs[x][b];
      if (!px) continue;
      for (let y = x + 1; y <= 9; y++) {
        const py = pairs[y][b];
        if (py && py[0] === px[0] && py[1] === px[1]) out.push({ block: b, digits: [x, y], cells: px, mask: bit(x) | bit(y) });
      }
    }
  }
  return out;
}

/**
 * Derivation 3: a digit's pairs in two blocks of one block column in the same
 * two columns (then rows in one block row). `targets` are the cells of those
 * lines in the third block.
 */
function stackedPairPatterns(pairs) {
  const out = [];
  for (let digit = 1; digit <= 9; digit++) {
    for (const [stackOf, lineOf, firstLine, lineType] of [
      [(k) => [k, k + 3, k + 6], colOf, 18, "col"],
      [(k) => [3 * k, 3 * k + 1, 3 * k + 2], rowOf, 9, "row"],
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
            out.push({
              digit,
              blocks: [blocks[i], blocks[j]],
              lines: lp.map((l) => ({ type: lineType, index: l })),
              cells: [...p, ...q],
              targets: lp.flatMap((l) => UNITS[firstLine + l].cells).filter((c) => blockOf(c) === third),
            });
          }
        }
      }
    }
  }
  return out;
}

/**
 * The possible places of every digit by phase 2 of the phase rule, from the
 * placed digits alone: walls and all three derivations, repeated until
 * nothing changes. This is what the Snyder check (F8) compares notes with.
 * Returns 81 masks (bit 0 = digit 1): the digits that can still stand in
 * each empty cell. A filled cell has 0.
 */
export function snyderPlaces(givens) {
  return phase2Places(parseGrid(givens));
}

/**
 * The first phase 2 move (rows 4–6 of PRD 4.1.2), or null. `elim2` are the
 * eliminations earlier phase 2 moves made (81 masks): they are facts that the
 * placed digits and the notes always give again, so the solver keeps them
 * instead of finding the same pattern twice.
 *
 * Row 4 looks for singles with the walls and derivation 1 only: a digit with
 * one place in a block, row or column (digits 1–9, then the units in scan
 * order), then a cell with one digit (reading order). Rows 5 and 6 are the
 * derivations that remove possibilities. `noteDigits` says which digits need
 * Snyder notes to see the move (the hint names them first, F16).
 */
export function findPhase2Move(grid, elim2 = null) {
  const poss = phase2Places(grid, { elim: elim2, derive: false });
  for (let digit = 1; digit <= 9; digit++) {
    for (const unit of UNITS) {
      if (unitHas(grid, unit, digit)) continue;
      const places = unit.cells.filter((c) => poss[c] & bit(digit));
      if (places.length === 1) {
        return placement("snyder-single", places[0], digit, unit, [], { phase: 2, noteDigits: [digit] });
      }
    }
  }
  for (let cell = 0; cell < 81; cell++) {
    if (grid[cell] || popcount(poss[cell]) !== 1) continue;
    const digit = lowestDigit(poss[cell]);
    const excluded = maskToDigits(candidatesOf(grid, cell) & ~poss[cell]);
    return placement("snyder-single", cell, digit, null, [], { phase: 2, noteDigits: excluded });
  }

  const pairs = snyderPairs(poss);
  for (const p of hiddenPairPatterns(pairs)) {
    const targets = new Map();
    for (const c of p.cells) if (poss[c] & ~p.mask) targets.set(c, poss[c] & ~p.mask);
    if (targets.size) {
      return elimination("snyder-hidden-pair", 2, {
        cells: p.cells, digits: p.digits, areas: [areaOf(UNITS[p.block])], targets, noteDigits: p.digits,
      });
    }
  }
  for (const p of stackedPairPatterns(pairs)) {
    const targets = new Map();
    for (const c of p.targets) if (poss[c] & bit(p.digit)) targets.set(c, bit(p.digit));
    if (targets.size) {
      return elimination("snyder-stacked-pairs", 2, {
        cells: p.cells, digits: [p.digit], areas: p.blocks.map((b) => areaOf(UNITS[b])), targets, noteDigits: [p.digit],
      });
    }
  }
  return null;
}

// ---------------------------------------------------------------------------
// Phase 3 (PRD 4.1.1): all candidates of the empty cells are written from the
// placed digits, and every elimination is remembered. `cands` is 81 masks.

/** All candidates from the placed digits: what phase 3 (and F10) writes. */
export function fullCandidates(grid) {
  return grid.map((_, c) => candidatesOf(grid, c));
}

const placesOf = (cands, cells, m) => cells.filter((c) => cands[c] & m);

export function findCandidateSingle(grid, cands) {
  for (let digit = 1; digit <= 9; digit++) {
    for (const unit of UNITS) {
      if (unitHas(grid, unit, digit)) continue;
      const places = placesOf(cands, unit.cells, bit(digit));
      if (places.length === 1) return placement("candidate-single", places[0], digit, unit, [], { phase: 3, letter: "a" });
    }
  }
  for (let cell = 0; cell < 81; cell++) {
    if (!grid[cell] && popcount(cands[cell]) === 1) {
      return placement("candidate-single", cell, lowestDigit(cands[cell]), null, [], { phase: 3, letter: "c" });
    }
  }
  return null;
}

const targetsOf = (cands, cells, mask) => {
  const targets = new Map();
  for (const c of cells) if (cands[c] & mask) targets.set(c, cands[c] & mask);
  return targets;
};

/** Row 8: pointing in each block, then box-line on each row and column. */
export function findCandidateWalls(cands) {
  for (let digit = 1; digit <= 9; digit++) {
    const m = bit(digit);
    for (let b = 0; b < 9; b++) {
      const places = placesOf(cands, UNITS[b].cells, m);
      if (places.length < 2) continue;
      for (const lineUnit of [ROW_UNIT, COL_UNIT]) {
        const line = lineUnit(places[0]);
        if (!places.every((c) => line.cells.includes(c))) continue;
        const targets = targetsOf(cands, line.cells.filter((c) => blockOf(c) !== b), m);
        if (targets.size) {
          return elimination("pointing", 3, { cells: places, digits: [digit], areas: [areaOf(UNITS[b]), areaOf(line)], targets });
        }
      }
    }
  }
  for (let digit = 1; digit <= 9; digit++) {
    const m = bit(digit);
    for (let u = 9; u < 27; u++) {
      const line = UNITS[u];
      const places = placesOf(cands, line.cells, m);
      if (places.length < 2) continue;
      const b = blockOf(places[0]);
      if (!places.every((c) => blockOf(c) === b)) continue;
      const targets = targetsOf(cands, UNITS[b].cells.filter((c) => !line.cells.includes(c)), m);
      if (targets.size) {
        return elimination("box-line", 3, { cells: places, digits: [digit], areas: [areaOf(line), areaOf(UNITS[b])], targets });
      }
    }
  }
  return null;
}

/** k-element subsets of a list, in order. */
function subsets(list, k, start = 0, acc = [], out = []) {
  if (acc.length === k) {
    out.push(acc.slice());
    return out;
  }
  for (let i = start; i < list.length; i++) {
    acc.push(list[i]);
    subsets(list, k, i + 1, acc, out);
    acc.pop();
  }
  return out;
}

/** Row 9: Naked Pair (all units), then Naked Triple. */
export function findNakedSubset(cands) {
  for (const [size, technique] of [[2, "naked-pair"], [3, "naked-triple"]]) {
    for (const unit of UNITS) {
      const open = unit.cells.filter((c) => cands[c] && popcount(cands[c]) <= size && popcount(cands[c]) >= 2);
      for (const set of subsets(open, size)) {
        const mask = set.reduce((m, c) => m | cands[c], 0);
        if (popcount(mask) !== size) continue;
        const targets = targetsOf(cands, unit.cells.filter((c) => !set.includes(c)), mask);
        if (targets.size) {
          return elimination(technique, 3, { cells: set, digits: maskToDigits(mask), areas: [areaOf(unit)], targets });
        }
      }
    }
  }
  return null;
}

/** Row 10: Hidden Pair (all units), then Hidden Triple. */
export function findHiddenSubset(grid, cands) {
  for (const [size, technique] of [[2, "hidden-pair"], [3, "hidden-triple"]]) {
    for (const unit of UNITS) {
      const digits = [];
      for (let d = 1; d <= 9; d++) {
        if (unitHas(grid, unit, d)) continue;
        const n = placesOf(cands, unit.cells, bit(d)).length;
        if (n >= 2 && n <= size) digits.push(d);
      }
      for (const set of subsets(digits, size)) {
        const mask = set.reduce((m, d) => m | bit(d), 0);
        const cells = placesOf(cands, unit.cells, mask);
        if (cells.length !== size) continue;
        const targets = targetsOf(cands, cells, ALL & ~mask);
        if (targets.size) {
          return elimination(technique, 3, { cells, digits: set, areas: [areaOf(unit)], targets });
        }
      }
    }
  }
  return null;
}

/** Row 11: X-Wing, base in two rows (then two columns), eliminations in the other lines. */
export function findXWing(cands) {
  for (const [base, cross, lineOf] of [[9, 18, colOf], [18, 9, rowOf]]) {
    for (let digit = 1; digit <= 9; digit++) {
      const m = bit(digit);
      const lines = [];
      for (let i = 0; i < 9; i++) {
        const places = placesOf(cands, UNITS[base + i].cells, m);
        if (places.length === 2) lines.push({ i, places, cross: places.map(lineOf) });
      }
      for (const [p, q] of subsets(lines, 2)) {
        if (p.cross[0] !== q.cross[0] || p.cross[1] !== q.cross[1]) continue;
        const corners = [...p.places, ...q.places];
        const others = p.cross.flatMap((k) => UNITS[cross + k].cells).filter((c) => !corners.includes(c));
        const targets = targetsOf(cands, others, m);
        if (targets.size) {
          return elimination("x-wing", 3, {
            cells: corners, digits: [digit], areas: [areaOf(UNITS[base + p.i]), areaOf(UNITS[base + q.i])], targets,
          });
        }
      }
    }
  }
  return null;
}

/** The first phase 3 move (rows 7–11 of PRD 4.1.2) on the candidates, or null. */
export function findPhase3Move(grid, cands) {
  return (
    findCandidateSingle(grid, cands) ??
    findCandidateWalls(cands) ??
    findNakedSubset(cands) ??
    findHiddenSubset(grid, cands) ??
    findXWing(cands)
  );
}

// ---------------------------------------------------------------------------
// Solving

/**
 * What the solver remembers besides the placed digits: the eliminations of
 * phase 2 (`elim2`) and, once phase 3 is reached, the candidates (`cands`).
 */
export function newMemory() {
  return { elim2: new Array(81).fill(0), cands: null };
}

/**
 * The first move in the order of PRD 4.1.2, or null. A move from a higher
 * phase is only taken when no lower phase has one. Phase 3 writes all
 * candidates into `memory` the first time it is needed.
 */
export function findMove(grid, memory = newMemory()) {
  const move = findPhase1Move(grid) ?? findPhase2Move(grid, memory.elim2);
  if (move) return move;
  if (!memory.cands) memory.cands = fullCandidates(grid);
  return findPhase3Move(grid, memory.cands);
}

/** Applies a move to the grid and the memory (a placement also clears the digit from its peers' candidates). */
export function applyMove(grid, memory, move) {
  if (move.kind === "place") {
    grid[move.cell] = move.digit;
    memory.elim2[move.cell] = 0;
    if (memory.cands) {
      memory.cands[move.cell] = 0;
      for (const p of PEERS[move.cell]) memory.cands[p] &= ~bit(move.digit);
    }
    return;
  }
  for (const { cell, digits } of move.eliminations) {
    const mask = digits.reduce((m, d) => m | bit(d), 0);
    // Phase 2 records what is ruled out; phase 3 removes candidates.
    if (move.phase === 2) memory.elim2[cell] |= mask;
    else memory.cands[cell] &= ~mask;
  }
}

/**
 * Solves from the givens one move at a time (PRD 4.1.1), always taking the
 * first move in the order of 4.1.2. Returns the moves, the final grid and
 * whether it is solved. A solver that gets stuck stops: it never guesses.
 */
export function solve(givens) {
  const grid = parseGrid(givens);
  const memory = newMemory();
  const moves = [];
  for (;;) {
    if (!grid.includes(0)) return { solved: true, grid, moves };
    const move = findMove(grid, memory);
    if (!move) return { solved: false, grid, moves };
    applyMove(grid, memory, move);
    moves.push(move);
  }
}

/**
 * Rates a puzzle by the phase rule (PRD 4.1.1) and returns the fields of the
 * data model (6.3): `solution`, `phase`, `phase_breaks`, `techniques` and
 * `steps`, plus `solved` and the `moves` themselves (for the review after
 * solving, F19).
 *
 * A puzzle the solver cannot finish with a–g is "outside the ladder" (F6):
 * `phase: null` and `solution: null`.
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
