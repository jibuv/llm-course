/**
 * scene_s01_s03.js — ep12-s1 "The Arena", ep12-s2 "Benchmarks" and
 * ep12-s3 "Tiny sits a test".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { ep12F, ep12Pct, ep12TestRow } from "./ep12_world.js";

const ep12Gap = ep12F.gap;
const ep12s1State = { bars: [], nums: [] };

/** ep12-s1. */
export const ep12Scene1 = {
  id: "ep12-s1",
  title: "The Arena",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1201 });
    sceneText(ctx, ctx.root, `one test · ${ep12Gap.n} questions`, 800, 120, { cls: "scene-label", anchor: "middle", tone: "muted" });
    ep12s1State.bars = [];
    ep12s1State.nums = [];
    [["Model A", ep12Gap.a, "a", 520], ["Model B", ep12Gap.b, "b", 1080]].forEach(([name, score, tone, x]) => {
      const height = score * 420;
      const bar = ctx.el("rect", { x: x - 90, y: 600 - height, width: 180, height, rx: 12, opacity: 0, style: `fill: var(--tone-${tone})` });
      sceneText(ctx, ctx.root, name, x, 650, { cls: "scene-label", anchor: "middle", tone });
      const num = sceneText(ctx, ctx.root, "", x, 600 - height - 24, { cls: "scene-big", anchor: "middle", tone });
      ep12s1State.bars.push(bar);
      ep12s1State.nums.push([num, score]);
    });
  },
  beats: [
    {
      caption: `Two models, one test of ${ep12Gap.n} questions. Model A scores ${ep12Pct(ep12Gap.a)}, Model B ${ep12Pct(ep12Gap.b)}. So A is the better model, surely?`,
      run: async (ctx) => {
        await Promise.all(ep12s1State.bars.map((b) => sceneFadeIn(ctx, b, 700)));
        await Promise.all(ep12s1State.nums.map(([node, score]) => ctx.countTo(node, 0, score * 100, 900, (v) => `${Math.round(v)}%`)));
      },
    },
    { caption: `Welcome to the Arena, where models are scored and scores are doubted. By the end you will know whether ${ep12Gap.gap_points} points mean anything.`, run: (ctx) => ctx.wait(900) },
  ],
};

const ep12Real = ep12F.real;
const ep12s2State = { formula: null, cards: [], note: null };

/** ep12-s2. */
export const ep12Scene2 = {
  id: "ep12-s2",
  title: "Benchmarks",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1202 });
    ep12s2State.formula = sceneText(ctx, ctx.root, "score = right answers ÷ questions", 160, 150, { cls: "scene-label", size: 40, tone: "score" });
    ep12s2State.formula.setAttribute("opacity", "0");
    const cards = [
      ["AIME", ["competition maths", `${ep12Real.aime.questions_per_paper} questions a paper, ${ep12Real.aime.papers_per_year} papers a year`, `answer: ${ep12Real.aime.answer}`]],
      ["GPQA Diamond", ["hard science, multiple choice", `${ep12Real.gpqa_diamond.questions} questions, ${ep12Real.gpqa_diamond.options} options each`, `pure guessing scores ${ep12Pct(ep12Real.gpqa_diamond.chance)}`]],
    ];
    ep12s2State.cards = cards.map(([name, lines], i) => {
      const g = ctx.el("g", { opacity: 0 });
      const x = 120 + i * 700;
      ctx.el("rect", { class: "ep12-card", x, y: 230, width: 660, height: 300, rx: 20 }, g);
      sceneText(ctx, g, name, x + 32, 310, { cls: "scene-label", size: 52, tone: "noise" });
      lines.forEach((l, j) => sceneText(ctx, g, l, x + 32, 380 + j * 48, { cls: "scene-small" }));
      return g;
    });
    ep12s2State.note = sceneText(ctx, ctx.root, `Facts as of ${ep12Real.as_of}`, 120, 590, { cls: "scene-small", tone: "muted" });
    ep12s2State.note.setAttribute("opacity", "0");
  },
  beats: [
    { caption: "A benchmark is a fixed set of questions with known right answers. Its score is simple: right answers divided by questions.", run: (ctx) => sceneFadeIn(ctx, ep12s2State.formula, 800) },
    {
      caption: `AIME is competition maths: ${ep12Real.aime.questions_per_paper} questions a paper, each answer a whole number. GPQA Diamond asks ${ep12Real.gpqa_diamond.questions} hard science questions with ${ep12Real.gpqa_diamond.options} options each.`,
      run: async (ctx) => { for (const c of ep12s2State.cards) await sceneFadeIn(ctx, c, 600); await sceneFadeIn(ctx, ep12s2State.note, 400); },
    },
    { caption: `With ${ep12Real.gpqa_diamond.options} options, blind guessing already scores ${ep12Pct(ep12Real.gpqa_diamond.chance)}. Always ask what chance would score before you are impressed.`, run: (ctx) => ctx.wait(900) },
  ],
};

const ep12Seen = ep12F.contamination.seen;
const ep12Wrong = ep12Seen.total - ep12Seen.right;
const ep12MeanProb = ep12Seen.rows.reduce((s, r) => s + r.prob, 0) / ep12Seen.rows.length;
const ep12s3Options = [
  { id: "right", label: ep12Pct(ep12Seen.score), hint: "" },
  { id: "wrong", label: ep12Pct(ep12Wrong / ep12Seen.total), hint: `That is the share Tiny got wrong: ${ep12Wrong} crosses out of ${ep12Seen.total}.` },
  { id: "conf", label: ep12Pct(ep12MeanProb), hint: "That is Tiny's average confidence, not its score. Count the ticks." },
  { id: "all", label: "100%", hint: `${ep12Wrong} of the rows have a cross.` },
];
const ep12s3State = { rows: null, ask: null };

/** ep12-s3. */
export const ep12Scene3 = {
  id: "ep12-s3",
  title: "Tiny sits a test",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1203 });
    ep12s3State.rows = ctx.el("g", { opacity: 0 });
    ep12Seen.rows.forEach((row, i) => ep12TestRow(ctx, ep12s3State.rows, row, 380, 90 + i * 42));
    ep12s3State.ask = ctx.el("g");
  },
  beats: [
    { caption: `A tiny benchmark for Tiny: fill in the last word of each of its ${ep12Seen.total} training sentences. A tick means its top answer matched.`, run: (ctx) => sceneFadeIn(ctx, ep12s3State.rows, 900) },
    {
      caption: "What is Tiny's score on this test?",
      run: async (ctx) => {
        for (;;) {
          ep12s3State.ask.replaceChildren();
          const chosen = await ctx.ask({
            type: "choice", root: ep12s3State.ask, prompt: "Tiny's score?", answer: "right",
            options: ep12s3Options.map((o, i) => ({ id: o.id, label: o.label, x: 160 + i * 330, y: 540, width: 300, height: 90 })),
          });
          if (chosen === "right") return;
          ctx.hint(ep12s3Options.find((o) => o.id === chosen).hint, 4500);
          await ctx.wait(4500);
        }
      },
    },
    { caption: `${ep12Seen.right} right out of ${ep12Seen.total}: ${ep12Seen.right} ÷ ${ep12Seen.total} = ${ep12Pct(ep12Seen.score)}. Keep in mind that every question was copied from Tiny's own training text.`, run: (ctx) => ctx.wait(900) },
  ],
};
