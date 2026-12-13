/**
 * scene_s08_s09.js — ep13-s8 "Noise", ep13-d4 "Better or noise?" and
 * ep13-s9 "Limitations".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { fRow, fOp, fNum, fFrac, fText, fSqrt, fParen } from "../../domain/formula/formula_nodes.js";
import { sceneText, sceneFadeIn, sceneN, scenePct } from "../shared/scene_draw.js";
import { ep13F, ep13Tiny, ep13Page } from "./ep13_world.js";

const ep13Halves = ep13F.noise.halves;
const ep13Gap = ep13F.noise.halves_gap_points;
const ep13P = Number(ep13Halves[0].accuracy.toFixed(3));
const ep13N = ep13Halves[0].n;
const ep13Inner = (ep13P * (1 - ep13P)) / ep13N;
const ep13s8State = { rows: null, f: null, gap: null };

/** ep13-s8. */
export const ep13Scene8 = {
  id: "ep13-s8",
  title: "Noise",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1311 });
    ep13s8State.rows = ctx.el("g", { opacity: 0 });
    ep13Halves.forEach((h, i) => {
      sceneText(ctx, ep13s8State.rows, `same Tiny, ${h.name}:`, 160, 140 + i * 64, { cls: "scene-label" });
      sceneText(ctx, ep13s8State.rows, `${h.right} of ${h.n} = ${scenePct(h.accuracy)} ± ${sceneN(h.plus_minus_points, 1)}`, 760, 140 + i * 64, { cls: "scene-label", tone: i === 0 ? "evidence" : "claim" });
    });
    ep13s8State.f = formulaDraw(ctx, fRow([
      fText("standard error", { id: "a" }), fOp("=", { id: "b" }),
      fSqrt(fFrac(fRow([fText("p"), fOp("×"), fParen(fRow([fNum(1), fOp("−"), fText("p")]))]), fText("n")), { id: "c" }), fOp("=", { id: "d" }),
      fSqrt(fFrac(fRow([fNum(sceneN(ep13P, 3)), fOp("×"), fNum(sceneN(1 - ep13P, 3))]), fNum(ep13N)), { id: "e" }), fOp("=", { id: "g" }),
      fNum(sceneN(Math.sqrt(ep13Inner), 3), { id: "h", tone: "claim" }),
    ]), { x: 160, y: 380, size: 38 });
    formulaHide(ep13s8State.f, ["a", "b", "c", "d", "e", "g", "h"]);
    ep13s8State.gap = sceneText(ctx, ctx.root, `gap ${sceneN(ep13Gap, 1)} points · the scores wobble ± ${sceneN(ep13Halves[0].plus_minus_points, 1)} and ± ${sceneN(ep13Halves[1].plus_minus_points, 1)}`, 160, 560, { cls: "scene-label", size: 34, tone: "missing" });
    ep13s8State.gap.setAttribute("opacity", "0");
  },
  beats: [
    { caption: `Score the same Tiny on two halves of its sentences, ${ep13N} guesses each. ${scenePct(ep13Halves[0].accuracy)} and ${scenePct(ep13Halves[1].accuracy)}: nothing changed but the questions.`, run: (ctx) => sceneFadeIn(ctx, ep13s8State.rows, 900) },
    { more: { title: "The standard error, step by step", text: [
  "Think of each test question as a coin that lands \"right\" with chance p. The score you measure is the share of right answers, and that share wobbles from test to test.",
  `Here p = ${sceneN(ep13P, 3)} and n = ${ep13N}. First p × (1 − p) = ${sceneN(ep13P, 3)} × ${sceneN(1 - ep13P, 3)} = ${sceneN(ep13P * (1 - ep13P), 4)}. Divide by n: ${sceneN(ep13P * (1 - ep13P), 4)} ÷ ${ep13N} = ${sceneN(ep13Inner, 5)}. Take the square root: √${sceneN(ep13Inner, 5)} = ${sceneN(Math.sqrt(ep13Inner), 3)}.`,
  "As a percentage that is about ± " + sceneN(100 * Math.sqrt(ep13Inner), 1) + " points. Because n sits under the square root, four times as many questions only halves the wobble.",
] },
      caption: `How much can a score wobble? The standard error: p is the score, n the number of questions. For ${sceneN(ep13P, 3)} on ${ep13N}, about ${sceneN(Math.sqrt(ep13Inner), 3)}.`, run: (ctx) => formulaBuild(ctx, ep13s8State.f, ["a", "b", "c", "d", "e", "g", "h"], { each: 500 }) },
    { more: `Each half-score has its own wobble: ± ${sceneN(ep13Halves[0].plus_minus_points, 1)} points and ± ${sceneN(ep13Halves[1].plus_minus_points, 1)} points. The gap between them is ${sceneN(ep13Gap, 1)} points, smaller than either wobble.

So the difference could easily come from which questions happened to be in each half. Nothing about Tiny changed: the same model scored ${scenePct(ep13Halves[0].accuracy)} on one half and ${scenePct(ep13Halves[1].accuracy)} on the other. That is what noise looks like.`,
      caption: `That is ± ${sceneN(100 * Math.sqrt(ep13Inner), 1)} points. The ${sceneN(ep13Gap, 1)}-point gap is smaller than the wobble of either score, so it is noise.`, run: (ctx) => sceneFadeIn(ctx, ep13s8State.gap, 800) },
  ],
};

