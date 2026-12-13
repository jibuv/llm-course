/**
 * questions_a.js — episode 1 finale, questions 1 to 5: probability from
 * counts, contexts to count, the steps of a reply, training or inference,
 * and parameter ratios. Pure generators `(rng) => Question`.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";

const ep01QWords = ["mat", "rug", "floor", "bed", "sofa"];

/** Question 1. A next-word probability from counts. */
export function ep01Q01(rng) {
  const words = rng.shuffle(ep01QWords).slice(0, 3);
  const counts = words.map(() => rng.int(1, 12));
  const total = counts.reduce((s, c) => s + c, 0);
  const k = rng.int(0, 2);
  const p = counts[k] / total;
  return {
    id: "ep01-q01", concept: "Probability from counts", fromEpisode: 1, format: "numeric",
    prompt: `"sat on the" is followed by ${words.map((w, i) => `${w} ${counts[i]} times`).join(", ")}, and nothing else. What is P(${words[k]} | sat on the), to two decimals?`,
    answer: Number(p.toFixed(2)), tolerance: 0.006, unit: "",
    picture: { kind: "bars", title: "After \"sat on the\"", rows: words.map((w, i) => ({ label: w, value: counts[i], text: `${counts[i]}×` })) },
    explain: `Count of the whole sequence over count of the context: ${counts[k]} ÷ ${total} = ${formatFixed(p, 3)}.`,
  };
}

/** Question 2. How many contexts a count table must cover. */
export function ep01Q02(rng) {
  const vocab = rng.pick([10, 20, 50, 100, 1000]);
  const n = rng.pick([2, 3]);
  return {
    id: "ep01-q02", concept: "Why count tables explode", fromEpisode: 1, format: "numeric",
    prompt: `A vocabulary has ${formatThousands(vocab)} tokens. How many different ${n}-word contexts could a count table need?`,
    answer: vocab ** n, tolerance: 0, unit: "contexts",
    explain: `Each of the ${n} positions can hold any of ${formatThousands(vocab)} tokens: ${formatThousands(vocab)}^${n} = ${formatThousands(vocab ** n)}.`,
  };
}

/** Question 3. The steps of writing a reply, in order. */
export function ep01Q03(rng) {
  const items = [
    { id: "read", text: "The model reads the text so far" },
    { id: "probs", text: "It gives every token a probability" },
    { id: "pick", text: "One token is chosen" },
    { id: "append", text: "The token is added to the text" },
    { id: "again", text: "The model runs again on the longer text" },
  ];
  return {
    id: "ep01-q03", concept: "How a reply is built", fromEpisode: 1, format: "order",
    prompt: "Put the steps of writing a reply in order.",
    items: rng.shuffle(items), answer: items.map((i) => i.id),
    explain: "Read, give probabilities, choose one token, add it, run again: a reply is this loop, one token at a time.",
  };
}

const ep01Q04Cases = [
  ["You ask a chatbot a question.", "inference"],
  ["A lab spends weeks adjusting a model's parameters on a huge body of text.", "training"],
  ["You run a downloaded model on your laptop to summarise a letter.", "inference"],
  ["A company improves a model's parameters on its own documents.", "training"],
];

/** Question 4. Training or inference? */
export function ep01Q04(rng) {
  const [text, answer] = rng.pick(ep01Q04Cases);
  return {
    id: "ep01-q04", concept: "Training and inference", fromEpisode: 1, format: "choice",
    prompt: `${text} Is this training or inference?`, answer,
    options: rng.shuffle([
      { id: "training", text: "Training: the parameters change.", why: answer === "training" ? "Right: the parameters are being adjusted." : "Wrong: nothing here changes the parameters." },
      { id: "inference", text: "Inference: the parameters stay fixed.", why: answer === "inference" ? "Right: the model is only being used." : "Wrong: the parameters are being adjusted, so this is training." },
    ]),
    explain: "Training changes the parameters; inference uses them unchanged to produce probabilities.",
  };
}

/** Question 5. How many times bigger one model is than another. */
export function ep01Q05(rng) {
  const [small, big] = rng.pick([[7, 70], [8, 32], [3, 70], [14, 70], [1, 8]]);
  return {
    id: "ep01-q05", concept: "Reading parameter counts", fromEpisode: 1, format: "numeric",
    prompt: `How many times as many parameters does a ${big}B model have as a ${small}B model? Give one decimal if needed.`,
    answer: Number((big / small).toFixed(1)), tolerance: 0.051, unit: "times",
    explain: `${big} billion ÷ ${small} billion = ${formatFixed(big / small, 2)}.`,
  };
}
