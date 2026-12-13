/**
 * scene_s08_s11.js — ep04-s8 "Two heads", ep04-d3 "Switch head 2 off",
 * ep04-s9 "Add, don't replace" (residual stream, RMSNorm), ep04-s10 "Floors
 * of the tower" (decoder-only) and ep04-s11 "Leaving the Tower".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { fRow, fOp, fNum, fMatrix, fVar, fSub } from "../../domain/formula/formula_nodes.js";
import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneFadeOut, sceneN, scenePct, sceneProbBars, sceneWord } from "../shared/scene_draw.js";
import { ep04F, ep04Fw, ep04Words, ep04Row, ep04Beam } from "./ep04_world.js";

const ep04s8H1 = ep04Fw.heads[0];
const ep04s8H2 = ep04Fw.heads[1];
const ep04Mx = (v, tone) => fMatrix([v.map((x) => fNum(sceneN(x, 2), tone ? { tone } : undefined))]);
const ep04s8State = { b1: null, b2: null, label: null, f: null };

/** ep04-s8. */
export const ep04Scene8 = {
  id: "ep04-s8",
  title: "Two heads",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 410 });
    ep04s8State.b1 = ctx.el("g", { opacity: 0 });
    ep04s8H1.weights_last.forEach((w, j) => ep04Beam(ctx, ep04s8State.b1, j, w, 560));
    ep04s8State.b2 = ctx.el("g", { opacity: 0 });
    ep04s8H2.weights_last.forEach((w, j) => ep04Beam(ctx, ep04s8State.b2, j, w, 560));
    ep04Row(ctx, ctx.root, 560, { lastTone: "query" });
    ep04s8State.label = sceneText(ctx, ctx.root, "", 120, 110, { cls: "scene-label", size: 34, tone: "query" });
    ep04s8State.f = formulaDraw(ctx, fRow([fMatrix([[...ep04Fw.z_last.slice(0, 2).map((x) => fNum(sceneN(x, 2), { tone: "value" })), ...ep04Fw.z_last.slice(2).map((x) => fNum(sceneN(x, 2), { tone: "key" }))]]),
      fSub(fVar("W"), fVar("o")), fOp("="), ep04Mx(ep04Fw.attn_last)], { id: "f" }), { x: 300, y: 130, size: 32 });
    formulaHide(ep04s8State.f, ["f"]);
  },
  beats: [
    {
      caption: `Tiny has two heads, each with its own three matrices. Head 1 puts ${scenePct(ep04s8H1.weights_last[4])} of its attention on the last the itself.`,
      run: async (ctx) => { ep04s8State.label.textContent = "head 1"; await sceneFadeIn(ctx, ep04s8State.b1, 1200); },
    },
    {
      caption: `Head 2, as you saw, puts ${scenePct(ep04s8H2.weights_last[2])} on sat. Each head learns its own job in training; nobody assigns them.`,
      run: async (ctx) => { await sceneFadeOut(ctx, ep04s8State.b1, 500); ep04s8State.label.textContent = "head 2"; await sceneFadeIn(ctx, ep04s8State.b2, 1200); },
    },
    {
      caption: "The two heads' outputs are joined into one vector of four numbers and multiplied by one more matrix. That is multi-head attention.",
      run: async (ctx) => { ep04s8State.label.textContent = ""; await formulaBuild(ctx, ep04s8State.f, ["f"], { each: 1000 }); },
    },
  ],
};

const ep04Off = Object.entries(ep04F.head_off.without_head_2);
const ep04d3Options = [
  { id: "start", label: "Cat or dog, as if just begun", hint: "" },
  { id: "mat", label: "Still mat: head 1 is enough", hint: "Head 1 mostly looks at the last the itself. What tells Tiny that sat and on came before?" },
  { id: "rug", label: "Rug instead of mat", hint: "Rug also needs to know a place word is coming. Which head brings in sat?" },
  { id: "flat", label: "Every token equally likely", hint: "Head 1 and the rest of Tiny still work. What would the last the alone suggest?" },
];
const ep04d3State = { ask: null, bars: null };

/** ep04-d3. */
export const ep04Decision3 = {
  id: "ep04-d3",
  title: "Switch head 2 off",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 411 });
    sceneText(ctx, ctx.root, "Head 2's values are set to zero. Tiny runs the prompt again.", 150, 130, { cls: "scene-label", size: 34 });
    ep04d3State.ask = ctx.el("g");
    ep04d3State.bars = ctx.el("g", { opacity: 0 });
  },
  beats: [
    {
      caption: "Predict before you see it: with head 2 switched off, what does Tiny say after the cat sat on the?",
      run: async (ctx) => {
        for (;;) {
          ep04d3State.ask.replaceChildren();
          const chosen = await ctx.ask({
            type: "choice", root: ep04d3State.ask, prompt: "With head 2 off?", answer: "start",
            options: ep04d3Options.map((o, i) => ({ id: o.id, label: o.label, x: 120 + (i % 2) * 690, y: 210 + Math.floor(i / 2) * 130, width: 670, height: 100 })),
          });
          if (chosen === "start") return;
          ctx.hint(ep04d3Options.find((o) => o.id === chosen).hint, 5000);
          await ctx.wait(5000);
        }
      },
    },
    {
      caption: `${ep04Off.map(([w, p]) => `${w} ${scenePct(p)}`).slice(0, 2).join(", ").replace(/^./, (c) => c.toUpperCase())}. Without head 2 the last the cannot see sat, so Tiny answers as if the sentence were just starting.`,
      run: async (ctx) => {
        ep04d3State.ask.replaceChildren();
        const chart = sceneProbBars(ctx, ep04d3State.bars, ep04Off.map(([w, p]) => ({ label: w, p, tone: "key" })), { x: 400, y: 300, width: 700, step: 70 });
        await sceneFadeIn(ctx, ep04d3State.bars, 300);
        await chart.grow(900);
      },
    },
  ],
};

