/**
 * lab1_world.js — Exercise 1's givens: Tiny's second head at the last word,
 * from the course's own forward pass, and the sums computed from what is shown.
 */

import { bibleFigures } from "../../bible/figures.js";
import { sceneN } from "../../shared/scene_draw.js";
import { practiceRound } from "../practice_kit.js";

export const lab1F = bibleFigures.ep04.forward;
export const lab1H = lab1F.heads[1];
export const lab1W = bibleFigures.ep04.worked_score;
export const lab1Last = lab1F.tokens.length - 1;
export const lab1Q = lab1H.q[lab1Last];
export const lab1Names = lab1F.tokens.map((t, i) => `${t} (${i})`);

/** A 2-number vector as text. @param {number[]} v @returns {string} */
export function lab1Vec(v) {
  return `[${v.map((x) => sceneN(x, 2)).join(", ")}]`;
}

/** e to each shown score, and their total. */
export const lab1Exp = lab1H.scores_last.map((s) => Math.exp(s));
export const lab1ExpSum = lab1Exp.reduce((a, b) => a + b, 0);

/** The output of the head, from the shown weights and values. */
export const lab1Out = [0, 1].map((d) => practiceRound(lab1H.weights_last.reduce((acc, w, i) => acc + w * lab1H.v[i][d], 0), 2));
