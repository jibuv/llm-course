// deeper.cjs — "Going deeper" points and an exam-style question with a worked solution, per episode.
module.exports = {
  1: {
    deeper: ["Real vocabularies hold about **32,000 to 256,000** tokens (2026-12); the probability list has one entry for each.", "A 500-token reply means **500 runs** of the model; the prompt itself is read once, in parallel (Episode 6).", "The whole list matters, not only the winner: samplers draw from it (Episode 5), and the loss is computed from it (Episode 3).", "Scale: a 7B model has 7,000,000,000 ÷ 184 ≈ **38 million times** Tiny's parameters, doing the same kind of arithmetic."],
    exam: { q: "A vocabulary has 32,000 tokens. How many two-word contexts would a counting model need to track?", a: ["Contexts = Vⁿ with n = 2: 32,000² = **1,024,000,000** (about 10⁹).", "Most never appear in any training text, so their counts are zero: the zero problem that neural models avoid by sharing parameters."] },
  },
  2: {
    deeper: ["A bigger vocabulary means fewer tokens per text (cheaper context) but a bigger embedding table and output layer.", "The embedding table is part of the parameter count: 524,288,000 of an 8B model is about **6.6%**.", "Cost and context limits are counted in **tokens**, not words: 18 characters ≈ 18 ÷ 4 = 4.5 tokens by the rule of thumb (Tiny: 5).", "Attention (Episode 4) uses raw dot products of queries and keys; cosine is for comparing meaning, where length should not count."],
    exam: { q: "cat = [0.9, 0.1, 0, 0.1] and mat = [0, 0.9, 0.1, 0.1]. Find their cosine similarity and interpret it.", a: ["Dot = 0 + 0.09 + 0 + 0.01 = **0.10**. |cat| = √0.83 = 0.911; |mat| = √0.83 = 0.911.", "cos = 0.10 ÷ (0.911 × 0.911) = 0.10 ÷ 0.830 = **0.120**: nearly unrelated (an animal against a place)."] },
  },
  3: {
    deeper: ["Software subtracts the largest logit before exponentiating: the result is identical (a constant cancels) and nothing overflows.", "The training loss is the cross-entropy **averaged over every token**; e^loss is the perplexity: Tiny's final 0.42 gives e^0.42 ≈ **1.52**.", "Adam adapts each parameter's step size from its recent gradients, which is why Tiny trains in 400 steps.", "One honest step through the network (only the final gain g updated) moves P(mat) just from 0.651 to **0.6533**: real training is many small steps."],
    exam: { q: "Logits: mat 2, rug 1, sat 0. Find P(mat) and the loss if mat is right.", a: ["e² = 7.389, e¹ = 2.718, e⁰ = 1; sum = 11.107.", "P(mat) = 7.389 ÷ 11.107 = **0.665**; loss = −ln 0.665 = **0.408**. Gradient on mat's logit: 0.665 − 1 = −0.335."] },
  },
  4: {
    deeper: ["A typical 8B model: **32** layers, **32** query heads of size **128** (32 × 128 = 4,096 numbers per token).", "The MLP is usually several times wider than the residual stream and holds most of the parameters.", "Why √d: a dot product of d random numbers grows like √d; dividing keeps scores in the same range whatever the head size.", "Every block reads and writes the same residual stream, so later layers can use what earlier ones added."],
    exam: { q: "q = [1, 2], k = [3, −1], head size d = 2. Find the scaled attention score.", a: ["q · k = 1 × 3 + 2 × (−1) = 3 − 2 = **1**.", "Score = 1 ÷ √2 = **0.707**. Softmax over all the scores in the row then turns it into a weight."] },
  },
  5: {
    deeper: ["T = 0 (greedy) is repeatable but can loop; a little randomness often reads more naturally.", "Runners ship defaults such as top-k 40, top-p 0.95, min-p 0.05 (llama.cpp, as of 2026-12): check your runner's --help.", "Tiny's training sentence scores perplexity **1.331** against **1.648** for the bigram counter: lower means a better model of the text.", "Same seed and settings usually reproduce a reply exactly; a different runner version or hardware can still change it."],
    exam: { q: "Two logits: a = 2, b = 0. What are the odds of a over b at T = 1 and at T = 2?", a: ["Odds = e^((a − b) ÷ T). At T = 1: e² = **7.39**. At T = 2: e¹ = **2.72**.", "Doubling the temperature takes the square root of the odds: heat shrinks gaps."] },
  },
  6: {
    deeper: ["Prefill (reading) runs all prompt tokens at once; decode (writing) is limited by memory bandwidth (Episode 9).", "The KV cache grows linearly: 128 KiB × 8,192 tokens = **1 GiB** for a typical 8B model at 8k context.", "Models handle contexts up to the length they were trained on; stretching RoPE beyond it (for example YaRN) needs care.", "Put what must survive where truncation will not reach it: the system prompt and the most recent turns."],
    exam: { q: "A typical 8B model (128 KiB of KV cache per token) runs with a 16,384-token context. How big is the cache?", a: ["128 KiB × 16,384 = 2,097,152 KiB = **2 GiB**.", "Without GQA (four times the KV heads) it would be **8 GiB**: often the difference between fitting and not."] },
  },
  7: {
    deeper: ["The usual order: pre-training → SFT (instruction tuning) → preference tuning such as RLHF.", "LoRA adapters are small separate files: swap them per task, or merge B·A into W for full speed.", "KL is not symmetric: KL(p ‖ q) ≠ KL(q ‖ p). Distillation uses the teacher's list as p.", "Distilling on the teacher's whole list (soft labels) passes on more than the single right answer (hard labels)."],
    exam: { q: "A rank-32 LoRA on a 4,096 × 4,096 matrix. How many numbers does it train, and what share of the matrix is that?", a: ["2 × d × r = 2 × 4,096 × 32 = **262,144**.", "Share: 262,144 ÷ 16,777,216 = **1.56%** of the full matrix."] },
  },
  8: {
    deeper: ["K-quants such as Q4_K_M store scales for blocks of blocks, and keep some sensitive tensors at higher precision.", "8 bits is close to lossless (Tiny: 0.421 → 0.421); 4 bits is the usual trade-off; below that, test hard.", "Quantisation buys speed too: 16 GB → 4.85 GB means about **3.3×** more tokens per second on the same memory bandwidth.", "Judge a quant on a test set and the loss, never on one prompt that still looks fine."],
    exam: { q: "A 70B model at Q4_K_M (4.85 bits per weight). How big is the file, and does it fit a 24 GB card?", a: ["70 × 4.85 ÷ 8 = **42.44 GB**.", "No: it needs a 48 GB setup (two cards) or a large unified-memory machine (Episode 9)."] },
  },
  9: {
    deeper: ["Reading the prompt (prefill) is compute-bound; writing the reply (decode) is bandwidth-bound.", "Serving many users at once (batching) reads the weights once per step for all of them: that is how servers such as vLLM reach high throughput.", "The context costs memory as well: about **1.07 GB** of KV cache for 8k tokens on a typical 8B model.", "Running costs depend on your electricity price and hardware; the API comparison is an illustration (2026-12)."],
    exam: { q: "A 4.85 GB model runs on a laptop with 120 GB/s and on a card with 1,000 GB/s. Speed ceilings?", a: ["120 ÷ 4.85 = **24.7** tokens/s; 1,000 ÷ 4.85 = **206.2** tokens/s.", "Same file, about 8.3× faster, purely from memory bandwidth."] },
  },
  10: {
    deeper: ["The example 30B-A3B's card (2026-12): **128** experts, **8** used per token, 48 layers, a 262,144-token context.", "MoE trades memory for speed: ideal for machines with lots of memory but modest bandwidth.", "Thinking tokens also take context space and KV cache, not only time.", "A reranker reads the query and the document together, so it is more accurate than embeddings alone, but slower: use it on the top few."],
    exam: { q: "A reasoning model writes 1,000 thinking tokens and a 200-token answer at 30 tokens/s. How long until the answer is complete?", a: ["(1,000 + 200) ÷ 30 = **40 s**.", "The answer alone would take 200 ÷ 30 = 6.7 s: thinking costs six times the wait here."] },
  },
  11: {
    deeper: ["Practical search often combines keyword and vector search, then a reranker (Episode 10) reorders the top chunks.", "Retrieved chunks and tool results enter the context window: they cost tokens and can be truncated (Episode 6).", "With the min(1, p ÷ q) rule plus resampling on rejection, speculative decoding gives exactly the big model's distribution: faster, not different.", "Agents need limits: a maximum number of steps and checks on what each tool may do."],
    exam: { q: "Two draft tokens are accepted with probabilities 0.9 and 0.8. Expected tokens per check?", a: ["1 + P(first kept) + P(first two kept) = 1 + 0.9 + 0.9 × 0.8 = **2.62**.", "So each run of the big model yields about 2.6 tokens instead of 1."] },
  },
  12: {
    deeper: ["The standard error is largest at p = 0.5, where p(1 − p) = 0.25.", "For ±2 points (2 SE) at 70%: SE = 0.01 → n = 0.21 ÷ 0.0001 = **2,100** questions.", "Held-out or private test sets fight contamination; new questions written after a model's training cut-off help too.", "Rankings built from pairwise votes also have error bars: check them before reading a one-place gap."],
    exam: { q: "A model scores 65% on 500 questions. Standard error in points, and the 95% range?", a: ["√(0.65 × 0.35 ÷ 500) = √0.000455 = 0.0213 → **2.1 points**.", "95% range: 65% ± 4.3 points, about **60.7% to 69.3%**."] },
  },
  13: {
    deeper: ["Check the evidence: dataset size, number of seeds or runs, error bars, and whether baselines were tuned as carefully.", "\"Up to X% faster\": on what hardware, at what batch size, against which version?", "Aggregate tables beat hand-picked examples; ask for both.", "Released code and weights let others reproduce a claim; their absence is not proof of a problem, but lowers confidence."],
    exam: { q: "A new method scores 74% against a baseline's 71%, each on 300 questions. Is the gap real?", a: ["Gap SE = √(0.74 × 0.26 ÷ 300 + 0.71 × 0.29 ÷ 300) = √0.001327 = 0.0364 → **3.6 points**.", "Gap 3 ÷ 3.6 = **0.82** standard errors: under 2, too close to call."] },
  },
  14: {
    deeper: ["Keep a fixed set of test prompts with expected answers, and re-run it after every change.", "Log the settings with every result: model file, quant, template, temperature, samplers, seed, context length.", "Runner or model updates can change templates and defaults: re-test after updating.", "When two settings fight (temperature and min-p, penalty and grammar), simplify first, then add back one at a time."],
    exam: { q: "Window 4,096 tokens. System prompt 600, history 3,000, planned reply 1,000. How many tokens are dropped, and which?", a: ["600 + 3,000 + 1,000 = 4,600; 4,600 − 4,096 = **504** tokens dropped.", "The oldest go first: if the runner drops from the start, the system prompt goes, so keep it pinned or shorten the history."] },
  },
};
