/**
 * questions.js — episode 13, questions 1 to 10: reading order, where the
 * evidence lives, ablation tables, baselines, standard error, gap or noise,
 * release-note questions, cherry-picking, single runs and limitations.
 */

import { formatFixed } from "../../domain/format.js";

/** Question 1. The order to read a paper in. */
export function ep13Q01(rng) {
  const items = [
    { id: "abstract", text: "the abstract" },
    { id: "figures", text: "the figures and tables" },
    { id: "method", text: "the method" },
    { id: "ablations", text: "the ablations" },
    { id: "limits", text: "the limitations" },
  ];
  return {
    id: "ep13-q01", concept: "Reading a paper", fromEpisode: 13, format: "order",
    prompt: "Put these parts of a paper in the order a careful reader takes them.",
    items: rng.shuffle(items), answer: items.map((i) => i.id),
    explain: "Claims first (abstract), then the evidence at a glance (figures), what was done (method), which part mattered (ablations) and where the claims stop (limitations).",
  };
}

const ep13Q02Rows = [
  ["ablation", "Removing the new layer is what made the scores drop."],
  ["method", "The model was trained for 3 epochs on 2 billion tokens."],
  ["limits", "The results only hold for English text."],
  ["abstract", "A one-paragraph summary of what was built and claimed."],
];

/** Question 2. Where a statement belongs. */
export function ep13Q02(rng) {
  const [id, text] = rng.pick(ep13Q02Rows);
  const names = { ablation: "the ablations", method: "the method", limits: "the limitations", abstract: "the abstract" };
  return {
    id: "ep13-q02", concept: "Parts of a paper", fromEpisode: 13, format: "choice",
    prompt: `"${text}" In which part of a paper would you expect this?`, answer: id,
    options: rng.shuffle(Object.keys(names).map((k) => ({ id: k, text: names[k], why: k === id ? "Right." : `No: ${names[k]} would say something like: "${ep13Q02Rows.find((r) => r[0] === k)[1]}"` }))),
    explain: `It belongs in ${names[id]}.`,
  };
}

/** Question 3. Which part an ablation table shows matters most. */
export function ep13Q03(rng) {
  const base = rng.int(30, 80) / 100;
  const parts = rng.shuffle(["part A", "part B", "part C"]);
  const losses = rng.shuffle([rng.int(90, 150), rng.int(160, 250), rng.int(260, 400)]).map((x) => x / 100);
  const worst = parts[losses.indexOf(Math.max(...losses))];
  const rows = parts.map((p, i) => `${p} off: ${formatFixed(losses[i], 2)}`).join("; ");
  return {
    id: "ep13-q03", concept: "Reading an ablation", fromEpisode: 13, format: "choice",
    prompt: `An ablation table: full model loss ${formatFixed(base, 2)}; ${rows}. Lower loss is better. Which part matters most?`, answer: worst,
    options: parts.map((p, i) => ({ id: p, text: p, why: p === worst ? "Right: removing it hurts most." : `No: without it the loss is ${formatFixed(losses[i], 2)}, a smaller rise.` })),
    explain: `Compare each row with the full model, ${formatFixed(base, 2)}. The biggest rise is ${worst}, to ${formatFixed(Math.max(...losses), 2)}.`,
  };
}

/** Question 4. How much of the gap a new method closes. */
export function ep13Q04(rng) {
  const original = rng.int(30, 60) / 100;
  const plain = original + rng.int(10, 40) / 100;
  const better = plain - (plain - original) * rng.int(20, 80) / 100;
  const shown = Number(better.toFixed(2));
  const pct = (100 * (plain - shown)) / (plain - original);
  return {
    id: "ep13-q04", concept: "Baselines", fromEpisode: 13, format: "numeric",
    prompt: `Original model: loss ${formatFixed(original, 2)}. Rounded the plain way: ${formatFixed(plain, 2)}. Rounded with a new trick: ${formatFixed(shown, 2)}. What percentage of the gap does the trick close? Give a whole number.`,
    answer: Math.round(pct), tolerance: 1, unit: "%",
    picture: { kind: "bars", title: "Loss (lower is better)", rows: [{ label: "original", value: original, text: formatFixed(original, 2), tone: "right" }, { label: "plain", value: plain, text: formatFixed(plain, 2), tone: "wrong" }, { label: "new trick", value: shown, text: formatFixed(shown, 2) }] },
    explain: `Gap = ${formatFixed(plain, 2)} − ${formatFixed(original, 2)} = ${formatFixed(plain - original, 2)}. Closed = ${formatFixed(plain, 2)} − ${formatFixed(shown, 2)} = ${formatFixed(plain - shown, 2)}. ${formatFixed(plain - shown, 2)} ÷ ${formatFixed(plain - original, 2)} = ${formatFixed(pct, 1)}%.`,
  };
}

/** Question 5. A standard error. */
export function ep13Q05(rng) {
  const n = rng.pick([25, 50, 100, 200, 400]);
  const p = rng.int(55, 90) / 100;
  const se = Math.sqrt((p * (1 - p)) / n);
  return {
    id: "ep13-q05", concept: "Standard error", fromEpisode: 13, format: "numeric",
    prompt: `A model gets ${formatFixed(100 * p, 0)}% on ${n} questions. What is the standard error, √(p(1 − p) ÷ n), in percentage points, to one decimal?`,
    answer: Number((100 * se).toFixed(1)), tolerance: 0.051, unit: "points",
    explain: `√(${formatFixed(p, 2)} × ${formatFixed(1 - p, 2)} ÷ ${n}) = √${formatFixed((p * (1 - p)) / n, 5)} = ${formatFixed(se, 4)}, which is ${formatFixed(100 * se, 1)} points.`,
  };
}

