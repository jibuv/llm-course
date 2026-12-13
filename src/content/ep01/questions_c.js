/**
 * questions_c.js — episode 1 finale, questions 11 to 15: context length,
 * the remaining probability, choosing a kind of model, the most likely token,
 * and what training changes.
 */

import { formatFixed } from "../../domain/format.js";

/** Question 11. Which context predicts more sharply. */
export function ep01Q11(rng) {
  return {
    id: "ep01-q11", concept: "Longer context", fromEpisode: 1, format: "choice",
    prompt: "Counting what follows \"on the\" or only what follows \"the\": which usually predicts the next word more sharply, and what does it cost?",
    answer: "longer",
    options: rng.shuffle([
      { id: "longer", text: "\"on the\": more context narrows the guess, but there are far more contexts to count and more zeros.", why: "Right: sharper, but the table grows and empties." },
      { id: "shorter", text: "\"the\": fewer words of context always predict better.", why: "Wrong: one word of context spreads the guess over more words." },
      { id: "same", text: "Both are the same: the last word is all that matters.", why: "Wrong: \"on the\" rules out words that follow \"the\" elsewhere." },
      { id: "free", text: "\"on the\", and it costs nothing extra.", why: "Wrong: every extra word multiplies the contexts to count." },
    ]),
    explain: "Longer contexts sharpen predictions, but the number of contexts grows as Vⁿ and most of their counts are zero.",
  };
}

/** Question 12. The probability left for every other token. */
export function ep01Q12(rng) {
  const a = rng.int(30, 60) / 100;
  const b = rng.int(10, Math.round((0.95 - a) * 100)) / 100;
  const rest = 1 - a - b;
  return {
    id: "ep01-q12", concept: "Probabilities add up to 1", fromEpisode: 1, format: "numeric",
    prompt: `A model gives mat ${formatFixed(a, 2)} and rug ${formatFixed(b, 2)}. What probability is left for all the other tokens together?`,
    answer: Number(rest.toFixed(2)), tolerance: 0.006, unit: "",
    picture: { kind: "bars", title: "Next-token probabilities", max: 1, rows: [{ label: "mat", value: a, text: formatFixed(a, 2) }, { label: "rug", value: b, text: formatFixed(b, 2), tone: "sky" }, { label: "the rest", value: 0, text: "?", tone: "muted" }] },
    explain: `Probabilities over the vocabulary add up to 1: 1 − ${formatFixed(a, 2)} − ${formatFixed(b, 2)} = ${formatFixed(rest, 2)}.`,
  };
}

const ep01Q13Cases = [
  { text: "A lawyer's office must keep client documents on its own premises.", answer: "open" },
  { text: "A one-person shop with an old laptop wants a large model's best answers, and its texts are not confidential.", answer: "api" },
  { text: "A research ship needs a model that works with no internet for weeks.", answer: "open" },
];

/** Question 13. Open weights or an API, in a scenario. */
export function ep01Q13(rng) {
  const c = rng.pick(ep01Q13Cases);
  return {
    id: "ep01-q13", concept: "Choosing a kind of model", fromEpisode: 1, format: "choice",
    prompt: `${c.text} Which fits better?`, answer: c.answer,
    options: rng.shuffle([
      { id: "open", text: "An open-weights model run on their own machine.", why: c.answer === "open" ? "Right: the text never leaves, and no connection is needed." : "Possible, but an old laptop cannot run a large model well." },
      { id: "api", text: "An API model.", why: c.answer === "api" ? "Right: no hardware needed, and privacy is not a concern here." : "Wrong: the text would have to leave, or a connection would be needed." },
    ]),
    explain: "Open weights keep text private and work offline but need your own machine; an API needs no machine but sends your text away.",
  };
}

/** Question 14. Which token a reply takes if it always takes the most likely. */
export function ep01Q14(rng) {
  const words = rng.shuffle(["mat", "rug", "bed", "floor"]);
  const raw = words.map(() => rng.int(5, 40));
  const total = raw.reduce((s, x) => s + x, 0);
  const probs = raw.map((x) => x / total);
  const best = probs.indexOf(Math.max(...probs));
  if (probs.filter((p) => p === probs[best]).length > 1) raw[best] += 1;
  const fixedTotal = raw.reduce((s, x) => s + x, 0);
  const shown = raw.map((x) => x / fixedTotal);
  const top = shown.indexOf(Math.max(...shown));
  return {
    id: "ep01-q14", concept: "The most likely next token", fromEpisode: 1, format: "choice",
    prompt: `After "the cat sat on the", a model gives ${words.map((w, i) => `${w} ${formatFixed(shown[i], 2)}`).join(", ")}. If the reply always takes the most likely token, which comes next?`,
    answer: words[top],
    options: words.map((w, i) => ({ id: w, text: w, why: i === top ? "Right: it has the highest probability." : `It has only ${formatFixed(shown[i], 2)}.` })),
    explain: `${words[top]} has the highest probability, ${formatFixed(shown[top], 2)}.`,
  };
}

/** Question 15. What training changes. */
export function ep01Q15(rng) {
  return {
    id: "ep01-q15", concept: "What training changes", fromEpisode: 1, format: "choice",
    prompt: "What does training change in a language model?",
    answer: "params",
    options: rng.shuffle([
      { id: "params", text: "Its parameters, the numbers that turn text into probabilities.", why: "Right: training nudges the parameters step by step." },
      { id: "prompt", text: "The prompts it will be given.", why: "Wrong: prompts come later, at inference." },
      { id: "rules", text: "A list of grammar rules written by its makers.", why: "Wrong: nobody writes rules; the patterns are learned." },
      { id: "answers", text: "A store of finished answers it looks up.", why: "Wrong: there is no store of answers; every reply is predicted token by token." },
    ]),
    explain: "Training adjusts the parameters so that the right next tokens become more likely. Nothing else is stored.",
  };
}
