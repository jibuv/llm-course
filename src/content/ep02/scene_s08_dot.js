/**
 * scene_s08_dot.js — ep02-s8 "The dot product": the formula builds term by
 * term beside cat's and dog's columns; each product flies out of its pair of
 * cells into the sum; then cat · mat for contrast.
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formulaDraw, formulaBuild, formulaHide, formulaReveal } from "../../interfaces/formula/formula_draw.js";
import { fRow, fText, fOp } from "../../domain/formula/formula_nodes.js";
import { ep02F } from "./ep02_draw.js";
import { sceneN } from "../shared/scene_draw.js";
import { ep02Column, ep02LightPair } from "./ep02_columns.js";
import { ep02DotSymbols, ep02DotNumbers } from "./ep02_formulas.js";

const ep02s8V = ep02F.embeddings.vectors;
const ep02s8State = { cat: null, other: null, symbols: null, pairs: null, products: null, mat: null };
const ep02s8Ids = ["t1", "plus1", "t2", "plus2", "t3", "plus3", "t4"];

/**
 * Columns on the left; three formula lines on the right, all hidden.
 *
 * @returns {void}
 */
function ep02s8Setup(ctx) {
  stageAmbient(ctx, { seed: 28 });
  ep02s8State.cat = ep02Column(ctx, ctx.root, "cat", ep02s8V.cat, 110, 200);
  ep02s8State.other = ep02Column(ctx, ctx.root, "dog", ep02s8V.dog, 230, 200);
  const symbols = ep02DotSymbols();
  ep02s8State.symbols = formulaDraw(ctx, symbols, { x: 420, y: 190, size: 46 });
  formulaHide(ep02s8State.symbols, ["lhs", "eq", ...ep02s8Ids]);
  const dog = ep02DotNumbers("cat", ep02s8V.cat, "dog", ep02s8V.dog);
  ep02s8State.pairs = formulaDraw(ctx, dog.pairs, { x: 420, y: 330, size: 42 });
  ep02s8State.products = formulaDraw(ctx, dog.products, { x: 560, y: 440, size: 42 });
  formulaHide(ep02s8State.pairs, ["lhs", "eq", ...ep02s8Ids]);
  formulaHide(ep02s8State.products, ["eq", "p1", "plus1", "p2", "plus2", "p3", "plus3", "p4", "eq2", "sum"]);
  const mat = ep02DotNumbers("cat", ep02s8V.cat, "mat", ep02s8V.mat);
  ep02s8State.mat = formulaDraw(ctx, mat.products, { x: 560, y: 600, size: 42 });
  formulaHide(ep02s8State.mat, ["eq", "p1", "plus1", "p2", "plus2", "p3", "plus3", "p4", "eq2", "sum"]);
}

/**
 * Beat 1: the formula in symbols builds term by term, lighting each pair of cells.
 *
 * @returns {Promise<void>}
 */
async function ep02s8Symbols(ctx) {
  await formulaBuild(ctx, ep02s8State.symbols, ["lhs", "eq"], { each: 400 });
  for (let i = 1; i <= 4; i += 1) {
    if (i > 1) await formulaReveal(ctx, ep02s8State.symbols, `plus${i - 1}`, 250);
    await Promise.all([formulaReveal(ctx, ep02s8State.symbols, `t${i}`, 450),
      ep02LightPair(ctx, ep02s8State.cat, ep02s8State.other, i - 1)]);
  }
}

/**
 * Beat 2: the numbers go in pair by pair; each product drops into the sum.
 *
 * @returns {Promise<void>}
 */
async function ep02s8Numbers(ctx) {
  await formulaBuild(ctx, ep02s8State.pairs, ["lhs", "eq"], { each: 300 });
  await formulaReveal(ctx, ep02s8State.products, "eq", 200);
  for (let i = 1; i <= 4; i += 1) {
    if (i > 1) {
      await formulaReveal(ctx, ep02s8State.pairs, `plus${i - 1}`, 200);
      await formulaReveal(ctx, ep02s8State.products, `plus${i - 1}`, 200);
    }
    await Promise.all([formulaReveal(ctx, ep02s8State.pairs, `t${i}`, 400),
      ep02LightPair(ctx, ep02s8State.cat, ep02s8State.other, i - 1, 400)]);
    await formulaReveal(ctx, ep02s8State.products, `p${i}`, 400);
  }
  await formulaBuild(ctx, ep02s8State.products, ["eq2", "sum"], { each: 500 });
}

/**
 * Beat 3: dog's column becomes mat's; the products for cat · mat drop in.
 *
 * @returns {Promise<void>}
 */
async function ep02s8Mat(ctx) {
  await ctx.animate(ep02s8State.other.group, [{ opacity: 1 }, { opacity: 0 }], { duration: 400, fill: "forwards" });
  ep02s8State.other.group.remove();
  ep02s8State.other = ep02Column(ctx, ctx.root, "mat", ep02s8V.mat, 230, 200);
  await ctx.animate(ep02s8State.other.group, [{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
  const label = formulaDraw(ctx, fRow([fText("cat"), fOp("·"), fText("mat")]), { x: 420, y: 600, size: 42 });
  await ctx.animate(label.group, [{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
  for (const id of ["eq", "p1", "plus1", "p2", "plus2", "p3", "plus3", "p4", "eq2", "sum"]) {
    await formulaReveal(ctx, ep02s8State.mat, id, 260);
  }
}

const ep02s8Dog = ep02DotNumbers("cat", ep02s8V.cat, "dog", ep02s8V.dog);
const ep02s8MatDot = ep02DotNumbers("cat", ep02s8V.cat, "mat", ep02s8V.mat).dot;

/** ep02-s8. */
export const ep02Scene8 = {
  id: "ep02-s8",
  title: "The dot product",
  kind: "film",
  setup: ep02s8Setup,
  beats: [
    { caption: "Multiply the two vectors number by number, then add.", run: ep02s8Symbols },
    {
      caption: `Cat · dog: four products, added. ${sceneN(ep02s8Dog.dot, 2)} in all, almost all of it from the animal numbers.`,
      more: `The dot product multiplies the two lists position by position, then adds the results:

cat · dog = ${ep02s8V.cat.map((x, i) => `${sceneN(x)} × ${sceneN(ep02s8V.dog[i])}`).join(" + ")}
= ${ep02s8V.cat.map((x, i) => sceneN(x * ep02s8V.dog[i], 2)).join(" + ")} = ${sceneN(ep02s8Dog.dot, 2)}.

A product is big only when both numbers are big at the same position. Cat and dog are both strongly animal, so the animal product, ${sceneN(ep02s8V.cat[0] * ep02s8V.dog[0], 2)}, gives almost all of the total. A large dot product means the two vectors agree.`,
      run: ep02s8Numbers,
    },
    {
      caption: `Cat · mat = ${sceneN(ep02s8MatDot, 2)}. When two vectors share no direction, their products are small or zero.`,
      run: ep02s8Mat,
    },
  ],
};
