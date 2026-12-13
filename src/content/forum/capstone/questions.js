/**
 * questions.js — the capstone's final check: the arithmetic and the flags of
 * running a model, with fresh figures each sitting.
 */

import { formatFixed } from "../../../domain/format.js";
import { capstoneBpw } from "./capstone_world.js";

/** Question 1. Weights of a mixture of experts. */
export function capstoneQ01(rng) {
  const total = rng.pick([16, 21, 30, 35, 47, 80, 106, 120]);
  const active = rng.pick([3, 3.5, 5, 6, 12]);
  const quant = rng.pick(["Q4_K_M", "Q6_K", "Q8_0"]);
  const gb = (total * capstoneBpw[quant]) / 8;
  return {
    id: "capstone-q01", concept: "Memory of a mixture of experts", fromEpisode: 10, format: "numeric",
    prompt: `A mixture of experts has ${total}B parameters, ${active}B active. At ${quant} (${capstoneBpw[quant]} bits per weight), how many GB do its weights take? One decimal.`,
    answer: Number(gb.toFixed(1)), tolerance: 0.051, unit: "GB",
    explain: `Memory follows the total: ${total} × ${capstoneBpw[quant]} ÷ 8 = ${formatFixed(gb, 2)} GB. The active ${active}B only sets the speed.`,
  };
}

/** Question 2. The speed limit of a mixture of experts. */
export function capstoneQ02(rng) {
  const active = rng.pick([3, 4, 6, 8, 12]);
  const bandwidth = rng.pick([120, 400, 800, 1000]);
  const read = (active * capstoneBpw.Q4_K_M) / 8;
  const tps = bandwidth / read;
  return {
    id: "capstone-q02", concept: "Speed limit", fromEpisode: 9, format: "numeric",
    prompt: `A model reads ${active}B active parameters per token at Q4_K_M (${capstoneBpw.Q4_K_M} bits). Memory delivers ${bandwidth} GB/s. What is the most tokens per second it can write? Whole number.`,
    answer: Math.round(tps), tolerance: 1, unit: "tokens/s",
    explain: `Each token reads ${active} × ${capstoneBpw.Q4_K_M} ÷ 8 = ${formatFixed(read, 3)} GB. ${bandwidth} ÷ ${formatFixed(read, 3)} = ${formatFixed(tps, 1)} tokens a second at most.`,
  };
}

/** Question 3. KV cache bytes per token. */
export function capstoneQ03(rng) {
  const layers = rng.pick([24, 32, 36, 48, 64]);
  const kv = rng.pick([2, 4, 8]);
  const dim = rng.pick([64, 128]);
  const bytes = 2 * layers * kv * dim * 2;
  return {
    id: "capstone-q03", concept: "KV cache per token", fromEpisode: 6, format: "numeric",
    prompt: `A model has ${layers} layers, ${kv} KV heads of size ${dim}, and stores the cache in 2-byte numbers. How many bytes of KV cache does each token need?`,
    answer: bytes, tolerance: 0, unit: "bytes",
    explain: `2 (a key and a value) × ${layers} × ${kv} × ${dim} × 2 bytes = ${bytes.toLocaleString("en-GB")} bytes.`,
  };
}

/** Question 4. KV cache for a window. */
export function capstoneQ04(rng) {
  const perToken = rng.pick([65536, 98304, 131072, 196608]);
  const tokens = rng.pick([8192, 16384, 32768, 40960, 65536]);
  const gb = (perToken * tokens) / 1e9;
  return {
    id: "capstone-q04", concept: "KV cache for a window", fromEpisode: 6, format: "numeric",
    prompt: `Each token needs ${perToken.toLocaleString("en-GB")} bytes of KV cache. How many GB does a full ${tokens.toLocaleString("en-GB")}-token window need? Two decimals (1 GB = a billion bytes).`,
    answer: Number(gb.toFixed(2)), tolerance: 0.006, unit: "GB",
    explain: `${perToken.toLocaleString("en-GB")} × ${tokens.toLocaleString("en-GB")} = ${(perToken * tokens).toLocaleString("en-GB")} bytes = ${formatFixed(gb, 3)} GB.`,
  };
}

/** Question 5. What is left on the card. */
export function capstoneQ05(rng) {
  const card = rng.pick([12, 16, 24, 32]);
  const weights = rng.int(Math.round(card * 40), Math.round(card * 75)) / 100;
  const kv = rng.int(20, 400) / 100;
  const left = card - weights - kv - 1;
  return {
    id: "capstone-q05", concept: "Will it fit?", fromEpisode: 9, format: "numeric",
    prompt: `A ${card} GB card holds ${formatFixed(weights, 2)} GB of weights and ${formatFixed(kv, 2)} GB of KV cache, plus 1 GB of buffers. How many GB are left? (Negative means it does not fit.) Two decimals.`,
    answer: Number(left.toFixed(2)), tolerance: 0.006, unit: "GB",
    explain: `${card} − ${formatFixed(weights, 2)} − ${formatFixed(kv, 2)} − 1 = ${formatFixed(left, 2)} GB.${left < 0 ? " It does not fit: choose a smaller file or a shorter window." : ""}`,
  };
}

