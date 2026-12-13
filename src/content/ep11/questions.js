/**
 * questions.js — episode 11, questions 1 to 10: cosine from its parts, a query
 * vector, where a miss happens, counting chunks, model or program, MCP,
 * a grammar mask, an acceptance, tokens per check and which technique.
 */

import { formatFixed } from "../../domain/format.js";

/** Question 1. Cosine from a dot product and two lengths. */
export function ep11Q01(rng) {
  const dot = rng.int(200, 450) / 1000;
  const a = rng.int(550, 750) / 1000;
  const b = rng.int(550, 750) / 1000;
  const cos = Math.min(1, dot / (a * b));
  return {
    id: "ep11-q01", concept: "Ranking chunks by cosine", fromEpisode: 11, format: "numeric",
    prompt: `A query and a chunk have dot product ${formatFixed(dot, 3)}. Their lengths are ${formatFixed(a, 3)} and ${formatFixed(b, 3)}. What is their cosine similarity, to three decimals?`,
    answer: Number(cos.toFixed(3)), tolerance: 0.0015, unit: "",
    picture: { kind: "table", title: "Query and chunk", header: ["dot product", "|query|", "|chunk|"], rows: [[formatFixed(dot, 3), formatFixed(a, 3), formatFixed(b, 3)]] },
    explain: `cos = dot ÷ (length × length) = ${formatFixed(dot, 3)} ÷ (${formatFixed(a, 3)} × ${formatFixed(b, 3)}) = ${formatFixed(dot, 3)} ÷ ${formatFixed(a * b, 4)} = ${formatFixed(cos, 4)}.`,
  };
}

/** Question 2. One number of a query vector. */
export function ep11Q02(rng) {
  const x = rng.int(0, 9) / 10;
  const y = rng.int(0, 9) / 10;
  const dim = rng.pick(["animal", "place", "action"]);
  return {
    id: "ep11-q02", concept: "A query vector", fromEpisode: 11, format: "numeric",
    prompt: `A two-word query is turned into a vector by averaging the words' embeddings. The words have ${dim} numbers ${formatFixed(x, 1)} and ${formatFixed(y, 1)}. What is the query's ${dim} number?`,
    answer: Number(((x + y) / 2).toFixed(2)), tolerance: 0.006, unit: "",
    explain: `Average number by number: (${formatFixed(x, 1)} + ${formatFixed(y, 1)}) ÷ 2 = ${formatFixed((x + y) / 2, 2)}.`,
  };
}

/** Question 3. Where a RAG answer went wrong. */
export function ep11Q03(rng) {
  return {
    id: "ep11-q03", concept: "Retrieval misses", fromEpisode: 11, format: "choice",
    prompt: "A RAG system answers wrongly. The right document is in the database, but it was ranked fourth and only the top two chunks were pasted into the prompt. What should you fix first?", answer: "search",
    options: rng.shuffle([
      { id: "search", text: "The retrieval: fetch more chunks and check or rerank them.", why: "Right: the model never saw the right chunk." },
      { id: "model", text: "Swap in a bigger model.", why: "Wrong: any model can only answer from what it was handed." },
      { id: "temp", text: "Lower the temperature.", why: "Wrong: sampling happens after the wrong text was already chosen." },
      { id: "train", text: "Fine-tune the model on the document.", why: "Wrong: possible, but slow; the search is what failed." },
    ]),
    explain: "Check what was retrieved before blaming the model: it can only use the chunks it was given.",
  };
}

/** Question 4. How many chunks. */
export function ep11Q04(rng) {
  const size = rng.pick([200, 256, 300, 400, 500, 512]);
  const tokens = rng.int(8, 60) * 100 + rng.int(1, 99);
  const n = Math.ceil(tokens / size);
  return {
    id: "ep11-q04", concept: "Chunking", fromEpisode: 11, format: "numeric",
    prompt: `A document of ${tokens} tokens is cut into chunks of ${size} tokens, with no overlap; the last chunk may be shorter. How many chunks are there?`,
    answer: n, tolerance: 0, unit: "chunks",
    explain: `${tokens} ÷ ${size} = ${formatFixed(tokens / size, 2)}, and the part left over needs one more chunk: ${n}.`,
  };
}

const ep11Q05Jobs = [
  ["model", "Writing the request {\"tool\": \"calculator\", \"input\": \"17 * 23\"}"],
  ["program", "Running the calculator and getting 391"],
  ["program", "Pasting the tool's result into the context"],
  ["model", "Deciding that a question needs a web search"],
];

/** Question 5. Model or program. */
export function ep11Q05(rng) {
  const [who, job] = rng.pick(ep11Q05Jobs);
  return {
    id: "ep11-q05", concept: "Tool calling", fromEpisode: 11, format: "choice",
    prompt: `In tool calling, who does this: ${job}?`, answer: who,
    options: rng.shuffle([
      { id: "model", text: "The model", why: who === "model" ? "Right: the model writes text, and deciding or requesting is writing." : "No: the model only writes text; it cannot run anything." },
      { id: "program", text: "The program around the model", why: who === "program" ? "Right: programs run tools and move text in and out of the context." : "No: this is text the model itself writes." },
    ]),
    explain: "The model writes requests and answers; the program around it runs the tool and returns the result as text.",
  };
}

