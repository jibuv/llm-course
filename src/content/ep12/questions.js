/**
 * questions.js — episode 12, questions 1 to 10: score, standard error, the
 * ±2 standard error range, a gap in standard errors, questions needed, the
 * chance score, contamination, the swap test, benchmark gaming, hallucination.
 */

import { formatFixed } from "../../domain/format.js";

/** Question 1. A benchmark score. */
export function ep12Q01(rng) {
  const n = rng.pick([40, 50, 80, 120, 200, 250]);
  const right = rng.int(Math.round(n * 0.3), Math.round(n * 0.95));
  const pct = (100 * right) / n;
  return {
    id: "ep12-q01", concept: "A benchmark score", fromEpisode: 12, format: "numeric",
    prompt: `A model answers ${right} of ${n} benchmark questions correctly. What is its score, in percent, to one decimal?`,
    answer: Number(pct.toFixed(1)), tolerance: 0.051, unit: "%",
    explain: `score = right ÷ questions = ${right} ÷ ${n} = ${formatFixed(right / n, 4)}, which is ${formatFixed(pct, 1)}%.`,
  };
}

/** Question 2. The standard error in points. */
export function ep12Q02(rng) {
  const p = rng.pick([0.5, 0.6, 0.7, 0.8, 0.9]);
  const n = rng.pick([50, 100, 200, 400, 1000]);
  const pq = p * (1 - p);
  const se = Math.sqrt(pq / n);
  return {
    id: "ep12-q02", concept: "Standard error", fromEpisode: 12, format: "numeric",
    prompt: `A model scores ${Math.round(p * 100)}% on ${n} questions. What is the standard error, √(p(1 − p) ÷ n), in percentage points, to one decimal?`,
    answer: Number((100 * se).toFixed(1)), tolerance: 0.051, unit: "points",
    explain: `${p} × ${formatFixed(1 - p, 1)} = ${formatFixed(pq, 2)}; ÷ ${n} = ${formatFixed(pq / n, 6)}; √ = ${formatFixed(se, 4)}, about ${formatFixed(100 * se, 1)} points.`,
  };
}

/** Question 3. The lower end of the ±2 standard error range. */
export function ep12Q03(rng) {
  const p = rng.pick([0.6, 0.7, 0.8]);
  const n = rng.pick([100, 200, 400]);
  const two = 200 * Math.sqrt((p * (1 - p)) / n);
  const low = 100 * p - two;
  return {
    id: "ep12-q03", concept: "The ±2 standard error range", fromEpisode: 12, format: "numeric",
    prompt: `A model scores ${Math.round(p * 100)}% on ${n} questions. Using ±2 standard errors, what is the lowest likely true score, in percent, to one decimal?`,
    answer: Number(low.toFixed(1)), tolerance: 0.11, unit: "%",
    picture: { kind: "line", title: "Score, in percent", min: 40, max: 100, ticks: [40, 50, 60, 70, 80, 90, 100], places: 0, marks: [{ value: p * 100, label: `${Math.round(p * 100)}% on ${n}` }] },
    explain: `One standard error is √(${p} × ${formatFixed(1 - p, 1)} ÷ ${n}) = ${formatFixed(two / 200, 4)}, so 2 SE = ${formatFixed(two, 2)} points. ${Math.round(p * 100)} − ${formatFixed(two, 2)} = ${formatFixed(low, 2)}%.`,
  };
}

/** Question 4. A gap measured in standard errors. */
export function ep12Q04(rng) {
  const n = rng.pick([100, 200, 500, 1000]);
  const b = rng.pick([0.6, 0.65, 0.7]);
  const a = b + rng.pick([0.02, 0.04, 0.06, 0.08]);
  const va = (a * (1 - a)) / n;
  const vb = (b * (1 - b)) / n;
  const se = Math.sqrt(va + vb);
  const z = (a - b) / se;
  return {
    id: "ep12-q04", concept: "Is the gap real?", fromEpisode: 12, format: "numeric",
    prompt: `Model A scores ${formatFixed(a * 100, 0)}% and model B ${formatFixed(b * 100, 0)}%, each on the same ${n} questions. The gap's standard error is √(a(1 − a) ÷ n + b(1 − b) ÷ n). How many standard errors is the gap, to two decimals?`,
    answer: Number(z.toFixed(2)), tolerance: 0.015, unit: "SE",
    picture: { kind: "line", title: "Scores, in percent", min: 50, max: 90, ticks: [50, 60, 70, 80, 90], places: 0, marks: [{ value: b * 100, label: `B ${formatFixed(b * 100, 0)}`, tone: "sky" }, { value: a * 100, label: `A ${formatFixed(a * 100, 0)}` }] },
    explain: `√(${formatFixed(va, 6)} + ${formatFixed(vb, 6)}) = ${formatFixed(se, 4)}. Gap ${formatFixed(a - b, 2)} ÷ ${formatFixed(se, 4)} = ${formatFixed(z, 2)} standard errors${z >= 2 ? ": a real difference" : ": too close to call"}.`,
  };
}

