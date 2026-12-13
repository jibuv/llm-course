/**
 * glossary_extra.js — terms a reader meets in model cards, release posts and
 * r/LocalLLaMA threads that the course explains or nearly explains, as of
 * 2026-12. `episode` is the one closest to the idea, or null. Product names
 * are allowed here (bible rule 4); nothing here is a recommendation.
 */

/** The extra entries. */
export const glossaryExtraEntries = [
  { term: "AWQ", episode: 8, definition: "Activation-aware weight quantisation: a 4-bit method, mostly for GPU runners, that protects the weights tied to the largest activations." },
  { term: "Batching", episode: 9, definition: "Serving several requests at once. Each read of the weights then makes tokens for many users, so a server's total tokens per second rises." },
  { term: "Beam search", episode: 5, definition: "Keeping several of the most likely continuations at each step and choosing the best whole sequence. Rarely used for chat." },
  { term: "BM25", episode: 11, aliases: ["hybrid search", "keyword search"], definition: "A classic keyword score for search. Hybrid search combines it with vector search, so exact words like names and codes are not missed." },
  { term: "Chain of thought", episode: 10, aliases: ["CoT"], definition: "Writing out steps before the answer. Reasoning models are trained to do it, in thinking tokens." },
  { term: "Chatbot Arena", episode: 12, aliases: ["LMArena", "Elo"], definition: "A public leaderboard where people compare two anonymous answers and pick the better; models get Elo-style ratings from the votes." },
  { term: "Checkpoint", episode: 7, definition: "A saved copy of a model's weights at one moment in training." },
  { term: "CUDA", episode: 9, aliases: ["ROCm", "Metal", "Vulkan"], definition: "NVIDIA's way for programs to use its GPUs. ROCm is AMD's, Metal is Apple's, and Vulkan works across makers; runners are built for one or more of them." },
  { term: "Dense model", episode: 10, definition: "A model that uses every parameter for every token; the opposite of a mixture of experts." },
  { term: "DPO", episode: 7, definition: "Direct preference optimisation: training on pairs of preferred and rejected answers directly, without a separate reward model." },
  { term: "Dynamic quant", episode: 8, definition: "A quantised file that gives important layers more bits and others fewer, instead of one level for every weight." },
  { term: "Flash attention", episode: 6, aliases: ["-fa"], definition: "A way to compute attention in small tiles so it needs far less memory and runs faster. The result is the same." },
  { term: "fp32", episode: 8, definition: "32-bit floating-point numbers: full precision, twice the size of fp16." },
  { term: "Frankenmerge", episode: 7, definition: "A merge that stacks layers from one or more models to make a bigger model, rather than averaging their weights." },
  { term: "GGML", episode: 8, definition: "The tensor library under llama.cpp, and the name of the file format that GGUF replaced." },
  { term: "GPTQ", episode: 8, definition: "A post-training quantisation method that rounds one layer at a time and corrects the rest of the layer for each rounding error. Popular for GPU runners." },
  { term: "GRPO", episode: 7, definition: "Group relative policy optimisation: a reinforcement-learning method that scores several sampled answers against each other. Used to train reasoning models." },
  { term: "I-quants", episode: 8, aliases: ["IQ2_XXS", "IQ3_M", "IQ4_XS"], definition: "llama.cpp's quantisation types named IQ…, which pack small groups of weights using lookup tables. Aimed at very low bits and usually made with an imatrix." },
  { term: "KV cache quantisation", episode: 6, aliases: ["q8_0 cache", "cache-type-k"], definition: "Storing the KV cache in 8 or 4 bits instead of 16, so a longer context fits in memory; a little accuracy may be lost." },
  { term: "Logprobs", episode: 5, definition: "The natural log of each token's probability, which some runners and APIs return alongside the text." },
  { term: "MMLU", episode: 12, definition: "A widely used multiple-choice benchmark covering 57 school and professional subjects. Top models now score so high that it separates them poorly." },
  { term: "Needle in a haystack", episode: 12, definition: "A test that hides one fact somewhere in a long text and asks for it, to check whether a model really uses its whole context window." },
  { term: "NF4", episode: 8, definition: "4-bit \"normal float\": a 4-bit format whose levels are spaced to suit bell-shaped weights. QLoRA stores its frozen base model in it." },
  { term: "Open-source model", episode: 1, definition: "Strictly, a model whose weights, training code and data are all openly licensed. Many models called open are open weights only." },
  { term: "Preprint", episode: 13, aliases: ["arXiv"], definition: "A paper posted publicly before, or without, peer review. arXiv is the main site for them." },
  { term: "Prefix caching", episode: 6, aliases: ["prompt caching"], definition: "Keeping the KV cache of a prompt's start, such as a long system prompt, so later requests that share it skip that prompt processing." },
  { term: "Refusal", episode: 7, definition: "A model declining to answer. Fine-tuning teaches when to refuse; abliteration removes the refusal direction." },
  { term: "RoPE scaling", episode: 6, aliases: ["YaRN", "context extension"], definition: "Stretching RoPE's rotations so a model can read past the context length it was trained on; YaRN is a common method." },
  { term: "Sliding window attention", episode: 6, definition: "Attention where each token looks back only a fixed number of tokens, which keeps the KV cache small for long texts." },
  { term: "SOTA", episode: 13, definition: "State of the art: the best reported result on a benchmark so far." },
  { term: "SWE-bench", episode: 12, definition: "A benchmark of real software bugs from public code projects; a model passes a task if its fix makes the project's tests pass." },
  { term: "Technical report", episode: 13, aliases: ["tech report"], definition: "A paper a lab publishes with a model release, describing how it was made and tested; usually not peer reviewed." },
  { term: "Tensor parallelism", episode: 9, definition: "Splitting each weight matrix across several GPUs so they work on every layer together; needs fast links between the cards." },
  { term: "Uncensored", episode: 7, definition: "A model fine-tuned or abliterated to refuse less. It changes behaviour, not knowledge, and often loses a little quality." },
];
