# Chapter 2. When does a Sudoku feel good?

> **In this chapter:** what "feel" means for a logic puzzle, the psychology behind it, six player profiles, and twelve dimensions of feel that a generator can actually measure and control.

## 2.1 Difficulty is not the same as feel

Most apps offer one dial: Easy, Medium, Hard, Expert. That dial measures *how hard* a puzzle is. It says almost nothing about *what it is like* to solve it. Two puzzles with the same rating can feel completely different:

| | Puzzle A | Puzzle B |
|---|---|---|
| Rating | Medium | Medium |
| Hardest step | One Pointing Pair | One Pointing Pair |
| Where the hard step is | Right at the start, before any digit can be placed | Two thirds through, after a smooth run |
| Easy moves available at a time | Usually 1 | Usually 6–8 |
| How it feels | Stuck, then a long dull cleanup | A pleasant run, a short pause, an "aha", then a satisfying cascade |

Puzzle A frustrates beginners and bores experts. Puzzle B pleases both. Yet a grader that only reports "the hardest technique used" cannot tell them apart. The goal of this chapter is to name the properties that separate A from B so that later chapters can measure and generate them.

## 2.2 What psychology tells us

### Flow: challenge matched to skill

Mihaly Csikszentmihalyi's **flow** theory describes the state of deep, enjoyable absorption that appears when the challenge of a task matches the person's skill [Csikszentmihalyi 1990]. Too little challenge gives boredom, too much gives anxiety.

```mermaid
quadrantChart
    title Flow channel for a Sudoku solver
    x-axis Low skill --> High skill
    y-axis Low challenge --> High challenge
    quadrant-1 Flow at a high level
    quadrant-2 Anxiety and frustration
    quadrant-3 Apathy
    quadrant-4 Boredom
    Beginner with an Expert puzzle: [0.15, 0.85]
    Beginner with a matched puzzle: [0.25, 0.3]
    Expert with an Easy puzzle: [0.85, 0.15]
    Expert with a matched puzzle: [0.85, 0.8]
```

Three research findings refine the simple picture and matter for puzzle design:

| Finding | Source | Design consequence |
|---|---|---|
| It is **perceived** challenge and skill that matter, not objective levels | [Nakamura & Csikszentmihalyi 2002] | A puzzle should *look* approachable at the start, even if it gets hard later |
| Flow was higher when perceived skill was **above** challenge than the reverse (online board gamers, n = 528) | [Wojtasiński et al. 2025] | Err on the easy side of "matched", especially early in a solve |
| In a mobile puzzle game (n = 60), games near the player's level gave the most flow, and easy games the least | [Larche & Dixon 2020] | "Too easy" is also a failure: even relaxers need some resistance |
| The ideal challenge differs between players, so let players steer difficulty through their own choices | [Chen 2007] | Offer a ladder of small steps rather than a few big levels |
| Letting players choose difficulty raised perceived autonomy; most preferred manual choice over automatic adjustment | [Smeddinck et al. 2016] | Let players pick the next puzzle; use automation to *suggest*, not to decide |

### Reward, not suffering

A 2024 meta-analysis in *Psychological Bulletin* found that mental effort is, on average, experienced as unpleasant, and that people take on hard thinking mainly for the reward that follows [David, Vassena & Bijleveld 2024]. One of the authors named Sudoku as an example: people do it for the payoff, not because the toil itself is fun. For a puzzle maker this is a useful corrective. **The pleasure of a Sudoku is concentrated in its moments of progress**: the placement after a long search, the "aha" when a hidden pattern appears, the cascade at the end. A good puzzle spaces these rewards well.

### Insight: the "aha"

Insight research describes the sudden restructuring of a problem as a distinct, rewarding experience, and people who are sensitive to reward enjoy it more [National Post 2020, summarising insight research]. In Sudoku the aha corresponds to a *breakthrough step*: the one deduction that unlocks a stuck grid. Hand-setters design for this moment explicitly. Snyder's Grandmaster Puzzles describes choosing among computer-assisted candidates by "solving path" [GM Puzzles: Self-setting].

### Mastery and learning

Puzzle games also reward **mastery over time**: the feeling of getting better [CogSci Sokoban paper]. A Sudoku that asks for exactly one new idea, just beyond what the player already knows, supports learning. A puzzle that asks for five new ideas at once feels like a wall. Sudoku Ladder is built on this principle: each phase adds one form of notation (Chapter 9).

## 2.3 Six player profiles

The profiles below are design personas, not the result of a clustering study. They combine practitioner knowledge from setters and app makers with the psychology above. Their job is to make "feels good for whom?" concrete.

| Profile | Typical goal | Session | Main pleasure | Main frustration |
|---|---|---|---|---|
| **Newcomer** | Learn the rules, finish a puzzle | 10–20 min | Finishing at all | Getting stuck with no idea what to look for |
| **Relaxer** (daily commuter) | Unwind, a small daily ritual | 5–15 min | Smooth progress, a steady rhythm | Bookkeeping, long stalls |
| **Improver** (learner) | Get better, learn the next technique | 15–40 min | The new technique "clicking" | Puzzles that need two new ideas at once, or none |
| **Speed solver** | Beat a time, compete | 3–10 min | Fast scanning, no wasted marks | Hidden bottlenecks that force full notes |
| **Expert** (technique hunter) | Hard, deep logic | 30–90 min | Rare patterns, one brilliant break-in | Puzzles that are hard only because they are long |
| **Aesthete** (purist) | A puzzle with character | Any | Symmetry, theme, an elegant path, a designed aha | "Computer-generated" monotony |

