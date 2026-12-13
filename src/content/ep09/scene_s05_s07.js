/**
 * scene_s05_s07.js — ep09-s5 "Unified memory", ep09-s6 "Offloading" and
 * ep09-s7 "Two cards".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { sceneText, sceneFadeIn, sceneN } from "../shared/scene_draw.js";
import { ep09F, ep09Dated } from "./ep09_world.js";

const ep09Big = ep09F.big;
const ep09Desk2 = ep09F.speed.rows[0];
const ep09s5State = { split: null, unified: null, verdict: null };

function ep09Chip(ctx, parent, x, y, w, h, cls, title, sub) {
  ctx.el("rect", { class: cls, x, y, width: w, height: h, rx: 18 }, parent);
  sceneText(ctx, parent, title, x + w / 2, y + h / 2 - 4, { cls: "scene-label", anchor: "middle" });
  sceneText(ctx, parent, sub, x + w / 2, y + h / 2 + 34, { cls: "scene-small", anchor: "middle", tone: "muted" });
}

/** ep09-s5. */
export const ep09Scene5 = {
  id: "ep09-s5",
  title: "Unified memory",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 907 });
    ep09s5State.split = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep09s5State.split, "separate memories", 120, 110, { cls: "scene-label", tone: "sun" });
    ep09Chip(ctx, ep09s5State.split, 120, 140, 300, 150, "ep09-box", "processor + memory", `${ep09Desk2.gb_per_s} GB/s`);
    ep09Chip(ctx, ep09s5State.split, 460, 140, 300, 150, "ep09-gpu", `GPU + ${ep09Big.gaming_vram_gb} GB VRAM`, `${ep09Big.gaming_gb_per_s} GB/s`);
    ep09s5State.unified = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep09s5State.unified, "unified memory", 880, 110, { cls: "scene-label", tone: "sun" });
    ep09Chip(ctx, ep09s5State.unified, 880, 140, 600, 150, "ep09-box", `processor and GPU share ${ep09Big.workstation_gb} GB`, `${ep09Big.workstation_gb_per_s} GB/s`);
    ep09s5State.verdict = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep09s5State.verdict, `70B at Q4_K_M: ${sceneN(ep09Big.gb, 2)} GB`, 120, 400, { cls: "scene-label", size: 36, tone: "mem" });
    sceneText(ctx, ep09s5State.verdict, `${sceneN(ep09Big.gb, 2)} GB > ${ep09Big.gaming_vram_gb} GB: does not fit on the card`, 120, 470, { cls: "scene-label", tone: "slow" });
    sceneText(ctx, ep09s5State.verdict, `${sceneN(ep09Big.gb, 2)} GB < ${ep09Big.workstation_gb} GB: fits; ${ep09Big.workstation_gb_per_s} ÷ ${sceneN(ep09Big.gb, 2)} = ${sceneN(ep09Big.workstation_tokens_per_s, 1)} tokens/s`, 120, 530, { cls: "scene-label", tone: "mem" });
    ep09Dated(ctx, ctx.root, 620);
  },
  beats: [
    { caption: `In most PCs the processor and the graphics card keep separate memories. The card's VRAM is fast but small: here ${ep09Big.gaming_vram_gb} GB.`, run: (ctx) => sceneFadeIn(ctx, ep09s5State.split, 800) },
    { caption: `Unified memory is one large pool shared by processor and GPU on one chip. Here ${ep09Big.workstation_gb} GB, read at ${ep09Big.workstation_gb_per_s} GB a second.`, run: (ctx) => sceneFadeIn(ctx, ep09s5State.unified, 800) },
    { caption: `A 70B model at Q4_K_M is ${sceneN(ep09Big.gb, 2)} GB. Too big for the card, but it fits in unified memory and runs at up to ${sceneN(ep09Big.workstation_tokens_per_s, 1)} tokens a second.`, run: (ctx) => sceneFadeIn(ctx, ep09s5State.verdict, 900) },
  ],
};

const ep09Off = ep09F.offload;
const ep09OffStops = ep09Off.rows.map((r) => r.layers_on_gpu);
const ep09s6State = { ask: null, cells: [], gpu: null, cpu: null, total: null };

function ep09s6Show(n) {
  const row = ep09Off.rows.find((r) => r.layers_on_gpu === n);
  if (!row) return;
  ep09s6State.cells.forEach((c, i) => c.setAttribute("style", `fill: var(--tone-${i < n ? "gpu" : "slow"})`));
  ep09s6State.gpu.textContent = `GPU: ${sceneN(row.gpu_gb, 2)} GB ÷ ${ep09Off.gpu_gb_per_s} GB/s = ${sceneN(row.gpu_ms, 2)} ms`;
  ep09s6State.cpu.textContent = `system memory: ${sceneN(row.cpu_gb, 2)} GB ÷ ${ep09Off.cpu_gb_per_s} GB/s = ${sceneN(row.cpu_ms, 2)} ms`;
  ep09s6State.total.textContent = `${sceneN(row.ms_per_token, 2)} ms a token → 1000 ÷ ${sceneN(row.ms_per_token, 2)} = ${sceneN(row.tokens_per_s, 1)} tokens/s`;
}

