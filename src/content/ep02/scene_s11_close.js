/**
 * scene_s11_close.js — ep02-s11 "Five vectors": the prompt is now five
 * vectors; the two "the"s are identical, and nothing yet says which came
 * first (a question for the tower).
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { ep02F, ep02Tiny, ep02Bars } from "./ep02_draw.js";
import { sceneText, sceneWord } from "../shared/scene_draw.js";

const ep02s11Words = ep02Tiny.prompt.split(" ");
const ep02s11State = { groups: [], question: null };

/**
 * Five hidden bar groups in a row, and a hidden question mark.
 *
 * @returns {void}
 */
function ep02s11Setup(ctx) {
  stageAmbient(ctx, { seed: 31 });
  ep02s11State.groups = ep02s11Words.map((word, i) => {
    const g = ctx.el("g", { opacity: 0 });
    const x = 220 + i * 250;
    ep02Bars(ctx, g, ep02F.embeddings.vectors[word], x, 420, { scale: 200, bar: 34, gap: 10, values: true });
    sceneText(ctx, g, word, x + 82, 480, { cls: "ep02-label", anchor: "middle", tone: "prompt" });
    return g;
  });
  ep02s11State.question = ctx.el("g", { opacity: 0 });
  ctx.el("path", { d: "M 302 560 Q 800 660 1302 560", class: "ep02-link" }, ep02s11State.question);
  sceneText(ctx, ep02s11State.question, "?", 800, 592, { cls: "ep02-big", anchor: "middle", tone: "blade" });
}

/** ep02-s11. */
export const ep02Scene11 = {
  id: "ep02-s11",
  title: "Five vectors",
  kind: "film",
  setup: ep02s11Setup,
  beats: [
    {
      caption: `The prompt has become ${sceneWord(ep02s11Words.length)} vectors of ${sceneWord(ep02Tiny.d_model)} numbers each. No letters are left.`,
      run: async (ctx) => {
        for (const g of ep02s11State.groups) {
          await ctx.animate(g, [{ opacity: 0 }, { opacity: 1 }], { duration: 450 });
          g.setAttribute("opacity", "1");
        }
      },
    },
    {
      caption: "But look: the first and last tokens are both the, with identical vectors. Nothing yet says which one came first.",
      more: `Each token has been swapped for its row of the table, and the row depends only on which token it is. Both "the"s in the prompt get exactly the same ${sceneWord(ep02Tiny.d_model)} numbers.

So far nothing records order. "The cat sat on the" and "the the on sat cat" would give the same set of vectors, just shuffled. Yet order clearly matters to meaning.

Episode 4 shows how the model adds position to each vector, so the first "the" and the last "the" can be told apart.`,
      run: async (ctx) => {
        const twins = [ep02s11State.groups[0], ep02s11State.groups[4]];
        await ctx.animate(ep02s11State.question, [{ opacity: 0 }, { opacity: 1 }], { duration: 700 });
        ep02s11State.question.setAttribute("opacity", "1");
        await Promise.all(twins.map((g) => ctx.animate(g, [{ opacity: 1 }, { opacity: 0.35 }, { opacity: 1 }, { opacity: 0.35 }, { opacity: 1 }],
          { duration: 2000 })));
      },
    },
  ],
};
