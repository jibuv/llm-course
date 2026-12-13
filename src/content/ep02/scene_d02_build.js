/**
 * scene_d02_build.js — ep02-d2 "Build a word": the learner sets four bars;
 * the nearest of Tiny's words (by cosine similarity, which the episode
 * explains later) lights up as the bars move. Then pure animal and pure
 * place are shown.
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { vectorNearest } from "../../domain/vector_math.js";
import { ep02F, ep02Tiny, ep02Tones, ep02Bars } from "./ep02_draw.js";
import { sceneText, sceneN } from "../shared/scene_draw.js";

const ep02d2V = ep02F.embeddings.vectors;
const ep02d2State = { list: {}, ask: null, demo: null };

/**
 * Tiny's ten words in a column; the nearest to `v` glows.
 *
 * @param {number[]} v The vector to compare.
 * @returns {void}
 */
function ep02d2Show(v) {
  const ranked = vectorNearest(v, ep02d2V);
  const best = ranked.length ? ranked[0].cosine : null;
  for (const word of ep02Tiny.vocab) {
    const row = ep02d2State.list[word];
    const hit = ranked.find((r) => r.word === word);
    row.classList.toggle("ep02-near", best !== null && hit && Math.abs(hit.cosine - best) < 1e-9);
  }
}

/**
 * Word column on the right; empty widget space on the left.
 *
 * @returns {void}
 */
function ep02d2Setup(ctx) {
  stageAmbient(ctx, { seed: 32 });
  sceneText(ctx, ctx.root, "nearest word", 1180, 110, { cls: "ep02-label" });
  ep02Tiny.vocab.forEach((word, i) => {
    const row = ctx.el("g", { class: "ep02-near-row" });
    ctx.el("rect", { x: 1170, y: 132 + i * 52, width: 300, height: 44, rx: 22, class: "ep02-near-plate" }, row);
    sceneText(ctx, row, word, 1200, 163 + i * 52, { cls: "ep02-label" });
    ep02d2State.list[word] = row;
  });
  ep02d2State.ask = ctx.el("g");
  ep02d2State.demo = ctx.el("g");
  ep02d2Show([0, 0, 0, 1]);
}

/**
 * Show a fixed vector as bars beside the list, and light its nearest word.
 *
 * @returns {Promise<void>}
 */
async function ep02d2Demo(ctx, axis) {
  ep02d2State.demo.replaceChildren();
  ep02d2State.ask.replaceChildren();
  const group = ep02Bars(ctx, ep02d2State.demo, axis.vector, 360, 470, { scale: 220, bar: 70, gap: 50, values: true });
  sceneText(ctx, ep02d2State.demo, axis.words.join(" and ") + ": " + sceneN(axis.best, 3), 520, 600, { cls: "ep02-label", anchor: "middle", tone: "blade" });
  ep02d2Show(axis.vector);
  await ctx.animate(group, [{ opacity: 0 }, { opacity: 1 }], { duration: 600 });
  await ctx.wait(1400);
}

const ep02d2Axes = ep02F.embeddings.axis_nearest;

/** ep02-d2. */
export const ep02Decision2 = {
  id: "ep02-d2",
  title: "Build a word",
  kind: "decision",
  setup: ep02d2Setup,
  beats: [
    {
      caption: "Make a vector of your own. Drag the bars, or use the arrow keys, and watch which word it lands nearest to. Press Done when you have tried a few.",
      run: async (ctx) => {
        ep02d2State.ask.replaceChildren();
        await ctx.ask({
          type: "vector", root: ep02d2State.ask, x: 200, y: 560, height: 360, gap: 130, barWidth: 70,
          values: [0, 0, 0, 1], labels: ep02F.embeddings.dimensions, tones: ep02Tones,
          min: -1, max: 1, step: 0.1, answer: [0.8, 0.1, 0.2, 0],
          onChange: (values) => ep02d2Show(values),
        });
      },
    },
    {
      caption: `Pure animal points closest to ${ep02d2Axes.animal.words[0]}. Pure place points at ${ep02d2Axes.place.words.join(" and ")} equally. Meaning is direction.`,
      more: `A vector with a 1 in one place and 0 everywhere else points straight along one axis. Pure animal is 1, 0, 0, 0.

The nearest word is the one with the highest cosine similarity. Cat wins for animal (${sceneN(ep02d2Axes.animal.best, 3)}), because its row is almost entirely animal. Mat and rug tie for place (${sceneN(ep02d2Axes.place.best, 3)}): their rows point in the same direction.

So a word's meaning is its direction. How long the arrow is matters much less than where it points.`,
      run: async (ctx) => {
        await ep02d2Demo(ctx, ep02d2Axes.animal);
        await ep02d2Demo(ctx, ep02d2Axes.place);
      },
    },
  ],
};
