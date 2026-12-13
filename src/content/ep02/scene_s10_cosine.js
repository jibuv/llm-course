/**
 * scene_s10_cosine.js — ep02-s10 "Cosine similarity": divide the dot product
 * by both lengths; cat and dog worked; a gauge from −1 to 1 with three pairs.
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { ep02F } from "./ep02_draw.js";
import { sceneN, sceneText } from "../shared/scene_draw.js";
import { ep02Cosine } from "./ep02_formulas.js";

const ep02s10V = ep02F.embeddings.vectors;
const ep02s10M = ep02F.embeddings.cosine_matrix;
const ep02s10State = { symbols: null, numbers: null, gauge: null };
const ep02s10Gauge = { x1: 200, x2: 1400, y: 520 };
const ep02s10Pairs = [["cat", "dog", "right"], ["cat", "mat", "action"], ["dog", ".", "wrong"]];

/**
 * Where a cosine sits on the gauge.
 *
 * @returns {number} Stage x.
 */
function ep02s10X(c) {
  return ep02s10Gauge.x1 + ((c + 1) / 2) * (ep02s10Gauge.x2 - ep02s10Gauge.x1);
}

/**
 * Two hidden formulas and a hidden gauge.
 *
 * @returns {void}
 */
function ep02s10Setup(ctx) {
  stageAmbient(ctx, { seed: 30 });
  ep02s10State.symbols = formulaDraw(ctx, ep02Cosine(), { x: 200, y: 170, size: 48 });
  ep02s10State.numbers = formulaDraw(ctx, ep02Cosine("cat", ep02s10V.cat, "dog", ep02s10V.dog), { x: 200, y: 330, size: 44 });
  formulaHide(ep02s10State.symbols, ["lhs", "theta", "eq", "frac", "top", "bottom"]);
  formulaHide(ep02s10State.numbers, ["lhs", "eq", "frac", "top", "bottom", "eq2", "value"]);
  const g = ctx.el("g", { opacity: 0 });
  ctx.el("line", { x1: ep02s10Gauge.x1, y1: ep02s10Gauge.y, x2: ep02s10Gauge.x2, y2: ep02s10Gauge.y, class: "ep02-gauge" }, g);
  for (const [c, label] of [[-1, "−1 opposite"], [0, "0 unrelated"], [1, "1 same direction"]]) {
    ctx.el("line", { x1: ep02s10X(c), y1: ep02s10Gauge.y - 14, x2: ep02s10X(c), y2: ep02s10Gauge.y + 14, class: "ep02-gauge" }, g);
    sceneText(ctx, g, label, ep02s10X(c), ep02s10Gauge.y + 50, { cls: "ep02-small", anchor: "middle" });
  }
  ep02s10Pairs.forEach(([a, b, tone], i) => {
    const c = ep02s10M[a][b];
    const x = ep02s10X(c);
    const mark = ctx.el("g", { class: "ep02-gauge-mark", opacity: 0 }, g);
    ctx.el("circle", { cx: x, cy: ep02s10Gauge.y, r: 13, style: `fill: var(--tone-${tone})` }, mark);
    sceneText(ctx, mark, `${a} · ${b}  ${sceneN(c, 3)}`, x, ep02s10Gauge.y - 34 - (i % 2) * 40, { cls: "ep02-small", anchor: "middle", tone });
  });
  ep02s10State.gauge = g;
}

/** ep02-s10. */
export const ep02Scene10 = {
  id: "ep02-s10",
  title: "Cosine similarity",
  kind: "film",
  setup: ep02s10Setup,
  beats: [
    {
      caption: "Divide the dot product by both lengths and only the direction is left. That is the cosine similarity.",
      more: `Cosine similarity = dot product ÷ (length of a × length of b).

Dividing by the lengths cancels them out: if you double cat, the dot product doubles but so does cat's length, and the two doublings cancel. What is left depends only on the angle between the arrows.

The name comes from trigonometry: the result is exactly the cosine of that angle. You do not need trigonometry to use it, only the rule: closer to 1 means more alike.`,
      run: (ctx) => formulaBuild(ctx, ep02s10State.symbols, ["lhs", "theta", "eq", "frac", "top", "bottom"], { each: 450 }),
    },
    {
      caption: `Cat and dog: ${sceneN(ep02s10M.cat.dog, 3)}. Nearly the same direction.`,
      more: `Worked out for cat and dog:

dot product = ${sceneN(ep02F.embeddings.vectors.cat.reduce((s, x, i) => s + x * ep02s10V.dog[i], 0), 2)}
length of cat = ${sceneN(ep02F.embeddings.lengths.cat, 3)}, length of dog = ${sceneN(ep02F.embeddings.lengths.dog, 3)}
cosine = ${sceneN(ep02F.embeddings.vectors.cat.reduce((s, x, i) => s + x * ep02s10V.dog[i], 0), 2)} ÷ (${sceneN(ep02F.embeddings.lengths.cat, 3)} × ${sceneN(ep02F.embeddings.lengths.dog, 3)}) = ${sceneN(ep02s10M.cat.dog, 3)}.

${sceneN(ep02s10M.cat.dog, 3)} is very close to 1: the two arrows point almost the same way, which matches what we know about cats and dogs.`,
      run: (ctx) => formulaBuild(ctx, ep02s10State.numbers, ["lhs", "eq", "frac", "top", "bottom", "eq2", "value"], { each: 450 }),
    },
    {
      caption: `Cosine runs from 1, the same direction, through 0, unrelated, to −1, opposite. Dog and the full stop score ${sceneN(ep02s10M.dog["."], 3)}.`,
      more: `Three landmarks:
1 means the arrows point the same way (as alike as possible).
0 means they are at right angles: no shared direction, unrelated.
−1 means they point in exactly opposite directions.

Dog and the full stop score ${sceneN(ep02s10M.dog["."], 3)}: the full stop's row has negative animal, place and action numbers, so it points away from dog.

Comparing meanings by cosine similarity is used everywhere: search engines, recommendation systems, and inside the model itself.`,
      run: async (ctx) => {
        await ctx.animate(ep02s10State.gauge, [{ opacity: 0 }, { opacity: 1 }], { duration: 600 });
        ep02s10State.gauge.setAttribute("opacity", "1");
        for (const mark of ep02s10State.gauge.querySelectorAll(".ep02-gauge-mark")) {
          await ctx.animate(mark, [{ opacity: 0 }, { opacity: 1 }], { duration: 500 });
          mark.setAttribute("opacity", "1");
        }
      },
    },
  ],
};
