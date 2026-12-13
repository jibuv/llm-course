/**
 * lab4_world.js — Exercise 4's givens: Tiny's embeddings, its sentences as
 * chunks, the question "dog rug", and the sums computed from what is shown.
 */

import { bibleFigures } from "../../bible/figures.js";
import { sceneN } from "../../shared/scene_draw.js";
import { practiceRound } from "../practice_kit.js";

export const lab4E = bibleFigures.ep02.embeddings.vectors;
export const lab4R = bibleFigures.ep11.retrieval;
export const lab4C = bibleFigures.ep11.chunking;
export const lab4Cw = bibleFigures.ep11.cosine_worked;
export const lab4Row = lab4Cw.rows[0];
export const lab4Sentence = lab4C.rows.find((r) => r.size === Math.max(...lab4C.rows.map((x) => x.size)));

/** A vector as text, with a number of places. @param {number[]} v @param {number} [places] @returns {string} */
export function lab4Vec(v, places = 3) {
  return `[${v.map((x) => sceneN(x, places)).join(", ")}]`;
}

/** The average of some words' embeddings. @param {string[]} words @returns {number[]} */
export function lab4Mean(words) {
  return [0, 1, 2, 3].map((d) => practiceRound(words.reduce((acc, w) => acc + lab4E[w][d], 0) / words.length, 3));
}

/** The length of a vector. @param {number[]} v @returns {number} */
export function lab4Len(v) {
  return Math.sqrt(v.reduce((acc, x) => acc + x * x, 0));
}
