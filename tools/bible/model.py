"""model.py: Tiny, a one-layer decoder-only transformer.

  x      = embedding of each token (4 numbers, hand-set, frozen)
  a      = RMSNorm(x)
  head h : q = RoPE(a Wq[h]), k = RoPE(a Wk[h]), v = a Wv[h]      (2 numbers each)
           score(i, j) = q_i . k_j / sqrt(2) for j <= i (causal), weights = softmax
           z_i = sum of weights x v_j
  x2     = x + concat(z of both heads) Wo                          (residual)
  b      = RMSNorm(x2);  m = ReLU(b W1 + b1) W2 + b2;  x3 = x2 + m (residual)
  f      = RMSNorm(x3) * g;  logit(token) = f . embedding(token)   (tied output)
  Logits are rounded to 2 decimals when the model runs on plain numbers (figures).

The same code runs on floats (figures) and on autograd Values (training)."""
import math
from autograd import relu, num, Value
from linalg import dot, vec_mat, add, softmax, rotate
from corpus import EMBEDDINGS, VOCAB

D_MODEL, D_HEAD, HEADS, D_MLP = 4, 2, 2, 8
ROPE_DEGREES = 30  # each position turns q and k a further 30 degrees

SHAPES = {
    "Wq0": (4, 2), "Wk0": (4, 2), "Wv0": (4, 2),
    "Wq1": (4, 2), "Wk1": (4, 2), "Wv1": (4, 2),
    "Wo": (4, 4), "W1": (4, 8), "b1": (8,), "W2": (8, 4), "b2": (4,), "g": (4,),
}


def rms_norm(v):
    """Divide by the root mean square, so the vector's typical size is 1."""
    ms = 0.0
    for x in v:
        ms = ms + x * x
    rms = (ms / len(v)) ** 0.5
    return [x / rms for x in v]


def rope(pair, position):
    """RoPE on a 2-number vector, whatever type its numbers are."""
    t = math.radians(ROPE_DEGREES * position)
    c, s = math.cos(t), math.sin(t)
    return [pair[0] * c - pair[1] * s, pair[0] * s + pair[1] * c]


def forward(p, token_ids, keep=False):
    """Run Tiny on a sequence. Returns logits per position (and intermediates)."""
    E = [EMBEDDINGS[VOCAB[t]] for t in token_ids]
    n = len(token_ids)
    shown = not any(isinstance(x, Value) for x in p["Wq0"][0])

    def rd(v):
        """Figures: Tiny reports these steps to 2 decimals and continues from the reported values."""
        return [round(x, 2) for x in v] if shown else v
    a = [rd(rms_norm(x)) for x in E]
    trace = {"x": E, "a": a, "heads": []}
    z = [[] for _ in range(n)]
    for h in range(HEADS):
        q = [rd(rope(rd(vec_mat(a[i], p["Wq%d" % h])), i)) for i in range(n)]
        k = [rd(rope(rd(vec_mat(a[i], p["Wk%d" % h])), i)) for i in range(n)]
        v = [rd(vec_mat(a[i], p["Wv%d" % h])) for i in range(n)]
        scores, weights = [], []
        for i in range(n):
            s = rd([dot(q[i], k[j]) / math.sqrt(D_HEAD) for j in range(i + 1)])
            w = softmax(s)
            scores.append(s)
            weights.append(w)
            out = [0.0] * D_HEAD
            for j in range(i + 1):
                out = [o + w[j] * vj for o, vj in zip(out, v[j])]
            z[i] = z[i] + out
        trace["heads"].append({"q": q, "k": k, "v": v, "scores": scores, "weights": weights})
    attn = [vec_mat(z[i], p["Wo"]) for i in range(n)]
    x2 = [add(E[i], attn[i]) for i in range(n)]
    b = [rms_norm(v) for v in x2]
    hidden_pre = [add(vec_mat(b[i], p["W1"]), p["b1"]) for i in range(n)]
    hidden = [[relu(u) for u in row] for row in hidden_pre]
    m = [add(vec_mat(hidden[i], p["W2"]), p["b2"]) for i in range(n)]
    x3 = [add(x2[i], m[i]) for i in range(n)]
    f = [[u * gi for u, gi in zip(rms_norm(v), p["g"])] for v in x3]
    logits = [[dot(f[i], EMBEDDINGS[w]) for w in VOCAB] for i in range(n)]
    if not isinstance(logits[0][0], Value):
        # Figures: Tiny reports its logits to 2 decimals, and every probability in the
        # course is computed from those, so a learner can recompute any of them.
        logits = [[round(x, 2) for x in row] for row in logits]
    if not keep:
        return logits
    trace.update({"z": z, "attn": attn, "x2": x2, "b": b, "hidden_pre": hidden_pre,
                  "hidden": hidden, "m": m, "x3": x3, "f": f, "logits": logits})
    return logits, deep_num(trace)


def deep_num(obj):
    if isinstance(obj, list):
        return [deep_num(o) for o in obj]
    if isinstance(obj, dict):
        return {key: deep_num(val) for key, val in obj.items()}
    return num(obj)


def parameter_count():
    total = 0
    for shape in SHAPES.values():
        total += shape[0] * (shape[1] if len(shape) > 1 else 1)
    return {"trained": total, "embeddings": len(VOCAB) * D_MODEL,
            "total": total + len(VOCAB) * D_MODEL}
