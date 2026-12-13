"""figures_ep13.py: episode 13, The Reading Room. Tiny is read as if it were a paper
and a release note: an ablation table (switch one part off at a time), a fictional
"Tiny-3bit" release note whose one chart hides the loss on all sentences, single
samples against many, and the noise on an accuracy measured on 60 predictions."""
import math
import random
from corpus import CORPUS, PROMPT, VOCAB, ids
from linalg import softmax
from model import forward
from weights import load
from figures_quant import quantised_weights, corpus_loss

SEEDS = range(1, 21)


def _top(w, text, k=3):
    p = softmax(forward(w, ids(text))[-1])
    order = sorted(range(len(VOCAB)), key=lambda i: -p[i])[:k]
    return {VOCAB[i]: round(p[i], 3) for i in order}


def _predictions(w):
    """Tiny's top choice at each of the 60 next-token predictions, and whether it is right."""
    out = []
    for sentence in CORPUS:
        seq = ids(sentence)
        logits = forward(w, seq[:-1])
        for i, target in enumerate(seq[1:]):
            best = max(range(len(VOCAB)), key=lambda t: logits[i][t])
            out.append((best, best == target))
    return out


def _accuracy(w):
    preds = _predictions(w)
    return sum(1 for _, ok in preds if ok), len(preds)


def _row(name, w):
    right, n = _accuracy(w)
    return {"name": name, "loss": round(corpus_loss(w), 3), "right": right, "n": n,
            "accuracy": round(right / n, 3), "top": _top(w, PROMPT)}


def ablation():
    w = load()
    head1 = dict(w, Wv0=[[0.0, 0.0] for _ in range(4)])
    head2 = dict(w, Wv1=[[0.0, 0.0] for _ in range(4)])
    mlp = dict(w, W2=[[0.0] * 4 for _ in range(8)], b2=[0.0] * 4)
    return [_row("full", w), _row("head 1 off", head1), _row("head 2 off", head2), _row("MLP off", mlp)]


def release_note():
    """Tiny-3bit: the chart shows one prompt; the loss over all sentences tells another story."""
    full, small = load(), quantised_weights(3)
    a, b = _predictions(full), _predictions(small)
    changed = sum(1 for (x, _), (y, _) in zip(a, b) if x != y)
    bits_full, bits_small = 16, 3 + 16 / 8
    return {"bits": 3, "bits_per_weight": bits_small, "smaller": round(1 - bits_small / bits_full, 4),
            "prompt": PROMPT, "chart": {"original": _top(full, PROMPT)["mat"], "tiny_3bit": _top(small, PROMPT)["mat"]},
            "loss": {"original": round(corpus_loss(full), 3), "tiny_3bit": round(corpus_loss(small), 3)},
            "right": {"original": _accuracy(full)[0], "tiny_3bit": _accuracy(small)[0]}, "n": len(a),
            "changed": changed}


def single_runs():
    """One sampled answer per seed (temperature 1) from Tiny's shown probabilities."""
    p = _top(load(), PROMPT, k=len(VOCAB))
    draws = []
    for seed in SEEDS:
        u, acc, pick = random.Random(seed).random(), 0.0, None
        for token, prob in p.items():
            acc += prob
            if u < acc:
                pick = token
                break
        draws.append({"seed": seed, "token": pick or list(p)[-1]})
    counts = {}
    for d in draws:
        counts[d["token"]] = counts.get(d["token"], 0) + 1
    first_rug = next(d["seed"] for d in draws if d["token"] == "rug")
    return {"probs": {k: p[k] for k in list(p)[:3]}, "draws": draws, "counts": counts, "rug_seed": first_rug}


def noise():
    """Accuracy on 60 predictions, original against 4 bits, with one standard error each."""
    rows = []
    for name, w in (("original", load()), ("4 bits", quantised_weights(4))):
        right, n = _accuracy(w)
        p = right / n
        se = math.sqrt(p * (1 - p) / n)
        rows.append({"name": name, "right": right, "n": n, "accuracy": round(p, 4),
                     "standard_error": round(se, 4), "plus_minus_points": round(100 * se, 1)})
    gap = round(100 * (rows[0]["accuracy"] - rows[1]["accuracy"]), 1)
    # The same model, scored on two halves of its sentences: the gap is pure noise.
    preds = _predictions(load())
    sizes = [len(ids(s)) - 1 for s in CORPUS]
    cut = sum(sizes[:len(CORPUS) // 2])
    halves = []
    for name, part in (("first 5 sentences", preds[:cut]), ("last 5 sentences", preds[cut:])):
        right, n = sum(1 for _, ok in part if ok), len(part)
        p = right / n
        halves.append({"name": name, "right": right, "n": n, "accuracy": round(p, 4),
                       "plus_minus_points": round(100 * math.sqrt(p * (1 - p) / n), 1)})
    return {"rows": rows, "gap_points": gap, "halves": halves,
            "halves_gap_points": round(100 * abs(halves[0]["accuracy"] - halves[1]["accuracy"]), 1)}


def extra():
    return {"ablation": ablation(), "release_note": release_note(),
            "single_runs": single_runs(), "noise": noise(),
            "tiny_facts": {"sentences": len(CORPUS), "vocab": len(VOCAB)}}


if __name__ == "__main__":
    import json
    print(json.dumps(extra(), indent=1))
