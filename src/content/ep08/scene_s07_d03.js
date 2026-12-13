/**
 * scene_s07_d03.js — ep08-s7 "Three ways to round", ep08-s8 "Training through
 * a staircase", ep08-s9 "File formats" and ep08-d3 "Which file?".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { sceneText, sceneFadeIn, sceneN, scenePct } from "../shared/scene_draw.js";
import { ep08F, ep08Vram } from "./ep08_world.js";

const ep08Qat = ep08F.qat;
const ep08Cols = [
  { key: "ptq", name: "PTQ", line: "round once, after training" },
  { key: "qat", name: "QAT", line: "keep training, rounding on" },
  { key: "qad", name: "QAD", line: "train to copy the original" },
];
const ep08Top = (r) => Object.entries(r.top).map(([t, p]) => `${t} ${scenePct(p)}`).join(", ");
const ep08s7State = { cols: [] };

/** ep08-s7. */
export const ep08Scene7 = {
  id: "ep08-s7",
  title: "Three ways to round",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 809 });
    sceneText(ctx, ctx.root, `Tiny at ${ep08Qat.bits} bits · original loss ${sceneN(ep08Qat.loss_full, 3)}`, 160, 130, { cls: "scene-label", tone: "muted" });
    ep08s7State.cols = ep08Cols.map((c, i) => {
      const g = ctx.el("g", { opacity: 0 });
      const x = 160 + i * 460;
      const r = ep08Qat[c.key];
      sceneText(ctx, g, c.name, x, 230, { cls: "scene-big", tone: "scale" });
      sceneText(ctx, g, c.line, x, 290, { cls: "scene-small", tone: "muted" });
      sceneText(ctx, g, `loss ${sceneN(r.loss, 3)}`, x, 370, { cls: "scene-label" });
      sceneText(ctx, g, `KL from original ${sceneN(r.kl, 3)}`, x, 430, { cls: "scene-label", tone: "round" });
      sceneText(ctx, g, ep08Top(r), x, 510, { cls: "scene-small", tone: r.top.mat > 0.5 ? "prompt" : "wrong" });
      return g;
    });
  },
  beats: [
    { caption: `Rounding a finished model is post-training quantisation, PTQ. At ${ep08Qat.bits} bits it took Tiny's loss to ${sceneN(ep08Qat.ptq.loss, 3)}.`, run: (ctx) => sceneFadeIn(ctx, ep08s7State.cols[0], 800) },
    { caption: `Quantisation-aware training, QAT, keeps training with the rounding switched on, so weights learn to sit on the grid. ${ep08Qat.steps} steps: loss ${sceneN(ep08Qat.qat.loss, 3)}.`, run: (ctx) => sceneFadeIn(ctx, ep08s7State.cols[1], 800) },
    { caption: `QAD, quantisation-aware distillation, trains the rounded model to copy the original's probabilities. Its KL is lowest, ${sceneN(ep08Qat.qad.kl, 3)}.`, run: (ctx) => sceneFadeIn(ctx, ep08s7State.cols[2], 800) },
    { caption: `Yet on our prompt QAD now prefers rug, ${scenePct(ep08Qat.qad.top.rug)}. Closest on average can still change an answer you care about. Test your own prompts.`, run: (ctx) => ctx.wait(900) },
  ],
};

const ep08Ste = ep08F.ste;
const ep08Ox = 800;
const ep08Oy = 380;
const ep08U = 300;
const ep08s8State = { stairs: null, diag: null, dot: null, labels: null };

/** ep08-s8. */
export const ep08Scene8 = {
  id: "ep08-s8",
  title: "Training through a staircase",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 810 });
    const px = (v) => ep08Ox + v * ep08U;
    const py = (v) => ep08Oy - v * ep08U;
    ctx.el("line", { class: "ep08-axis", x1: px(-0.9), y1: ep08Oy, x2: px(0.9), y2: ep08Oy });
    ctx.el("line", { class: "ep08-axis", x1: ep08Ox, y1: py(-0.8), x2: ep08Ox, y2: py(0.8) });
    sceneText(ctx, ctx.root, "weight", px(0.9) + 16, ep08Oy + 8, { cls: "scene-small", tone: "muted" });
    sceneText(ctx, ctx.root, "rounded", ep08Ox + 16, py(0.8), { cls: "scene-small", tone: "muted" });
    ep08s8State.stairs = ctx.el("g", { opacity: 0 });
    for (let i = -2; i <= 2; i += 1) {
      const a = Math.max(-0.9, (i - 0.5) * ep08Ste.scale);
      const b = Math.min(0.9, (i + 0.5) * ep08Ste.scale);
      ctx.el("line", { x1: px(a), y1: py(i * ep08Ste.scale), x2: px(b), y2: py(i * ep08Ste.scale), style: "stroke: var(--tone-round); stroke-width: 6" }, ep08s8State.stairs);
    }
    ep08s8State.diag = ctx.el("line", { x1: px(-0.8), y1: py(-0.8), x2: px(0.8), y2: py(0.8), opacity: 0, style: "stroke: var(--tone-scale); stroke-width: 3; stroke-dasharray: 12 10" });
    ep08s8State.dot = ctx.el("g", { opacity: 0 });
    ctx.el("circle", { cx: px(ep08Ste.weight), cy: py(ep08Ste.forward_value), r: 12, style: "fill: var(--tone-full)" }, ep08s8State.dot);
    sceneText(ctx, ep08s8State.dot, `${sceneN(ep08Ste.weight, 2)} → ${sceneN(ep08Ste.forward_value, 2)}`, px(ep08Ste.weight) + 24, py(ep08Ste.forward_value) - 18, { cls: "scene-label", tone: "full" });
    ep08s8State.labels = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep08s8State.labels, `forward: round, slope of a step = ${ep08Ste.true_derivative_of_rounding}`, 100, 170, { cls: "scene-label", tone: "round" });
    sceneText(ctx, ep08s8State.labels, `backward: pretend slope = ${ep08Ste.ste_derivative}`, 100, 230, { cls: "scene-label", tone: "scale" });
  },
  beats: [
    { caption: "QAT has a snag. Rounding is a staircase, flat almost everywhere. The slope of a flat step is 0, so every gradient through it is 0.", run: (ctx) => sceneFadeIn(ctx, ep08s8State.stairs, 900) },
    { caption: `The fix is fake quantisation. Keep full-precision weights, but run the model on rounded copies: ${sceneN(ep08Ste.weight, 2)} is used as ${sceneN(ep08Ste.forward_value, 2)}.`, run: (ctx) => sceneFadeIn(ctx, ep08s8State.dot, 700) },
    { caption: `On the way back, pretend the rounding was a straight line with slope ${ep08Ste.ste_derivative}. This is the straight-through estimator: the hidden weights keep learning.`, run: async (ctx) => { await sceneFadeIn(ctx, ep08s8State.diag, 800); await sceneFadeIn(ctx, ep08s8State.labels, 600); } },
  ],
};

