/**
 * lab4_questions.js — Exercise 4's check: chunk counts, vector length, dot
 * product, cosine, and what makes retrieval go wrong.
 */

import { formatFixed } from "../../../domain/format.js";

const lab4V = (rng) => [0, 1, 2, 3].map(() => rng.int(0, 10) / 10);
const lab4T = (v) => `[${v.map((x) => formatFixed(x, 1)).join(", ")}]`;

/** Question 1. Number of chunks. */
export function lab4Q01(rng) {
  const size = rng.pick([128, 256, 512]);
  const tokens = rng.int(4, 40) * 100;
  const n = Math.ceil(tokens / size);
  return {
    id: "lab4-q01", concept: "Chunking", fromEpisode: 11, format: "numeric",
    prompt: `A document of ${tokens} tokens is cut into chunks of ${size} tokens, no overlap; the last chunk may be shorter. How many chunks?`,
    answer: n, tolerance: 0, unit: "chunks",
    explain: `${tokens} ÷ ${size} = ${formatFixed(tokens / size, 2)}, rounded up: ${n}.`,
  };
}

/** Question 2. A dot product of two 4-number vectors. */
export function lab4Q02(rng) {
  const a = lab4V(rng);
  const b = lab4V(rng);
  const dot = a.reduce((acc, x, i) => acc + x * b[i], 0);
  return {
    id: "lab4-q02", concept: "Dot product", fromEpisode: 2, format: "numeric",
    prompt: `What is the dot product of ${lab4T(a)} and ${lab4T(b)}, to two decimals?`,
    answer: Number(dot.toFixed(2)), tolerance: 0.006, unit: "",
    explain: `${a.map((x, i) => `${formatFixed(x, 1)} × ${formatFixed(b[i], 1)}`).join(" + ")} = ${formatFixed(dot, 2)}.`,
  };
}

/** Question 3. A vector's length. */
export function lab4Q03(rng) {
  const a = lab4V(rng);
  if (a.every((x) => x === 0)) a[0] = 0.5;
  const len = Math.sqrt(a.reduce((acc, x) => acc + x * x, 0));
  return {
    id: "lab4-q03", concept: "Vector length", fromEpisode: 2, format: "numeric",
    prompt: `What is the length of ${lab4T(a)}, to three decimals?`,
    answer: Number(len.toFixed(3)), tolerance: 0.0015, unit: "",
    explain: `√(${a.map((x) => `${formatFixed(x, 1)}²`).join(" + ")}) = √${formatFixed(len * len, 2)} = ${formatFixed(len, 4)}.`,
  };
}

/** Question 4. Cosine from a dot product and two lengths. */
export function lab4Q04(rng) {
  const la = rng.int(50, 150) / 100;
  const lb = rng.int(50, 150) / 100;
  const cos = rng.int(-90, 99) / 100;
  const dot = Number((cos * la * lb).toFixed(3));
  const answer = dot / (la * lb);
  return {
    id: "lab4-q04", concept: "Cosine similarity", fromEpisode: 2, format: "numeric",
    prompt: `Two vectors have a dot product of ${formatFixed(dot, 3)} and lengths ${formatFixed(la, 2)} and ${formatFixed(lb, 2)}. What is their cosine similarity, to two decimals?`,
    answer: Number(answer.toFixed(2)), tolerance: 0.006, unit: "",
    explain: `${formatFixed(dot, 3)} ÷ (${formatFixed(la, 2)} × ${formatFixed(lb, 2)}) = ${formatFixed(dot, 3)} ÷ ${formatFixed(la * lb, 4)} = ${formatFixed(answer, 3)}.`,
  };
}

/** Question 5. A chunk that is half of two sentences. */
export function lab4Q05(rng) {
  return {
    id: "lab4-q05", concept: "Chunking", fromEpisode: 11, format: "choice",
    prompt: "Fixed-size chunks give a top hit that ends one sentence and starts the next. What is the best fix?", answer: "bounds",
    options: rng.shuffle([
      { id: "bounds", text: "Cut along sentences or paragraphs, or let chunks overlap.", why: "Right: then a chunk holds whole thoughts." },
      { id: "bigger", text: "Make every chunk as large as the whole document.", why: "Wrong: then there is only one chunk and nothing to rank." },
      { id: "more", text: "Retrieve more chunks and hope.", why: "Wrong: the broken chunk still ranks first." },
      { id: "model", text: "Use a larger language model to answer.", why: "Wrong: the problem is in what was retrieved, not in the answering." },
    ]),
    explain: "Chunks should hold whole units of meaning. Cut on natural boundaries, or overlap neighbouring chunks.",
  };
}

/** Question 6. Where the retrieved text goes. */
export function lab4Q06(rng) {
  return {
    id: "lab4-q06", concept: "RAG", fromEpisode: 11, format: "choice",
    prompt: "In a RAG pipeline, what happens to the chunks the search returns?", answer: "prompt",
    options: rng.shuffle([
      { id: "prompt", text: "They are put into the prompt, before the question.", why: "Right: the model reads them as context." },
      { id: "train", text: "The model is trained on them first.", why: "Wrong: RAG changes no weights." },
      { id: "after", text: "They are shown to the user after the answer.", why: "Wrong: the model must read them before answering." },
      { id: "tokens", text: "They replace the model's vocabulary.", why: "Wrong: the vocabulary does not change." },
    ]),
    explain: "Retrieval-augmented generation adds the retrieved text to the context. No weights change.",
  };
}

/** Question 7. A confident wrong answer. */
export function lab4Q07(rng) {
  return {
    id: "lab4-q07", concept: "RAG failures", fromEpisode: 11, format: "choice",
    prompt: "A RAG assistant answers confidently but wrongly. The documents do hold the right answer. Where do you look first?", answer: "search",
    options: rng.shuffle([
      { id: "search", text: "At what the search returned for that question.", why: "Right: if the right chunk was not retrieved, the model never saw it." },
      { id: "temp", text: "At the sampling temperature.", why: "Wrong: possible, but check the retrieved text first." },
      { id: "size", text: "At the model's parameter count.", why: "Wrong: a bigger model cannot read what was not retrieved." },
      { id: "quant", text: "At the quantisation level.", why: "Wrong: check the input before the model." },
    ]),
    explain: "The model answers from its context. Look at the retrieved chunks first: chunking or ranking is the usual culprit.",
  };
}
