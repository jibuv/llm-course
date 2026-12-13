/**
 * scene_s01_s03.js — ep07-s1 "A request", ep07-s2 "Who writes, who grades"
 * and ep07-s3 "Fine-tuning Tiny".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { sceneText, sceneFadeIn, scenePct, sceneProbBars } from "../shared/scene_draw.js";
import { ep07F, ep07Tiny, ep07Steps, ep07Table } from "./ep07_world.js";

const ep07Start = ep07Steps[0].probes[ep07Tiny.prompt];
const ep07s1State = { card: null, bars: null };

/** ep07-s1. */
export const ep07Scene1 = {
  id: "ep07-s1",
  title: "A request",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 701 });
    ep07s1State.card = ctx.el("g", { opacity: 0 });
    ctx.el("rect", { class: "ep07-card", x: 520, y: 120, width: 560, height: 160, rx: 18 }, ep07s1State.card);
    sceneText(ctx, ep07s1State.card, `"Make it say ${ep07F.lora.target[1]}."`, 800, 215, { cls: "scene-title", anchor: "middle", tone: "deep" });
    ep07s1State.bars = sceneProbBars(ctx, ctx.root, Object.entries(ep07Start).slice(0, 2).map(([t, p]) => ({ label: t, p, tone: "student" })), { x: 520, y: 400, width: 560, step: 70 });
  },
  beats: [
    { caption: `A request arrives at the Workshop: make Tiny say ${ep07F.lora.target[1]} after "${ep07Tiny.prompt}".`, run: (ctx) => sceneFadeIn(ctx, ep07s1State.card, 900) },
    { caption: `Today Tiny says mat ${scenePct(ep07Start.mat)} and rug ${scenePct(ep07Start.rug)}. Changing that means changing its parameters: more training, of some kind.`, run: (ctx) => ep07s1State.bars.grow(900) },
  ],
};

const ep07s2Rows = [
  ["pre-training", "the world: vast amounts of text", "the next token of that text"],
  ["SFT", "people: prompts with answers", "the written answer, token by token"],
  ["instruction tuning", "people: instructions, in a chat template", "the written answer"],
  ["RLHF", "the model itself", "a reward model of people's rankings"],
];
const ep07s2State = { rows: [] };

/** ep07-s2. */
export const ep07Scene2 = {
  id: "ep07-s2",
  title: "Who writes, who grades",
  kind: "film",
  setup: (ctx) => { stageAmbient(ctx, { seed: 702 }); ep07s2State.rows = ep07Table(ctx, ctx.root, ep07s2Rows, 140); },
  beats: [
    { caption: "Every way of making a model differs in two things: who writes the text it trains on, and what each token is graded against.", run: (ctx) => sceneFadeIn(ctx, ep07s2State.rows[0], 800) },
    { caption: "Pre-training makes a base model from the world's text. Fine-tuning then trains further on chosen text: SFT and instruction tuning use answers people wrote.", run: async (ctx) => { await sceneFadeIn(ctx, ep07s2State.rows[1], 600); await sceneFadeIn(ctx, ep07s2State.rows[2], 600); } },
    { caption: "RLHF lets the model write its own answers and grades them with a reward model, itself trained on people's preferences.", run: (ctx) => sceneFadeIn(ctx, ep07s2State.rows[3], 800) },
  ],
};

const ep07s3State = { pair: null, note: null };

/** ep07-s3. */
export const ep07Scene3 = {
  id: "ep07-s3",
  title: "Fine-tuning Tiny",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 703 });
    ep07s3State.pair = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep07s3State.pair, `prompt: ${ep07F.lora.target[0]}`, 200, 220, { cls: "scene-token", size: 34 });
    sceneText(ctx, ep07s3State.pair, `answer: ${ep07F.lora.target[1]}`, 200, 290, { cls: "scene-token", size: 34, tone: "change" });
    ep07s3State.note = sceneText(ctx, ctx.root, `full fine-tuning: all ${ep07Tiny.params.trained} trained numbers move`, 200, 420, { cls: "scene-label", size: 32 });
    ep07s3State.note.setAttribute("opacity", "0");
  },
  beats: [
    { caption: `Tiny's training data is one SFT pair: the prompt, and the answer ${ep07F.lora.target[1]}. The loss is the cross-entropy of rug, as in the Training Hall.`, run: (ctx) => sceneFadeIn(ctx, ep07s3State.pair, 900) },
    { caption: `Full fine-tuning would nudge all ${ep07Tiny.params.trained} trained numbers. For a 70B model that means storing gradients for 70 billion numbers. There is a cheaper way.`, run: (ctx) => sceneFadeIn(ctx, ep07s3State.note, 900) },
  ],
};
