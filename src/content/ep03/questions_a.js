/**
 * questions_a.js — episode 3 finale, questions 1 to 5: a neuron's output, an
 * entry of a matrix product, softmax, cross-entropy and a gradient step.
 */

import { formatFixed } from "../../domain/format.js";

/**
 * A number with one decimal between lo and hi tenths.
 *
 * @returns {number} The number.
 */
function ep03QTenth(rng, lo, hi) {
  return rng.int(lo, hi) / 10;
}

/** Question 1. A neuron: dot product, bias, ReLU. */
export function ep03Q01(rng) {
  const x = [0, 1, 2].map(() => ep03QTenth(rng, -9, 9));
  const w = [0, 1, 2].map(() => ep03QTenth(rng, -9, 9));
  const b = ep03QTenth(rng, -9, 9);
  const z = x.reduce((s, v, i) => s + v * w[i], 0) + b;
  const out = Math.max(0, z);
  return {
    id: "ep03-q01", concept: "A neuron's output", fromEpisode: 3, format: "numeric",
    prompt: `A neuron has inputs [${x.map((v) => formatFixed(v, 1)).join(", ")}], weights [${w.map((v) => formatFixed(v, 1)).join(", ")}] and bias ${formatFixed(b, 1)}. It uses ReLU. What is its output, to two decimals?`,
    answer: Number(out.toFixed(2)), tolerance: 0.006, unit: "",
    picture: { kind: "table", title: `Bias ${formatFixed(b, 1)}, then ReLU`, header: ["", "1", "2", "3"], rows: [["input", ...x.map((v) => formatFixed(v, 1))], ["weight", ...w.map((v) => formatFixed(v, 1))]] },
    explain: `z = ${x.map((v, i) => `${formatFixed(v, 1)} × ${formatFixed(w[i], 1)}`).join(" + ")} + ${formatFixed(b, 1)} = ${formatFixed(z, 2)}; ReLU gives ${formatFixed(out, 2)}.`,
  };
}

/** Question 2. One entry of a row vector times a matrix. */
export function ep03Q02(rng) {
  const x = [0, 1, 2].map(() => rng.int(-3, 4));
  const W = [0, 1, 2].map(() => [0, 1].map(() => rng.int(-3, 4)));
  const col = rng.int(0, 1);
  const value = x.reduce((s, v, i) => s + v * W[i][col], 0);
  return {
    id: "ep03-q02", concept: "Matrix multiplication", fromEpisode: 3, format: "numeric",
    prompt: `x = [${x.join(", ")}] and W has rows ${W.map((r) => `[${r.join(", ")}]`).join(", ")}. What is entry ${col + 1} of x W?`,
    answer: value, tolerance: 0, unit: "",
    explain: `Entry ${col + 1} is x · column ${col + 1}: ${x.map((v, i) => `${v} × ${W[i][col]}`).join(" + ")} = ${value}.`,
  };
}

/** Question 3. Softmax of three logits. */
export function ep03Q03(rng) {
  const z = [0, 1, 2].map(() => rng.int(-10, 30) / 10);
  const e = z.map((v) => Math.exp(v));
  const total = e.reduce((s, v) => s + v, 0);
  const k = rng.int(0, 2);
  const p = e[k] / total;
  return {
    id: "ep03-q03", concept: "Softmax", fromEpisode: 3, format: "numeric",
    prompt: `Three tokens have logits ${z.map((v) => formatFixed(v, 1)).join(", ")}. What probability does softmax give token ${k + 1}, to two decimals?`,
    answer: Number(p.toFixed(2)), tolerance: 0.011, unit: "",
    picture: { kind: "vector", title: "Logits", values: z, places: 1, labels: ["token 1", "token 2", "token 3"] },
    explain: `e^z: ${e.map((v) => formatFixed(v, 3)).join(", ")}; total ${formatFixed(total, 3)}; ${formatFixed(e[k], 3)} ÷ ${formatFixed(total, 3)} = ${formatFixed(p, 3)}.`,
  };
}

/** Question 4. Cross-entropy for one prediction. */
export function ep03Q04(rng) {
  const p = rng.int(5, 98) / 100;
  return {
    id: "ep03-q04", concept: "Cross-entropy", fromEpisode: 3, format: "numeric",
    prompt: `A model gives the right next token a probability of ${formatFixed(p, 2)}. What is the cross-entropy loss, to two decimals?`,
    answer: Number((-Math.log(p)).toFixed(2)), tolerance: 0.006, unit: "",
    explain: `Loss = −ln ${formatFixed(p, 2)} = ${formatFixed(-Math.log(p), 3)}.`,
  };
}

/** Question 5. One gradient-descent step on a logit. */
export function ep03Q05(rng) {
  const z = rng.int(-20, 60) / 10;
  const p = rng.int(5, 95) / 100;
  const right = rng.int(0, 1) === 1;
  const rate = rng.pick([0.5, 1, 2]);
  const g = p - (right ? 1 : 0);
  const zNew = z - rate * g;
  return {
    id: "ep03-q05", concept: "A gradient-descent step", fromEpisode: 3, format: "numeric",
    prompt: `A token has logit ${formatFixed(z, 1)} and probability ${formatFixed(p, 2)}; it ${right ? "is" : "is not"} the right next token. With a learning rate of ${rate}, what is its logit after one step, to two decimals?`,
    answer: Number(zNew.toFixed(2)), tolerance: 0.006, unit: "",
    explain: `Gradient p − y = ${formatFixed(p, 2)} − ${right ? 1 : 0} = ${formatFixed(g, 2)}; new logit = ${formatFixed(z, 1)} − ${rate} × ${formatFixed(g, 2)} = ${formatFixed(zNew, 2)}.`,
  };
}
