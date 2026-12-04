# Chapter 6. Generation II: strategies

> **In this chapter:** the main families of generation strategy, each with an idea, a diagram or code, and its strengths for "feel". The chapter ends with a comparison table and a reference pipeline that combines the best parts.

## 6.1 A map of the strategies

```mermaid
mindmap
  root((Sudoku generation))
    Subtractive
      Random digging
      Digging to a clue target
      Rated digging
      Symmetric digging
    Additive
      Add clues until unique
      Solver-guided additions
    Pattern first
      Fixed shape of givens
      Partial setting automation
    Generate and test
      Rejection sampling by rating
      Technique-targeted search
    Optimisation
      Hill climbing on clues
      Simulated annealing
      Genetic algorithms
    Declarative
      SAT and CP with a uniqueness loop
    Reuse
      Symmetry shuffle of curated seeds
    Human
      Hand setting
      Computer-assisted setting
```

Most practical generators are **subtractive with generate-and-test** on top. The other families exist because subtractive digging gives poor control over the dimensions of feel from Chapter 2.

## 6.2 Subtractive generation: digging holes

Start from a full solution grid and remove givens one at a time. After each removal, check that the puzzle is still unique. If it is not, put the digit back.

```mermaid
flowchart TD
    A[Random full grid] --> B[Shuffle the 81 cells]
    B --> C{Next cell?}
    C -->|none left| Z[Done: minimal puzzle]
    C --> D[Remove its digit]
    D --> E{Still unique?}
    E -->|yes| F{Extra condition holds?<br/>e.g. rating ≤ target}
    E -->|no| G[Put it back]
    F -->|yes| H{Clue target reached?}
    F -->|no| G
    G --> C
    H -->|no| C
    H -->|yes| Y[Done: puzzle with target clue count]
```

### Variants

| Variant | Extra condition | Result | Feel control |
|---|---|---|---|
| **Random digging to minimal** | none | Minimal puzzle, ~22–27 clues | None: difficulty is whatever falls out |
| **Digging to a clue target** | stop at *n* clues | Non-minimal puzzle with *n* clues | Breathing room and on-ramp (more clues = gentler) |
| **Rated digging** | rating after removal must stay ≤ target | Puzzle that never exceeds the target level | Ceiling on difficulty, and with a final check, an exact level |
| **Ordered digging** | remove cells in a chosen order (e.g. sparse rows first) | Shapes the distribution of givens | Some control over where the hard part is |

### Code: rated digging

This is the heart of the Sudoku Ladder generator. The extra condition is "the solver still finishes in the wanted phase or a lower one":

```js
export function carve(solution, rand, phase, clues) {
  const grid = solution.slice();
  let count = 81;
  for (const cell of shuffle([...Array(81).keys()], rand)) {
    if (count <= clues) break;
    const keep = grid[cell];
    grid[cell] = 0;
    const givens = gridToString(grid);
    if (countSolutions(givens) !== 1) { grid[cell] = keep; continue; }
    const got = rate(givens).phase;
    if (got !== null && got <= phase) count--;
    else grid[cell] = keep;
  }
  return gridToString(grid);
}
```

*From `scripts/generate-puzzles.mjs`. The caller then keeps the puzzle only if its final phase equals the target.*

**What digging does well:** simple, fast, always produces a valid unique puzzle, easy to add conditions to.

**What it does badly:** it only ever *removes* information, so it has no way to *place* a bottleneck or an aha. Difficulty tends to rise as clues fall, but where in the solve the hard step lands is left to chance. Chapter 9 measures this for Sudoku Ladder: the first hard step lands, on average, about a quarter of the way through the solve.

## 6.3 Symmetric digging

Remove clues in symmetric groups (pairs for 180° rotation, quadruples for 90° rotation or double mirror). If the group cannot be removed without losing uniqueness, put the whole group back [Clarity Media].