/** Question 5. How many times more questions to shrink the error. */
export function ep12Q05(rng) {
  const k = rng.pick([2, 3, 4, 5]);
  return {
    id: "ep12-q05", concept: "Questions and noise", fromEpisode: 12, format: "numeric",
    prompt: `You want a benchmark's standard error to be ${k} times smaller. How many times more questions do you need?`,
    answer: k * k, tolerance: 0, unit: "times",
    explain: `n sits under a square root, so the error shrinks with √n. To divide it by ${k}, multiply n by ${k} × ${k} = ${k * k}.`,
  };
}

/** Question 6. The chance score. */
export function ep12Q06(rng) {
  const options = rng.pick([2, 3, 4, 5, 10]);
  return {
    id: "ep12-q06", concept: "The chance score", fromEpisode: 12, format: "numeric",
    prompt: `A benchmark's questions each have ${options} options, one of them right. What score, in percent, does blind guessing get on average? Give one decimal.`,
    answer: Number((100 / options).toFixed(1)), tolerance: 0.051, unit: "%",
    explain: `Each guess is right 1 time in ${options}: 1 ÷ ${options} = ${formatFixed(100 / options, 1)}%. Compare any score with this first.`,
  };
}

/** Question 7. Spotting contamination. */
export function ep12Q07(rng) {
  return {
    id: "ep12-q07", concept: "Contamination", fromEpisode: 12, format: "choice",
    prompt: "A model scores far higher on an old public benchmark than on a fresh one of the same difficulty, by many standard errors. What is the most likely cause?", answer: "cont",
    options: rng.shuffle([
      { id: "cont", text: "The old benchmark's questions were in its training data.", why: "Right: that is contamination." },
      { id: "noise", text: "Random noise in the scores.", why: "Wrong: a gap of many standard errors is not noise." },
      { id: "temp", text: "The temperature was too low.", why: "Wrong: settings were the same for both tests." },
      { id: "quant", text: "The model was quantised.", why: "Wrong: the same file took both tests." },
    ]),
    explain: "Contamination: when test questions leak into training data, the model can repeat answers instead of working them out.",
  };
}

/** Question 8. The swap test for a judge. */
export function ep12Q08(rng) {
  return {
    id: "ep12-q08", concept: "LLM-as-judge", fromEpisode: 12, format: "choice",
    prompt: "An LLM judge prefers answer X when X is shown first, and answer Y when Y is shown first. What should you conclude?", answer: "position",
    options: rng.shuffle([
      { id: "position", text: "The judge follows position, not content; its verdict here means nothing.", why: "Right: a fair judge's choice survives the swap." },
      { id: "x", text: "X is better, since it won first.", why: "Wrong: X won only from the first slot." },
      { id: "tie", text: "X and Y are exactly equal.", why: "Wrong: the test shows bias, not a measured tie." },
      { id: "long", text: "The longer answer is better.", why: "Wrong: nothing here is about length." },
    ]),
    explain: "Position bias. Swap the order and count a win only if it survives; check some verdicts by hand.",
  };
}

/** Question 9. Benchmark gaming. */
export function ep12Q09(rng) {
  return {
    id: "ep12-q09", concept: "Benchmark gaming", fromEpisode: 12, format: "choice",
    prompt: "Which practice inflates a reported score without making the model better?", answer: "best",
    options: rng.shuffle([
      { id: "best", text: "Running ten prompt formats and reporting only the best score.", why: "Right: the best of many noisy runs is lucky by design." },
      { id: "more", text: "Testing on more questions.", why: "Wrong: more questions make the score more trustworthy." },
      { id: "fresh", text: "Using a freshly written test.", why: "Wrong: fresh tests guard against contamination." },
      { id: "error", text: "Reporting error bars.", why: "Wrong: error bars show honestly how sure the score is." },
    ]),
    explain: "Picking the best of many tries, or training on test-like questions, raises the number but not the skill.",
  };
}

/** Question 10. Why models hallucinate. */
export function ep12Q10(rng) {
  return {
    id: "ep12-q10", concept: "Hallucination", fromEpisode: 12, format: "choice",
    prompt: "Why can a language model give a fluent, confident answer that is simply wrong?", answer: "always",
    options: rng.shuffle([
      { id: "always", text: "It always produces a likely next token; it has no built-in 'I don't know'.", why: "Right: likely-sounding is not the same as true." },
      { id: "lie", text: "It decides to lie.", why: "Wrong: it predicts tokens; it has no plan to deceive." },
      { id: "quant", text: "Only quantised models do this.", why: "Wrong: full-precision models hallucinate too." },
      { id: "bug", text: "A bug in the sampler.", why: "Wrong: it happens with any sampler, because of what the model learned." },
    ]),
    explain: "Hallucination: the model continues text plausibly whether or not it knows the facts. Tiny answered nonsense with high confidence too.",
  };
}
