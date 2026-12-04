# Chapter 1. What is Sudoku?

> **In this chapter:** the rules in one sentence, the vocabulary used in the rest of the book, and a short history that explains why almost every Sudoku you see today was made by a computer.

## 1.1 The rules

A classic Sudoku is a 9×9 grid divided into nine 3×3 blocks. Some cells already contain digits. The task:

> **Fill every empty cell with a digit from 1 to 9 so that each row, each column and each 3×3 block contains every digit exactly once.**

That is the entire rulebook. There is no arithmetic: the digits could be letters, colours or animals. Sudoku is a puzzle of **placement and exclusion**, not of numbers.

![A classic 30-clue puzzle](figures/fig-1-1-example-puzzle.svg)

*Figure 1.1. The puzzle used as the standard example on Wikipedia's Sudoku page and as the first puzzle (`p0001`) in the Sudoku Ladder bank. It has 30 givens and can be solved with one technique only, the Hidden Single.*

A well-formed published Sudoku has one more, unwritten rule: **it has exactly one solution**. Players rely on this. A puzzle with two solutions forces a guess somewhere, and a guess feels like cheating to most solvers. Uniqueness is therefore the first quality requirement of every generator in this book.

## 1.2 Vocabulary

The book uses a small vocabulary throughout. The table is a reference; you do not need to learn it now.

| Term | Meaning | Example |
|---|---|---|
| **Cell** | One of the 81 squares | `r1c1` holds 5 in Figure 1.1 |
| **Unit** (or house) | A row, a column or a block: 27 units in total | Row 1, column 4, block 5 |
| **Peers** | The 20 other cells that share a unit with a cell | `r1c1` has 8 row peers, 8 column peers, 4 more in its block |
| **Givens / clues** | The digits printed in the puzzle | 30 in Figure 1.1 |
| **Candidate** | A digit that is not yet ruled out for an empty cell | `r1c3` could be 1, 2 or 4 |
| **Pencil marks / notes** | Candidates written into cells by the solver | Small digits in a corner or centre |
| **Placement** | Writing a final digit | "Put 4 in `r1c3`" |
| **Elimination** | Removing a candidate | "7 cannot be in `r5c5`" |
| **Technique** | A named, repeatable reasoning pattern that justifies a placement or elimination | Hidden Single, X-Wing |
| **Grade / rating** | A label or number for how hard a puzzle is | "Medium", SE 2.3, Phase 2 |
| **Minimal puzzle** | A puzzle where removing any given creates a second solution | Most hard newspaper puzzles |
| **Solution grid** | The completed 9×9 square | 81 digits, no blanks |

## 1.3 Where Sudoku comes from

Sudoku has a long ancestry in mathematics and a short, explosive history as a mass-market puzzle.

```mermaid
timeline
    title From Latin squares to apps
    1782 : Euler studies Latin squares (the 36 officers problem)
    1892 : Le Siècle (Paris) prints a 9x9 magic-square puzzle with 3x3 subsquares
    1895 : La France prints a near-Sudoku "carré magique diabolique"
    1979 : Dell Magazines publish "Number Place", attributed to Howard Garns
    1984 : Nikoli introduces it in Japan, Maki Kaji names it Sudoku
    1986 : Nikoli conventions spread - few givens and symmetric layouts
    1997-2004 : Wayne Gould writes a computer program that generates puzzles
    Nov 2004 : The Times (London) prints Su Doku - the global boom begins
    2006 : First World Sudoku Championship (Lucca, Italy)
    2012 : Proof that no 16-clue Sudoku exists
    2017-2020 : Cracking the Cryptic popularises hand-set variants on YouTube
    2025 : Sudoku becomes a standard AI reasoning benchmark
```

### The mathematical ancestor: Latin squares

A **Latin square** of order *n* is an *n*×*n* grid filled with *n* symbols so that each symbol appears once in every row and every column. Leonhard Euler studied them in the 18th century. A completed Sudoku grid is a Latin square of order 9 with one extra condition: the nine 3×3 blocks must also contain every symbol once. This makes Sudoku grids a special and much rarer family of Latin squares (Chapter 3 gives the numbers).

### French newspapers, 1892–1895

In 1892 the Paris daily *Le Siècle* published a partly filled 9×9 magic square with 3×3 subsquares. It needed arithmetic, not pure logic, so it was a precursor rather than a Sudoku. In 1895 the rival paper *La France* simplified the idea: each row, column and broken diagonal had to contain the digits 1 to 9, but the subsquares were not marked. Such puzzles ran in French papers for about a decade and disappeared around the First World War [Wikipedia: Sudoku].

