"""Tests for tools/checks/term_order.py."""
import os
import sys
import tempfile
import unittest

sys.path.insert(0, os.path.join(os.path.dirname(__file__), "..", "..", "..", "..", "tools", "checks"))
from term_order import check, patterns  # noqa: E402


def run(name, text):
    folder = tempfile.mkdtemp()
    path = os.path.join(folder, name)
    with open(path, "w") as handle:
        handle.write(text)
    return check(path, patterns())


class TermOrderTest(unittest.TestCase):
    def test_flags_a_later_term(self):
        self.assertEqual(len(run("02-text.md", "The KV cache grows.\n")), 1)

    def test_allows_terms_from_the_same_or_earlier_episodes(self):
        self.assertEqual(run("04-x.md", "Attention uses a dot product of each token.\n"), [])

    def test_skips_the_hands_on_section(self):
        text = "# Scenes\nfine\n## Hands on to later episodes\nLoRA comes later.\n"
        self.assertEqual(run("02-x.md", text), [])

    def test_case_sensitive_for_acronyms(self):
        self.assertEqual(run("02-x.md", "a rag doll\n"), [])
        self.assertEqual(len(run("02-x.md", "RAG pipeline\n")), 1)


if __name__ == "__main__":
    unittest.main()
