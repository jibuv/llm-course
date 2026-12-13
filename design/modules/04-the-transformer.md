# Episode 4: The transformer (The Tower) — showpiece

> Status: version 1, 2026-12-12. Captions live in the scene files, built from `bibleFigures.ep04`.
> Tiny reports its attention steps to 2 decimals and continues from them, so every number on
> screen can be recomputed from the numbers beside it (tested in tools/bible).

## Purpose

Show, on Tiny's own numbers, how the last "the" gathers what it needs from the words before it:
queries, keys and values (matrix multiplications from episode 3), RoPE turning them by position,
scores as dot products scaled by √d, softmax into attention weights, a weighted sum of values;
two heads doing different jobs; the residual stream, RMSNorm and the MLP; decoder-only stacking.

## Learning outcomes

1. Compute a query, key or value from a token's vector and a weight matrix.
2. Apply RoPE as a rotation by position and explain why the score then depends only on distance.
3. Compute an attention score q · k ÷ √d, attention weights by softmax, and the weighted sum of values.
4. Explain the causal mask and why the model is decoder-only.
5. Explain multi-head attention, the residual connection and RMSNorm, and what each head may do.
6. Write softmax(QKᵀ/√d) V and say what each part is.

## Draws on

1: next-token prediction. 2: embeddings, dot product, the two identical "the" vectors. 3: matrix
multiplication, layer, softmax, logit, MLP, ReLU.

## Colour world

Deep teal `#0B4656`. Query sun `#FFC23D`; key cyan `#7FE7FF`; value rose `#FF8FB1`; attention
beams prompt light; right lime; wrong signal red.

## Scenes

| Id | Title | Content | Action |
|---|---|---|---|
| s1 | The Tower | Five tokens enter; Tiny's tower has one floor, a typical 8B model 32. | – |
| s2 | Who matters? | To follow "the", Tiny needs "sat" and "on": each token's vector alone knows nothing of the others. | – |
| s3 | Query, key, value | Each token makes three small vectors by matrix multiplication. The last "the": a = [0, 0, 0, 2], so its query is twice the last row of Wq: [−2.66, −0.54]. | – |
| s4 | Where am I? RoPE | Turn q and k by 30° per position: the last "the" (position 4) by 120°, q = [1.80, −2.03]; "sat" (position 2) by 60°. The same q, k one place apart score 0.866 at positions 1/0 and 4/3. | – |
| d1 | How far to turn? | Position 4 at 30° a step: 120° (right); 30° (one step); 150° (counting from 1); 4°. | choice |
| s5 | Scores | Head 2's query against every key; worked for "sat": 7.69 + 1.58 = 9.27, ÷ √2 = 6.55. Why √d. | – |
| d2 | The score for "on" | q · k_on ÷ √2 = 3.33. Wrong: no scaling 4.71; ÷ 2 2.36; one product only 1.77. | choice |
| s6 | Where to look | Softmax of the scores: sat 86.2%, cat 10.0%; beams. The causal mask: no looking ahead. | – |
| s7 | Gather the values | z = Σ wⱼ vⱼ; head 2's output [−0.49, 1.78], mostly "sat"'s value. softmax(QKᵀ/√d) V. | – |
| s8 | Two heads | Head 1 looks at itself (66.5%), head 2 at "sat" (86.2%). Concatenate, multiply by Wo. | – |
| d3 | Switch head 2 off | Predict: Tiny guesses dog 57.7% or cat 40.3%, as if the sentence had just begun. | choice |
| s9 | Add, don't replace | Residual: x + attention = [0, 0, 0, 1] + [−0.72, −1.63, −1.04, −2.04]; RMSNorm; the MLP from episode 3; added again. | – |
| s10 | Floors of the tower | Decoder-only; one block per floor; out come the logits: mat 65.1%. | – |
| s11 | Leaving the Tower | The words head for the Wheel. | – |

## Finale quiz (15; 5 from earlier)

Attention score, attention weight, weighted sum, RoPE angle, causal mask, Q/K/V roles, residual,
why √d, head dimension, order of a block; from earlier: softmax (3), cross-entropy (3), dot
product (2), cosine (2), layer parameters (3).

## Hands on to later episodes

- Keys and values are what the KV cache stores (6); grouped-query attention shares them (6).
- Attention cost grows with context (6). Temperature acts on the logits (5).
