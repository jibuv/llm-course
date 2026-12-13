"""bible_table.py: write the canonical-figures table into design/00-course-bible.md between
<!-- figures:start --> and <!-- figures:end -->, from bible-figures.json. Never type it by hand.
Run: python3 tools/bible/bible_table.py (make_figures.py runs it too)."""
import json
import os
import re

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
BIBLE = os.path.join(ROOT, "design", "00-course-bible.md")


def pct(p):
    return "%.1f%%" % (p * 100)


def rows(F):
    e1, e2, e3, e4, e5 = F["ep01"], F["ep02"], F["ep03"], F["ep04"], F["ep05"]
    on, to = e1["ngrams"]["3:on the"], e1["ngrams"]["3:to the"]
    fw, ws, st = e4["forward"], e4["worked_score"], e3["step"]
    h1, h2 = fw["heads"][0]["weights_last"], fw["heads"][1]["weights_last"]
    lora = {h["step"]: h["probes"] for h in F["ep07"]["lora"]["history"]}
    d, kv, q8 = F["ep07"]["distillation"], F["ep06"]["kv"], F["ep08"]
    yield 1, "Counts after \"on the\"", "mat %d, rug %d → %.3f, %.3f" % (on["counts"]["mat"], on["counts"]["rug"], on["probs"]["mat"], on["probs"]["rug"]), "ep01.ngrams"
    yield 1, "Counts after \"to the\"", "cat, dog, mat, rug %d each → %.2f" % (to["counts"]["cat"], to["probs"]["cat"]), "ep01.ngrams"
    yield 1, "Tiny's reply", "%s (%s) then %s (%s)" % (e1["generation"]["greedy"][0]["token"], pct(e1["generation"]["greedy"][0]["prob"]), e1["generation"]["greedy"][1]["token"], pct(e1["generation"]["greedy"][1]["prob"])), "ep01.generation"
    yield 1, "Unseen \"dog\"", "counts 0; Tiny about %s" % e1["unseen"]["prob_text"], "ep01.unseen"
    yield 2, "BPE", "%d letters + %d merges = %d tokens; prompt = %s" % (len(e2["bpe"]["letters"]), len(e2["bpe"]["merges"]), e2["bpe"]["vocab_size"], " ".join(e2["bpe"]["prompt_tokens"])), "ep02.bpe"
    yield 2, "Cosines", "cat·dog %.3f; mat·rug %.3f; cat·mat %.3f; dog·\".\" %.3f" % (e2["embeddings"]["cosine_matrix"]["cat"]["dog"], e2["embeddings"]["cosine_matrix"]["mat"]["rug"], e2["embeddings"]["cosine_matrix"]["cat"]["mat"], e2["embeddings"]["cosine_matrix"]["dog"]["."]), "ep02.embeddings"
    yield 3, "Cross-entropy on the prompt", "−ln %.3f = %.3f" % (st["prob_target"], st["loss"]), "ep03.step"
    yield 3, "Gradient on the logits (p − y)", "mat %.3f, rug %.3f" % (st["grad_logits"]["mat"], st["grad_logits"]["rug"]), "ep03.step"
    yield 3, "One step on the logits", "mat %.2f → %.2f, rug %.2f → %.2f; p(mat) %.3f" % (st["logit_step"]["mat_before"], st["logit_step"]["mat_after"], st["logit_step"]["rug_before"], st["logit_step"]["rug_after"], st["logit_step"]["prob_after"]), "ep03.step.logit_step"
    yield 3, "One real step on g", "logits move mat %+.4f, rug %+.4f" % (st["logit_moves"]["mat"], st["logit_moves"]["rug"]), "ep03.step"
    yield 4, "Worked score, head 2", "q %s · k %s = %.3f, ÷ √2 = %.3f" % (ws["q"], ws["k"], ws["dot"], ws["score"]), "ep04.worked_score"
    yield 4, "Head 1 / head 2 weights", "%s / %s" % (h1, h2), "ep04.forward.heads"
    yield 4, "Head 2 off", ", ".join("%s %s" % (k, pct(v)) for k, v in e4["head_off"]["without_head_2"].items()), "ep04.head_off"
    yield 5, "Logits", ", ".join("%s %.2f" % (r["token"], r["logit"]) for r in e5["ranked"][:4]), "ep05.ranked"
    yield 5, "Temperature 0.5 / 1 / 2 / 5: p(mat)", " / ".join("%.3f" % e5["temperature"][t][0]["prob"] for t in ("0.5", "1.0", "2.0", "5.0")), "ep05.temperature"
    yield 5, "Second prompt", ", ".join("%s %.3f" % (r["token"], r["prob"]) for r in e5["ranked_second"][:4]), "ep05.ranked_second"
    yield 5, "Perplexity", "Tiny %.2f; word pairs %.3f" % (e5["perplexity"]["perplexity"], e5["perplexity"]["bigram"]), "ep05.perplexity"
    yield 6, "KV cache, typical 8B", "%d KiB per token; 8,192 tokens = %.1f GiB" % (kv["typical_kib_per_token"], kv["by_context"][1]["gib"]), "ep06.kv"
    yield 7, "LoRA step 20 / 100 on the prompt", "%s / %s" % (lora[20]["the cat sat on the"], lora[100]["the cat sat on the"]), "ep07.lora"
    yield 7, "KL(teacher ‖ student)", "%.3f; soft loss %.3f = entropy %.3f + KL" % (d["kl_teacher_student"], d["soft_label_loss"], d["teacher_entropy"]), "ep07.distillation"
    yield 8, "Tiny by bits", "; ".join("%s: loss %.3f" % (r["bits"], r["loss"]) for r in q8["by_bits"]), "ep08.by_bits"
    yield 8, "4-bit block", "scale %.4f; ints %s" % (q8["block"]["scale"], q8["block"]["ints"]), "ep08.block"
    yield 8, "imatrix, W1 at 3 bits", "loss %.3f plain, %.3f imatrix" % (q8["imatrix"]["loss_plain"], q8["imatrix"]["loss_imatrix"]), "ep08.imatrix"
    yield 11, "Retrieval for \"dog rug\"", F["ep11"]["retrieval"]["ranked"][0]["chunk"], "ep11.retrieval"
    yield 11, "Speculative decoding, all accepted", "%.3f" % F["ep11"]["speculative"]["all_accepted"], "ep11.speculative"
    yield 12, "72% vs 68% on 200 questions", "%.2f standard errors" % F["ep12"]["noise"]["compare"]["gap_in_standard_errors"], "ep12.noise"


def main():
    with open(os.path.join(ROOT, "design", "bible-figures.json")) as handle:
        F = json.load(handle)
    lines = ["| Ep | Figure | Value | JSON path |", "|---|---|---|---|"]
    lines += ["| %d | %s | %s | `%s` |" % row for row in rows(F)]
    with open(BIBLE, encoding="utf-8") as handle:
        text = handle.read()
    text = re.sub(r"(<!-- figures:start -->).*?(<!-- figures:end -->)",
                  lambda m: m.group(1) + "\n" + "\n".join(lines) + "\n" + m.group(2), text, flags=re.S)
    with open(BIBLE, "w", encoding="utf-8") as handle:
        handle.write(text)


if __name__ == "__main__":
    main()
