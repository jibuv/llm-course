/**
 * ep02_formulas.js — the formulas of episode 2, built from Tiny's vectors:
 * the dot product in symbols and in numbers, length and cosine similarity.
 * Every number is computed from `bibleFigures`, never typed.
 */

import { fNum, fVar, fOp, fRow, fSub, fSup, fSqrt, fFrac, fParen, fText } from "../../domain/formula/formula_nodes.js";
import { vectorDot, vectorLength } from "../../domain/vector_math.js";
import { ep02Tones } from "./ep02_draw.js";
import { sceneN } from "../shared/scene_draw.js";

/**
 * a · b = a₁b₁ + a₂b₂ + a₃b₃ + a₄b₄, each term with id "t1".."t4" in its dimension's tone.
 *
 * @returns {Object} The formula.
 */
export function ep02DotSymbols() {
  const items = [fRow([fVar("a"), fOp("·"), fVar("b")], { id: "lhs" }), fOp("=", { id: "eq" })];
  ep02Tones.forEach((tone, i) => {
    if (i) items.push(fOp("+", { id: `plus${i}` }));
    items.push(fRow([fSub(fVar("a"), fNum(i + 1)), fSub(fVar("b"), fNum(i + 1))], { id: `t${i + 1}`, tone }));
  });
  return fRow(items);
}

/**
 * "cat · dog = 0.9 × 0.9 + …" and its products line "= 0.81 + … = 0.82".
 *
 * @param {string} nameA The first word.
 * @param {number[]} a Its vector.
 * @param {string} nameB The second word.
 * @param {number[]} b Its vector.
 * @returns {{pairs: Object, products: Object, dot: number}} The two formulas and the dot product.
 */
export function ep02DotNumbers(nameA, a, nameB, b) {
  const pairs = [fRow([fText(nameA), fOp("·"), fText(nameB)], { id: "lhs" }), fOp("=", { id: "eq" })];
  const products = [fOp("=", { id: "eq" })];
  ep02Tones.forEach((tone, i) => {
    if (i) {
      pairs.push(fOp("+", { id: `plus${i}` }));
      products.push(fOp("+", { id: `plus${i}` }));
    }
    pairs.push(fRow([fNum(sceneN(a[i])), fOp("×"), fNum(sceneN(b[i]))], { id: `t${i + 1}`, tone }));
    products.push(fNum(sceneN(a[i] * b[i], 2), { id: `p${i + 1}`, tone }));
  });
  const dot = vectorDot(a, b);
  products.push(fOp("=", { id: "eq2" }), fNum(sceneN(dot, 2), { id: "sum" }));
  return { pairs: fRow(pairs), products: fRow(products), dot };
}

/**
 * |a| = √(a₁² + a₂² + a₃² + a₄²), and the same with a word's numbers.
 *
 * @param {string} [name] A word, for the numbers version.
 * @param {number[]} [v] Its vector.
 * @returns {Object} The formula.
 */
export function ep02Length(name, v) {
  const inside = [];
  ep02Tones.forEach((tone, i) => {
    if (i) inside.push(fOp("+"));
    inside.push(v ? fNum(sceneN(v[i] * v[i], 2), { id: `s${i + 1}`, tone })
      : fSup(fSub(fVar("a"), fNum(i + 1)), fNum(2), { id: `s${i + 1}`, tone }));
  });
  const lhs = v ? fRow([fText("|"), fText(name), fText("|")]) : fRow([fText("|"), fVar("a"), fText("|")]);
  const items = [fRow([lhs], { id: "lhs" }), fOp("=", { id: "eq" }), fSqrt(fRow(inside), { id: "root" })];
  if (v) items.push(fOp("=", { id: "eq2" }), fNum(sceneN(vectorLength(v), 3), { id: "value" }));
  return fRow(items);
}

/**
 * cos θ = a · b / (|a| |b|), optionally with two words' numbers filled in.
 *
 * @returns {Object} The formula.
 */
export function ep02Cosine(nameA, a, nameB, b) {
  if (!a) {
    return fRow([fText("cos\u2009", { id: "lhs" }), fVar("θ", { id: "theta" }), fOp("=", { id: "eq" }),
      fFrac(fRow([fVar("a"), fOp("·"), fVar("b")], { id: "top" }),
        fRow([fParen(fVar("a"), "|"), fText("\u2009"), fParen(fVar("b"), "|")], { id: "bottom" }), { id: "frac" })]);
  }
  const cosine = vectorDot(a, b) / (vectorLength(a) * vectorLength(b));
  return fRow([fText(`cos(${nameA}, ${nameB})`, { id: "lhs" }), fOp("=", { id: "eq" }),
    fFrac(fNum(sceneN(vectorDot(a, b), 2), { id: "top" }),
      fRow([fNum(sceneN(vectorLength(a), 3)), fOp("×"), fNum(sceneN(vectorLength(b), 3))], { id: "bottom" }), { id: "frac" }),
    fOp("=", { id: "eq2" }), fNum(sceneN(cosine, 3), { id: "value" })]);
}
