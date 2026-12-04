# Chapter 7. Evaluating Sudokus

> **In this chapter:** how to check that a puzzle is valid, how the main difficulty graders work and how well they agree with people, a set of "feel" metrics you can compute from a solver trace, and how to evaluate puzzles with real players.

## 7.1 Four questions

Evaluating a Sudoku means answering four questions, in increasing order of difficulty:

| # | Question | Who can answer | Chapter section |
|---|---|---|---|
| 1 | Is it a valid puzzle? | Any solver | 7.2 |
| 2 | How hard is it? | A human-like grader | 7.3–7.4 |
| 3 | How will it feel? | Feel metrics from the solver trace | 7.5–7.6 |
| 4 | Does it actually work for people? | Players, through logs and tests | 7.7–7.8 |

Most apps stop at question 2. The puzzles that feel good come from also answering 3 and 4.

## 7.2 Validity checks

| Check | How | Failure means |
|---|---|---|
| Givens consistent | No digit repeats in a unit | Broken input |
| Exactly one solution | `countSolutions(givens, 2) === 1` | Guessing needed, or no solution |
| Solvable within the declared technique set | Human-like solver finishes | Player needs a technique the label does not promise |
| At least 8 distinct digits among givens | Count | Cannot be unique (Chapter 3.3) |
| Not a duplicate | Compare canonical forms up to symmetry | Players will see a "repeat" |

## 7.3 Difficulty graders

Every grader runs a solver and turns its trace into a number or label. They differ in *what solver* and *how the trace is summarised*.

| Family | Example | Summary of the trace | Strength | Weakness |
|---|---|---|---|---|
| **Hardest step** | Sudoku Explainer (SE) | max over steps of the technique weight | Simple, stable, widely used by experts (scale ≈ 1.0–11+) | Ignores length, rhythm and how many hard steps there are |
| **Sum of steps** | HoDoKu | Σ step scores; level ≥ level of hardest step | Captures total effort | Long puzzles look hard even if every step is easy |
| **Candidate density** | SudokuWiki (2025 scheme) | Σ per-step scores based on how many candidates are on the board, mapped with 2·log₅ to 1–10 | Tracks "gut feel"; no credit for eliminations that do not matter | Tied to full-candidate solving |
| **Simulated human** | Pelánek's computational model | Simulated solving time from a model of attention and step choice | Best correlation with human times (r ≈ 0.95) | Needs calibration data |
| **Search effort** | Backtracking node counts, SAT conflicts | Work done by a non-human solver | Easy to compute, no technique list | Measures computer difficulty, not human |
| **SAT clause metric** | Eisenkolb-Vaithyanathan 2025 | Clause lengths in a SAT encoding | Correlated with labels of 4 of 5 websites | Indirect |
| **Transient chaos** | Ercsey-Ravasz & Toroczkai 2012 | Escape rate of a continuous dynamical system | Elegant "Richter scale" 1–4, tracks human ratings | Says nothing about rhythm |
| **Learned models** | CNN classifiers | Predict a label from the grid | Fast | So far mostly trained on machine labels; a CNN reached about 80% on 3 classes using backtracking-based labels, as reported in [Emerging Investigators 2025] |
| **Notation level** | Sudoku Ladder | Lowest notation level (none / Snyder / full) that finishes, plus number of breakthroughs | Matches how solvers progress; testable | Coarse (3 levels plus a count) |

*Sources: [Sudoku Explainer]; [HoDoKu docs]; [SudokuWiki: Grading]; [Pelánek 2011, 2014]; [Eisenkolb-Vaithyanathan 2025]; [Ercsey-Ravasz & Toroczkai 2012]; [Emerging Investigators 2025]. Sudoku Ladder is described in Chapter 9.*

### The formulas side by side

For a trace of steps *s₁ … sₙ* with technique weights *w(sᵢ)*:

| Grader | Formula |
|---|---|
| Hardest step | *D* = max *w(sᵢ)* |
| Sum | *D* = Σ *w(sᵢ)*, level = max(level of hardest step, level of the sum) |
| Candidate density (SudokuWiki) | *D* = 2 · log₅ (Σ *score(sᵢ)*) |
| Notation level (Sudoku Ladder) | *phase* = max phase(sᵢ); *breaks* = #{ *i* : phase(sᵢ) = *phase* } |

