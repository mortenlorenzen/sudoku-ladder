# Appendix A. Technique reference

> A compact reference for the techniques named in this book: what each looks like, what it does, how to detect it in code, and what notation a human needs to see it. Diagrams use a simple text notation: `·` an empty cell where the digit is possible, `x` a cell where the digit is ruled out, `X` the digit placed, `■` a cell the technique removes the digit from, and `#` an unrelated filled cell.

## A.1 Overview

| Technique | Tier | Kind | Notation to see it | Sudoku Ladder tag | Detection cost |
|---|---|---|---|---|---|
| Full house | 1 | place | none | `near-full-single` | trivial |
| Hidden Single | 1 | place | none | `hidden-single` | 27 units × 9 digits |
| Naked Single | 1 | place | none (counting) | `naked-single` | 81 cells |
| Pointing | 2 | eliminate | none (wall) / candidates | `pointing` | 9 blocks × 9 digits |
| Box-Line | 2 | eliminate | none (wall) / candidates | `box-line` | 18 lines × 9 digits |
| Snyder single | 2 | place | Snyder | `snyder-single` | fixpoint over notes |
| Snyder Hidden Pair | 2 | eliminate | Snyder | `snyder-hidden-pair` | pairs of notes per block |
| Stacked Snyder pairs | 2–3 | eliminate | Snyder | `snyder-stacked-pairs` | pairs across block columns/rows |
| Naked Pair / Triple | 3 | eliminate | full candidates | `naked-pair`, `naked-triple` | subsets of cells per unit |
| Hidden Pair / Triple | 3 | eliminate | full candidates | `hidden-pair`, `hidden-triple` | subsets of digits per unit |
| X-Wing | 4 | eliminate | full candidates (or stacked Snyder pairs in one band) | `x-wing` | pairs of lines per digit |
| Swordfish | 4 | eliminate | full candidates | – | triples of lines per digit |
| Skyscraper | 5 | eliminate | full candidates | – | pairs of conjugate lines |
| XY-Wing | 5 | eliminate | full candidates | – | bivalue triples |
| Unique Rectangle | 6 | eliminate | full candidates | – | rectangles over two bands |
| XY-Chain / AIC | 6 | eliminate | full candidates | – | graph search |

## A.2 Singles

### Full house

A unit with exactly one empty cell. The missing digit goes there.

```
Row 5:  3 8 1 | 6 · 2 | 9 4 7      -> the empty cell must be 5
```

### Hidden Single

A digit that has only one possible cell in a unit.

```
Block 4, digit 8 (from Figure 4.1):
  x x x      row 4 already has an 8
  x x ·      columns 1 and 2 already have an 8  -> 8 goes in r5c3
  x x x      row 6 already has an 8
```

**Code idea:** for each unit and digit not yet placed, collect cells where the digit is a candidate; if exactly one, place it.

### Naked Single

A cell where eight different digits are already visible in its row, column and block.

**Code idea:** `popcount(candidates(cell)) === 1`.

**Human tip** (from the method in `docs/sudoku-teknikker.md`): only check cells with at least 12 filled peers; with fewer, a Naked Single is very unlikely.

## A.3 Walls: Pointing and Box-Line

### Pointing

In a block, all places for a digit lie on one line. The digit can be removed from that line outside the block.

```
Block 1, digit 7:            Row 1 outside block 1:
  · · x                        ■ ■ ■ | ■ ■ ■
  x x x
  x x x
-> 7 is in r1c1 or r1c2, so no other cell of row 1 can be 7
```

### Box-Line (claiming)

On a line, all places for a digit lie in one block. The digit can be removed from the rest of that block.

```
Row 3, digit 4: possible only in c4, c5 (both in block 2)
-> remove 4 from the other cells of block 2 (rows 1 and 2)
```

**In Sudoku Ladder phase 1** these are not moves: they are "walls" used while scanning one digit, and forgotten afterwards. In phase 3 they are elimination moves on candidates.

## A.4 Snyder deductions (phase 2)

A **Snyder note** for digit X is written in a block when X has exactly two places there.

| Deduction | Pattern | Result |
|---|---|---|
| Snyder single | The notes of other digits occupy cells, so a cell or a unit is left with one option | Placement |
| Hidden Pair in a block | Two cells in a block carry the same two Snyder notes, e.g. {2, 9} and {2, 9} | Other digits are removed from both cells |
| Snyder wall | A Snyder pair on one line | The digit is removed from the rest of that line (a Pointing Pair that is remembered) |
| Stacked pairs | Snyder pairs for X in two blocks of the same block column, in the same two columns | X is removed from those two columns in the third block |

```
Stacked pairs for 5 (block column 1, columns 1 and 2):
 Block 1:  5 5 #      Block 4:  5 5 #      Block 7:  ■ ■ ·
           # # #                # # #                ■ ■ ·
           # # #                # # #                ■ ■ ·
-> 5 in block 7 must be in column 3
```

## A.5 Subsets

### Naked Pair

Two cells in a unit with the same two candidates. Those two digits can be removed from the other cells of the unit.

```
Row 2 candidates:  {3,8} {3,8} {1,3,6} {6,8,9} ...
-> remove 3 and 8 from every other cell of row 2
```

### Hidden Pair

Two digits that, within a unit, fit only in the same two cells. All other candidates can be removed from those two cells.

```
Column 6: digits 2 and 7 are possible only in r3c6 and r8c6
r3c6 {1,2,4,7} -> {2,7}     r8c6 {2,5,7,9} -> {2,7}
```

### Triples

The same idea with three cells and three digits. A Naked Triple does not need every cell to have all three digits: {1,2}, {2,3}, {1,3} is a valid triple. **Code idea:** for each unit, test every combination of 3 empty cells whose candidate union has size 3 (Hall's theorem, Chapter 3.5).

## A.6 Fish

### X-Wing

In two rows, digit X is possible in exactly the same two columns. X can be removed from those columns in all other rows.

```
        c2    c7
 r3     ·  …  ·       (only these two in row 3)
 r8     ·  …  ·       (only these two in row 8)
-> remove X from c2 and c7 in all other rows
```

The method's memory aid: **find it on the rows, delete in the columns** (and the other way round).

### Swordfish

Three rows where X's places lie in the same three columns (each row has two or three of them). X is removed from those columns in other rows.

## A.7 Beyond the ladder

| Technique | Pattern in one line | Why it is harder |
|---|---|---|
| Skyscraper | Two rows each with exactly two places for X, sharing one column; the two "roof" cells see each other's targets | Needs two conjugate pairs and a shared-peer check |
| 2-String Kite | A row pair and a column pair for X linked in one block | Mixed unit types |
| XY-Wing | Pivot {A,B}, pincers {A,C} and {B,C}; cells seeing both pincers lose C | Three cells, two bivalue links |
| W-Wing | Two identical bivalue cells linked by a strong link on one digit | Remote connection |
| Unique Rectangle | Avoid a deadly pattern of four cells in two blocks with the same two candidates | Relies on the promise of uniqueness |
| XY-Chain, AIC | Alternating chains of strong and weak links | Long dependency chains |
| Forcing chains, nets | "If this cell is A, then …" explored in several branches | Close to guided search |

These are candidates for new rungs on the Sudoku Ladder (PRD section 9).
