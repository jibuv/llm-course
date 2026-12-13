# Course bible: How LLMs work

Version 0.1, 2026-12-12. The single source of truth for the story, the toy model, every
figure and the order in which terms are introduced. Module designs, scene scripts, scenes and
questions follow it. When they disagree with it, they are wrong.

## 1. Rules for everything built from this bible

1. **Every figure comes from `design/bible-figures.json`**, which `tools/bible/make_figures.py`
   calculates from Tiny's weights. Scenes and questions import `bibleFigures` from
   `src/content/bible/figures.js` (the same data). Nobody types a figure by hand. A missing
   figure is added to a `tools/bible/figures_*.py` script, never invented in a scene.
2. **Rebuild:** `python3 tools/bible/train.py` (about 3 minutes; deterministic, seed 7) then
   `python3 tools/bible/make_figures.py`. Tests: `tools/run_python_tests.sh`.
3. **Term order:** an episode uses only terms introduced in it or earlier (section 6). Before a
   term's episode, describe the idea in plain words. `python3 tools/checks/term_order.py`
   checks designs, scripts and scene files.
4. **Labels.** Tiny's figures are exact and need no label. Figures about real machines and real
   models are round illustrations from `tools/bible/real_world.py`: they carry the label
   "Illustration, as of 2026-12" on screen. No product or model is named in a scene; real
   names live only in dated data (the glossary and the case bank).
5. **Figures shown together must agree.** Show probabilities to 3 decimals or as percentages
   with one decimal (65.3%), logits to 2 decimals. Never mix two roundings of one number.
6. **No spoilers** (section 7). **No personal names or pronouns** for anyone in the story; the
   learner is "you".
7. Positions are counted from 0, as the code does: in "the cat sat on the", "the" is at
   position 0 and again at position 4. Say so whenever a position number appears.

## 2. The story: one prompt's journey

**Frame.** You type five words: **"the cat sat on the"**. The course follows those words from
the keyboard, through the model, to the reply, and then out to the machine it runs on, the
place it was made and the people who judge it. The model is **Tiny**, small enough to
calculate by hand, and every step Tiny takes is the same step a 70B model takes, at a scale
you can see. Each episode then shows the real-world scale beside Tiny.

**Voice.** Present tense, second person, calm and exact. Captions are at most two lines and
read well aloud (a voice may be added later).

**The home screen is the journey map**: a transit map of glowing lines with stations. The
prompt is a small bright token that travels the line; stations the learner has studied glow,
and passed ones carry a seal. Any station can be opened at any time.

| Line | Station (episode) | What happens to the prompt there |
|---|---|---|
| The main line | **The Overlook** (1) | You see the whole route at once; the old road is a card index of word counts (n-grams). |
| | **The Splitter** (2) | The words are cut into tokens and each becomes a point on the map of meaning. |
| | **The Tower** (4) | The tokens climb the floors; on each floor they look at each other (attention). |
| | **The Wheel** (5) | Scores become probabilities and a choice is made: "mat". |
| | **The Scroll** (6) | The reply is written back onto the scroll and the journey repeats; the scroll has an end. |
| The engine line | **The Press** (8) | The weights are squeezed into fewer bits. |
| | **The Engine Room** (9) | The machine that holds the weights and moves them every token. |
| | **The Label Shop** (10) | The name on the file, read piece by piece. |
| The outer line | **The Harbour** (11) | Where the model meets documents, tools and other programs. |
| The factory line | **The Training Hall** (3) | Where Tiny learned: loss, gradients, one step at a time. |
| | **The Workshop** (7) | Where models are reshaped: fine-tuning, LoRA, distillation, merges. |
| The critics' line | **The Arena** (12) | Where models are scored, and scores are doubted. |
| | **The Reading Room** (13) | Papers and release notes, read critically. |
| The repair line | **The Repair Shop** (14) | Broken set-ups brought in for diagnosis. |
| Beyond the map | **The Lab** (practice), **The Forum** (capstone), **The Index** (glossary) | |

