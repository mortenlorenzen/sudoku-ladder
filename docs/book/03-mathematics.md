# Chapter 3. The mathematics of Sudoku

> **In this chapter:** how many Sudokus exist, which transformations leave a puzzle "the same", how few clues a puzzle can have, why Sudoku is hard for computers in theory and easy in practice, and four mathematical models of the puzzle. Each section ends with what it means for a generator.

You do not need any of this to *play* Sudoku. You need some of it to *make* Sudokus well: it tells you what is possible, what is expensive, and which shortcuts are safe.

## 3.1 From Latin squares to Sudoku grids

A Latin square of order 9 is a 9×9 grid where every row and every column contains 1–9 once. A Sudoku solution grid is a Latin square that *also* satisfies the block rule. The block rule is a strong filter:

| Object | Count | Approximate |
|---|---|---|
| Latin squares of order 9 | 5,524,751,496,156,892,842,531,225,600 | 5.5 × 10²⁷ |
| Sudoku solution grids | 6,670,903,752,021,072,936,960 | 6.7 × 10²¹ |
| Essentially different Sudoku grids (up to symmetry) | 5,472,730,538 | 5.5 × 10⁹ |

*Sources: grid count by Felgenhauer and Jarvis (2005), first posted by Stertenbrink in 2003; essentially different grids by Russell and Jarvis (2006) using Burnside's lemma [Felgenhauer & Jarvis 2006; Russell & Jarvis 2006; Wikipedia: Mathematics of Sudoku]. The Latin square count is the published value for order 9 [Improbable Research 2007].*

Only about one Latin square in a million is a valid Sudoku grid. Still, 6.7 × 10²¹ is so large that a generator that picks grids at random will never repeat one in practice.

### How the grids were counted

The count is a nice example of reducing a huge search with symmetry.

```mermaid
flowchart TD
    A["Fix block 1 as 1..9 in order<br/>(relabel digits: factor 9!)"] --> B["Enumerate fillings of blocks 2 and 3<br/>(the top band)"]
    B --> C["Group top bands that are equivalent<br/>under row/column swaps and relabelling"]
    C --> D["Count completions of one representative<br/>per group by backtracking"]
    D --> E["Multiply by group sizes and by 9!"]
    E --> F["6,670,903,752,021,072,936,960"]
```


### A small world to think in: 4×4 Sudoku

Many of the ideas in this chapter can be checked by hand on the 4×4 version (sometimes called *Shidoku*), with 2×2 blocks and digits 1–4.

| Property | 4×4 | 9×9 |
|---|---|---|
| Solution grids | 288 | 6.7 × 10²¹ |
| Essentially different grids | 2 | 5,472,730,538 |
| Fewest clues for a unique puzzle | 4 | 17 |
| Peers per cell | 7 | 20 |
| Exact cover size (rows × columns) | 64 × 64 | 729 × 324 |

Counting the 288 is a nice exercise: fix the top-left block as 1 2 / 3 4 (4! = 24 relabellings), and there are exactly 12 ways to complete the grid, so 24 × 12 = 288. Small grids are also the natural first rung for a **newcomer** profile, and generators for them can enumerate every grid instead of sampling.

## 3.2 Symmetry: when are two Sudokus "the same"?

Some transformations of a grid always produce another valid grid. They also preserve every logical property of a puzzle: the same techniques are needed in the same order. They form a group with a known size.

| Transformation | Choices | Factor |
|---|---|---|
| Relabel the digits (e.g. swap every 3 and 7) | 9! | 362,880 |
| Permute the three bands (groups of three rows) | 3! | 6 |
| Permute rows inside each band | (3!)³ | 216 |
| Permute the three stacks (groups of three columns) | 3! | 6 |
| Permute columns inside each stack | (3!)³ | 216 |
| Transpose (reflect in the main diagonal) | 2 | 2 |
| **Total** | 9! · 6⁸ · 2 | **1,218,998,108,160** |

The geometric part alone (everything except relabelling) has 6⁸ · 2 = 3,359,232 elements. Rotations by 90° and other reflections are combinations of the moves above.

> **Generator consequence 1: one good puzzle is a trillion puzzles.** Applying a random element of this group to a puzzle gives a puzzle that *looks* new but solves identically: same techniques, same bottlenecks, same rating. This is the cheapest way to multiply a curated set. It is also a trap: players who solve many puzzles may sense "I've seen this" if the underlying logic repeats. Use it to vary appearance, not to replace variety in logic.

## 3.3 How many clues?

### The bounds

