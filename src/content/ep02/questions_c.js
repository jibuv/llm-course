/**
 * questions_c.js — episode 2 finale, questions 11 to 15: reading a cosine,
 * and four questions from episode 1 (word counts as probability, what one
 * step of a model produces, what "7B" means, unseen word sequences).
 */

import { formatFixed, formatThousands } from "../../domain/format.js";

/** Question 11. What a cosine value says. */
export function ep02Q11(rng) {
  const cases = [
    { id: "same", value: rng.int(93, 99) / 100 },
    { id: "unrelated", value: rng.int(-3, 3) / 100 },
    { id: "opposite", value: -rng.int(60, 95) / 100 },
  ];
  const chosen = rng.pick(cases);
  return {
    id: "ep02-q11", concept: "Reading a cosine", fromEpisode: 2, format: "choice",
    prompt: `Two embeddings have a cosine similarity of ${formatFixed(chosen.value, 2)}. Which reading fits best?`,
    answer: chosen.id,
    options: rng.shuffle([
      { id: "same", text: "They point almost the same way: similar meaning.", why: "That fits a cosine close to 1." },
      { id: "unrelated", text: "They are nearly at right angles: unrelated.", why: "That fits a cosine close to 0." },
      { id: "opposite", text: "They point in roughly opposite directions.", why: "That fits a cosine well below 0." },
      { id: "longer", text: "One vector is much longer than the other.", why: "Wrong: cosine ignores length entirely." },
    ]),
    explain: "Cosine runs from 1 (same direction) through 0 (unrelated) to −1 (opposite), whatever the vectors' lengths.",
  };
}

/** Question 12 (episode 1). A next-word probability from counts. */
export function ep02Q12(rng) {
  const counts = { mat: rng.int(3, 12), rug: rng.int(1, 8), floor: rng.int(1, 6) };
  const total = counts.mat + counts.rug + counts.floor;
  const word = rng.pick(Object.keys(counts));
  const p = counts[word] / total;
  return {
    id: "ep02-q12", concept: "Probability from word counts", fromEpisode: 1, format: "numeric",
    prompt: `In a body of text, "on the" is followed by mat ${counts.mat} times, rug ${counts.rug} times and floor ${counts.floor} times, and by nothing else. `
      + `What is the probability of "${word}" after "on the", to two decimals?`,
    answer: Number(p.toFixed(2)), tolerance: 0.006, unit: "",
    explain: `Count over total: ${counts[word]} ÷ (${counts.mat} + ${counts.rug} + ${counts.floor}) = ${counts[word]} ÷ ${total} = ${formatFixed(p, 3)}.`,
  };
}

/** Question 13 (episode 1). What a language model produces in one step. */
export function ep02Q13(rng) {
  return {
    id: "ep02-q13", concept: "Next-token prediction", fromEpisode: 1, format: "choice",
    prompt: "A language model is given \"the cat sat on the\". What does it produce in one step?",
    answer: "dist",
    options: rng.shuffle([
      { id: "dist", text: "A probability for every token in its vocabulary, for the next token only.", why: "Right: one step, one next token, one probability per token." },
      { id: "sentence", text: "The rest of the sentence, all at once.", why: "Wrong: longer replies come from repeating the step, one token at a time." },
      { id: "word", text: "A single word, with no probabilities attached.", why: "Wrong: the model scores every token; a word is chosen from those scores afterwards." },
      { id: "truth", text: "The probability that the sentence is true.", why: "Wrong: it predicts what comes next, not whether anything is true." },
    ]),
    explain: "A language model predicts the next token: it gives every token in its vocabulary a probability. Replies are built by repeating this.",
  };
}

/** Question 14 (episode 1). What a size label such as "7B" means. */
export function ep02Q14(rng) {
  const billions = rng.pick([3, 7, 8, 13, 14, 32, 70]);
  return {
    id: "ep02-q14", concept: "Parameter counts", fromEpisode: 1, format: "numeric",
    prompt: `A model is labelled "${billions}B". About how many parameters does it have? Enter the number in full.`,
    answer: billions * 1e9, tolerance: 0, unit: "parameters",
    explain: `B stands for billion: ${billions} × 1,000,000,000 = ${formatThousands(billions * 1e9)} learned numbers.`,
  };
}

/** Question 15 (episode 1). Unseen sequences in a count table. */
export function ep02Q15(rng) {
  return {
    id: "ep02-q15", concept: "The limit of word counts", fromEpisode: 1, format: "choice",
    prompt: "A table of word counts has never seen \"on the dog\". What probability does it give \"dog\" after \"on the\"?",
    answer: "zero",
    options: rng.shuffle([
      { id: "zero", text: "Zero, because its count is zero, even though the sentence is possible.", why: "Right: a count table can only repeat what it has seen." },
      { id: "small", text: "A small probability, because dog is a common word.", why: "Wrong: the table knows nothing about dog unless it saw it after \"on the\"." },
      { id: "same", text: "The same as mat, because both are nouns.", why: "Wrong: a count table has no idea what a noun is." },
      { id: "none", text: "It cannot give a probability for any word after \"on the\".", why: "Wrong: it can for the words it has seen there." },
    ]),
    explain: "Probabilities from counts are zero for anything never seen. Embeddings, which put dog near cat, are one step towards fixing that.",
  };
}