### What the research says about graders

Pelánek collected solving times for more than 2,000 puzzles from three web portals, thousands of hours of human solving, and compared many metrics [Pelánek 2011, 2014]:

```mermaid
xychart-beta
    title "Correlation with human solving time (Pelánek)"
    x-axis ["Simple model, few Sudoku details", "Best computational model"]
    y-axis "Correlation r" 0 --> 1
    bar [0.88, 0.95]
```

His two conclusions are the most useful findings for anyone building a grader:

1. **Difficulty comes from two sources:** the complexity of individual steps and the dependency structure among steps.
2. **Models of the human process beat ad hoc formulas.** Most rating algorithms used by sites were based on personal experience and tuning rather than data.

## 7.4 A worked comparison

To see how graders disagree, we scored seven puzzles from the Sudoku Ladder bank with three summaries of the *same* trace. The weights are illustrative tiers from Chapter 4 (singles 1–1.5, walls 2, Snyder steps 2.5–3, pairs 3–3.5, triples and X-Wing 3.5–4).

| Puzzle | Givens | Steps | Hardest step | Sum of steps | Sudoku Ladder | Mean open singles | Steps with no open single |
|---|---|---|---|---|---|---|---|
| `p0001` | 30 | 51 | 1 | 51 | Phase 1 | 11.4 | 0 |
| `p0275` | 22 | 59 | 2 | 60 | Phase 1 | 4.0 | 0 |
| `p0010` | 27 | 54 | 2 | 56 | Phase 1 | 4.7 | 1 |
| `p0304` | 25 | 57 | 2.5 | 60.5 | Phase 2 · 2 breaks | 4.6 | 1 |
| `p0426` | 27 | 57 | 2.5 | 68.5 | Phase 2 · 7 breaks | 5.6 | 4 |
| `p0647` | 26 | 56 | 3 | 60.5 | Phase 3 · 2 breaks | 6.9 | 2 |
| `p0692` | 25 | 72 | 3 | 95.5 | Phase 3 · 19 breaks | 4.7 | 7 |

*Our experiment, script `tools/compare.mjs`.*

Read across the rows and the graders tell different stories:

- **`p0275` vs `p0647`:** "hardest step" calls `p0647` clearly harder (3 vs 2). But `p0275` has far less breathing room (4.0 vs 6.9 open singles on average). For a relaxer, the "easier" `p0275` may feel more like work.
- **`p0647` vs `p0692`:** same hardest step (3), same notation level. Yet `p0692` has 19 breakthroughs, 7 dead stops and a 58% higher sum. They are not the same experience.
- **`p0304` vs `p0426`:** both Phase 2 with the same peak, but 2 vs 7 breakthroughs.

The fingerprints in Figure 7.1 make the difference visible at a glance.

![Solve fingerprints](figures/fig-7-1-solve-fingerprints.svg)

*Figure 7.1. Solve fingerprints: how many cells can be filled by a plain single before each placement. `p0001` is a gentle downhill run. `p0275` is a long narrow path. `p0647` has two short stalls and then a big cascade, the classic "aha" shape. `p0692` is stuck again and again in its first half.*

## 7.5 Feel metrics

The twelve dimensions of Chapter 2 become concrete metrics. All can be computed from a solver trace plus the givens.

| # | Dimension | Metric | Definition |
|---|---|---|---|
| 1 | Peak difficulty | `peak` | Highest technique weight in the trace |
| 2 | Total effort | `effort` | Sum of weights (or predicted time from a calibrated model) |
| 3 | Notation burden | `notation` | 0 none, 1 Snyder, 2 full candidates (lowest that finishes) |
| 4 | Bottlenecks | `bottlenecks` | Steps where no technique of a lower tier was available |
| 5 | Breathing room | `meanOpen` | Mean number of cells placeable by a plain single |
| 6 | On-ramp | `opening` | Open singles in the starting position |
| 7 | Position of the hard part | `firstBreak` | Index of the first bottleneck ÷ number of steps |
| 8 | Variety | `distinct`, `entropy` | Number of distinct techniques; Shannon entropy of the technique mix |
| 9 | The aha | `aha` | Large jump in `open` right after a bottleneck (see below) |
| 10 | Finish | `cascade` | Length of the final run with `open ≥ 1` and no bottleneck |
| 11 | Fairness | `fair` | Unique and solved by the declared technique set |
| 12 | Aesthetics | `symmetry`, `givens` | Largest symmetry group the givens respect; number of givens |

