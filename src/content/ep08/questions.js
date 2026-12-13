/**
 * questions.js — episode 8, questions 1 to 10: scale, integer, restored
 * value, largest error, bits per weight, file size, PTQ/QAT/QAD, the STE,
 * imatrix and which file format.
 */

import { formatFixed } from "../../domain/format.js";

const ep08Qmax = (bits) => 2 ** (bits - 1) - 1;

/** Question 1. The scale of a block. */
export function ep08Q01(rng) {
  const bits = rng.pick([4, 8]);
  const qmax = ep08Qmax(bits);
  const big = rng.int(50, 300) / 100;
  const scale = big / qmax;
  return {
    id: "ep08-q01", concept: "The scale", fromEpisode: 8, format: "numeric",
    prompt: `A block's largest weight (ignoring its sign) is ${formatFixed(big, 2)}. At ${bits} bits the integers run from −${qmax} to ${qmax}. What is the block's scale, to three decimals?`,
    answer: Number(scale.toFixed(3)), tolerance: 0.0015, unit: "",
    picture: { kind: "line", title: `${bits}-bit whole numbers`, min: -qmax, max: qmax, ticks: [-qmax, 0, qmax], places: 0, marks: [{ value: qmax, label: "largest |w| goes here", tone: "sun" }] },
    explain: `scale = largest ÷ ${qmax} = ${formatFixed(big, 2)} ÷ ${qmax} = ${formatFixed(scale, 4)}.`,
  };
}

function ep08Pair(rng) {
  const scale = rng.int(10, 50) / 100;
  let k;
  let w;
  do {
    k = rng.int(-7, 7);
    w = (k + rng.int(-40, 40) / 100) * scale;
  } while (Math.abs(Math.abs(w / scale - Math.round(w / scale)) - 0.5) < 0.05 || Math.abs(w / scale) > 7);
  return { scale, w: Number(w.toFixed(2)) };
}

/** Question 2. The stored integer. */
export function ep08Q02(rng) {
  const { scale, w } = ep08Pair(rng);
  const n = Math.round(w / scale);
  return {
    id: "ep08-q02", concept: "Rounding to the grid", fromEpisode: 8, format: "numeric",
    prompt: `A 4-bit block has scale ${formatFixed(scale, 2)}. Which integer is stored for the weight ${formatFixed(w, 2)}?`,
    answer: n, tolerance: 0, unit: "",
    explain: `${formatFixed(w, 2)} ÷ ${formatFixed(scale, 2)} = ${formatFixed(w / scale, 3)}, which rounds to ${n}.`,
  };
}

/** Question 3. The restored value. */
export function ep08Q03(rng) {
  const scale = rng.int(10, 50) / 100;
  const n = rng.pick([-7, -5, -3, -2, -1, 1, 2, 3, 4, 6, 7]);
  return {
    id: "ep08-q03", concept: "Restoring a weight", fromEpisode: 8, format: "numeric",
    prompt: `A block's scale is ${formatFixed(scale, 2)} and a weight is stored as the integer ${n}. What value does the model use for it?`,
    answer: Number((n * scale).toFixed(2)), tolerance: 0.006, unit: "",
    explain: `integer × scale = ${n} × ${formatFixed(scale, 2)} = ${formatFixed(n * scale, 2)}.`,
  };
}

/** Question 4. The largest possible rounding error. */
export function ep08Q04(rng) {
  const scale = rng.int(10, 60) / 100;
  return {
    id: "ep08-q04", concept: "Rounding error", fromEpisode: 8, format: "numeric",
    prompt: `A block's scale is ${formatFixed(scale, 2)}. What is the largest amount any weight in it can move when rounded, to three decimals?`,
    answer: Number((scale / 2).toFixed(3)), tolerance: 0.0015, unit: "",
    explain: `The ticks are ${formatFixed(scale, 2)} apart, so the nearest one is never more than half a step away: ${formatFixed(scale, 2)} ÷ 2 = ${formatFixed(scale / 2, 3)}.`,
  };
}

/** Question 5. Bits per weight with the scale. */
export function ep08Q05(rng) {
  const bits = rng.pick([2, 3, 4, 5, 6, 8]);
  const block = rng.pick([16, 32, 64]);
  const bpw = bits + 16 / block;
  return {
    id: "ep08-q05", concept: "Bits per weight", fromEpisode: 8, format: "numeric",
    prompt: `Weights are stored in ${bits} bits, in blocks of ${block} that share one 16-bit scale. How many bits per weight is that on average, to three decimals?`,
    answer: Number(bpw.toFixed(3)), tolerance: 0.0015, unit: "bits",
    explain: `${bits} + 16 ÷ ${block} = ${bits} + ${formatFixed(16 / block, 3)} = ${formatFixed(bpw, 3)}.`,
  };
}

