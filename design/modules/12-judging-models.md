# Episode 12: Judging models (The Arena)

> Status: version 1, 2026-12-12. Captions live in the scene files, built from `bibleFigures.ep12`
> (`noise` from figures_machine.py; everything else from tools/bible/figures_ep12.py, including
> Tiny's own fill-in test and a confident answer to nonsense).

## Purpose

Read a score the way a careful critic would. What a benchmark is and what chance would score;
how much a score wobbles (the standard error, worked step by step); when a gap between two
models means something; leaderboards with error bars; contamination, benchmark gaming,
hallucination and LLM-as-judge with its swap test; and testing models on your own prompts.

## Learning outcomes

1. Compute a benchmark score and compare it with the chance score.
2. Compute the standard error √(p(1 − p) ÷ n), the ±2 standard error range, and how it shrinks with n.
3. Decide whether a gap between two scores is larger than the noise (gap ÷ standard error of the gap).
4. Recognise contamination and benchmark gaming from the evidence they leave.
5. Explain hallucination, and test an LLM-as-judge with the swap test.

## Draws on

1: Tiny's top answer. 5: probabilities and the top token. 7: distillation (a model grading a model).
8: quantised models are compared on benchmarks.

## Colour world

Royal purple `#3B1C6B`. Score sun `#FFC23D`, noise cyan `#7FE7FF`, model A rose `#FF8FB1`,
model B green `#3DDBB5`.

## Maths, in high-school steps

- Score = right ÷ questions. Each question is like a weighted coin that lands "right" with chance p.
- Standard error: SE = √(p × (1 − p) ÷ n). For 70% on 200: 0.7 × 0.3 = 0.21; 0.21 ÷ 200 = 0.00105;
  √0.00105 = 0.0324, about 3.2 points. About 95% of the time the truth lies within ±2 SE: ±6.5 points.
- Two scores: the variances add, SE of the gap = √(a(1 − a) ÷ n + b(1 − b) ÷ n). 72% against 68% on
  200: √(0.001008 + 0.001088) = 4.6 points; the gap of 4 points is 0.87 SE: too close to call.

## Scenes

| Id | Title | Content | Action |
|---|---|---|---|
| s1 | The Arena | Model A 72%, model B 68% on 200 questions. | – |
| s2 | Benchmarks | Score = right ÷ questions. AIME: 15 questions a paper, whole-number answers to 999. GPQA Diamond: 198 questions, 4 options, chance 25% (as of 2026-12). | – |
| s3 | Tiny sits a test | Fill in the last word of Tiny's 10 training sentences: 6 right, 60%. | choice |
| s4 | How sure is a score? | SE worked: 0.21 → 0.00105 → 0.0324; 70% ± 6.5 points. | – |
| s5 | More questions, less noise | 30, 100, 200, 1000 questions: ±16.7, 9.2, 6.5, 2.9 points. | slider |
| d1 | 72 or 68? | Gap 4 points, SE of gap 4.6: 0.87 SE, too close to call. | choice |
| s6 | Leaderboards | Six made-up models on 200 questions; A to E overlap; only F is clearly below. | – |
| s7 | Contamination | Tiny: 60% on its training sentences, 0 of 6 on new ones. | – |
| d2 | Too good to be true | 90% on an old public test, 55% on a fresh one (500 each): 13.5 SE, contamination. | choice |
| s8 | Benchmark gaming | One model (true 70%), ten prompt formats: best run 75%, +5 points of luck. | – |
| s9 | Hallucination | "on on on the" → dog 72.1%: always an answer, never "I don't know". | – |
| s10 | LLM-as-judge | A model grades open answers; habits: first position, length, own style; the swap test. | – |
| d3 | The swap test | The judge picks whichever answer comes first: the verdict follows position. | choice |
| s11 | Test it yourself | Your own prompts; 30 questions is ±16.7 points; swap for judges; equal settings. | – |

## Finale quiz (15; 5 from earlier)

Score, standard error, ±2 SE lower bound, gap in standard errors, questions needed to shrink the
error, chance score, contamination, swap test, benchmark gaming, hallucination; from earlier:
file size (8), KL term (7), perplexity (5), gradient step (3), parameter counts (1).

## Hands on to later episodes

- Reading claimed scores in papers and release notes (13).
- Blaming the model for a test that was unfair, and trusting one lucky run (14).
