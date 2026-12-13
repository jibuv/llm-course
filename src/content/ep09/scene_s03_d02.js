/**
 * scene_s03_d02.js — ep09-s3 "The speed limit", ep09-s4 "Four machines" and
 * ep09-d2 "A bigger file".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { fRow, fOp, fNum, fFrac, fText } from "../../domain/formula/formula_nodes.js";
import { sceneText, sceneFadeIn, sceneN } from "../shared/scene_draw.js";
import { ep09F, ep09AskUntil, ep09Grid, ep09Dated } from "./ep09_world.js";

const ep09Sp = ep09F.speed;
const ep09Desk = ep09Sp.rows[0];
const ep09s3State = { f: null, note: null };

/** ep09-s3. */
export const ep09Scene3 = {
  id: "ep09-s3",
  title: "The speed limit",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 904 });
    ep09s3State.f = formulaDraw(ctx, fRow([
      fText("tokens per second", { id: "a" }), fOp("≤", { id: "b" }),
      fFrac(fText("memory bandwidth", { tone: "sun" }), fText("model size", { tone: "mem" }), { id: "c" }),
      fOp("=", { id: "d" }), fFrac(fNum(`${ep09Desk.gb_per_s} GB/s`, { tone: "sun" }), fNum(`${sceneN(ep09Sp.model_gb, 2)} GB`, { tone: "mem" }), { id: "e" }),
      fOp("=", { id: "g" }), fNum(sceneN(ep09Desk.max_tokens_per_s, 1), { id: "h" }),
    ]), { x: 120, y: 250, size: 40 });
    formulaHide(ep09s3State.f, ["a", "b", "c", "d", "e", "g", "h"]);
    ep09s3State.note = sceneText(ctx, ctx.root, `${ep09Desk.machine}: ${ep09Desk.gb_per_s} GB read every second`, 120, 470, { cls: "scene-label", tone: "sun" });
    ep09s3State.note.setAttribute("opacity", "0");
    ep09Dated(ctx, ctx.root, 560);
  },
  beats: [
    { caption: `Memory bandwidth is how many gigabytes a second a chip can read from its memory. An ordinary desktop reads about ${ep09Desk.gb_per_s} GB a second.`, run: (ctx) => sceneFadeIn(ctx, ep09s3State.note, 800) },
    { caption: `Each token needs all ${sceneN(ep09Sp.model_gb, 2)} GB read once. So at most ${ep09Desk.gb_per_s} ÷ ${sceneN(ep09Sp.model_gb, 2)} = ${sceneN(ep09Desk.max_tokens_per_s, 1)} tokens per second, however fast the processor is.`, run: (ctx) => formulaBuild(ctx, ep09s3State.f, ["a", "b", "c", "d", "e", "g", "h"], { each: 450 }) },
    { caption: "Real runners reach somewhat less than this limit. But the rule holds: generation speed is set by bandwidth and file size, not by raw computing power.", run: (ctx) => ctx.wait(900) },
  ],
};

const ep09Stops = ep09Sp.rows.map((r) => r.gb_per_s);
const ep09Fastest = ep09Sp.rows[ep09Sp.rows.length - 1];
const ep09s4State = { ask: null, name: null, sum: null, bar: null, value: null };

function ep09s4Show(bw) {
  const row = ep09Sp.rows.find((r) => r.gb_per_s === bw);
  if (!row) return;
  ep09s4State.name.textContent = row.machine;
  ep09s4State.sum.textContent = `${row.gb_per_s} GB/s ÷ ${sceneN(ep09Sp.model_gb, 2)} GB = ${sceneN(row.max_tokens_per_s, 1)} tokens per second at most`;
  ep09s4State.bar.setAttribute("width", Math.max(4, (row.max_tokens_per_s / ep09Fastest.max_tokens_per_s) * 1100));
}