/** Question 6. File size from bits per weight. */
export function ep08Q06(rng) {
  const billions = rng.pick([1, 3, 7, 8, 14, 32, 70]);
  const bpw = rng.pick([4.5, 4.85, 5.5, 6.56, 8.5, 16]);
  const gb = (billions * bpw) / 8;
  return {
    id: "ep08-q06", concept: "File size", fromEpisode: 8, format: "numeric",
    prompt: `A model has ${billions} billion parameters stored at ${bpw} bits per weight. About how many GB do the weights take, to one decimal? (1 GB = a billion bytes.)`,
    answer: Number(gb.toFixed(1)), tolerance: 0.051, unit: "GB",
    picture: { kind: "table", title: "What the file holds", header: ["parameters", "bits each", "bits a byte"], rows: [[`${billions} billion`, bpw, 8]] },
    explain: `${billions} billion × ${bpw} bits ÷ 8 bits a byte = ${formatFixed(gb, 2)} billion bytes, about ${formatFixed(gb, 1)} GB.`,
  };
}

const ep08Q07Rows = [
  ["ptq", "PTQ", "A finished model is rounded once, with no further training."],
  ["qat", "QAT", "Training continues with the rounding switched on, so the weights adapt to the grid."],
  ["qad", "QAD", "The rounded model is trained to copy the original model's probabilities."],
];

/** Question 7. PTQ, QAT or QAD. */
export function ep08Q07(rng) {
  const [id, , text] = rng.pick(ep08Q07Rows);
  return {
    id: "ep08-q07", concept: "PTQ, QAT and QAD", fromEpisode: 8, format: "choice",
    prompt: `${text} Which method is this?`, answer: id,
    options: rng.shuffle(ep08Q07Rows.map(([k, name, t]) => ({ id: k, text: name, why: k === id ? "Right." : `No: ${name} means: ${t}` }))),
    explain: `${ep08Q07Rows.find((r) => r[0] === id)[1]}: ${text}`,
  };
}

/** Question 8. Why the straight-through estimator. */
export function ep08Q08(rng) {
  return {
    id: "ep08-q08", concept: "Straight-through estimator", fromEpisode: 8, format: "choice",
    prompt: "Why does quantisation-aware training need the straight-through estimator?", answer: "flat",
    options: rng.shuffle([
      { id: "flat", text: "Rounding is flat almost everywhere, so its slope, and every gradient through it, is 0.", why: "Right: the STE pretends the slope is 1 so learning can continue." },
      { id: "slow", text: "Rounding is too slow to do on every step.", why: "Wrong: rounding is cheap; the problem is its slope." },
      { id: "size", text: "It makes the file smaller.", why: "Wrong: the file size comes from the bits, not the training method." },
      { id: "kl", text: "It measures the KL divergence from the original.", why: "Wrong: that is what QAD trains on; the STE is about gradients." },
    ]),
    explain: "A staircase has slope 0 on every step. The straight-through estimator rounds on the way forward and treats rounding as slope 1 on the way back.",
  };
}

/** Question 9. What an imatrix does. */
export function ep08Q09(rng) {
  return {
    id: "ep08-q09", concept: "imatrix", fromEpisode: 8, format: "choice",
    prompt: "What does an importance matrix (imatrix) change when a model is quantised?", answer: "scales",
    options: rng.shuffle([
      { id: "scales", text: "It picks scales that keep the most-used parts of the weights most accurate.", why: "Right: same bits, smaller error where it matters." },
      { id: "bits", text: "It stores the important weights in more bits.", why: "Wrong: every weight keeps the same number of bits." },
      { id: "train", text: "It retrains the model on sample text.", why: "Wrong: sample text is only run through to measure use; nothing is trained." },
      { id: "remove", text: "It deletes weights that are rarely used.", why: "Wrong: nothing is deleted." },
    ]),
    explain: "Sample text shows how strongly each input is used. Rounding then favours accuracy on the busy ones, at no extra size.",
  };
}

const ep08Q10Rows = [
  ["gguf", "You want to run a quantised model on an ordinary laptop's CPU, in one self-contained file."],
  ["safe", "You want the original 16-bit weights to fine-tune them."],
  ["exl2", "You have an NVIDIA graphics card and want a quantised model that runs fast on it alone."],
  ["mlx", "You want a format made for Apple's own chips on a Mac."],
];

/** Question 10. Which format. */
export function ep08Q10(rng) {
  const [id, text] = rng.pick(ep08Q10Rows);
  const names = { gguf: "GGUF", safe: "safetensors", exl2: "EXL2", mlx: "MLX" };
  return {
    id: "ep08-q10", concept: "File formats", fromEpisode: 8, format: "choice",
    prompt: `${text} Which format fits best?`, answer: id,
    options: rng.shuffle(Object.keys(names).map((k) => ({ id: k, text: names[k], why: k === id ? "Right." : `No: ${names[k]} fits this: ${ep08Q10Rows.find((r) => r[0] === k)[1]}` }))),
    explain: `${names[id]}. ${text}`,
  };
}
