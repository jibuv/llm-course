"""figures_context.py: episode 6. KV cache size (Tiny and a typical 8B model)
and why attention cost grows with the square of the context."""
from model import D_HEAD, HEADS
from real_world import TYPICAL_8B

LAYERS_TINY = 1


def kv_numbers_per_token(layers, kv_heads, head_dim):
    """Keys and values: 2 vectors per head per layer, head_dim numbers each."""
    return 2 * layers * kv_heads * head_dim


def kv_cache():
    tiny = kv_numbers_per_token(LAYERS_TINY, HEADS, D_HEAD)
    m = TYPICAL_8B
    per_token = kv_numbers_per_token(m["layers"], m["kv_heads"], m["head_dim"]) * m["kv_bytes"]
    no_gqa = kv_numbers_per_token(m["layers"], m["query_heads"], m["head_dim"]) * m["kv_bytes"]
    rows = [{"tokens": n, "gib": round(per_token * n / 2 ** 30, 2),
             "gib_without_gqa": round(no_gqa * n / 2 ** 30, 2)} for n in (4096, 8192, 32768, 131072)]
    return {"tiny_per_token": tiny, "tiny_prompt": tiny * 5,
            "typical_bytes_per_token": per_token, "typical_kib_per_token": per_token // 1024,
            "typical": m, "by_context": rows}


def attention_cost():
    """Scores computed: the token at position i looks at i + 1 tokens (itself and all before)."""
    rows = [{"tokens": n, "scores": n * (n + 1) // 2} for n in (5, 10, 1000, 2000, 4000)]
    return {"rows": rows, "with_cache_new_token": "one new token needs n scores, not n(n+1)/2"}


def truncation():
    """The prompt with its oldest tokens dropped, as a full window would: Tiny's top two each time."""
    from corpus import PROMPT, VOCAB, ids
    from linalg import softmax
    from model import forward
    from weights import load
    words = PROMPT.split()
    rows = []
    for start in range(len(words)):
        text = " ".join(words[start:])
        p = softmax(forward(load(), ids(text))[-1])
        top = sorted(range(len(VOCAB)), key=lambda i: -p[i])[:2]
        rows.append({"dropped": start, "text": text, "top": [{"token": VOCAB[i], "prob": round(p[i], 3)} for i in top]})
    return rows


def chat_and_timing():
    """An illustrative chat template, and the time to read a prompt and write a reply."""
    import real_world as rw
    s = rw.SPEEDS
    return {"template": rw.CHAT_TEMPLATE, "reply_tokens": rw.REPLY_TOKENS,
            "reply_seconds": round(rw.REPLY_TOKENS / s["generation_tokens_per_s"], 1), "as_of": rw.AS_OF}
