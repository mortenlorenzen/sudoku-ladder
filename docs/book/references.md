# References

Sources are grouped by topic. The short label in square brackets is the one used in the chapters. Links were checked in December 2026. Where a fact comes from a secondary source (a summary, an encyclopedia, a leaderboard mirror), the book says so in the text.

## History and culture

| Label | Source |
|---|---|
| [Wikipedia: Sudoku] | "Sudoku", *Wikipedia*. History from Le Siècle (1892) and La France (1895) to Dell (1979), Nikoli (1984) and The Times (2004). <https://en.wikipedia.org/wiki/Sudoku> |
| [Nippon.com] | "Remembering Kaji Maki, the 'Father of Sūdoku'", *Nippon.com*, 2021. <https://nippon.com/en/japan-topics/g01191> |
| [Wikipedia: Thomas Snyder] | "Thomas Snyder", *Wikipedia*. World Sudoku Champion 2007, 2008, 2011; founder of Grandmaster Puzzles. <https://en.wikipedia.org/wiki/Thomas_Snyder> |
| [GM Puzzles: The Art of Sudoku] | Thomas Snyder, *The Art of Sudoku*, Grandmaster Puzzles. 120 hand-crafted puzzles. <https://www.gmpuzzles.com/shelf/theartofsudoku.php> |
| [GM Puzzles: Self-setting] | Thomas Snyder, "A Story of Self-setting Sudoku #2", Grandmaster Puzzles blog. Partial setting automation. <https://www.gmpuzzles.com/blog/?p=33219> |
| [Clarity Media] | "Sudoku and Symmetry", Clarity Media puzzle blog. Nikoli conventions, symmetric digging. <https://www.clarity-media.co.uk/puzzleblog/sudoku-and-symmetry> |
| [Wikipedia: Glossary of Sudoku] | "Glossary of Sudoku", *Wikipedia*. Symmetry types; minimum clues for symmetric puzzles. <https://en.wikipedia.org/wiki/Glossary_of_Sudoku> |

## Notation and solving techniques

| Label | Source |
|---|---|
| [Sudoku Bliss] | "How to Use Snyder Notation in Sudoku", Sudoku Bliss. <https://sudokubliss.com/guides/snyder-notation> |
| [Sudoku Challenges blog] | "Snyder Notation vs Full Notation", Sudoku Challenges. <https://blog.sudokuchallenges.com/learn-to-play/sudoku-techniques/snyder-notation-vs-full-notation-sudoku/> |
| [Minimal Sudoku] | "Snyder vs full notation", Minimal Sudoku. <https://www.minimal-sudoku.com/learn/snyder-vs-full-notation> |
| [PRD] | *Product requirements: Sudoku Ladder*, `docs/sudoku-app-prd.md` in this repository, and `docs/sudoku-teknikker.md` (the method a–g). |

## Mathematics

