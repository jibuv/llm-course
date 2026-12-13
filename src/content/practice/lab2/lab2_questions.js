/**
 * lab2_questions.js — Exercise 2's check: loss, gradients, one update, the
 * learning rate, and perplexity from a loss. Fresh numbers every sitting.
 */

import { formatFixed } from "../../../domain/format.js";

/** Question 1. Loss from a probability. */
export function lab2Q01(rng) {
  const p = rng.int(5, 95) / 100;
  const loss = -Math.log(p);
  return {
    id: "lab2-q01", concept: "Loss", fromEpisode: 3, format: "numeric",
    prompt: `The model gives the right next word a probability of ${formatFixed(p, 2)}. What is the loss, −ln p, to three decimals?`,
    answer: Number(loss.toFixed(3)), tolerance: 0.0015, unit: "",
    explain: `−ln ${formatFixed(p, 2)} = ${formatFixed(loss, 4)}. The lower p is, the bigger the loss.`,
  };
}

/** Question 2. Gradient for the right word's logit. */
export function lab2Q02(rng) {
  const p = rng.int(5, 95) / 100;
  return {
    id: "lab2-q02", concept: "Gradient of the loss", fromEpisode: 3, format: "numeric",
    prompt: `The right word has probability ${formatFixed(p, 2)}. What is the gradient of the loss for its logit (p − 1)?`,
    answer: Number((p - 1).toFixed(2)), tolerance: 0.006, unit: "",
    explain: `${formatFixed(p, 2)} − 1 = ${formatFixed(p - 1, 2)}. Negative, so training raises this logit.`,
  };
}

/** Question 3. Gradient for a wrong word's logit. */
export function lab2Q03(rng) {
  const right = rng.int(30, 80) / 100;
  const wrong = rng.int(1, Math.round((1 - right) * 100) - 1) / 100;
  return {
    id: "lab2-q03", concept: "Gradient of the loss", fromEpisode: 3, format: "numeric",
    prompt: `The right word has probability ${formatFixed(right, 2)}; a wrong word has ${formatFixed(wrong, 2)}. What is the gradient of the loss for the wrong word's logit?`,
    answer: wrong, tolerance: 0.006, unit: "",
    explain: `For a wrong word the gradient is just its probability, ${formatFixed(wrong, 2)}. Positive, so training lowers it.`,
  };
}

/** Question 4. One update. */
export function lab2Q04(rng) {
  const w = rng.int(-200, 200) / 100;
  const g = rng.int(-90, 90) / 100 || 0.25;
  const rate = rng.pick([0.1, 0.5, 1]);
  const next = w - rate * g;
  return {
    id: "lab2-q04", concept: "The update", fromEpisode: 3, format: "numeric",
    prompt: `A weight is ${formatFixed(w, 2)}, its gradient is ${formatFixed(g, 2)} and the learning rate is ${rate}. What is the weight after one step, to three decimals?`,
    answer: Number(next.toFixed(3)), tolerance: 0.0015, unit: "",
    explain: `new = old − rate × gradient = ${formatFixed(w, 2)} − ${rate} × (${formatFixed(g, 2)}) = ${formatFixed(next, 3)}.`,
  };
}

/** Question 5. A learning rate that is too large. */
export function lab2Q05(rng) {
  return {
    id: "lab2-q05", concept: "Learning rate", fromEpisode: 3, format: "choice",
    prompt: "The training loss jumps up and down and never settles, and sometimes grows. What is the most likely cause?", answer: "big",
    options: rng.shuffle([
      { id: "big", text: "The learning rate is too large: each step overshoots.", why: "Right: smaller steps would follow the slope down." },
      { id: "small", text: "The learning rate is too small.", why: "Wrong: a small rate makes the loss fall slowly but steadily." },
      { id: "data", text: "There is too much training data.", why: "Wrong: more data does not make the loss jump." },
      { id: "done", text: "The model has finished learning.", why: "Wrong: a finished model's loss is flat, not jumping." },
    ]),
    explain: "Each step moves the weights by rate × gradient. Too big a step jumps past the low point, so the loss bounces or grows.",
  };
}

/** Question 6. What a loss of 0 would mean. */
export function lab2Q06(rng) {
  return {
    id: "lab2-q06", concept: "Loss", fromEpisode: 3, format: "choice",
    prompt: "What would a loss of exactly 0 on one example mean?", answer: "one",
    options: rng.shuffle([
      { id: "one", text: "The model gave the right word a probability of 1.", why: "Right: −ln 1 = 0." },
      { id: "zero", text: "The model gave the right word a probability of 0.", why: "Wrong: −ln of a tiny p is huge, not 0." },
      { id: "half", text: "The model was unsure, 50 : 50.", why: "Wrong: −ln 0.5 is about 0.693." },
      { id: "nothing", text: "The model has not been trained yet.", why: "Wrong: an untrained model has a high loss." },
    ]),
    explain: "Loss = −ln p is 0 only when p = 1, and grows as p falls.",
  };
}

/** Question 7. Perplexity from an average loss. */
export function lab2Q07(rng) {
  const loss = rng.int(20, 300) / 100;
  const ppl = Math.exp(loss);
  return {
    id: "lab2-q07", concept: "Perplexity", fromEpisode: 5, format: "numeric",
    prompt: `A model's average loss on some text is ${formatFixed(loss, 2)}. What is its perplexity, e^loss, to two decimals?`,
    answer: Number(ppl.toFixed(2)), tolerance: 0.006, unit: "",
    explain: `e^${formatFixed(loss, 2)} = ${formatFixed(ppl, 3)}: as unsure as choosing among about ${Math.round(ppl)} equally likely words.`,
  };
}
