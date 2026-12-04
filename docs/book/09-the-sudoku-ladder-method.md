# Chapter 9. The Sudoku Ladder method

> **In this chapter:** how the generator and rater in this repository work, what they produce (measured on the 900-puzzle bank and in new experiments), and how the method compares with the established approaches from Chapters 6 and 7. The chapter ends with strengths, weaknesses and a prioritised list of improvements.

All numbers in this chapter come from the code in this repository (`js/sudoku.js`, `scripts/generate-puzzles.mjs`, `data/puzzles.json`) and the experiment scripts in [`tools/`](tools/). Where a number comes from an experiment rather than from the committed bank, it says so.

## 9.1 The idea in one sentence

> **Rate a puzzle by how much the solver must write down, not by the hardest technique it needs.**

Most apps answer "what is the hardest technique?" Sudoku Ladder answers "how much notation does this puzzle need, if I solve it the way experienced solvers do: scan first, Snyder notes when stuck, full candidates last?" [PRD 1.2].

| | Difficulty (other apps) | Progression (Sudoku Ladder) |
|---|---|---|
| Question | Which is the hardest technique the puzzle needs? | How much notation does it need with my method? |
| Scale | Easy → Medium → Hard → Expert | Phase 1: no notes → Phase 2: Snyder notes → Phase 3: full candidates |
| Measures | The puzzle | The way the player solves |
| Tells the player | Whether they can do it | What they are training and what the next step is |

The PRD gives a sharp example. Three puzzles that a typical app would all call "Medium", because each needs one technique of the same tier, land in three different phases:

| The puzzle needs … | Typical app | Sudoku Ladder | Why |
|---|---|---|---|
| a Pointing Pair | Medium | **Phase 1** | Seen as an "invisible wall" without writing anything, when used to place the same digit |
| a Hidden Pair in a block | Medium | **Phase 2** | Appears when two cells share the same two Snyder notes |
| a Naked Pair | Medium | **Phase 3** | Needs full candidates in the cells |

## 9.2 The rater: a solver that models memory

The rater (`rate()` in `js/sudoku.js`) is a human-like solver in the sense of Chapter 4, with one unusual design decision: **each phase is defined by what the solver is allowed to remember**, not by which techniques it knows.

| Phase | What the solver remembers | What it can derive | Notation for a human |
|---|---|---|---|
| **1** | Placed digits only. While scanning digit X it may build "walls" for X (pointing and box-line), but **forgets them when it moves on to the next digit** | Hidden Singles (with walls for the same digit), Naked Singles from placed digits | None |
| **2** | Placed digits + Snyder notes (a digit with exactly two places in a block) | Singles that only the notes reveal; Hidden Pairs in blocks shown by two identical Snyder pairs; stacked pairs (a box-shaped X-Wing); Snyder pairs on one line act as walls that are *not* forgotten | Snyder notes in corners |
| **3** | Full candidates, and every elimination made | Singles, pointing and box-line on candidates; Naked and Hidden Pairs and Triples; X-Wing | Full candidates |

The forgetting rule in phase 1 is a deliberate model of working memory: a human scanning for 7s can use a mental wall for 7, but does not carry a list of walls for every digit around the grid.

### The technique order

At every step the solver takes the **first** move in this fixed order and starts again from the top. A move from a higher phase is used only when no lower phase has one.

