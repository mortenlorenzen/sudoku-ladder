# Chapter 8. Where AI helps

> **In this chapter:** what modern AI can and cannot do with Sudoku, and where it adds real value to a generator that cares about feel. The short version: **use exact algorithms for correctness, and AI for prediction, personalisation and language.**

## 8.1 A map of roles

"AI" covers very different tools. The table sorts them by the job they could do in a Sudoku pipeline.

| Role | AI technique | Value for "feel" | Maturity | Verdict |
|---|---|---|---|---|
| Solve puzzles | Neural solvers, LLMs | None (exact solvers are better and explain themselves) | Research | Not needed |
| Check uniqueness | – | – | – | Never use AI; use an exact solver |
| Predict human difficulty and time | Regression / gradient boosting on feel vectors; learned models on play logs | High | Proven idea [Pelánek 2014] | **Recommended** |
| Recommend the next puzzle | Player models, Elo, bandits | High | Proven in games and education | **Recommended** |
| Steer generation towards a target experience | Experience-driven PCG, search with a learned fitness | High | Established framework [Yannakakis & Togelius 2011] | **Recommended** |
| Explain steps and write hints | LLM grounded in the solver's trace | Medium to high | Ready | **Recommended, with grounding** |
| Brainstorm themes, break-ins, variant rules | LLM as a setter's assistant | Medium (for hand-made feel) | Ready for ideation | Useful, human-curated |
| Generate puzzles end to end | LLM or neural generator | Low today | Experimental | Not yet |
| Learn what experts find elegant | Models trained on expert solve traces | Potentially high | Early data exists [Sakana AI: Sudoku-Bench] | Watch this space |

```mermaid
flowchart LR
    subgraph Exact["Exact algorithms (must be right)"]
      A[Grid maker] --> B[Uniqueness check]
      B --> C[Human-like rater]
    end
    subgraph AI["AI (prediction, choice, language)"]
      D[Difficulty and enjoyment predictor]
      E[Player model and recommender]
      F[LLM: hints, explanations, themes]
    end
    C -->|feel vector| D
    D --> E
    C -->|trace| F
    E -->|which recipe next| A
```

## 8.2 Neural networks that solve Sudoku

Sudoku has become a benchmark for neural reasoning. The headline results:

| Model | Year | Result on hard Sudokus | Note | Source |
|---|---|---|---|---|
| Recurrent Relational Network | 2018 | Solved 96.6% of the hardest 17-given puzzles (another version reports 94.1%) | Message passing over the Sudoku graph for 32 steps | [Palm, Paquet & Winther 2018] |
| SATNet | 2019 | Learned to solve Sudoku from examples, without being told the rules | A differentiable satisfiability layer | [Wang et al. 2019] |
| Hierarchical Reasoning Model (HRM) | 2025 | Reported near-perfect accuracy on Sudoku-Extreme (Full); others report 55% on Sudoku-Extreme | Two coupled recurrent modules, 27M parameters | [Wang et al. 2025; Jolicoeur-Martineau 2025] |
| Tiny Recursive Model (TRM) | 2025 | 87.4% on Sudoku-Extreme with 5M parameters | Small network applied recursively | [Jolicoeur-Martineau 2025] |
| Augmented HRM | 2026 | Raised Sudoku-Extreme accuracy from 54.5% to 96.9% | Combined training and inference tricks | [Augmented HRM 2026] |

These are impressive results *for neural networks*, but a 100-line backtracking solver solves 100% of them in milliseconds. For a generator, neural solvers add nothing to correctness. Their interest lies elsewhere: a network that solves like a human might one day *predict* where humans get stuck.

## 8.3 Large language models as solvers

Sakana AI's **Sudoku-Bench** (2025) tests LLMs on 100 hand-set puzzles, mostly variants chosen with the hosts of *Cracking the Cryptic*: 15 of size 4×4, 15 of 6×6 and 70 of 9×9 [Sakana AI: Sudoku-Bench].

| Finding | Value |
|---|---|
| Best models at launch (May 2025), without tools | Under 15% of puzzles solved |
| Later leader (GPT-5, high reasoning) | About 30% multi-step, 33% single-shot (leaderboard mirror) |
| Where models fail most | Larger grids; puzzles needing a creative "break-in" |
| Expert data released | 2,565 *Cracking the Cryptic* puzzles with transcripts and solving actions |

*Sources: [Sakana AI: Sudoku-Bench; Sakana AI: GPT-5 results; alphaXiv leaderboard]. Leaderboards change; check the current values.*

Two lessons for puzzle makers:

1. **Do not ask an LLM whether a puzzle is unique or correctly rated.** Even strong models fail at long chains of exact deductions without tools. Give them a solver as a tool, or do the check in code.
2. **The "break-in" is what models find hardest, and what humans remember most.** The same property that makes a puzzle hard for an LLM, a creative key step, is the aha that makes it feel good for a human expert.

## 8.4 AI for predicting difficulty and enjoyment

This is the most valuable use of machine learning for feel. The idea: learn from play data which features of a puzzle predict how people experience it.

| Input features | Target | Model |
|---|---|---|
| Feel vector from the rater (peak, effort, notation, bottlenecks, breathing room, position, variety, aha, givens) | Median normalised solve time | Linear or gradient-boosted regression |
| Same | Probability of using a hint or quitting | Logistic regression |
| Same | Enjoyment rating (1–5) | Ordinal regression, per profile |
| Player history + feel vector | Probability this player finishes and enjoys this puzzle | Player model (8.5) |

Why features from a human-like rater, and not the raw grid? Because the grid alone is a poor input: Pelánek showed that process models beat simple grid statistics [Pelánek 2014], and grid-based neural classifiers have so far been trained mainly on machine-generated labels [Emerging Investigators 2025]. Features from the rater already encode the human process. A small model on top can then learn the *weights* that hand-tuned graders guess.