| Label | Source |
|---|---|
| [Felgenhauer & Jarvis 2006] | B. Felgenhauer, F. Jarvis, "Mathematics of Sudoku I", *Mathematical Spectrum* 39 (2006). Count of 6,670,903,752,021,072,936,960 grids (computed 2005). Summary: <https://pi.math.cornell.edu/~mec/Summer2009/meerkamp/Site/Counting_Sudokus_2.html> |
| [Russell & Jarvis 2006] | E. Russell, F. Jarvis, "Mathematics of Sudoku II", *Mathematical Spectrum* 39 (2006). 5,472,730,538 essentially different grids. |
| [Wikipedia: Mathematics of Sudoku] | "Mathematics of Sudoku", *Wikipedia*. Counts, 17-clue collection, largest minimal puzzle (40 clues). <https://en.wikipedia.org/wiki/Mathematics_of_Sudoku> |
| [Improbable Research 2007] | "5524751496156892842531225600 on the road to Sudoku", *Improbable Research*, 2007. <https://improbable.com/2007/09/07/5524751496156892842531225600-on-the-road-to-sudoku/> |
| [McGuire, Tugemann & Civario 2014] | G. McGuire, B. Tugemann, G. Civario, "There is no 16-Clue Sudoku: Solving the Sudoku Minimum Number of Clues Problem via Hitting Set Enumeration", *Experimental Mathematics* 23(2), 2014. arXiv:1201.0749. <https://arxiv.org/abs/1201.0749> |
| [Herzberg & Murty 2007] | A. Herzberg, M. R. Murty, "Sudoku Squares and Chromatic Polynomials", *Notices of the AMS* 54(6), 2007. Summary: <https://plus.maths.org/content/solving-sudokus-colouring-numbers> |
| [Wikipedia: Sudoku graph] | "Sudoku graph", *Wikipedia*. 81 vertices, 810 edges, chromatic number 9. <https://en.wikipedia.org/wiki/Sudoku_graph> |
| [Yato & Seta 2003] | T. Yato, T. Seta, "Complexity and Completeness of Finding Another Solution and Its Application to Puzzles", *IEICE Trans. Fundamentals* E86-A(5), 1052–1060, 2003. <https://global.ieice.org/en_transactions/fundamentals/10.1587/e86-a_5_1052/_p> |
| [UCI Theory seminar notes] | UC Irvine Theory Group seminar notes on Sudoku complexity and unique solutions. <https://www.ics.uci.edu/~theory/269/190524a.html> |
| [Knuth 2000] | D. E. Knuth, "Dancing Links", in *Millennial Perspectives in Computer Science*, 2000. arXiv:cs/0011047. Sudoku as exact cover, worked example: <https://ocf.berkeley.edu/~jchu/publicportal/sudoku/sudoku.paper.html> |
| [Lynce & Ouaknine 2006] | I. Lynce, J. Ouaknine, "Sudoku as a SAT Problem", *AIMATH* 2006. <https://people.mpi-sws.org/~joel/publications/sudoku05abs.html> |
| [Weber 2005] | T. Weber, "A SAT-based Sudoku Solver", *LPAR-12 Short Papers*, 11–15, 2005. <https://user.it.uu.se/~tjawe125/publications/weber05satbased.html> |
| [Simonis 2005] | H. Simonis, "Sudoku as a Constraint Problem", *CP Workshop on Modelling and Reformulating CSPs*, 2005. <https://ai.dmi.unibas.ch/_files/teaching/fs21/ai/material/ai26-simonis-cp2005ws.pdf> |
| [Rosenhouse & Taalman 2011] | J. Rosenhouse, L. Taalman, *Taking Sudoku Seriously: The Math Behind the World's Most Popular Pencil Puzzle*, Oxford University Press, 2011. Background reading. |

## Generation, solving and grading software

| Label | Source |
|---|---|
| [Norvig] | P. Norvig, "Solving Every Sudoku Puzzle". Constraint propagation plus search. <https://www.norvig.com/sudoku.html> |
| [tdoku] | T. Dillon, *tdoku*: fast Sudoku solver and benchmarks. <https://github.com/t-dillon/tdoku> |
| [qqwing] | *qqwing* Sudoku generator and solver (Debian package description). <https://packages.debian.org/trixie/qqwing> |
| [HoDoKu docs] | B. Hobiger, *HoDoKu* user manual, "Chapter 4: Creating Sudokus". Levels, additive scores, technique-targeted creation. <https://hodoku.sourceforge.net/en/docs_cre.php> |
| [Sudoku Explainer] | N. Juillerat, *Sudoku Explainer* (SE rating), 2006–2019. <https://sourceforge.net/projects/sudoku-explainer/>; fork with extra hinters: <https://github.com/SudokuMonster/SukakuExplainer> |
| [SudokuWiki: Grading] | A. Stuart, "Grading Puzzles", SudokuWiki. Scheme revised October 2025. <https://www.sudokuwiki.org/Grading_Puzzles> |

## Generation and difficulty research