```mermaid
quadrantChart
    title Where the profiles sit
    x-axis Prefers easy --> Prefers hard
    y-axis Tolerates little notation --> Tolerates heavy notation
    quadrant-1 Deep analysis
    quadrant-2 Patient learners
    quadrant-3 Quick and clean
    quadrant-4 Hard but clean
    Newcomer: [0.12, 0.35]
    Relaxer: [0.3, 0.15]
    Improver: [0.5, 0.55]
    Speed solver: [0.55, 0.1]
    Expert: [0.9, 0.9]
    Aesthete: [0.7, 0.4]
```

The second axis, **notation tolerance**, is rarely used by apps, but it separates profiles that difficulty alone lumps together. A speed solver and an improver may handle the same techniques, yet the speed solver hates writing full candidates and the improver may be practising exactly that. This is the insight Sudoku Ladder is built on.

## 2.4 Twelve dimensions of feel

To move from personas to code we need properties of a puzzle that a computer can measure. The twelve dimensions below collect what the literature and practitioners say matters. Each has an operational definition used later in the book.

| # | Dimension | Question it answers | How to measure (Chapter 7) |
|---|---|---|---|
| 1 | **Peak difficulty** | What is the hardest step? | Highest technique level used by a human-like solver |
| 2 | **Total effort** | How much work is it in all? | Sum of step costs, number of steps, or predicted solving time |
| 3 | **Notation burden** | How much must be written down? | None / Snyder / full candidates; number of marks |
| 4 | **Bottlenecks** | How often is the solver truly stuck? | Number of states where only a hard step is available (Sudoku Ladder: `phase_breaks`) |
| 5 | **Breathing room** | How many easy moves are open at a time? | Mean number of cells placeable by a single |
| 6 | **On-ramp** | How quickly can a solver start? | Easy moves available at the very start |
| 7 | **Placement of the hard part** | Is the crux early, middle or late? | Position of the first bottleneck as a share of the solve |
| 8 | **Variety** | How many different ideas are used? | Number of distinct techniques; repetition of the same one |
| 9 | **The aha** | Is there one memorable key step? | A single bottleneck with a rare or elegant technique, followed by a cascade |
| 10 | **Finish** | Does the end reward the solver? | Length of the final easy cascade |
| 11 | **Fairness** | Can it be solved without guessing, within the declared toolkit? | Unique solution; solved by the stated technique set |
| 12 | **Aesthetics** | Does it look designed? | Symmetry of givens, number of givens, themes or patterns |

These dimensions are not independent. More givens usually mean more breathing room and a gentler on-ramp. A single deep bottleneck often produces a strong aha but also a risk of frustration. Good design is about trading them off for a given profile.

## 2.5 The profile × dimension matrix

This matrix is the central design tool of the book. It says, for each profile, what a good puzzle looks like on each dimension. Chapter 10 turns it into concrete generator settings.

| Dimension | Newcomer | Relaxer | Improver | Speed solver | Expert | Aesthete |
|---|---|---|---|---|---|---|
| Peak difficulty | Lowest | Low | One step above comfort | Low to medium | High | Medium to high |
| Total effort | Short | Short | Medium | Short | Long is fine | Medium |
| Notation burden | None | None | The level being trained | None or Snyder | Full candidates OK | Low preferred |
| Bottlenecks | 0 | 0–1 | 1–3, all of the new kind | 0–1 | Several | 1, well placed |
| Breathing room | Wide (6+) | Wide | Medium | Wide | Narrow is fine | Medium |
| On-ramp | Very easy | Easy | Easy | Easy | Any | Easy |
| Placement of hard part | – | Late | Middle | Middle | Any | Middle to late |
| Variety | Low | Low | Focused on one idea | Low | High | Medium |
| The aha | Not needed | Pleasant bonus | The point of the puzzle | Not needed | Expected | Essential |
| Finish | Long cascade | Long cascade | Cascade | Long cascade | Any | Cascade |
| Fairness | Essential | Essential | Essential | Essential | Essential | Essential |
| Aesthetics | Not important | Nice | Not important | Not important | Nice | Essential |

## 2.6 What feels bad

The fastest way to improve a generator is to remove the experiences players dislike. The table collects common complaints and their usual causes.

| Complaint | Usual cause | Fix at generation time |
|---|---|---|
| "I was stuck at the start" | No easy move in the opening position | Require a minimum on-ramp (dimension 6) |
| "It was hard, then boring" | One early bottleneck followed by 50 trivial steps | Prefer bottlenecks in the middle; reject puzzles whose only hard step is in the first 10% |
| "It's rated Easy but needed a trick" | Grader too optimistic, or technique set too narrow | Use a human-like solver that only knows the declared techniques |
| "It's rated Hard but was just long" | Sum-based grading rewards length | Separate peak difficulty from total effort in the label |
| "All puzzles feel the same" | Same technique, same rhythm, every time | Track variety and vary the bottleneck pattern |
| "I had to guess" | Not unique, or needs a technique beyond the declared set | Uniqueness check plus a solver restricted to the declared set |
| "Too much bookkeeping" | Puzzle needs full candidates where Snyder notes would do | Rate by notation level (Chapter 9) |
| "It looks random" | Asymmetric scatter of givens | Symmetric digging, fewer givens (Chapter 6) |

## 2.7 Key points

- **Difficulty is one of at least twelve dimensions of feel.** Labels like "Medium" hide most of what makes a puzzle pleasant.
- **Flow** needs a match between challenge and skill, with a slight bias towards the easy side and room for the player to choose.
- **Rewards make the experience.** Good puzzles space out moments of progress and contain a clear "aha".
- **Notation burden** is an underused dimension that separates profiles that difficulty lumps together.
- **Every dimension in the matrix can be measured.** That is what makes "feel" something a generator can target.
