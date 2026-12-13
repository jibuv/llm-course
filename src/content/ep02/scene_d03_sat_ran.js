/**
 * scene_d03_sat_ran.js — ep02-d3 "Your turn: sat · ran": the learner picks
 * the dot product from four answers; each wrong one is a real mistake (only
 * the biggest product, every number added, the two sums multiplied), all
 * computed from the vectors. Then the products drop in.
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formulaDraw, formulaHide, formulaReveal } from "../../interfaces/formula/formula_draw.js";
import { vectorDot } from "../../domain/vector_math.js";
import { ep02F } from "./ep02_draw.js";
import { sceneN } from "../shared/scene_draw.js";
import { ep02Column } from "./ep02_columns.js";
import { ep02DotNumbers } from "./ep02_formulas.js";

const ep02d3A = ep02F.embeddings.vectors.sat;
const ep02d3B = ep02F.embeddings.vectors.ran;
const ep02d3State = { a: null, b: null, ask: null, products: null };
const ep02d3Sum = (v) => v.reduce((s, x) => s + x, 0);

/** The four answers on offer, each with the mistake that produces it. */
const ep02d3Options = [
  { id: "right", value: vectorDot(ep02d3A, ep02d3B), hint: "" },
  { id: "largest", value: Math.max(...ep02d3A.map((x, i) => x * ep02d3B[i])),
    hint: "That is only the biggest product. Add all four products." },
  { id: "added", value: ep02d3Sum(ep02d3A) + ep02d3Sum(ep02d3B),
    hint: "That adds every number. Multiply each pair first, then add the products." },
  { id: "sums", value: ep02d3Sum(ep02d3A) * ep02d3Sum(ep02d3B),
    hint: "That multiplies the two totals. Multiply number by number instead." },
];

/**
 * Columns on the left; the products line hidden on the right.
 *
 * @returns {void}
 */
function ep02d3Setup(ctx) {
  stageAmbient(ctx, { seed: 33 });
  ep02d3State.a = ep02Column(ctx, ctx.root, "sat", ep02d3A, 110, 200);
  ep02d3State.b = ep02Column(ctx, ctx.root, "ran", ep02d3B, 230, 200);
  ep02d3State.ask = ctx.el("g");
  const formula = ep02DotNumbers("sat", ep02d3A, "ran", ep02d3B);
  ep02d3State.products = formulaDraw(ctx, formula.products, { x: 520, y: 620, size: 42 });
  formulaHide(ep02d3State.products, ["eq", "p1", "plus1", "p2", "plus2", "p3", "plus3", "p4", "eq2", "sum"]);
}

/**
 * Ask until the right answer is chosen.
 *
 * @returns {Promise<void>}
 */
async function ep02d3Ask(ctx) {
  const shuffled = [ep02d3Options[2], ep02d3Options[0], ep02d3Options[3], ep02d3Options[1]];
  for (;;) {
    ep02d3State.ask.replaceChildren();
    const chosen = await ctx.ask({
      type: "choice", root: ep02d3State.ask, prompt: "sat · ran = ?", answer: "right",
      options: shuffled.map((o, i) => ({
        id: o.id, label: sceneN(o.value, 2), x: 520 + (i % 2) * 380, y: 220 + Math.floor(i / 2) * 130, width: 340, height: 100,
      })),
    });
    if (chosen === "right") return;
    ctx.hint(ep02d3Options.find((o) => o.id === chosen).hint, 4000);
    await ctx.wait(4000);
  }
}

/** ep02-d3. */
export const ep02Decision3 = {
  id: "ep02-d3",
  title: "Your turn: sat · ran",
  kind: "decision",
  setup: ep02d3Setup,
  beats: [
    { caption: "Work out sat · ran: multiply number by number, then add. Choose your answer.", run: ep02d3Ask },
    {
      caption: `Right: ${sceneN(ep02d3Options[0].value, 2)}. Almost all of it comes from the action numbers, where both words are strong.`,
      more: `Multiply position by position, then add:

sat · ran = ${ep02d3A.map((x, i) => `${sceneN(x)} × ${sceneN(ep02d3B[i])}`).join(" + ")}
= ${ep02d3A.map((x, i) => sceneN(x * ep02d3B[i], 2)).join(" + ")} = ${sceneN(ep02d3Options[0].value, 2)}.

Common slips: adding all eight numbers instead of multiplying pairs, or multiplying each word's numbers among themselves. The rule is always pairs at the same position, multiplied, then summed.`,
      run: async (ctx) => {
        for (const id of ["eq", "p1", "plus1", "p2", "plus2", "p3", "plus3", "p4", "eq2", "sum"]) {
          await formulaReveal(ctx, ep02d3State.products, id, 260);
        }
      },
    },
  ],
};
