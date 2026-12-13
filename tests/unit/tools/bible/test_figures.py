"""Tests that the bible's figures reconcile with each other."""
import json
import math
import os
import sys
import unittest

ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "..", "..")
sys.path.insert(0, os.path.join(ROOT, "tools", "bible"))

with open(os.path.join(ROOT, "design", "bible-figures.json")) as handle:
    F = json.load(handle)


class ReconcileTest(unittest.TestCase):
    def test_ngram_probabilities_are_counts_over_total(self):
        table = F["ep01"]["ngrams"]["3:on the"]
        for word, count in table["counts"].items():
            self.assertAlmostEqual(table["probs"][word], round(count / table["total"], 3))

    def test_cosine_is_dot_over_lengths(self):
        for row in F["ep02"]["embeddings"]["similarities"]:
            self.assertAlmostEqual(row["cosine"], row["dot"] / (row["norm_a"] * row["norm_b"]), places=2)

    def test_chain_rule_by_hand_matches_autograd(self):
        step = F["ep03"]["step"]
        for a, b in zip(step["grad_g"], step["grad_g_autograd"]):
            self.assertAlmostEqual(a, b, delta=0.003)

    def test_loss_is_minus_log_probability(self):
        step = F["ep03"]["step"]
        self.assertAlmostEqual(step["loss"], -math.log(step["prob_target"]), places=2)

    def test_same_probabilities_in_episodes_3_4_5(self):
        p = F["ep04"]["forward"]["probs_last"]["mat"]
        self.assertEqual(p, F["ep03"]["step"]["prob_target"])
        self.assertEqual(p, F["ep05"]["ranked"][0]["prob"])
        self.assertEqual(p, F["ep01"]["generation"]["greedy"][0]["prob"])

    def test_attention_weights_sum_to_one(self):
        for head in F["ep04"]["forward"]["heads"]:
            self.assertAlmostEqual(sum(head["weights_last"]), 1.0, places=2)

    def test_worked_score_is_dot_over_root_two(self):
        ws = F["ep04"]["worked_score"]
        self.assertAlmostEqual(ws["score"], round(ws["dot"] / math.sqrt(2), 2), places=6)
        self.assertAlmostEqual(ws["score"], F["ep04"]["forward"]["heads"][1]["scores_last"][2], places=6)
        self.assertAlmostEqual(ws["dot"], round(sum(ws["products"]), 2), places=6)

    def test_attention_weights_are_softmax_of_shown_scores(self):
        for head in F["ep04"]["forward"]["heads"]:
            e = [math.exp(s) for s in head["scores_last"]]
            for w, x in zip(head["weights_last"], e):
                self.assertAlmostEqual(w, round(x / sum(e), 3), places=6)

    def test_soft_label_loss_is_entropy_plus_kl(self):
        d = F["ep07"]["distillation"]
        self.assertAlmostEqual(d["soft_label_loss"], d["teacher_entropy"] + d["kl_teacher_student"], places=2)

    def test_quantisation_error_within_half_a_step(self):
        block = F["ep08"]["block"]
        self.assertLessEqual(block["max_error"], block["half_step"] + 1e-9)
        self.assertEqual(block["restored"], [round(i * block["scale"], 3) for i in block["ints"]])

    def test_kv_cache_formula(self):
        kv = F["ep06"]["kv"]
        t = kv["typical"]
        self.assertEqual(kv["typical_bytes_per_token"],
                         2 * t["layers"] * t["kv_heads"] * t["head_dim"] * t["kv_bytes"])

    def test_speed_is_bandwidth_over_size(self):
        s = F["ep09"]["speed"]
        for row in s["rows"]:
            self.assertAlmostEqual(row["max_tokens_per_s"], row["gb_per_s"] / s["model_gb"], places=0)

    def test_js_copy_matches_json(self):
        path = os.path.join(ROOT, "src", "content", "bible", "figures.js")
        with open(path) as handle:
            text = handle.read()
        body = text[text.index("Object.freeze(") + len("Object.freeze("):text.rindex(");")]
        self.assertEqual(json.loads(body), F)


if __name__ == "__main__":
    unittest.main()
