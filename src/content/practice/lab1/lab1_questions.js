/**
 * lab1_questions.js — Exercise 1's check: dot product, scaling, softmax,
 * mixing values, and why each step is there. Fresh numbers every sitting.
 */

import { formatFixed } from "../../../domain/format.js";

const lab1R = (rng, lo, hi) => rng.int(lo, hi) / 10;

/** Question 1. A dot product. */
export function lab1Q01(rng) {
  const q = [lab1R(rng, -25, 25), lab1R(rng, -25, 25)];
  const k = [lab1R(rng, -25, 25), lab1R(rng, -25, 25)];
  const dot = q[0] * k[0] + q[1] * k[1];
  return {
    id: "lab1-q01", concept: "Dot product", fromEpisode: 4, format: "numeric",
    prompt: `q = [${q.map((x) => formatFixed(x, 1)).join(", ")}] and k = [${k.map((x) => formatFixed(x, 1)).join(", ")}]. What is q · k, to two decimals?`,
    answer: Number(dot.toFixed(2)), tolerance: 0.006, unit: "",
    explain: `${formatFixed(q[0], 1)} × ${formatFixed(k[0], 1)} + ${formatFixed(q[1], 1)} × ${formatFixed(k[1], 1)} = ${formatFixed(q[0] * k[0], 2)} + ${formatFixed(q[1] * k[1], 2)} = ${formatFixed(dot, 2)}.`,
  };
}

/** Question 2. Scaling by √d_head. */
export function lab1Q02(rng) {
  const d = rng.pick([4, 16, 64, 128]);
  const dot = rng.int(10, 300) / 10;
  const s = dot / Math.sqrt(d);
  return {
    id: "lab1-q02", concept: "Scaled scores", fromEpisode: 4, format: "numeric",
    prompt: `A head has d_head = ${d}. A query and key have q · k = ${formatFixed(dot, 1)}. What is the attention score, to two decimals?`,
    answer: Number(s.toFixed(2)), tolerance: 0.006, unit: "",
    explain: `√${d} = ${formatFixed(Math.sqrt(d), 3)}, so ${formatFixed(dot, 1)} ÷ ${formatFixed(Math.sqrt(d), 3)} = ${formatFixed(s, 3)}.`,
  };
}

/** Question 3. One softmax weight. */
export function lab1Q03(rng) {
  const s = [rng.int(-20, 30) / 10, rng.int(-20, 30) / 10, rng.int(-20, 30) / 10];
  const e = s.map(Math.exp);
  const total = e[0] + e[1] + e[2];
  const w = e[0] / total;
  return {
    id: "lab1-q03", concept: "Softmax", fromEpisode: 3, format: "numeric",
    prompt: `Three scores: ${s.map((x) => formatFixed(x, 1)).join(", ")}. What weight does softmax give the first, to three decimals?`,
    answer: Number(w.toFixed(3)), tolerance: 0.0015, unit: "",
    explain: `e^score: ${e.map((x) => formatFixed(x, 3)).join(", ")}; total ${formatFixed(total, 3)}. ${formatFixed(e[0], 3)} ÷ ${formatFixed(total, 3)} = ${formatFixed(w, 4)}.`,
  };
}

/** Question 4. Mixing values. */
export function lab1Q04(rng) {
  const a = rng.int(10, 80) / 100;
  const b = Number((1 - a).toFixed(2));
  const v = [rng.int(-30, 30) / 10, rng.int(-30, 30) / 10];
  const out = a * v[0] + b * v[1];
  return {
    id: "lab1-q04", concept: "Mixing values", fromEpisode: 4, format: "numeric",
    prompt: `Two words get attention weights ${formatFixed(a, 2)} and ${formatFixed(b, 2)}. Their values (one number each) are ${formatFixed(v[0], 1)} and ${formatFixed(v[1], 1)}. What is the output, to two decimals?`,
    answer: Number(out.toFixed(2)), tolerance: 0.006, unit: "",
    explain: `${formatFixed(a, 2)} × ${formatFixed(v[0], 1)} + ${formatFixed(b, 2)} × ${formatFixed(v[1], 1)} = ${formatFixed(out, 3)}.`,
  };
}

/** Question 5. Why divide by √d_head. */
export function lab1Q05(rng) {
  return {
    id: "lab1-q05", concept: "Scaled scores", fromEpisode: 4, format: "choice",
    prompt: "Why are attention scores divided by √d_head before softmax?", answer: "grow",
    options: rng.shuffle([
      { id: "grow", text: "Dot products grow with the head's width; dividing keeps softmax from putting all the weight on one word.", why: "Right: without it, wide heads would give extreme, near one-hot weights." },
      { id: "sum", text: "So that the scores add up to 1.", why: "Wrong: softmax makes the weights add up to 1, not the division." },
      { id: "neg", text: "To remove negative scores.", why: "Wrong: dividing by a positive number keeps the sign." },
      { id: "speed", text: "To make the calculation faster.", why: "Wrong: it is one extra division; it is there for the shape of the weights." },
    ]),
    explain: "A dot product adds d_head pairs, so it tends to grow with d_head. Dividing by √d_head keeps scores in a range where softmax still spreads some weight.",
  };
}

/** Question 6. The causal mask. */
export function lab1Q06(rng) {
  const p = rng.int(2, 6);
  return {
    id: "lab1-q06", concept: "Causal mask", fromEpisode: 4, format: "choice",
    prompt: `In a decoder, which positions can the word at position ${p} attend to? (Positions count from 0.)`, answer: "upto",
    options: rng.shuffle([
      { id: "upto", text: `Positions 0 to ${p}: itself and every earlier word.`, why: "Right: the mask hides every later word." },
      { id: "before", text: `Positions 0 to ${p - 1} only, never itself.`, why: "Wrong: a word may attend to itself." },
      { id: "all", text: "Every position in the text, earlier and later.", why: "Wrong: later words are masked, or the model could peek at the answer." },
      { id: "near", text: `Only positions ${p - 1} and ${p}.`, why: "Wrong: attention can reach any earlier word, however far back." },
    ]),
    explain: `The causal mask sets every score for a later position to −∞, so its weight is 0. Position ${p} sees 0 to ${p}.`,
  };
}

/** Question 7. Order of the moves. */
export function lab1Q07(rng) {
  const steps = ["Multiply q by each key (dot product)", "Divide by √d_head", "Softmax the scores into weights", "Add up weight × value"];
  return {
    id: "lab1-q07", concept: "Attention, step by step", fromEpisode: 4, format: "order",
    prompt: "Put the four moves of one attention head in order.",
    items: rng.shuffle(steps.map((text, i) => ({ id: `m${i}`, text }))),
    answer: steps.map((_, i) => `m${i}`),
    explain: "Scores first (dot product, then scale), then weights (softmax), then the mix of values.",
  };
}
