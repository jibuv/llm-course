/**
 * questions.js — episode 9, questions 1 to 10: memory needed, the speed limit,
 * bandwidth needed, offloaded speed, does it fit, electricity cost, runners,
 * multi-GPU, unified memory and a smaller file's speed.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";

/** Question 1. Memory needed. */
export function ep09Q01(rng) {
  const w = rng.int(300, 2000) / 100;
  const kv = rng.pick([0.5, 1, 2, 4]);
  const buf = rng.pick([0.5, 1]);
  const total = w + kv + buf;
  return {
    id: "ep09-q01", concept: "What has to fit", fromEpisode: 9, format: "numeric",
    prompt: `A model's weights are ${formatFixed(w, 2)} GB, its KV cache needs ${kv} GB and the runner's buffers ${buf} GB. How many GB of VRAM does it need in all?`,
    answer: Number(total.toFixed(2)), tolerance: 0.006, unit: "GB",
    explain: `Everything must be in memory at once: ${formatFixed(w, 2)} + ${kv} + ${buf} = ${formatFixed(total, 2)} GB.`,
  };
}

/** Question 2. The speed limit. */
export function ep09Q02(rng) {
  const bw = rng.pick([60, 80, 100, 120, 200, 400, 800, 1000]);
  const size = rng.pick([2.5, 4.5, 4.85, 6.56, 8.5, 16]);
  const tps = bw / size;
  return {
    id: "ep09-q02", concept: "The speed limit", fromEpisode: 9, format: "numeric",
    prompt: `A machine reads its memory at ${bw} GB/s. The model file is ${size} GB. At most how many tokens per second can it generate, to one decimal?`,
    answer: Number(tps.toFixed(1)), tolerance: 0.051, unit: "tokens/s",
    picture: { kind: "table", title: "Every token reads the whole file", header: ["memory reads", "file"], rows: [[`${bw} GB/s`, `${size} GB`]] },
    explain: `Each token reads every weight once: ${bw} ÷ ${size} = ${formatFixed(tps, 2)} tokens per second at most.`,
  };
}

/** Question 3. Bandwidth needed. */
export function ep09Q03(rng) {
  const size = rng.pick([4.5, 4.85, 6.56, 8.5]);
  const target = rng.pick([10, 20, 30, 40, 50]);
  const bw = size * target;
  return {
    id: "ep09-q03", concept: "Memory bandwidth", fromEpisode: 9, format: "numeric",
    prompt: `You want ${target} tokens per second from a ${size} GB model. At least how many GB/s of memory bandwidth does the machine need?`,
    answer: Number(bw.toFixed(1)), tolerance: 0.051, unit: "GB/s",
    explain: `Each token reads ${size} GB, ${target} times a second: ${size} × ${target} = ${formatFixed(bw, 1)} GB/s.`,
  };
}

/** Question 4. Offloaded speed. */
export function ep09Q04(rng) {
  const gpu = rng.int(2, 7);
  const cpu = rng.int(1, 4);
  const gbw = rng.pick([500, 1000]);
  const cbw = rng.pick([50, 80, 100]);
  const ms = (1000 * gpu) / gbw + (1000 * cpu) / cbw;
  const tps = 1000 / ms;
  return {
    id: "ep09-q04", concept: "Offloading", fromEpisode: 9, format: "numeric",
    prompt: `A model is split: ${gpu} GB on a GPU reading at ${gbw} GB/s, and ${cpu} GB in system memory reading at ${cbw} GB/s. At most how many tokens per second, to one decimal?`,
    answer: Number(tps.toFixed(1)), tolerance: 0.051, unit: "tokens/s",
    picture: { kind: "table", title: "Each token reads both parts", header: ["", "GB", "GB/s"], rows: [["GPU", gpu, gbw], ["system", cpu, cbw]] },
    explain: `The times add: ${gpu} ÷ ${gbw} = ${formatFixed((1000 * gpu) / gbw, 2)} ms, ${cpu} ÷ ${cbw} = ${formatFixed((1000 * cpu) / cbw, 2)} ms; total ${formatFixed(ms, 2)} ms, so 1000 ÷ ${formatFixed(ms, 2)} = ${formatFixed(tps, 2)}.`,
  };
}

/** Question 5. Does it fit? */
export function ep09Q05(rng) {
  const card = rng.pick([8, 12, 16, 24]);
  const kv = rng.pick([0.5, 1]);
  const sizes = [0.45, 0.6, 0.8, 1.05].map((f) => Number((card * f).toFixed(2)));
  const fits = sizes.filter((s) => s + kv + 1 <= card);
  const best = Math.max(...fits);
  return {
    id: "ep09-q05", concept: "Does it fit?", fromEpisode: 9, format: "choice",
    prompt: `A card has ${card} GB of VRAM. The KV cache needs ${kv} GB and buffers up to 1 GB. Which is the largest model file that fits?`,
    answer: String(best),
    options: rng.shuffle(sizes.map((s) => ({ id: String(s), text: `${formatFixed(s, 2)} GB`, why: s === best ? "Right: the largest that fits with the cache and buffers." : s + kv + 1 > card ? `No: ${formatFixed(s, 2)} + ${kv} + 1 = ${formatFixed(s + kv + 1, 2)} GB, more than ${card}.` : "It fits, but a larger file fits too." }))),
    explain: `Add the cache and buffers to each: ${formatFixed(best, 2)} + ${kv} + 1 = ${formatFixed(best + kv + 1, 2)} GB ≤ ${card}.`,
  };
}

