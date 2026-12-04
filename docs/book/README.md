# Making Sudokus That Feel Good

### Theory, methods and practice of Sudoku generation, with a close look at the Sudoku Ladder generator

*A book in Markdown. December 2026.*

---

## Preface

Millions of Sudokus are printed and played every day, and almost all of them are made by computers. Making *a* valid Sudoku is a solved problem: a few dozen lines of code can produce one in milliseconds. Making a Sudoku that **feels good** to a particular person is not solved. A puzzle can be valid, unique and correctly rated as "Medium", and still feel dull, unfair or random.

This book is about closing that gap. It takes an academic but practical route: we look at what research and expert setters say about what makes a puzzle pleasant, at the mathematics that limits what is possible, at the algorithms that generate and grade puzzles, and at where AI can help. Then we take one real generator, the one behind the **Sudoku Ladder** app in this repository, open it up, measure it, and compare it with the established methods.

The book favours pictures over paragraphs. Where a table, a diagram or a chart says it better, you get the table, the diagram or the chart.

## Who this book is for

| If you are … | Read especially |
|---|---|
| a puzzle designer who wants puzzles to feel right | Chapters 2, 7, 10 |
| a programmer building a generator | Chapters 3, 5, 6, 7 |
| curious about AI and puzzles | Chapter 8 |
| the owner of Sudoku Ladder | Chapters 9 and 10, then 11 |
| new to Sudoku | Chapters 1 and 4 first |

## Contents

| # | Chapter | What you get |
|---|---|---|
| 1 | [What is Sudoku?](01-what-is-sudoku.md) | Rules, vocabulary, notation and a short history from Euler to apps |
| 2 | [When does a Sudoku feel good?](02-when-does-a-sudoku-feel-good.md) | Flow, player profiles, and ten measurable dimensions of "feel" |
| 3 | [The mathematics of Sudoku](03-mathematics.md) | Latin squares, counting, symmetry, clue bounds, complexity, and four ways to model the puzzle |
| 4 | [How people solve Sudokus](04-how-people-solve.md) | The technique ladder, notation styles and why a human model is the heart of generation |
| 5 | [Generation I: building blocks](05-generation-building-blocks.md) | Making full grids, checking uniqueness, the code you need |
| 6 | [Generation II: strategies](06-generation-strategies.md) | Digging, building up, symmetry, patterns, rejection, local search, metaheuristics, SAT, hand-setting |
| 7 | [Evaluating Sudokus](07-evaluating-sudokus.md) | Difficulty graders, "feel" metrics, and how to test with people |
| 8 | [Where AI helps](08-ai-and-sudoku.md) | Neural solvers, LLMs, player modelling, and a practical architecture |
| 9 | [The Sudoku Ladder method](09-the-sudoku-ladder-method.md) | How this repository's generator works, measured, and compared |
| 10 | [Recipes for player profiles](10-recipes-for-player-profiles.md) | Concrete generator settings for each kind of player |
| 11 | [Conclusion and key points](11-conclusion.md) | The ideas to keep, open questions, next steps |
| A | [Technique reference](appendix-a-technique-reference.md) | Every technique named in the book, with patterns and detection ideas |
| B | [Glossary and reproduction](appendix-b-glossary-and-reproduction.md) | Terms, and how to rerun every experiment |
| – | [References](references.md) | All sources, grouped by topic |

Figures are in [`figures/`](figures/). The scripts that produced the measurements in Chapter 9 are in [`tools/`](tools/) and can be rerun from the repository root.

## How to read the book

```mermaid
flowchart LR
    A[1 What is Sudoku] --> B[2 Feel]
    A --> C[3 Mathematics]
    C --> D[4 How people solve]
    B --> D
    D --> E[5 Building blocks]
    E --> F[6 Strategies]
    F --> G[7 Evaluation]
    G --> H[8 AI]
    G --> I[9 Sudoku Ladder]
    H --> J[10 Recipes]
    I --> J
    J --> K[11 Conclusion]
```

Chapters 1 to 4 are the foundation. Chapters 5 to 8 are the toolbox. Chapters 9 and 10 apply the toolbox to one real project.

## Conventions

| Convention | Meaning |
|---|---|
| `r4c7` | The cell in row 4, column 7. Rows and columns count from 1, top-left |
| Block 1 … 9 | The 3×3 boxes, numbered left to right, top to bottom |
| Givens or clues | The digits printed in the puzzle |
| `530070000…` | An 81-character puzzle string, row by row, `0` or `.` for empty |
| Phase 1/2/3 | Sudoku Ladder's notation levels: no notes, Snyder notes, full candidates |
| [Author Year] | A source listed in [References](references.md) |

A note on evidence: the book separates three kinds of claims. **Established** results (counted, proved or measured in published work) carry a citation. **Practitioner knowledge** (what experienced setters and app makers report) is marked as such. **Our own measurements** on the Sudoku Ladder bank are marked as experiments and can be reproduced with the scripts in `tools/`.
