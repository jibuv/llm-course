/**
 * scene_s01_d01.js — ep09-s1 "The Engine Room", ep09-s2 "What has to fit" and
 * ep09-d1 "Will it fit?".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formatThousands } from "../../domain/format.js";
import { sceneText, sceneFadeIn, sceneN } from "../shared/scene_draw.js";
import { ep09F, ep09Kv, ep09KvGb, ep09Row, ep09Stopwatch, ep09MemBar, ep09AskUntil, ep09Grid, ep09Dated } from "./ep09_world.js";

const ep09Q4 = ep09Row("Q4_K_M");
const ep09s1State = { file: null, watch: null };

/** ep09-s1. */
export const ep09Scene1 = {
  id: "ep09-s1",
  title: "The Engine Room",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 901 });
    ep09s1State.file = ctx.el("g", { opacity: 0 });
    ctx.el("path", { class: "ep09-box", d: "M 260 170 L 520 170 L 580 230 L 580 520 L 260 520 Z" }, ep09s1State.file);
    sceneText(ctx, ep09s1State.file, "model.gguf", 420, 320, { cls: "scene-label", anchor: "middle" });
    sceneText(ctx, ep09s1State.file, `${sceneN(ep09Q4.weights_gb, 2)} GB`, 420, 400, { cls: "scene-big", anchor: "middle", tone: "mem", size: 56 });
    sceneText(ctx, ep09s1State.file, "8B · Q4_K_M", 420, 460, { cls: "scene-small", anchor: "middle", tone: "muted" });
    ep09Dated(ctx, ctx.root);
    ep09s1State.watch = ep09Stopwatch(ctx, ctx.root, 1120, 360, 170);
    ep09s1State.watch.group.setAttribute("opacity", "0");
  },
  beats: [
    { caption: `The prompt reaches the machine: a ${sceneN(ep09Q4.weights_gb, 2)} GB file of weights, and a stopwatch. Two questions rule this room. Does it fit? How fast does it run?`, run: async (ctx) => { await sceneFadeIn(ctx, ep09s1State.file, 800); await sceneFadeIn(ctx, ep09s1State.watch.group, 600); } },
    { caption: `One fact explains most of what follows. To write one token, the model reads every weight once: all ${sceneN(ep09Q4.weights_gb, 2)} GB, for every single token.`, run: (ctx) => ep09s1State.watch.run(2400, 1) },
  ],
};

const ep09Ctx = ep09Kv.by_context.find((c) => c.tokens === 8192);
const ep09Buf = ep09F.fit.buffer_gb;
const ep09s2State = { bar: null, lines: [] };

/** ep09-s2. */
export const ep09Scene2 = {
  id: "ep09-s2",
  title: "What has to fit",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 902 });
    sceneText(ctx, ctx.root, "GPU memory (VRAM) must hold, all at once:", 160, 140, { cls: "scene-label", size: 34 });
    ep09s2State.bar = ep09MemBar(ctx, ctx.root, [
      { label: "weights", gb: ep09Q4.weights_gb, tone: "mem" },
      { label: "KV cache", gb: ep09KvGb, tone: "sun" },
      { label: "buffers", gb: ep09Buf[1], tone: "muted" },
    ], { x: 160, y: 220, width: 1100, max: ep09Q4.with_8k_context_gb + ep09Buf[1] + 0.5 });
    ep09s2State.bar.parts.forEach((p) => p.setAttribute("opacity", "0"));
    const lines = [
      `weights, 8B at Q4_K_M: ${sceneN(ep09Q4.weights_gb, 2)} GB`,
      `KV cache, ${formatThousands(ep09Ctx.tokens)} tokens: ${sceneN(ep09Ctx.gib, 1)} GiB = ${sceneN(ep09KvGb, 2)} GB   → ${sceneN(ep09Q4.with_8k_context_gb, 2)} GB`,
      `working buffers: ${ep09Buf[0]} to ${ep09Buf[1]} GB   → at worst ${sceneN(ep09Q4.with_8k_context_gb + ep09Buf[1], 2)} GB`,
    ];
    ep09Dated(ctx, ctx.root, 640);
    ep09s2State.lines = lines.map((t, i) => {
      const node = sceneText(ctx, ctx.root, t, 160, 420 + i * 64, { cls: "scene-label", tone: ["mem", "sun", "prompt"][i] });
      node.setAttribute("opacity", "0");
      return node;
    });
  },
  beats: [
    { caption: "A graphics card, or GPU, does this reading fastest, from its own memory, the VRAM. Everything the model needs must fit there at once.", run: (ctx) => ctx.wait(800) },
    { caption: `First the weights: ${sceneN(ep09Q4.weights_gb, 2)} GB. Then the KV cache, met at the Scroll: ${formatThousands(ep09Ctx.tokens)} tokens of context take ${sceneN(ep09Ctx.gib, 1)} GiB, which is ${sceneN(ep09KvGb, 2)} GB.`, run: async (ctx) => { await sceneFadeIn(ctx, ep09s2State.bar.parts[0], 600); await sceneFadeIn(ctx, ep09s2State.lines[0], 400); await sceneFadeIn(ctx, ep09s2State.bar.parts[1], 600); await sceneFadeIn(ctx, ep09s2State.lines[1], 400); } },
    { caption: `Runners also need ${ep09Buf[0]} to ${ep09Buf[1]} GB of working buffers. Plan for the worst case: ${sceneN(ep09Q4.with_8k_context_gb + ep09Buf[1], 2)} GB in all.`, run: async (ctx) => { await sceneFadeIn(ctx, ep09s2State.bar.parts[2], 600); await sceneFadeIn(ctx, ep09s2State.lines[2], 400); } },
  ],
};

const ep09Fit = ep09F.fit;
const ep09FitRow = (q) => ep09Fit.rows.find((r) => r.quant === q);
const ep09FitWhy = (q) => `${sceneN(ep09FitRow(q).weights_gb, 2)} + ${sceneN(ep09KvGb, 2)} + ${ep09Buf[1]} = ${sceneN(ep09FitRow(q).worst_gb, 2)} GB`;
const ep09d1Options = ["fp16", "Q8_0", "Q6_K", "Q4_K_M"].map((q) => ({
  id: q,
  label: `${q} · ${sceneN(ep09FitRow(q).weights_gb, 2)} GB of weights`,
  hint: q === "Q4_K_M" ? "" : `${ep09FitWhy(q)}: more than the card's ${ep09Fit.card_gb} GB.`,
}));
const ep09d1State = { ask: null };

/** ep09-d1. */
export const ep09Decision1 = {
  id: "ep09-d1",
  title: "Will it fit?",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 903 });
    sceneText(ctx, ctx.root, `A card with ${ep09Fit.card_gb} GB of VRAM · an 8B model · ${formatThousands(ep09Ctx.tokens)} tokens of context`, 160, 160, { cls: "scene-label", size: 34 });
    ep09Dated(ctx, ctx.root, 600);
    ep09d1State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: "Which is the largest file that still fits, with the KV cache and the worst-case buffers counted?",
      run: (ctx) => ep09AskUntil(ctx, ep09d1State.ask, "Which file fits?", ep09d1Options, "Q4_K_M", ep09Grid),
    },
    { caption: `Q4_K_M: ${ep09FitWhy("Q4_K_M")}, inside ${ep09Fit.card_gb}. Q6_K looked close, but ${ep09FitWhy("Q6_K")} does not fit.`, run: (ctx) => ctx.wait(600) },
  ],
};
