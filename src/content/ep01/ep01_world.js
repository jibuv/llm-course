/**
 * ep01_world.js — episode 1's shared pictures: Tiny's ten training sentences
 * as rows of words that can be highlighted phrase by phrase.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText } from "../shared/scene_draw.js";

/** Episode 1's figures, Tiny's and episode 2's tokens (for the size of a real model's token list). */
export const ep01F = bibleFigures.ep01;
export const ep01Tiny = bibleFigures.tiny;
export const ep01Typical = bibleFigures.ep02.tokens;

const ep01CorpusSize = 26;
const ep01CharW = ep01CorpusSize * 0.6;

/**
 * Draw the corpus: one sentence per row, each word its own text node.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {number} x Left edge.
 * @param {number} y Baseline of the first row.
 * @param {number} [step] Row spacing.
 * @returns {{group: Element, rows: {words: string[], x: number[], y: number}[]}} The corpus.
 */
export function ep01Corpus(ctx, parent, x, y, step = 48) {
  const group = ctx.el("g", { class: "ep01-corpus" }, parent);
  const rows = ep01Tiny.corpus.map((sentence, r) => {
    const words = sentence.split(" ");
    const xs = [];
    let cx = x;
    for (const word of words) {
      xs.push(cx);
      sceneText(ctx, group, word, cx, y + r * step, { cls: "ep01-word" });
      cx += (word.length + 1) * ep01CharW;
    }
    return { words, x: xs, y: y + r * step };
  });
  return { group, rows };
}

/**
 * Outline every occurrence of a phrase, and the word that follows it.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw the outlines.
 * @param {Object} corpus From ep01Corpus.
 * @param {string} phrase e.g. "on the".
 * @param {string} [follower] Only occurrences followed by this word, if given.
 * @returns {{marks: Element[], next: Element[]}} The phrase outlines and the following-word outlines.
 */
export function ep01Mark(ctx, parent, corpus, phrase, follower) {
  const parts = phrase.split(" ");
  const marks = [];
  const next = [];
  for (const row of corpus.rows) {
    for (let i = 0; i + parts.length < row.words.length; i += 1) {
      if (parts.some((p, k) => row.words[i + k] !== p)) continue;
      const after = row.words[i + parts.length];
      if (follower && after !== follower) continue;
      const last = i + parts.length - 1;
      const x2 = row.x[last] + row.words[last].length * ep01CharW;
      marks.push(ctx.el("rect", { class: "ep01-mark", x: row.x[i] - 6, y: row.y - 26, width: x2 - row.x[i] + 12, height: 36, rx: 10 }, parent));
      const nx = row.x[i + parts.length];
      next.push(ctx.el("rect", { class: "ep01-next", x: nx - 6, y: row.y - 26, width: after.length * ep01CharW + 12, height: 36, rx: 10 }, parent));
    }
  }
  return { marks, next };
}
