/**
 * scene_s04_d03.js — ep13-s4 "Ablation", ep13-d2 "Does the table back it?"
 * and ep13-d3 "The missing line".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { sceneText, sceneFadeIn, sceneN, scenePct } from "../shared/scene_draw.js";
import { ep13F, ep13Imatrix, ep13Band } from "./ep13_world.js";

const ep13Rows = ep13F.ablation;
const ep13Full = ep13Rows[0];
const ep13Row = (name) => ep13Rows.find((r) => r.name === name);
const ep13First = (row) => { const [t, p] = Object.entries(row.top)[0]; return `"${t}" ${scenePct(p)}`; };
const ep13Cols = [160, 560, 820, 1120];
const ep13s4State = { rows: [], band: null };

/** ep13-s4. */
export const ep13Scene4 = {
  id: "ep13-s4",
  title: "Ablation",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1305 });
    ["switched off", "loss", "right", "the cat sat on the →"].forEach((h, i) => sceneText(ctx, ctx.root, h, ep13Cols[i], 170, { cls: "scene-small", tone: "muted" }));
    ctx.el("line", { class: "ep13-rule", x1: 150, y1: 190, x2: 1500, y2: 190 });
    ep13s4State.band = ep13Band(ctx, ctx.root, ep13Cols[1], 340, 1360 - ep13Cols[1], "miss");
    ep13s4State.rows = ep13Rows.map((r, i) => {
      const g = ctx.el("g", { opacity: 0 });
      const y = 260 + i * 80;
      const tone = i === 0 ? "evidence" : "prompt";
      sceneText(ctx, g, i === 0 ? "nothing (full Tiny)" : r.name, ep13Cols[0], y, { cls: "scene-label", tone });
      sceneText(ctx, g, sceneN(r.loss, 3), ep13Cols[1], y, { cls: "scene-label", tone });
      sceneText(ctx, g, `${r.right} of ${r.n}`, ep13Cols[2], y, { cls: "scene-label", tone });
      sceneText(ctx, g, ep13First(r), ep13Cols[3], y, { cls: "scene-label", tone });
      return g;
    });
  },
  beats: [
    { more: { title: "Reading the baseline row", text: [
  `Loss is the average of −ln(p) over all ${ep13Full.n} predictions, where p is the probability Tiny gave the word that really came next. A perfect model would score 0; lower is better.`,
  `"Right" counts predictions where Tiny's top guess was the real next word: ${ep13Full.right} of ${ep13Full.n} = ${ep13Full.right} ÷ ${ep13Full.n} = ${sceneN(ep13Full.accuracy, 2)}, or ${scenePct(ep13Full.accuracy)}.`,
  "Every other row is measured the same way, so each one can be compared directly with this one.",
] },
      caption: `First the baseline: full Tiny. Loss ${sceneN(ep13Full.loss, 3)} on its sentences, and ${ep13Full.right} of its ${ep13Full.n} next-word guesses right.`, run: (ctx) => sceneFadeIn(ctx, ep13s4State.rows[0], 800) },
    { caption: "Then switch off one part at a time, change nothing else, and measure again. That is an ablation.", run: async (ctx) => { for (const r of ep13s4State.rows.slice(1)) await sceneFadeIn(ctx, r, 600); } },
    { more: `The last column is one prompt; the loss and the count are all ${ep13Full.n} predictions. With head 1 switched off, the test prompt still gives ${ep13First(ep13Row("head 1 off"))}, almost exactly as before.

But across all its sentences Tiny now gets only ${ep13Row("head 1 off").right} of ${ep13Full.n} right instead of ${ep13Full.right}, and the loss jumps from ${sceneN(ep13Full.loss, 3)} to ${sceneN(ep13Row("head 1 off").loss, 3)}. Judged on that one prompt, head 1 would look useless. Judged on everything, removing it does real damage.`,
      caption: `Look at head 1. On the test prompt it still says ${ep13First(ep13Row("head 1 off"))}, yet its loss is ${sceneN(ep13Row("head 1 off").loss, 3)}. One prompt hides the damage.`, run: (ctx) => sceneFadeIn(ctx, ep13s4State.band, 700) },
  ],
};

const ep13Off2 = ep13Row("head 2 off");
const ep13Off1 = ep13Row("head 1 off");
const ep13d2Options = [
  { id: "yes", label: "Yes", hint: "" },
  { id: "no", label: "No: Tiny still answers", hint: `It answers, but ${ep13First(ep13Off2)}: wrong word, and only ${ep13Off2.right} of ${ep13Off2.n} right.` },
  { id: "head1", label: "No: head 1 matters more", hint: `Head 1 off gives a loss of ${sceneN(ep13Off1.loss, 3)}; head 2 off gives ${sceneN(ep13Off2.loss, 3)}, much worse.` },
  { id: "base", label: "Can't tell: no baseline", hint: "The first row, full Tiny, is the baseline." },
];
const ep13d2State = { ask: null };

