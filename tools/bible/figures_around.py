"""figures_around.py: episode 11. Nearest-neighbour search over Tiny's
sentences, and speculative decoding with the n-gram table as the draft."""
from corpus import CORPUS, EMBEDDINGS, VOCAB, ids
from linalg import cosine, softmax
from model import forward
from figures_text import ngram_table
from weights import load

QUERY = "dog rug"


def sentence_vector(text):
    words = [w for w in text.split() if w not in ("the", ".")]
    vecs = [EMBEDDINGS[w] for w in words]
    return [sum(v[i] for v in vecs) / len(vecs) for i in range(4)]


def retrieval():
    chunks = sorted(set(CORPUS), key=CORPUS.index)
    q = sentence_vector(QUERY)
    scored = [{"chunk": c, "vector": [round(x, 3) for x in sentence_vector(c)],
               "cosine": round(cosine(q, sentence_vector(c)), 3)} for c in chunks]
    scored.sort(key=lambda r: -r["cosine"])
    return {"query": QUERY, "query_vector": [round(x, 3) for x in q], "ranked": scored,
            "rule": "content words only: 'the' and '.' are left out, the rest averaged"}


def speculative(prompt="the cat sat", draft_len=3):
    """Draft: the trigram table proposes its most likely word, three times.
    Check: Tiny scores all three in one pass. Accept each with probability min(1, p / q)."""
    table = ngram_table(3)
    words = prompt.split()
    draft = []
    for _ in range(draft_len):
        counts = table[" ".join(words[-2:])]
        word, c = max(sorted(counts.items()), key=lambda kv: kv[1])
        draft.append({"token": word, "q": round(c / sum(counts.values()), 3)})
        words.append(word)
    logits = forward(load(), ids(" ".join(words)))
    start = len(prompt.split()) - 1
    expected_all, rows = 1.0, []
    for k, d in enumerate(draft):
        p = softmax(logits[start + k])[VOCAB.index(d["token"])]
        accept = min(1.0, p / d["q"])
        expected_all *= round(accept, 3)  # the product of the figures shown
        rows.append({**d, "p": round(p, 3), "accept": round(accept, 3)})
    return {"prompt": prompt, "draft": rows, "all_accepted": round(expected_all, 3)}
