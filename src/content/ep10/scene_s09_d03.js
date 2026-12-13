/**
 * scene_s09_d03.js — ep10-s9 "Vision models", ep10-s10 "The mmproj file" and
 * ep10-d3 "Which files?".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formatThousands } from "../../domain/format.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { ep10F } from "./ep10_world.js";

const ep10V = ep10F.vision;
const ep10Img = 300;
const ep10s9State = { grid: null, enc: null, proj: null, tokens: null };

/** ep10-s9. */
export const ep10Scene9 = {
  id: "ep10-s9",
  title: "Vision models",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1011 });
    ctx.el("rect", { x: 120, y: 120, width: ep10Img, height: ep10Img, rx: 6, style: "fill: rgba(127, 231, 255, 0.16); stroke: var(--tone-active); stroke-width: 3" });
    ctx.el("circle", { cx: 220, cy: 220, r: 50, style: "fill: rgba(255, 194, 61, 0.5)" });
    ctx.el("path", { d: "M120 420 L 260 280 L 340 360 L 380 320 L 420 360 L 420 420 Z", style: "fill: rgba(200, 242, 90, 0.4)" });
    sceneText(ctx, ctx.root, `${ep10V.image_side} × ${ep10V.image_side} pixels`, 120, 460, { cls: "scene-small", tone: "muted" });
    ep10s9State.grid = ctx.el("g", { opacity: 0 });
    const step = ep10Img / ep10V.per_side;
    for (let i = 0; i <= ep10V.per_side; i += 1) {
      ctx.el("line", { x1: 120 + i * step, y1: 120, x2: 120 + i * step, y2: 120 + ep10Img, style: "stroke: rgba(251, 241, 220, 0.35); stroke-width: 1" }, ep10s9State.grid);
      ctx.el("line", { x1: 120, y1: 120 + i * step, x2: 120 + ep10Img, y2: 120 + i * step, style: "stroke: rgba(251, 241, 220, 0.35); stroke-width: 1" }, ep10s9State.grid);
    }
    sceneText(ctx, ep10s9State.grid, `${ep10V.image_side} ÷ ${ep10V.patch_side} = ${ep10V.per_side} a side; ${ep10V.per_side} × ${ep10V.per_side} = ${formatThousands(ep10V.patches)} patches`, 120, 520, { cls: "scene-label", tone: "label" });
    ep10s9State.enc = ctx.el("g", { opacity: 0 });
    ctx.el("path", { class: "ep10-wire", d: "M440 270 L 520 270" }, ep10s9State.enc);
    ctx.el("rect", { class: "ep10-card", x: 520, y: 220, width: 260, height: 100, rx: 16 }, ep10s9State.enc);
    sceneText(ctx, ep10s9State.enc, "vision encoder", 650, 280, { cls: "scene-label", anchor: "middle", tone: "label" });
    sceneText(ctx, ep10s9State.enc, `merge ${ep10V.merge} into 1: ${formatThousands(ep10V.patches)} ÷ ${ep10V.merge} = ${ep10V.tokens}`, 520, 370, { cls: "scene-small" });
    ep10s9State.proj = ctx.el("g", { opacity: 0 });
    ctx.el("path", { class: "ep10-wire", d: "M780 270 L 860 270" }, ep10s9State.proj);
    ctx.el("rect", { class: "ep10-card", x: 860, y: 220, width: 220, height: 100, rx: 16 }, ep10s9State.proj);
    sceneText(ctx, ep10s9State.proj, "projector", 970, 280, { cls: "scene-label", anchor: "middle", tone: "label" });
    ep10s9State.tokens = ctx.el("g", { opacity: 0 });
    ctx.el("path", { class: "ep10-wire", d: "M1080 270 L 1140 270" }, ep10s9State.tokens);
    for (let i = 0; i < 8; i += 1) ctx.el("rect", { x: 1150 + (i % 4) * 58, y: 225 + Math.floor(i / 4) * 52, width: 46, height: 40, rx: 8, style: "fill: rgba(127, 231, 255, 0.3); stroke: var(--tone-active); stroke-width: 2" }, ep10s9State.tokens);
    sceneText(ctx, ep10s9State.tokens, `${ep10V.tokens} image tokens`, 1150, 370, { cls: "scene-label", tone: "active" });
    sceneText(ctx, ep10s9State.tokens, "into the context, beside the words", 1150, 410, { cls: "scene-small", tone: "muted" });
    sceneText(ctx, ctx.root, `Illustration, as of ${ep10F.as_of}: sizes differ from model to model`, 120, 640, { cls: "scene-small", tone: "muted" });
  },
  beats: [
    { caption: `A vision model can read images. The picture is cut into small squares called patches: ${ep10V.image_side} ÷ ${ep10V.patch_side} = ${ep10V.per_side} a side, so ${formatThousands(ep10V.patches)} patches.`, run: (ctx) => sceneFadeIn(ctx, ep10s9State.grid, 900) },
    { caption: `A vision encoder turns each patch into a vector, then merges neighbours ${ep10V.merge} into 1, leaving ${ep10V.tokens}.`, run: (ctx) => sceneFadeIn(ctx, ep10s9State.enc, 900) },
    { caption: `The projector reshapes them to the size of the model's own token vectors. The image becomes ${ep10V.tokens} tokens beside the words. Text plus images: a multimodal model.`, run: async (ctx) => { await sceneFadeIn(ctx, ep10s9State.proj, 600); await sceneFadeIn(ctx, ep10s9State.tokens, 700); } },
  ],
};