| Label | Source |
|---|---|
| [Lewis 2007] | R. Lewis, "Metaheuristics can solve sudoku puzzles", *Journal of Heuristics* 13(4), 387–401, 2007. <https://link.springer.com/article/10.1007/s10732-007-9012-8> |
| [Mantere & Koljonen 2007] | T. Mantere, J. Koljonen, "Solving, rating and generating Sudoku puzzles with GA", *IEEE CEC 2007*, 1382–1389. <https://ieeexplore.ieee.org/document/4424632> |
| [Pelánek 2011] | R. Pelánek, "Difficulty Rating of Sudoku Puzzles by a Computational Model", *FLAIRS-24*, AAAI, 2011. <https://www.fi.muni.cz/~xpelanek/publications/flairs-sudoku.pdf> |
| [Pelánek 2014] | R. Pelánek, "Difficulty Rating of Sudoku Puzzles: An Overview and Evaluation", arXiv:1403.7373, 2014. <https://arxiv.org/abs/1403.7373> |
| [Pelánek 2016] | R. Pelánek, "Applications of the Elo rating system in adaptive educational systems", *Computers & Education* 98, 169–179, 2016. |
| [Ercsey-Ravasz & Toroczkai 2012] | M. Ercsey-Ravasz, Z. Toroczkai, "The Chaos Within Sudoku", *Scientific Reports* 2, 725, 2012. arXiv:1208.0370. Commentary: <https://11011110.github.io/blog/2012/08/05/chaotic-evaluation-of.html> |
| [Problem Solving at the Edge of Chaos 2018] | "Problem Solving at the Edge of Chaos: Entropy, Puzzles and the Sudoku Freezing Transition", arXiv:1810.03742, 2018. <https://arxiv.org/abs/1810.03742> |
| [Eisenkolb-Vaithyanathan 2025] | A. Eisenkolb-Vaithyanathan, "Toward a Universal Characterization of Sudoku Puzzle Difficulty", arXiv:2507.21137, 2025. <https://arxiv.org/abs/2507.21137> |
| [Emerging Investigators 2025] | "Simple solving heuristics improve the accuracy of sudoku difficulty classifiers", *Journal of Emerging Investigators*, 2025. <https://www.emerginginvestigators.org/articles/24-144> |

## Psychology of play

| Label | Source |
|---|---|
| [Csikszentmihalyi 1990] | M. Csikszentmihalyi, *Flow: The Psychology of Optimal Experience*, Harper & Row, 1990. |
| [Nakamura & Csikszentmihalyi 2002] | J. Nakamura, M. Csikszentmihalyi, "The Concept of Flow", in *Handbook of Positive Psychology*, Oxford University Press, 2002. |
| [Chen 2007] | J. Chen, "Flow in Games (and Everything Else)", *Communications of the ACM* 50(4), 31–34, 2007. |
| [Wojtasiński et al. 2025] | M. Wojtasiński, P. Tużnik, K. Jankowski, A. Cudo, "Analyzing Skill-Challenge Interaction and Flow State: Insights From Response Surface Analysis Among Board Gamers", *Journal of Happiness Studies* 26(3), 2025. <https://ideas.repec.org/a/spr/jhappi/v26y2025i3d10.1007_s10902-024-00846-4.html> |
| [Larche & Dixon 2020] | C. J. Larche, M. J. Dixon, "The relationship between the skill-challenge balance, game expertise, flow and the urge to keep playing complex mobile games", *Journal of Behavioral Addictions*, 2020. <https://pmc.ncbi.nlm.nih.gov/articles/PMC8943660> |
| [Smeddinck et al. 2016] | J. D. Smeddinck, R. L. Mandryk, M. V. Birk, K. M. Gerling, D. Barsilowski, R. Malaka, "How to Present Game Difficulty Choices? Exploring the Impact on Player Experience", *CHI 2016*, 5595–5607. <https://www.cs.mcgill.ca/~jeromew/data/COMP766/CHI2016/p5595-smeddinck.pdf> |
| [David, Vassena & Bijleveld 2024] | L. David, E. Vassena, E. Bijleveld, "The unpleasantness of thinking: A meta-analytic review of the association between mental effort and negative affect", *Psychological Bulletin* 150(9), 1070–1093, 2024, doi:10.1037/bul0000443 (358 tasks, 4,670 people). <https://www.eurekalert.org/news-releases/1053318>. Press coverage naming Sudoku: <https://www.ajc.com/pulse/yes-thinking-can-make-your-brain-hurt-even-from-candy-crush/ZSSIM57J2NCS5CNK4TW3B74OTY> |
| [National Post 2020] | "The solution we seek", *National Post*, 14 May 2020, on insight ("aha") and reward sensitivity. <https://www.pressreader.com/canada/national-post-latest-edition/20200514/282102048857026> |
| [CogSci Sokoban paper] | Paper on enjoyment and mastery in the puzzle game Sokoban, *Proceedings of the Cognitive Science Society*. <https://journalpub.escholarship.org/cognitivesciencesociety/article/49291/galley/37252/download> |

