/**
 * scene_s09_length.js — ep02-s9 "Length gets in the way": doubling cat
 * doubles its dot product with dog; a vector's length, built term by term.
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { vectorDot } from "../../domain/vector_math.js";
import { ep02F, ep02Bars } from "./ep02_draw.js";
import { sceneN, sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { ep02Length } from "./ep02_formulas.js";

const ep02s9V = ep02F.embeddings.vectors;
const ep02s9Double = ep02s9V.cat.map((x) => 2 * x);
const ep02s9State = { one: null, two: null, symbols: null, numbers: null };
const ep02s9Ids = ["lhs", "eq", "root", "s1", "s2", "s3", "s4"];

/**
 * cat and doubled cat as bars; two hidden length formulas.
 *
 * @returns {void}
 */
function ep02s9Setup(ctx) {
  stageAmbient(ctx, { seed: 29 });
  ep02s9State.one = ctx.el("g");
  ep02Bars(ctx, ep02s9State.one, ep02s9V.cat, 160, 330, { scale: 120, bar: 30, gap: 8, values: true });
  sceneText(ctx, ep02s9State.one, "cat", 228, 380, { cls: "ep02-label", anchor: "middle", tone: "prompt" });
  sceneText(ctx, ep02s9State.one, `cat · dog = ${sceneN(vectorDot(ep02s9V.cat, ep02s9V.dog), 2)}`, 160, 440, { cls: "ep02-label" });
  ep02s9State.two = ctx.el("g", { opacity: 0 });
  ep02Bars(ctx, ep02s9State.two, ep02s9Double, 560, 330, { scale: 120, bar: 30, gap: 8, values: true });
  sceneText(ctx, ep02s9State.two, "2 × cat", 628, 380, { cls: "ep02-label", anchor: "middle", tone: "prompt" });
  sceneText(ctx, ep02s9State.two, `(2 × cat) · dog = ${sceneN(ep02F.embeddings.doubled_cat_dot_dog, 2)}`, 560, 440, { cls: "ep02-label" });
  ep02s9State.symbols = formulaDraw(ctx, ep02Length(), { x: 160, y: 560, size: 44 });
  ep02s9State.numbers = formulaDraw(ctx, ep02Length("cat", ep02s9V.cat), { x: 760, y: 560, size: 44 });
  formulaHide(ep02s9State.symbols, ep02s9Ids);
  formulaHide(ep02s9State.numbers, [...ep02s9Ids, "eq2", "value"]);
}

/** ep02-s9. */
export const ep02Scene9 = {
  id: "ep02-s9",
  title: "Length gets in the way",
  kind: "film",
  setup: ep02s9Setup,
  beats: [
    {
      caption: `The dot product has a flaw: it grows with length. Double cat and its dot product with dog doubles to ${sceneN(ep02F.embeddings.doubled_cat_dot_dog, 2)}, though its meaning has not changed.`,
      run: (ctx) => sceneFadeIn(ctx, ep02s9State.two, 900),
    },
    {
      caption: `A vector's length: square its numbers, add them, take the square root. For cat it is ${sceneN(ep02F.embeddings.lengths.cat, 3)}.`,
      more: `This is Pythagoras' theorem, extended to four numbers. For an arrow with sides 3 and 4, the length is √(3² + 4²) = √25 = 5.

For cat: √(${ep02s9V.cat.map((x) => `${sceneN(x)}²`).join(" + ")}) = √(${ep02s9V.cat.map((x) => sceneN(x * x, 2)).join(" + ")}) = ${sceneN(ep02F.embeddings.lengths.cat, 3)}.

Doubling every number doubles the length too. That is why the dot product doubled: it measures direction and length mixed together. To compare meaning alone, the length must be taken out.`,
      run: async (ctx) => {
        await formulaBuild(ctx, ep02s9State.symbols, ep02s9Ids, { each: 350 });
        await formulaBuild(ctx, ep02s9State.numbers, [...ep02s9Ids, "eq2", "value"], { each: 350 });
      },
    },
  ],
};