| # | Tag | Technique | Letter | Phase | Move |
|---|---|---|---|---|---|
| 1 | `hidden-single` | Hidden Single by scanning, possibly with walls for the same digit | a | 1 | place |
| 2 | `near-full-single` | Naked Single in a cell whose row, column or block has 1–3 empty cells | b | 1 | place |
| 3 | `naked-single` | Other Naked Singles | c | 1 | place |
| 4 | `snyder-single` | Single that only Snyder notes reveal | d | 2 | place |
| 5 | `snyder-hidden-pair` | Hidden Pair in a block, shown by two identical Snyder pairs | d | 2 | eliminate |
| 6 | `snyder-stacked-pairs` | Stacked Snyder pairs | d | 2 | eliminate |
| 7 | `candidate-single` | Naked or Hidden Single on full candidates | a / c | 3 | place |
| 8 | `pointing` / `box-line` | Pointing and box-line on candidates | a | 3 | eliminate |
| 9 | `naked-pair` / `naked-triple` | Naked Pair / Triple | e | 3 | eliminate |
| 10 | `hidden-pair` / `hidden-triple` | Hidden Pair / Triple | f | 3 | eliminate |
| 11 | `x-wing` | X-Wing | g | 3 | eliminate |

*From PRD 4.1.2, implemented in `findMove()`.*

```mermaid
flowchart TD
    S[Current grid + memory] --> P1{Phase 1 move?<br/>a, b, c}
    P1 -->|yes| M[Apply move, record it]
    P1 -->|no| P2{Phase 2 move?<br/>Snyder single, Hidden Pair, stacked pairs}
    P2 -->|yes| M
    P2 -->|no| F[Write full candidates once]
    F --> P3{Phase 3 move?<br/>singles, walls, pairs, triples, X-Wing}
    P3 -->|yes| M
    P3 -->|no| X[Stuck: outside the ladder]
    M --> D{Solved?}
    D -->|no| S
    D -->|yes| R[phase = highest phase used<br/>phase_breaks = moves from that phase<br/>steps = all moves]
```

### Three numbers per puzzle

| Field | Definition | Range in the bank |
|---|---|---|
| `phase` | Highest phase used. Equivalent to "the lowest phase that can finish the puzzle" | 1, 2, 3 |
| `phase_breaks` | Moves taken from the puzzle's own phase (always 0 in phase 1). Each is a *breakthrough*: no lower phase had a move | 0–19 |
| `steps` | All moves, placements and eliminations | 47–72 |
| `techniques` | Tags used, in table order | 1–8 tags |

`phase_breaks` turns three phases into a finer ladder: "Phase 2 · 1 breakthrough" sits below "Phase 2 · 5 breakthroughs".

### One solver, three uses

The same `findMove()` drives the rating at build time, the four-level **hints** in the browser and the **step-by-step review** after a solve. So the rating, the hints and the review can never disagree [PRD 6.2].

## 9.3 The generator

The generator (`scripts/generate-puzzles.mjs`) is a **rated digging generator with a final exact-phase test**, in the terms of Chapter 6.

```mermaid
flowchart TD
    A["Seeded PRNG per phase<br/>(mulberry32, seed 20261130 + phase offset)"] --> B[Random full grid<br/>randomised backtracking]
    B --> C{Phase 1?}
    C -->|yes| D[Clue target drawn uniformly 22-34]
    C -->|no| E[Clue target 0: dig as far as possible]
    D --> F
    E --> F["Dig cells in random order.<br/>Keep a removal only if<br/>(1) still unique and<br/>(2) solver finishes in phase ≤ target"]
    F --> G{Final phase = target<br/>and not a duplicate?}
    G -->|no| B
    G -->|yes| H[Append to bank with id, solution,<br/>phase, phase_breaks, techniques, steps]
    H --> I{300 in this phase?}
    I -->|no| B
    I -->|yes| J[Next phase]
```

| Design choice | What it does | Why |
|---|---|---|
| Rated digging with a **ceiling** (phase ≤ target) | Never digs past the target phase | Avoids wasting work on puzzles that will be rejected; never produces "outside the ladder" puzzles |
| Final **exact** test | Keeps only puzzles that end in the target phase | Gives 300 puzzles per phase |
| Clue target 22–34 in phase 1 | Fewer clues give walls and Naked Singles more chances | Makes tag filters useful (Pointing, Box-Line, Naked Single appear) |
| Dig to the bottom in phases 2–3 | Phase 1 rarely gets stuck with many clues | Higher phases need few clues |
| One PRNG per phase | Phases can be regenerated independently | Phase 1 stays byte-identical when phases 2–3 are added |
| Append-only bank, stable IDs | Saved progress keeps matching | Bank can grow without breaking users |
| PRD example as `p0001` | Fixed anchor puzzle | Tests and docs refer to a known puzzle |
| Time limit 30 minutes | Writes what it has if the target is not reached | Bounded build time (actual: about 3½ minutes) |
| Bank test re-rates every puzzle | Fails if the solver and the bank disagree | The bank can never drift from the solver |

