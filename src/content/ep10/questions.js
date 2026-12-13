/**
 * questions.js — episode 10, questions 1 to 10: file size from a name, MoE
 * memory and speed, total or active, router weights, thinking time, a name's
 * parts, the kind of model for a job, mmproj, image tokens.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";
import { bibleFigures } from "../bible/figures.js";

const ep10QF = bibleFigures.ep10;
const ep10QBits = bibleFigures.ep08.bits_per_weight;

/** Question 1. File size from a file name. */
export function ep10Q01(rng) {
  const ex = rng.pick(ep10QF.examples);
  const quant = Object.keys(ep10QBits).find((q) => ex.name.includes(`-${q}.`));
  const bpw = ep10QBits[quant];
  const gb = (ex.total_b * bpw) / 8;
  return {
    id: "ep10-q01", concept: "File size from a name", fromEpisode: 10, format: "numeric",
    prompt: `About how many GB is the file ${ex.name}? ${quant} averages ${bpw} bits per weight. Give one decimal.`,
    answer: Number(gb.toFixed(1)), tolerance: 0.051, unit: "GB",
    explain: `The name says ${ex.total_b}B parameters in total and ${quant}: ${ex.total_b} billion × ${bpw} ÷ 8 = ${formatFixed(gb, 2)} GB.`,
  };
}

const ep10QMoes = [[30, 3], [47, 13], [106, 12], [235, 22], [21, 4]];

/** Question 2. An MoE model's memory. */
export function ep10Q02(rng) {
  const [total, active] = rng.pick(ep10QMoes);
  const bpw = rng.pick([4.5, 4.85, 6.56, 8.5]);
  const gb = (total * bpw) / 8;
  return {
    id: "ep10-q02", concept: "MoE memory", fromEpisode: 10, format: "numeric",
    prompt: `A mixture-of-experts model has ${total}B parameters in total and ${active}B active. Stored at ${bpw} bits per weight, how many GB of memory do its weights need? One decimal.`,
    answer: Number(gb.toFixed(1)), tolerance: 0.051, unit: "GB",
    picture: { kind: "bars", title: "Parameters", rows: [{ label: "total", value: total, text: `${total}B` }, { label: "active", value: active, text: `${active}B`, tone: "sky" }] },
    explain: `Every expert must be loaded, so memory follows the total: ${total} billion × ${bpw} ÷ 8 = ${formatFixed(gb, 2)} GB. The ${active}B active is a distractor here.`,
  };
}

/** Question 3. An MoE model's speed limit. */
export function ep10Q03(rng) {
  const [total, active] = rng.pick(ep10QMoes);
  const bw = rng.pick(ep10QF.moe.rows.map((r) => r.gb_per_s));
  const read = (active * 4.85) / 8;
  const tps = bw / read;
  return {
    id: "ep10-q03", concept: "MoE speed", fromEpisode: 10, format: "numeric",
    prompt: `A ${total}B model with ${active}B active parameters runs at 4.85 bits per weight on a machine with ${bw} GB/s of memory bandwidth. At most how many tokens per second can it write? One decimal.`,
    answer: Number(tps.toFixed(1)), tolerance: 0.051, unit: "tokens/s",
    picture: { kind: "bars", title: "Parameters", rows: [{ label: "total", value: total, text: `${total}B` }, { label: "active", value: active, text: `${active}B`, tone: "sky" }] },
    explain: `Each token reads only the active weights: ${active} × 4.85 ÷ 8 = ${formatFixed(read, 4)} GB. ${bw} ÷ ${formatFixed(read, 4)} = ${formatFixed(tps, 2)} tokens per second at most.`,
  };
}

/** Question 4. Total or active parameters. */
export function ep10Q04(rng) {
  const memory = rng.next() < 0.5;
  const answer = memory ? "total" : "active";
  const why = {
    total: memory ? "Right: every expert must sit in memory." : "No: all of them are stored, but each token reads only the active ones.",
    active: memory ? "No: only the active ones work on a token, but all of them must be loaded." : "Right: each token reads only the active weights.",
    layers: "No: the layer count alone does not give a size.",
    context: "No: the context length sets the KV cache, not the weights.",
  };
  return {
    id: "ep10-q04", concept: "Total and active parameters", fromEpisode: 10, format: "choice",
    prompt: `For a mixture-of-experts model, which number mostly decides ${memory ? "how much memory it needs" : "how fast it can write tokens"}?`, answer,
    options: rng.shuffle([
      { id: "total", text: "Total parameters", why: why.total },
      { id: "active", text: "Active parameters", why: why.active },
      { id: "layers", text: "Number of layers", why: why.layers },
      { id: "context", text: "Context length", why: why.context },
    ]),
    explain: "Memory follows the total (everything is loaded); speed follows the active parameters (only they are read for each token).",
  };
}

