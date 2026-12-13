/**
 * scene_s01_d01.js — ep10-s1 "The Label Shop", ep10-s2 "Reading the label" and
 * ep10-d1 "What is A3B?".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { sceneText, sceneFadeIn, sceneFadeOut, sceneWord } from "../shared/scene_draw.js";
import { ep10F, ep10Moe, ep10Parts, ep10NameRow, ep10AsOf } from "./ep10_world.js";

const ep10s1State = { whole: null, row: null };

/** ep10-s1. */
export const ep10Scene1 = {
  id: "ep10-s1",
  title: "The Label Shop",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1001 });
    ep10s1State.whole = sceneText(ctx, ctx.root, ep10F.name, 800, 330, { cls: "scene-label", anchor: "middle", size: 48, tone: "label" });
    ep10s1State.whole.setAttribute("opacity", "0");
    ep10s1State.row = ctx.el("g", { opacity: 0 });
    ep10NameRow(ctx, ep10s1State.row, 330, 40);
    ep10AsOf(ctx, ctx.root, 160, 600);
  },
  beats: [
    { caption: "You want a model to run on your own machine. The download page offers files with long names like this one.", run: (ctx) => sceneFadeIn(ctx, ep10s1State.whole, 900) },
    { caption: `It is not a random string. It has ${sceneWord(ep10Parts.length)} parts, and each one tells you something you need before you download.`, run: async (ctx) => { await sceneFadeOut(ctx, ep10s1State.whole, 500); await sceneFadeIn(ctx, ep10s1State.row, 700); } },
  ],
};

const ep10s2Groups = [[0, 1, 2], [3, 4], [5, 6]];
const ep10s2State = { rows: [] };

/** ep10-s2. */
export const ep10Scene2 = {
  id: "ep10-s2",
  title: "Reading the label",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1002 });
    ep10NameRow(ctx, ctx.root, 140, 34);
    ep10s2State.rows = ep10Parts.map((p, i) => {
      const g = ctx.el("g", { opacity: 0 });
      sceneText(ctx, g, p.text, 400, 260 + i * 56, { cls: "scene-label", anchor: "end", tone: "label" });
      sceneText(ctx, g, p.meaning, 430, 260 + i * 56, { cls: "scene-small" });
      return g;
    });
  },
  beats: [
    { caption: `First the family, then two sizes. ${ep10Parts[1].text} is the total number of parameters. ${ep10Parts[2].text} says only about ${ep10Moe.active_b} billion of them work on each token.`, run: async (ctx) => { for (const i of ep10s2Groups[0]) await sceneFadeIn(ctx, ep10s2State.rows[i], 500); } },
    { caption: `${ep10Parts[3].text} means instruction tuned, ready to chat. A base model only continues text. ${ep10Parts[4].text} is a release date: year ${ep10Parts[4].text.slice(0, 2)}, month ${ep10Parts[4].text.slice(2)}.`, run: async (ctx) => { for (const i of ep10s2Groups[1]) await sceneFadeIn(ctx, ep10s2State.rows[i], 500); } },
    { caption: `Last, what you met in the Press: ${ep10Parts[5].text}, a 4-bit K-quant, saved as a GGUF file.`, run: async (ctx) => { for (const i of ep10s2Groups[2]) await sceneFadeIn(ctx, ep10s2State.rows[i], 500); } },
  ],
};

const ep10d1Options = [
  { id: "active", label: "3B active per token", hint: "" },
  { id: "bits", label: "3 bits per weight", hint: `The bits live in the quantisation part, ${ep10Parts[5].text}.` },
  { id: "bytes", label: "3 billion bytes", hint: `B counts parameters, as in ${ep10Parts[1].text}, not bytes.` },
  { id: "version", label: "version A3", hint: `The version is in the family, ${ep10Parts[0].text}, and the date, ${ep10Parts[4].text}.` },
];
const ep10d1State = { ask: null };

/** ep10-d1. */
export const ep10Decision1 = {
  id: "ep10-d1",
  title: "What is A3B?",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1003 });
    ep10NameRow(ctx, ctx.root, 150, 34);
    ep10d1State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: `What does ${ep10Parts[2].text} tell you about this model?`,
      run: async (ctx) => {
        for (;;) {
          ep10d1State.ask.replaceChildren();
          const chosen = await ctx.ask({
            type: "choice", root: ep10d1State.ask, prompt: `What is ${ep10Parts[2].text}?`, answer: "active",
            options: ep10d1Options.map((o, i) => ({ id: o.id, label: o.label, x: 160 + (i % 2) * 680, y: 280 + Math.floor(i / 2) * 140, width: 640, height: 110 })),
          });
          if (chosen === "active") return;
          ctx.hint(ep10d1Options.find((o) => o.id === chosen).hint, 4500);
          await ctx.wait(4500);
        }
      },
    },
    { caption: `A for active: about ${ep10Moe.active_b} billion parameters work on each token, out of ${ep10Moe.total_b} billion stored. A model built like that is a mixture of experts.`, run: (ctx) => ctx.wait(600) },
  ],
};
