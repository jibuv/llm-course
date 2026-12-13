"""figures_qat.py: episode 8. Quantisation-aware training on Tiny, for real.
QAT: train with 3-bit rounding simulated in the forward pass (fake quantisation);
the straight-through estimator passes gradients through the rounding as if it
were not there. QAD: the same, but graded against full-precision Tiny's own
probabilities (distillation) instead of the training text. Then quantise for
real and compare with plain rounding (PTQ)."""
import math
from autograd import Value, log
from corpus import CORPUS, ids
from linalg import softmax
from model import forward
from weights import load
from figures_quant import MATRICES, BLOCK, quantise_matrix, corpus_loss

BITS, STEPS, RATE = 3, 150, 0.01


def fake_quant_matrix(m, bits):
    """Forward: the rounded values. Backward: gradient straight through to m."""
    qmax = 2 ** (bits - 1) - 1
    flat = [x for row in m for x in row]
    out = []
    for start in range(0, len(flat), BLOCK):
        block = flat[start:start + BLOCK]
        scale = max(abs(v.data) for v in block) / qmax
        for v in block:
            q = max(-qmax, min(qmax, round(v.data / scale))) * scale
            node = Value(q, (v,))

            def back(node=node, v=v):
                v.grad += node.grad
            node._back = back
            out.append(node)
    cols = len(m[0])
    return [out[r * cols:(r + 1) * cols] for r in range(len(m))]


def train(teacher):
    base = load()
    p = {k: ([[Value(x) for x in row] for row in v] if isinstance(v[0], list) else v) for k, v in base.items()}
    params = [x for k in MATRICES for row in p[k] for x in row]
    m1 = [0.0] * len(params)
    m2 = [0.0] * len(params)
    targets = {s: softmax(forward(base, ids(s)[:-1])[-1]) for s in CORPUS} if teacher else None
    for step in range(1, STEPS + 1):
        fq = dict(p)
        for k in MATRICES:
            fq[k] = fake_quant_matrix(p[k], BITS)
        total, count = 0.0, 0
        for sentence in CORPUS:
            seq = ids(sentence)
            logits = forward(fq, seq[:-1])
            if teacher:
                full = forward(base, seq[:-1])
                for i in range(len(seq) - 1):
                    t = softmax(full[i])
                    q = softmax(logits[i])
                    total = total - sum(t[j] * log(q[j]) for j in range(len(t)) if t[j] > 1e-6)
                    count += 1
            else:
                for i, target in enumerate(seq[1:]):
                    total = total - log(softmax(logits[i])[target])
                    count += 1
        loss = total / count
        for x in params:
            x.grad = 0.0
        loss.backward()
        for i, x in enumerate(params):
            m1[i] = 0.9 * m1[i] + 0.1 * x.grad
            m2[i] = 0.999 * m2[i] + 0.001 * x.grad ** 2
            x.data -= RATE * (m1[i] / (1 - 0.9 ** step)) / ((m2[i] / (1 - 0.999 ** step)) ** 0.5 + 1e-8)
    trained = dict(base)
    for k in MATRICES:
        trained[k] = quantise_matrix([[round(x.data, 2) for x in row] for row in p[k]], BITS)
    return trained


def mean_kl(base, w):
    """Average KL(full ‖ quantised) over every prediction in the corpus."""
    total, n = 0.0, 0
    for sentence in CORPUS:
        seq = ids(sentence)[:-1]
        for a, b in zip(forward(base, seq), forward(w, seq)):
            p, q = softmax(a), softmax(b)
            total += sum(pi * math.log(pi / qi) for pi, qi in zip(p, q) if pi > 1e-9)
            n += 1
    return total / n


def qat_figures():
    from corpus import VOCAB
    base = load()
    ptq = dict(base)
    for k in MATRICES:
        ptq[k] = quantise_matrix(base[k], BITS)

    def summary(w):
        pr = softmax(forward(w, ids("the cat sat on the"))[-1])
        best = sorted(range(len(VOCAB)), key=lambda i: -pr[i])[:2]
        return {"loss": round(corpus_loss(w), 3), "kl": round(mean_kl(base, w), 3),
                "top": {VOCAB[i]: round(pr[i], 3) for i in best}}
    return {"bits": BITS, "steps": STEPS, "loss_full": round(corpus_loss(base), 3),
            "ptq": summary(ptq), "qat": summary(train(teacher=False)), "qad": summary(train(teacher=True))}


if __name__ == "__main__":
    import json
    import os
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), "qat.json")
    with open(out, "w") as handle:
        json.dump(qat_figures(), handle, indent=1)
    print("wrote", out)
