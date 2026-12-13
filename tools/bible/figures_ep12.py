"""figures_ep12.py: episode 12, Judging models (The Arena). Merged into
figures["ep12"] by make_figures.py. Tiny sits a fill-in-the-last-word test made of
its own training sentences and of new ones (contamination); the standard error
worked step by step; a hypothetical leaderboard with error bars; picking the best
of ten prompt formats (benchmark gaming); a confident answer to nonsense
(hallucination); and dated facts about two real benchmarks."""
import math
import random
from corpus import VOCAB, CORPUS, ids
from model import forward
from linalg import softmax
from weights import load

AS_OF = "2026-12"
NEW_SENTENCES = ["the cat ran to the mat .", "the cat ran to the rug .", "the dog sat on the cat .",
                 "the cat sat on the dog .", "the dog ran to the dog .", "the cat ran to the cat ."]
NONSENSE = "on on on the"
# Hypothetical models on one 200-question benchmark (an illustration, no real models).
BOARD = [("Model A", 0.74), ("Model B", 0.72), ("Model C", 0.71), ("Model D", 0.69),
         ("Model E", 0.68), ("Model F", 0.62)]


def top(w, prompt):
    p = softmax(forward(w, ids(prompt))[-1])
    best = max(range(len(VOCAB)), key=lambda k: p[k])
    return VOCAB[best], round(p[best], 3)


def fill_in(w, sentences):
    rows = []
    for sentence in sentences:
        words = sentence.split()
        prompt, answer = " ".join(words[:5]), words[5]
        said, prob = top(w, prompt)
        rows.append({"prompt": prompt, "answer": answer, "said": said, "prob": prob, "right": said == answer})
    return {"rows": rows, "right": sum(r["right"] for r in rows), "total": len(rows),
            "score": round(sum(r["right"] for r in rows) / len(rows), 3)}


def worked(p=0.7, n=200):
    pq = p * (1 - p)
    se = math.sqrt(pq / n)
    return {"p": p, "n": n, "one_minus_p": round(1 - p, 2), "pq": round(pq, 2), "pq_over_n": round(pq / n, 5),
            "se": round(se, 4), "se_points": round(100 * se, 1), "two_se_points": round(200 * se, 1)}


def gap(a=0.72, b=0.68, n=200):
    va, vb = a * (1 - a) / n, b * (1 - b) / n
    se = math.sqrt(va + vb)
    return {"a": a, "b": b, "n": n, "var_a": round(va, 6), "var_b": round(vb, 6), "sum": round(va + vb, 6),
            "se_points": round(100 * se, 1), "gap_points": round(100 * (a - b), 1),
            "in_se": round((a - b) / se, 2)}


def board(n=200):
    rows = [{"name": name, "score": s, "two_se_points": round(200 * math.sqrt(s * (1 - s) / n), 1)}
            for name, s in BOARD]
    top_score = BOARD[0][1]
    for row in rows:
        g = gap(top_score, row["score"], n)
        row["clearly_below_top"] = row["name"] != BOARD[0][0] and g["in_se"] >= 2
    return {"questions": n, "rows": rows, "illustration": True}


def gaming(p=0.7, n=200, tries=10, seed=12):
    """Run one model with ten prompt formats; each run's score scatters by chance. Report the best."""
    rng = random.Random(seed)
    scores = [sum(rng.random() < p for _ in range(n)) / n for _ in range(tries)]
    return {"true": p, "questions": n, "tries": tries, "scores": scores, "best": max(scores),
            "best_gain_points": round(100 * (max(scores) - p), 1)}


def top3(w, prompt):
    p = softmax(forward(w, ids(prompt))[-1])
    order = sorted(range(len(VOCAB)), key=lambda k: -p[k])[:3]
    return [{"token": VOCAB[k], "prob": round(p[k], 3)} for k in order]


def suspicious(old=0.9, fresh=0.55, n=500):
    """A model's score on an old public benchmark against a fresh one of the same difficulty."""
    g = gap(old, fresh, n)
    return {"old": old, "fresh": fresh, "questions": n, "gap_points": g["gap_points"],
            "se_points": g["se_points"], "in_se": g["in_se"]}


def extra():
    w = load()
    said, prob = top(w, NONSENSE)
    return {
        "worked": worked(),
        "gap": gap(),
        "board": board(),
        "contamination": {"seen": fill_in(w, CORPUS), "new": fill_in(w, NEW_SENTENCES)},
        "gaming": gaming(),
        "hallucination": {"prompt": NONSENSE, "said": said, "prob": prob, "top": top3(w, NONSENSE)},
        "suspicious": suspicious(),
        "real": {"as_of": AS_OF,
                 "aime": {"questions_per_paper": 15, "papers_per_year": 2, "answer": "a whole number from 0 to 999"},
                 "gpqa_diamond": {"questions": 198, "options": 4, "chance": 0.25}},
    }
