"""linalg.py: the few vector and matrix operations Tiny needs, on plain lists.
They work on floats and on autograd Values alike."""
import math
from autograd import exp


def dot(a, b):
    total = 0.0
    for x, y in zip(a, b):
        total = total + x * y
    return total


def vec_mat(v, m):
    """Row vector v (length n) times matrix m (n rows, k columns)."""
    cols = len(m[0])
    return [dot(v, [row[c] for row in m]) for c in range(cols)]


def add(a, b):
    return [x + y for x, y in zip(a, b)]


def scale(v, s):
    return [x * s for x in v]


def softmax(xs):
    top = max(x.data if hasattr(x, "data") else x for x in xs)
    es = [exp(x - top) for x in xs]
    total = 0.0
    for e in es:
        total = total + e
    return [e / total for e in es]


def norm(v):
    return math.sqrt(sum(float(x) ** 2 for x in v))


def cosine(a, b):
    return dot(a, b) / (norm(a) * norm(b))


def rotate(pair, degrees):
    """Rotate a 2-number vector by an angle (used by RoPE)."""
    t = math.radians(degrees)
    c, s = math.cos(t), math.sin(t)
    x, y = pair
    return [x * c - y * s, x * s + y * c]