### Number Place, 1979

The modern puzzle first appeared in May 1979 in Dell's puzzle magazines under the name *Number Place*. It is usually attributed to Howard Garns, a retired architect from Indiana, who died in 1989 before the puzzle became famous [Wikipedia: Sudoku].

### Nikoli and the name, 1984

In 1984 the Japanese puzzle publisher Nikoli introduced the puzzle in Japan. Its founder Maki Kaji gave it the name *Sūji wa dokushin ni kagiru* ("the digits must be single"), shortened to *Sudoku*. Kaji did not invent the rules, but Nikoli shaped the puzzle's culture [Nippon.com]. Nikoli's puzzles are **hand-made**: the setters build them so that the solve has a pleasing logical path. Nikoli is also reported to have set two conventions in the 1980s: at most 32 givens, and givens placed **symmetrically** [Clarity Media]. Both conventions are aesthetic choices, and both still matter for "feel" (Chapter 2).

### Wayne Gould and the boom, 1997–2005

Wayne Gould, a retired judge from New Zealand living in Hong Kong, found a Sudoku book in Tokyo in 1997 and spent about six years writing a program that could produce puzzles automatically. He offered puzzles to *The Times* in London, which printed its first "Su Doku" on 12 November 2004. Other papers followed within weeks, and by 2005 Sudoku was a worldwide craze [Wikipedia: Sudoku; Nippon.com].

The key point for this book: **the boom was made possible by a generator.** Newspapers needed a new puzzle every day, in several difficulty levels, forever. Hand setting could not supply that volume. From 2005 on, the default Sudoku has been machine-made.

### Competitions, variants and video

The World Sudoku Championship started in 2006. Thomas Snyder, who won it in 2007, 2008 and 2011, is also the person behind the **Snyder notation** that Sudoku Ladder is built around (Chapter 4) [Wikipedia: Thomas Snyder]. Snyder later founded the publisher Grandmaster Puzzles, which sells hand-crafted Sudokus with themes "that random computer generation could not produce" [GM Puzzles: The Art of Sudoku].

Since around 2017 the YouTube channel *Cracking the Cryptic* has popularised hand-set **variant** Sudokus (killer, thermometer, arrow and many more). Its archive of solves became the basis of an AI benchmark in 2025 (Chapter 8) [Sakana AI: Sudoku-Bench].

## 1.4 Two cultures of puzzle making

History has left two cultures, and this book tries to learn from both.

| | Machine-made ("computer") | Hand-made ("setter") |
|---|---|---|
| Typical source | Newspapers, apps, puzzle books | Nikoli, Grandmaster Puzzles, variant setters |
| Volume | Unlimited | A few puzzles per setter per week |
| Strength | Consistent grading, endless supply, every level | A designed logical path, themes, an "aha" moment |
| Typical weakness | Monotony, "random" feel, grading that misses the real experience | Cost, small supply, setters' personal taste |
| How difficulty is controlled | A rating algorithm filters random puzzles | The setter builds the path step by step |
| What players praise | "Always something new to play" | "It felt like the puzzle was talking to me" |

Snyder himself describes a middle way that he calls *partial setting automation*: a human chooses a pattern of givens and a starting idea, the computer fills in the rest and produces many candidates, and the human picks the one with the best solving path [GM Puzzles: Self-setting]. That hybrid, **human taste plus machine volume**, is the theme that runs through Chapters 6, 8 and 10.

## 1.5 Variants in one table

The book focuses on classic 9×9 Sudoku, but most ideas carry over to variants.

| Variant | Extra rule | Effect on generation |
|---|---|---|
| Smaller grids (4×4, 6×6) | Fewer digits and blocks | Good for beginners, quick to generate exhaustively |
| Diagonal (Sudoku X) | Both main diagonals contain 1–9 | Fewer valid grids, uniqueness with fewer clues |
| Killer | Cages with a given sum, often no givens at all | Clues are cages, not digits, so "clue removal" becomes "cage design" |
| Thermo, arrow, kropki … | Local constraints drawn on the grid | Hand-setting dominates, generators are harder to write |
| Jigsaw (irregular) | Blocks are irregular shapes | Block shape becomes a design parameter |

## 1.6 Key points

- Sudoku is a Latin square with an extra block rule. The puzzle is about exclusion, not arithmetic.
- A proper puzzle has exactly one solution. Every generator must guarantee this.
- The mass-market boom of 2004–2005 was driven by computer generation. Hand-setting survives where a designed, surprising solving path matters.
- The rest of the book is about getting some of the hand-made "feel" out of a machine.
