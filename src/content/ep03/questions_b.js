/**
 * questions_b.js — episode 3 finale, questions 6 to 10: ReLU, the chain rule,
 * why activations, a layer's parameters, and the order of a training step.
 */

import { formatThousands } from "../../domain/format.js";

/** Question 6. What ReLU does to a value. */
export function ep03Q06(rng) {
  const z = rng.pick([-2.4, -0.7, -0.1, 0.3, 1.8]);
  const out = Math.max(0, z);
  const label = (v) => String(v).replace("-", "−");
  return {
    id: "ep03-q06", concept: "ReLU", fromEpisode: 3, format: "choice",
    prompt: `A neuron's value before its activation is ${label(z)}. What does ReLU output?`,
    answer: "a",
    options: rng.shuffle([
      { id: "a", text: label(out), why: "Right: ReLU keeps positive numbers and turns negatives into zero." },
      { id: "b", text: label(Math.abs(z) === out ? -out : Math.abs(z)), why: "Wrong: ReLU does not flip signs." },
      { id: "c", text: "1", why: "Wrong: ReLU does not squash values to 1." },
    ].filter((o, i, all) => all.findIndex((x) => x.text === o.text) === i)),
    explain: `ReLU(z) = max(0, z) = ${label(out)}.`,
  };
}

/** Question 7. The chain rule through two links. */
export function ep03Q07(rng) {
  const a = rng.int(2, 6);
  const b = rng.int(-4, 5) || 3;
  const c = rng.int(1, 4);
  return {
    id: "ep03-q07", concept: "The chain rule", fromEpisode: 3, format: "numeric",
    prompt: `u = ${a}x + ${c} and L = ${b}u. By the chain rule, what is dL/dx?`,
    answer: a * b, tolerance: 0, unit: "",
    explain: `dL/dx = dL/du × du/dx = ${b} × ${a} = ${a * b}.`,
  };
}

/** Question 8. Why an activation function. */
export function ep03Q08(rng) {
  return {
    id: "ep03-q08", concept: "Why activation functions", fromEpisode: 3, format: "choice",
    prompt: "Why does a neural network need an activation function such as ReLU between its layers?",
    answer: "collapse",
    options: rng.shuffle([
      { id: "collapse", text: "Without it, stacked layers multiply out into one layer and can do no more than one.", why: "Right: the bend is what makes depth worth having." },
      { id: "speed", text: "It makes the arithmetic faster.", why: "Wrong: it adds a little work; it is there for what it allows." },
      { id: "probs", text: "It turns the scores into probabilities.", why: "Wrong: that is softmax, at the very end." },
      { id: "size", text: "It reduces the number of parameters.", why: "Wrong: ReLU has no parameters and removes none." },
    ]),
    explain: "A layer is a matrix multiplication; two in a row are just another matrix. The activation's bend stops them collapsing.",
  };
}

/** Question 9. Parameters in one layer. */
export function ep03Q09(rng) {
  const inputs = rng.pick([4, 64, 512, 4096]);
  const outputs = rng.pick([8, 128, 1024, 11008]);
  const n = inputs * outputs + outputs;
  return {
    id: "ep03-q09", concept: "Counting a layer's parameters", fromEpisode: 3, format: "numeric",
    prompt: `A layer takes ${formatThousands(inputs)} numbers in and gives ${formatThousands(outputs)} out, with a bias per output. How many parameters does it have?`,
    answer: n, tolerance: 0, unit: "parameters",
    explain: `Weights ${formatThousands(inputs)} × ${formatThousands(outputs)} = ${formatThousands(inputs * outputs)}, plus ${formatThousands(outputs)} biases = ${formatThousands(n)}.`,
  };
}

/** Question 10. The order of one training step. */
export function ep03Q10(rng) {
  const items = [
    { id: "run", text: "Run the model on the training text" },
    { id: "loss", text: "Measure the loss" },
    { id: "grad", text: "Backpropagate to find every gradient" },
    { id: "nudge", text: "Move every weight against its gradient" },
  ];
  return {
    id: "ep03-q10", concept: "One training step", fromEpisode: 3, format: "order",
    prompt: "Put one training step in order.", items: rng.shuffle(items), answer: items.map((i) => i.id),
    explain: "Predict, measure the loss, backpropagate, update: then repeat.",
  };
}
