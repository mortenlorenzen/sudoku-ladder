# Chapter 5. Generation I: building blocks

> **In this chapter:** the four parts every Sudoku generator is made of, with working JavaScript for each: a random number source, a full-grid maker, a uniqueness checker and a human-like rater. Chapter 6 combines them into strategies.

## 5.1 The anatomy of a generator

Every generator in this book, from a 50-line script to a commercial puzzle factory, is assembled from the same parts.

```mermaid
flowchart LR
    P[Seeded PRNG] --> F[Full-grid maker]
    F --> C[Clue selector<br/>dig / build / pattern]
    C --> U{Unique?}
    U -->|no| C
    U -->|yes| R[Human-like rater]
    R --> T{On target?}
    T -->|no| C
    T -->|yes| B[(Puzzle bank)]
```

| Part | Job | Typical cost per call (Sudoku Ladder, Node 22, laptop) |
|---|---|---|
| Seeded PRNG | Reproducible randomness | nanoseconds |
| Full-grid maker | A random valid 9×9 solution | about 0.04 ms |
| Uniqueness checker | Count solutions, stop at 2 | about 0.2 ms on a bank puzzle |
| Human-like rater | Solve with techniques, record the trace | about 2.5 ms on a bank puzzle |
| Clue selector | Decide which digits to show | the strategy; calls the two above many times |

*Timings are our own measurements on the Sudoku Ladder code, averaged over its 900-puzzle bank. They show the order of magnitude, not a benchmark.*

The pattern is clear: **the rater is the expensive part**, more than ten times the uniqueness check. Strategies that call the rater after every clue removal are slower than ones that only rate the finished puzzle, but they can steer towards a target (Chapter 6).

## 5.2 Representing the grid

Two representations dominate.

| Representation | Example | Good for |
|---|---|---|
| 81-character string | `530070000600195000…` | Storage, sharing in URLs, comparing puzzles, test fixtures |
| Array of 81 integers + bitmasks | `grid[c]`, `rows[r] \|= 1 << (d-1)` | Fast solving: a 9-bit mask per unit says which digits are used |

Bitmasks make the core operations one instruction each:

```js
const bit = (d) => 1 << (d - 1);           // digit 1..9 -> bit 0..8
const ALL = 0x1ff;                          // all nine digits
// Candidates of cell c: digits not used in its row, column or block.
const candidates = ALL & ~(rows[r] | cols[c] | blocks[b]);
// Number of candidates: population count of the mask.
const popcount = (m) => { let n = 0; while (m) { m &= m - 1; n++; } return n; };
```

Cell index, row, column and block are related by simple arithmetic:

```js
const rowOf = (cell) => Math.floor(cell / 9);
const colOf = (cell) => cell % 9;
const blockOf = (cell) => Math.floor(rowOf(cell) / 3) * 3 + Math.floor(colOf(cell) / 3);
```

## 5.3 Reproducible randomness

A puzzle bank should be **reproducible**: the same seed gives the same puzzles, byte for byte. That makes bugs traceable, lets tests regenerate a sample, and means puzzle IDs stay stable. Sudoku Ladder uses *mulberry32*, a tiny 32-bit generator:

```js
export function prng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;   // float in [0, 1)
  };
}
```

`Math.random()` is fine for an endless in-app generator, but not for a committed bank.

## 5.4 Making a full grid

There are three common ways to get a random solution grid.

| Method | Idea | Speed | Reaches every grid? | Distribution |
|---|---|---|---|---|
| **Randomised backtracking** | Fill cells in order, try digits in random order, back up on dead ends | Very fast (≈0.04 ms) | Yes | Not exactly uniform, but varied |
| **Pattern + symmetry shuffle** | Start from a formula grid, apply random symmetry operations | Fastest | No: only grids equivalent to the seed | Uniform within one equivalence class |
| **Markov chain / exact sampling** | Random walk over grids, or count-based sampling | Slow, complex | Yes | (Close to) uniform |

### Randomised backtracking

This is what Sudoku Ladder does, and what most generators do:

```js
export function randomSolution(rand) {
  const grid = new Array(81).fill(0);
  const ok = (cell, d) => {
    const r = Math.floor(cell / 9), c = cell % 9;
    const br = r - (r % 3), bc = c - (c % 3);
    for (let i = 0; i < 9; i++) {
      if (grid[r * 9 + i] === d || grid[i * 9 + c] === d) return false;
      if (grid[(br + Math.floor(i / 3)) * 9 + bc + (i % 3)] === d) return false;
    }
    return true;
  };
  const fill = (cell) => {
    if (cell === 81) return true;
    for (const d of shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rand)) {
      if (!ok(cell, d)) continue;
      grid[cell] = d;
      if (fill(cell + 1)) return true;
    }
    grid[cell] = 0;
    return false;
  };
  fill(0);
  return grid;
}
```