/** Question 6. Electricity per million tokens. */
export function ep09Q06(rng) {
  const tps = rng.pick([20, 25, 40, 50, 100]);
  const watts = rng.pick([100, 200, 300, 400, 500]);
  const price = rng.pick([0.1, 0.2, 0.3, 0.4]);
  const hours = 1_000_000 / tps / 3600;
  const cost = (hours * watts) / 1000 * price;
  return {
    id: "ep09-q06", concept: "The bill", fromEpisode: 9, format: "numeric",
    prompt: `A machine generates ${tps} tokens per second and draws ${watts} W. Electricity costs ${price} per kWh. What does a million tokens cost, to two decimals?`,
    answer: Number(cost.toFixed(2)), tolerance: 0.011, unit: "",
    explain: `1,000,000 ÷ ${tps} = ${formatThousands(1_000_000 / tps)} s = ${formatFixed(hours, 3)} h; × ${watts / 1000} kW = ${formatFixed((hours * watts) / 1000, 3)} kWh; × ${price} = ${formatFixed(cost, 3)}.`,
  };
}

const ep09Q07Rows = [
  ["vllm", "vLLM", "A team of fifty shares one model on a GPU server, many requests at once."],
  ["studio", "LM Studio", "You want a desktop app with a chat window to try models on your own computer."],
  ["ollama", "Ollama", "You want one command that downloads a model and runs it as a local server."],
  ["llamacpp", "llama.cpp", "You want the underlying engine that runs GGUF files on CPU, GPU or both."],
];

/** Question 7. Which runner. */
export function ep09Q07(rng) {
  const [id, , text] = rng.pick(ep09Q07Rows);
  return {
    id: "ep09-q07", concept: "Runners", fromEpisode: 9, format: "choice",
    prompt: `${text} Which runner fits best?`, answer: id,
    options: rng.shuffle(ep09Q07Rows.map(([k, name, t]) => ({ id: k, text: name, why: k === id ? "Right." : `No: ${name} fits this: ${t}` }))),
    explain: `${ep09Q07Rows.find((r) => r[0] === id)[1]}. ${text}`,
  };
}

/** Question 8. What a second GPU buys. */
export function ep09Q08(rng) {
  return {
    id: "ep09-q08", concept: "Multi-GPU", fromEpisode: 9, format: "choice",
    prompt: "A model is split by layers across two identical GPUs. For one user, what does the second card buy?", answer: "room",
    options: rng.shuffle([
      { id: "room", text: "Room: a model too big for one card now fits; speed stays about the same.", why: "Right: the token visits card one, then card two, so the reading times add." },
      { id: "double", text: "Twice the speed, since two cards read at once.", why: "Wrong: each token passes through the cards in turn." },
      { id: "quality", text: "Better answers.", why: "Wrong: the same weights give the same answers." },
      { id: "nothing", text: "Nothing at all.", why: "Wrong: it lets a bigger model fit." },
    ]),
    explain: "With a layer split each card reads its half in turn: the times add up to what one big card would take. The gain is memory.",
  };
}

/** Question 9. Unified memory. */
export function ep09Q09(rng) {
  return {
    id: "ep09-q09", concept: "Unified memory", fromEpisode: 9, format: "choice",
    prompt: "Why can a machine with unified memory run a model too big for a gaming card's VRAM?", answer: "pool",
    options: rng.shuffle([
      { id: "pool", text: "Processor and GPU share one large memory pool, so the whole model fits where the GPU can read it.", why: "Right: room is the point; speed still comes from its bandwidth." },
      { id: "compress", text: "It compresses the model to fewer bits automatically.", why: "Wrong: the file is the same size." },
      { id: "faster", text: "Its memory is always faster than VRAM.", why: "Wrong: a gaming card's VRAM usually reads faster." },
      { id: "cloud", text: "It sends part of the model to the cloud.", why: "Wrong: everything stays on the machine." },
    ]),
    explain: "Unified memory is one pool for processor and GPU, often much larger than a card's VRAM. Speed is still bandwidth ÷ size.",
  };
}

/** Question 10. A smaller file's speed. */
export function ep09Q10(rng) {
  const tps = rng.pick([10, 12, 15, 20, 30]);
  const big = rng.pick([8.5, 16]);
  const small = rng.pick([4.25, 4.5, 4.85]);
  const fast = (tps * big) / small;
  return {
    id: "ep09-q10", concept: "Smaller is faster", fromEpisode: 9, format: "numeric",
    prompt: `A ${big} GB model runs at ${tps} tokens per second. On the same machine, about how fast would a ${small} GB version run, to one decimal?`,
    answer: Number(fast.toFixed(1)), tolerance: 0.051, unit: "tokens/s",
    explain: `The bandwidth is ${tps} × ${big} = ${formatFixed(tps * big, 1)} GB/s; ÷ ${small} = ${formatFixed(fast, 2)} tokens per second.`,
  };
}
