"""spine.py: the concept spine. Each term, the episode that introduces it, and
whether the term-order check can search for it safely (common words such as
'value' or 'rank' cannot be searched for without false alarms).
Format per row: (term, episode, searchable, reddit_term)."""

SPINE = [
    # 1 The big picture
    ("token", 1, True, False), ("next-token prediction", 1, True, False),
    ("language model", 1, True, False), ("LLM", 1, True, False), ("probability", 1, True, False),
    ("training", 1, False, False), ("inference", 1, True, False), ("parameter", 1, True, False),
    ("open weights", 1, True, True), ("API model", 1, True, False), ("n-gram", 1, True, True),
    ("bigram", 1, True, False), ("trigram", 1, True, False), ("corpus", 1, True, False),
    ("vocabulary", 1, True, False), ("7B", 1, True, True),
    # 2 Text into numbers
    ("tokeniser", 2, True, False), ("BPE", 2, True, True), ("byte-pair encoding", 2, True, False),
    ("subword", 2, True, False), ("vocabulary size", 2, True, False), ("token ID", 2, True, False),
    ("embedding", 2, True, False), ("vector", 2, True, False), ("dimension", 2, True, False),
    ("dot product", 2, True, False), ("cosine similarity", 2, True, False),
    # 3 Neural network basics
    ("neural network", 3, True, False), ("neuron", 3, True, False), ("layer", 3, False, False),
    ("activation function", 3, True, False), ("ReLU", 3, True, False), ("matrix", 3, True, False),
    ("matrix multiplication", 3, True, False), ("bias", 3, False, False), ("logit", 3, True, False),
    ("softmax", 3, True, False), ("loss", 3, False, False), ("cross-entropy", 3, True, False),
    ("gradient", 3, True, False), ("gradient descent", 3, True, False),
    ("learning rate", 3, True, False), ("backpropagation", 3, True, False),
    ("chain rule", 3, True, False), ("MLP", 3, True, False), ("weights", 3, False, False),
    # 4 The transformer
    ("transformer", 4, True, False), ("attention", 4, True, False), ("self-attention", 4, True, False),
    ("query", 4, False, False), ("key", 4, False, False), ("value", 4, False, False),
    ("attention head", 4, True, False), ("multi-head attention", 4, True, False),
    ("causal mask", 4, True, False), ("positional encoding", 4, True, False), ("RoPE", 4, True, True),
    ("residual connection", 4, True, False), ("residual stream", 4, True, False),
    ("layer norm", 4, True, False), ("RMSNorm", 4, True, False), ("decoder-only", 4, True, False),
    ("hidden state", 4, True, False),
    # 5 Generating text
    ("temperature", 5, True, True), ("sampling", 5, False, False), ("greedy decoding", 5, True, False),
    ("top-k", 5, True, True), ("top-p", 5, True, True), ("min-p", 5, True, True),
    ("repetition penalty", 5, True, True), ("seed", 5, False, False), ("perplexity", 5, True, True),
    # 6 Context, memory and prompt design
    ("context window", 6, True, True), ("KV cache", 6, True, True),
    ("prompt processing", 6, True, False), ("time to first token", 6, True, False),
    ("chat template", 6, True, True), ("system prompt", 6, True, True), ("base model", 6, True, True),
    ("instruct model", 6, True, True), ("special token", 6, True, False),
    ("grouped-query attention", 6, True, False), ("GQA", 6, True, True), ("truncation", 6, True, False),
    # 7 How models are made
    ("pre-training", 7, True, False), ("fine-tuning", 7, True, True), ("SFT", 7, True, True),
    ("SDFT", 7, True, True), ("distillation", 7, True, True), ("OPD", 7, True, True),
    ("OPSD", 7, True, True), ("LoRA", 7, True, True), ("QLoRA", 7, True, True),
    ("instruction tuning", 7, True, False), ("RLHF", 7, True, True), ("reward model", 7, True, False),
    ("model merge", 7, True, True), ("abliteration", 7, True, True), ("abliterated", 7, True, True),
    ("overfitting", 7, True, False), ("KL divergence", 7, True, False),
    ("catastrophic forgetting", 7, True, False),
    # 8 Quantisation and file formats
    ("precision", 8, False, False), ("fp16", 8, True, True), ("bf16", 8, True, True),
    ("quantisation", 8, True, True), ("quantised", 8, True, False), ("Q4", 8, True, True),
    ("Q6", 8, True, True), ("Q8", 8, True, True), ("Q4_K_M", 8, True, True), ("K-quant", 8, True, True),
    ("imatrix", 8, True, True), ("bits per weight", 8, True, True), ("PTQ", 8, True, True),
    ("QAT", 8, True, True), ("QAD", 8, True, True), ("GGUF", 8, True, True), ("EXL2", 8, True, True),
    ("safetensors", 8, True, True), ("MLX", 8, True, True),
    ("straight-through estimator", 8, True, False), ("fake quantisation", 8, True, False),
    # 9 Hardware and running it locally
    ("VRAM", 9, True, True), ("GPU", 9, True, False), ("offloading", 9, True, True),
    ("llama.cpp", 9, True, True), ("Ollama", 9, True, True), ("LM Studio", 9, True, True),
    ("vLLM", 9, True, True), ("memory bandwidth", 9, True, True), ("tokens per second", 9, True, True),
    ("unified memory", 9, True, True), ("multi-GPU", 9, True, True),
    # 10 Reading a model name
    ("Hugging Face", 10, True, True), ("model card", 10, True, True), ("mixture of experts", 10, True, True),
    ("MoE", 10, True, True), ("router", 10, True, False), ("active parameters", 10, True, True),
    ("reasoning model", 10, True, True), ("thinking tokens", 10, True, False),
    ("embedding model", 10, True, True), ("reranker", 10, True, True), ("vision model", 10, True, True),
    ("mmproj", 10, True, True), ("projector", 10, True, False), ("multimodal", 10, True, False),
    # 11 Around the model
    ("RAG", 11, True, True), ("retrieval", 11, True, False), ("chunking", 11, True, True),
    ("vector database", 11, True, True), ("nearest neighbour", 11, True, False),
    ("tool calling", 11, True, True), ("agent", 11, False, True), ("MCP", 11, True, True),
    ("structured output", 11, True, True), ("grammar", 11, False, True),
    ("speculative decoding", 11, True, True), ("draft model", 11, True, True), ("MTP", 11, True, True),
    # 12 Judging models
    ("benchmark", 12, True, True), ("leaderboard", 12, True, True), ("AIME", 12, True, True),
    ("GPQA", 12, True, True), ("hallucination", 12, True, True), ("benchmark gaming", 12, True, True),
    ("contamination", 12, True, True), ("standard error", 12, True, False),
    ("LLM-as-judge", 12, True, True),
    # 13 Reading papers and release notes
    ("abstract", 13, False, False), ("ablation", 13, True, False), ("release notes", 13, True, False),
]


def introduced_in():
    return {term: ep for term, ep, _, _ in SPINE}
