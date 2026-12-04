# Chapter 4. How people solve Sudokus

> **In this chapter:** the human technique ladder from Hidden Single to chains, the three styles of notation, and why a model of the human solver is the most important part of any generator that cares about feel.

## 4.1 Why a generator needs a model of the solver

A computer can solve any Sudoku by search: try a digit, follow the consequences, back up when a contradiction appears. A human almost never does that. People use a repertoire of **techniques**: named patterns that justify one placement or elimination without guessing. Difficulty, and most of feel, comes from *which* techniques are needed, *how often*, *how hard they are to spot*, and *how much the solver has to write down* to see them.

So a generator that wants to control feel must contain a **human-like solver**: a program that uses only human techniques, in roughly the order a human would try them, and records what it did. Every serious grader (Sudoku Explainer, HoDoKu, SudokuWiki, Pelánek's model, Sudoku Ladder) is built this way (Chapter 7).

```mermaid
flowchart LR
    G[Puzzle] --> S[Human-like solver]
    S -->|trace of steps| R[Rating and feel metrics]
    R --> D{Fits the target?}
    D -->|yes| K[Keep]
    D -->|no| X[Reject or modify]
```

## 4.2 The technique ladder

The table lists the common techniques roughly in the order solvers learn them. The tiers follow the broad consensus of solver programs and guides (Sudoku Explainer, HoDoKu, SudokuWiki). Exact numeric weights differ between programs, so only tiers are shown.

| Tier | Technique | What it does | Needs notes? | Letter in Sudoku Ladder |
|---|---|---|---|---|
| 1 Basic | **Full house / last cell** | A unit has one empty cell | No | b |
| 1 Basic | **Hidden Single** | A digit fits only one cell in a unit | No (scanning) | a |
| 1 Basic | **Naked Single** | A cell sees eight different digits | No, but needs counting | c |
| 2 Easy | **Pointing (locked candidates 1)** | A digit's places in a block are all on one line, so the rest of that line loses it | No, if used "in the head" | a (as a wall) |
| 2 Easy | **Box-Line (locked candidates 2)** | A digit's places on a line are all in one block, so the rest of the block loses it | No, if used in the head | a (as a wall) |
| 3 Medium | **Naked Pair / Triple** | 2 (3) cells share only 2 (3) candidates | Yes, full candidates | e |
| 3 Medium | **Hidden Pair / Triple** | 2 (3) digits fit only in the same 2 (3) cells | Usually; Snyder notes reveal block pairs | f (d in blocks) |
| 4 Hard | **X-Wing** | A digit's places in two rows lie in the same two columns | Yes, or stacked Snyder pairs | g |
| 4 Hard | Swordfish, Jellyfish | X-Wing with three or four lines | Yes | – |
| 5 Very hard | XY-Wing, XYZ-Wing, W-Wing | Short chains through bivalue cells | Yes | – |
| 5 Very hard | Skyscraper, 2-String Kite | Short single-digit chains | Yes | – |
| 6 Expert | Unique Rectangle | Uses the promise of uniqueness | Yes | – |
| 6 Expert | XY-Chain, AIC, Nice Loops | Long alternating chains | Yes | – |
| 7 Extreme | Forcing chains, nets, ALS | Deep "what if" logic, close to guided search | Yes, heavily | – |

![Cross-hatching for a Hidden Single](figures/fig-4-1-hidden-single.svg)

*Figure 4.1. The Hidden Single by cross-hatching: the solver follows each 8 along its row and column and finds only one free cell in block 4. No notes are needed.*

### What makes a step hard for a human?

Pelánek's research separates two sources of difficulty: the **complexity of individual steps** and the **dependency structure** between steps [Pelánek 2011]. The first is what technique tiers capture. The second is about how many options are open at once and how long the chains of dependency are. Inside a single technique, difficulty also varies:

| Factor | Easier | Harder |
|---|---|---|
| Unit type | Block | Row or column (for Hidden Singles) |
| How many open options | Many easy moves at once ("parallel") | Only one move available ("serial") |
| Distance | Pattern in one block | Pattern spread across the grid |
| Visibility | Uses placed digits only | Uses candidates that must be written or remembered |
| Digit frequency | Digit already placed 7–8 times | Digit placed 2–3 times |

The fourth factor, **visibility**, is the one that notation changes.

## 4.3 Three styles of notation

Solvers differ in how much they write down. This is a style choice, but it also changes which techniques are *visible*, and therefore how hard a puzzle feels.

| Style | What is written | Typical user | Sees directly | Cost |
|---|---|---|---|---|
| **No notes** (clean grid) | Only final digits | Newcomers, speed solvers on easy puzzles, purists | Singles, walls kept in the head | Memory; everything else is invisible |
| **Snyder notation** | A digit in the corner of a cell only when the digit has **exactly two** places in a block | Competition solvers | Pointing pairs, Hidden Pairs in blocks, "pushes" when one of the pair is placed, stacked pairs (a box-shaped X-Wing) | Little writing; rescanning needed |
| **Full candidates** (centre marks) | Every possible digit in every empty cell | Hard puzzles, learners of subsets and fish | Everything: Naked and Hidden subsets, X-Wing, chains | Much writing, error-prone bookkeeping |

Snyder notation is named after Thomas Snyder, three-time World Sudoku Champion. Guides describe it as marking a candidate only when it can go in exactly two cells of a 3×3 block, usually in the same corner of both cells [Sudoku Bliss]. It is popular in competition because it costs little time and reveals the most useful patterns. A known pitfall is that a cell with one Snyder mark is not a Naked Single: the cell may have other candidates that are simply not marked.

![A Snyder pair acting as a wall](figures/fig-4-2-snyder-pair.svg)

*Figure 4.2. A Snyder pair for 7 in block 1. Both marks lie in row 1, so 7 cannot be elsewhere in row 1. The pair is a Pointing Pair that the solver can see without writing full candidates.*

### Notation is a ladder of its own

```mermaid
flowchart LR
    N["No notes<br/>scan + walls in the head"] -->|stuck| S["Snyder notes<br/>pairs in blocks"]
    S -->|stuck| F["Full candidates<br/>subsets, X-Wing, chains"]
```

Experienced solvers follow this progression on a hard puzzle: scan first, add Snyder notes when scanning stalls, and fill in full candidates only when Snyder notes stop producing moves. Many write Snyder notes already during the first scan to save a pass [Sudoku Challenges blog; Minimal Sudoku]. Sudoku Ladder turns this progression into its difficulty scale (Chapter 9).

## 4.4 A worked opening

Here is how a human-like solver opens the puzzle in Figure 1.1 (Sudoku Ladder puzzle `p0001`). The trace is the actual output of the Sudoku Ladder solver.

| Step | Move | Technique | Where it was found |
|---|---|---|---|
| 1 | 1 in `r9c7` | Hidden Single | Block 9 |
| 2 | 1 in `r1c8` | Hidden Single | Block 3 |
| 3 | 1 in `r3c1` | Hidden Single | Block 1 |
| 4 | 1 in `r7c3` | Hidden Single | Block 7 |
| 5 | 3 in `r6c3` | Hidden Single | Block 4 |
| 6 | 4 in `r7c9` | Hidden Single | Block 9 |
| … | 45 more placements | Hidden Single | – |

The solver scans digit 1 first and places it in four blocks in a row. This is how many people really solve: **pick a digit and sweep the grid**. The whole puzzle takes 51 Hidden Singles. It never needs a Naked Single, a wall or a note, which makes it an ideal first puzzle.

## 4.5 Real examples of each kind of bottleneck

These puzzles from the Sudoku Ladder bank each need one characteristic step. Paste the strings into any Sudoku app to try them.

| Puzzle | Key step | Notation needed | Givens |
|---|---|---|---|
| `p0010` | A Pointing wall used while scanning | None | `000070305670000400200300008000108000080029000020003000700004100030950070100000243` |
| `p0304` | Hidden Pair in a block shown by two identical Snyder pairs | Snyder | `000065001305000000018000070007030000000097300400200080001080502040002010020000006` |
| `p0611` | Naked Pair | Full candidates | `500001000200060000004700000000005004072400000000300600023007500008200906100000087` |
| `p0603` | X-Wing | Full candidates | `002850600901003705000009800400030200009008000050000001007100006020040003100000008` |

## 4.6 What this means for generation

| Observation | Generator rule |
|---|---|
| Humans use a fixed repertoire, roughly in order | The rating solver should try techniques in that order and take the *first* applicable one |
| The same technique is easier or harder depending on notation | Rate by notation level as well as by technique |
| Dependency structure (serial vs. parallel) matters as much as technique tier | Measure how many easy moves are open at each step, not only the hardest step |
| Guessing feels unfair | Reject puzzles the human-like solver cannot finish |
| Learners need one new idea at a time | Tag puzzles with the techniques used so players can pick what to train |

## 4.7 Key points

- A **human-like solver** is the core of any generator that cares about feel: it is the measuring instrument.
- Techniques form a **ladder** from singles to chains. Tiers are broadly agreed; exact weights are not.
- **Notation** is a second ladder: none, Snyder, full candidates. It changes what is visible and therefore what is hard.
- Difficulty has two sources: **step complexity** and **dependency structure** [Pelánek 2011].
