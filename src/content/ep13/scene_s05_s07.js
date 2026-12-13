/**
 * scene_s05_s07.js — ep13-s5 "Release notes", ep13-s6 "The chart that
 * hides" and ep13-s7 "One run".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { sceneText, sceneFadeIn, sceneN, scenePct } from "../shared/scene_draw.js";
import { ep13F, ep13Page } from "./ep13_world.js";

const ep13Rn = ep13F.release_note;
const ep13Checks = [
  ["what changed?", `rounded to ${ep13Rn.bits} bits; ${sceneN(ep13Rn.bits_per_weight, 0)} bits a weight`, "evidence"],
  ["measured on what?", "one prompt", "missing"],
  ["against what?", "the original Tiny", "evidence"],
  ["how many runs?", "one chart, nothing else", "missing"],
];
const ep13s5State = { answers: [] };

/** ep13-s5. */
export const ep13Scene5 = {
  id: "ep13-s5",
  title: "Release notes",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1308 });
    const page = ep13Page(ctx, ctx.root, 160, 70, 1280, 520, "Checking Tiny-3bit's release note");
    ep13s5State.answers = ep13Checks.map(([q, a, tone], i) => {
      sceneText(ctx, page, q, 200, 210 + i * 96, { cls: "scene-label", size: 32 });
      const t = sceneText(ctx, page, a, 640, 210 + i * 96, { cls: "scene-label", size: 32, tone });
      t.setAttribute("opacity", "0");
      return t;
    });
  },
  beats: [
    { caption: "Put the four questions to Tiny-3bit's note. What changed is clear, and it is compared against the original. Good.", run: async (ctx) => { await sceneFadeIn(ctx, ep13s5State.answers[0], 600); await sceneFadeIn(ctx, ep13s5State.answers[2], 600); } },
    { more: `A model gives different answers on different prompts, so a single prompt is a sample of one. It can happen to be one of the prompts where nothing changed.

A claim of "same quality" needs a measurement over many prompts: the loss over all ${ep13Rn.n} predictions, or a count of right answers. The note shows neither, so the claim is untested, not proven false. The next step is to ask for those numbers.`,
      caption: "But it was measured on one prompt, and nothing else was shown. A claim of \"same quality\" needs far more than that.", run: async (ctx) => { await sceneFadeIn(ctx, ep13s5State.answers[1], 600); await sceneFadeIn(ctx, ep13s5State.answers[3], 600); } },
  ],
};

const ep13s6Options = [
  { id: "loss", label: "the loss on all of Tiny's sentences", hint: "" },
  { id: "digits", label: "mat's chance to more decimals", hint: "More decimals of the same prompt still test one prompt." },
  { id: "size", label: "the file size", hint: "Size is the part nobody doubts. Quality is the claim to test." },
  { id: "date", label: "the release date", hint: "A date says nothing about quality." },
];
const ep13Facts = [
  ["chance of \"mat\" on the chart's prompt", scenePct(ep13Rn.chart.original), scenePct(ep13Rn.chart.tiny_3bit)],
  ["loss on all sentences", sceneN(ep13Rn.loss.original, 3), sceneN(ep13Rn.loss.tiny_3bit, 3)],
  ["next-word guesses right", `${ep13Rn.right.original} of ${ep13Rn.n}`, `${ep13Rn.right.tiny_3bit} of ${ep13Rn.n}`],
];
const ep13s6State = { ask: null, hidden: null };

/** ep13-s6. */
export const ep13Scene6 = {
  id: "ep13-s6",
  title: "The chart that hides",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1309 });
    sceneText(ctx, ctx.root, "Tiny", 900, 120, { cls: "scene-label", tone: "evidence" });
    sceneText(ctx, ctx.root, "Tiny-3bit", 1160, 120, { cls: "scene-label", tone: "claim" });
    ep13s6State.hidden = ctx.el("g", { opacity: 0 });
    ep13Facts.forEach(([name, a, b], i) => {
      const parent = i === 0 ? ctx.root : ep13s6State.hidden;
      sceneText(ctx, parent, name, 160, 190 + i * 70, { cls: "scene-label" });
      sceneText(ctx, parent, a, 900, 190 + i * 70, { cls: "scene-label", tone: "evidence" });
      sceneText(ctx, parent, b, 1160, 190 + i * 70, { cls: "scene-label", tone: i === 0 ? "claim" : "missing" });
    });
    ep13s6State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: "The chart showed only the top line. Which number would you ask the authors for?",
      run: async (ctx) => {
        for (;;) {
          ep13s6State.ask.replaceChildren();
          const chosen = await ctx.ask({
            type: "choice", root: ep13s6State.ask, prompt: "Which number?", answer: "loss",
            options: ep13s6Options.map((o, i) => ({ id: o.id, label: o.label, x: 160 + (i % 2) * 680, y: 380 + Math.floor(i / 2) * 130, width: 640, height: 100 })),
          });
          if (chosen === "loss") { ep13s6State.ask.replaceChildren(); return; }
          ctx.hint(ep13s6Options.find((o) => o.id === chosen).hint, 4500);
          await ctx.wait(4500);
        }
      },
    },
    { more: { title: "Two ways to count the damage", text: [
  `"Changed" counts predictions where the 3-bit Tiny's top guess differs from the original's: ${ep13Rn.changed} of ${ep13Rn.n}. "Right" counts top guesses that match the real next word: ${ep13Rn.right.original} of ${ep13Rn.n} before, ${ep13Rn.right.tiny_3bit} after. Some changed guesses were already wrong before, so the two counts differ.`,
  `The loss turns into a feel for probability: e^(−loss) is the typical probability given to the right word. e^(−${sceneN(ep13Rn.loss.original, 3)}) ≈ ${sceneN(Math.exp(-ep13Rn.loss.original), 2)}, but e^(−${sceneN(ep13Rn.loss.tiny_3bit, 3)}) ≈ ${sceneN(Math.exp(-ep13Rn.loss.tiny_3bit), 2)}. The rounded model is far less sure of the right words.`,
] },
      caption: `There it is. Loss ${sceneN(ep13Rn.loss.original, 3)} becomes ${sceneN(ep13Rn.loss.tiny_3bit, 3)}, and Tiny's top guess changed at ${ep13Rn.changed} of its ${ep13Rn.n} predictions.`, run: (ctx) => sceneFadeIn(ctx, ep13s6State.hidden, 900) },
    { more: `Cherry-picking means showing only the results that support your point. Nothing shown is false; the problem is what was left out.

The defence is the same every time: ask for the result on the whole test, not on an example someone chose. If a release note shows a single prompt or a single chart, assume the others looked worse until you see them.`,
      caption: "Every number on the chart was true. Choosing the one prompt that still worked is called cherry-picking.", run: (ctx) => ctx.wait(900) },
  ],
};