const capstoneQ06Flags = [
  ["ngl", "-ngl 99", "How many layers go onto the graphics card"],
  ["c", "-c 40960", "The context window, in tokens"],
  ["n", "-n 32768", "The longest reply, in tokens"],
  ["jinja", "--jinja", "Use the chat template stored in the file"],
  ["shift", "--no-context-shift", "Stop when the window is full instead of dropping old tokens"],
  ["temp", "--temp 0.6", "The sampling temperature"],
];

/** Question 6. What a flag does. */
export function capstoneQ06(rng) {
  const [id, flag, text] = rng.pick(capstoneQ06Flags);
  const others = rng.shuffle(capstoneQ06Flags.filter((row) => row[0] !== id)).slice(0, 3);
  return {
    id: "capstone-q06", concept: "Reading a command line", fromEpisode: 9, format: "choice",
    prompt: `In a llama.cpp command line, what does ${flag} set?`, answer: id,
    options: rng.shuffle([[id, flag, text], ...others].map(([key, f, t]) => ({ id: key, text: t, why: key === id ? "Right." : `No: that is ${f}.` }))),
    explain: `${flag}: ${text.charAt(0).toLowerCase()}${text.slice(1)}.`,
  };
}

/** Question 7. A switched-off sampler. */
export function capstoneQ07(rng) {
  return {
    id: "capstone-q07", concept: "Samplers switched off", fromEpisode: 5, format: "choice",
    prompt: "A card recommends MinP=0. What does min-p do at 0?", answer: "off",
    options: rng.shuffle([
      { id: "off", text: "Nothing: a threshold of 0 removes no tokens", why: "Right: min-p cuts tokens below a share of the top one; 0 cuts none." },
      { id: "greedy", text: "It keeps only the top token", why: "No: that would be a threshold of 1." },
      { id: "all", text: "It removes every token", why: "No: the top token always survives min-p." },
      { id: "temp", text: "It sets the temperature to 0", why: "No: temperature is a separate setting." },
    ]),
    explain: "Episode 5: min-p keeps tokens whose probability is at least min-p × the top token's. At 0, every token passes.",
  };
}

/** Question 8. Decoding A3B. */
export function capstoneQ08(rng) {
  const total = rng.pick([16, 21, 30, 35, 80]);
  const active = rng.pick([3, 6, 12]);
  return {
    id: "capstone-q08", concept: "Reading a model name", fromEpisode: 10, format: "choice",
    prompt: `A model is named ${total}B-A${active}B. What does A${active}B mean?`, answer: "active",
    options: rng.shuffle([
      { id: "active", text: `${active}B parameters are active for each token`, why: "Right: a mixture of experts uses only part of itself per token." },
      { id: "adapter", text: `A ${active}B adapter is attached`, why: "No: adapters are not named this way." },
      { id: "experts", text: `It has ${active} experts`, why: "No: the B means billions of parameters." },
      { id: "quant", text: `It is quantised to ${active} bits`, why: "No: quantisation appears as Q in the file name." },
    ]),
    explain: `Episode 10: ${total}B in total sets the memory; ${active}B active sets the speed.`,
  };
}

/** Real file sizes from a real card (case file 2): Qwen3-8B GGUF, as read on the case bank's date. */
const capstoneQ09Files = [["Q8_0", 8.71], ["Q6_K_L", 7.03], ["Q6_K", 6.73], ["Q5_K_M", 5.85], ["Q4_K_M", 5.03], ["IQ4_XS", 4.56], ["Q3_K_L", 4.43], ["Q2_K", 3.28]];

/** Question 9. The largest file that leaves room. */
export function capstoneQ09(rng) {
  const card = rng.pick([6, 8, 10]);
  const fitting = capstoneQ09Files.filter(([, gb]) => gb <= card - 1);
  const [best] = fitting;
  const options = [best, ...rng.shuffle(capstoneQ09Files.filter((row) => row !== best)).slice(0, 3)];
  return {
    id: "capstone-q09", concept: "Choosing the file", fromEpisode: 9, format: "choice",
    prompt: `Your card has ${card} GB. You leave at least 1 GB for the KV cache and buffers. Which is the largest of these files you can use?`, answer: best[0],
    options: rng.shuffle(options.map(([quant, gb]) => ({
      id: quant, text: `${quant}, ${gb} GB`,
      why: quant === best[0] ? "Right." : gb > card - 1 ? `No: ${gb} GB leaves less than 1 GB.` : `It fits, but ${best[0]} at ${best[1]} GB is larger and better.`,
    }))),
    explain: `${card} − 1 = ${card - 1} GB at most. ${best[0]}, ${best[1]} GB, is the largest that fits.`,
  };
}
