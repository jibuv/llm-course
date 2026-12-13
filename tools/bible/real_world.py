"""real_world.py: round illustrative figures about real models and machines.
These go out of date: every one is labelled with AS_OF and reviewed each quarter.
None names a product; they describe a typical case."""

AS_OF = "2026-12"

# A typical 8-billion-parameter model of the current generation (grouped-query attention).
TYPICAL_8B = {"params": 8_000_000_000, "layers": 32, "query_heads": 32, "kv_heads": 8,
              "head_dim": 128, "kv_bytes": 2}

# Bits per weight, including the block scales (llama.cpp quant types; K types are averages).
BITS_PER_WEIGHT = {"fp16": 16.0, "Q8_0": 8.5, "Q6_K": 6.56, "Q4_K_M": 4.85, "Q4_0": 4.5}

# Memory bandwidth of typical machines, in GB/s (round figures, not products).
BANDWIDTH = {"desktop with dual-channel DDR5 memory": 80, "laptop with unified memory": 120,
             "workstation with high-end unified memory": 800, "high-end gaming GPU": 1000}

# Prompt processing is far faster than generation on the same machine (illustration).
SPEEDS = {"prompt_tokens_per_s": 2000, "generation_tokens_per_s": 50}

# Cost illustration.
POWER_WATTS, PRICE_PER_KWH, API_PRICE_PER_MILLION = 350, 0.30, 0.50

# Embedding table of a typical current model: vocabulary size x numbers per token.
TYPICAL_VOCAB, TYPICAL_HIDDEN = 128_000, 4_096
# Rule of thumb for English text: about 4 characters, or three-quarters of a word, per token.
CHARS_PER_TOKEN, WORDS_PER_TOKEN = 4, 0.75
# Vocabulary sizes of current open models: the usual range.
VOCAB_RANGE = (32_000, 256_000)

# A reply length for timing illustrations.
REPLY_TOKENS = 500
# A chat template, as an illustration only: every model family has its own markers.
CHAT_TEMPLATE = [
    {"role": "system", "start": "<|system|>", "text": "You answer in one short sentence.", "end": "<|end|>"},
    {"role": "user", "start": "<|user|>", "text": "Where did the cat sit?", "end": "<|end|>"},
    {"role": "assistant", "start": "<|assistant|>", "text": "", "end": ""},
]
