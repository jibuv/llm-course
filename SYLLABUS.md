# Syllabus (rough): How LLMs work, with the r/LocalLLaMA vocabulary

Drafted 2026-12-12. Status: rough outline, not yet built.

**Aim:** a visual training that takes the learner to expert level on what an LLM is and how it
works, covers the terms seen on r/LocalLLaMA, and shows the maths properly.

**Format:** an interactive HTML course with chapters, rendered formulas, worked examples and a
searchable glossary. Design rules are in `COURSE-DESIGN.md` in this folder. ▶ marks topics that most need a showpiece animated scene
(built into the course itself).

**Depth:** one depth only, the deeper one. Every module includes the derivations and edge cases.

## Modules

### 1. The big picture
- An LLM as a next-token predictor; training versus inference.
- Parameters ("7B", "70B"); open weights versus API models.
- N-gram tables: the pre-neural way of predicting the next word from lookup tables of short
  word sequences.
- **Maths:** probability of the next token; n-gram counts as conditional probability.

### 2. Text into numbers ▶
- Tokens, BPE, vocabulary size, embeddings, meaning as direction.
- **Maths:** vectors, dot product, cosine similarity.

### 3. Neural network basics
- Weights, layers, activation functions, loss, gradient descent, backpropagation.
- **Maths:** matrix multiplication, cross-entropy, the chain rule.

### 4. The transformer ▶
- Self-attention (query, key, value), multi-head attention, positional encoding (RoPE),
  MLP block, residual connections, layer norm, decoder-only design.
- **Maths:** softmax(QKᵀ/√d)·V worked on a tiny example.

### 5. Generating text ▶
- Logits, temperature, top-k, top-p, min-p, repetition penalty, seed, greedy versus sampling.
- **Maths:** softmax with temperature, perplexity.

### 6. Context, memory and prompt design ▶
- Context window, KV cache, prompt processing versus generation speed.
- Chat templates, system prompt, base versus instruct models.
- Prompt and context design: what to put in the context, in what order, and what it costs.
- **Maths:** why attention cost grows with context length.

### 7. How models are made
Taught as one comparison: who writes the training text, and what the model is graded against.

- Pre-training.
- Fine-tuning in general.
- SFT (supervised fine-tuning): training on prompt-and-answer pairs.
- SDFT (self-distillation fine-tuning): the model rewrites the training answers in its own
  words first, so fine-tuning damages its general ability less.
- Distillation: a student model trained to copy a teacher model.
- OPD (on-policy distillation): the student generates its own text and the teacher grades each
  token, rather than the student copying teacher-written text.
- OPSD (on-policy self-distillation): on-policy distillation where the model acts as its own
  teacher.
- LoRA and QLoRA.
- Instruction tuning, RLHF.
- Merges.
- Abliteration: refusal behaviour removed by editing the weights.
- Overfitting.
- **Maths:** low-rank update W + BA; KL divergence between teacher and student.

### 8. Quantisation and file formats ▶
- Precision (fp16) and quantisation levels: Q4, Q6, Q8, Q4_K_M, imatrix, bits per weight.
- Three ways to get a quantised model:
  - PTQ (post-training quantisation): round the weights of a finished model. Most GGUF files.
  - QAT (quantisation-aware training): train with the rounding simulated, so the weights
    adapt to low precision. Example: Gemma 3 QAT releases.
  - QAD (quantisation-aware distillation): like QAT, but the quantised model is trained to
    copy the outputs of its own full-precision version. Links back to module 7.
- File formats: GGUF, EXL2, safetensors, MLX.
- **Maths:** rounding error per weight; fake quantisation and the straight-through estimator.

### 9. Hardware and running it locally
- GPU layer offloading; llama.cpp, Ollama, LM Studio, vLLM.
- VRAM sizing for a given model, quant and context length.
- Hardware economics: cost per token, multi-GPU set-ups, memory bandwidth, unified memory
  machines versus discrete GPUs, local versus API cost.
- **Maths:** VRAM estimate (parameters × bits + context overhead); tokens per second from
  memory bandwidth; cost per million tokens.

### 10. Reading a model name
- Decoding a Hugging Face model name piece by piece.
- Mixture of experts, reasoning models, embedding models, rerankers.
- Vision models and the mmproj file: the projector that converts image features into tokens
  the language model can read, loaded by llama.cpp alongside the GGUF.

### 11. Around the model ▶
- RAG, chunking, vector databases.
- Tool calling, agents, MCP, structured output and grammars.
- Speculative decoding, including:
  - MTP (multi-token prediction): extra heads that predict several tokens ahead, used in
    training and to speed up generation.
  - N-gram tables reused as a cheap draft source.
- **Maths:** nearest-neighbour search.

### 12. Judging models
- Benchmarks and leaderboards, including:
  - AIME: built from a hard US high-school maths competition.
  - GPQA: graduate-level science questions designed to be hard to look up.
- Hallucination, benchmark gaming.
- Designing your own evaluation: choosing tasks, building a test set, scoring, avoiding
  fooling yourself.
- **Maths:** sample size and noise in benchmark scores.

### 13. Reading papers and release notes
- How a paper is laid out and what to read first.
- Reading a release note or model card critically: what is claimed, what is measured, what is
  left out.
- Keeping current in a field that changes monthly.

### 14. Traps and failures
Classic mistakes, presented as cases to diagnose.

- Wrong chat template.
- Context overflow and silent truncation.
- Over-aggressive quantisation.
- Trusting a single benchmark.
- Sampler settings that fight each other.
- Blaming the model for a retrieval or prompt problem.

## Practice (after the modules)

### Build from scratch
1. Calculate attention by hand on the toy model.
2. Train a tiny language model.
3. Fine-tune a LoRA.
4. Set up a small RAG pipeline.

### Real case bank
15–20 real cases of rising difficulty, each with a model answer: model cards, release posts,
r/LocalLLaMA threads and benchmark tables.

### Capstone
Decode a real r/LocalLLaMA post line by line, then choose a model, quant and settings for a
given machine.

## Glossary

A searchable glossary runs alongside all modules. Every term seen on Reddit gets an entry that
links back to its module. Terms confirmed so far:

GGUF, Q4, Q6, Q4_K_M, imatrix, PTQ, QAT, QAD, SFT, SDFT, OPD, OPSD, LoRA, QLoRA, RLHF,
abliterated, MTP, n-gram tables, speculative decoding, KV cache, RoPE, mmproj, MoE, RAG, MCP,
AIME, GPQA, perplexity, temperature, top-k, top-p, min-p.

**Upkeep:** the field changes monthly, so new terms are added to the glossary as they appear,
each linked to the module it belongs in.

## Showpiece animated scenes

Tokenisation and embeddings (2), self-attention (4), sampling (5), KV cache (6),
quantisation (8), the agent and tool loop (11).
