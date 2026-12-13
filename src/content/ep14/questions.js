/**
 * questions.js — episode 14 finale, questions 1 to 10: temperature ratio,
 * penalty ratio, sampler order, symptom to cause, tokens dropped, standard
 * error, gap in standard errors, catching forgetting, template symptom and
 * retrieval blame.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";

/** Question 1. How temperature changes the odds of two tokens. */
export function ep14Q01(rng) {
  const a = rng.int(60, 90) / 10;
  const b = rng.int(10, 40) / 10;
  const t = rng.pick([0.5, 1, 2, 5]);
  const ratio = Math.exp((a - b) / t);
  return {
    id: "ep14-q01", concept: "Temperature and odds", fromEpisode: 14, format: "numeric",
    prompt: `Two tokens have logits ${formatFixed(a, 1)} and ${formatFixed(b, 1)}. At temperature ${t}, how many times more likely is the first than the second? Give one decimal.`,
    answer: Number(ratio.toFixed(1)), tolerance: Math.max(0.051, ratio * 0.002), unit: "times",
    picture: { kind: "vector", title: `Logits, before ÷ ${t}`, values: [a, b], places: 1, labels: ["first", "second"] },
    explain: `Softmax odds are e^((${formatFixed(a, 1)} − ${formatFixed(b, 1)}) ÷ ${t}) = e^${formatFixed((a - b) / t, 3)} = ${formatFixed(ratio, 2)}. A higher temperature shrinks the gap, so unlikely tokens catch up.`,
  };
}

/** Question 2. A penalty on a word the grammar needs. */
export function ep14Q02(rng) {
  const the = rng.int(100, 140) / 10;
  const other = rng.int(50, 90) / 10;
  const pen = rng.pick([1.3, 1.5, 2, 3]);
  const after = the / pen;
  const ratio = Math.exp(after - other);
  return {
    id: "ep14-q02", concept: "Penalty against grammar", fromEpisode: 14, format: "numeric",
    prompt: `"the" has logit ${formatFixed(the, 1)} and is already in the text; "to" has logit ${formatFixed(other, 1)}. With a repetition penalty of ${pen}, how many times more likely is "the" than "to"? Give two decimals.`,
    answer: Number(ratio.toFixed(2)), tolerance: Math.max(0.006, ratio * 0.002), unit: "times",
    explain: `"the" becomes ${formatFixed(the, 1)} ÷ ${pen} = ${formatFixed(after, 3)}. Odds = e^(${formatFixed(after, 3)} − ${formatFixed(other, 1)}) = ${formatFixed(ratio, 3)}${ratio < 1 ? ": the penalty now makes the wrong word likelier" : ""}.`,
  };
}

/** Question 3. Sampler order. */
export function ep14Q03(rng) {
  return {
    id: "ep14-q03", concept: "Sampler order", fromEpisode: 14, format: "choice",
    prompt: "Temperature is 5 and min-p is 0.1. Which order lets an unlikely word through most easily?", answer: "hotfirst",
    options: rng.shuffle([
      { id: "hotfirst", text: "Temperature first, then min-p.", why: "Right: heating lowers the top probability, so the min-p cut-off drops and weak tokens survive." },
      { id: "minfirst", text: "Min-p first, then temperature.", why: "Wrong: min-p on the cool probabilities removes weak tokens before heating; they cannot come back." },
      { id: "same", text: "The order makes no difference.", why: "Wrong: the cut-off is 0.1 × the top probability, and that top probability depends on the temperature." },
      { id: "neither", text: "Neither: min-p always removes unlikely words.", why: "Wrong: min-p's cut-off moves with the top probability." },
    ]),
    explain: "Min-p cuts below 0.1 × the top probability. After heating, the top probability is smaller, so the cut is lower and more words pass.",
  };
}

const ep14Q04Rows = [
  ["hot", "The reply drifts into odd words like “the cat sat on the sat”.", "Temperature too high"],
  ["penalty", "Sentences lose small common words: “the cat sat on to”.", "Repetition penalty too strong"],
  ["trunc", "In a long chat it forgets the instructions given at the start.", "Context cut short"],
  ["quant", "After switching to a much smaller file, answers changed everywhere.", "File squeezed too far"],
  ["template", "The reply prints turn markers and writes the user's next message too.", "Wrong chat template"],
  ["forgot", "After a fine-tune, the trained prompt works but ordinary prompts got worse.", "The fine-tune forgot"],
];

/** Question 4. Symptom to cause. */
export function ep14Q04(rng) {
  const picks = rng.shuffle(ep14Q04Rows.slice()).slice(0, 4);
  const [id, symptom, cause] = picks[0];
  return {
    id: "ep14-q04", concept: "Diagnosing a symptom", fromEpisode: 14, format: "choice",
    prompt: `Symptom: ${symptom} What is the most likely cause?`, answer: id,
    options: rng.shuffle(picks.map(([k, s, c]) => ({ id: k, text: c, why: k === id ? "Right." : `No: that one shows as: ${s}` }))),
    explain: `${cause}. ${symptom}`,
  };
}

/** Question 5. How many tokens fall out of the window. */
export function ep14Q05(rng) {
  const window = rng.pick([2048, 4096, 8192]);
  const chat = window + rng.int(1, 30) * 50;
  const reply = rng.pick([256, 500, 1000]);
  const dropped = chat + reply - window;
  return {
    id: "ep14-q05", concept: "Silent truncation", fromEpisode: 14, format: "numeric",
    prompt: `The context window holds ${formatThousands(window)} tokens. The chat so far is ${formatThousands(chat)} tokens, and the program keeps ${reply} tokens free for the reply. How many of the oldest tokens are dropped?`,
    answer: dropped, tolerance: 0, unit: "tokens",
    explain: `Needed: ${formatThousands(chat)} + ${reply} = ${formatThousands(chat + reply)}. Over the window by ${formatThousands(chat + reply)} − ${formatThousands(window)} = ${formatThousands(dropped)}, taken from the start.`,
  };
}

