/**
 * scene_d04_rank.js — ep02-d4 "Nearest to dog": the learner ranks four words
 * by cosine similarity to dog, dragging each into its place; then the
 * cosines appear. The order comes from the bible's cosine table.
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { ep02F, ep02Bars } from "./ep02_draw.js";
import { sceneN, sceneText, sceneFadeIn } from "../shared/scene_draw.js";

const ep02d4Words = ["cat", "ran", "mat", "."];
const ep02d4Ranked = ep02d4Words.slice().sort((a, b) => ep02F.embeddings.cosine_matrix.dog[b] - ep02F.embeddings.cosine_matrix.dog[a]);
const ep02d4Places = ["closest", "second", "third", "furthest"];
const ep02d4State = { ask: null, values: null };

/**
 * Dog's bars at the top; four places; hidden cosines.
 *
 * @returns {void}
 */
function ep02d4Setup(ctx) {
  stageAmbient(ctx, { seed: 34 });
  ep02Bars(ctx, ctx.root, ep02F.embeddings.vectors.dog, 120, 230, { scale: 120, bar: 30, gap: 8 });
  sceneText(ctx, ctx.root, "dog", 188, 280, { cls: "ep02-label", anchor: "middle", tone: "prompt" });
  ep02d4State.ask = ctx.el("g");
  ep02d4State.values = ctx.el("g", { opacity: 0 });
  ep02d4Ranked.forEach((word, i) => {
    sceneText(ctx, ep02d4State.values, `${word}: ${sceneN(ep02F.embeddings.cosine_matrix.dog[word], 3)}`, 1330, 165 + i * 110,
      { cls: "ep02-label", tone: "blade" });
  });
}

/**
 * The drag: each word into its place.
 *
 * @returns {Object} The interaction.
 */
function ep02d4Interaction() {
  const items = ep02d4Words.map((word, i) => ({ id: word, label: word, x: 160 + (i % 2) * 180, y: 420 + Math.floor(i / 2) * 90, width: 140, height: 56 }));
  const targets = ep02d4Places.map((place, i) => ({ id: place, label: place, colour: "var(--colour-teal)", x: 600, y: 120 + i * 110, width: 680, height: 74 }));
  const pairs = Object.fromEntries(ep02d4Ranked.map((word, i) => [word, ep02d4Places[i]]));
  const hints = {
    cat: "Cat is an animal, like dog: nearly the same direction.",
    ran: "Ran shares dog's action number and a little of its animal.",
    mat: "Mat is a place: it shares almost nothing with dog.",
    ".": "The full stop points the other way: its numbers are negative where dog's are positive.",
  };
  return { type: "drag", items, targets, pairs, answer: pairs, hintFor: (id) => hints[id] };
}

/** ep02-d4. */
export const ep02Decision4 = {
  id: "ep02-d4",
  title: "Nearest to dog",
  kind: "decision",
  setup: ep02d4Setup,
  beats: [
    {
      caption: "Rank these four by how close they are to dog in direction. Drag each into its place.",
      run: async (ctx) => {
        ep02d4State.ask.replaceChildren();
        await ctx.ask({ ...ep02d4Interaction(), root: ep02d4State.ask });
      },
    },
    {
      caption: "A dot product asks how much two vectors agree. The model will ask that question millions of times.",
      more: `The ranking uses cosine similarity with dog, so length does not matter, only direction.

Cat shares dog's strong animal number, so it is closest. Ran is partly animal and strongly action, which dog also has a little of. Mat is almost all place, which dog lacks. The full stop has negative numbers where dog is positive, so its cosine is below zero: furthest.

Asking "how much do these two vectors agree?" is the single most repeated calculation inside a language model.`,
      run: (ctx) => sceneFadeIn(ctx, ep02d4State.values, 900),
    },
  ],
};
