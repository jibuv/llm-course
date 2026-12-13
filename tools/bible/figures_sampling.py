"""figures_sampling.py: episode 5 (temperature, top-k, top-p, min-p,
repetition penalty, greedy, perplexity)."""
import math
from corpus import PROMPT, VOCAB, ids
from linalg import softmax
from model import forward
from figures_text import ngram_table
from weights import load

SECOND_PROMPT = "the dog ran to the"  # four plausible next words: richer for samplers


def _dist(prompt, temperature=1.0):
    logits = forward(load(), ids(prompt))[-1]
    return logits, softmax([l / temperature for l in logits])


def ranked(prompt, temperature=1.0):
    logits, p = _dist(prompt, temperature)
    order = sorted(range(len(VOCAB)), key=lambda i: -p[i])
    return [{"token": VOCAB[i], "logit": round(logits[i], 2), "prob": round(p[i], 3)} for i in order]


def temperature_table(prompt):
    return {str(t): ranked(prompt, t)[:5] for t in (0.5, 1.0, 2.0, 5.0)}


def top_k(prompt, k):
    rows = ranked(prompt)[:k]
    total = sum(r["prob"] for r in rows)
    return [{"token": r["token"], "prob": r["prob"], "renormalised": round(r["prob"] / total, 3)} for r in rows]


def top_p(prompt, threshold):
    kept, running = [], 0.0
    for row in ranked(prompt):
        kept.append(row)
        running += row["prob"]
        if running >= threshold:
            break
    return {"threshold": threshold, "kept": [r["token"] for r in kept], "cumulative": round(running, 3)}


def min_p(prompt, ratio):
    rows = ranked(prompt)
    cut = rows[0]["prob"] * ratio
    return {"ratio": ratio, "cutoff": round(cut, 3),
            "kept": [r["token"] for r in rows if r["prob"] >= cut]}


def repetition(prompt, penalty, token):
    """llama.cpp-style: a positive logit of a token already in the text is divided by the penalty."""
    logits = forward(load(), ids(prompt))[-1]
    i = VOCAB.index(token)
    before = softmax(logits)[i]
    changed = list(logits)
    changed[i] = changed[i] / penalty if changed[i] > 0 else changed[i] * penalty
    return {"token": token, "penalty": penalty, "logit_before": round(logits[i], 2),
            "logit_after": round(changed[i], 2), "prob_before": round(before, 3),
            "prob_after": round(softmax(changed)[i], 3)}


def perplexity(sentence="the cat sat on the mat ."):
    seq = ids(sentence)
    logits = forward(load(), seq[:-1])
    rows, total = [], 0.0
    for i, target in enumerate(seq[1:]):
        p = softmax(logits[i])[target]
        total += -math.log(p)
        rows.append({"after": VOCAB[seq[i]], "token": VOCAB[target], "prob": round(p, 3),
                     "neg_log": round(-math.log(p), 3)})
    mean = total / len(rows)
    return {"sentence": sentence, "steps": rows, "mean_neg_log": round(mean, 3),
            "perplexity": round(math.exp(mean), 3), "bigram": bigram_perplexity(sentence)}


def bigram_perplexity(sentence):
    table = ngram_table(2)
    words = sentence.split()
    total = 0.0
    for a, b in zip(words, words[1:]):
        counts = table[a]
        total += -math.log(counts[b] / sum(counts.values()))
    return round(math.exp(total / (len(words) - 1)), 3)


def draws(prompt, seed=42, n=10):
    """Spinning the wheel: n random numbers from a fixed seed, each landing in a token's band
    of the cumulative probabilities (bands from the rounded probabilities shown on screen)."""
    import random
    rows = ranked(prompt)
    bands, edge = [], 0.0
    for r in rows:
        if r["prob"] <= 0:
            continue
        bands.append({"token": r["token"], "from": round(edge, 3), "to": round(edge + r["prob"], 3)})
        edge += r["prob"]
    rng = random.Random(seed)
    out = []
    for _ in range(n):
        x = round(rng.random() * edge, 2)
        tok = next(b["token"] for b in bands if x < b["to"] or b is bands[-1])
        out.append({"r": x, "token": tok})
    clear = [d for d in out if all(abs(d["r"] - b["to"]) > 0.02 for b in bands)]
    return {"seed": seed, "bands": bands, "draws": out, "clear": clear,
            "counts": {b["token"]: sum(1 for d in out if d["token"] == b["token"]) for b in bands}}


def sampling_figures():
    return {
        "prompt": PROMPT, "second_prompt": SECOND_PROMPT,
        "ranked": ranked(PROMPT), "ranked_second": ranked(SECOND_PROMPT),
        "temperature": temperature_table(PROMPT),
        "temperature_second": temperature_table(SECOND_PROMPT),
        "top_k_second": top_k(SECOND_PROMPT, 2),
        "top_p_second": [top_p(SECOND_PROMPT, t) for t in (0.5, 0.75, 0.9)],
        "min_p_second": [min_p(SECOND_PROMPT, r) for r in (0.03, 0.1, 0.5)],
        "repetition": repetition(SECOND_PROMPT, 1.3, "dog"),
        "perplexity": perplexity(),
        "draws": draws(SECOND_PROMPT), "draws_again": draws(SECOND_PROMPT, seed=7),
    }
