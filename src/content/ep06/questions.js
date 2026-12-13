/**
 * questions.js — episode 6 finale, questions 1 to 10: KV cache size, attention
 * cost, speeds, truncation, GQA, base and instruct models, chat templates.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";

const ep06QConfigs = [[32, 8, 128], [28, 4, 128], [40, 8, 128], [80, 8, 128], [24, 32, 64]];

/** Question 1. KV cache bytes per token. */
export function ep06Q01(rng) {
  const [layers, kv, dim] = rng.pick(ep06QConfigs);
  const bytes = 2 * layers * kv * dim * 2;
  return {
    id: "ep06-q01", concept: "KV cache per token", fromEpisode: 6, format: "numeric",
    prompt: `A model has ${layers} layers, ${kv} KV heads of ${dim} numbers each, and stores its cache in 16 bits (2 bytes). How many bytes of KV cache does each token need?`,
    answer: bytes, tolerance: 0, unit: "bytes",
    picture: { kind: "table", title: "Per token, for keys and for values", header: ["layers", "KV heads", "numbers", "bytes each"], rows: [[layers, kv, dim, 2]] },
    explain: `Keys and values: 2 × ${layers} × ${kv} × ${dim} × 2 bytes = ${formatThousands(bytes)} bytes.`,
  };
}

/** Question 2. KV cache for a whole context, in GiB. */
export function ep06Q02(rng) {
  const perToken = rng.pick([65536, 131072, 163840, 327680]);
  const tokens = rng.pick([8192, 16384, 32768, 65536]);
  const gib = (perToken * tokens) / 2 ** 30;
  return {
    id: "ep06-q02", concept: "KV cache for a context", fromEpisode: 6, format: "numeric",
    prompt: `Each token needs ${formatThousands(perToken)} bytes of KV cache. How many GiB does a full context of ${formatThousands(tokens)} tokens need? (1 GiB = 1,073,741,824 bytes.) Give one decimal.`,
    answer: Number(gib.toFixed(1)), tolerance: 0.051, unit: "GiB",
    explain: `${formatThousands(perToken)} × ${formatThousands(tokens)} = ${formatThousands(perToken * tokens)} bytes = ${formatFixed(gib, 2)} GiB.`,
  };
}

/** Question 3. Attention scores to read a prompt. */
export function ep06Q03(rng) {
  const n = rng.int(4, 60);
  return {
    id: "ep06-q03", concept: "The cost of attention", fromEpisode: 6, format: "numeric",
    prompt: `Reading a ${n}-token prompt, each token scores itself and every earlier token. How many scores is that, for one head in one layer?`,
    answer: (n * (n + 1)) / 2, tolerance: 0, unit: "scores",
    explain: `1 + 2 + … + ${n} = ${n} × ${n + 1} ÷ 2 = ${(n * (n + 1)) / 2}.`,
  };
}

/** Question 4. Time to first token. */
export function ep06Q04(rng) {
  const tokens = rng.pick([2000, 6000, 12000, 30000]);
  const speed = rng.pick([500, 1000, 2000, 3000]);
  return {
    id: "ep06-q04", concept: "Time to first token", fromEpisode: 6, format: "numeric",
    prompt: `A machine reads prompts at ${formatThousands(speed)} tokens a second. How many seconds before the first word of a reply to a ${formatThousands(tokens)}-token prompt? Give one decimal.`,
    answer: Number((tokens / speed).toFixed(1)), tolerance: 0.051, unit: "s",
    picture: { kind: "table", title: "Reading the prompt", header: ["prompt", "reading speed"], rows: [[`${formatThousands(tokens)} tokens`, `${formatThousands(speed)} a second`]] },
    explain: `${formatThousands(tokens)} ÷ ${formatThousands(speed)} = ${formatFixed(tokens / speed, 2)} s.`,
  };
}

/** Question 5. Time to write a reply. */
export function ep06Q05(rng) {
  const tokens = rng.pick([200, 400, 800, 1500]);
  const speed = rng.pick([10, 20, 40, 80]);
  return {
    id: "ep06-q05", concept: "Generation speed", fromEpisode: 6, format: "numeric",
    prompt: `A model writes ${speed} tokens a second. How many seconds does a ${tokens}-token reply take, once it has started? Give one decimal.`,
    answer: Number((tokens / speed).toFixed(1)), tolerance: 0.051, unit: "s",
    explain: `One token at a time: ${tokens} ÷ ${speed} = ${formatFixed(tokens / speed, 2)} s.`,
  };
}

