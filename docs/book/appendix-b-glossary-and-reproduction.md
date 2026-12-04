# Appendix B. Glossary and how to reproduce the experiments

## B.1 Glossary

| Term | Meaning |
|---|---|
| **Aha** | A moment of insight: a stall resolved by one key deduction, followed by easy progress |
| **Band / stack** | Three consecutive rows / three consecutive columns that share blocks |
| **Bottleneck** | A position where no easy move exists and a harder technique is needed |
| **Breakthrough** (`phase_breaks`) | In Sudoku Ladder, a move from the puzzle's own phase, taken because no lower phase had a move |
| **Breathing room** | How many easy moves are available at a time; measured as cells placeable by a plain single |
| **Candidate** | A digit not yet ruled out for an empty cell |
| **Cascade** | A long run of easy moves, typically at the end of a solve |
| **Ceiling (in digging)** | A condition that stops removals from making the puzzle harder than a target |
| **Clue / given** | A digit printed in the puzzle |
| **Dead stop** | A position with no open single at all |
| **Digging** | Generating by removing givens from a full grid |
| **DLX** | Knuth's Dancing Links implementation of Algorithm X for exact cover |
| **Exact cover** | Choosing rows of a 0/1 matrix so every column has exactly one 1 |
| **Feel vector** | A set of metrics describing how a puzzle will be experienced (Chapter 7.5) |
| **Fingerprint** | A plot of open moves per step through a solve |
| **Fish** | X-Wing, Swordfish and larger patterns of one digit across rows and columns |
| **Hall's theorem** | *k* cells limited to *k* digits use up those digits; basis of subset techniques |
| **Human-like solver / rater** | A solver that only uses named techniques in a human order and never guesses |
| **Latin square** | An *n*×*n* grid with each symbol once per row and column |
| **Minimal puzzle** | No given can be removed without losing uniqueness |
| **MRV** | Minimum remaining values: branch on the cell with fewest candidates |
| **On-ramp** | How easy the first moves are |
| **Phase** | Sudoku Ladder's notation level: 1 none, 2 Snyder notes, 3 full candidates |
| **PRNG** | Pseudo-random number generator; seeded for reproducibility |
| **Rated digging** | Digging where each removal must keep the rating within limits |
| **Snyder notation** | Marking a digit only when it has exactly two places in a block |
| **Symmetry (of givens)** | The pattern of givens is unchanged by a rotation or reflection |
| **Unit / house** | A row, column or block |
| **Wall** | In Sudoku Ladder phase 1, a pointing or box-line restriction used while scanning one digit |

## B.2 Reproducing the experiments

All experiments in Chapters 7 and 9 can be rerun from the repository root with Node 22 or newer. The scripts import the repository's own `js/sudoku.js` and `scripts/generate-puzzles.mjs`, so they always measure the current code.

| Script | Chapter | What it does | Runtime |
|---|---|---|---|
| `node docs/book/tools/yield.mjs 40 300` | 9.4, experiments 1–2 | Attempts per accepted puzzle per phase (40 each), and 300 random minimal puzzles rated | ~25 s |
| `node docs/book/tools/profile.mjs` | 9.4, experiment 3 | Breathing room by tenth of the solve, per phase | ~10 s |
| `node docs/book/tools/breaks.mjs` | 9.4, experiment 4 | Position of breakthroughs in the solve | ~5 s |
| `node docs/book/tools/minimal.mjs` | 9.4 | How many bank puzzles are minimal | ~2 min |
| `node docs/book/tools/extra.mjs` | 9.4 | Openings, breathing-room percentiles, first-breakthrough shares | ~10 s |
| `node docs/book/tools/compare.mjs p0001 p0275 …` | 7.4 | Scores the named puzzles with three summaries and prints fingerprints | ~1 s |
| `node docs/book/tools/figures.mjs` | all | Redraws the SVG figures from the numbers above | ~1 s |

The figure script contains the measured numbers as constants, so figures are reproducible without rerunning the experiments. If the solver or bank changes, rerun the experiments and update the constants.

The yield experiment uses its own seeds (777 + phase for the targets, 4242 for the baseline), separate from the bank's seed, so it does not touch `data/puzzles.json`.
