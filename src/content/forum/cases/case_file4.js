/**
 * case_file4.js — Case file 4, "Papers and claims": short quotes from real
 * paper abstracts, read with episodes 7, 11, 12 and 13.
 */

import { forumCaseFile, forumReadOn } from "../forum_case.js";

const case4Lora = { label: "LoRA, arXiv 2106.09685", url: "https://arxiv.org/abs/2106.09685" };
const case4Qlora = { label: "QLoRA, arXiv 2305.14314", url: "https://arxiv.org/abs/2305.14314" };
const case4Spec = { label: "Speculative decoding, arXiv 2211.17192", url: "https://arxiv.org/abs/2211.17192" };
const case4Gsm = { label: "GSM1k, arXiv 2405.00332", url: "https://arxiv.org/abs/2405.00332" };
const case4Judge = { label: "LLM-as-a-judge, arXiv 2306.05685", url: "https://arxiv.org/abs/2306.05685" };
const case4Middle = { label: "Lost in the Middle, arXiv 2307.03172", url: "https://arxiv.org/abs/2307.03172" };

const caseFile4Params = 65;
const caseFile4Bits = 4;
const caseFile4Gb = (caseFile4Params * caseFile4Bits) / 8;

const caseFile4Cases = [
  {
    id: "case4-q01", concept: "What LoRA saves", fromEpisode: 7, source: case4Lora, asOf: forumReadOn, format: "choice",
    quote: ["LoRA can reduce the number of trainable parameters by 10,000 times and the GPU memory requirement by 3 times."],
    ask: "If 10,000 times fewer numbers are trained, why does memory fall only 3 times?",
    answer: "frozen",
    options: [
      ["frozen", "The frozen base weights still have to be loaded in full", "Right: LoRA trains a small B × A, but the whole model sits in memory beside it."],
      ["wrong", "The abstract must be wrong", "No: both numbers measure different things, and both can be true."],
      ["rank", "A higher rank was used for the memory test", "No: nothing in the claim says so; the reason is the frozen weights."],
      ["kv", "The KV cache grows 10,000 times", "No: the KV cache does not depend on how many weights are trained."],
    ],
    explain: "Episode 7: LoRA learns W′ = W + BA with W frozen. The training extras (gradients, optimiser state) shrink enormously; the base model's own memory does not.",
  },
  {
    id: "case4-q02", concept: "65B on one card", fromEpisode: 7, source: case4Qlora, asOf: forumReadOn, format: "numeric",
    quote: ["reduces memory usage enough to finetune a 65B parameter model on a single 48GB GPU"],
    ask: `QLoRA stores the base model in ${caseFile4Bits} bits. How many GB do the ${caseFile4Params}B base weights alone take?`,
    answer: caseFile4Gb, tolerance: 0.05, unit: "GB",
    explain: `${caseFile4Params} billion × ${caseFile4Bits} bits ÷ 8 = ${caseFile4Gb} GB, leaving room on a 48 GB card for the LoRA and training. In 16-bit the weights alone would be ${caseFile4Params * 2} GB. Episodes 7 and 8.`,
  },
  {
    id: "case4-q03", concept: "Identical outputs", fromEpisode: 11, source: case4Spec, asOf: forumReadOn, format: "choice",
    quote: ["a 2X-3X acceleration compared to the standard T5X implementation, with identical outputs."],
    ask: "A small model drafts the tokens. How can the outputs still match the big model's?",
    answer: "check",
    options: [
      ["check", "The big model checks every draft token, accepts it with probability min(1, p ÷ q), and resamples on a rejection", "Right: the accepted text follows the big model's own probabilities exactly."],
      ["same", "The small model is a copy of the big one", "No: it is smaller and different; that is why it is fast."],
      ["greedy", "Both models are run greedily", "No: the method works with sampling too."],
      ["luck", "The drafts are usually right, so the difference is too small to see", "No: “identical” is guaranteed, not approximate."],
    ],
    explain: "Episode 11: the big model scores all the drafts in one pass. Each draft token is kept with probability min(1, p ÷ q); the first rejection is replaced by a sample from the big model.",
  },
  {
    id: "case4-q04", concept: "Contamination", fromEpisode: 12, source: case4Gsm, asOf: forumReadOn, format: "choice",
    quote: ["we observe accuracy drops of up to 8%, with several families of models showing evidence of systematic overfitting"],
    ask: "The new test copies the old one's style and difficulty. What does a drop on the new questions suggest?",
    answer: "memorised",
    options: [
      ["memorised", "Some models had seen the old test, or text very like it, in training", "Right: they score better on questions they may have memorised."],
      ["harder", "The new questions are simply harder", "No: the authors matched difficulty on purpose."],
      ["noise", "It is noise; scores always wobble", "Partly a risk, but a systematic drop across whole families is not noise."],
      ["quant", "The models were quantised for the new test", "No: nothing about the files changed."],
    ],
    explain: "Episode 12: contamination. A benchmark that leaked into training data measures memory, not skill; a fresh, matched test exposes the gap.",
  },
  {
    id: "case4-q05", concept: "Judging the judge", fromEpisode: 12, source: case4Judge, asOf: forumReadOn, format: "choice",
    quote: ["We examine the usage and limitations of LLM-as-a-judge, including position, verbosity, and self-enhancement biases"],
    ask: "You ask a model whether answer A or answer B is better. Which check guards against position bias?",
    answer: "swap",
    options: [
      ["swap", "Ask again with the two answers swapped, and count only verdicts that agree", "Right: a judge that prefers whatever comes first changes its verdict when you swap."],
      ["longer", "Make both answers longer", "No: that invites verbosity bias instead."],
      ["same", "Use the same model as judge and contestant", "No: that is self-enhancement bias."],
      ["temp", "Raise the judge's temperature", "No: that adds noise, not fairness."],
    ],
    explain: "Episode 12: the swap test. Position bias favours one slot, verbosity bias favours longer answers, self-enhancement favours the judge's own style.",
  },
  {
    id: "case4-q06", concept: "Lost in the middle", fromEpisode: 11, source: case4Middle, asOf: forumReadOn, format: "choice",
    quote: ["performance is often highest when relevant information occurs at the beginning or end of the input context, and significantly degrades when models must access relevant information in the middle"],
    ask: "Your RAG system puts ten chunks into the prompt. Where should the best-scoring chunk go?",
    answer: "edge",
    options: [
      ["edge", "At the start or the end, not in the middle", "Right: that is where the paper found information is used best."],
      ["middle", "In the middle, surrounded by the others", "No: the middle is where it is most often missed."],
      ["random", "Anywhere; order does not matter to attention", "No: the paper shows it does matter in practice."],
      ["twice", "Leave it out; the model already knows it", "No: retrieval exists because the model may not know it."],
    ],
    explain: "Episodes 6 and 11: a longer prompt is not a better one. Retrieve fewer, better chunks and put the best where the model reads best.",
  },
];