/** ep13-d2. */
export const ep13Decision2 = {
  id: "ep13-d2",
  title: "Does the table back it?",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1306 });
    sceneText(ctx, ctx.root, `full: loss ${sceneN(ep13Full.loss, 3)}, ${ep13Full.right} of ${ep13Full.n} right · head 2 off: loss ${sceneN(ep13Off2.loss, 3)}, ${ep13Off2.right} of ${ep13Off2.n} right`, 160, 150, { cls: "scene-label", tone: "evidence" });
    ep13d2State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: "The abstract says head 2 is essential. Does the ablation table back that claim?",
      run: async (ctx) => {
        for (;;) {
          ep13d2State.ask.replaceChildren();
          const chosen = await ctx.ask({
            type: "choice", root: ep13d2State.ask, prompt: "Is the claim backed?", answer: "yes",
            options: ep13d2Options.map((o, i) => ({ id: o.id, label: o.label, x: 160 + (i % 2) * 680, y: 260 + Math.floor(i / 2) * 140, width: 640, height: 110 })),
          });
          if (chosen === "yes") return;
          ctx.hint(ep13d2Options.find((o) => o.id === chosen).hint, 4500);
          await ctx.wait(4500);
        }
      },
    },
    { more: `With head 2 off, right answers fall from ${ep13Full.right} to ${ep13Off2.right} of ${ep13Full.n}, and the loss rises from ${sceneN(ep13Full.loss, 3)} to ${sceneN(ep13Off2.loss, 3)}. Even the test prompt breaks: the top guess becomes ${ep13First(ep13Off2)}.

Head 1 off is bad too (${ep13Off1.right} of ${ep13Full.n}), but head 2 off is far worse. So "essential" is backed by evidence. Notice what the table does not say: switching off the MLP raises the loss even more, so head 2 is not the only essential part.`,
      caption: `Yes. Without head 2, right answers fall from ${ep13Full.right} to ${ep13Off2.right} of ${ep13Full.n}. The claim has evidence, and you have checked it.`, run: (ctx) => ctx.wait(600) },
  ],
};

const ep13Closed = (ep13Imatrix.loss_plain - ep13Imatrix.loss_imatrix) / (ep13Imatrix.loss_plain - ep13Imatrix.loss_original);
const ep13d3Options = [
  { id: "base", label: "the loss without imatrix, and the original's", hint: "" },
  { id: "digits", label: "more decimal places", hint: "More digits of one number still leave nothing to compare it with." },
  { id: "chart", label: "a bar chart of it", hint: "A chart of one number is still one number." },
  { id: "start", label: "the loss before training", hint: "That compares with an untrained model, which says nothing about imatrix." },
];
const ep13d3State = { ask: null, lines: null };

/** ep13-d3. */
export const ep13Decision3 = {
  id: "ep13-d3",
  title: "The missing line",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1307 });
    sceneText(ctx, ctx.root, `"With imatrix, W1 at ${ep13Imatrix.bits} bits: loss ${sceneN(ep13Imatrix.loss_imatrix, 3)}."`, 160, 150, { cls: "scene-label", size: 40, tone: "claim" });
    ep13d3State.ask = ctx.el("g");
    ep13d3State.lines = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep13d3State.lines, `original, no rounding: ${sceneN(ep13Imatrix.loss_original, 3)}`, 160, 560, { cls: "scene-label", tone: "evidence" });
    sceneText(ctx, ep13d3State.lines, `${ep13Imatrix.bits} bits, plain rounding: ${sceneN(ep13Imatrix.loss_plain, 3)}`, 160, 620, { cls: "scene-label", tone: "missing" });
  },
  beats: [
    {
      caption: "A table shows one number for a new trick. What do you need before you can judge it?",
      run: async (ctx) => {
        for (;;) {
          ep13d3State.ask.replaceChildren();
          const chosen = await ctx.ask({
            type: "choice", root: ep13d3State.ask, prompt: "What is missing?", answer: "base",
            options: ep13d3Options.map((o, i) => ({ id: o.id, label: o.label, x: 160 + (i % 2) * 680, y: 230 + Math.floor(i / 2) * 140, width: 640, height: 110 })),
          });
          if (chosen === "base") return;
          ctx.hint(ep13d3Options.find((o) => o.id === chosen).hint, 4500);
          await ctx.wait(4500);
        }
      },
    },
    { more: { title: "How much of the gap was closed", text: [
  `On its own, ${sceneN(ep13Imatrix.loss_imatrix, 3)} means nothing. Put it between two baselines: the original model, ${sceneN(ep13Imatrix.loss_original, 3)}, and plain rounding with no trick, ${sceneN(ep13Imatrix.loss_plain, 3)}.`,
  `Rounding made the loss worse by ${sceneN(ep13Imatrix.loss_plain, 3)} − ${sceneN(ep13Imatrix.loss_original, 3)} = ${sceneN(ep13Imatrix.loss_plain - ep13Imatrix.loss_original, 3)}. The imatrix won back ${sceneN(ep13Imatrix.loss_plain, 3)} − ${sceneN(ep13Imatrix.loss_imatrix, 3)} = ${sceneN(ep13Imatrix.loss_plain - ep13Imatrix.loss_imatrix, 3)} of that.`,
  `${sceneN(ep13Imatrix.loss_plain - ep13Imatrix.loss_imatrix, 3)} ÷ ${sceneN(ep13Imatrix.loss_plain - ep13Imatrix.loss_original, 3)} = ${sceneN(ep13Closed, 3)}: it closes about ${Math.round(100 * ep13Closed)}% of the gap. Now the number means something.`,
] },
      caption: `Baselines. Plain rounding gives ${sceneN(ep13Imatrix.loss_plain, 3)}, the original ${sceneN(ep13Imatrix.loss_original, 3)}. So imatrix closes ${Math.round(100 * ep13Closed)}% of the gap. Now ${sceneN(ep13Imatrix.loss_imatrix, 3)} means something.`, run: (ctx) => sceneFadeIn(ctx, ep13d3State.lines, 800) },
  ],
};
