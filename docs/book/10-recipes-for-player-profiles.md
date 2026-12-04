# Chapter 10. Recipes for player profiles

> **In this chapter:** the profile × dimension matrix of Chapter 2 turned into concrete, testable recipes: a target feel vector, a generation strategy and a filter for each profile, with the matching Sudoku Ladder settings. Use them as starting points and calibrate with real play (Chapter 7.7).

## 10.1 How to read a recipe

Each recipe has four parts:

| Part | Content |
|---|---|
| **Target** | Ranges on the feel metrics of Chapter 7.5 |
| **Strategy** | Which generation strategy from Chapter 6 fits best |
| **Filter** | A code predicate that accepts or rejects a rated puzzle |
| **In Sudoku Ladder** | How to get it from the current bank or with the improvements of Chapter 9.8 |

The numbers are our recommendations, derived from the psychology in Chapter 2 and the measurements in Chapter 9. They are hypotheses to test, not laws.

The metric names used below:

| Metric | Meaning |
|---|---|
| `notation` | 0 none, 1 Snyder, 2 full candidates (= phase − 1) |
| `peak` | Hardest technique tier (1 singles, 2 walls, 3 pairs, 4 X-Wing …) |
| `breaks` | Breakthroughs (`phase_breaks`) |
| `opening` | Open singles in the starting position |
| `meanOpen` | Mean open singles over the solve |
| `firstBreak` | Position of the first breakthrough, 0–1 |
| `steps`, `givens`, `symmetry`, `distinct`, `aha` | As in Chapter 7.5 |

## 10.2 Newcomer

*"I want to finish a puzzle and understand why it worked."*

| Metric | Target |
|---|---|
| notation | 0 |
| peak | 1 (singles only), ideally Hidden Singles in blocks |
| opening | ≥ 10 |
| meanOpen | ≥ 9 |
| givens | 30–36 |
| steps | ≤ 51 |

**Strategy:** digging to a high clue target (32–36) with a ceiling of "singles only". Wide, forgiving, quick.

```js
const newcomer = (m) => m.notation === 0 && m.peak === 1 && m.opening >= 10 && m.meanOpen >= 9;
```

**In Sudoku Ladder:** Phase 1 puzzles with only `hidden-single` (and perhaps `near-full-single`), sorted by breathing room. `p0001` (30 givens, 16 open singles at the start, mean 11.4) is a model newcomer puzzle. A clue target above 34 would widen the supply.

## 10.3 Relaxer

*"Five quiet minutes on the bus. No bookkeeping, no getting stuck."*

| Metric | Target |
|---|---|
| notation | 0 |
| peak | ≤ 2 (walls allowed) |
| breaks | 0 |
| opening | ≥ 6 |
| meanOpen | ≥ 7 |
| steps | 50–56 |
| finish | long cascade |

**Strategy:** rated digging to a clue target of 26–32, ceiling phase 1. Reject narrow puzzles.

```js
const relaxer = (m) => m.notation === 0 && m.peak <= 2 && m.opening >= 6 && m.meanOpen >= 7;
```

**In Sudoku Ladder:** Phase 1 with breathing ≥ 7 (about half of the phase 1 bank, from the median of 7.0). Larche and Dixon's finding that the easiest games produced the *least* flow [Larche & Dixon 2020] suggests including occasional walls (`pointing`, `box-line` tags) for a touch of resistance.

## 10.4 Improver

*"Teach me the next step on the ladder: one new idea at a time."*

The improver recipe is a **curriculum**, not a single puzzle type. Each rung adds exactly one idea.

```mermaid
flowchart LR
    A["1. Hidden Singles<br/>wide"] --> B["2. Singles<br/>narrow"]
    B --> C["3. Walls in the head<br/>pointing, box-line"]
    C --> D["4. Snyder notes<br/>1 breakthrough"]
    D --> E["5. Snyder<br/>3+ breakthroughs,<br/>Hidden Pairs"]
    E --> F["6. Full candidates<br/>1-2 Naked Pairs"]
    F --> G["7. Triples,<br/>Hidden Pairs"]
    G --> H["8. X-Wing"]
```

| Rung | Sudoku Ladder filter | Target extras |
|---|---|---|
| 1 | Phase 1, tags = {hidden-single}, breathing ≥ 9 | – |
| 2 | Phase 1, breathing < 5 | Trains patience and scanning |
| 3 | Phase 1, tag `pointing` or `box-line` | Exactly one wall-dependent single |
| 4 | Phase 2, `phase_breaks` = 1 | opening ≥ 4, firstBreak ≥ 0.3 |
| 5 | Phase 2, `phase_breaks` ≥ 3, tag `snyder-hidden-pair` | – |
| 6 | Phase 3, `phase_breaks` ≤ 3, tags ⊆ {…, naked-pair} | Only one new phase 3 technique |
| 7 | Phase 3, tag `naked-triple` or `hidden-pair` | – |
| 8 | Phase 3, tag `x-wing` | – |

**Strategy:** generate and test with technique-targeted filters (Chapter 6.6). For rungs 4 and 6, prefer the breakthrough in the middle of the solve (rhythm option, Chapter 9.8), so the new idea arrives after the player has warmed up and is rewarded with a cascade.

```js
const improverRung4 = (p, m) => p.phase === 2 && p.phase_breaks === 1 && m.opening >= 4 && m.firstBreak >= 0.3;
```