The main line is the journey proper. The factory line runs "underneath" it (where the model
came from); the critics' line runs alongside; the repair line ends the course.

**Cold opens** (one picture each; the module design develops them):

1. The Overlook: the five words typed, then the camera pulls up to show the whole map.
2. The Splitter: a blade of light cuts "the cat sat on the" into pieces.
3. The Training Hall: Tiny's loss at its first training step, 2.64, glowing red.
4. The Tower: five tokens step onto the first floor; the doors close.
5. The Wheel: ten scores in a column, one of them 8.19.
6. The Scroll: "mat" is written onto the end of the scroll; the scroll is nearly full.
7. The Workshop: a request arrives: "make it say rug".
8. The Press: a weight of 2.59 enters the press and comes out as the integer 7.
9. The Engine Room: a 4.85 GB file and a stopwatch.
10. The Label Shop: a long file name with seven parts.
11. The Harbour: a question Tiny cannot answer from its weights.
12. The Arena: two scores, 72% and 68%, side by side.
13. The Reading Room: a release note with one bar chart.
14. The Repair Shop: a queue of broken set-ups.

## 3. Tiny, the toy model

Code: `tools/bible/model.py`. Every number below is in `bible-figures.json` under `tiny`.

- **Vocabulary (10 tokens):** the, cat, dog, sat, ran, on, to, mat, rug, "." Tiny's tokeniser
  is word-level, a simplification stated in episode 2; real models use BPE vocabularies of
  32,000 to 256,000 tokens.
- **Training text:** ten short sentences (60 next-token predictions), e.g. "the cat sat on the
  mat ." Counts are deliberate: after "on the", mat 4 times, rug 2 times.
- **Embeddings:** 4 numbers per token, **hand-set and frozen**, so that the four positions can
  be read: animal, place, action, grammar. cat = [0.9, 0.1, 0.0, 0.1], mat = [0.0, 0.9, 0.1,
  0.1], the = [0, 0, 0, 1]. Meaning is direction: cos(cat, dog) = 0.971, cos(cat, mat) = 0.12.
- **Architecture:** one layer, decoder-only. RMSNorm → two attention heads (2 numbers each for
  query, key and value), RoPE turning query and key a further 30° per position, causal mask,
  scores divided by √2 → output matrix Wo → residual add → RMSNorm → MLP (4 → 8 → 4, ReLU) →
  residual add → RMSNorm × gain g → logits as dot products with the same embeddings (tied).
- **Parameters:** 144 trained + 40 embeddings = **184**. A "7B" model has 7,000,000,000.
- **Training:** Adam, 400 steps, seed 7; loss 2.64 → 0.42 (best possible on this text: 0.33).
  Weights rounded to 2 decimals afterwards; every figure is calculated from the rounded
  weights (rounding moved the loss by 0.0007).
- **Context window:** 6 tokens (the longest sequence Tiny saw). The prompt (5) plus "mat" fills it.

## 4. Canonical figures by episode

The headline figures each episode is built around. The JSON has the full detail. Tiny reports
its logits to 2 decimals and every probability is computed from those, so any probability on
screen can be recomputed from the logits on screen.

Generated from the JSON by `tools/bible/bible_table.py`; do not edit by hand.

