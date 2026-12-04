# Chapter 11. Conclusion and key points

> **In this chapter:** the ten ideas to keep, a one-page summary of the methods, what remains open, and next steps for Sudoku Ladder.

## 11.1 Ten ideas to keep

| # | Idea | Chapter |
|---|---|---|
| 1 | **Validity is easy; feel is the real problem.** Any generator can make unique puzzles. Few make puzzles that feel designed. | 1, 2 |
| 2 | **Difficulty is one of at least twelve dimensions of feel.** Peak, effort, notation, bottlenecks, breathing room, on-ramp, position of the crux, variety, aha, finish, fairness and aesthetics. | 2 |
| 3 | **Flow favours challenge at or slightly below skill**, and players like to choose. Offer small steps and let them pick. | 2, 10 |
| 4 | **Clue count is an aesthetic and breathing-room knob, not a difficulty knob.** | 3, 9 |
| 5 | **The human-like solver is the measuring instrument.** It must never guess, and its technique order should mirror how the target players think. | 4, 5 |
| 6 | **Notation is a second difficulty axis.** No notes, Snyder notes and full candidates change what is visible, and therefore what is hard. | 4, 9 |
| 7 | **Rated digging with a ceiling, plus a final test, gives exact control of the level** at low cost. It does not control rhythm. | 6, 9 |
| 8 | **Rhythm and aha need extra work:** solver-guided additions, optimisation with a feel-based fitness, or human curation. | 6, 10 |
| 9 | **Measure feel from the solver trace** (fingerprints, feel vectors) and **calibrate with play data.** The best published grader correlates at r ≈ 0.95 with human times by modelling the human process. | 7 |
| 10 | **Exact algorithms for correctness, AI for prediction, personalisation and language.** The LLM proposes, the solver disposes. | 8 |

## 11.2 The methods on one page

```mermaid
flowchart TD
    subgraph Make
      A[Seeded random grid] --> B[Dig: random, symmetric,<br/>clue target, rated ceiling]
      A --> B2[Build up: solver-guided additions]
      A --> B3[Pattern first]
    end
    subgraph Check
      B --> C[Unique?]
      B2 --> C
      B3 --> C
      C --> D[Human-like rater<br/>with notation levels]
    end
    subgraph Judge
      D --> E[Feel vector]
      E --> F{Fits a recipe?}
      F -->|almost| G[Optimise: move, add, remove givens]
      G --> C
    end
    subgraph Serve
      F -->|yes| H[(Bank tagged by profile)]
      H --> I[Player model suggests,<br/>player chooses]
      I --> J[Play data]
      J --> K[Calibrate weights and recipes]
      K --> E
    end
```

## 11.3 How the Sudoku Ladder method fits in

| Aspect | Verdict |
|---|---|
| Difficulty concept | **Novel and well-founded.** Rating by notation level matches how experienced solvers progress and is not offered by the established graders. |
| Solver | **Solid.** A memory-based human model, testable phases, one solver for rating, hints and review. |
| Generator | **Efficient and reliable** for hitting a level. Typical of the field in its weaknesses: no rhythm control, no aesthetics. |
| Feel | **Good for Phase 1 profiles** (newcomer, relaxer, speed solver). Phases 2–3 have an early-stall shape and little variety at the top. |
| Evidence | Internally consistent and reproducible; **not yet calibrated with human data**. |

## 11.4 Open questions

| Question | Why it matters | How to find out |
|---|---|---|
| Do players really forget walls between digits, as phase 1 assumes? | It decides which puzzles are Phase 1 | Owner calibration (PRD 4.1.1), then play logs |
| Which feel metrics best predict enjoyment, per profile? | The weights of every recipe depend on it | Ratings plus regression on feel vectors |
| Is "first breakthrough in the middle" really preferred? | Basis for the rhythm option | A/B test two recipes |
| How much does symmetry change the experience, beyond looks? | Cost vs. benefit of symmetric digging | Paired comparison of symmetric and asymmetric twins |
| Can expert "break-in" transcripts teach a model to score elegance? | A route to automated aha | Work with the Sudoku-Bench expert traces |
| How should notation level interact with technique tiers above X-Wing? | Extending the ladder | Design new rungs with Snyder-visible and candidate-only versions |

## 11.5 Next steps for Sudoku Ladder

In the spirit of the project's "one build step at a time" rule, a possible order:

| Step | Content | Chapter |
|---|---|---|
| 1 | Store feel metrics (opening, breathing, first breakthrough) in the bank; sort Phase 1 by breathing room | 9.8 (1, 2) |
| 2 | Owner calibration: solve 10–15 puzzles, compare with phase, breaks and the new metrics | 7.7, 9.8 (3) |
| 3 | On-ramp guarantee and rhythm option in the generator | 9.8 (4, 5) |
| 4 | Improver curriculum in the picker (the eight rungs of Chapter 10.4) | 10.4 |
| 5 | Symmetric showcase series | 9.8 (6), 10.7 |
| 6 | New techniques and rungs above X-Wing | 9.8 (8) |
| 7 | Generator in the browser, with recipes as presets | 9.8 (9) |

## 11.6 A last word

The newspapers of 2005 needed volume, and generators delivered it. The next step is not more puzzles but **better-matched puzzles**: the right puzzle, for the right player, at the right moment, with a moment of insight in the right place. The tools to get there are all in this book: a human-like solver to measure, a feel vector to describe, recipes to target, and play data to learn from. Sudoku Ladder already has the most unusual of these tools, a solver that knows how much a human has to write down. The rest can be added one build step at a time.