/** Question 6. A real gap or noise. */
export function ep13Q06(rng) {
  const n = rng.pick([50, 100, 1000, 2000]);
  const a = rng.int(60, 80) / 100;
  const gap = rng.pick([1, 2, 3, 6, 8]) / 100;
  const se = Math.sqrt((a * (1 - a)) / n);
  const real = gap > 2 * se;
  return {
    id: "ep13-q06", concept: "Gap or noise", fromEpisode: 13, format: "choice",
    prompt: `Model A scores ${formatFixed(100 * a, 0)}% and model B ${formatFixed(100 * (a + gap), 0)}%, each on the same ${n} questions. Each score's standard error is about ${formatFixed(100 * se, 1)} points. Using the rule "trust a gap of more than two standard errors", is B better?`,
    answer: real ? "real" : "noise",
    options: [
      { id: "real", text: "Yes, the gap is bigger than the noise.", why: real ? "Right." : `No: ${formatFixed(100 * gap, 0)} points is not more than 2 × ${formatFixed(100 * se, 1)} = ${formatFixed(200 * se, 1)}.` },
      { id: "noise", text: "Can't tell, the gap is within the noise.", why: real ? `No: ${formatFixed(100 * gap, 0)} points is more than 2 × ${formatFixed(100 * se, 1)} = ${formatFixed(200 * se, 1)}.` : "Right." },
    ],
    explain: `Gap ${formatFixed(100 * gap, 0)} points against 2 × ${formatFixed(100 * se, 1)} = ${formatFixed(200 * se, 1)} points: ${real ? "the gap is bigger, so it is probably real" : "the gap fits inside the noise"}.`,
  };
}

const ep13Q07Rows = [
  ["what", "The note says \"better quality\" but never says what was changed."],
  ["on", "The only test shown is a single prompt chosen by the authors."],
  ["against", "The note gives a score of 71% with no other model or version beside it."],
  ["runs", "The answer shown came from one sampled reply."],
];

/** Question 7. Which release-note question fails. */
export function ep13Q07(rng) {
  const [id, text] = rng.pick(ep13Q07Rows);
  const names = { what: "What changed?", on: "Measured on what?", against: "Against what?", runs: "How many runs?" };
  return {
    id: "ep13-q07", concept: "Release notes", fromEpisode: 13, format: "choice",
    prompt: `${text} Which of the four questions does this release note fail?`, answer: id,
    options: rng.shuffle(Object.keys(names).map((k) => ({ id: k, text: names[k], why: k === id ? "Right." : `No: that question fails when: ${ep13Q07Rows.find((r) => r[0] === k)[1]}` }))),
    explain: `${names[id]} ${text}`,
  };
}

/** Question 8. A cherry-picked chart. */
export function ep13Q08(rng) {
  return {
    id: "ep13-q08", concept: "Cherry-picking", fromEpisode: 13, format: "choice",
    prompt: "A chart shows a rounded model matching the original on one prompt. The loss over the whole test set, not shown, went from 0.42 to 2.89. What is wrong with the chart?", answer: "picked",
    options: rng.shuffle([
      { id: "picked", text: "Its numbers are true, but it shows the one case that still worked.", why: "Right: that is cherry-picking." },
      { id: "false", text: "Its numbers must be made up.", why: "Wrong: every number can be true and the chart still mislead." },
      { id: "axis", text: "The bars should be horizontal.", why: "Wrong: the shape of the bars is not the problem." },
      { id: "nothing", text: "Nothing: one prompt is enough.", why: "Wrong: the whole test tells a very different story." },
    ]),
    explain: "Cherry-picking: true numbers, chosen to show only the cases that support the claim. Ask for the whole test.",
  };
}

/** Question 9. What many runs should give. */
export function ep13Q09(rng) {
  const p = rng.int(20, 80) / 100;
  const runs = rng.pick([10, 20, 50, 100, 200]);
  return {
    id: "ep13-q09", concept: "One run", fromEpisode: 13, format: "numeric",
    prompt: `A model gives a word probability ${formatFixed(p, 2)}. Sampled ${runs} times, about how many times should that word appear?`,
    answer: Number((p * runs).toFixed(1)), tolerance: 0.051, unit: "times",
    picture: { kind: "bars", title: "Each draw", max: 1, rows: [{ label: "the word", value: p, text: formatFixed(p, 2) }, { label: "anything else", value: 1 - p, text: formatFixed(1 - p, 2), tone: "muted" }] },
    explain: `${formatFixed(p, 2)} × ${runs} = ${formatFixed(p * runs, 1)}. Any single run shows the word or not; only many runs show how likely it is.`,
  };
}

/** Question 10. What limitations are for. */
export function ep13Q10(rng) {
  return {
    id: "ep13-q10", concept: "Limitations", fromEpisode: 13, format: "choice",
    prompt: "Why should you read a paper's limitations section?", answer: "stop",
    options: rng.shuffle([
      { id: "stop", text: "It says where the claims stop holding.", why: "Right: e.g. only English, only small models, tested on the training data." },
      { id: "weak", text: "It shows the paper is weak and can be ignored.", why: "Wrong: honest limits make the other claims easier to trust." },
      { id: "summary", text: "It is the shortest summary of the results.", why: "Wrong: that is the abstract." },
      { id: "code", text: "It contains the code.", why: "Wrong: code, if shared, is linked separately." },
    ]),
    explain: "Limitations mark the edge of the claims: which data, sizes and settings the results were tested on.",
  };
}