## 9.4 What the generator produces

### The bank at a glance

| | Phase 1 | Phase 2 | Phase 3 |
|---|---|---|---|
| Puzzles | 300 | 300 | 300 |
| Givens, median (range) | 28 (22–34) | 24 (22–27) | 25 (22–28) |
| Steps, median (range) | 53 (47–59) | 57 (54–62) | 62 (56–72) |
| `phase_breaks`, median (range) | 0 | 2 (1–7) | 5 (2–19) |
| Minimal puzzles (no clue removable) | 60 (20%) | 235 (78%) | 247 (82%) |

![Clue distribution](figures/fig-9-1-clue-distribution.svg)

*Figure 9.1. Clue counts by phase. Phase 1 is spread evenly over the 22–34 target. Phases 2 and 3 are dug to the bottom and cluster at 23–26 givens, just like random minimal puzzles.*

### Technique tags

| Tag | Phase 1 | Phase 2 | Phase 3 |
|---|---|---|---|
| `hidden-single` | 300 | 300 | 300 |
| `near-full-single` | 48 | 171 | 169 |
| `naked-single` | 39 | 130 | 127 |
| `pointing` (wall or move) | 30 | 100 | 267 |
| `box-line` (wall or move) | 27 | 61 | 174 |
| `snyder-single` | – | 300 | 112 |
| `snyder-hidden-pair` | – | 142 | 131 |
| `snyder-stacked-pairs` | – | 17 | 66 |
| `candidate-single` | – | – | 300 |
| `naked-pair` | – | – | 228 |
| `naked-triple` | – | – | 99 |
| `hidden-pair` | – | – | 30 |
| `hidden-triple` | – | – | 11 |
| `x-wing` | – | – | 23 |

Phase 3 is dominated by Naked Pairs (76%) and Naked Triples (33%). X-Wing appears in 23 puzzles (8%), Hidden Triples in 11.

### Breakthroughs

![Breakthroughs per puzzle](figures/fig-9-5-breaks.svg)

*Figure 9.2. Phase 2 puzzles usually need 1–3 Snyder breakthroughs (42% need exactly one). Phase 3 puzzles spread from 2 to 19 breakthroughs with a long tail.*

### Experiment 1: what plain digging would have given

To see what the ceiling and target add, we dug 300 random grids to **minimal** puzzles with *only* the uniqueness condition, then rated them with the same solver (script `tools/yield.mjs`).

![Baseline phases](figures/fig-9-3-baseline-phases.svg)

*Figure 9.3. Random minimal puzzles: 54% Phase 1, 9% Phase 2, 2% Phase 3, and 34% outside the ladder (they need techniques beyond X-Wing, or guessing). Their clue counts ranged from 21 to 28.*

Two conclusions:

1. **Without the ceiling, a third of the work would be wasted** on puzzles the app cannot use.
2. **Phase 3 is rare** among random puzzles (2%). The generator must work for it.

### Experiment 2: the cost of each phase

![Yield](figures/fig-9-4-yield.svg)

*Figure 9.4. Carving attempts per accepted puzzle in a seeded run of 40 accepted puzzles per phase: Phase 1 needs 1.0, Phase 2 about 4.7, Phase 3 about 20.*

