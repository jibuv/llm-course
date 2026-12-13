/**
 * questions_b.js — episode 1 finale, questions 6 to 10: open weights and API
 * models, the zero problem, a table of counts, a wrong division, and how many
 * runs a reply takes.
 */

import { formatFixed } from "../../domain/format.js";

const ep01Q06True = [
  ["file", "An open-weights model is a file you can download and run yourself."],
  ["leaves", "With an API model, your text is sent to the provider's servers."],
  ["offline", "An open-weights model can work with no internet connection."],
];
const ep01Q06False = [
  ["noparams", "An open-weights model has no parameters.", "It is exactly a file of parameters."],
  ["apiown", "An API model runs on your own graphics card.", "It runs on the provider's machines."],
  ["better", "Open-weights models are always better than API models.", "Neither kind is always better; it depends on the model and the task."],
  ["nohardware", "Open weights need no hardware of your own.", "You must supply the machine that runs them."],
];

/** Question 6. Two true statements about open weights and APIs. */
export function ep01Q06(rng) {
  const right = rng.shuffle(ep01Q06True).slice(0, 2);
  const wrong = rng.shuffle(ep01Q06False).slice(0, 3);
  return {
    id: "ep01-q06", concept: "Open weights and API models", fromEpisode: 1, format: "multiSelect",
    prompt: "Select the two true statements.", answer: right.map(([id]) => id),
    options: rng.shuffle([...right.map(([id, text]) => ({ id, text, why: "True." })),
      ...wrong.map(([id, text, why]) => ({ id, text, why: `False: ${why}` }))]),
    explain: right.map(([, t]) => t).join(" "),
  };
}

/** Question 7. What a count table says about an unseen sequence. */
export function ep01Q07(rng) {
  const word = rng.pick(["sofa", "dog", "roof", "chair"]);
  return {
    id: "ep01-q07", concept: "The zero problem", fromEpisode: 1, format: "choice",
    prompt: `"sat on the ${word}" never appears in a model's counts. What probability does the count table give ${word} after "sat on the"?`,
    answer: "zero",
    options: rng.shuffle([
      { id: "zero", text: "Exactly zero.", why: "Right: no count, no probability, however sensible the sentence." },
      { id: "small", text: "A small number, because it is a sensible sentence.", why: "Wrong: a count table knows nothing it has not counted." },
      { id: "average", text: "The average of the other words' probabilities.", why: "Wrong: there is no averaging; the count is simply zero." },
      { id: "one", text: "One, because it has never been ruled out.", why: "Wrong: probabilities come only from counts in this method." },
    ]),
    explain: "A count table gives zero to every sequence it never saw. A neural model never gives exactly zero.",
  };
}

/** Question 8. Fill in a probability in a table of counts. */
export function ep01Q08(rng) {
  const counts = { mat: rng.int(2, 9), rug: rng.int(1, 6), bed: rng.int(1, 5) };
  const total = counts.mat + counts.rug + counts.bed;
  const ask = rng.pick(Object.keys(counts));
  return {
    id: "ep01-q08", concept: "From counts to probabilities", fromEpisode: 1, format: "table",
    prompt: `The words after "on the", counted. Fill in P(${ask} | on the), to two decimals.`,
    rows: [
      ...Object.entries(counts).map(([w, c]) => ({ id: `c-${w}`, label: `count: on the ${w}`, value: c })),
      { id: "total", label: "count: on the", value: total },
      { id: "p", label: `P(${ask} | on the)`, value: null },
    ],
    answer: { p: Number((counts[ask] / total).toFixed(2)) }, tolerance: 0.006,
    explain: `${counts[ask]} ÷ ${total} = ${formatFixed(counts[ask] / total, 3)}.`,
  };
}

/** Question 9. A working with the wrong denominator. */
export function ep01Q09(rng) {
  const onThe = rng.int(5, 9);
  const mat = rng.int(2, onThe - 1);
  const the = onThe + rng.int(6, 14);
  return {
    id: "ep01-q09", concept: "Choosing the context to count", fromEpisode: 1, format: "spotError",
    prompt: "Which line of this working goes wrong?",
    lines: [
      { id: "a", text: `"the" appears ${the} times; "on the" appears ${onThe} times.` },
      { id: "b", text: `"on the mat" appears ${mat} times.` },
      { id: "c", text: `P(mat | on the) = ${mat} ÷ ${the} = ${formatFixed(mat / the, 2)}` },
      { id: "d", text: "So mat is the most likely word after \"on the\" in these counts." },
    ],
    answer: "c",
    explain: `Divide by how often the context "on the" appears, not "the": ${mat} ÷ ${onThe} = ${formatFixed(mat / onThe, 2)}.`,
  };
}

/** Question 10. Runs of the model needed for a reply. */
export function ep01Q10(rng) {
  const tokens = rng.int(12, 400);
  return {
    id: "ep01-q10", concept: "A reply, token by token", fromEpisode: 1, format: "numeric",
    prompt: `A reply is ${tokens} tokens long. How many times does the model run to write it, one step per token?`,
    answer: tokens, tolerance: 0, unit: "runs",
    explain: `One run per token: ${tokens} tokens need ${tokens} runs, each on the text so far.`,
  };
}