/** Case file 4. */
export const caseFile4 = forumCaseFile({
  id: "case4", number: 4, title: "Papers and claims",
  blurb: "Six questions on short quotes from real papers: what the claim means, and what it does not.",
  cases: caseFile4Cases,
  sheet: {
    lines: [
      { parts: [{ text: "trained numbers ≠ memory", tone: "plum" }], note: "LoRA trains little; the frozen model is still loaded." },
      { parts: [{ text: "GB = billions × bits ÷ 8", tone: "amber" }], note: "65B at 4 bits = 32.5 GB." },
      { parts: [{ text: "accept with min(1, p ÷ q)", tone: "teal" }], note: "Why speculative decoding changes nothing but speed." },
      { parts: [{ text: "fresh, matched test", tone: "ember" }], note: "The way to expose contamination." },
      { parts: [{ text: "swap A and B", tone: "ember" }], note: "The check on a model judge." },
      { parts: [{ text: "best chunk first or last", tone: "lime" }], note: "Long prompts lose the middle." },
    ],
    terms: [
      { term: "Abstract", definition: "A paper's summary: the claim and its headline numbers." },
      { term: "LoRA", definition: "Training a small B × A beside frozen weights." },
      { term: "QLoRA", definition: "LoRA on a base model stored in 4 bits." },
      { term: "Speculative decoding", definition: "A draft model guesses; the big model checks them all at once." },
      { term: "Contamination", definition: "Test questions, or close copies, in the training data." },
      { term: "LLM-as-judge", definition: "Using a model to grade answers; check it for bias." },
    ],
  },
});