| Target | Attempts per accepted | Time per accepted (laptop) | Where rejected attempts ended |
|---|---|---|---|
| Phase 1 | 1.0 | about 15 ms | – |
| Phase 2 | 4.7 | about 94 ms | All in Phase 1 (147 of 147) |
| Phase 3 | 19.9 | about 405 ms | 82% Phase 1, 18% Phase 2 |

Because of the ceiling, **no attempt is ever wasted on an unusable puzzle**: rejected attempts are valid lower-phase puzzles. They could be kept for the lower phases instead of being thrown away.

### Experiment 3: the rhythm of a solve

We replayed every bank puzzle and counted, before each placement, how many cells could be filled by a plain single (script `tools/profile.mjs`). This is the "breathing room" of Chapter 7.

![Breathing room](figures/fig-9-2-options-profile.svg)

*Figure 9.5. Phase 1 puzzles stay wide (7–9 open singles) until the end. Phase 2 and 3 puzzles start narrow (about 4), squeeze to about 3 between 10% and 30% of the solve, then open up to about 8 before the final cells. The two higher phases have almost the same rhythm.*

| | Phase 1 | Phase 2 | Phase 3 |
|---|---|---|---|
| Open singles at the start, median (10th–90th percentile) | 8 (5–15) | 5 (3–8) | 5 (2–8) |
| Mean open singles over the solve, median (10th–90th) | 7.0 (4.9–10.9) | 4.9 (4.0–6.3) | 5.0 (3.9–6.3) |
| Puzzles with ≤ 2 open singles at the start | 2 | 28 | 30 |
| Correlation between givens and mean open singles | 0.68 | 0.09 | 0.21 |

### Experiment 4: where the hard moves sit

![Where breakthroughs happen](figures/fig-9-6-where-breaks-happen.svg)

*Figure 9.6. Share of breakthrough moves by position in the solve. 85% of Phase 2 breakthroughs and 82% of Phase 3 breakthroughs fall in the first 40% of the solve. Almost none fall after 60%.*

| | Phase 2 | Phase 3 |
|---|---|---|
| First breakthrough, median position | 23% of the solve | 26% of the solve |
| Empty cells at the first breakthrough, median | 44 | 40 |
| Puzzles whose first breakthrough is at ≥ 35% | 61 (20%) | 86 (29%) |
| … at ≥ 50% | 10 (3%) | 18 (6%) |

### What the experiments say about feel

| Observation | Feel consequence (Chapter 2) |
|---|---|
| Phase 1 puzzles are wide and gentle | Excellent for newcomers, relaxers and speed solvers |
| Phase 2 and 3 have the **same** rhythm | Notation level and rhythm are independent; the phase does not tell you whether a puzzle flows |
| Hard moves are **front-loaded** | Typical shape: narrow start, stall, aha, long cascade. Pleasant finish, but few puzzles build up to a climax |
| Givens barely predict breathing room in phases 2–3 | Clue count is not a usable knob there (consistent with Chapter 3.3) |
| Phase 3 is mostly Naked Pairs and Triples | Little variety at the top rung; X-Wing is rare |

## 9.5 How it compares

### Against the strategy families of Chapter 6

| Strategy family | Sudoku Ladder uses it? | How |
|---|---|---|
| Random digging | Yes, as the base | Random order, uniqueness after each removal |
| Digging to a clue target | Phase 1 only | Uniform target 22–34 |
| Rated digging | **Yes, central** | Ceiling = target phase |
| Generate and test | **Yes** | Exact phase at the end |
| Symmetric digging | No | – |
| Solver-guided additions | No | – |
| Optimisation (SA, GA) | No | – |
| Pattern first | No | – |
| Symmetry shuffle of seeds | No | – |

### Against established graders and generators