/** Question 5. A router's weight for the top expert. */
export function ep10Q05(rng) {
  const a = rng.int(10, 30) / 10;
  const b = a - rng.int(2, 15) / 10;
  const w = 1 / (1 + Math.exp(b - a));
  return {
    id: "ep10-q05", concept: "The router", fromEpisode: 10, format: "numeric",
    prompt: `A router keeps two experts, with scores ${formatFixed(a, 1)} and ${formatFixed(b, 1)}. A softmax over these two sets their weights. What weight does the first expert get? Three decimals.`,
    answer: Number(w.toFixed(3)), tolerance: 0.0015, unit: "",
    explain: `e^${formatFixed(a, 1)} ÷ (e^${formatFixed(a, 1)} + e^${formatFixed(b, 1)}) = ${formatFixed(Math.exp(a), 3)} ÷ ${formatFixed(Math.exp(a) + Math.exp(b), 3)} = ${formatFixed(w, 4)}.`,
  };
}

/** Question 6. Time for thinking tokens. */
export function ep10Q06(rng) {
  const think = rng.pick([500, 1000, 1500, 2000, 3000]);
  const answer = rng.pick([200, 300, 400]);
  const tps = rng.pick([20, 25, 40, 50]);
  const s = (think + answer) / tps;
  return {
    id: "ep10-q06", concept: "Thinking tokens", fromEpisode: 10, format: "numeric",
    prompt: `A reasoning model writes ${formatThousands(think)} thinking tokens and then a ${answer}-token answer, at ${tps} tokens per second. How many seconds until the answer is finished? One decimal.`,
    answer: Number(s.toFixed(1)), tolerance: 0.051, unit: "s",
    explain: `(${formatThousands(think)} + ${answer}) ÷ ${tps} = ${formatFixed(s, 2)} s; the answer alone would take ${formatFixed(answer / tps, 1)} s.`,
  };
}

/** Question 7. What one part of a name says. */
export function ep10Q07(rng) {
  const parts = ep10QF.parts;
  const target = rng.pick(parts);
  const others = rng.shuffle(parts.filter((p) => p !== target)).slice(0, 3);
  return {
    id: "ep10-q07", concept: "Reading a name", fromEpisode: 10, format: "choice",
    prompt: `In the file name ${ep10QF.name}, what does "${target.text}" tell you?`, answer: target.kind,
    options: rng.shuffle([target, ...others].map((p) => ({ id: p.kind, text: p.meaning, why: p === target ? "Right." : `No: that is what "${p.text}" says.` }))),
    explain: `"${target.text}": ${target.meaning}.`,
  };
}

const ep10Q08Rows = [
  ["instruct", "an instruct (chat) model", "You want to chat and get quick, direct answers."],
  ["reasoning", "a reasoning model", "You want a hard maths problem worked through, and waiting is fine."],
  ["embedding", "an embedding model", "You want every paragraph of your notes turned into a vector so similar ones can be found."],
  ["reranker", "a reranker", "You have a question and twenty passages, and want them scored for how well each answers it."],
  ["vision", "a vision model", "You want a photo of a receipt described."],
];

/** Question 8. Which kind of model for a job. */
export function ep10Q08(rng) {
  const [id, , job] = rng.pick(ep10Q08Rows);
  const opts = rng.shuffle(ep10Q08Rows.filter((r) => r[0] !== id)).slice(0, 3);
  const row = (k) => ep10Q08Rows.find((r) => r[0] === k);
  return {
    id: "ep10-q08", concept: "Kinds of model", fromEpisode: 10, format: "choice",
    prompt: `${job} Which kind of model fits best?`, answer: id,
    options: rng.shuffle([row(id), ...opts].map(([k, name]) => ({ id: k, text: name, why: k === id ? "Right." : `No: ${name} suits this: ${row(k)[2]}` }))),
    explain: `${row(id)[1]}: ${job}`,
  };
}

/** Question 9. The missing mmproj. */
export function ep10Q09(rng) {
  return {
    id: "ep10-q09", concept: "mmproj", fromEpisode: 10, format: "choice",
    prompt: "You load a vision model's GGUF file and attach a photo. It chats happily but ignores the photo. What is most likely missing?", answer: "mmproj",
    options: rng.shuffle([
      { id: "mmproj", text: "The mmproj file, holding the vision encoder and projector", why: "Right: without it the image never becomes tokens." },
      { id: "memory", text: "More memory", why: "No: with too little memory the model would not load or would be slow, not ignore the image." },
      { id: "reranker", text: "A reranker", why: "No: a reranker scores passages against a question; it does not see images." },
      { id: "think", text: "Thinking tokens", why: "No: thinking does not give a model eyes." },
    ]),
    explain: "In GGUF form a vision model needs two files: the model and its mmproj (multimodal projector). Without the mmproj file it cannot see.",
  };
}

/** Question 10. Image tokens. */
export function ep10Q10(rng) {
  const side = rng.pick([224, 336, 448, 672, 896]);
  const per = side / 14;
  const tokens = (per * per) / 4;
  return {
    id: "ep10-q10", concept: "Image tokens", fromEpisode: 10, format: "numeric",
    prompt: `A vision model cuts a ${side} × ${side} image into 14 × 14 pixel patches, then merges 4 neighbouring patches into 1 token. How many image tokens does the picture use?`,
    answer: tokens, tolerance: 0, unit: "tokens",
    explain: `${side} ÷ 14 = ${per} patches a side; ${per} × ${per} = ${formatThousands(per * per)} patches; ÷ 4 = ${formatThousands(tokens)} tokens.`,
  };
}
