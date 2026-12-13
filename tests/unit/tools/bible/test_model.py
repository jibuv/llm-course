"""Tests for tools/bible: autograd, the model and its building blocks."""
import math
import os
import sys
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "bible"))

from autograd import Value  # noqa: E402
from corpus import PROMPT, VOCAB, ids, training_pairs  # noqa: E402
from linalg import softmax  # noqa: E402
from model import forward, rope, rms_norm, parameter_count  # noqa: E402
from weights import load  # noqa: E402


class AutogradTest(unittest.TestCase):
    def test_gradient_matches_numeric_slope(self):
        def f(x):
            return ((x * 3.0 + 1.0) ** 2).exp().log() / 2.0
        x = Value(0.4)
        y = f(x)
        y.backward()
        h = 1e-6
        numeric = (f(Value(0.4 + h)).data - f(Value(0.4 - h)).data) / (2 * h)
        self.assertAlmostEqual(x.grad, numeric, places=5)

    def test_relu_gradient_is_zero_below_zero(self):
        x = Value(-2.0)
        x.relu().backward()
        self.assertEqual(x.grad, 0.0)


class ModelTest(unittest.TestCase):
    def test_rope_score_depends_only_on_gap(self):
        q, k = [0.3, -1.1], [0.7, 0.2]
        def score(i, j):
            a, b = rope(q, i), rope(k, j)
            return a[0] * b[0] + a[1] * b[1]
        self.assertAlmostEqual(score(4, 3), score(1, 0), places=9)

    def test_rms_norm_gives_unit_root_mean_square(self):
        out = rms_norm([1.0, 2.0, 3.0, 4.0])
        self.assertAlmostEqual(math.sqrt(sum(x * x for x in out) / 4), 1.0, places=9)

    def test_probabilities_sum_to_one(self):
        p = softmax(forward(load(), ids(PROMPT))[-1])
        self.assertAlmostEqual(sum(p), 1.0, places=9)

    def test_prompt_prefers_mat_then_rug(self):
        p = softmax(forward(load(), ids(PROMPT))[-1])
        order = sorted(range(len(VOCAB)), key=lambda i: -p[i])
        self.assertEqual([VOCAB[i] for i in order[:2]], ["mat", "rug"])

    def test_causal_earlier_positions_ignore_later_tokens(self):
        w = load()
        short = forward(w, ids("the cat"))[1]
        long = forward(w, ids("the cat sat on"))[1]
        for a, b in zip(short, long):
            self.assertAlmostEqual(a, b, places=9)

    def test_counts(self):
        self.assertEqual(parameter_count()["total"], 184)
        self.assertEqual(len(training_pairs()), 60)


if __name__ == "__main__":
    unittest.main()