const ep13Runs = ep13F.single_runs;
const ep13Draws = ep13Runs.draws;
const ep13Expect = (t) => Math.round(ep13Draws.length * ep13Runs.probs[t]);
const ep13s7State = { cells: [], ask: null, count: null };

function ep13s7Show(n) {
  ep13s7State.cells.forEach((c, i) => { c.style.opacity = i < n ? "1" : "0.12"; });
  const shown = ep13Draws.slice(0, n);
  const mat = shown.filter((d) => d.token === "mat").length;
  ep13s7State.count.textContent = `${n} ${n === 1 ? "run" : "runs"}: mat ${mat}, rug ${n - mat}`;
}

/** ep13-s7. */
export const ep13Scene7 = {
  id: "ep13-s7",
  title: "One run",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1310 });
    sceneText(ctx, ctx.root, `Tiny, temperature 1: mat ${scenePct(ep13Runs.probs.mat)}, rug ${scenePct(ep13Runs.probs.rug)}`, 160, 110, { cls: "scene-label", tone: "muted" });
    ep13s7State.cells = ep13Draws.map((d, i) => {
      const g = ctx.el("g", { opacity: "0.12" });
      const x = 160 + (i % 10) * 128;
      const y = 170 + Math.floor(i / 10) * 130;
      ctx.el("rect", { class: d.token === "rug" ? "ep13-miss" : "ep13-hit", x, y, width: 112, height: 100, rx: 12 }, g);
      sceneText(ctx, g, `seed ${d.seed}`, x + 56, y + 32, { cls: "scene-small", anchor: "middle", tone: "muted" });
      sceneText(ctx, g, d.token, x + 56, y + 76, { cls: "scene-label", anchor: "middle", size: 32 });
      return g;
    });
    ep13s7State.count = sceneText(ctx, ctx.root, "", 160, 480, { cls: "scene-label", size: 34, tone: "claim" });
    ep13s7State.ask = ctx.el("g");
  },
  beats: [
    { caption: `A demo shows one sampled answer. With seed ${ep13Runs.rug_seed}, Tiny says rug. One run can show you anything that is merely likely.`, run: async (ctx) => { ep13s7Show(0); await sceneFadeIn(ctx, ep13s7State.cells[ep13Runs.rug_seed - 1], 700); } },
    {
      caption: "Drag to take more runs, all the way to twenty, and watch the counts settle.",
      run: async (ctx) => {
        ep13s7Show(1);
        await ctx.ask({
          type: "slider", root: ep13s7State.ask, x1: 300, x2: 1300, y: 600, min: 1, max: ep13Draws.length, step: 1, value: 1,
          stops: [1, 5, 10, ep13Draws.length].map((v) => ({ value: v, label: String(v) })), answer: ep13Draws.length,
          format: (v) => `${v} ${v === 1 ? "run" : "runs"}`,
          onChange: (v) => ep13s7Show(v),
          until: (v) => v === ep13Draws.length,
        });
      },
    },
    { more: { title: "What the probabilities predict", text: [
  `Tiny gives mat ${scenePct(ep13Runs.probs.mat)} and rug ${scenePct(ep13Runs.probs.rug)}. In 20 runs you expect about 20 × ${sceneN(ep13Runs.probs.mat, 3)} = ${sceneN(20 * ep13Runs.probs.mat, 2)} mats and 20 × ${sceneN(ep13Runs.probs.rug, 3)} = ${sceneN(20 * ep13Runs.probs.rug, 2)} rugs, so about ${ep13Expect("mat")} and ${ep13Expect("rug")}.`,
  `The real runs gave ${ep13Runs.counts.mat} and ${ep13Runs.counts.rug}. That is not a mistake: random draws wobble around what you expect, like a coin that lands heads 6 times in 10. The more runs, the closer the counts come to the expected share. One run can show any answer the model gives a fair chance.`,
] },
      caption: `Twenty runs: mat ${ep13Runs.counts.mat}, rug ${ep13Runs.counts.rug}. The probabilities predict about ${ep13Expect("mat")} and ${ep13Expect("rug")}. Even twenty runs wobble; one run proves almost nothing.`, run: (ctx) => ctx.wait(900) },
  ],
};
