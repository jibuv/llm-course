/**
 * questions.js — episode 5 finale, questions 1 to 10: temperature, top-k,
 * top-p, min-p, repetition penalty, perplexity, greedy, bands and the seed.
 */

import { formatFixed } from "../../domain/format.js";

/**
 * Four probabilities, distinct, adding to 1, largest first.
 *
 * @returns {number[]} Probabilities (2 decimals).
 */
function ep05QProbs(rng) {
  for (;;) {
    const raw = [0, 1, 2, 3].map(() => rng.int(3, 60));
    const total = raw.reduce((a, b) => a + b, 0);
    const p = raw.map((x) => Math.round((x / total) * 100) / 100).sort((a, b) => b - a);
    p[0] = Math.round((1 - p[1] - p[2] - p[3]) * 100) / 100;
    if (p[0] > p[1] && p[1] > p[2] && p[2] > p[3] && p[3] > 0) return p;
  }
}
const ep05QWords = ["rug", "mat", "cat", "dog"];
const ep05QList = (p) => p.map((x, i) => `${ep05QWords[i]} ${formatFixed(x, 2)}`).join(", ");

/** Question 1. Softmax at a temperature. */
export function ep05Q01(rng) {
  const a = rng.int(10, 40) / 10;
  const b = rng.int(0, Math.round(a * 10) - 1) / 10;
  const t = rng.pick([0.5, 2]);
  const ea = Math.exp(a / t);
  const eb = Math.exp(b / t);
  return {
    id: "ep05-q01", concept: "Temperature", fromEpisode: 5, format: "numeric",
    prompt: `Two tokens have logits ${formatFixed(a, 1)} and ${formatFixed(b, 1)}. At temperature ${t}, what probability does the first get, to two decimals?`,
    answer: Number((ea / (ea + eb)).toFixed(2)), tolerance: 0.011, unit: "",
    picture: { kind: "vector", title: `Logits, before ÷ ${t}`, values: [a, b], places: 1, labels: ["first", "second"] },
    explain: `Divide by ${t}: ${formatFixed(a / t, 2)} and ${formatFixed(b / t, 2)}; e^ gives ${formatFixed(ea, 3)} and ${formatFixed(eb, 3)}; ${formatFixed(ea, 3)} ÷ ${formatFixed(ea + eb, 3)} = ${formatFixed(ea / (ea + eb), 3)}.`,
  };
}

/** Question 2. Top-k with renormalising. */
export function ep05Q02(rng) {
  const p = ep05QProbs(rng);
  return {
    id: "ep05-q02", concept: "Top-k", fromEpisode: 5, format: "numeric",
    prompt: `A model gives ${ep05QList(p)}. With top-k = 2, what probability does rug have after renormalising, to two decimals?`,
    answer: Number((p[0] / (p[0] + p[1])).toFixed(2)), tolerance: 0.011, unit: "",
    picture: { kind: "bars", title: "The model's list", max: 1, rows: p.map((x, i) => ({ label: ep05QWords[i], value: x, text: formatFixed(x, 2), tone: i < 2 ? "sun" : "muted" })) },
    explain: `Keep rug and mat: ${formatFixed(p[0], 2)} ÷ (${formatFixed(p[0], 2)} + ${formatFixed(p[1], 2)}) = ${formatFixed(p[0] / (p[0] + p[1]), 3)}.`,
  };
}

/** Question 3. Which tokens top-p keeps. */
export function ep05Q03(rng) {
  const p = ep05QProbs(rng);
  const th = rng.pick([0.5, 0.7, 0.8, 0.9]);
  let n = 0;
  let total = 0;
  while (total < th - 1e-9) { total += p[n]; n += 1; }
  const options = [1, 2, 3, 4].map((k) => ({ id: String(k), text: ep05QWords.slice(0, k).join(", "), why: k === n ? `Right: their total, ${formatFixed(p.slice(0, k).reduce((a, b) => a + b, 0), 2)}, is the first to reach ${th}.` : `Their total is ${formatFixed(p.slice(0, k).reduce((a, b) => a + b, 0), 2)}.` }));
  return {
    id: "ep05-q03", concept: "Top-p", fromEpisode: 5, format: "choice",
    prompt: `A model gives ${ep05QList(p)}. With top-p = ${th}, which tokens stay?`, answer: String(n), options,
    picture: { kind: "bars", title: "The model's list, most likely first", max: 1, rows: p.map((x, i) => ({ label: ep05QWords[i], value: x, text: formatFixed(x, 2) })) },
    explain: `Add the most likely tokens until the total reaches ${th}: ${ep05QWords.slice(0, n).join(", ")} (${formatFixed(total, 2)}).`,
  };
}

/** Question 4. The min-p cut-off. */
export function ep05Q04(rng) {
  const top = rng.int(30, 90) / 100;
  const ratio = rng.pick([0.05, 0.1, 0.2]);
  return {
    id: "ep05-q04", concept: "Min-p", fromEpisode: 5, format: "numeric",
    prompt: `The most likely token has probability ${formatFixed(top, 2)}. With min-p = ${ratio}, below what probability is a token removed? Give three decimals.`,
    answer: Number((top * ratio).toFixed(3)), tolerance: 0.0006, unit: "",
    explain: `The cut-off is min-p × the top probability: ${ratio} × ${formatFixed(top, 2)} = ${formatFixed(top * ratio, 3)}.`,
  };
}