Filling cells in reading order works because a 9×9 Sudoku has so many solutions that dead ends are shallow. For larger grids (16×16 and up), fill the most constrained cell first.

### Pattern + symmetry shuffle

A valid grid can be written with one formula:

```js
// Base grid: value at (r, c) is ((r * 3 + Math.floor(r / 3) + c) % 9) + 1
const base = (r, c) => ((r * 3 + Math.floor(r / 3) + c) % 9) + 1;
```

Then apply random relabelling, band and stack swaps, row and column swaps within bands and stacks, and a random transpose (Chapter 3.2). The result looks random but belongs to a single equivalence class. That is acceptable for a casual app, but it limits variety in a way expert players may notice over time. **Prefer backtracking for the grid, and use the symmetry shuffle to disguise finished puzzles.**

## 5.5 Checking uniqueness

The uniqueness checker answers one question: does this set of givens have exactly one solution? It solves by search and stops as soon as it has found two.

```js
export function countSolutions(givens, limit = 2) {
  const grid = parseGrid(givens);
  const rows = new Array(9).fill(0), cols = new Array(9).fill(0), blocks = new Array(9).fill(0);
  for (let c = 0; c < 81; c++) {
    const d = grid[c];
    if (!d) continue;
    const m = bit(d), r = rowOf(c), k = colOf(c), b = blockOf(c);
    if ((rows[r] | cols[k] | blocks[b]) & m) return 0;   // givens already conflict
    rows[r] |= m; cols[k] |= m; blocks[b] |= m;
  }
  let count = 0;
  const search = () => {
    // Most constrained empty cell first (the "minimum remaining values" rule).
    let best = -1, bestMask = 0, bestCount = 10;
    for (let c = 0; c < 81; c++) {
      if (grid[c]) continue;
      const mask = ALL & ~(rows[rowOf(c)] | cols[colOf(c)] | blocks[blockOf(c)]);
      const n = popcount(mask);
      if (n < bestCount) { best = c; bestMask = mask; bestCount = n; if (n <= 1) break; }
    }
    if (best < 0) return ++count >= limit;              // grid full: one more solution
    const r = rowOf(best), k = colOf(best), b = blockOf(best);
    for (let mask = bestMask; mask; mask &= mask - 1) {
      const m = mask & -mask;                            // lowest remaining digit
      grid[best] = lowestDigit(m);
      rows[r] |= m; cols[k] |= m; blocks[b] |= m;
      const done = search();
      rows[r] &= ~m; cols[k] &= ~m; blocks[b] &= ~m;
      grid[best] = 0;
      if (done) return true;
    }
    return false;
  };
  if (limit > 0) search();
  return count;
}
```

*Excerpt from `js/sudoku.js` in this repository.*

Three design choices make this fast and safe:

| Choice | Why |
|---|---|
| Stop at `limit = 2` | We only need to know "one" or "more than one" |
| Most constrained cell first | Cells with one candidate are forced, so most of the work is propagation |
| A separate function from the rater | The rater must never guess; the counter is allowed to. Keeping them apart keeps "no guessing in the solver" true |


### A compact exact-cover solver

For readers who want the exact-cover route (Chapter 3.5), here is a short Algorithm X for Sudoku that uses sets instead of linked lists. It is slower than DLX but shows the idea in a few lines, and it counts solutions just like `countSolutions()`.

```js
// Columns: 0..80 cell filled, 81..161 row-digit, 162..242 col-digit, 243..323 block-digit.
function rowsOf(r, c, d) {
  const b = Math.floor(r / 3) * 3 + Math.floor(c / 3);
  return [r * 9 + c, 81 + r * 9 + (d - 1), 162 + c * 9 + (d - 1), 243 + b * 9 + (d - 1)];
}

export function countByExactCover(givens, limit = 2) {
  const X = new Map();                       // column -> Set of option ids
  const Y = new Map();                       // option id -> its 4 columns
  for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) for (let d = 1; d <= 9; d++) {
    const id = (r * 9 + c) * 9 + (d - 1);
    Y.set(id, rowsOf(r, c, d));
  }
  for (let col = 0; col < 324; col++) X.set(col, new Set());
  for (const [id, cols] of Y) for (const col of cols) X.get(col).add(id);

  const select = (id) => {                   // remove all columns of id and conflicting options
    const removed = [];
    for (const j of Y.get(id)) {
      for (const i of X.get(j)) for (const k of Y.get(i)) if (k !== j) X.get(k).delete(i);
      removed.push([j, X.get(j)]);
      X.delete(j);
    }
    return removed;
  };
  const deselect = (id, removed) => {
    for (const [j, set] of removed.reverse()) {
      X.set(j, set);
      for (const i of set) for (const k of Y.get(i)) if (k !== j) X.get(k).add(i);
    }
  };
  for (let cell = 0; cell < 81; cell++) {    // apply the givens
    const d = Number(givens[cell]) || 0;
    if (d) select(cell * 9 + (d - 1));
  }
  let count = 0;
  const search = () => {
    if (X.size === 0) return ++count >= limit;
    let best = null;                         // column with fewest options (Knuth's S heuristic)
    for (const [col, set] of X) if (!best || set.size < X.get(best).size) best = col;
    for (const id of [...X.get(best)]) {
      const removed = select(id);
      const done = search();
      deselect(id, removed);
      if (done) return true;
    }
    return false;
  };
  search();
  return count;
}
```