## AI and procedural content generation

| Label | Source |
|---|---|
| [Yannakakis & Togelius 2011] | G. N. Yannakakis, J. Togelius, "Experience-Driven Procedural Content Generation", *IEEE Transactions on Affective Computing* 2(3), 147–161, 2011. <https://pure.itu.dk/en/publications/experience-driven-procedural-content-generation/> |
| [Togelius et al. 2011] | J. Togelius, G. N. Yannakakis, K. O. Stanley, C. Browne, "Search-Based Procedural Content Generation: A Taxonomy and Survey", *IEEE Trans. Computational Intelligence and AI in Games* 3(3), 172–186, 2011. |
| [Palm, Paquet & Winther 2018] | R. B. Palm, U. Paquet, O. Winther, "Recurrent Relational Networks", *NeurIPS 2018*. arXiv:1711.08028. <https://rasmusbergpalm.github.io/recurrent-relational-networks> |
| [Wang et al. 2019] | P.-W. Wang, P. L. Donti, B. Wilder, Z. Kolter, "SATNet: Bridging deep learning and logical reasoning using a differentiable satisfiability solver", *ICML 2019*. |
| [Wang et al. 2025] | G. Wang et al., "Hierarchical Reasoning Model", arXiv:2506.21734, 2025. <https://arxiv.org/abs/2506.21734> |
| [Jolicoeur-Martineau 2025] | A. Jolicoeur-Martineau, "Less is More: Recursive Reasoning with Tiny Networks", arXiv:2510.04871, 2025. <https://arxiv.org/abs/2510.04871>; summary: <https://www.deeplearning.ai/the-batch/tiny-recursive-model-beats-larger-competitors-at-games-like-sudoku-and-maze> |
| [Augmented HRM 2026] | Follow-up study reporting Augmented HRM at 96.9% on Sudoku-Extreme, arXiv:2601.10679. <https://arxiv.org/abs/2601.10679> |
| [Sakana AI: Sudoku-Bench] | J. Seely et al., "Sudoku-Bench: Evaluating creative reasoning with Sudoku variants", arXiv:2505.16135, 2025; datasets *SakanaAI/Sudoku-Bench* and *SakanaAI/Sudoku-CTC-Reasoning*. <https://sakana.ai/sudoku-bench/> |
| [Sakana AI: GPT-5 results] | Sakana AI, "GPT-5 on Sudoku-Bench". <https://pub.sakana.ai/sudoku-gpt5/> |
| [alphaXiv leaderboard] | Sudoku-Bench leaderboard mirror. <https://alphaxiv.org/benchmarks/sakana-ai/sudoku-bench> |
| [AutoLogi 2025] | "AutoLogi: Automated Generation of Logic Puzzles for Evaluating Reasoning Abilities of Large Language Models", arXiv:2502.16906, 2025. <https://arxiv.org/abs/2502.16906> |
| [Enigmata 2025] | "Enigmata: Scaling Logical Reasoning in Large Language Models with Synthetic Verifiable Puzzles", arXiv:2505.19914, 2025. <https://arxiv.org/abs/2505.19914> |

## This repository

| Item | Path |
|---|---|
| Solver, rater, uniqueness counter | `js/sudoku.js` |
| Generator | `scripts/generate-puzzles.mjs` |
| Puzzle bank (900 puzzles) | `data/puzzles.json` |
| Decisions and open questions | `specs/tech-stack.md`, `specs/questions.md` |
| Experiment scripts for Chapter 9 | `docs/book/tools/` |
