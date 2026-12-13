/**
 * questions_b.js — episode 2 finale, questions 6 to 10: vocabulary size after
 * merges, true statements about tokens, an error in a dot product, the size
 * of an embedding table, and why cosine rather than the dot product.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";
import { ep02QVector, ep02QShow } from "./questions_a.js";

/** Question 6. Vocabulary size after merges. */
export function ep02Q06(rng) {
  const symbols = rng.int(40, 260);
  const merges = rng.int(5, 400) * 100;
  return {
    id: "ep02-q06", concept: "Vocabulary size", fromEpisode: 2, format: "numeric",
    prompt: `A tokeniser starts from ${symbols} basic symbols and learns ${formatThousands(merges)} merges. How many tokens are in its vocabulary?`,
    answer: symbols + merges, tolerance: 0, unit: "tokens",
    explain: `Each merge adds exactly one new token: ${symbols} + ${formatThousands(merges)} = ${formatThousands(symbols + merges)}.`,
  };
}

const ep02Q07True = [
  ["several", "A single word can become several tokens."],
  ["space", "The space before a word is usually part of that word's first token."],
  ["label", "A token ID is a position in the vocabulary, not a measure of meaning."],
];
const ep02Q07False = [
  ["oneword", "Every word is exactly one token.", "Rare words are built from several pieces."],
  ["nearids", "Tokens with nearby IDs have similar meanings.", "IDs are only positions in a list; cat is 1 and dog 2, but sat is 3."],
  ["letters", "Tokenisers cut text into single letters.", "Letters are only the starting point; frequent pairs are merged."],
  ["fewer", "A bigger vocabulary means a smaller embedding table.", "Each token needs its own row, so the table grows with the vocabulary."],
];

/** Question 7. Two true statements about tokens. */
export function ep02Q07(rng) {
  const right = rng.shuffle(ep02Q07True).slice(0, 2);
  const wrong = rng.shuffle(ep02Q07False).slice(0, 3);
  return {
    id: "ep02-q07", concept: "What tokens are", fromEpisode: 2, format: "multiSelect",
    prompt: "Select the two true statements.",
    answer: right.map(([id]) => id),
    options: rng.shuffle([
      ...right.map(([id, text]) => ({ id, text, why: "True." })),
      ...wrong.map(([id, text, why]) => ({ id, text, why: `False: ${why}` })),
    ]),
    explain: right.map(([, text]) => text).join(" "),
  };
}

/** Question 8. One product in a dot-product working is wrong. */
export function ep02Q08(rng) {
  const a = ep02QVector(rng, 1, 9);
  const b = ep02QVector(rng, 1, 9);
  const bad = rng.int(0, 3);
  const products = a.map((x, i) => x * b[i]);
  const shown = products.slice();
  shown[bad] = a[bad] + b[bad];
  const lines = a.map((x, i) => ({ id: `p${i + 1}`, text: `${formatFixed(x, 1)} × ${formatFixed(b[i], 1)} = ${formatFixed(shown[i], 2)}` }));
  lines.push({ id: "sum", text: `a · b = ${shown.map((p) => formatFixed(p, 2)).join(" + ")} = ${formatFixed(shown.reduce((s, p) => s + p, 0), 2)}` });
  return {
    id: "ep02-q08", concept: "Working a dot product", fromEpisode: 2, format: "spotError",
    prompt: `a = ${ep02QShow(a)}, b = ${ep02QShow(b)}. Which line of this working is where it goes wrong?`,
    lines, answer: `p${bad + 1}`,
    explain: `Line ${bad + 1} adds the pair instead of multiplying: ${formatFixed(a[bad], 1)} × ${formatFixed(b[bad], 1)} = ${formatFixed(products[bad], 2)}. `
      + `The correct dot product is ${formatFixed(products.reduce((s, p) => s + p, 0), 2)}.`,
  };
}

/** Question 9. Size of an embedding table. */
export function ep02Q09(rng) {
  const vocab = rng.pick([32000, 50000, 128000, 152000, 256000]);
  const width = rng.pick([2048, 3072, 4096, 5120, 8192]);
  return {
    id: "ep02-q09", concept: "The embedding table", fromEpisode: 2, format: "numeric",
    prompt: `A model has a vocabulary of ${formatThousands(vocab)} tokens and ${formatThousands(width)} numbers per embedding. How many numbers are in its embedding table?`,
    answer: vocab * width, tolerance: 0, unit: "numbers",
    explain: `One row per token, one number per column: ${formatThousands(vocab)} × ${formatThousands(width)} = ${formatThousands(vocab * width)}.`,
  };
}

/** Question 10. Why cosine and not the dot product. */
export function ep02Q10(rng) {
  return {
    id: "ep02-q10", concept: "Why cosine similarity", fromEpisode: 2, format: "choice",
    prompt: "To compare the meanings of two embeddings, why use cosine similarity rather than the plain dot product?",
    answer: "length",
    options: rng.shuffle([
      { id: "length", text: "The dot product grows with the vectors' lengths; cosine divides the lengths out and keeps only direction.",
        why: "Right: doubling a vector doubles its dot product but leaves its cosine unchanged." },
      { id: "negative", text: "The dot product cannot be negative; cosine can.", why: "Wrong: a dot product can be negative too." },
      { id: "faster", text: "Cosine is quicker to calculate.", why: "Wrong: cosine needs the dot product and two lengths, so it is more work." },
      { id: "four", text: "The dot product only works for vectors of four numbers.", why: "Wrong: it works for vectors of any length, as long as both match." },
    ]),
    explain: "Cosine similarity is the dot product divided by both lengths, so only the angle between the vectors counts.",
  };
}