<!-- figures:start -->
| Ep | Figure | Value | JSON path |
|---|---|---|---|
| 1 | Counts after "on the" | mat 4, rug 2 → 0.667, 0.333 | `ep01.ngrams` |
| 1 | Counts after "to the" | cat, dog, mat, rug 1 each → 0.25 | `ep01.ngrams` |
| 1 | Tiny's reply | mat (65.1%) then . (100.0%) | `ep01.generation` |
| 1 | Unseen "dog" | counts 0; Tiny about 0.0000005 | `ep01.unseen` |
| 2 | BPE | 15 letters + 12 merges = 27 tokens; prompt = _the _cat _s at _o n _the | `ep02.bpe` |
| 2 | Cosines | cat·dog 0.971; mat·rug 0.988; cat·mat 0.120; dog·"." -0.492 | `ep02.embeddings` |
| 3 | Cross-entropy on the prompt | −ln 0.651 = 0.429 | `ep03.step` |
| 3 | Gradient on the logits (p − y) | mat -0.349, rug 0.347 | `ep03.step` |
| 3 | One step on the logits | mat 8.19 → 8.54, rug 7.56 → 7.21; p(mat) 0.789 | `ep03.step.logit_step` |
| 3 | One real step on g | logits move mat +0.0023, rug -0.0043 | `ep03.step` |
| 4 | Worked score, head 2 | q [1.8, -2.03] · k [4.27, -0.78] = 9.270, ÷ √2 = 6.550 | `ep04.worked_score` |
| 4 | Head 1 / head 2 weights | [0.037, 0.106, 0.057, 0.136, 0.665] / [0.0, 0.1, 0.862, 0.034, 0.003] | `ep04.forward.heads` |
| 4 | Head 2 off | dog 57.7%, cat 40.3%, ran 1.8% | `ep04.head_off` |
| 5 | Logits | mat 8.19, rug 7.56, sat 2.30, on 0.85 | `ep05.ranked` |
| 5 | Temperature 0.5 / 1 / 2 / 5: p(mat) | 0.779 / 0.651 / 0.547 / 0.334 | `ep05.temperature` |
| 5 | Second prompt | rug 0.585, mat 0.213, cat 0.173, dog 0.029 | `ep05.ranked_second` |
| 5 | Perplexity | Tiny 1.33; word pairs 1.648 | `ep05.perplexity` |
| 6 | KV cache, typical 8B | 128 KiB per token; 8,192 tokens = 1.0 GiB | `ep06.kv` |
| 7 | LoRA step 20 / 100 on the prompt | {'mat': 0.517, 'rug': 0.482, 'on': 0.0} / {'rug': 0.743, 'mat': 0.224, 'cat': 0.029} | `ep07.lora` |
| 7 | KL(teacher ‖ student) | 0.041; soft loss 0.703 = entropy 0.662 + KL | `ep07.distillation` |
| 8 | Tiny by bits | original: loss 0.421; 8: loss 0.421; 4: loss 0.477; 3: loss 2.889; 2: loss 5.940 | `ep08.by_bits` |
| 8 | 4-bit block | scale 0.3700; ints [1, -2, -1, 5, 3, 7, -4, -1] | `ep08.block` |
| 8 | imatrix, W1 at 3 bits | loss 0.526 plain, 0.453 imatrix | `ep08.imatrix` |
| 11 | Retrieval for "dog rug" | the cat sat on the rug . | `ep11.retrieval` |
| 11 | Speculative decoding, all accepted | 0.687 | `ep11.speculative` |
| 12 | 72% vs 68% on 200 questions | 0.87 standard errors | `ep12.noise` |
<!-- figures:end -->

Episodes 10, 13 and 14 are about reading and judgement; their material is file names, model
cards, release notes and broken set-ups, specified in their module designs, with Tiny's
figures reused where a number is needed (for example the Q2 flip in episode 14).

## 5. Recurring motifs and colour meaning across the course

- **The prompt token**: a small warm-white light; wherever it is, the story is.
- **Tiny's vectors** are always drawn as four coloured bars in the same order and colours:
  animal, place, action, grammar. Probabilities are always horizontal bars, logits always
  vertical stems on a zero line.
- **Real-world scale** appears as a second, ghosted layer behind Tiny with its own label.
- Each episode has its own colour world (visual design plan); within an episode a colour keeps
  one meaning.

## 6. Concept spine

The machine-readable spine is `tools/checks/spine.py`. The table below is generated from it
by `python3 tools/checks/spine_table.py`; do not edit it by hand.

