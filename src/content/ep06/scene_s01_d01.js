/**
 * scene_s01_d01.js — ep06-s1 "The Scroll", ep06-s2 "The context window",
 * ep06-s3 "Running out of room" and ep06-d1 "What can it see?".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formatThousands } from "../../domain/format.js";
import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, scenePct, sceneWord } from "../shared/scene_draw.js";
import { ep06F, ep06Tiny, ep06Window, ep06Slots, ep06Frame } from "./ep06_world.js";

const ep06Reply = bibleFigures.ep01.generation.greedy[0].token;
const ep06Words = ep06Tiny.prompt.split(" ");
const ep06s1State = { slots: null, reply: null };

/** ep06-s1. */
export const ep06Scene1 = {
  id: "ep06-s1",
  title: "The Scroll",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 601 });
    ctx.el("rect", { class: "ep06-scroll", x: 80, y: 220, width: 1440, height: 240, rx: 30 });
    ep06s1State.slots = ep06Slots(ctx, ctx.root, [...ep06Words, ""], 300, 340, { slots: ep06Window });
    ep06Frame(ctx, ctx.root, 300, 340, 0, ep06Window - 1);
    ep06s1State.reply = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep06s1State.reply, ep06Reply, ep06s1State.slots.x(5), 350, { cls: "scene-token", anchor: "middle", tone: "cache" });
  },
  beats: [
    { caption: `Tiny wrote ${ep06Reply}. The reply is written onto the end of the scroll, and the whole text goes round again.`, run: (ctx) => sceneFadeIn(ctx, ep06s1State.reply, 900) },
    { caption: `But Tiny's scroll holds only ${sceneWord(ep06Window)} tokens: in training it never read more than ${sceneWord(ep06Window)} before predicting the next. With ${ep06Reply}, it is full.`, run: (ctx) => ctx.wait(1000) },
  ],
};

const ep06Sizes = ep06F.kv.by_context.map((r) => r.tokens);
const ep06s2State = { list: null };

/** ep06-s2. */
export const ep06Scene2 = {
  id: "ep06-s2",
  title: "The context window",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 602 });
    ep06Slots(ctx, ctx.root, [...ep06Words, ep06Reply], 300, 200);
    ep06Frame(ctx, ctx.root, 300, 200, 0, 5);
    ep06s2State.list = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep06s2State.list, `Illustration, as of ${ep06F.chat.as_of}: real windows`, 300, 360, { cls: "scene-small", tone: "muted" });
    ep06Sizes.forEach((n, i) => sceneText(ctx, ep06s2State.list, `${formatThousands(n)} tokens`, 300 + i * 300, 420, { cls: "scene-label", size: 34, tone: "edge" }));
    sceneText(ctx, ep06s2State.list, `counted in tokens, not words: cut by BPE the prompt was ${bibleFigures.ep02.bpe.prompt_tokens.length} tokens, not ${ep06Words.length}`, 300, 520, { cls: "scene-label" });
  },
  beats: [
    { caption: "A model can attend only to the tokens inside its context window. Everything it uses to predict must fit inside.", run: (ctx) => ctx.wait(1200) },
    {
      caption: `Real windows run from ${formatThousands(ep06Sizes[0])} tokens to ${formatThousands(ep06Sizes[ep06Sizes.length - 1])} and more. They are counted in tokens, not words.`,
      run: (ctx) => sceneFadeIn(ctx, ep06s2State.list, 1000),
    },
  ],
};

const ep06T = ep06F.truncation;
const ep06s3State = { rows: [] };

/** ep06-s3. */
export const ep06Scene3 = {
  id: "ep06-s3",
  title: "Running out of room",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 603 });
    ep06s3State.rows = ep06T.map((r, i) => {
      const g = ctx.el("g", { opacity: 0 });
      const shown = ep06Words.map((w, j) => (j < r.dropped ? "·" : w)).join("  ");
      sceneText(ctx, g, shown, 140, 130 + i * 100, { cls: "scene-token", size: 34, tone: r.dropped >= 3 ? "cost" : "prompt" });
      sceneText(ctx, g, r.top.map((t) => `${t.token} ${scenePct(t.prob)}`).join(", "), 900, 130 + i * 100, { cls: "scene-label", size: 32, tone: r.top[0].token === ep06T[0].top[0].token ? "cache" : "cost" });
      return g;
    });
  },
  beats: [
    {
      caption: "When the text outgrows the window, the oldest tokens are dropped. Watch Tiny's answer as the start of the prompt falls away.",
      run: async (ctx) => { for (const g of ep06s3State.rows.slice(0, 3)) await sceneFadeIn(ctx, g, 500); },
    },
    {
      caption: `While sat is in view, mat stays near ${scenePct(ep06T[0].top[0].prob)}. Once only "on the" is left, Tiny says ${ep06T[3].top[0].token}, ${scenePct(ep06T[3].top[0].prob)}. Nothing warned anyone.`,
      run: async (ctx) => { for (const g of ep06s3State.rows.slice(3)) await sceneFadeIn(ctx, g, 600); },
    },
  ],
};

const ep06d1Text = ["the", "dog", "ran", "to", "the", "mat", ".", "the"];
const ep06d1Options = [
  { id: "last", label: "the last 6", hint: "" },
  { id: "first", label: "the first 6", hint: "The newest tokens are the ones it must continue from; the oldest go first." },
  { id: "all", label: "all 8", hint: "The window holds 6. Two must go." },
  { id: "spread", label: "every other token", hint: "Tokens are dropped from the start, not picked here and there." },
];
const ep06d1State = { ask: null };

/** ep06-d1. */
export const ep06Decision1 = {
  id: "ep06-d1",
  title: "What can it see?",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 604 });
    ep06Slots(ctx, ctx.root, ep06d1Text, 220, 170, { step: 165, size: 26 });
    sceneText(ctx, ctx.root, `window: ${ep06Window} tokens`, 220, 280, { cls: "scene-label", tone: "edge" });
    ep06d1State.ask = ctx.el("g");
    ep06d1State.frame = ctx.el("g", { opacity: 0 });
    ep06Frame(ctx, ep06d1State.frame, 220, 170, 2, 7, 165);
  },
  beats: [
    {
      caption: `This text is ${sceneWord(ep06d1Text.length)} tokens; the window holds ${sceneWord(ep06Window)}. Which tokens does the model see when it predicts what comes next?`,
      run: async (ctx) => {
        for (;;) {
          ep06d1State.ask.replaceChildren();
          const chosen = await ctx.ask({
            type: "choice", root: ep06d1State.ask, prompt: "Which tokens?", answer: "last",
            options: ep06d1Options.map((o, i) => ({ id: o.id, label: o.label, x: 160 + (i % 2) * 650, y: 340 + Math.floor(i / 2) * 130, width: 600, height: 100 })),
          });
          if (chosen === "last") return;
          ctx.hint(ep06d1Options.find((o) => o.id === chosen).hint, 4500);
          await ctx.wait(4500);
        }
      },
    },
    { caption: "The last six: the first the and dog fall off. If they mattered, the model never knows.", run: (ctx) => sceneFadeIn(ctx, ep06d1State.frame, 800) },
  ],
};