*An illustration in the style of well-known compact Algorithm X implementations; not part of the Sudoku Ladder code. Givens that conflict with each other are not detected here; check them first.*

### Alternatives

| Checker | When to use it |
|---|---|
| Bitmask backtracking with MRV (above) | 9×9, simple code, fast enough |
| Knuth's DLX | Elegant, very fast, good for variants and larger grids [Knuth 2000] |
| SAT solver with a blocking clause | Exotic constraints; add the found solution as a forbidden clause and ask for another |
| Specialised solvers (e.g. tdoku) | Mass generation where milliseconds add up [tdoku] |

A useful shortcut: if the **human-like rater finishes** a puzzle, the puzzle is unique. Every move of a sound technique is forced by the givens, so any solution must contain it. Sudoku Ladder's rater relies on this, and a test re-checks it with the brute-force counter.

## 5.6 The human-like rater

The rater is a solver that only knows named techniques. Its loop is simple:

```js
function solveLikeAHuman(givens, techniques) {
  const state = start(givens);
  const trace = [];
  while (!state.solved) {
    const move = techniques.map((find) => find(state)).find(Boolean); // first technique that applies
    if (!move) return { solved: false, trace };                        // stuck: never guess
    apply(state, move);
    trace.push(move);
  }
  return { solved: true, trace };
}
```

Everything interesting lives in two choices:

1. **The technique list and its order.** The order should mirror how the target players think: easiest and most natural first.
2. **What the solver remembers.** A solver with full candidates sees everything; one that only knows placed digits sees much less. Chapter 9 shows how Sudoku Ladder models three levels of memory.

From the trace, every metric in Chapter 7 can be computed: the hardest technique, the sum of costs, the number of bottlenecks, the number of open moves at each step.

### Finders for the basic techniques

Two finders show the style. A Hidden Single looks for a digit that fits only one cell in a unit:

```js
function findHiddenSingle(grid) {
  for (const unit of UNITS) {                       // 27 units: blocks, rows, columns
    for (let d = 1; d <= 9; d++) {
      if (unit.cells.some((c) => grid[c] === d)) continue;   // already placed
      const places = unit.cells.filter((c) => !grid[c] && (candidatesOf(grid, c) & bit(d)));
      if (places.length === 1) return { kind: "place", cell: places[0], digit: d, tag: "hidden-single" };
    }
  }
  return null;
}
```

A Naked Single looks for a cell with exactly one candidate:

```js
function findNakedSingle(grid) {
  for (let c = 0; c < 81; c++) {
    if (grid[c]) continue;
    const m = candidatesOf(grid, c);
    if (popcount(m) === 1) return { kind: "place", cell: c, digit: lowestDigit(m), tag: "naked-single" };
  }
  return null;
}
```

*Simplified from `js/sudoku.js`. The real code also handles walls, notes and the order of units.*

## 5.7 Storing puzzles

A bank entry should carry everything the app and the tests need, so the browser never has to rate puzzles on load. Sudoku Ladder's format:

```json
{
  "id": "p0001",
  "givens": "530070000600195000098000060800060003400803001700020006060000280000419005000080079",
  "solution": "534678912672195348198342567859761423426853791713924856961537284287419635345286179",
  "phase": 1,
  "phase_breaks": 0,
  "techniques": ["hidden-single"],
  "steps": 51
}
```

Good practice for banks:

| Practice | Why |
|---|---|
| Stable IDs that never change | Saved progress keeps pointing at the right puzzle |
| Append-only growth | Regenerating does not reshuffle old puzzles |
| A test that re-rates the whole bank | If the solver changes, the test fails until the bank is regenerated or the change is deliberate |
| De-duplication, ideally up to symmetry | Two symmetric copies of one puzzle feel like a repeat; compare a canonical form |
| One JSON object per line | Diffs show whole puzzles |

## 5.8 Key points

- Every generator has four parts: **PRNG, grid maker, uniqueness checker, human-like rater**.
- Randomised backtracking makes a full grid in well under a millisecond.
- The uniqueness checker may guess; the rater must not. Keep them separate.
- The rater is the most expensive part and the most important: it is where "feel" is measured.
- Seed everything and store the rating with the puzzle.