/** Question 5. What min-p does when a model is sure. */
export function ep05Q05(rng) {
  return {
    id: "ep05-q05", concept: "How min-p adapts", fromEpisode: 5, format: "choice",
    prompt: "With min-p fixed, the model becomes much more sure of its top token. What happens to the number of tokens kept?",
    answer: "fewer",
    options: rng.shuffle([
      { id: "fewer", text: "Fewer are kept: the cut-off rises with the top probability.", why: "Right: the cut is a share of the top token's probability." },
      { id: "more", text: "More are kept.", why: "Wrong: a higher top probability raises the cut." },
      { id: "same", text: "Always the same number.", why: "Wrong: that describes top-k." },
      { id: "all", text: "All tokens are kept when the model is sure.", why: "Wrong: being sure removes more, not fewer." },
    ]),
    explain: "Min-p keeps tokens with at least min-p × the top probability, so it adapts to how confident the model is.",
  };
}

/** Question 6. A repetition penalty on a logit. */
export function ep05Q06(rng) {
  const z = rng.pick([-1, 1]) * rng.int(5, 40) / 10;
  const pen = rng.pick([1.1, 1.2, 1.3, 1.5]);
  const after = z > 0 ? z / pen : z * pen;
  return {
    id: "ep05-q06", concept: "Repetition penalty", fromEpisode: 5, format: "numeric",
    prompt: `A token already in the text has logit ${formatFixed(z, 1)}. With a repetition penalty of ${pen}, what is its logit afterwards, to two decimals?`,
    answer: Number(after.toFixed(2)), tolerance: 0.006, unit: "",
    explain: z > 0 ? `A positive logit is divided: ${formatFixed(z, 1)} ÷ ${pen} = ${formatFixed(after, 3)}.` : `A negative logit is multiplied: ${formatFixed(z, 1)} × ${pen} = ${formatFixed(after, 3)}.`,
  };
}

/** Question 7. Perplexity from probabilities. */
export function ep05Q07(rng) {
  const p = [0, 1, 2].map(() => rng.int(20, 95) / 100);
  const mean = p.reduce((s, x) => s - Math.log(x), 0) / 3;
  return {
    id: "ep05-q07", concept: "Perplexity", fromEpisode: 5, format: "numeric",
    prompt: `A model gives the three tokens of a text probabilities ${p.map((x) => formatFixed(x, 2)).join(", ")}. What is its perplexity on the text, to two decimals?`,
    answer: Number(Math.exp(mean).toFixed(2)), tolerance: 0.011, unit: "",
    explain: `−ln p: ${p.map((x) => formatFixed(-Math.log(x), 3)).join(", ")}; mean ${formatFixed(mean, 3)}; e^${formatFixed(mean, 3)} = ${formatFixed(Math.exp(mean), 3)}.`,
  };
}

/** Question 8. What greedy decoding picks. */
export function ep05Q08(rng) {
  const p = ep05QProbs(rng);
  const order = rng.shuffle([0, 1, 2, 3]);
  return {
    id: "ep05-q08", concept: "Greedy decoding", fromEpisode: 5, format: "choice",
    prompt: `A model gives ${order.map((i) => `${ep05QWords[i]} ${formatFixed(p[i], 2)}`).join(", ")}. What does greedy decoding write?`,
    answer: "rug",
    options: order.map((i) => ({ id: ep05QWords[i], text: ep05QWords[i], why: i === 0 ? "Right: greedy always takes the most likely token." : "Greedy never takes a less likely token." })),
    explain: "Greedy decoding takes the most likely token every time: no randomness at all.",
  };
}

/** Question 9. Which band a random number lands in. */
export function ep05Q09(rng) {
  const p = ep05QProbs(rng);
  const edges = p.map((_, i) => p.slice(0, i + 1).reduce((a, b) => a + b, 0));
  let r;
  let k;
  do {
    r = rng.int(1, 99) / 100;
    k = edges.findIndex((e) => r < e - 1e-9);
  } while (k < 0 || edges.some((e) => Math.abs(e - r) < 0.02));
  return {
    id: "ep05-q09", concept: "Sampling with a random number", fromEpisode: 5, format: "choice",
    prompt: `A model gives ${ep05QList(p)}, laid end to end in that order from 0 to 1. The random number is ${formatFixed(r, 2)}. Which token is chosen?`,
    answer: ep05QWords[k],
    options: ep05QWords.map((w, i) => ({ id: w, text: w, why: `${w}'s band runs from ${formatFixed(i ? edges[i - 1] : 0, 2)} to ${formatFixed(edges[i], 2)}.` })),
    explain: `The bands end at ${edges.map((e) => formatFixed(e, 2)).join(", ")}; ${formatFixed(r, 2)} falls in ${ep05QWords[k]}'s band.`,
  };
}

/** Question 10. Two true statements about the seed and temperature. */
export function ep05Q10(rng) {
  const right = rng.shuffle([["seed", "The same seed and settings give the same sampled reply."], ["low", "Lowering the temperature makes the most likely token more likely."], ["greedy", "Greedy decoding gives the same reply whatever the seed."]]).slice(0, 2);
  const wrong = rng.shuffle([["high", "A temperature above 1 makes the top token more likely.", "It flattens the probabilities."], ["seedq", "A different seed changes the model's probabilities.", "The seed only changes the random spins."], ["order", "The order in which samplers run never matters.", "Each changes what the next one sees."]]);
  return {
    id: "ep05-q10", concept: "Seed and temperature", fromEpisode: 5, format: "multiSelect",
    prompt: "Select the two true statements.", answer: right.map(([id]) => id),
    options: rng.shuffle([...right.map(([id, text]) => ({ id, text, why: "True." })), ...wrong.map(([id, text, why]) => ({ id, text, why: `False: ${why}` }))]),
    explain: right.map(([, t]) => t).join(" "),
  };
}
