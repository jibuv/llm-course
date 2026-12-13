"""figures_ep11.py: episode 11, extra figures (merged into figures["ep11"] by
make_figures.py). Tiny's guess the weights cannot update, a worked cosine for the
retrieval miss, keyword hits, chunk sizes, a tool call, a grammar mask on Tiny's real
logits and the expected tokens per check in speculative decoding."""
import math
from corpus import CORPUS, VOCAB, ids
from linalg import cosine, dot, norm, softmax
from model import forward
from weights import load
from figures_around import retrieval, speculative, sentence_vector, QUERY


def r(x, places=3):
    return round(x, places)


def tiny_guess(prompt="the dog sat on the"):
    logits = forward(load(), ids(prompt))[-1]
    probs = softmax(logits)
    rows = sorted(zip(VOCAB, probs), key=lambda kv: -kv[1])[:3]
    return {"prompt": prompt, "top": [{"token": t, "p": r(p)} for t, p in rows],
            "note": "today: the dog sat on the rug ."}


def cosine_worked():
    q = [r(x) for x in sentence_vector(QUERY)]
    out = []
    for chunk in ("the cat sat on the rug .", "the dog sat on the rug ."):
        v = [r(x) for x in sentence_vector(chunk)]
        d, nq, nv = dot(q, v), norm(q), norm(v)
        out.append({"chunk": chunk, "words": [w for w in chunk.split() if w not in ("the", ".")],
                    "vector": v, "dot": r(d, 4), "len_query": r(nq, 4), "len_chunk": r(nv, 4),
                    "cosine": r(d / (nq * nv))})
    return {"query": q, "rows": out}


def keyword_hits():
    words = QUERY.split()
    chunks = sorted(set(CORPUS), key=CORPUS.index)
    return [{"chunk": c, "hits": sum(1 for w in words if w in c.split())} for c in chunks]


def chunking(sizes=(3, 4, 7)):
    """The whole corpus as one long text, cut into pieces of n tokens without overlap.
    7 tokens = one sentence. Returns the best piece for the query at each size."""
    tokens = " ".join(sorted(set(CORPUS), key=CORPUS.index)).split()
    q = sentence_vector(QUERY)
    rows = []
    for n in sizes:
        pieces = [" ".join(tokens[i:i + n]) for i in range(0, len(tokens), n)]
        scored = []
        for p in pieces:
            content = [w for w in p.split() if w not in ("the", ".")]
            if not content:
                continue
            scored.append((cosine(q, sentence_vector(p)), p))
        scored.sort(key=lambda s: -s[0])
        rows.append({"size": n, "cut": pieces, "pieces": len(pieces), "best": scored[0][1], "cosine": r(scored[0][0]),
                     "second": scored[1][1]})
    return {"tokens": len(tokens), "rows": rows}


def tool_call():
    a, b = 17, 23
    return {"question": "what is %d × %d ?" % (a, b), "call": {"tool": "calculator", "input": "%d * %d" % (a, b)},
            "result": a * b}


def grammar(prompt="the cat sat on the", allowed=("mat", "rug"), temperature=2.0):
    logits = [float(x) for x in forward(load(), ids(prompt))[-1]]
    hot = softmax([x / temperature for x in logits])
    keep = [VOCAB.index(t) for t in allowed]
    shown = [r(x) for x in hot]
    kept = r(sum(shown[i] for i in keep))
    rows = [{"token": t, "logit": r(logits[i], 2), "p": shown[i],
             "allowed": t in allowed, "after": r(shown[i] / kept) if t in allowed else 0.0}
            for i, t in enumerate(VOCAB)]
    rows.sort(key=lambda row: -row["p"])
    return {"prompt": prompt, "temperature": temperature, "allowed": list(allowed),
            "kept": r(kept), "rows": rows,
            "rule": "sentence = the · animal · verb · on/to · the · place · ."}


def expected_tokens():
    spec = speculative()
    run, prefixes = 1.0, []
    for d in spec["draft"]:
        run = r(run * d["accept"])
        prefixes.append(run)
    return {"accept": [d["accept"] for d in spec["draft"]], "prefix_probabilities": prefixes,
            "per_check": r(1 + sum(prefixes)),
            "rule": "1 token from the check itself, plus each draft token's chance that it and all before it are accepted"}


def window():
    """Tiny's window: the longest training sentence minus its last token (never a context)."""
    longest = max(len(c.split()) for c in CORPUS)
    return {"tokens": longest - 1, "chunk_tokens": longest}


def extra():
    return {"window": window(), "guess": tiny_guess(), "cosine_worked": cosine_worked(), "keywords": keyword_hits(),
            "chunking": chunking(), "tool": tool_call(), "grammar": grammar(),
            "expected": expected_tokens()}


if __name__ == "__main__":
    import json
    print(json.dumps(extra(), indent=1))