```mermaid
flowchart LR
    A[Puzzle] --> B[Human-like rater]
    B --> C[Feel vector]
    C --> M[Learned model]
    L[Play logs:<br/>time, hints, quits, ratings] --> M
    M --> P[Predicted time, quit risk,<br/>enjoyment per profile]
```

## 8.5 Player modelling and experience-driven generation

Yannakakis and Togelius proposed **experience-driven procedural content generation**: generate content guided by a computational model of the player's experience [Yannakakis & Togelius 2011]. For Sudoku the loop is natural:

```mermaid
sequenceDiagram
    participant P as Player
    participant M as Player model
    participant R as Recommender
    participant B as Bank or generator
    P->>M: solves puzzle (time, hints, notation, quit?)
    M->>M: update skill per technique and notation level
    M->>R: estimated skill, preferred profile
    R->>B: request puzzle with target feel vector
    B-->>R: candidates with feel vectors
    R-->>P: next puzzle (or 2-3 choices)
```

| Component | Simple version | Richer version |
|---|---|---|
| Skill estimate | Elo per player and per puzzle [Pelánek 2016] | Separate skills per technique and per notation level |
| Profile | Chosen by the player | Inferred from behaviour (session length, hint use, notation habits) |
| Recommender | Pick the puzzle whose predicted success is about 70–85% | Contextual bandit that balances challenge and variety |
| Generator link | Filter a pre-made bank | Generate to order with the target feel vector (Chapter 6.12) |

Two cautions from the research: perceived autonomy matters, and many players prefer to choose their difficulty themselves [Smeddinck et al. 2016]. So let the model **suggest** ("Try a Phase 2 puzzle with one breakthrough next") and let the player decide.

## 8.6 LLMs as a setter's assistant

LLMs are strong at language and ideas, weak at long exact deduction. Use them where language and ideas matter, and keep a verifier in the loop.

| Task | How | Guardrail |
|---|---|---|
| Hints in natural language | Feed the solver's next step (technique, unit, cells) and ask for a short, friendly hint at a given level | The hint may only mention facts present in the step |
| Post-solve explanations | Summarise the trace: "The key moment was the Snyder pair for 7 in block 4…" | Same grounding |
| Translation of UI and technique texts | Draft translations of the language file | Human review; technique names stay fixed |
| Theme and break-in ideas for hand-made puzzles | Brainstorm ideas for a designed path or a pattern of givens | A human setter selects; the solver verifies |
| Writing new technique finders | Draft code for, e.g., Swordfish or XY-Wing | Unit tests with known positions |
| Reviewing a puzzle's feel | Read the scorecard (Chapter 7.8) and suggest which recipe it fits | Advisory only |

Recent research on generated logic puzzles uses exactly this split: a generator (sometimes an LLM) proposes, and a program checks solvability and uniqueness by exhaustive search [AutoLogi 2025; Enigmata 2025]. The principle:

> **The LLM proposes, the solver disposes.**

## 8.7 Learning elegance from experts

The *Cracking the Cryptic* dataset released with Sudoku-Bench contains expert reasoning transcripts and solving actions for 2,565 puzzles [Sakana AI: Sudoku-Bench]. The transcripts were so long (often 30–60 minutes of talk per puzzle) that the researchers summarised them into "break-in insights". This is the first large, public record of **what expert humans notice and enjoy** while solving. Possible uses for generation:

| Use | Idea |
|---|---|
| Label break-ins | Mark the steps experts describe with excitement; learn which trace features predict them |
| Learn an "aha" detector | Train a model to score candidate puzzles by how likely their key step is to be described as elegant |
| Compare to machine puzzles | Measure how often generated puzzles have break-ins of the kinds experts praise |

Most of these puzzles are variants, so transfer to classic Sudoku needs care.

## 8.8 Limits and risks

| Risk | Example | Mitigation |
|---|---|---|
| Wrong facts | An LLM hint names a cell that is not involved | Ground every hint in the solver trace; test |
| False confidence | A model "confirms" uniqueness | Never let AI decide validity |
| Homogenisation | A recommender always serves the same comfortable puzzle | Add variety to the objective |
| Privacy | Play logs reveal habits | Keep logs on the device; Sudoku Ladder has no backend or analytics by design |
| Cost and offline use | A cloud model needs network and money | Prefer small on-device models; precompute what you can |
| Over-fitting to one player | The model learns one person's taste | Fine for a personal app; validate before generalising |

## 8.9 What this means for Sudoku Ladder

Sudoku Ladder runs offline, has no backend and sends nothing anywhere. That rules out cloud AI at runtime, but leaves useful options:

| Option | Where it runs | Effort |
|---|---|---|
| Fit weights for a "feel" predictor from the owner's own solves (exported progress file) | Offline, in a Node script | Low |
| Suggest the next puzzle from local statistics (Elo per phase and per tag) | In the browser | Low to medium |
| Pre-generate grounded hint texts and translations with an LLM at build time, review them, commit them | Build time | Medium |
| Use an LLM to draft new technique finders (Swordfish, XY-Wing, Skyscraper) from the PRD's "later" list, with fixtures as tests | Development time | Medium |

## 8.10 Key points

- **Exact algorithms for correctness, AI for prediction, personalisation and language.**
- Neural and LLM solvers are research benchmarks, not tools for a generator. LLMs still solve only a minority of hand-set variant puzzles without tools.
- The most valuable AI component is a **model that predicts how a player will experience a puzzle**, built on features from a human-like rater and trained on play data.
- **Experience-driven PCG** gives the framework: player model → target feel → generate or select.
- LLMs are good **assistants** for hints, explanations, translations, ideas and code, as long as the solver verifies.