| | Sudoku Ladder | Sudoku Explainer | HoDoKu | SudokuWiki | Pelánek model | Typical app (e.g. qqwing-style) | Hand-made (Nikoli, GM Puzzles) |
|---|---|---|---|---|---|---|---|
| Difficulty concept | Notation level + breakthroughs | Hardest step | Sum of steps, level ≥ hardest | Candidate density | Predicted human time | Few levels from technique | Setter's judgement |
| Human-like solver | ✓ with memory model | ✓ | ✓ | ✓ | ✓ simulated | ✓ basic | Human |
| Notation awareness | ✓✓ core idea | ✗ | ✗ | Full candidates assumed | ✗ | ✗ | Implicit |
| Technique range | Singles to X-Wing | Up to forcing nets | Very wide, configurable | Very wide | Basic + model | Basic | Any |
| Ladder within a level | ✓ `phase_breaks` | ✓ continuous scale | ✓ score | ✓ 1–10 | ✓ continuous | ✗ | – |
| Validated against human data | Planned (owner calibration) | Community use | Configurable | Tuned to "gut feel" | ✓ r ≈ 0.95 | Rarely | Test-solvers |
| Rhythm / aha control | ✗ | ✗ | ✗ | ✗ | Partly (dependency structure) | ✗ | ✓✓ |
| Aesthetics (symmetry, shape) | ✗ | – | Optional | – | – | Sometimes | ✓✓ |
| Technique tags for training | ✓✓ | ✓ | ✓✓ (training mode) | ✓ | ✗ | Rarely | – |
| Same solver for hints and review | ✓✓ | ✓ | ✓ | ✓ | – | Varies | – |
| Reproducible bank | ✓✓ seed + test | – | – | – | – | Varies | – |
| Offline, tiny, no backend | ✓✓ | Desktop Java | Desktop Java | Web | – | Varies | Print/web |

*Sources for the other columns: [Sudoku Explainer], [HoDoKu docs], [SudokuWiki: Grading], [Pelánek 2011, 2014], [qqwing], [GM Puzzles]. "✓✓" strong, "✓" present, "✗" absent, "–" not applicable or unknown.*

### What is new

| Contribution | Closest prior idea | Difference |
|---|---|---|
| **Notation level as the difficulty axis** | Practitioner advice on Snyder vs. full notation [Sudoku Challenges blog; Minimal Sudoku] | First grader (that we know of) that rates by it and builds a bank on it |
| **Solver phases defined by memory**, with per-digit walls that are forgotten | Pelánek's simulated human; Simonis' propagation levels | Models what the solver can *remember*, which is what notation changes |
| **Snyder-specific deductions** (Snyder singles, Hidden Pairs from identical Snyder pairs, stacked pairs) | Snyder notation guides | Turned into a formal, testable rule set |
| **`phase_breaks`** as a ladder inside a level | Pelánek's dependency structure; HoDoKu scores | Counts only breakthroughs, i.e. moments with no lower-phase move |
| **One solver for rating, hints and review** | HoDoKu, Sudoku Explainer | Same principle; enforced by tests |

## 9.6 Strengths

1. **It measures what players train.** The phase scale matches the scan → Snyder → candidates progression that experienced solvers follow.
2. **It is testable.** Each phase is an algorithm that either finishes or gets stuck. There is no tuning of weights.
3. **It is efficient.** The ceiling in the digging loop means no attempt is wasted on unusable puzzles; 900 puzzles in about 3½ minutes.
4. **It is consistent.** One solver drives rating, hints and review, and the bank test re-rates every puzzle.
5. **It is reproducible and stable.** Seeded, append-only, stable IDs.

## 9.7 Weaknesses and gaps