/** Question 6. What MCP is. */
export function ep11Q06(rng) {
  return {
    id: "ep11-q06", concept: "MCP", fromEpisode: 11, format: "choice",
    prompt: "What does MCP, the Model Context Protocol, provide?", answer: "plug",
    options: rng.shuffle([
      { id: "plug", text: "One standard way for apps to connect a model to tool servers.", why: "Right: write a tool server once and any MCP app can use it." },
      { id: "model", text: "A new kind of model that remembers more.", why: "Wrong: it is a protocol, not a model." },
      { id: "context", text: "A longer context window.", why: "Wrong: the window is set by the model." },
      { id: "quant", text: "A file format for quantised weights.", why: "Wrong: that is GGUF and friends." },
    ]),
    explain: "MCP is a shared plug between apps and tool servers, so each tool need not be wired up separately for each app.",
  };
}

/** Question 7. A grammar mask. */
export function ep11Q07(rng) {
  const a = rng.int(20, 60) / 100;
  const b = rng.int(10, 30) / 100;
  const rest = 1 - a - b;
  return {
    id: "ep11-q07", concept: "Grammar masks", fromEpisode: 11, format: "numeric",
    prompt: `Before a grammar is applied, the next token is "yes" with ${formatFixed(a, 2)}, "no" with ${formatFixed(b, 2)}, and other tokens share ${formatFixed(rest, 2)}. The grammar allows only "yes" or "no". What is "yes" afterwards, to three decimals?`,
    answer: Number((a / (a + b)).toFixed(3)), tolerance: 0.0015, unit: "",
    explain: `The others go to 0 and the survivors are rescaled: ${formatFixed(a, 2)} ÷ (${formatFixed(a, 2)} + ${formatFixed(b, 2)}) = ${formatFixed(a / (a + b), 4)}.`,
  };
}

/** Question 8. Accepting a draft token. */
export function ep11Q08(rng) {
  const q = rng.int(30, 100) / 100;
  const p = rng.int(10, 95) / 100;
  const acc = Math.min(1, p / q);
  return {
    id: "ep11-q08", concept: "Speculative decoding", fromEpisode: 11, format: "numeric",
    prompt: `A draft model proposes a token with probability q = ${formatFixed(q, 2)}. The big model gives it p = ${formatFixed(p, 2)}. With what probability is the token kept, to three decimals?`,
    answer: Number(acc.toFixed(3)), tolerance: 0.0015, unit: "",
    picture: { kind: "bars", title: "The proposed token", max: 1, rows: [{ label: "draft q", value: q, text: formatFixed(q, 2), tone: "sky" }, { label: "big model p", value: p, text: formatFixed(p, 2) }] },
    explain: `accept = min(1, p ÷ q) = min(1, ${formatFixed(p, 2)} ÷ ${formatFixed(q, 2)}) = min(1, ${formatFixed(p / q, 3)}) = ${formatFixed(acc, 3)}.`,
  };
}

/** Question 9. Tokens per check. */
export function ep11Q09(rng) {
  const a = rng.int(50, 95) / 100;
  const b = rng.int(50, 95) / 100;
  const ab = Number((a * b).toFixed(4));
  const total = 1 + a + ab;
  return {
    id: "ep11-q09", concept: "Tokens per check", fromEpisode: 11, format: "numeric",
    prompt: `A draft of two tokens is checked. The first is kept with ${formatFixed(a, 2)}; the second, if the first was kept, with ${formatFixed(b, 2)}. Counting the big model's own token, how many tokens does one check give on average, to two decimals?`,
    answer: Number(total.toFixed(2)), tolerance: 0.006, unit: "tokens",
    explain: `1 (the big model's own token) + ${formatFixed(a, 2)} (first kept) + ${formatFixed(a, 2)} × ${formatFixed(b, 2)} = ${formatFixed(ab, 4)} (both kept) = ${formatFixed(total, 4)}.`,
  };
}

const ep11Q10Rows = [
  ["rag", "The model must answer questions about this week's company documents."],
  ["tool", "The model must give exact results for long multiplications."],
  ["grammar", "Every reply must be valid JSON that a program will read."],
  ["spec", "Replies must come faster, with exactly the same quality."],
];

/** Question 10. Which technique. */
export function ep11Q10(rng) {
  const [id, text] = rng.pick(ep11Q10Rows);
  const names = { rag: "RAG", tool: "Tool calling", grammar: "Structured output with a grammar", spec: "Speculative decoding" };
  return {
    id: "ep11-q10", concept: "Around the model", fromEpisode: 11, format: "choice",
    prompt: `${text} Which technique fits best?`, answer: id,
    options: rng.shuffle(Object.keys(names).map((k) => ({ id: k, text: names[k], why: k === id ? "Right." : `No: ${names[k]} fits this: ${ep11Q10Rows.find((r) => r[0] === k)[1]}` }))),
    explain: `${names[id]}. ${text}`,
  };
}