| Symmetry | Group size | Look | Cost |
|---|---|---|---|
| None | 1 | Random scatter | Fewest clues possible |
| 180° rotation (Nikoli's favourite) | 2 (1 for the centre) | Balanced, "designed" | A few more clues on average; 18 is the minimum known |
| Mirror, left–right | 2 (1 on the axis) | Strong pattern | Slightly more clues |
| 90° rotation | 4 | Very regular | More clues, fewer puzzles reach high difficulty |
| Diagonal | 2 | Subtle | Slightly more clues |
| Dihedral (all of the above) | up to 8 | Ornamental | Many clues; 24-clue example known [Wikipedia: Glossary of Sudoku] |


### Code: symmetric digging (180° rotation)

```js
export function carveSymmetric(solution, rand) {
  const grid = solution.slice();
  // Each cell is paired with its 180° partner; the centre (40) pairs with itself.
  const groups = [];
  for (let c = 0; c <= 40; c++) groups.push(c === 40 ? [40] : [c, 80 - c]);
  for (const group of shuffle(groups, rand)) {
    const keep = group.map((c) => grid[c]);
    for (const c of group) grid[c] = 0;
    if (countSolutions(gridToString(grid)) !== 1) group.forEach((c, i) => (grid[c] = keep[i]));
  }
  return gridToString(grid);
}
```

Adding a rating ceiling works exactly as in `carve()`: rate after each group removal and restore the group if the rating goes above the target.

Symmetry has little effect on logic, and the first placement already breaks it. Its effect on feel is aesthetic: it signals care and makes the puzzle look intentional [Clarity Media]. For the **aesthete** profile it is close to mandatory. For other profiles it is a cheap bonus.

## 6.4 Additive generation: building up

Start from an empty grid and a hidden solution. Add givens from the solution until the puzzle is unique.

| Variant | How the next given is chosen | Feel control |
|---|---|---|
| Random additions | Random cell from the solution | Weak, similar to digging |
| Most-constraining additions | The cell that eliminates the most remaining solutions | Few clues, efficient |
| **Solver-guided additions** | Run the human-like solver until it gets stuck; add a given that unblocks it with the *intended* technique | Strong: you choose where bottlenecks are and what they need |

Solver-guided additions are the closest an automatic method gets to how hand-setters work. A sketch:

```js
function buildForPath(solution, targetPath, rand) {
  const givens = new Array(81).fill(0);
  seedOpening(givens, solution, rand);              // a few givens so the start is easy
  for (;;) {
    const { solved, stuckState } = solveLikeAHuman(givens, ALLOWED_TECHNIQUES);
    if (solved) return givens;
    // Candidate unblocking givens, ranked by how well the next bottleneck
    // matches the target path (technique wanted, position in the solve).
    const options = emptyCells(stuckState).map((cell) => ({ cell, score: scoreAgainstPath(givens, cell, solution, targetPath) }));
    const best = pickWeighted(options, rand);
    givens[best.cell] = solution[best.cell];
  }
}
```

The cost is design effort: you must define `scoreAgainstPath`. In return you can generate puzzles with, for example, "one Snyder bottleneck at 50–70% of the solve and no other hard step", which digging only finds by luck.

## 6.5 Pattern first

Choose *where* the givens go before choosing *what* they are. The shape becomes the design: a letter, a heart, a spiral, a symmetric frame.

```mermaid
flowchart LR
    A[Choose a mask:<br/>which cells are givens] --> B[Random full grid]
    B --> C[Read the givens<br/>through the mask]
    C --> D{Unique and<br/>on target?}
    D -->|no| B
    D -->|yes| E[Keep]
```

The odds that a random grid seen through a fixed mask gives a unique puzzle depend on the mask. Masks with 26–30 well-spread cells succeed often enough. Masks with very few cells, or cells concentrated in a few units, rarely do. Puzzle communities have long played "pattern games" in which many setters solve for the same mask.

Thomas Snyder describes **partial setting automation** as a practical hybrid: the human chooses the pattern and a seed idea, the computer completes many candidates, and the human picks the one with the best solving path and novelty [GM Puzzles: Self-setting].

## 6.6 Generate and test (rejection sampling)

Make puzzles with any method, rate them, keep those that hit the target. This is the most common approach in apps and newspapers, and it is how HoDoKu creates puzzles of a chosen level: a puzzle whose score is too low for the level is discarded [HoDoKu docs].

The cost is set by **how rare the target is**. Our measurement on the Sudoku Ladder generator (Chapter 9):

| Target | Attempts per accepted puzzle | Time per accepted puzzle |
|---|---|---|
| Phase 1 (no notes) | 1.0 | about 15 ms |
| Phase 2 (Snyder notes) | 4.7 | about 94 ms |
| Phase 3 (full candidates, up to X-Wing) | 19.9 | about 405 ms |

Rare targets (an X-Wing bottleneck, a specific technique, a specific rhythm) can require thousands of attempts. Two cures:

| Cure | Idea |
|---|---|
| Narrow the search early | Check a cheap necessary condition during digging (Sudoku Ladder's "phase ≤ target" check) so fewer finished puzzles miss |
| Targeted search | HoDoKu lets you search for puzzles that contain a chosen technique, and can even rate a puzzle "solved up to the point where the technique appears" for training [HoDoKu docs] |

## 6.7 Optimisation: searching the space of puzzles

Treat generation as an optimisation problem: a puzzle has a **fitness** (how close it is to the target), and small changes move it around the space.

| Move | Effect |
|---|---|
| Remove a given | Usually harder, may break uniqueness |
| Add a given from the solution | Usually easier |
| Move a given to another cell | Changes structure at constant clue count |
| Swap the solution grid | Large jump |

```mermaid
flowchart LR
    A[Current puzzle] --> B[Random small change]
    B --> C{Unique?}
    C -->|no| A
    C -->|yes| D[Rate and compute fitness]
    D --> E{Better, or accepted<br/>by temperature?}
    E -->|yes| F[Becomes current]
    E -->|no| A
    F --> A
```

| Algorithm | Acceptance rule | Notes |
|---|---|---|
| Hill climbing | Only improvements | Simple; gets stuck on plateaus |
| Simulated annealing | Worse moves accepted with falling probability | Lewis applied it to solving Sudoku and used generated instances to study difficulty [Lewis 2007] |
| Genetic algorithms | Populations, crossover, mutation | Mantere and Koljonen used GAs to solve, rate and generate Sudokus [Mantere & Koljonen 2007] |
| Search-based PCG | Any of the above, with a designed fitness from player models | General framework from game AI [Togelius et al. 2011] |

The power of optimisation is that **fitness can be any combination of the feel metrics** from Chapter 2. Example fitness for a "relaxer" puzzle:

```js
function fitnessRelaxer(trace) {
  const m = feelMetrics(trace);                 // see Chapter 7
  return  - 5 * Math.abs(m.peakTier - 1)       // stay at singles and walls
          - 3 * m.bottlenecks                   // no stalls
          + 1 * Math.min(m.meanOpenMoves, 8)    // wide breathing room
          + 2 * (m.openingMoves >= 4 ? 1 : 0);  // easy start
}
```


### Code: simulated annealing towards a feel target

```js
export function anneal(solution, start, fitness, rand, { steps = 2000, t0 = 2.0, t1 = 0.05 } = {}) {
  let cur = start.slice(), curFit = fitness(cur);
  let best = cur, bestFit = curFit;
  for (let k = 0; k < steps; k++) {
    const t = t0 * Math.pow(t1 / t0, k / steps);              // geometric cooling
    const next = mutate(cur, solution, rand);                  // remove, add or move one given
    if (countSolutions(gridToString(next)) !== 1) continue;    // stay valid
    const f = fitness(next);                                   // rate + feel metrics
    if (f >= curFit || rand() < Math.exp((f - curFit) / t)) {
      cur = next; curFit = f;
      if (f > bestFit) { best = next; bestFit = f; }
    }
  }
  return { givens: gridToString(best), fitness: bestFit };
}

function mutate(givens, solution, rand) {
  const g = givens.slice();
  const filled = [], empty = [];
  g.forEach((d, c) => (d ? filled : empty).push(c));
  const r = rand();
  if (r < 0.4 && filled.length > 17) g[filled[Math.floor(rand() * filled.length)]] = 0;   // remove
  else if (r < 0.7) { const c = empty[Math.floor(rand() * empty.length)]; g[c] = solution[c]; } // add
  else {                                                                                   // move
    const from = filled[Math.floor(rand() * filled.length)], to = empty[Math.floor(rand() * empty.length)];
    g[from] = 0; g[to] = solution[to];
  }
  return g;
}
```

Because each fitness call runs the rater (about 2.5 ms for Sudoku Ladder), 2,000 steps cost around 5 seconds: too slow for live generation of every puzzle, but fine for building a curated bank or a daily puzzle.

## 6.8 Declarative generation: SAT and constraint programming

SAT and CP solvers can *find* a puzzle that meets structural constraints: a given pattern, a symmetry, a set of digits in certain cells. Uniqueness is harder, because it says "there is no *other* solution", a statement about all grids. The standard trick is a loop that adds counterexamples:

```mermaid
sequenceDiagram
    participant G as Generator (SAT/CP)
    participant V as Verifier (uniqueness)
    G->>V: candidate givens + intended solution
    V-->>G: a second solution exists (counterexample)
    Note over G: add a constraint: the givens must<br/>exclude this counterexample
    G->>V: new candidate
    V-->>G: unique
    Note over G: accept
```

This is heavy machinery for classic 9×9, where digging is cheap. It shines for **variants**, where the "clues" are cages, arrows or inequalities and there is no simple way to dig.

## 6.9 Reuse: transform curated seeds

Keep a small set of excellent puzzles (hand-set or carefully selected) and present each with a random element of the 1.2 × 10¹² symmetry group (Chapter 3.2). The logic, the bottlenecks and the aha stay exactly the same, so the quality is guaranteed.

| Pro | Con |
|---|---|
| Zero risk: quality is known | Logic repeats; heavy players may recognise patterns |
| Fast, no rater needed at runtime | Needs a curated seed set |
| Great for a daily puzzle or a tutorial series | Not a source of variety on its own |

## 6.10 Human setting

Hand-setters build puzzles forward from an idea: a break-in, a theme, a technique to showcase. They place givens to force the intended path and test the puzzle with software for uniqueness. Grandmaster Puzzles sells collections of such puzzles with the explicit claim that they have themes random generation could not produce [GM Puzzles: The Art of Sudoku]. The variant puzzles featured on *Cracking the Cryptic* are almost all hand-set, and the channel's solve videos are a rich record of how people experience a designed path [Sakana AI: Sudoku-Bench].

What machines can learn from setters:

| Setter habit | Machine equivalent |
|---|---|
| Start from the break-in, not from a full grid | Solver-guided additions (6.4) with a target path |
| Test-solve and adjust | Rate, compute feel metrics, optimise (6.7) |
| Prefer one elegant key step over many routine ones | Fitness that rewards a single bottleneck with a rare technique, followed by a cascade |
| Symmetry and few givens | Symmetric digging (6.3) |
| Throw most attempts away | Generate and test (6.6) |

## 6.11 Comparing the strategies

| Strategy | Difficulty control | Feel control (rhythm, aha) | Aesthetics | Variety | Cost per puzzle | Code complexity |
|---|---|---|---|---|---|---|
| Random digging | ✗ | ✗ | ✗ | ✓✓ | ✓✓ very low | ✓✓ trivial |
| Digging to a clue target | ~ | ~ breathing room | ~ | ✓✓ | ✓✓ | ✓✓ |
| Rated digging + test | ✓✓ | ~ | ✗ | ✓✓ | ✓ low to medium | ✓ needs a rater |
| Symmetric digging | ~ | ✗ | ✓✓ | ✓ | ✓ | ✓✓ |
| Solver-guided additions | ✓✓ | ✓✓ | ~ | ✓ | ✓ medium | ~ design work |
| Pattern first | ~ | ✗ | ✓✓ | ✓ | ~ many retries | ✓ |
| Optimisation (SA, GA) | ✓✓ | ✓✓ with a good fitness | ✓ if in fitness | ✓ | ~ high | ~ |
| SAT / CP with uniqueness loop | ✓ | ✓ for structure | ✓✓ | ✓ | ✗ high | ✗ complex |
| Symmetry shuffle of seeds | ✓✓ (inherited) | ✓✓ (inherited) | ✓ | ✗ | ✓✓ | ✓✓ |
| Hand setting | ✓✓ | ✓✓ | ✓✓ | ✓✓ | ✗ hours | – |

✓✓ strong · ✓ good · ~ partial · ✗ weak

## 6.12 A reference pipeline

The pipeline below combines cheap volume with targeted control. It is the design recommended for apps that want puzzles that feel good for several profiles.

```mermaid
flowchart TD
    subgraph Volume
      A[Seeded random grid] --> B[Rated, optionally symmetric digging<br/>ceiling = target level]
    end
    subgraph Measure
      B --> C[Human-like rater: full trace]
      C --> D[Feel vector:<br/>peak, effort, notation, bottlenecks,<br/>breathing room, on-ramp, position, variety]
    end
    subgraph Select
      D --> E{"Matches a profile<br/>recipe? (Chapter 10)"}
      E -->|close| F[Local optimisation:<br/>move / add / remove givens]
      F --> C
      E -->|yes| G[(Bank, tagged by profile)]
      E -->|far| A
    end
    subgraph Learn
      G --> H[Play data: time, hints, quits]
      H --> I[Recalibrate weights and recipes]
      I --> D
    end
```

## 6.13 Key points

- **Digging** is the workhorse. Rated digging plus a final test gives exact control over the *level*.
- **Level is not rhythm.** Bottleneck placement and the aha need solver-guided additions or optimisation with a feel-based fitness.
- **Symmetry** is a cheap aesthetic win.
- **Rejection cost grows with rarity.** Push cheap checks into the digging loop.
- The best pipelines combine **machine volume, a human-like rater, a feel vector and feedback from play**.
