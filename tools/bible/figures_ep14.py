"""figures_ep14.py: episode 14 (The Repair Shop). Two sampler traps computed on Tiny:
a repetition penalty that starves a word the grammar needs ("the" after "the cat sat on"),
and the order of temperature and min-p deciding whether "sat" survives."""
from corpus import PROMPT, VOCAB, ids
from linalg import softmax
from model import forward
from weights import load

PENALTY_PROMPT = "the cat sat on"
PENALTIES = (1.0, 1.3, 2.0, 3.0)
HOT = 5.0
MIN_P = 0.1


def _logits(prompt):
    return forward(load(), ids(prompt))[-1]


def _top(probs, n=3):
    order = sorted(range(len(VOCAB)), key=lambda i: -probs[i])[:n]
    return [{"token": VOCAB[i], "prob": round(probs[i], 3)} for i in order]


def penalty_on_the():
    """llama.cpp-style penalty on "the", already in the text: a positive logit is divided by it."""
    logits = _logits(PENALTY_PROMPT)
    i = VOCAB.index("the")
    rows = []
    for penalty in PENALTIES:
        changed = list(logits)
        changed[i] = changed[i] / penalty if changed[i] > 0 else changed[i] * penalty
        probs = softmax(changed)
        rows.append({"penalty": penalty, "logit": round(changed[i], 2), "prob_the": round(probs[i], 3),
                     "top": _top(probs)})
    return {"prompt": PENALTY_PROMPT, "token": "the", "rows": rows}


def _min_p(probs, ratio):
    cut = ratio * max(probs)
    kept = [p if p >= cut else 0.0 for p in probs]
    total = sum(kept)
    return [p / total for p in kept], cut


def sampler_order():
    """Temperature then min-p, against min-p then temperature, on the main prompt."""
    logits = _logits(PROMPT)
    hot = softmax([x / HOT for x in logits])
    after_hot, cut_hot = _min_p(hot, MIN_P)
    cool = softmax(logits)
    kept, cut_cool = _min_p(cool, MIN_P)
    survivors = [i for i, p in enumerate(kept) if p > 0]
    hot_survivors = softmax([logits[i] / HOT for i in survivors])
    second = [0.0] * len(VOCAB)
    for i, p in zip(survivors, hot_survivors):
        second[i] = p
    sat = VOCAB.index("sat")
    return {"prompt": PROMPT, "temperature": HOT, "min_p": MIN_P,
            "temperature_first": {"cut": round(cut_hot, 3), "kept": [VOCAB[i] for i, p in enumerate(after_hot) if p > 0],
                                  "top": _top(after_hot, 4), "sat": round(after_hot[sat], 3)},
            "min_p_first": {"cut": round(cut_cool, 3), "kept": [VOCAB[i] for i in survivors],
                            "top": _top(second, 3), "sat": round(second[sat], 3)}}


def extra():
    return {"penalty": penalty_on_the(), "order": sampler_order()}


if __name__ == "__main__":
    import json
    print(json.dumps(extra(), indent=1))