**Why one idea at a time:** the flow research favours challenge just at or slightly below skill [Wojtasiński et al. 2025], and mastery is a key source of puzzle enjoyment (Chapter 2.2). Two new ideas at once turn a lesson into a wall.

## 10.5 Speed solver

*"I want to fly. Hard is fine, but don't make me write."*

| Metric | Target |
|---|---|
| notation | 0, at most 1 |
| peak | ≤ 2 (phase 1) or Snyder steps (phase 2) |
| breaks | 0–1 |
| opening | ≥ 6 |
| meanOpen | ≥ 6 |
| givens | 24–30 |

**Strategy:** rated digging with ceiling phase 1 (or phase 2 with one break); reject puzzles with dead stops.

```js
const speed = (p, m) => (p.phase === 1 || (p.phase === 2 && p.phase_breaks <= 1)) && m.opening >= 6 && m.deadStops === 0;
```

**In Sudoku Ladder:** Phase 1, any breathing; Phase 2 with one breakthrough as a "sprint with one hurdle". Record time; it is the speed solver's main reward.

## 10.6 Expert

*"Make me think. Hard steps, and more than one kind."*

| Metric | Target |
|---|---|
| notation | 2 |
| peak | ≥ 4 (X-Wing and beyond) |
| breaks | ≥ 5 |
| distinct | ≥ 6 techniques |
| aha | high: at least one stall resolved by a rare technique, followed by a cascade |

**Strategy:** generate and test against a broad technique set, or optimisation with a fitness that rewards variety and a strong aha (Chapter 6.7). Experts quickly tire of puzzles that are hard only because they are long, so cap `steps` relative to `breaks`.

```js
const expert = (p, m) => p.phase === 3 && m.peak >= 4 && p.phase_breaks >= 5 && m.distinct >= 6;
```

**In Sudoku Ladder:** Phase 3 with `x-wing` (23 puzzles) is the current top. The PRD's later techniques (Swordfish, XY-Wing, Skyscraper) would add the rungs experts want. Snyder-based expert play, finishing hard puzzles with Snyder notes only, is a distinctive challenge the app is well placed to offer.

## 10.7 Aesthete

*"Show me a puzzle someone cared about."*

| Metric | Target |
|---|---|
| symmetry | 180° or better |
| givens | ≤ 28 |
| breaks | 1–3 |
| firstBreak | 0.4–0.7 |
| aha | high |
| cascade | long |

**Strategy:** symmetric digging plus solver-guided additions or optimisation towards a designed path (Chapters 6.3, 6.4, 6.7). Then a human picks the best few, as in Snyder's partial setting automation [GM Puzzles: Self-setting].

```js
const aesthete = (p, m) => m.symmetry >= 2 && m.givens <= 28 && p.phase_breaks >= 1 && p.phase_breaks <= 3
  && m.firstBreak >= 0.4 && m.firstBreak <= 0.7 && m.aha >= AHA_THRESHOLD;
```

**In Sudoku Ladder:** not available today (no symmetry, breakthroughs front-loaded). Improvements 5 and 6 in Chapter 9.8 would make it possible, probably as a small "showcase" series.

## 10.8 Special recipes

| Recipe | Goal | Key settings |
|---|---|---|
| **Daily puzzle** | Same puzzle for everyone, pleasant for most | Phase 1 wide or Phase 2 with 1 break; firstBreak 0.3–0.6; symmetric if possible; date-seeded choice from a curated pool, shown with a random symmetry transform |
| **Tutorial for one technique** | Teach technique T | Exactly one use of T, as the only breakthrough, at 40–60% of the solve; everything else singles |
| **"Aha" puzzle** | One memorable moment | One breakthrough with a rare technique, opening ≥ 5, ≥ 8 open singles three moves after the break |
| **Endurance puzzle** | Long, steady work | Phase 2, many breakthroughs (≥ 5) spread evenly; meanOpen 3–5 |
| **Warm-up** | First puzzle of a session | One rung below the player's current level |

## 10.9 Putting it together: a session plan

```mermaid
sequenceDiagram
    participant P as Player
    participant A as App
    A->>P: Warm-up (one rung below level)
    P->>A: solved quickly, no hints
    A->>P: Main puzzle (current rung, breakthrough mid-solve)
    P->>A: solved, 1 hint at level 1
    A->>P: Offer: "Stay here" or "Try the next rung"
    P->>A: chooses next rung
    A->>P: Stretch puzzle (next rung, high opening, one break)
```

The offer step follows Smeddinck et al.'s finding that players value choosing difficulty themselves [Smeddinck et al. 2016].

## 10.10 Checklist before shipping a recipe

| Check | How |
|---|---|
| Is every accepted puzzle valid and fair? | Uniqueness + solver finishes within the declared set |
| Is the target achievable at reasonable cost? | Measure attempts per accepted puzzle (Chapter 9.4) |
| Does the recipe produce variety? | Distribution of tags and fingerprints across accepted puzzles |
| Does it feel as intended? | Solve 10 yourself; then look at time, hints and quits in play data |
| Does it fit the next rung? | The step to the next recipe adds exactly one idea |

## 10.11 Key points

- A recipe is a **target region in the feel vector**, a **strategy** and a **filter**.
- **Newcomers, relaxers and speed solvers** are served well by Phase 1 sorted by breathing room.
- **Improvers** need a curriculum where every rung adds one idea, with the new idea in the middle of the solve.
- **Experts** need more techniques and more variety, not just more steps.
- **Aesthetes** need symmetry and a designed path: the hardest recipe to automate and the best place for human curation.