### A heuristic for the aha

An aha is a stall that is resolved by one clever step and pays off with many easy moves. A simple score:

> **aha** = max over bottlenecks *i* of ( open moves 3 steps after *i* − open moves at *i* ) × weight(*sᵢ*) ÷ (number of bottlenecks)

It rewards a *single* hard step that opens up the grid and penalises puzzles with many stalls. In Figure 7.1, `p0647` scores high (two stalls, then a jump from 0 to 8) and `p0692` scores low.

### Code

```js
export function feelMetrics(givens, trace, openBefore, weight) {
  const n = trace.length;
  const tiers = trace.map((s) => weight(s));
  const peak = Math.max(...tiers);
  const bottleneckIdx = trace.map((s, i) => (s.isBreakthrough ? i : -1)).filter((i) => i >= 0);
  const counts = {};
  for (const s of trace) for (const t of s.tags) counts[t] = (counts[t] || 0) + 1;
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const entropy = -Object.values(counts).reduce((h, c) => h + (c / total) * Math.log2(c / total), 0);
  const jumps = bottleneckIdx.map((i) => (openBefore[Math.min(i + 3, openBefore.length - 1)] - openBefore[i]) * tiers[i]);
  return {
    peak,
    effort: tiers.reduce((a, b) => a + b, 0),
    bottlenecks: bottleneckIdx.length,
    meanOpen: openBefore.reduce((a, b) => a + b, 0) / openBefore.length,
    opening: openBefore[0],
    firstBreak: bottleneckIdx.length ? bottleneckIdx[0] / n : null,
    distinct: Object.keys(counts).length,
    entropy,
    aha: jumps.length ? Math.max(...jumps) / jumps.length : 0,
    givens: [...givens].filter((ch) => ch !== "0" && ch !== ".").length,
  };
}
```

The metrics form a **feel vector**. A recipe for a player profile (Chapter 10) is a target region in this vector space.

## 7.6 Profiles in metric space

```mermaid
quadrantChart
    title Bank puzzles placed by breathing room and dead stops
    x-axis Few dead stops --> Many dead stops
    y-axis Narrow (few open singles) --> Wide (many open singles)
    quadrant-1 Hard but airy
    quadrant-2 Relaxer territory
    quadrant-3 Narrow paths
    quadrant-4 Grinders
    p0001: [0.03, 0.95]
    p0275: [0.03, 0.05]
    p0010: [0.16, 0.16]
    p0304: [0.19, 0.11]
    p0426: [0.56, 0.24]
    p0647: [0.29, 0.40]
    p0692: [0.95, 0.14]
```

*Positions scaled from the table in 7.4: steps with no open single (0–7) across, mean open singles (4.0–11.4) up. Most bank puzzles sit in the lower half: plain digging rarely produces wide, airy puzzles at low clue counts.*

## 7.7 Evaluating with people

Metrics predict; players decide. Three practical methods, from cheap to rigorous:

