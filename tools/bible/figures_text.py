"""figures_text.py: episode 1 (n-gram counts) and episode 2 (BPE, embeddings,
dot products, cosine similarity)."""
from collections import Counter, defaultdict
from corpus import CORPUS, EMBEDDINGS, PROMPT, VOCAB, DIMENSIONS, ids
import real_world as rw
from linalg import dot, norm, cosine


def ngram_table(order):
    """Counts of the next word after each (order - 1)-word context."""
    table = defaultdict(Counter)
    for sentence in CORPUS:
        words = sentence.split()
        for i in range(order - 1, len(words)):
            table[" ".join(words[i - order + 1:i])][words[i]] += 1
    return table


def ngram_figures():
    out = {}
    for order, context in [(2, "the"), (3, "on the"), (3, "to the"), (4, "sat on the")]:
        counts = ngram_table(order)[context]
        total = sum(counts.values())
        out["%d:%s" % (order, context)] = {
            "context": context, "total": total,
            "counts": dict(sorted(counts.items(), key=lambda kv: (-kv[1], kv[0]))),
            "probs": {w: round(c / total, 3) for w, c in counts.items()},
        }
    out["unseen"] = {"context": "on the", "word": "dog", "count": ngram_table(3)["on the"]["dog"]}
    out["sentences"] = len(CORPUS)
    out["tokens"] = sum(len(s.split()) for s in CORPUS)
    return out


def bpe(merges_wanted=10):
    """Byte-pair encoding on the corpus, letters first. Spaces start a word ('_')."""
    words = Counter()
    for sentence in CORPUS:
        for word in sentence.split():
            words[tuple("_" + word)] += 1
    vocab = sorted({ch for w in words for ch in w})
    steps = []
    for _ in range(merges_wanted):
        pairs = Counter()
        for word, count in words.items():
            for a, b in zip(word, word[1:]):
                pairs[(a, b)] += count
        if not pairs:
            break
        best = max(sorted(pairs), key=lambda pr: pairs[pr])
        steps.append({"pair": list(best), "new": best[0] + best[1], "count": pairs[best]})
        merged = Counter()
        for word, count in words.items():
            out, i = [], 0
            while i < len(word):
                if i + 1 < len(word) and (word[i], word[i + 1]) == best:
                    out.append(word[i] + word[i + 1])
                    i += 2
                else:
                    out.append(word[i])
                    i += 1
            merged[tuple(out)] += count
        words = merged
    prompt_pieces = []
    for word in PROMPT.split():
        prompt_pieces.extend(next(w for w in words if "".join(w) == "_" + word))
    return {"letters": vocab, "merges": steps, "vocab_size": len(vocab) + len(steps),
            "prompt_tokens": prompt_pieces}


def embedding_figures():
    pairs = [("cat", "dog"), ("mat", "rug"), ("cat", "mat"), ("sat", "ran"), ("the", "cat")]
    sims = [{"a": a, "b": b, "dot": round(dot(EMBEDDINGS[a], EMBEDDINGS[b]), 3),
             "norm_a": round(norm(EMBEDDINGS[a]), 3), "norm_b": round(norm(EMBEDDINGS[b]), 3),
             "cosine": round(cosine(EMBEDDINGS[a], EMBEDDINGS[b]), 3)} for a, b in pairs]
    nearest = {}
    for w in VOCAB:
        others = sorted((x for x in VOCAB if x != w),
                        key=lambda x: -cosine(EMBEDDINGS[w], EMBEDDINGS[x]))
        nearest[w] = others[0]
    matrix = {a: {b: round(cosine(EMBEDDINGS[a], EMBEDDINGS[b]), 3) for b in VOCAB} for a in VOCAB}
    lengths = {w: round(norm(EMBEDDINGS[w]), 3) for w in VOCAB}
    return {"dimensions": DIMENSIONS, "vectors": EMBEDDINGS, "similarities": sims,
            "nearest": nearest, "cosine_matrix": matrix, "lengths": lengths,
            "axis_nearest": axis_nearest(),
            "doubled_cat_dot_dog": round(dot([2 * x for x in EMBEDDINGS["cat"]], EMBEDDINGS["dog"]), 3)}


def token_figures():
    vocab, hidden = rw.TYPICAL_VOCAB, rw.TYPICAL_HIDDEN
    return {"ids": {w: i for i, w in enumerate(VOCAB)}, "prompt_ids": ids(PROMPT),
            "prompt_words": len(PROMPT.split()), "prompt_characters": len(PROMPT),
            "tiny_table": [len(VOCAB), 4, len(VOCAB) * 4],
            "typical_table": [vocab, hidden, vocab * hidden],
            "chars_per_token": rw.CHARS_PER_TOKEN, "words_per_token": rw.WORDS_PER_TOKEN,
            "vocab_range": list(rw.VOCAB_RANGE),
            "as_of": rw.AS_OF}


def axis_nearest():
    """The words nearest to a vector that is purely one dimension (e.g. [1, 0, 0, 0])."""
    out = {}
    for d, name in enumerate(DIMENSIONS):
        axis = [1.0 if i == d else 0.0 for i in range(4)]
        scores = {w: round(cosine(axis, EMBEDDINGS[w]), 3) for w in VOCAB}
        best = max(scores.values())
        out[name] = {"vector": axis, "best": best, "words": [w for w in VOCAB if scores[w] == best]}
    return out
