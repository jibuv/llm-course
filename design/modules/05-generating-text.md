# Episode 5: Generating text (The Wheel) — showpiece

> Status: version 1, 2026-12-12. Captions live in the scene files, built from `bibleFigures.ep05`.
> Probabilities come from Tiny's 2-decimal logits, so every number can be recomputed on screen.

## Purpose

Turn the probabilities into a choice. Greedy decoding against sampling (a wheel and a random
number); the seed; temperature as dividing the logits; the filters top-k, top-p and min-p; the
repetition penalty; and perplexity as a measure of how surprised a model is by a text.

## Learning outcomes

1. Explain greedy decoding and sampling, and how a random number picks a token from cumulative bands.
2. Compute probabilities at a temperature: softmax(z ÷ T); say what low and high temperatures do.
3. Apply top-k (with renormalising), top-p and min-p, and say how min-p adapts to confidence.
4. Apply a repetition penalty to a positive or a negative logit.
5. Compute perplexity as e to the mean of −ln p, and read it as an effective number of choices.
6. Explain what a seed fixes.

## Draws on

1: next-token loop. 3: logits, softmax, cross-entropy (−ln p). 4: where the logits come from.

## Colour world

Plum `#5A1748`. Logit cyan; probability sun; removed signal red; kept lime. Wheel slices: rug
sun, mat sky, cat rose, dog lime.

## Scenes

| Id | Title | Content | Action |
|---|---|---|---|
| s1 | Ten scores | The ten logits arrive; mat 8.19 leads. | – |
| s2 | Greedy or the wheel | Second prompt "the dog ran to the": rug 58.5%, mat 21.3%, cat 17.3%, dog 2.9%. Greedy always takes rug; sampling spins. | – |
| s3 | Spin | Cumulative bands; ten spins with seed 42: rug 6, mat 3, cat 1, dog 0; seed 7: rug 9, mat 1. | – |
| d1 | Where does it land? | r = 0.89 → cat (band 0.798 to 0.971). | choice |
| s4 | Temperature | softmax(z ÷ T); slider over 0.5, 1, 2, 5 on the first prompt: mat 77.9%, 65.1%, 54.7%, 33.4%; at 5, sat 10.3%. | slider |
| d2 | The same answer every time | Choose the lowest temperature offered: 0.5. | choice |
| s5 | Top-k | k = 2 keeps rug and mat, renormalised 73.3% and 26.7%. | – |
| s6 | Top-p | p = 0.5 → {rug}; 0.75 → {rug, mat} (0.798); 0.9 → {rug, mat, cat} (0.971). | – |
| s7 | Min-p | ratio × the top probability: 0.03 → 0.018, four kept; 0.1 → 0.058, three; 0.5 → 0.292, one. | – |
| d3 | Top-p 0.75 | Which stay? {rug, mat}. | choice |
| s8 | Repetition penalty | dog is in the prompt: 1.55 ÷ 1.3 = 1.19; 2.9% → 2.1%. Negative logits are multiplied. | – |
| s9 | How surprised? | "the cat sat on the mat .": −ln p per step, mean 0.286, perplexity e^0.286 = 1.33; word-pair counts 1.648. | – |
| s10 | The settings together | Greedy, seed, filters, temperature: a chain, and order matters. | – |

## Finale quiz (15; 5 from earlier)

Temperature softmax, top-k, top-p set, min-p cutoff, min-p set, repetition penalty, perplexity,
greedy pick, which band, seed and temperature statements; from earlier: softmax (3),
cross-entropy (3), attention weight (4), probabilities add to 1 (1), reading a cosine (2).

## Hands on to later episodes

- Settings that fight each other (14). Perplexity again when judging quantised models (8, 12).
