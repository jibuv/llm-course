/**
 * glossary_course.js — the terms the episodes teach, taken from each
 * episode's sheet and tagged with its number. Combined headings such as
 * "Loss / cross-entropy" are split into a term and its aliases, so a search
 * finds either name, and the few spine terms no sheet defines are added here.
 */

import { ep01GlossaryTerms } from "../ep01/sheet.js";
import { ep02GlossaryTerms } from "../ep02/sheet.js";
import { ep03GlossaryTerms } from "../ep03/sheet.js";
import { ep04GlossaryTerms } from "../ep04/sheet.js";
import { ep05GlossaryTerms } from "../ep05/sheet.js";
import { ep06GlossaryTerms } from "../ep06/sheet.js";
import { ep07GlossaryTerms } from "../ep07/sheet.js";
import { ep08GlossaryTerms } from "../ep08/sheet.js";
import { ep09GlossaryTerms } from "../ep09/sheet.js";
import { ep10GlossaryTerms } from "../ep10/sheet.js";
import { ep11GlossaryTerms } from "../ep11/sheet.js";
import { ep12GlossaryTerms } from "../ep12/sheet.js";
import { ep13GlossaryTerms } from "../ep13/sheet.js";
import { ep14GlossaryTerms } from "../ep14/sheet.js";

const glossaryCourseSheets = [
  ep01GlossaryTerms, ep02GlossaryTerms, ep03GlossaryTerms, ep04GlossaryTerms, ep05GlossaryTerms,
  ep06GlossaryTerms, ep07GlossaryTerms, ep08GlossaryTerms, ep09GlossaryTerms, ep10GlossaryTerms,
  ep11GlossaryTerms, ep12GlossaryTerms, ep13GlossaryTerms, ep14GlossaryTerms,
];

/** Sheet heading → the term to file it under, the other names it goes by, and (rarely) an earlier episode that introduces it. */
const glossaryCourseRenames = {
  "BPE (byte-pair encoding)": { term: "BPE", aliases: ["byte-pair encoding"] },
  "Loss / cross-entropy": { term: "Loss", aliases: ["cross-entropy"] },
  "Attention / self-attention": { term: "Attention", aliases: ["self-attention"] },
  "Query, key, value": { aliases: ["query", "key", "value"] },
  "RMSNorm / layer norm": { term: "RMSNorm", aliases: ["layer norm"] },
  "GQA (grouped-query attention)": { term: "GQA", aliases: ["grouped-query attention"] },
  "Q4, Q6, Q8": { aliases: ["Q4", "Q5", "Q6", "Q8", "Q8_0"] },
  "Quantisation": { aliases: ["quantization", "quantised", "quant"] },
  "Abliteration": { aliases: ["abliterated"] },
  "n-gram": { aliases: ["n-gram tables", "bigram", "trigram"] },
  "Parameter": { aliases: ["7B", "70B"] },
  "Tokeniser": { aliases: ["tokenizer"] },
  "Context window": { aliases: ["context length"] },
  "Time to first token": { aliases: ["TTFT"] },
  "Tokens per second": { aliases: ["tok/s", "t/s"] },
  "Tool calling": { aliases: ["function calling"] },
  "Structured output": { aliases: ["JSON mode"] },
  "Benchmark gaming": { aliases: ["benchmaxxing"] },
  "Active parameters": { aliases: ["A3B"] },
  "Offloading": { aliases: ["GPU layers", "-ngl"] },
  "fp16": { aliases: ["F16", "half precision"] },
  "Chat template": { aliases: ["Jinja template"] },
  "Instruct model": { aliases: ["chat model"] },
  "Distillation": { aliases: ["distilled model"] },
  "Catastrophic forgetting": { episode: 7 },
};

/** Spine terms that no sheet defines, filed under the episode that introduces them. */
const glossaryCourseAdded = [
  { term: "Probability", episode: 1, definition: "A number from 0 to 1 saying how likely something is; a model's probabilities for the next token add up to 1." },
  { term: "Vocabulary", episode: 1, definition: "The set of every token a model knows. Tiny's has 10; real models have tens of thousands." },
  { term: "Corpus", episode: 1, definition: "The collection of text a model is trained on. Tiny's corpus is a handful of short sentences." },
  { term: "Matrix", episode: 3, definition: "A grid of numbers in rows and columns. A layer's weights are stored as matrices." },
  { term: "Layer", episode: 3, definition: "One stage of a network: it takes a vector in, multiplies by its weights, and passes a new vector on." },
  { term: "Bias", episode: 3, definition: "A number a neuron adds after its weighted sum, so its output need not be 0 when all inputs are 0." },
  { term: "Chain rule", episode: 3, definition: "How to find the slope of steps done one after another: multiply the slopes of each step. Backpropagation is the chain rule applied layer by layer." },
  { term: "MLP", episode: 3, definition: "Multi-layer perceptron: layers of neurons with an activation function between them. Each transformer block has one after attention." },
  { term: "Positional encoding", episode: 4, definition: "Information about where each token sits in the text, added so attention can tell word order. RoPE is one way to do it." },
  { term: "Residual stream", episode: 4, definition: "The vector each token carries through the model; every block reads it and adds its own result back in." },
  { term: "Hidden state", episode: 4, definition: "A token's vector at some point inside the model, between the embedding and the final logits." },
  { term: "Reward model", episode: 7, definition: "A model trained on people's rankings of answers to give each new answer a score; RLHF trains towards higher scores." },
];

/** Every course entry, one per sheet term, before merging and sorting. */
export const glossaryCourseEntries = [
  ...glossaryCourseSheets.flatMap((sheet, index) => sheet.map((entry) => {
    const rename = glossaryCourseRenames[entry.term] || {};
    return {
      term: rename.term || entry.term, definition: entry.definition, episode: rename.episode || index + 1,
      ...(rename.aliases ? { aliases: rename.aliases } : {}),
    };
  })),
  ...glossaryCourseAdded,
];