| Gap | Evidence | Effect on feel |
|---|---|---|
| **No rhythm control** | 82–85% of breakthroughs fall in the first 40% of the solve | Many puzzles feel "stuck early, then easy"; few build up |
| **Narrow openings in phases 2–3** | 28–30 puzzles per phase start with ≤ 2 open singles | A rough on-ramp for improvers |
| **No ladder inside phase 1** | `phase_breaks` is always 0; breathing room ranges from 4.9 to 10.9 | Phase 1 puzzles that feel very different get the same label |
| **Little variety at the top** | Naked Pair in 76% of Phase 3, X-Wing in 8% | Phase 3 can feel repetitive |
| **No aesthetics** | No symmetry option | Puzzles look machine-made |
| **Phase 1 bank is mostly non-minimal** | 80% have removable clues | Fine for breathing room, but some givens are "free" |
| **Not yet calibrated against human data** | PRD 4.1.1 plans calibration after build step 8 | The forgetting rule and the order inside a phase are untested assumptions |
| **Rejected attempts are discarded** | 147 of 187 Phase 2 attempts were usable Phase 1 puzzles | Wasted good puzzles (minor) |

## 9.8 Improvements, in priority order

| # | Improvement | Effort | Impact on feel | How |
|---|---|---|---|---|
| 1 | **Store feel metrics in the bank**: opening, mean open singles, first-breakthrough position, an aha score | Low | High (enables everything below) | Compute in `entry()`; add to the bank test |
| 2 | **Phase 1 sub-levels by breathing room** (e.g. "wide" ≥ 8, "narrow" < 5 mean open singles) | Low | High for newcomers vs. improvers | Use metric 1 in the picker's sort order after phase and `phase_breaks` |
| 3 | **Calibrate with the owner's own solves** | Low | High | Export progress (F21) and compare time, hints and notation used with phase, breaks and the new metrics; fit weights (Chapter 7.7) |
| 4 | **On-ramp guarantee** in phases 2–3 (≥ 3 open singles at the start) | Low | Medium | One more condition in the final test; costs about 10% more attempts |
| 5 | **Rhythm option**: prefer the first breakthrough at ≥ 35% of the solve | Medium | High for improvers and aesthetes | Rejection: about 3–5 times more attempts (20–29% pass today); or solver-guided additions (Chapter 6.4) |
| 6 | **Symmetric digging option** | Low | Medium for aesthetes | Dig 180° pairs; mark such puzzles with a tag |
| 7 | **Keep rejected attempts** for lower phases | Low | Low | Bank them when that phase needs more |
| 8 | **More rungs** (Swordfish, XY-Wing, Skyscraper, PRD 9) | Medium | Medium for experts and Phase 3 variety | New finders after X-Wing, new tags, fixtures |
| 9 | **Generator in the browser** (PRD 9) | Medium | High (endless supply) | Feasible: about 15 ms (Phase 1) to 0.4 s (Phase 3) per puzzle on a laptop; run in a Web Worker |
| 10 | **De-duplicate up to symmetry** | Low | Low | Canonical form before comparing |

### A sketch of improvement 1

```js
// In scripts/generate-puzzles.mjs
export function entry(id, givens) {
  const r = rate(givens);
  const m = feelMetrics(givens, r.moves);   // Chapter 7.5
  return {
    id, givens,
    solution: r.solution, phase: r.phase, phase_breaks: r.phase_breaks,
    techniques: r.techniques, steps: r.steps,
    opening: m.opening,           // open singles at the start
    breathing: m.meanOpen,        // mean open singles, one decimal
    first_break: m.firstBreak,    // 0..1, null in phase 1
  };
}
```

Adding fields to the data model is a PRD change (6.3), so it belongs in its own build step with a spec, as the project's rules require.

## 9.9 Key points

- Sudoku Ladder's grader rates by **notation level**, using a solver whose phases are defined by **what it remembers**. That is genuinely different from established graders.
- The generator is **rated digging with a ceiling plus an exact final test**: efficient, reproducible and never wasteful.
- Measurements show **wide, gentle Phase 1 puzzles**, and Phase 2–3 puzzles with a **narrow start, an early stall and a long cascade**. Rhythm is the same in Phases 2 and 3.
- The largest gaps for "feel" are **rhythm, on-ramp, variety at the top and aesthetics**. Most can be closed with cheap extra conditions once feel metrics are stored in the bank.
