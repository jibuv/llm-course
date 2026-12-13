# Episode 10: Reading a model name (The Label Shop)

> Status: version 1, 2026-12-12. Captions live in the scene files, built from `bibleFigures.ep10`
> (tools/bible/figures_ep10.py, dated data as of 2026-12) and `bibleFigures.ep09` for speeds.
> Real model names appear only in that data file.

## Purpose

A downloaded file's name says what is inside. Read one name of seven parts (family, total size,
active size, tuning, date, quantisation, format), then the model card behind it on Hugging Face.
Learn the kinds of model a name or card can announce: mixture of experts (memory follows total
parameters, speed follows active ones), reasoning models (thinking tokens cost time), embedding
models and rerankers (they score text, they do not chat) and vision models (a projector, shipped
as an mmproj file, turns image patches into tokens).

## Learning outcomes

1. Split a model file name into its parts and say what each one means.
2. Use the model card on Hugging Face for what the name leaves out (context, licence, experts).
3. Compute an MoE model's memory from total parameters and its speed limit from active ones.
4. Weight two chosen experts with a softmax over the router's scores.
5. Estimate the extra time thinking tokens take.
6. Pick the kind of model for a job: chat, reasoning, embedding, reranker, vision; know that a
   vision GGUF needs its mmproj file.

## Draws on

1: parameters, "8B". 2: vectors, cosine similarity. 3: softmax. 5: generation one token at a time.
7: instruction tuning, base and instruct models. 8: Q4_K_M, GGUF, bits per weight.
9: memory bandwidth, tokens per second, unified memory.

## Colour world

Olive `#3E4A14`, label lime `#C8F25A`. Total parameters sun; active parameters cyan; the name's
parts lime; warnings red.

## Scenes

| Id | Title | Content | Action |
|---|---|---|---|
| s1 | The Label Shop | The file name arrives: seven parts. | – |
| s2 | Reading the label | Each part lit in turn with its meaning. | – |
| d1 | What is A3B? | 3B active parameters per token. | choice |
| s3 | The model card | Hugging Face hosts files and cards; the card gives 30.5B total, 3.3B active, 128 experts with 8 per token, 48 layers, context 262,144, licence. | – |
| s4 | A mixture of experts | A router scores 8 experts and keeps the top 2 (2.1 and 1.2); softmax gives 0.711 and 0.289. | – |
| s5 | Total and active | Memory 30B × 4.85 ÷ 8 = 18.19 GB; each token reads only 1.82 GB; at 120 GB/s: MoE 66.0, dense 30B 6.6, dense 8B 24.7 tokens/s. | slider |
| d2 | Fastest that fits | 24 GB machine: MoE 30B-A3B. | choice |
| s6 | Reasoning models | 1,500 thinking tokens before 300 answer tokens: 72.9 s against 12.1 s at 24.7 tokens/s. | – |
| s7 | Embedding models | A sentence becomes one vector; Tiny's averages: cosine 0.998 and 0.735. | – |
| s8 | Rerankers | Reads a question and a passage together, returns one score; slower, more careful. | – |
| s9 | Vision models | 448 px image, 14 px patches: 32 × 32 = 1,024 patches, merged 4 to 1: 256 image tokens via the projector. | – |
| s10 | The mmproj file | The projector ships beside the model in GGUF form; both are needed. | – |
| d3 | Which files? | Describe a photo locally: the model GGUF and its mmproj. | choice |

## Finale quiz (15; 5 from earlier)

File size from a name, MoE memory, MoE speed limit, total or active, router weights, thinking
time, a name part, model kind for a job, mmproj, image tokens; from earlier: GGUF file size (8),
time to write a reply (6), who writes and who grades (7), softmax at a temperature (5), cosine (2).

## Hands on to later episodes

- Embedding models and rerankers at work (11). Reasoning models' scores (12).
- Reading release notes (13). A vision model without its mmproj, a base model asked to chat (14).