/** ep09-s4. */
export const ep09Scene4 = {
  id: "ep09-s4",
  title: "Four machines",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 905 });
    ep09s4State.name = sceneText(ctx, ctx.root, "", 160, 150, { cls: "scene-label", size: 38, tone: "sun" });
    ep09s4State.sum = sceneText(ctx, ctx.root, "", 160, 220, { cls: "scene-label" });
    ctx.el("rect", { class: "ep09-track", x: 160, y: 280, width: 1100, height: 60, rx: 10 });
    ep09s4State.bar = ctx.el("rect", { x: 160, y: 280, width: 4, height: 60, rx: 10, style: "fill: var(--tone-mem)" });
    ep09Dated(ctx, ctx.root, 400);
    ep09s4State.ask = ctx.el("g");
    ep09s4Show(ep09Stops[0]);
  },
  beats: [
    {
      caption: `Four kinds of machine, the same ${sceneN(ep09Sp.model_gb, 2)} GB file. Drag through all four and watch the speed limit.`,
      run: async (ctx) => {
        await ctx.ask({
          type: "slider", root: ep09s4State.ask, x1: 260, x2: 1300, y: 560, min: 0, max: ep09Stops.length - 1, step: 1, value: 0,
          stops: ep09Stops.map((v, i) => ({ value: i, label: `${v} GB/s` })), answer: ep09Stops.length - 1,
          format: (i) => String(ep09Stops[i]),
          onChange: (i) => ep09s4Show(ep09Stops[i]),
          until: (v, visited) => ep09Stops.every((_, i) => visited.has(i)),
        });
      },
    },
    { caption: `From ${sceneN(ep09Desk.max_tokens_per_s, 1)} tokens a second on the desktop to ${sceneN(ep09Fastest.max_tokens_per_s, 1)} on the GPU: ${sceneN(ep09Fastest.max_tokens_per_s / ep09Desk.max_tokens_per_s, 1)} times faster, only because its memory reads faster.`, run: (ctx) => ctx.wait(900) },
  ],
};

const ep09Bq = ep09F.by_quant;
const ep09BqRow = (q) => ep09Bq.rows.find((r) => r.quant === q);
const ep09Q8 = ep09BqRow("Q8_0");
const ep09d2Options = [
  { id: "right", label: `${sceneN(ep09Q8.max_tokens_per_s, 1)} tokens per second`, hint: "" },
  { id: "q4", label: `${sceneN(ep09BqRow("Q4_K_M").max_tokens_per_s, 1)} tokens per second`, hint: `That is the speed for the ${sceneN(ep09BqRow("Q4_K_M").gb, 2)} GB file. This one is bigger.` },
  { id: "times", label: `${sceneN(ep09Bq.gb_per_s * ep09Q8.gb, 0)} tokens per second`, hint: `That is ${ep09Bq.gb_per_s} × ${sceneN(ep09Q8.gb, 2)}. Bandwidth is divided by the size.` },
  { id: "flip", label: `${sceneN(ep09Q8.gb / ep09Bq.gb_per_s, 2)} tokens per second`, hint: `${sceneN(ep09Q8.gb, 2)} ÷ ${ep09Bq.gb_per_s} is the seconds each token takes. Divide the other way round.` },
];
const ep09d2State = { ask: null };

/** ep09-d2. */
export const ep09Decision2 = {
  id: "ep09-d2",
  title: "A bigger file",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 906 });
    sceneText(ctx, ctx.root, `Laptop: ${ep09Bq.gb_per_s} GB/s · the same 8B model as Q8_0, ${sceneN(ep09Q8.gb, 2)} GB`, 160, 160, { cls: "scene-label", size: 34 });
    ep09Dated(ctx, ctx.root, 600);
    ep09d2State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: "What is the most this laptop can generate with the bigger file?",
      run: (ctx) => ep09AskUntil(ctx, ep09d2State.ask, "How fast at most?", ep09d2Options, "right", ep09Grid),
    },
    { caption: `${ep09Bq.gb_per_s} ÷ ${sceneN(ep09Q8.gb, 2)} = ${sceneN(ep09Q8.max_tokens_per_s, 1)}, against ${sceneN(ep09BqRow("Q4_K_M").max_tokens_per_s, 1)} for Q4_K_M. A bigger file is a slower file: fewer bits also mean more speed.`, run: (ctx) => ctx.wait(600) },
  ],
};
