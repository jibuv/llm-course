/**
 * scene_s06_d02.js — ep12-s6 "Leaderboards", ep12-s7 "Contamination" and
 * ep12-d2 "Too good to be true".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { sceneText, sceneFadeIn, sceneN } from "../shared/scene_draw.js";
import { ep12F, ep12Pct, ep12Axis, ep12ErrorBar, ep12TestRow } from "./ep12_world.js";

const ep12Board = ep12F.board;
const ep12Top = ep12Board.rows[0];
const ep12Clear = ep12Board.rows.filter((r) => r.clearly_below_top);
const ep12Close = ep12Board.rows.filter((r) => !r.clearly_below_top);
const ep12s6State = { names: null, dots: null, bars: null };

/** ep12-s6. */
export const ep12Scene6 = {
  id: "ep12-s6",
  title: "Leaderboards",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1207 });
    const axis = ep12Axis(ctx, ctx.root, { x1: 420, x2: 1400, y: 560, top: 90, lo: 50, hi: 85, every: 5 });
    ep12s6State.names = ctx.el("g", { opacity: 0 });
    ep12s6State.dots = ctx.el("g", { opacity: 0 });
    ep12s6State.bars = ctx.el("g", { opacity: 0 });
    ep12Board.rows.forEach((r, i) => {
      const y = 130 + i * 70;
      const tone = r.clearly_below_top ? "wrong" : "score";
      sceneText(ctx, ep12s6State.names, `${i + 1}. ${r.name}`, 160, y + 9, { cls: "scene-label" });
      sceneText(ctx, ep12s6State.names, ep12Pct(r.score), 380, y + 9, { cls: "scene-label", anchor: "end", tone: "muted" });
      ctx.el("circle", { cx: axis.x(r.score * 100), cy: y, r: 12, style: `fill: var(--tone-${tone})` }, ep12s6State.dots);
      ep12ErrorBar(ctx, ep12s6State.bars, axis, r.score * 100, r.two_se_points, y, tone);
    });
    sceneText(ctx, ctx.root, `Illustration: made-up models, ${ep12Board.questions} questions`, 160, 640, { cls: "scene-small", tone: "muted" });
  },
  beats: [
    { caption: `A leaderboard ranks many models on the same benchmarks. Here ${ep12Board.rows.length} made-up models took one ${ep12Board.questions}-question test. The ranking looks neat.`, run: async (ctx) => { await sceneFadeIn(ctx, ep12s6State.names, 700); await sceneFadeIn(ctx, ep12s6State.dots, 700); } },
    { caption: `Now draw each ±2 standard error bar. ${ep12Close[0].name} to ${ep12Close[ep12Close.length - 1].name} overlap: on another set of questions their order could easily reshuffle.`, run: (ctx) => sceneFadeIn(ctx, ep12s6State.bars, 900) },
    { caption: `Only ${ep12Clear.map((r) => r.name).join(" and ")} is clearly below ${ep12Top.name}. A rank number hides this, so look for error bars, or at least the number of questions.`, run: (ctx) => ctx.wait(900) },
  ],
};

const ep12s7Seen = ep12F.contamination.seen;
const ep12s7New = ep12F.contamination.new;
const ep12s7State = { left: null, right: null, rows: null };

/** ep12-s7. */
export const ep12Scene7 = {
  id: "ep12-s7",
  title: "Contamination",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1208 });
    ep12s7State.left = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep12s7State.left, "its training sentences", 400, 120, { cls: "scene-label", anchor: "middle", tone: "muted" });
    sceneText(ctx, ep12s7State.left, `${ep12s7Seen.right} of ${ep12s7Seen.total} · ${ep12Pct(ep12s7Seen.score)}`, 400, 200, { cls: "scene-big", anchor: "middle", tone: "score" });
    ep12s7State.right = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep12s7State.right, "new sentences", 1200, 120, { cls: "scene-label", anchor: "middle", tone: "muted" });
    sceneText(ctx, ep12s7State.right, `${ep12s7New.right} of ${ep12s7New.total} · ${ep12Pct(ep12s7New.score)}`, 1200, 200, { cls: "scene-big", anchor: "middle", tone: "wrong" });
    ep12s7State.rows = ctx.el("g", { opacity: 0 });
    ep12s7New.rows.forEach((row, i) => ep12TestRow(ctx, ep12s7State.rows, row, 380, 300 + i * 50));
  },
  beats: [
    { caption: `Tiny's test was copied from its training text, and it scored ${ep12Pct(ep12s7Seen.score)}. Now test it on ${ep12s7New.total} new sentences it has never seen.`, run: async (ctx) => { await sceneFadeIn(ctx, ep12s7State.left, 700); await sceneFadeIn(ctx, ep12s7State.rows, 900); } },
    { caption: `On new sentences Tiny gets ${ep12s7New.right} of ${ep12s7New.total}. It repeats what it memorised. A test it has already seen flatters it.`, run: (ctx) => sceneFadeIn(ctx, ep12s7State.right, 800) },
    { caption: "Test questions leaking into training data is called contamination. Real models read so much of the web that public benchmarks often end up inside it.", run: (ctx) => ctx.wait(900) },
  ],
};

const ep12Sus = ep12F.suspicious;
const ep12d2Options = [
  { id: "cont", label: "It saw the old test", hint: "" },
  { id: "noise", label: "Just noise", hint: `The gap is ${sceneN(ep12Sus.gap_points, 0)} points against a standard error of ${sceneN(ep12Sus.se_points, 1)}: about ${sceneN(ep12Sus.in_se, 1)} standard errors. Not luck.` },
  { id: "hard", label: "The fresh test is harder", hint: "The fresh test was written to the same difficulty; that is the point of it." },
  { id: "worse", label: "The model got worse", hint: "It is the same model, tested on both at the same time." },
];
const ep12d2State = { ask: null };

/** ep12-d2. */
export const ep12Decision2 = {
  id: "ep12-d2",
  title: "Too good to be true",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1209 });
    sceneText(ctx, ctx.root, `Old public test: ${ep12Pct(ep12Sus.old)}`, 160, 150, { cls: "scene-label", size: 40, tone: "score" });
    sceneText(ctx, ctx.root, `Fresh test, same difficulty, written last month: ${ep12Pct(ep12Sus.fresh)}`, 160, 220, { cls: "scene-label", size: 40, tone: "noise" });
    sceneText(ctx, ctx.root, `${ep12Sus.questions} questions each, same model`, 160, 280, { cls: "scene-small", tone: "muted" });
    ep12d2State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: "A new model shines on an old public benchmark but slumps on a fresh one. What is the most likely explanation?",
      run: async (ctx) => {
        for (;;) {
          ep12d2State.ask.replaceChildren();
          const chosen = await ctx.ask({
            type: "choice", root: ep12d2State.ask, prompt: "Most likely?", answer: "cont",
            options: ep12d2Options.map((o, i) => ({ id: o.id, label: o.label, x: 160 + (i % 2) * 660, y: 350 + Math.floor(i / 2) * 130, width: 620, height: 100 })),
          });
          if (chosen === "cont") return;
          ctx.hint(ep12d2Options.find((o) => o.id === chosen).hint, 4500);
          await ctx.wait(4500);
        }
      },
    },
    { caption: `A ${sceneN(ep12Sus.gap_points, 0)}-point drop is ${sceneN(ep12Sus.in_se, 1)} standard errors: not noise. Most likely the old test's questions, or close copies, were in its training data.`, run: (ctx) => ctx.wait(900) },
  ],
};
