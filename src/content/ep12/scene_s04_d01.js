/**
 * scene_s04_d01.js — ep12-s4 "How sure is a score?", ep12-s5 "More
 * questions, less noise" and ep12-d1 "72 or 68?".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { fRow, fOp, fNum, fVar, fText, fFrac, fSqrt, fParen } from "../../domain/formula/formula_nodes.js";
import { sceneText, sceneFadeIn, sceneN } from "../shared/scene_draw.js";
import { ep12F, ep12Pct, ep12Axis, ep12ErrorBar } from "./ep12_world.js";

const ep12W = ep12F.worked;
const ep12Mid = ep12W.p * 100;
const ep12s4State = { f: null, steps: [], bar: null };

/** ep12-s4. */
export const ep12Scene4 = {
  id: "ep12-s4",
  title: "How sure is a score?",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1204 });
    ep12s4State.f = formulaDraw(ctx, fRow([
      fText("standard error", { id: "a" }), fOp("=", { id: "b" }),
      fSqrt(fFrac(fRow([fVar("p", { tone: "score" }), fParen(fRow([fNum(1), fOp("−"), fVar("p", { tone: "score" })]))]), fVar("n", { tone: "noise" })), { id: "c" }),
    ]), { x: 160, y: 130, size: 44 });
    formulaHide(ep12s4State.f, ["a", "b", "c"]);
    const lines = [
      `p × (1 − p) = ${ep12W.p} × ${ep12W.one_minus_p} = ${ep12W.pq}`,
      `÷ n: ${ep12W.pq} ÷ ${ep12W.n} = ${ep12W.pq_over_n}`,
      `√${ep12W.pq_over_n} = ${ep12W.se}, about ${sceneN(ep12W.se_points, 1)} points`,
    ];
    ep12s4State.steps = lines.map((l, i) => {
      const t = sceneText(ctx, ctx.root, l, 160, 290 + i * 56, { cls: "scene-label", tone: i === 2 ? "noise" : undefined });
      t.setAttribute("opacity", "0");
      return t;
    });
    ep12s4State.bar = ctx.el("g", { opacity: 0 });
    const axis = ep12Axis(ctx, ep12s4State.bar, { x1: 260, x2: 1340, y: 600, top: 500, lo: 50, hi: 90, every: 10 });
    ep12ErrorBar(ctx, ep12s4State.bar, axis, ep12Mid, ep12W.two_se_points, 550, "score");
    sceneText(ctx, ep12s4State.bar, `${ep12Pct(ep12W.p)} ± ${sceneN(ep12W.two_se_points, 1)} points`, axis.x(ep12Mid + ep12W.two_se_points) + 24, 558, { cls: "scene-label", tone: "noise" });
  },
  beats: [
    { caption: `A score comes from one sample of questions. Another ${ep12W.n} questions would give a slightly different score, just as ten coin flips rarely give exactly five heads.`, run: (ctx) => ctx.wait(900) },
    { caption: "The standard error measures that wobble: the square root of p times (1 − p), divided by n. Here p is the score and n the number of questions.", run: (ctx) => formulaBuild(ctx, ep12s4State.f, ["a", "b", "c"], { each: 700 }) },
    {
      caption: `For ${ep12Pct(ep12W.p)} on ${ep12W.n} questions: ${ep12W.p} × ${ep12W.one_minus_p} = ${ep12W.pq}, divided by ${ep12W.n} is ${ep12W.pq_over_n}, and its square root is ${ep12W.se}: about ${sceneN(ep12W.se_points, 1)} points.`,
      run: async (ctx) => { for (const s of ep12s4State.steps) await sceneFadeIn(ctx, s, 600); },
    },
    {
      caption: `About 95% of the time the true score lies within 2 standard errors: ${ep12Pct(ep12W.p)} ± ${sceneN(ep12W.two_se_points, 1)} points, from ${sceneN(ep12Mid - ep12W.two_se_points, 1)}% to ${sceneN(ep12Mid + ep12W.two_se_points, 1)}%.`,
      run: (ctx) => sceneFadeIn(ctx, ep12s4State.bar, 800),
    },
  ],
};

const ep12Rows = ep12F.noise.rows;
const ep12s5State = { ctx: null, ask: null, axis: null, label: null, layer: null };

function ep12s5Show(i) {
  const row = ep12Rows[i];
  ep12s5State.layer.replaceChildren();
  ep12ErrorBar(ep12s5State.ctx, ep12s5State.layer, ep12s5State.axis, row.score * 100, row.plus_minus_points, 300, "score");
  ep12s5State.label.textContent = `${row.questions} questions: ${ep12Pct(row.score)} ± ${sceneN(row.plus_minus_points, 1)} points`;
}

