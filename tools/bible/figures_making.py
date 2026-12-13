"""figures_making.py: episode 7. A rank-1 LoRA on Wo trained to prefer 'rug'
(and over-trained until it overfits), KL divergence between a teacher and a
student, a merge, and abliteration (removing a direction from the weights)."""
import math
import random
from autograd import Value, log
from corpus import EMBEDDINGS, VOCAB, ids
from linalg import softmax
from model import forward
from weights import load

FINE_TUNE = ("the cat sat on the", "rug")  # the new behaviour to teach
PROBES = ["the cat sat on the", "the dog ran to the", "the cat"]
CHECKPOINTS = (0, 5, 20, 100)


def with_lora(w, A, B, alpha=1.0):
    """Wo' = Wo + alpha x (B A): B is 4 x 1, A is 1 x 4, so B A is a 4 x 4 matrix of rank 1."""
    copy = dict(w)
    copy["Wo"] = [[w["Wo"][i][j] + alpha * B[i] * A[j] for j in range(4)] for i in range(4)]
    return copy


def probe(w):
    out = {}
    for prompt in PROBES:
        p = softmax(forward(w, ids(prompt))[-1])
        top = sorted(range(len(VOCAB)), key=lambda i: -num(p[i]))[:3]
        out[prompt] = {VOCAB[i]: round(num(p[i]), 3) for i in top}
    return out


def num(x):
    return x.data if isinstance(x, Value) else x


def train_lora():
    w = load()
    rng = random.Random(3)
    A = [Value(round(rng.gauss(0, 0.5), 2)) for _ in range(4)]
    B = [Value(0.0) for _ in range(4)]  # B starts at zero, so training starts from the base model
    params = A + B
    prompt, target = FINE_TUNE
    history = []
    for step in range(max(CHECKPOINTS) + 1):
        if step in CHECKPOINTS:
            a3, b3 = [round(a.data, 3) for a in A], [round(b.data, 3) for b in B]
            history.append({"step": step, "probes": probe(with_lora(w, a3, b3)), "A": a3, "B": b3})
        loss = -log(softmax(forward(with_lora(w, A, B), ids(prompt))[-1])[VOCAB.index(target)])
        for q in params:
            q.grad = 0.0
        loss.backward()
        for q in params:
            q.data -= 0.2 * q.grad
    return {"target": FINE_TUNE, "rank": 1, "full_params": 16, "lora_params": 8,
            "history": history, "real_scale": {"matrix": 4096, "rank": 16,
                                               "full": 4096 * 4096, "lora": 2 * 4096 * 16}}


def kl(p, q):
    return sum(pi * math.log(pi / qi) for pi, qi in zip(p, q) if pi > 0)


def distillation(lora):
    """Teacher: Tiny. Student: Tiny after 20 LoRA steps (it has drifted towards 'rug').
    Hard label: only 'mat' counts. Soft label: the teacher's whole distribution."""
    w = load()
    step = next(h for h in lora["history"] if h["step"] == 20)
    student = with_lora(w, step["A"], step["B"])
    prompt = "the cat sat on the"
    p = softmax(forward(w, ids(prompt))[-1])
    q = softmax(forward(student, ids(prompt))[-1])
    top = sorted(range(len(VOCAB)), key=lambda i: -p[i])[:3]
    return {"prompt": prompt, "teacher": {VOCAB[i]: round(p[i], 3) for i in top},
            "student": {VOCAB[i]: round(q[i], 3) for i in top},
            "kl_teacher_student": round(kl(p, q), 3),
            "hard_label_loss": round(-math.log(q[VOCAB.index("mat")]), 3),
            "soft_label_loss": round(-sum(pi * math.log(qi) for pi, qi in zip(p, q) if pi > 0), 3),
            "teacher_entropy": round(-sum(pi * math.log(pi) for pi in p if pi > 0), 3),
            "kl_terms": [{"token": VOCAB[i], "p": round(p[i], 3), "q": round(q[i], 3), "term": round(p[i] * math.log(p[i] / q[i]), 3)}
                         for i in sorted(range(len(VOCAB)), key=lambda i: -p[i]) if p[i] > 0.0005],
            "kl_rest": round(kl(p, q) - sum(p[i] * math.log(p[i] / q[i]) for i in range(len(VOCAB)) if p[i] > 0.0005), 3)}


def merge(lora):
    """A linear merge: the base weights plus half of the fine-tune's change."""
    last = lora["history"][-1]
    return {"weight": 0.5, "from_step": last["step"],
            "merged": probe(with_lora(load(), last["A"], last["B"], alpha=0.5))}


def abliteration():
    """Remove the 'mat minus rug' direction from everything that writes to the residual stream."""
    w = load()
    d = [m - r for m, r in zip(EMBEDDINGS["mat"], EMBEDDINGS["rug"])]
    size = math.sqrt(sum(x * x for x in d))
    u = [x / size for x in d]

    def strip(rows):
        out = []
        for row in rows:
            along = sum(a * b for a, b in zip(row, u))
            out.append([a - along * b for a, b in zip(row, u)])
        return out
    edited = dict(w)
    edited["Wo"], edited["W2"] = strip(w["Wo"]), strip(w["W2"])
    edited["b2"] = strip([w["b2"]])[0]
    return {"direction": [round(x, 3) for x in u], "before": probe(w), "after": probe(edited)}