<!-- spine:start -->
| Episode | Terms it introduces (Reddit terms in bold) |
|---|---|
| 1 | token, next-token prediction, language model, LLM, probability, training, inference, parameter, **open weights**, API model, **n-gram**, bigram, trigram, corpus, vocabulary, **7B** |
| 2 | tokeniser, **BPE**, byte-pair encoding, subword, vocabulary size, token ID, embedding, vector, dimension, dot product, cosine similarity |
| 3 | neural network, neuron, layer, activation function, ReLU, matrix, matrix multiplication, bias, logit, softmax, loss, cross-entropy, gradient, gradient descent, learning rate, backpropagation, chain rule, MLP, weights |
| 4 | transformer, attention, self-attention, query, key, value, attention head, multi-head attention, causal mask, positional encoding, **RoPE**, residual connection, residual stream, layer norm, RMSNorm, decoder-only, hidden state |
| 5 | **temperature**, sampling, greedy decoding, **top-k**, **top-p**, **min-p**, **repetition penalty**, seed, **perplexity** |
| 6 | **context window**, **KV cache**, prompt processing, time to first token, **chat template**, **system prompt**, **base model**, **instruct model**, special token, grouped-query attention, **GQA**, truncation |
| 7 | pre-training, **fine-tuning**, **SFT**, **SDFT**, **distillation**, **OPD**, **OPSD**, **LoRA**, **QLoRA**, instruction tuning, **RLHF**, reward model, **model merge**, **abliteration**, **abliterated**, overfitting, KL divergence, catastrophic forgetting |
| 8 | precision, **fp16**, **bf16**, **quantisation**, quantised, **Q4**, **Q6**, **Q8**, **Q4_K_M**, **K-quant**, **imatrix**, **bits per weight**, **PTQ**, **QAT**, **QAD**, **GGUF**, **EXL2**, **safetensors**, **MLX**, straight-through estimator, fake quantisation |
| 9 | **VRAM**, GPU, **offloading**, **llama.cpp**, **Ollama**, **LM Studio**, **vLLM**, **memory bandwidth**, **tokens per second**, **unified memory**, **multi-GPU** |
| 10 | **Hugging Face**, **model card**, **mixture of experts**, **MoE**, router, **active parameters**, **reasoning model**, thinking tokens, **embedding model**, **reranker**, **vision model**, **mmproj**, projector, multimodal |
| 11 | **RAG**, retrieval, **chunking**, **vector database**, nearest neighbour, **tool calling**, **agent**, **MCP**, **structured output**, **grammar**, **speculative decoding**, **draft model**, **MTP** |
| 12 | **benchmark**, **leaderboard**, **AIME**, **GPQA**, **hallucination**, **benchmark gaming**, **contamination**, standard error, **LLM-as-judge** |
| 13 | abstract, ablation, release notes |
<!-- spine:end -->

## 7. Plants, payoffs and spoilers

| Planted in | What is shown | Paid off in | Must not appear before |
|---|---|---|---|
| 1 | The count table gives "on the dog" a probability of 0 and cannot tell cat from dog | 2 (meaning as direction), 4 | |
| 1 | Tiny says "mat" with 0.653, nearly the counted 0.667; for "to the" it says rug 0.546, not 0.25 | 3 (Tiny learned it), 5 | |
| 2 | "sat" splits into "_s" + "at" under BPE | 6 (tokens are what the window counts) | |
| 3 | One real step moves the logits by less than 0.01 | 7 (fine-tuning is many steps) | |
| 4 | Head 2 looks at "sat"; switched off, Tiny guesses dog or cat | 7 (abliteration also edits one direction) | |
| 5 | High temperature lets "sat" in | 14 (samplers fighting) | |
| 6 | The window holds 6 tokens and is then full | 14 (silent truncation) | |
| 7 | Training Tiny towards "rug" changes "the cat" too | 14 | |
| 8 | At 2 bits Tiny says rug | 14 (over-aggressive quantisation) | the flip: 8 |
| 11 | "dog rug" retrieves the cat sentence | 14 (blaming the model for retrieval) | the miss: 11 |

## 8. Decision points

A decision point either has a defensible right answer that the picture lets the learner work
out, or it is an explicit judgement call whose consequence is shown for each choice. No
guessing games. A learner never needs a figure that has not been shown. At least half the
scenes of every episode have an action on the picture.
