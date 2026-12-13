# Episode 8: Quantisation and file formats (The Press) — showpiece

> Status: version 1, 2026-12-12. Captions live in the scene files, built from `bibleFigures.ep08`
> (and ep09 for real file sizes). QAT and QAD were run for real on Tiny (tools/bible/figures_qat.py).

## Purpose

Squeeze Tiny's weights into fewer bits and watch what survives. Rounding a block to a grid
(scale, integers, error at most half a step); bits per weight with the scale's overhead; Tiny at
8, 4, 3 and 2 bits; imatrix; the three ways to a small model (PTQ, QAT, QAD) with real results;
fake quantisation and the straight-through estimator; the file formats.

## Learning outcomes

1. Quantise a block by hand: scale = largest |w| ÷ qmax, integer = round(w ÷ scale), restored = integer × scale.
2. Bound the rounding error (half a step) and compute bits per weight including the scale.
3. Read the cost of fewer bits in loss and in answers, and choose a sensible level.
4. Explain imatrix, PTQ, QAT and QAD, and what the straight-through estimator does.
5. Tell GGUF, safetensors, EXL2 and MLX apart, and estimate a file's size.

## Draws on

1: parameters. 3: gradients, loss. 5: perplexity. 7: distillation, KL divergence.

## Colour world

Steel blue `#1F3F66`. Full precision prompt light; rounded sun; error signal red; scale cyan.

## Scenes

| Id | Title | Content | Action |
|---|---|---|---|
| s1 | The Press | 2.59 enters, the integer 7 comes out. | – |
| s2 | Precision | 16 bits a number; an 8B model is 16 GB in fp16. | – |
| s3 | Rounding to a grid | Wq1's block of 8 at 4 bits: scale 2.59 ÷ 7 = 0.37; integers 1, −2, −1, 5, 3, 7, −4, −1; errors at most 0.17 ≤ 0.185. | – |
| d1 | Round this one | 1.68 ÷ 0.37 = 4.54 → 5 → 1.85. | choice |
| s4 | Bits per weight | 4 + 16 ÷ 8 = 6 for Tiny's blocks of 8; 4 + 16 ÷ 32 = 4.5 for Q4_0; Q4_K_M 4.85, Q6_K 6.56, Q8_0 8.5 (Illustration). | – |
| s5 | Squeezing Tiny | Loss 0.421 → 8 bits 0.421, 4 bits 0.477, 3 bits 2.889 (sat 12.8%), 2 bits 5.94 (rug 66.7%). | – |
| d2 | How far? | The smallest that stays close: 4 bits. | choice |
| s6 | imatrix | Inputs differ in size (0.485, 1.640, 0.270, 1.605); weight the error by them: W1 at 3 bits, loss 0.526 → 0.453. | – |
| s7 | Three ways to a small model | PTQ 2.889; QAT 0.630; QAD 0.650 with the smallest drift, KL 0.216; yet QAD now prefers rug on the prompt. | – |
| s8 | Fake quantisation | Forward 0.27 → 0.37; rounding has no useful slope; the STE passes the gradient straight through. | – |
| s9 | File formats | GGUF, safetensors, EXL2, MLX; an 8B model at Q4_K_M is 4.85 GB. | – |
| d3 | Which file? | Run in about 5 GB on a CPU: GGUF at Q4_K_M. | choice |

## Finale quiz (15; 5 from earlier)

Scale, integer, restored value, maximum error, bits per weight, file size, PTQ/QAT/QAD, STE,
imatrix, file format; from earlier: LoRA share (7), KV cache bytes (6), perplexity (5),
gradient step (3), parameter counts (1).

## Hands on to later episodes

- File size and memory bandwidth decide speed (9). Quant names in model names (10).
- Over-aggressive quantisation is a trap (14).
