/**
 * case_file1.js — Case file 1, "Reading a model card": what the numbers on a
 * real card mean. Quotes are verbatim from the pages linked; read on the date
 * in forum_case.js.
 */

import { forumCaseFile, forumReadOn } from "../forum_case.js";

const case1Qwen30 = { label: "Qwen3-30B-A3B model card", url: "https://huggingface.co/Qwen/Qwen3-30B-A3B" };
const case1Smol = { label: "SmolLM2-1.7B-Instruct card", url: "https://huggingface.co/HuggingFaceTB/SmolLM2-1.7B-Instruct" };

const caseFile1Cases = [
  {
    id: "case1-q01", concept: "Total and active parameters", fromEpisode: 10, source: case1Qwen30, asOf: forumReadOn, format: "choice",
    quote: ["Number of Parameters: 30.5B in total and 3.3B activated"],
    ask: "You want to run this model at home. Which number decides how much memory it needs?",
    answer: "total",
    options: [
      ["total", "30.5B, the total", "Right: every expert has to be loaded, even though only some run for each token."],
      ["active", "3.3B, the activated ones", "No: 3.3B is what each token reads, so it sets the speed, not the memory."],
      ["product", "30.5 × 3.3, about 100B", "No: the two numbers are never multiplied."],
      ["neither", "Neither; memory depends only on the context length", "No: the weights are the biggest part of the memory."],
    ],
    explain: "Episode 10: a mixture of experts needs the memory of its total parameters (all 30.5B) and runs at the speed of its active ones (3.3B). That is what “A3B” in the name means.",
  },
  {
    id: "case1-q02", concept: "Experts per token", fromEpisode: 10, source: case1Qwen30, asOf: forumReadOn, format: "numeric",
    quote: ["Number of Experts: 128", "Number of Activated Experts: 8"],
    ask: "What percentage of the experts does each token use? Give two decimals.",
    answer: 6.25, tolerance: 0.006, unit: "%",
    explain: "8 ÷ 128 = 0.0625, so 6.25%. Episode 10: the router picks 8 experts for each token; the other 120 sit in memory unused for that token.",
  },
  {
    id: "case1-q03", concept: "Stretching the context", fromEpisode: 6, source: case1Qwen30, asOf: forumReadOn, format: "numeric",
    quote: ["Context Length: 32,768 natively and 131,072 tokens with YaRN."],
    ask: "YaRN stretches the position signal (RoPE, Episode 4) so the model accepts longer text. By what factor is the context stretched?",
    answer: 4, tolerance: 0, unit: "×",
    explain: "131,072 ÷ 32,768 = 4. The same card warns that stretching can cost quality on short texts, so turn it on only when you need long inputs. Episode 6: the window is fixed in training.",
  },
  {
    id: "case1-q04", concept: "Training tokens per parameter", fromEpisode: 7, source: case1Smol, asOf: forumReadOn, format: "numeric",
    quote: ["135M, 360M, and 1.7B parameters", "It was trained on 11 trillion tokens"],
    ask: "About how many training tokens is that for each parameter of the 1.7B model? (Within 100 counts.)",
    answer: 6471, tolerance: 100, unit: "tokens",
    explain: "11,000,000,000,000 ÷ 1,700,000,000 ≈ 6,471 tokens for every parameter. Episode 7: small models are often pre-trained on far more text than their size suggests, so they are strong for their size when you run them.",
  },
  {
    id: "case1-q05", concept: "Reading the limitations", fromEpisode: 12, source: case1Smol, asOf: forumReadOn, format: "choice",
    quote: ["the generated content may not always be factually accurate, logically consistent, or free from biases present in the training data."],
    ask: "Which use fits this warning best?",
    answer: "draft",
    options: [
      ["draft", "Drafting text that you then check against a source", "Right: the card itself says to verify important information."],
      ["facts", "Quoting its facts in a report without checking", "No: that is exactly what the warning is about. Episode 12: hallucination."],
      ["temp", "Using temperature 0 so the facts become true", "No: greedy decoding picks the likeliest token, not the true one."],
      ["bigger", "Nothing to worry about, since every model card says this", "No: the warning is real for every model, small ones especially."],
    ],
    explain: "Episode 12: a language model predicts likely text, not checked facts, so it can state false things fluently. Use it as an assistant and verify what matters.",
  },
];

/** Case file 1. */
export const caseFile1 = forumCaseFile({
  id: "case1", number: 1, title: "Reading a model card",
  blurb: "Five questions on what the numbers on real model cards mean.",
  cases: caseFile1Cases,
  sheet: {
    lines: [
      { parts: [{ text: "total parameters → memory", tone: "amber" }], note: "Every expert is loaded. Active parameters → speed." },
      { parts: [{ text: "experts used ÷ experts = share per token", tone: "teal" }], note: "8 of 128 is 6.25%." },
      { parts: [{ text: "native context × factor = stretched context", tone: "teal" }], note: "Stretch only when you need it." },
      { parts: [{ text: "tokens ÷ parameters", tone: "plum" }], note: "How much text each parameter saw in pre-training." },
      { parts: [{ text: "read the limitations section", tone: "ember" }], note: "It tells you what not to trust." },
      { parts: [{ text: "check the date", tone: "lime" }], note: "Cards change; note when you read one." },
    ],
    terms: [
      { term: "Model card", definition: "The page that describes a model: size, training, settings and limits." },
      { term: "Active parameters", definition: "The parameters each token actually uses in a mixture of experts." },
      { term: "Context length", definition: "The most tokens the model can take in at once." },
      { term: "YaRN", definition: "A way to stretch RoPE so a model accepts longer inputs than it was trained on." },
      { term: "Pre-training tokens", definition: "How much text the model was trained on from scratch." },
      { term: "Limitations", definition: "The card's own list of what the model gets wrong." },
    ],
  },
});
