/**
 * questions_a.js — episode 2 finale, questions 1 to 5: dot product, length,
 * cosine, ranking by cosine, and the first BPE merge. Pure generators
 * `(rng) => Question`; vectors are drawn fresh each sitting.
 */

import { vectorDot, vectorLength, vectorCosine } from "../../domain/vector_math.js";
import { bpePairCounts, bpeBestPair } from "../../domain/bpe.js";
import { formatFixed } from "../../domain/format.js";
import { ep02F } from "./ep02_draw.js";

/**
 * A random vector of four numbers with one decimal, between lo and hi tenths.
 *
 * @returns {number[]} The vector.
 */
export function ep02QVector(rng, lo = -5, hi = 9) {
  return [0, 1, 2, 3].map(() => rng.int(lo, hi) / 10);
}

/**
 * A vector written for a prompt: [0.3, −0.2, 0.0, 0.9].
 *
 * @returns {string} Text.
 */
export function ep02QShow(v) {
  return `[${v.map((x) => formatFixed(x, 1)).join(", ")}]`;
}

/** Question 1. Dot product of two fresh vectors. */
export function ep02Q01(rng) {
  const a = ep02QVector(rng);
  const b = ep02QVector(rng);
  const dot = vectorDot(a, b);
  const terms = a.map((x, i) => `${formatFixed(x, 1)} × ${formatFixed(b[i], 1)}`).join(" + ");
  return {
    id: "ep02-q01", concept: "The dot product", fromEpisode: 2, format: "numeric",
    prompt: `a = ${ep02QShow(a)} and b = ${ep02QShow(b)}. What is a · b?`,
    answer: Number(dot.toFixed(2)), tolerance: 0.005, unit: "",
    picture: { kind: "table", title: "Number by number", header: ["", ...a.map((_, i) => `${i + 1}`)], rows: [["a", ...a.map((x) => formatFixed(x, 1))], ["b", ...b.map((x) => formatFixed(x, 1))]] },
    explain: `Multiply number by number, then add: ${terms} = ${formatFixed(dot, 2)}.`,
  };
}

/** Question 2. Length of a fresh vector. */
export function ep02Q02(rng) {
  const v = ep02QVector(rng, -9, 9);
  if (v.every((x) => x === 0)) v[0] = 0.5;
  const length = vectorLength(v);
  return {
    id: "ep02-q02", concept: "A vector's length", fromEpisode: 2, format: "numeric",
    prompt: `What is the length of ${ep02QShow(v)}? Give it to two decimals.`,
    answer: Number(length.toFixed(2)), tolerance: 0.006, unit: "",
    explain: `Square, add, take the square root: √(${v.map((x) => formatFixed(x * x, 2)).join(" + ")}) = ${formatFixed(length, 3)}.`,
  };
}

/** Question 3. Cosine similarity of two fresh vectors. */
export function ep02Q03(rng) {
  let a;
  let b;
  do {
    a = ep02QVector(rng, -3, 9);
    b = ep02QVector(rng, -3, 9);
  } while (vectorCosine(a, b) === null);
  const c = vectorCosine(a, b);
  return {
    id: "ep02-q03", concept: "Cosine similarity", fromEpisode: 2, format: "numeric",
    prompt: `a = ${ep02QShow(a)} and b = ${ep02QShow(b)}. What is their cosine similarity, to two decimals?`,
    answer: Number(c.toFixed(2)), tolerance: 0.011, unit: "",
    picture: { kind: "table", title: "The two vectors", header: ["", ...a.map((_, i) => `${i + 1}`)], rows: [["a", ...a.map((x) => formatFixed(x, 1))], ["b", ...b.map((x) => formatFixed(x, 1))]] },
    explain: `a · b = ${formatFixed(vectorDot(a, b), 2)}; |a| = ${formatFixed(vectorLength(a), 3)}; |b| = ${formatFixed(vectorLength(b), 3)}; `
      + `cosine = ${formatFixed(vectorDot(a, b), 2)} ÷ (${formatFixed(vectorLength(a), 3)} × ${formatFixed(vectorLength(b), 3)}) = ${formatFixed(c, 3)}.`,
  };
}

/** Question 4. Rank four of Tiny's words by cosine to a target (bible cosine table). */
export function ep02Q04(rng) {
  const table = ep02F.embeddings.cosine_matrix;
  for (;;) {
    const target = rng.pick(["cat", "dog", "mat", "rug", "sat", "ran"]);
    const others = rng.shuffle(Object.keys(table).filter((w) => w !== target)).slice(0, 4);
    const ranked = others.slice().sort((x, y) => table[target][y] - table[target][x]);
    const gaps = ranked.slice(1).map((w, i) => table[target][ranked[i]] - table[target][w]);
    if (Math.min(...gaps) < 0.05) continue;
    return {
      id: "ep02-q04", concept: "Closeness of meaning", fromEpisode: 2, format: "order",
      prompt: `Using Tiny's embeddings, put these in order of cosine similarity to "${target}", closest first.`,
      items: others.map((w) => ({ id: w, text: w === "." ? "the full stop" : w })),
      answer: ranked,
      explain: ranked.map((w) => `${w === "." ? "the full stop" : w} ${formatFixed(table[target][w], 3)}`).join(", ") + ".",
    };
  }
}

/** The word lists for question 5 (counts drawn fresh). */
const ep02Q05Lists = [["low", "lower", "newest", "widest"], ["sat", "mat", "rat", "set"], ["tea", "eat", "seat", "team"]];

/** Question 5. Which pair does BPE merge first? */
export function ep02Q05(rng) {
  for (;;) {
    const words = rng.pick(ep02Q05Lists);
    const strips = words.map((w) => ({ symbols: ["_", ...w], count: rng.int(2, 9) }));
    const pairs = bpePairCounts(strips);
    const best = bpeBestPair(pairs);
    const sorted = [...pairs].sort((x, y) => y[1] - x[1]);
    if (sorted[1][1] === best.count) continue;
    const pick = [sorted[0], ...rng.shuffle(sorted.slice(1, 6)).slice(0, 3)];
    const label = (key) => key.replace("|", " + ");
    return {
      id: "ep02-q05", concept: "Byte-pair encoding", fromEpisode: 2, format: "choice",
      prompt: `A text has these words: ${strips.map((s) => `${s.symbols.slice(1).join("")} ×${s.count}`).join(", ")}. `
        + "Each word starts as letters with _ for its space. Which pair does byte-pair encoding merge first?",
      answer: sorted[0][0],
      options: rng.shuffle(pick.map(([key, count]) => ({
        id: key, text: label(key),
        why: key === sorted[0][0] ? `Right: it occurs ${count} times, more than any other pair.` : `It occurs only ${count} times.`,
      }))),
      explain: `Count each neighbouring pair, weighted by how often its word occurs: ${label(sorted[0][0])} occurs ${sorted[0][1]} times, the most.`,
    };
  }
}
