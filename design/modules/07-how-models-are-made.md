# Episode 7: How models are made (The Workshop)

> Status: version 1, 2026-12-12. Captions live in the scene files, built from `bibleFigures.ep07`.
> Taught as one comparison: who writes the training text, and what the model is graded against.

## Purpose

Show how a pre-trained model is reshaped, using a real fine-tune of Tiny: a rank-1 LoRA trained to
say "rug". The comparison table (pre-training, SFT, instruction tuning, RLHF, distillation, SDFT,
OPD, OPSD); LoRA and QLoRA as W + BA; what over-training does elsewhere (overfitting, forgetting);
KL divergence as a measure of drift and the soft-label loss; merges; abliteration.

## Learning outcomes

1. For each method, say who writes the training text and what the model is graded against.
2. Compute LoRA's parameter count and explain W + BA and QLoRA.
3. Recognise overfitting and forgetting from behaviour on other prompts, and say why SDFT helps.
4. Compute a KL divergence term by term, and relate soft-label loss to entropy plus KL.
5. Explain merges and abliteration, and what each costs.

## Draws on

1: training, parameters, open weights. 3: loss, cross-entropy, gradients, matrix multiplication.
6: base and instruct models, chat templates.

## Colour world

Bronze `#5A3413`. Base model prompt light; change rose; teacher cyan; student sun.

## Scenes

| Id | Title | Content | Action |
|---|---|---|---|
| s1 | A request | "Make it say rug." Tiny today: mat 65.1%, rug 34.7%. | – |
| s2 | Who writes, who grades | Pre-training, SFT, instruction tuning, RLHF: rows of the comparison table. | – |
| s3 | Fine-tuning Tiny | Train on "the cat sat on the" → rug (an SFT pair). Full fine-tuning would move all 144 numbers. | – |
| s4 | LoRA | W + BA: B (4 × 1) times A (1 × 4); 8 numbers instead of 16. At 4,096 × 4,096 with rank 16: 131,072 instead of 16,777,216. QLoRA: the same on a base stored in 4-bit numbers. | – |
| s5 | Training the LoRA | Rug on the prompt: 34.7% → 36.3% (step 5) → 48.2% (20) → 74.3% (100). | – |
| d1 | Success? | What else to check before calling it done: other prompts. | choice |
| s6 | Overfitting | At step 100 "the dog ran to the" → cat 57.7% (was rug 58.5%); "the cat" → ran 53.5% (was sat 79.5%). Why SDFT trains on answers in the model's own words. | – |
| s7 | Measuring drift | KL(teacher ‖ step 20) = 0.150 − 0.115 + 0.006 = 0.041; soft-label loss 0.703 = entropy 0.662 + KL 0.041. | – |
| s8 | Learning from a teacher | Distillation (hard and soft labels), SDFT, OPD, OPSD: the rest of the table. | – |
| d2 | Which method? | A small model writes, a large one scores each token: OPD. | choice |
| s9 | Instruction tuning and RLHF | Base to instruct; preferences → reward model → training with a KL leash. | – |
| s10 | Merges | Half the step-100 change: rug 54.7%, mat 45.3%; "the cat" sat 60.6%. | – |
| s11 | Abliteration | Remove the mat − rug direction: rug 53.7%, mat 46.3%; "the cat" sat 33.5%. | – |
| d3 | An abliterated model | What to expect: refuses less, may be a little worse elsewhere. | choice |

## Finale quiz (15; 5 from earlier)

LoRA parameters, LoRA share of full, KL term, soft loss, method table (order/choice), overfitting
signs, merge arithmetic, what QLoRA saves, OPD vs distillation, abliteration; from earlier:
cross-entropy (3), gradient step (3), chat template (6), base or instruct (6), training/inference (1).

## Hands on to later episodes

- QAD (8) is distillation from a model's own full-precision version.
- Abliterated, merges and LoRA names appear in model names (10). Overfitting a benchmark (12).