| Fact | Value | Source |
|---|---|---|
| Fewest clues for a uniquely solvable 9×9 Sudoku | **17** (no 16-clue Sudoku exists) | Exhaustive search, [McGuire, Tugemann & Civario 2014] |
| Known distinct 17-clue puzzles (up to symmetry) | about 49,000 (Gordon Royle's collection) | [Wikipedia: Mathematics of Sudoku] |
| Fewest clues known with 180° rotational symmetry | 18 | [Wikipedia: Glossary of Sudoku] |
| Largest known *minimal* puzzle | 40 clues | [Wikipedia: Mathematics of Sudoku] |
| Digits that must appear among the givens | at least 8 of the 9 | [Herzberg & Murty 2007] |

The last fact has a simple reason: if two digits are both missing from the givens, you can swap them in any solution and get a second solution.

### Minimum versus minimal

Two words are easy to confuse:

| Word | Meaning | Example |
|---|---|---|
| **Minimum** | The fewest clues *any* Sudoku can have | 17 |
| **Minimal** | A puzzle from which *no* clue can be removed without losing uniqueness | A minimal puzzle can have 17, 24 or 40 clues |

Most generators that "dig holes" until they cannot dig further produce minimal puzzles with roughly 22–27 clues. Chapter 9 shows a measured distribution: 300 random minimal puzzles had between 21 and 28 clues, with a median around 24–25.

### Clues and difficulty

It is tempting to think fewer clues means harder. The relationship is weak:

- The famously hard "Platinum Blonde" puzzle has 21 clues, while many 17-clue puzzles are easier [Ercsey-Ravasz & Toroczkai 2012].
- Rhyd Lewis found an **easy–hard–easy** pattern for his stochastic solver: puzzles with very many or very few givens were easier for it than those in a middle band [Lewis 2007]. (Very few givens give a search algorithm freedom; for a human, few givens usually means more work.)
- Pelánek's evaluation found that simple counts like the number of givens are much weaker predictors of human solving time than models of the solving process [Pelánek 2014].

> **Generator consequence 2:** clue count is a useful *aesthetic* and *breathing-room* knob (more clues give more easy moves), not a difficulty knob. Control difficulty with a solver, not with a clue target.

## 3.4 Complexity: hard in theory, easy in practice

Generalise Sudoku to an *n²* × *n²* grid with *n* × *n* blocks. Then:

| Question | Complexity | Source |
|---|---|---|
| Does this partial grid have a solution? | NP-complete | [Yato & Seta 2003] |
| Given one solution, is there **another** one? (the uniqueness check) | NP-complete (ASP-complete) | [Yato & Seta 2003] |
| Is a puzzle with a promised unique solution still hard? | Yes, NP-hard under randomised reductions | Valiant–Vazirani, as discussed in [UCI Theory seminar notes] |

Yato and Seta explicitly connect the second result to puzzle *design*: checking that a puzzle has no second solution is, in general, as hard as solving it.

For the 9×9 grid none of this bites. A good backtracking solver decides uniqueness in microseconds to milliseconds. Benchmarks of fast solvers on a set of about 49,000 very hard puzzles show even general-purpose solvers handling hundreds to thousands of puzzles per second, and specialised solvers such as tdoku are faster still [tdoku]. The puzzle generator qqwing reports solving about 1,000 puzzles per second and generating about 40 per second [qqwing]. Complexity theory matters only for big variants (16×16, 25×25), where uniqueness checks become the bottleneck of generation.

> **Generator consequence 3:** for 9×9, you can afford to call a uniqueness check after *every* clue removal, thousands of times per puzzle. Sudoku Ladder does exactly that.

## 3.5 Four ways to model a Sudoku

Different mathematical models suit different tasks. A generator usually uses two or three of them.

| Model | Variables | Constraints | Best for | Weak for |
|---|---|---|---|---|
| **Graph colouring** | 81 vertices, colour = digit | 810 edges: adjacent cells differ | Theory (chromatic polynomials), intuition | Fast solving |
| **Exact cover** | 729 rows (cell, digit) | 324 columns: each cell filled, each digit once per row, column, block | Fast complete solving and counting solutions (Knuth's DLX) | Explaining steps to humans |
| **Boolean satisfiability (SAT)** | 729 Boolean variables *x(r,c,d)* | ~8,800–12,000 clauses | Adding exotic constraints, proving uniqueness, variants | Human-like grading |
| **Constraint satisfaction (CSP)** | 81 variables with domain 1–9 | 27 all-different constraints | Modelling *human* reasoning as propagation | Raw speed vs. specialised code |

### Graph colouring

Make each cell a vertex and join two vertices when the cells share a unit. Every cell has 20 neighbours (its peers), so the **Sudoku graph** has 81 vertices and 81 · 20 / 2 = 810 edges. A solution is a proper colouring with 9 colours, and 9 is the chromatic number because every unit is a 9-clique. Herzberg and Murty used this view to study how many colourings extend a partial colouring [Herzberg & Murty 2007; Wikipedia: Sudoku graph].

### Exact cover and Dancing Links

Donald Knuth's **Algorithm X** with **Dancing Links (DLX)** solves exact cover problems. For Sudoku, each of the 729 candidate placements "covers" four constraints out of 324: one cell, one row-digit, one column-digit and one block-digit. A solution picks 81 rows that cover every constraint exactly once [Knuth 2000]. DLX always branches on the constraint with the fewest remaining options, which is the same "most constrained cell first" idea that hand-written backtrackers use.

### SAT

Give a Boolean variable *x(r,c,d)* to "cell (r,c) holds d". Lynce and Ouaknine describe a **minimal encoding** (each cell holds at least one digit; each digit at most once per unit) and an **extended encoding** that adds redundant clauses (each cell at most one digit; each digit at least once per unit). Counting the clauses:

| Clause group | Minimal | Extended |
|---|---|---|
| Each cell has at least one digit | 81 | 81 |
| Each cell has at most one digit (36 pairs per cell) | – | 2,916 |
| Each digit at least once per unit (243 unit-digit pairs) | – | 243 |
| Each digit at most once per unit (36 pairs × 243) | 8,748 | 8,748 |
| **Total** | **8,829** | **11,988** |

With the extended encoding, plain **unit propagation**, the simplest SAT inference, solved about half of their test puzzles, and stronger polynomial rules such as **failed literal** detection solved more [Lynce & Ouaknine 2006]. Weber built a SAT-based solver without writing any search code, by handing the encoding to a SAT solver from the Isabelle theorem prover [Weber 2005]. A 2025 study used clause lengths from a SAT encoding as a difficulty metric that correlated well with the difficulty labels of four out of five websites [Eisenkolb-Vaithyanathan 2025].

### Constraint satisfaction and Hall's theorem

The CSP view is the one closest to human solving. Helmut Simonis showed that well-known human techniques are **propagation rules** for the all-different constraint: Hidden Singles, Naked and Hidden Pairs, X-Wing and Swordfish all appear as stronger or weaker forms of propagation, and redundant constraints (implemented with bipartite matching and flow algorithms) solve more puzzles without search [Simonis 2005].

The mathematics underneath the subset techniques is **Hall's marriage theorem**:

> In a unit, if some set of *k* cells can only take digits from a set of *k* digits, those digits are "used up" by those cells and can be removed from every other cell in the unit.

| Human technique | Hall's theorem form |
|---|---|
| Naked Single | *k* = 1: one cell, one possible digit |
| Naked Pair / Triple | *k* = 2 / 3 cells whose candidates together are only *k* digits |
| Hidden Pair / Triple | *k* = 2 / 3 digits that together fit only in *k* cells (the complement view) |
| X-Wing / Swordfish | The same idea applied to a digit across *k* rows and *k* columns ("fish") |

> **Generator consequence 4:** use the exact-cover or bitmask backtracking model to *count solutions*, and the CSP/technique model to *rate* and *explain*. Never mix them up: a solver that guesses cannot tell you how a human will experience a puzzle.

## 3.6 The difficulty landscape

Two lines of research treat difficulty as a property of the puzzle's "landscape" rather than of named techniques.

| Approach | Idea | Main finding | Source |
|---|---|---|---|
| Stochastic search | Count how hard simulated annealing works on a puzzle | Easy–hard–easy pattern by number of givens, like a phase transition | [Lewis 2007] |
| Dynamical systems | Turn Sudoku into a continuous-time system and watch how long it wanders chaotically | Difficulty ≈ escape rate from transient chaos; a "Richter scale" from 1 to 4 that tracks human ratings; no known puzzle reaches 4 | [Ercsey-Ravasz & Toroczkai 2012] |
| Statistical physics | Entropy of partially filled grids | A "freezing transition" where puzzles go from loose to rigid | [Problem Solving at the Edge of Chaos 2018] |

These measures are elegant and largely independent of human technique lists. They are good at spotting *very* hard puzzles. They say little about the order and rhythm of a human solve, which is what "feel" depends on. Chapter 7 compares them with technique-based graders.

## 3.7 Key points

- About 6.7 × 10²¹ grids exist, so random generation never runs out. Only about 5.5 billion are essentially different.
- A group of about 1.2 × 10¹² transformations preserves every logical property. Use it to vary appearance, not logic.
- 17 clues is the proven minimum. Minimal puzzles from hole-digging usually land at 22–27 clues. Clue count is a weak difficulty signal.
- Uniqueness checking is NP-complete in general but trivial for 9×9.
- Use exact cover or bitmask backtracking for counting, and a technique-based CSP model for rating. Hall's theorem explains the subset techniques.
