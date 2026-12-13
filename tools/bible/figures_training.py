"""figures_training.py: episode 3. Cross-entropy on the prompt, the gradient
on the logits (p - y), the chain rule down to the final gain g, and one step
of gradient descent that makes 'mat' more likely."""
import math
from autograd import Value, log
from corpus import PROMPT, VOCAB, EMBEDDINGS, ids
from linalg import softmax
from model import forward, rms_norm
from weights import load

TARGET, RATE, LOGIT_RATE = "mat", 1.0, 1.0


def _with_g(w, g):
    copy = dict(w)
    copy["g"] = g
    return copy


def training_step():
    """The step the course shows, in plain numbers from the logits Tiny reports (2 decimals).
    The chain rule by hand; autograd (on unrounded numbers) is kept as a cross-check."""
    w = load()
    logits = forward(w, ids(PROMPT))[-1]
    p = softmax(logits)
    t = VOCAB.index(TARGET)
    grad_logits = [p[i] - (1.0 if i == t else 0.0) for i in range(len(VOCAB))]
    grad_f = [sum(grad_logits[i] * EMBEDDINGS[VOCAB[i]][j] for i in range(len(VOCAB))) for j in range(4)]
    _, trace = forward(w, ids(PROMPT), keep=True)
    n = rms_norm(trace["x3"][-1])
    grad_g = [grad_f[j] * n[j] for j in range(4)]
    g = [Value(x) for x in w["g"]]
    loss_v = -log(softmax(forward(_with_g(w, g), ids(PROMPT))[-1])[t])
    loss_v.backward()
    new_g = [w["g"][j] - RATE * grad_g[j] for j in range(4)]
    new_p = softmax(forward(_with_g(w, [round(x, 3) for x in new_g]), ids(PROMPT))[-1])
    return {
        "target": TARGET, "rate": RATE,
        "prob_target": round(p[t], 3), "loss": round(-math.log(p[t]), 3),
        "grad_logits": {VOCAB[i]: round(grad_logits[i], 3) for i in range(len(VOCAB))},
        "grad_f": [round(x, 3) for x in grad_f], "normed_x3": [round(x, 3) for x in n],
        "grad_g": [round(x, 3) for x in grad_g],
        "grad_g_autograd": [round(x.grad, 3) for x in g],
        "g_before": w["g"], "g_after": [round(x, 3) for x in new_g],
        "prob_target_after": round(new_p[t], 4), "prob_target_before_4dp": round(p[t], 4),
        "loss_after": round(-math.log(new_p[t]), 4),
        "logit_step": logit_step(logits, grad_logits),
        "logit_moves": {w2: round(sum((new_g[j] - w["g"][j]) * n[j] * EMBEDDINGS[w2][j] for j in range(4)), 4)
                        for w2 in ("mat", "rug")},
    }


def logit_step(logits, grad):
    """If the logits themselves could be nudged: new = old - rate x (p - y)."""
    new = [l - LOGIT_RATE * d for l, d in zip(logits, grad)]
    p_new = softmax(new)
    t = VOCAB.index(TARGET)
    return {"rate": LOGIT_RATE, "mat_before": round(logits[t], 2), "mat_after": round(new[t], 2),
            "rug_before": round(logits[VOCAB.index("rug")], 2),
            "rug_after": round(new[VOCAB.index("rug")], 2),
            "prob_after": round(p_new[t], 3), "loss_after": round(-math.log(p_new[t]), 3)}


def mlp_figures():
    """Tiny's MLP as a small neural network: 4 inputs, 8 hidden units, 4 outputs."""
    w = load()
    _, t = forward(w, ids(PROMPT), keep=True)
    pre, post = t["hidden_pre"][-1], t["hidden"][-1]
    return {"input": [round(x, 3) for x in t["b"][-1]],
            "hidden_pre": [round(x, 3) for x in pre], "hidden": [round(x, 3) for x in post],
            "switched_off": sum(1 for x in pre if x <= 0),
            "output": [round(x, 3) for x in t["m"][-1]],
            "W1_shape": [4, 8], "W2_shape": [8, 4]}


def loss_examples():
    """Cross-entropy is -ln(probability given to the right answer)."""
    p_prompt = round(softmax(forward(load(), ids(PROMPT))[-1])[VOCAB.index(TARGET)], 3)
    return [{"prob": p, "loss": round(-math.log(p), 3)} for p in (0.99, 0.9, p_prompt, 0.5, 0.1, 0.01)]


def mlp_shown():
    """Tiny's MLP layer on the last token, computed from its inputs rounded to 2 decimals,
    so every number on screen can be recomputed from the numbers beside it."""
    w = load()
    _, t = forward(w, ids(PROMPT), keep=True)
    x = [round(v, 2) for v in t["b"][-1]]
    units = []
    for j in range(8):
        col = [w["W1"][i][j] for i in range(4)]
        products = [round(x[i] * col[i], 2) for i in range(4)]
        pre = round(sum(products) + w["b1"][j], 2)
        units.append({"weights": col, "bias": w["b1"][j], "products": products,
                      "sum": round(sum(products), 2), "pre": pre, "out": max(0.0, pre)})
    return {"inputs": x, "units": units, "off": sum(1 for u in units if u["pre"] <= 0)}


def softmax_worked():
    """Softmax of the logits Tiny reports, step by step: e^z, the sum, each share."""
    logits = forward(load(), ids(PROMPT))[-1]
    exps = [math.exp(z) for z in logits]
    total = sum(exps)
    rows = sorted(({"token": VOCAB[i], "logit": logits[i], "exp": round(exps[i], 2), "prob": round(exps[i] / total, 3)}
                   for i in range(len(VOCAB))), key=lambda r: -r["logit"])
    return {"rows": rows, "sum": round(total, 1)}