/** Question 6. What doubling the context does. */
export function ep06Q06(rng) {
  return {
    id: "ep06-q06", concept: "Growth of attention cost", fromEpisode: 6, format: "choice",
    prompt: "A prompt doubles in length. Roughly how does the attention work to read it change?", answer: "four",
    options: rng.shuffle([
      { id: "four", text: "About four times as much.", why: "Right: twice the tokens, each scoring twice as many keys." },
      { id: "two", text: "About twice as much.", why: "Wrong: that ignores that each token also has twice as many keys to score." },
      { id: "same", text: "The same.", why: "Wrong: more tokens always mean more scores." },
      { id: "half", text: "Half, thanks to the KV cache.", why: "Wrong: the cache saves recomputing keys while writing, not reading the prompt." },
    ]),
    explain: "Scores grow as n(n + 1) ÷ 2, roughly with the square of the length.",
  };
}

/** Question 7. What truncation removes. */
export function ep06Q07(rng) {
  return {
    id: "ep06-q07", concept: "Truncation", fromEpisode: 6, format: "choice",
    prompt: "A conversation grows longer than the context window. What usually happens, unless the program warns you?", answer: "oldest",
    options: rng.shuffle([
      { id: "oldest", text: "The oldest tokens are dropped, often the system prompt or early facts.", why: "Right: and the model never knows they were there." },
      { id: "newest", text: "The newest message is dropped.", why: "Wrong: the model must continue from the newest text." },
      { id: "error", text: "The model always stops with an error.", why: "Wrong: many programs drop text silently." },
      { id: "compress", text: "The model compresses the text so nothing is lost.", why: "Wrong: anything outside the window is simply not seen." },
    ]),
    explain: "When the window is full, the oldest tokens fall off, silently in many programs.",
  };
}

/** Question 8. What GQA saves. */
export function ep06Q08(rng) {
  const [q, kv] = rng.pick([[32, 8], [64, 8], [40, 8], [32, 4]]);
  return {
    id: "ep06-q08", concept: "Grouped-query attention", fromEpisode: 6, format: "numeric",
    prompt: `A model has ${q} query heads but only ${kv} KV heads (grouped-query attention). How many times smaller is its KV cache than with ${q} KV heads?`,
    answer: q / kv, tolerance: 0, unit: "times",
    explain: `The cache grows with the number of KV heads: ${q} ÷ ${kv} = ${q / kv}.`,
  };
}

/** Question 9. Base or instruct. */
export function ep06Q09(rng) {
  const cases = [
    ["You want a chatbot that answers questions in turns.", "instruct"],
    ["You want a model to continue the opening of a story in the same style.", "base"],
    ["You want a model to complete half-written code in a file, with no chat at all.", "base"],
  ];
  const [text, answer] = rng.pick(cases);
  return {
    id: "ep06-q09", concept: "Base and instruct models", fromEpisode: 6, format: "choice",
    prompt: `${text} Which kind of model fits better?`, answer,
    options: rng.shuffle([
      { id: "base", text: "A base model.", why: answer === "base" ? "Right: it continues text, with no chat habits of its own." : "A base model continues text; it was not trained to answer in turns." },
      { id: "instruct", text: "An instruct model.", why: answer === "instruct" ? "Right: it was trained on conversations in its template." : "An instruct model brings chat habits the task does not need." },
    ]),
    explain: "Base models continue text; instruct models answer in their chat template.",
  };
}

/** Question 10. Where the model's turn begins. */
export function ep06Q10(rng) {
  return {
    id: "ep06-q10", concept: "Chat templates", fromEpisode: 6, format: "choice",
    prompt: "In a chat template, what tells an instruct model that it is now its turn to write?", answer: "marker",
    options: rng.shuffle([
      { id: "marker", text: "The assistant marker at the very end of the text.", why: "Right: the model predicts what follows that special token." },
      { id: "system", text: "The system prompt.", why: "Wrong: the system prompt sets rules; it comes first." },
      { id: "question", text: "A question mark in the user's message.", why: "Wrong: punctuation is not a turn marker." },
      { id: "length", text: "The length of the text.", why: "Wrong: length plays no part in whose turn it is." },
    ]),
    explain: "Special tokens mark each turn; the text ends with the assistant's marker, and the model continues from there.",
  };
}