| Method | What you collect | Effort | Use it for |
|---|---|---|---|
| **Self-calibration** | You solve 10–20 puzzles and note where you used notes, got stuck, enjoyed it | Low | Sanity-checking the grader (Sudoku Ladder's PRD plans exactly this) |
| **Play logs** | Time, pauses, hints, errors, quits, notation used, per puzzle | Low once built | Large-scale calibration, finding outliers |
| **Playtest with ratings** | The above plus "How enjoyable? How hard? Did you feel stuck?" on a 1–5 scale | Medium | Learning what "feel" means for each profile |
| **A/B tests** | Two generator settings, random assignment | Medium to high | Deciding between recipes |

### What to log in an app

| Signal | Why it matters | Caveat |
|---|---|---|
| Solve time (active, visible only) | Main difficulty signal in research | Skill grows over time; normalise per player [Pelánek 2014] |
| Longest pause between moves | Proxy for bottlenecks | Interruptions look like pauses |
| Hints and hint level reached | Direct evidence of being stuck | Some players hint early by habit |
| Highest notation used | Validates notation-based rating | Some players over-note out of habit |
| Abandonment | Strongest negative signal | Also caused by life |
| Errors corrected | Fairness and clarity | Typos |

### Statistics that fit

| Question | Tool |
|---|---|
| Does my grader order puzzles like players do? | Spearman rank correlation between rating and median normalised solve time |
| How hard is a puzzle *for this population*? | An Elo-style or item response model that fits player skill and puzzle difficulty together, as used in adaptive learning systems [Pelánek 2016] |
| Did recipe B feel better than recipe A? | Compare enjoyment ratings with a Mann–Whitney test; report effect size, not only *p* |
| Which feel metrics matter? | Regress enjoyment on the feel vector, per profile |


### Elo for puzzles in one paragraph

Treat each solve as a "match" between a player with skill θ and a puzzle with difficulty *d*. The expected chance of success is *P* = 1 / (1 + 10^((d − θ)/400)). After a solve with outcome *S* (1 = solved without hints within a time limit, 0 otherwise), update both: θ ← θ + *K*(*S* − *P*) and *d* ← *d* − *K*(*S* − *P*). With a few hundred solves the puzzle ratings settle, and they are expressed on the same scale as the players. Pelánek describes this approach for adaptive learning systems, where items and learners are rated together [Pelánek 2016]. For a single-user app like Sudoku Ladder, the player's rating per phase is the useful part: it says which rung is "just right" now.

| Example | Player θ | Puzzle *d* | Expected *P* | Outcome | Change (K = 32) |
|---|---|---|---|---|---|
| Comfortable puzzle | 1500 | 1300 | 0.76 | solved | θ +7.7, *d* −7.7 |
| Stretch puzzle | 1500 | 1650 | 0.30 | solved | θ +22.5, *d* −22.5 |
| Stretch puzzle | 1500 | 1650 | 0.30 | hint used | θ −9.5, *d* +9.5 |

### The calibration loop

```mermaid
flowchart LR
    A[Generator + rater] --> B[Puzzles with feel vectors]
    B --> C[Players]
    C --> D[Logs and ratings]
    D --> E[Fit: which metrics predict<br/>time, quits, enjoyment?]
    E --> F[Adjust weights, recipes,<br/>technique order]
    F --> A
```

## 7.8 A puzzle scorecard

A one-page scorecard per puzzle makes reviews fast. Example for `p0647`:

| Item | Value | Verdict for a relaxer | Verdict for an improver (Snyder → full) |
|---|---|---|---|
| Valid, unique, fair | Yes | ✓ | ✓ |
| Notation level | Full candidates (Phase 3) | ✗ too much bookkeeping | ✓ the level being trained |
| Peak | Naked Pair | ✗ | ✓ one new idea |
| Bottlenecks | 2 | ~ | ✓ |
| Breathing room | 6.9 | ✓ | ✓ |
| Opening | 6 open singles | ✓ | ✓ |
| First hard step at | about 17% of the solve | ~ early | ✓ |
| Aha | Stall → 8 open singles three moves later | ✓ | ✓ |
| Givens / symmetry | 26 / none | ~ | ~ |
| **Overall** | | **Not for this profile** | **Good fit** |

## 7.9 Key points

- **Validity** is binary and cheap. **Difficulty** is a summary of a solver trace. **Feel** needs several summaries.
- Graders disagree because they summarise different aspects: the hardest step, the sum, candidate density, notation level.
- The best published grader correlates at r ≈ 0.95 with human times, using a **model of the human process** [Pelánek 2011].
- **Solve fingerprints** (open moves per step) show rhythm, stalls and aha moments at a glance.
- Close the loop with **play data**: rank correlations, Elo-style difficulty, and enjoyment ratings per profile.
