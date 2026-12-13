"""figures_forward.py: episode 4 (the forward pass on the prompt, every
intermediate) and the logits that episodes 3 and 5 start from."""
import math
from corpus import PROMPT, VOCAB, ids
from linalg import softmax
from model import forward, rms_norm, rope, ROPE_DEGREES, D_HEAD
from weights import load


def r(x, places=3):
    if isinstance(x, list):
        return [r(v, places) for v in x]
    return round(x, places)


def forward_figures():
    w = load()
    tokens = PROMPT.split()
    logits, t = forward(w, ids(PROMPT), keep=True)
    heads = []
    for h, head in enumerate(t["heads"]):
        heads.append({
            "q": r(head["q"]), "k": r(head["k"]), "v": r(head["v"]),
            "scores_last": r(head["scores"][-1]), "weights_last": r(head["weights"][-1]),
            "weights_all": r(head["weights"]),
            "focus_last": tokens[max(range(len(tokens)), key=lambda j: head["weights"][-1][j])],
        })
    last = len(tokens) - 1
    probs = softmax(t["logits"][last])
    return {
        "tokens": tokens, "rope_degrees": ROPE_DEGREES, "d_head": D_HEAD,
        "sqrt_d": r(math.sqrt(D_HEAD), 4),
        "x": r(t["x"]), "a": r(t["a"]), "heads": heads,
        "z_last": r(t["z"][last]), "attn_last": r(t["attn"][last]), "x2_last": r(t["x2"][last]),
        "b_last": r(t["b"][last]), "hidden_pre_last": r(t["hidden_pre"][last]),
        "hidden_last": r(t["hidden"][last]), "m_last": r(t["m"][last]),
        "x3_last": r(t["x3"][last]), "f_last": r(t["f"][last]),
        "logits_last": dict(zip(VOCAB, r(t["logits"][last], 2))),
        "probs_last": dict(zip(VOCAB, r(probs, 3))),
        "rope_example": rope_example(),
    }


def rope_example():
    """The same query and key at different positions: the score depends only on the gap."""
    q, k = [1.0, 0.0], [1.0, 0.0]
    rows = []
    for qi, kj in [(1, 0), (4, 3), (4, 0), (2, 2)]:
        qr, kr = rope(q, qi), rope(k, kj)
        rows.append({"q_pos": qi, "k_pos": kj, "gap": qi - kj,
                     "score": round(qr[0] * kr[0] + qr[1] * kr[1], 3)})
    return rows


def worked_score():
    """One attention score by hand: head 2, the last 'the' against 'sat'."""
    w = load()
    _, t = forward(w, ids(PROMPT), keep=True)
    head = t["heads"][1]
    q, k = head["q"][4], head["k"][2]
    product = [round(q[0] * k[0], 2), round(q[1] * k[1], 2)]
    return {"head": 2, "query_token": "the (position 4)", "key_token": "sat (position 2)",
            "a_query": r(t["a"][4]), "Wq": w["Wq1"], "q_before_rope": r(_unrotated(w, t, "Wq1", 4)),
            "q": r(q), "k": r(k), "products": product, "dot": round(sum(product), 2),
            "score": round(sum(product) / math.sqrt(D_HEAD), 2), "angle_q": ROPE_DEGREES * 4, "angle_k": ROPE_DEGREES * 2}


def _unrotated(w, t, name, pos):
    a = t["a"][pos]
    return [sum(a[i] * w[name][i][c] for i in range(4)) for c in range(2)]


def generation():
    """Greedy continuation of the prompt, one token at a time."""
    w = load()
    seq = ids(PROMPT)
    steps = []
    for _ in range(2):
        p = softmax(forward(w, seq)[-1])
        best = max(range(len(VOCAB)), key=lambda i: p[i])
        steps.append({"token": VOCAB[best], "prob": round(p[best], 3)})
        seq = seq + [best]
    return {"greedy": steps, "rms_example": r(rms_norm([0.0, 0.0, 0.0, 1.0]))}


def head_ablation():
    """Switch head 2 off (its values set to zero) and run the prompt again."""
    w = load()
    off = dict(w)
    off["Wv1"] = [[0.0, 0.0] for _ in range(4)]
    p = softmax(forward(off, ids(PROMPT))[-1])
    top = sorted(range(len(VOCAB)), key=lambda i: -p[i])[:3]
    return {"without_head_2": {VOCAB[i]: round(p[i], 3) for i in top}}


def unseen_figures():
    """Tiny's probability for a word the counts never saw after "on the": small, never zero."""
    w = load()
    p = softmax(forward(w, ids(PROMPT))[-1])
    dog = p[VOCAB.index("dog")]
    return {"word": "dog", "prob": dog, "prob_text": "%.7f" % dog, "one_in": int(round(1 / dog, -5))}
