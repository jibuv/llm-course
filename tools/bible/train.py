"""train.py: train Tiny on its corpus, round every weight to 2 decimals and
save weights.json. Deterministic (fixed seed). Run: python3 train.py"""
import json
import os
import random
import sys
from autograd import Value, log
from linalg import softmax
from corpus import CORPUS, ids
from model import SHAPES, forward

SEED, STEPS, RATE = 7, 400, 0.05
HERE = os.path.dirname(os.path.abspath(__file__))
WEIGHTS_FILE = os.path.join(HERE, "weights.json")
CURVE_FILE = os.path.join(HERE, "training_curve.json")


def init_params(rng):
    p = {}
    for name, shape in SHAPES.items():
        if name == "g":
            p[name] = [Value(1.0) for _ in range(shape[0])]
        elif len(shape) == 1:
            p[name] = [Value(0.0) for _ in range(shape[0])]
        else:
            p[name] = [[Value(rng.gauss(0, 0.5)) for _ in range(shape[1])] for _ in range(shape[0])]
    return p


def flat(p):
    out = []
    for val in p.values():
        for item in val:
            out.extend(item if isinstance(item, list) else [item])
    return out


def mean_loss(p):
    """Average cross-entropy over every next-token prediction in the corpus."""
    total, count = 0.0, 0
    for sentence in CORPUS:
        seq = ids(sentence)
        logits = forward(p, seq[:-1])
        for i, target in enumerate(seq[1:]):
            total = total - log(softmax(logits[i])[target])
            count += 1
    return total / count


def train():
    rng = random.Random(SEED)
    p = init_params(rng)
    params = flat(p)
    m1 = [0.0] * len(params)
    m2 = [0.0] * len(params)
    curve = []
    for step in range(1, STEPS + 1):
        loss = mean_loss(p)
        for q in params:
            q.grad = 0.0
        loss.backward()
        for i, q in enumerate(params):  # Adam
            m1[i] = 0.9 * m1[i] + 0.1 * q.grad
            m2[i] = 0.999 * m2[i] + 0.001 * q.grad ** 2
            mh, vh = m1[i] / (1 - 0.9 ** step), m2[i] / (1 - 0.999 ** step)
            q.data -= RATE * mh / (vh ** 0.5 + 1e-8)
        if step == 1 or step % 25 == 0:
            curve.append({"step": step, "loss": round(loss.data, 4)})
            print("step", step, "loss", round(loss.data, 4), file=sys.stderr)
    with open(CURVE_FILE, "w") as handle:
        json.dump(curve, handle)
    return p


def rounded(p):
    out = {}
    for name, val in p.items():
        if isinstance(val[0], list):
            out[name] = [[round(x.data, 2) for x in row] for row in val]
        else:
            out[name] = [round(x.data, 2) for x in val]
    return out


if __name__ == "__main__":
    weights = rounded(train())
    with open(WEIGHTS_FILE, "w") as handle:
        json.dump(weights, handle, indent=1)
    print("rounded loss", round(mean_loss(weights), 4))
