"""figures_ep10.py: episode 10, "Reading a model name" (The Label Shop).
A real file name read part by part (dated data, as of real_world.AS_OF), what a
mixture of experts costs in memory (total parameters) and in speed (active
parameters), a router's choice of two experts, the time thinking tokens take,
image tokens for a vision model, and sentence vectors from Tiny's embeddings.
Plug-in: make_figures.py merges extra() into figures["ep10"]."""
import math
import real_world as rw
from corpus import EMBEDDINGS
from linalg import cosine

# Dated data: real names change monthly. Read as of rw.AS_OF; the name's numbers are rounded.
NAME = "Qwen3-30B-A3B-Instruct-2507-Q4_K_M.gguf"
NAME_PARTS = [
    {"text": "Qwen3", "kind": "family", "meaning": "the model family and its generation"},
    {"text": "30B", "kind": "size", "meaning": "about 30 billion parameters in total"},
    {"text": "A3B", "kind": "active", "meaning": "about 3 billion active parameters per token: a mixture of experts"},
    {"text": "Instruct", "kind": "tuning", "meaning": "instruction tuned to chat; 'Base' would only continue text"},
    {"text": "2507", "kind": "date", "meaning": "a release date, July 2025 (year 25, month 07)"},
    {"text": "Q4_K_M", "kind": "quant", "meaning": "a 4-bit K-quant, about 4.85 bits per weight"},
    {"text": ".gguf", "kind": "format", "meaning": "the GGUF file format"},
]
CARD = {"total_params": "30.5B", "active_params": "3.3B", "experts": 128, "experts_per_token": 8,
        "layers": 48, "context": 262144, "licence": "Apache 2.0"}

# More names for the quiz: (name, total B, active B or None, tuning).
EXAMPLES = [
    ("Llama-3.1-8B-Instruct-Q4_K_M.gguf", 8, None, "Instruct"),
    ("Mistral-7B-Instruct-v0.3-Q6_K.gguf", 7, None, "Instruct"),
    ("Qwen3-30B-A3B-Instruct-2507-Q4_K_M.gguf", 30, 3, "Instruct"),
    ("Qwen3-235B-A22B-Instruct-2507-Q4_K_M.gguf", 235, 22, "Instruct"),
    ("gemma-3-12b-pt-Q8_0.gguf", 12, None, "Base"),
]

# A router's scores for one token over 8 experts (toy numbers); it keeps the top 2.
ROUTER_SCORES = [1.2, -0.3, 2.1, 0.4, -1.0, 0.9, 0.0, -0.5]

# A reasoning model's reply (illustration): thinking tokens, then the answer.
THINKING_TOKENS, ANSWER_TOKENS = 1500, 300

# A vision model's image (illustration): side in pixels, patch side, patches merged 2 x 2.
IMAGE_SIDE, PATCH_SIDE, MERGE = 448, 14, 4

SENTENCES = ["the cat sat on the mat .", "the dog sat on the rug .", "the cat ran to the dog ."]


def moe():
    bpw = rw.BITS_PER_WEIGHT["Q4_K_M"]
    total, active, dense8 = 30e9, 3e9, rw.TYPICAL_8B["params"]
    gb = lambda params: params * bpw / 8 / 1e9  # noqa: E731
    rows = []
    for machine, bw in rw.BANDWIDTH.items():
        rows.append({"machine": machine, "gb_per_s": bw,
                     "moe_tokens_per_s": round(bw / gb(active), 1),
                     "dense30_tokens_per_s": round(bw / gb(total), 1),
                     "dense8_tokens_per_s": round(bw / gb(dense8), 1)})
    return {"bits_per_weight": bpw, "total_b": 30, "active_b": 3, "dense8_b": 8, "dense70_b": 70,
            "total_gb": round(gb(total), 2), "active_gb": round(gb(active), 2),
            "dense8_gb": round(gb(dense8), 2), "dense70_gb": round(gb(70e9), 2), "rows": rows}


def router():
    order = sorted(range(len(ROUTER_SCORES)), key=lambda i: -ROUTER_SCORES[i])[:2]
    top = [ROUTER_SCORES[i] for i in order]
    exps = [math.exp(s) for s in top]
    return {"scores": ROUTER_SCORES, "chosen": [i + 1 for i in order],
            "weights": [round(e / sum(exps), 3) for e in exps]}


def thinking():
    tps = [r for r in moe()["rows"] if r["machine"] == "laptop with unified memory"][0]["dense8_tokens_per_s"]
    return {"thinking": THINKING_TOKENS, "answer": ANSWER_TOKENS, "tokens_per_s": tps,
            "seconds_answer_only": round(ANSWER_TOKENS / tps, 1),
            "seconds_with_thinking": round((THINKING_TOKENS + ANSWER_TOKENS) / tps, 1)}


def vision():
    per_side = IMAGE_SIDE // PATCH_SIDE
    return {"image_side": IMAGE_SIDE, "patch_side": PATCH_SIDE, "per_side": per_side,
            "patches": per_side * per_side, "merge": MERGE, "tokens": per_side * per_side // MERGE}


def sentence_vector(text):
    words = [w for w in text.split() if w not in ("the", ".")]
    return [sum(EMBEDDINGS[w][i] for w in words) / len(words) for i in range(4)]


def sentences():
    vecs = [sentence_vector(s) for s in SENTENCES]
    return {"sentences": SENTENCES, "vectors": [[round(x, 3) for x in v] for v in vecs],
            "cosine_01": round(cosine(vecs[0], vecs[1]), 3),
            "cosine_02": round(cosine(vecs[0], vecs[2]), 3)}


def extra():
    return {"as_of": rw.AS_OF, "name": NAME, "parts": NAME_PARTS, "card": CARD,
            "examples": [{"name": n, "total_b": t, "active_b": a, "tuning": k} for n, t, a, k in EXAMPLES],
            "moe": moe(), "router": router(), "thinking": thinking(), "vision": vision(),
            "sentences": sentences()}