const ep10Files = [
  { name: "model-Q4_K_M.gguf", line: "the language model: reads and writes tokens", tone: "label" },
  { name: "mmproj-model-f16.gguf", line: "vision encoder + projector: turns images into tokens", tone: "active" },
];
const ep10s10State = { cards: [], note: null };

/** ep10-s10. */
export const ep10Scene10 = {
  id: "ep10-s10",
  title: "The mmproj file",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1012 });
    ep10s10State.cards = ep10Files.map((f, i) => {
      const g = ctx.el("g", { opacity: 0 });
      ctx.el("rect", { class: "ep10-card", x: 160, y: 120 + i * 190, width: 1280, height: 150, rx: 20 }, g);
      sceneText(ctx, g, f.name, 200, 185 + i * 190, { cls: "scene-label", size: 38, tone: f.tone });
      sceneText(ctx, g, f.line, 200, 238 + i * 190, { cls: "scene-small" });
      return g;
    });
    ep10s10State.note = sceneText(ctx, ctx.root, "model alone: chats, but cannot see · both: chats and sees", 160, 560, { cls: "scene-label", tone: "muted" });
    ep10s10State.note.setAttribute("opacity", "0");
  },
  beats: [
    { caption: "In GGUF form a vision model usually comes as two files: the language model, and a smaller one whose name starts with mmproj.", run: async (ctx) => { for (const c of ep10s10State.cards) await sceneFadeIn(ctx, c, 600); } },
    { caption: "mmproj is short for multimodal projector. It holds the vision encoder and the projector, often kept at 16 bits because it is small.", run: (ctx) => ctx.wait(900) },
    { caption: "Load the model without it and the model still chats, but it cannot see your image. The program running it must be given both files.", run: (ctx) => sceneFadeIn(ctx, ep10s10State.note, 700) },
  ],
};

const ep10d3Options = [
  { id: "both", label: "the model GGUF and its mmproj", hint: "" },
  { id: "model", label: "the model GGUF only", hint: "Without the mmproj file the model cannot turn the photo into tokens: it would chat but not see." },
  { id: "mmproj", label: "the mmproj file only", hint: "The mmproj file makes image tokens, but it has no language model to write the description." },
  { id: "embed", label: "an embedding model", hint: "An embedding model turns text into one vector. It neither sees images here nor writes replies." },
];
const ep10d3State = { ask: null };

/** ep10-d3. */
export const ep10Decision3 = {
  id: "ep10-d3",
  title: "Which files?",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1013 });
    sceneText(ctx, ctx.root, "Job: describe a photo, on your own machine, with a vision model.", 160, 160, { cls: "scene-label", size: 38 });
    ep10d3State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: "Which download lets the model describe the photo?",
      run: async (ctx) => {
        for (;;) {
          ep10d3State.ask.replaceChildren();
          const chosen = await ctx.ask({
            type: "choice", root: ep10d3State.ask, prompt: "Which files?", answer: "both",
            options: ep10d3Options.map((o, i) => ({ id: o.id, label: o.label, x: 160 + (i % 2) * 680, y: 260 + Math.floor(i / 2) * 140, width: 640, height: 110 })),
          });
          if (chosen === "both") return;
          ctx.hint(ep10d3Options.find((o) => o.id === chosen).hint, 4500);
          await ctx.wait(4500);
        }
      },
    },
    { caption: "Both: the mmproj file turns the photo into image tokens, and the language model reads them and writes the description.", run: (ctx) => ctx.wait(600) },
  ],
};