/** ep09-s6. */
export const ep09Scene6 = {
  id: "ep09-s6",
  title: "Offloading",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 908 });
    sceneText(ctx, ctx.root, `8B at Q8_0: ${sceneN(ep09Off.model_gb, 2)} GB in ${ep09Off.layers} layers`, 160, 110, { cls: "scene-label", size: 34 });
    const w = 1240 / ep09Off.layers;
    ep09s6State.cells = Array.from({ length: ep09Off.layers }, (_, i) => ctx.el("rect", { x: 160 + i * w, y: 150, width: w - 6, height: 70, rx: 6 }));
    ep09s6State.gpu = sceneText(ctx, ctx.root, "", 160, 290, { cls: "scene-label", tone: "gpu" });
    ep09s6State.cpu = sceneText(ctx, ctx.root, "", 160, 345, { cls: "scene-label", tone: "slow" });
    ep09s6State.total = sceneText(ctx, ctx.root, "", 160, 410, { cls: "scene-label", size: 32, tone: "sun" });
    ep09Dated(ctx, ctx.root, 470);
    ep09s6State.ask = ctx.el("g");
    ep09s6Show(ep09OffStops[ep09OffStops.length - 1]);
  },
  beats: [
    { caption: "A model too big for the VRAM can be split by layers: some on the GPU, the rest in system memory. This is offloading.", run: (ctx) => ctx.wait(900) },
    {
      caption: "Each token passes through every layer, so the two reading times add up. Drag through every split and watch the total.",
      run: async (ctx) => {
        await ctx.ask({
          type: "slider", root: ep09s6State.ask, x1: 260, x2: 1300, y: 580, min: 0, max: ep09Off.layers, step: 8, value: ep09Off.layers,
          stops: ep09OffStops.map((v) => ({ value: v, label: `${v} on GPU` })), answer: 0,
          format: (v) => `${v}/${ep09F.offload.layers}`,
          onChange: (v) => ep09s6Show(v),
          until: (v, visited) => ep09OffStops.every((s) => visited.has(s)),
        });
      },
    },
    { caption: `With ${ep09OffStops[3]} of ${ep09Off.layers} layers on the GPU: ${sceneN(ep09Off.rows[3].tokens_per_s, 1)} tokens a second. With all of them: ${sceneN(ep09Off.rows[4].tokens_per_s, 1)}. The slow memory dominates the total.`, run: (ctx) => ctx.wait(900) },
    { caption: "Offloading lets a model run that would not fit at all. But every layer left in system memory costs far more time than the ones on the card.", run: (ctx) => ctx.wait(900) },
  ],
};

const ep09Half = ep09Big.gb / 2;
const ep09HalfMs = (1000 * ep09Half) / ep09Big.gaming_gb_per_s;
const ep09s7State = { cards: null, sum: null };

/** ep09-s7. */
export const ep09Scene7 = {
  id: "ep09-s7",
  title: "Two cards",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 909 });
    ep09s7State.cards = ctx.el("g", { opacity: 0 });
    [0, 1].forEach((i) => {
      const x = 160 + i * 640;
      ctx.el("rect", { class: "ep09-gpu", x, y: 130, width: 560, height: 200, rx: 18 }, ep09s7State.cards);
      sceneText(ctx, ep09s7State.cards, `GPU ${i + 1} · ${ep09Big.gaming_vram_gb} GB`, x + 30, 190, { cls: "scene-label", tone: "gpu" });
      sceneText(ctx, ep09s7State.cards, `layers ${i === 0 ? "first" : "second"} half: ${sceneN(ep09Half, 2)} GB`, x + 30, 250, { cls: "scene-label" });
      sceneText(ctx, ep09s7State.cards, `${sceneN(ep09Half, 2)} ÷ ${ep09Big.gaming_gb_per_s} GB/s = ${sceneN(ep09HalfMs, 2)} ms`, x + 30, 300, { cls: "scene-small", tone: "sun" });
    });
    ep09s7State.sum = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep09s7State.sum, `${sceneN(ep09HalfMs, 2)} + ${sceneN(ep09HalfMs, 2)} = ${sceneN(2 * ep09HalfMs, 2)} ms a token → ${sceneN(ep09Big.two_cards_tokens_per_s, 1)} tokens/s`, 160, 420, { cls: "scene-label", size: 32, tone: "sun" });
    sceneText(ctx, ep09s7State.sum, `one card big enough: ${ep09Big.gaming_gb_per_s} ÷ ${sceneN(ep09Big.gb, 2)} = ${sceneN(ep09Big.one_card_if_it_fitted_tokens_per_s, 1)} tokens/s`, 160, 480, { cls: "scene-label", tone: "muted" });
    ep09Dated(ctx, ctx.root, 560);
  },
  beats: [
    { caption: `Multi-GPU: two ${ep09Big.gaming_vram_gb} GB cards together hold ${ep09Big.two_cards_vram_gb} GB, enough for the ${sceneN(ep09Big.gb, 2)} GB model. Each card holds half the layers.`, run: (ctx) => sceneFadeIn(ctx, ep09s7State.cards, 900) },
    { caption: `But a token passes through card one, then card two. ${sceneN(ep09HalfMs, 2)} ms plus ${sceneN(ep09HalfMs, 2)} ms: ${sceneN(ep09Big.two_cards_tokens_per_s, 1)} tokens a second.`, run: (ctx) => sceneFadeIn(ctx, ep09s7State.sum, 900) },
    { caption: "That is exactly what one card big enough would do. For one user, a second card buys room, not speed.", run: (ctx) => ctx.wait(900) },
  ],
};
