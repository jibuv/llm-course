"""Episode 11's figures recompute from the numbers shown beside them."""
import math
import os
import sys
import unittest

ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "..", "..")
sys.path.insert(0, os.path.join(ROOT, "tools", "bible"))

import figures_ep11  # noqa: E402

E = figures_ep11.extra()


class Ep11Test(unittest.TestCase):
    def test_worked_cosines_recompute_from_shown_parts(self):
        q = E["cosine_worked"]["query"]
        for row in E["cosine_worked"]["rows"]:
            dot = sum(a * b for a, b in zip(q, row["vector"]))
            self.assertAlmostEqual(row["dot"], dot, places=4)
            self.assertAlmostEqual(row["len_query"], math.sqrt(sum(a * a for a in q)), places=4)
            self.assertAlmostEqual(row["cosine"], row["dot"] / (row["len_query"] * row["len_chunk"]), places=3)

    def test_the_cat_sentence_outranks_the_dog_sentence(self):
        rows = E["cosine_worked"]["rows"]
        self.assertGreater(rows[0]["cosine"], rows[1]["cosine"])
        self.assertEqual(max(E["keywords"], key=lambda k: k["hits"])["chunk"], "the dog sat on the rug .")

    def test_grammar_renormalises_shown_probabilities(self):
        g = E["grammar"]
        kept = [row for row in g["rows"] if row["allowed"]]
        self.assertAlmostEqual(g["kept"], sum(row["p"] for row in kept), places=3)
        for row in kept:
            self.assertAlmostEqual(row["after"], row["p"] / g["kept"], places=3)

    def test_expected_tokens_from_shown_acceptances(self):
        e = E["expected"]
        a = e["accept"]
        self.assertAlmostEqual(e["prefix_probabilities"][1], round(a[0] * a[1], 3))
        self.assertAlmostEqual(e["prefix_probabilities"][2], round(e["prefix_probabilities"][1] * a[2], 3))
        self.assertAlmostEqual(e["per_check"], 1 + sum(e["prefix_probabilities"]), places=3)

    def test_chunks_cover_the_text(self):
        for row in E["chunking"]["rows"]:
            self.assertEqual(sum(len(p.split()) for p in row["cut"]), E["chunking"]["tokens"])


if __name__ == "__main__":
    unittest.main()