/** Question 6. The standard error of a score. */
export function ep14Q06(rng) {
  const p = rng.int(50, 90) / 100;
  const n = rng.pick([50, 100, 200, 400, 1000]);
  const se = Math.sqrt((p * (1 - p)) / n) * 100;
  return {
    id: "ep14-q06", concept: "Standard error", fromEpisode: 14, format: "numeric",
    prompt: `A model scores ${Math.round(p * 100)}% on ${n} questions. What is the standard error of that score, in percentage points, to one decimal?`,
    answer: Number(se.toFixed(1)), tolerance: 0.051, unit: "points",
    explain: `√(p(1 − p) ÷ n) = √(${formatFixed(p, 2)} × ${formatFixed(1 - p, 2)} ÷ ${n}) = ${formatFixed(se / 100, 4)}, which is ${formatFixed(se, 2)} points. Luck moves the score about twice that either way.`,
  };
}

/** Question 7. Is a gap bigger than its noise? */
export function ep14Q07(rng) {
  const a = rng.int(60, 85) / 100;
  const b = a - rng.int(2, 8) / 100;
  const n = rng.pick([100, 200, 500, 1000]);
  const se = Math.sqrt((a * (1 - a)) / n + (b * (1 - b)) / n);
  const z = (a - b) / se;
  return {
    id: "ep14-q07", concept: "Gap in standard errors", fromEpisode: 14, format: "numeric",
    prompt: `Model A scores ${Math.round(a * 100)}% and model B ${Math.round(b * 100)}%, each on ${n} questions. The gap's standard error is √(SE_A² + SE_B²). How many standard errors is the gap? Give two decimals.`,
    answer: Number(z.toFixed(2)), tolerance: 0.006, unit: "",
    picture: { kind: "line", title: "Scores, in percent", min: 50, max: 90, ticks: [50, 60, 70, 80, 90], places: 0, marks: [{ value: b * 100, label: `B ${Math.round(b * 100)}`, tone: "sky" }, { value: a * 100, label: `A ${Math.round(a * 100)}` }] },
    explain: `SE_A² = ${formatFixed(a, 2)} × ${formatFixed(1 - a, 2)} ÷ ${n}, SE_B² = ${formatFixed(b, 2)} × ${formatFixed(1 - b, 2)} ÷ ${n}; together √ = ${formatFixed(se, 4)}. Gap ${formatFixed(a - b, 2)} ÷ ${formatFixed(se, 4)} = ${formatFixed(z, 3)}. ${z < 2 ? "Under 2: not convincing." : "Over 2: likely a real difference."}`,
  };
}

/** Question 8. Catching a fine-tune that forgot. */
export function ep14Q08(rng) {
  return {
    id: "ep14-q08", concept: "Catching forgetting", fromEpisode: 14, format: "choice",
    prompt: "What is the most reliable way to notice that a fine-tune made the model forget?", answer: "probes",
    options: rng.shuffle([
      { id: "probes", text: "Run the same set of ordinary prompts before and after, and compare.", why: "Right: forgetting shows on prompts you did not train on." },
      { id: "loss", text: "Watch the training loss go down.", why: "Wrong: training loss falls whether or not the model forgets." },
      { id: "target", text: "Check that the trained prompt now gives the new answer.", why: "Wrong: that shows it learned, not what it lost." },
      { id: "size", text: "Compare the file sizes.", why: "Wrong: the size does not change." },
    ]),
    explain: "Keep a fixed set of ordinary prompts and their answers; any change after training is a warning.",
  };
}

/** Question 9. A template symptom. */
export function ep14Q09(rng) {
  return {
    id: "ep14-q09", concept: "Template symptoms", fromEpisode: 14, format: "choice",
    prompt: "An instruct model's replies print turn markers and go on to write the user's next message. Where is the fault most likely?", answer: "program",
    options: rng.shuffle([
      { id: "program", text: "The program wraps the chat in a template the model was not trained on.", why: "Right: without its own markers the model cannot tell whose turn it is." },
      { id: "weights", text: "The model's weights are damaged.", why: "Wrong: the same model behaves with the right template." },
      { id: "temp", text: "The temperature is too low.", why: "Wrong: a low temperature makes replies plainer, not longer." },
      { id: "window", text: "The context window is too large.", why: "Wrong: a large window drops nothing." },
    ]),
    explain: "Use the chat template stored with the model; GGUF files usually carry it.",
  };
}

/** Question 10. Retrieval or model? */
export function ep14Q10(rng) {
  return {
    id: "ep14-q10", concept: "Blaming retrieval", fromEpisode: 14, format: "choice",
    prompt: "A RAG system answers about the cat when asked about the dog. The chunk it was given is about the cat. What should be fixed first?", answer: "retrieval",
    options: rng.shuffle([
      { id: "retrieval", text: "The retrieval: what was searched for and how chunks are scored.", why: "Right: the model answered faithfully from the wrong text." },
      { id: "model", text: "The model: fine-tune it on dog questions.", why: "Wrong: it did what it was asked with what it was given." },
      { id: "temp", text: "The temperature.", why: "Wrong: any temperature answers from the chunk it is given." },
      { id: "quant", text: "Use a bigger file.", why: "Wrong: the text it was given was already wrong." },
    ]),
    explain: "Read the retrieved chunks first. If they are wrong, no model can answer right.",
  };
}