/** ep12-s5. */
export const ep12Scene5 = {
  id: "ep12-s5",
  title: "More questions, less noise",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1205 });
    ep12s5State.ctx = ctx;
    ep12s5State.label = sceneText(ctx, ctx.root, "", 160, 150, { cls: "scene-label", size: 40, tone: "noise" });
    ep12s5State.axis = ep12Axis(ctx, ctx.root, { x1: 260, x2: 1340, y: 380, top: 230, lo: 50, hi: 90, every: 10 });
    ep12s5State.layer = ctx.el("g");
    ep12s5State.ask = ctx.el("g");
    ep12s5Show(0);
  },
  beats: [
    {
      caption: "Drag through all four test sizes and watch the error bar around the same score.",
      run: async (ctx) => {
        const stops = ep12Rows.map((_, i) => i);
        await ctx.ask({
          type: "slider", root: ep12s5State.ask, x1: 300, x2: 1300, y: 560, min: 0, max: stops.length - 1, step: 1, value: 0,
          stops: stops.map((i) => ({ value: i, label: `${ep12Rows[i].questions}` })), answer: stops.length - 1,
          format: (v) => `n = ${ep12Rows[v].questions}`,
          onChange: (v) => ep12s5Show(v),
          until: (v, visited) => stops.every((s) => visited.has(s)),
        });
      },
    },
    {
      caption: `${ep12Rows[1].questions} questions: ± ${sceneN(ep12Rows[1].plus_minus_points, 1)} points. ${ep12Rows[3].questions}: ± ${sceneN(ep12Rows[3].plus_minus_points, 1)}. Ten times the questions cuts the error only about three times, because n sits under a square root.`,
      run: (ctx) => ctx.wait(900),
    },
    { caption: `Two AIME papers make just ${ep12Rows[0].questions} questions: ± ${sceneN(ep12Rows[0].plus_minus_points, 1)} points. Scores on small benchmarks swing wildly.`, run: (ctx) => { ep12s5State.ask.replaceChildren(); ep12s5Show(0); return ctx.wait(900); } },
  ],
};

const ep12G = ep12F.gap;
const ep12d1Options = [
  { id: "close", label: "Too close to call", hint: "" },
  { id: "a", label: "A is better", hint: `The gap is ${sceneN(ep12G.gap_points, 0)} points, but the gap's own standard error is ${sceneN(ep12G.se_points, 1)} points.` },
  { id: "b", label: "B is better", hint: "Nothing here favours B: the gap points to A, only weakly." },
  { id: "same", label: "They are equally good", hint: "We cannot say that either. Too close to call is not the same as equal." },
];
const ep12d1State = { ask: null, after: null };

/** ep12-d1. */
export const ep12Decision1 = {
  id: "ep12-d1",
  title: "72 or 68?",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1206 });
    const axis = ep12Axis(ctx, ctx.root, { x1: 260, x2: 1340, y: 360, top: 140, lo: 55, hi: 85, every: 5 });
    [[ep12G.a, "a", 200, "Model A"], [ep12G.b, "b", 290, "Model B"]].forEach(([s, tone, y, name]) => {
      ep12ErrorBar(ctx, ctx.root, axis, s * 100, 200 * Math.sqrt((s * (1 - s)) / ep12G.n), y, tone);
      sceneText(ctx, ctx.root, `${name} ${ep12Pct(s)}`, 240, y + 9, { cls: "scene-label", anchor: "end", tone });
    });
    ep12d1State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: `Model A ${ep12Pct(ep12G.a)}, Model B ${ep12Pct(ep12G.b)}, both on the same ${ep12G.n} questions. Bars show ±2 standard errors. What can you honestly say?`,
      run: async (ctx) => {
        for (;;) {
          ep12d1State.ask.replaceChildren();
          const chosen = await ctx.ask({
            type: "choice", root: ep12d1State.ask, prompt: "Your verdict?", answer: "close",
            options: ep12d1Options.map((o, i) => ({ id: o.id, label: o.label, x: 100 + i * 360, y: 460, width: 340, height: 100 })),
          });
          if (chosen === "close") return;
          ctx.hint(ep12d1Options.find((o) => o.id === chosen).hint, 4500);
          await ctx.wait(4500);
        }
      },
    },
    { caption: `Errors add as squares: √(${ep12G.var_a} + ${ep12G.var_b}) = ${sceneN(ep12G.se_points, 1)} points. The gap is ${sceneN(ep12G.gap_points, 0)} ÷ ${sceneN(ep12G.se_points, 1)} = ${ep12G.in_se} standard errors, well under 2.`, run: (ctx) => ctx.wait(900) },
  ],
};