const ep08Gb = (q) => ep08Vram.rows.find((r) => r.quant === q).weights_gb;
const ep08Exl2Bits = 4.65;
const ep08Formats = [
  { name: "GGUF", tone: "round", lines: ["one file: weights, tokenizer, chat template", `quantised, e.g. Q4_K_M, a K-quant`, "runs on ordinary computers"] },
  { name: "safetensors", tone: "full", lines: ["the weights only, usually fp16 or bf16", "how models are shared for training", "safe to load: data, no code"] },
  { name: "EXL2", tone: "scale", lines: ["quantised for graphics cards only", `any average, e.g. ${ep08Exl2Bits} bits a weight`, "fast, but needs a graphics card"] },
  { name: "MLX", tone: "prompt", lines: ["one computer maker's format", "16-bit or quantised", "for that maker's own chips"] },
];
const ep08s9State = { cards: [] };

/** ep08-s9. */
export const ep08Scene9 = {
  id: "ep08-s9",
  title: "File formats",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 811 });
    ep08s9State.cards = ep08Formats.map((f, i) => {
      const g = ctx.el("g", { opacity: 0 });
      const x = 100 + (i % 2) * 720;
      const y = 120 + Math.floor(i / 2) * 300;
      ctx.el("rect", { class: "ep08-press", x, y, width: 680, height: 260, rx: 20 }, g);
      sceneText(ctx, g, f.name, x + 32, y + 92, { cls: "scene-big", tone: f.tone });
      f.lines.forEach((l, j) => sceneText(ctx, g, l, x + 32, y + 150 + j * 42, { cls: "scene-small" }));
      return g;
    });
  },
  beats: [
    { caption: "The rounded weights must be saved in a file. Four formats cover most downloads.", run: async (ctx) => { for (const c of ep08s9State.cards) await sceneFadeIn(ctx, c, 500); } },
    { caption: `GGUF is the one to know for running models on your own machine. An 8B model at Q4_K_M is a GGUF file of about ${sceneN(ep08Gb("Q4_K_M"), 2)} GB.`, run: (ctx) => ctx.wait(900) },
  ],
};

const ep08Exl2Gb = (ep08Vram.params * ep08Exl2Bits) / 8 / 1e9;
const ep08d3Options = [
  { id: "gguf4", label: `GGUF Q4_K_M · ${sceneN(ep08Gb("Q4_K_M"), 2)} GB`, hint: "" },
  { id: "gguf8", label: `GGUF Q8_0 · ${sceneN(ep08Gb("Q8_0"), 1)} GB`, hint: `${sceneN(ep08Gb("Q8_0"), 1)} GB of weights leaves nothing for the system or the KV cache in 8 GB.` },
  { id: "safe", label: `safetensors fp16 · ${sceneN(ep08Gb("fp16"), 0)} GB`, hint: `${sceneN(ep08Gb("fp16"), 0)} GB is twice the laptop's memory.` },
  { id: "exl2", label: `EXL2 ${ep08Exl2Bits} bits · ${sceneN(ep08Exl2Gb, 1)} GB`, hint: "The size fits, but EXL2 needs a graphics card, and this laptop has none." },
];
const ep08d3State = { ask: null };

/** ep08-d3. */
export const ep08Decision3 = {
  id: "ep08-d3",
  title: "Which file?",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 812 });
    sceneText(ctx, ctx.root, "Laptop: 8 GB of memory, no graphics card. Model: 8B.", 160, 160, { cls: "scene-label", size: 40 });
    ep08d3State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: "You want to chat with an 8B model on this laptop. Which download?",
      run: async (ctx) => {
        for (;;) {
          ep08d3State.ask.replaceChildren();
          const chosen = await ctx.ask({
            type: "choice", root: ep08d3State.ask, prompt: "Which file?", answer: "gguf4",
            options: ep08d3Options.map((o, i) => ({ id: o.id, label: o.label, x: 160 + (i % 2) * 680, y: 260 + Math.floor(i / 2) * 140, width: 640, height: 110 })),
          });
          if (chosen === "gguf4") return;
          ctx.hint(ep08d3Options.find((o) => o.id === chosen).hint, 4500);
          await ctx.wait(4500);
        }
      },
    },
    { caption: `GGUF at Q4_K_M: about ${sceneN(ep08Gb("Q4_K_M"), 2)} GB of weights, room left over, and it runs without a special graphics card.`, run: (ctx) => ctx.wait(600) },
  ],
};
