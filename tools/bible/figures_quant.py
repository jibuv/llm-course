"""figures_quant.py: episode 8. Symmetric block quantisation of Tiny's weight
matrices (blocks of 8), the rounding error, what it does to Tiny's answers,
bits per weight with the scale overhead, an importance-weighted scale (the idea
behind imatrix) and fake quantisation with the straight-through estimator."""
import math
from corpus import CORPUS, PROMPT, VOCAB, ids
from linalg import softmax
from model import forward
from weights import load

MATRICES = ["Wq0", "Wk0", "Wv0", "Wq1", "Wk1", "Wv1", "Wo", "W1", "W2"]
BLOCK = 8


def quantise_block(values, bits, scale=None):
    """Symmetric: scale = largest |w| / qmax; store round(w / scale) as a small integer."""
    qmax = 2 ** (bits - 1) - 1
    if scale is None:
        scale = max(abs(v) for v in values) / qmax
    ints = [max(-qmax, min(qmax, round(v / scale))) for v in values]
    back = [i * scale for i in ints]
    return {"scale": scale, "ints": ints, "restored": back,
            "errors": [b - v for b, v in zip(back, values)]}


def quantise_matrix(m, bits):
    flat = [x for row in m for x in row]
    out = []
    for start in range(0, len(flat), BLOCK):
        out.extend(quantise_block(flat[start:start + BLOCK], bits)["restored"])
    cols = len(m[0])
    return [out[r * cols:(r + 1) * cols] for r in range(len(m))]


def quantised_weights(bits):
    w = dict(load())
    for name in MATRICES:
        w[name] = quantise_matrix(w[name], bits)
    return w


def corpus_loss(w):
    total, count = 0.0, 0
    for sentence in CORPUS:
        seq = ids(sentence)
        logits = forward(w, seq[:-1])
        for i, target in enumerate(seq[1:]):
            total -= math.log(softmax(logits[i])[target])
            count += 1
    return total / count


def by_bits():
    rows = []
    for bits in (None, 8, 4, 3, 2):
        w = load() if bits is None else quantised_weights(bits)
        p = softmax(forward(w, ids(PROMPT))[-1])
        top = sorted(range(len(VOCAB)), key=lambda i: -p[i])[:3]
        rows.append({"bits": bits or "original", "loss": round(corpus_loss(w), 3),
                     "top": {VOCAB[i]: round(p[i], 3) for i in top},
                     "bits_per_weight": None if bits is None else bits + 16 / BLOCK})
    return rows


def worked_block(bits=4):
    w = load()
    block = [x for row in w["Wq1"] for x in row]
    q = quantise_block(block, bits)
    return {"matrix": "Wq1", "values": block, "bits": bits, "qmax": 2 ** (bits - 1) - 1,
            "scale": round(q["scale"], 4), "ints": q["ints"],
            "restored": [round(x, 3) for x in q["restored"]],
            "errors": [round(x, 3) for x in q["errors"]],
            "max_error": round(max(abs(e) for e in q["errors"]), 3),
            "half_step": round(q["scale"] / 2, 3)}


def input_importance():
    """imatrix: how large each input to W1 is on average (mean square over the corpus)."""
    w = load()
    sums, count = [0.0] * 4, 0
    for sentence in CORPUS:
        _, t = forward(w, ids(sentence), keep=True)
        for b in t["b"]:
            sums = [s + x * x for s, x in zip(sums, b)]
            count += 1
    return [s / count for s in sums]


def best_scale(column, importance, bits):
    plain = quantise_block(column, bits)
    best = None
    for k in range(70, 131):
        trial = quantise_block(column, bits, plain["scale"] * k / 100)
        err = sum(i * e * e for i, e in zip(importance, trial["errors"]))
        if best is None or err < best[0]:
            best = (err, trial)
    return plain, best[1]


def imatrix(bits=3):
    """Quantise W1 column by column (each column is one block of 4 weights, one per input).
    Plain: scale from the largest weight. imatrix: the scale that minimises the error
    weighted by how large each input is. Compare Tiny's loss both ways."""
    w = load()
    importance = input_importance()
    plain_w, smart_w = dict(load()), dict(load())
    plain_cols, smart_cols = [], []
    for j in range(8):
        column = [w["W1"][i][j] for i in range(4)]
        plain, smart = best_scale(column, importance, bits)
        plain_cols.append(plain["restored"])
        smart_cols.append(smart["restored"])
    plain_w["W1"] = [[plain_cols[j][i] for j in range(8)] for i in range(4)]
    smart_w["W1"] = [[smart_cols[j][i] for j in range(8)] for i in range(4)]
    return {"bits": bits, "importance": [round(x, 3) for x in importance],
            "loss_original": round(corpus_loss(w), 3),
            "loss_plain": round(corpus_loss(plain_w), 3),
            "loss_imatrix": round(corpus_loss(smart_w), 3)}


def straight_through():
    """Fake quantisation: the forward pass uses the rounded weight; the backward pass
    pretends rounding was not there, so the gradient reaches the full-precision weight."""
    block = worked_block()
    scale, w = block["scale"], block["values"][0]
    return {"weight": w, "scale": scale, "forward_value": round(round(w / scale) * scale, 3),
            "true_derivative_of_rounding": 0, "ste_derivative": 1}