const ep13d4Options = [
  { id: "noise", label: "Can't tell: it's within the noise", hint: "" },
  { id: "better", label: `Yes: ${sceneN(ep13Gap, 1)} points better`, hint: `Each score wobbles by about ± ${sceneN(ep13Halves[0].plus_minus_points, 0)} points. A ${sceneN(ep13Gap, 1)}-point gap fits inside that.` },
  { id: "count", label: `Yes: ${ep13Halves[1].right} beats ${ep13Halves[0].right}`, hint: `Two more right answers out of ${ep13N} is well within chance.` },
  { id: "worse", label: "No: v1 was better", hint: "Nothing here says v1 was better either." },
];
const ep13d4State = { ask: null };

/** ep13-d4. */
export const ep13Decision4 = {
  id: "ep13-d4",
  title: "Better or noise?",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1312 });
    sceneText(ctx, ctx.root, `"Tiny v2 scores ${scenePct(ep13Halves[1].accuracy)}, up from ${scenePct(ep13Halves[0].accuracy)}! (${ep13N} questions each)"`, 160, 160, { cls: "scene-label", size: 38, tone: "claim" });
    ep13d4State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: "A release note makes this claim. Is Tiny v2 better?",
      run: async (ctx) => {
        for (;;) {
          ep13d4State.ask.replaceChildren();
          const chosen = await ctx.ask({
            type: "choice", root: ep13d4State.ask, prompt: "Is v2 better?", answer: "noise",
            options: ep13d4Options.map((o, i) => ({ id: o.id, label: o.label, x: 160 + (i % 2) * 680, y: 260 + Math.floor(i / 2) * 140, width: 640, height: 110 })),
          });
          if (chosen === "noise") return;
          ctx.hint(ep13d4Options.find((o) => o.id === chosen).hint, 4500);
          await ctx.wait(4500);
        }
      },
    },
    { more: { title: "The twice-the-standard-error rule", text: [
  `The two scores each wobble, so their difference wobbles more. Add the two wobbles the way the sides of a right triangle combine: √(${sceneN(ep13Halves[0].plus_minus_points, 1)}² + ${sceneN(ep13Halves[1].plus_minus_points, 1)}²) = √(${sceneN(ep13Halves[0].plus_minus_points ** 2, 1)} + ${sceneN(ep13Halves[1].plus_minus_points ** 2, 1)}) ≈ ${sceneN(Math.hypot(ep13Halves[0].plus_minus_points, ep13Halves[1].plus_minus_points), 1)} points. That is the standard error of the gap.`,
  `The gap is ${sceneN(ep13Gap, 1)} points, only ${sceneN(ep13Gap / Math.hypot(ep13Halves[0].plus_minus_points, ep13Halves[1].plus_minus_points), 2)} of those standard errors. Pure luck produces a gap of up to about two standard errors fairly often, so trust a gap only when it is bigger than that.`,
] },
      caption: "Can't tell. And here it was the same Tiny both times. A rough rule: trust a gap only when it is more than about twice the standard error.", run: (ctx) => ctx.wait(600) },
  ],
};

const ep13Limits = [
  `a vocabulary of only ${ep13Tiny.vocab.length} words`,
  `trained on ${ep13Tiny.corpus.length} short sentences`,
  "whole words as tokens, not subwords",
  "tested on the same sentences it learned",
];
const ep13Checklist = ["a baseline?", "the whole test, or one prompt?", "how many runs?", "a gap bigger than the noise?"];
const ep13s9State = { limits: null, list: null };

/** ep13-s9. */
export const ep13Scene9 = {
  id: "ep13-s9",
  title: "Limitations",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1313 });
    ep13s9State.limits = ep13Page(ctx, ctx.root, 100, 70, 700, 500, "Tiny · Limitations");
    ep13Limits.forEach((l, i) => sceneText(ctx, ep13s9State.limits, `· ${l}`, 140, 200 + i * 80, { cls: "scene-label", tone: "missing" }));
    ep13s9State.limits.setAttribute("opacity", "0");
    ep13s9State.list = ep13Page(ctx, ctx.root, 860, 70, 640, 500, "Before you believe a number");
    ep13Checklist.forEach((l, i) => sceneText(ctx, ep13s9State.list, `${i + 1}. ${l}`, 900, 200 + i * 80, { cls: "scene-label", tone: "evidence" }));
    ep13s9State.list.setAttribute("opacity", "0");
  },
  beats: [
    { more: `Each limitation tells you where the claims stop. With a vocabulary of ${ep13Tiny.vocab.length} words, nothing here says how a model with tens of thousands of tokens behaves. With ${ep13Tiny.corpus.length} training sentences, Tiny can almost memorise its data.

The last one matters most: Tiny was tested on the same sentences it learned from. A fair test uses held-out text the model never saw. Scores on training data are flattering, so a paper that admits this is easier to trust than one that hides it.`,
      caption: "An honest paper ends with its limitations: where the claims stop. Tiny's are large, and saying so makes the rest easier to trust.", run: (ctx) => sceneFadeIn(ctx, ep13s9State.limits, 900) },
    { caption: "Carry four questions out of the Reading Room. They work on papers, release notes and leaderboards alike.", run: (ctx) => sceneFadeIn(ctx, ep13s9State.list, 900) },
  ],
};