const ep04s9State = { add: null, norm: null };

/** ep04-s9. */
export const ep04Scene9 = {
  id: "ep04-s9",
  title: "Add, don't replace",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 412 });
    ctx.el("line", { class: "ep04-stream", x1: 140, y1: 620, x2: 140, y2: 120 });
    sceneText(ctx, ctx.root, "residual stream", 170, 130, { cls: "scene-small", tone: "muted" });
    ep04s9State.add = formulaDraw(ctx, fRow([ep04Mx(ep04Fw.x[4]), fOp("+"), ep04Mx(ep04Fw.attn_last, "key"), fOp("="), ep04Mx(ep04Fw.x2_last)], { id: "f" }), { x: 200, y: 260, size: 34 });
    formulaHide(ep04s9State.add, ["f"]);
    ep04s9State.norm = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep04s9State.norm, `RMSNorm: [0, 0, 0, 1] → [${ep04Fw.a[4].map((v) => sceneN(v, 0)).join(", ")}]`, 200, 420, { cls: "scene-label", size: 32 });
    sceneText(ctx, ep04s9State.norm, "divide by the root mean square, so the typical size is 1", 200, 470, { cls: "scene-small", tone: "muted" });
    sceneText(ctx, ep04s9State.norm, "then the MLP from the Training Hall, its output added to the stream too", 200, 560, { cls: "scene-label" });
  },
  beats: [
    {
      caption: "Attention's output does not replace the token's vector: it is added to it. This running sum is called the residual stream.",
      run: (ctx) => formulaBuild(ctx, ep04s9State.add, ["f"], { each: 1100 }),
    },
    { caption: "The token keeps what it was, plus what it gathered. Adding instead of replacing also helps training: gradients flow straight down the stream.", run: (ctx) => ctx.wait(1200) },
    {
      caption: "Before attention and before the MLP, RMSNorm rescales the vector so its typical size is 1. Then the MLP's output is added to the stream as well.",
      run: (ctx) => sceneFadeIn(ctx, ep04s9State.norm, 1000),
    },
  ],
};

const ep04s10Layers = bibleFigures.ep06.kv.typical.layers;
const ep04s10State = { block: null, out: null, chart: null };

/** ep04-s10. */
export const ep04Scene10 = {
  id: "ep04-s10",
  title: "Floors of the tower",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 413 });
    ep04s10State.block = ctx.el("g", { opacity: 0 });
    ["RMSNorm", "attention", "add", "RMSNorm", "MLP", "add"].forEach((t, i) => {
      ctx.el("rect", { class: "ep04-floor", x: 160, y: 560 - i * 80, width: 360, height: 62, rx: 14 }, ep04s10State.block);
      sceneText(ctx, ep04s10State.block, t, 340, 600 - i * 80, { cls: "scene-label", anchor: "middle", tone: t === "attention" ? "key" : t === "MLP" ? "value" : "prompt" });
    });
    ep04s10State.out = ctx.el("g", { opacity: 0 });
    const p = ep04Fw.probs_last;
    ep04s10State.chart = sceneProbBars(ctx, ep04s10State.out, [{ label: "mat", p: p.mat }, { label: "rug", p: p.rug }], { x: 820, y: 300, width: 560, step: 80 });
  },
  beats: [
    {
      caption: `One floor: normalise, attention, add; normalise, MLP, add. Tiny has one floor. A typical 8B model repeats it ${ep04s10Layers} times.`,
      run: (ctx) => sceneFadeIn(ctx, ep04s10State.block, 1200),
    },
    { caption: "This design is decoder-only: every token looks only back, and the last token's vector, after the final floor, becomes the guess for the next.", run: (ctx) => ctx.wait(1200) },
    {
      caption: `That vector is turned into logits and probabilities, as in the Training Hall: mat ${scenePct(ep04Fw.probs_last.mat)}, rug ${scenePct(ep04Fw.probs_last.rug)}.`,
      run: async (ctx) => { await sceneFadeIn(ctx, ep04s10State.out, 600); await ep04s10State.chart.grow(900); },
    },
  ],
};

/** ep04-s11. */
export const ep04Scene11 = {
  id: "ep04-s11",
  title: "Leaving the Tower",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 414 });
    ep04Row(ctx, ctx.root, 380, { positions: false });
  },
  beats: [
    { caption: `The ${sceneWord(ep04Words.length)} words leave the Tower with mat in front. At the Wheel, one token will actually be chosen.`, run: (ctx) => ctx.wait(1500) },
  ],
};
