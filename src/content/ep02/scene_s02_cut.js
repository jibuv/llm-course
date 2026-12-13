/**
 * scene_s02_cut.js — ep02-s2 "Letters, words or something between?": the
 * prompt cut three ways, with a count for each.
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { ep02F, ep02Tiny } from "./ep02_draw.js";
import { scenePill, sceneText, sceneFadeIn } from "../shared/scene_draw.js";

const ep02s2State = { rows: [], counters: [], strangers: null, gate: null };
const ep02s2RowY = [190, 350, 510];
const ep02s2Labels = ["letters", "words", "pieces"];

/**
 * Lay out a row of pills centred in the space between x = 300 and x = 1300.
 *
 * @returns {Element} The row group.
 */
function ep02s2Row(ctx, texts, y, opts) {
  const group = ctx.el("g", { class: "ep02-s2-row" });
  const widths = texts.map((t) => Math.max(opts.size * 1.2, t.length * opts.size * 0.62 + opts.size * 0.9));
  const total = widths.reduce((s, w) => s + w, 0) + opts.gap * (texts.length - 1);
  let x = 800 - total / 2;
  texts.forEach((text, i) => {
    const pill = scenePill(ctx, group, text, x + widths[i] / 2, y, { size: opts.size, dim: text === "_" && opts.dimSpace });
    pill.style.opacity = "0";
    x += widths[i] + opts.gap;
  });
  return group;
}

/**
 * Draw the three empty rows with their labels.
 *
 * @returns {void}
 */
function ep02s2Setup(ctx) {
  stageAmbient(ctx, { seed: 22 });
  ep02s2State.counters = [];
  ep02s2Labels.forEach((label, i) => {
    sceneText(ctx, ctx.root, label, 80, ep02s2RowY[i] + 9, { cls: "ep02-label" });
    const counter = sceneText(ctx, ctx.root, "", 1520, ep02s2RowY[i] + 24, { cls: "ep02-big", anchor: "end" });
    ep02s2State.counters.push(counter);
  });
  const letters = [...ep02Tiny.prompt].map((ch) => (ch === " " ? "_" : ch));
  ep02s2State.rows = [
    ep02s2Row(ctx, letters, ep02s2RowY[0], { size: 26, gap: 6, dimSpace: true }),
    ep02s2Row(ctx, ep02Tiny.prompt.split(" "), ep02s2RowY[1], { size: 34, gap: 18 }),
    ep02s2Row(ctx, ep02F.bpe.prompt_tokens, ep02s2RowY[2], { size: 32, gap: 12 }),
  ];
  ep02s2State.strangers = ctx.el("g", { opacity: 0 });
  ep02s2State.gate = ctx.el("g", { opacity: 0 });
  ctx.el("rect", { class: "ep02-gate", x: 1190, y: 300, width: 10, height: 100, rx: 5 }, ep02s2State.gate);
  sceneText(ctx, ep02s2State.gate, "not in the vocabulary", 1195, 290, { cls: "ep02-small", anchor: "middle" });
}

/**
 * Show one row's pieces, one after another, and count them.
 *
 * @returns {Promise<void>}
 */
async function ep02s2Fill(ctx, index, each) {
  const pills = [...ep02s2State.rows[index].children];
  for (const pill of pills) {
    ctx.animate(pill, [{ opacity: 0 }, { opacity: 1 }], { duration: 260, easing: "ease-out" });
    pill.style.opacity = "1";
    await ctx.wait(each);
  }
  await ctx.countTo(ep02s2State.counters[index], 0, pills.length, 700, (v) => String(Math.round(v)));
}

/**
 * Two made-up words arrive and bounce off the closed gate.
 *
 * @returns {Promise<void>}
 */
async function ep02s2Strangers(ctx) {
  await sceneFadeIn(ctx, ep02s2State.gate, 400);
  const strangers = ["catnap", "rugs"].map((word, i) =>
    scenePill(ctx, ep02s2State.strangers, word, 1500, 330 + i * 46, { size: 24, tone: "wrong" }));
  ep02s2State.strangers.setAttribute("opacity", "1");
  await Promise.all(strangers.map((pill, i) => ctx.animate(pill, [
    { transform: `translate(1500px, ${330 + i * 46}px)` },
    { transform: `translate(1260px, ${330 + i * 46}px)` },
    { transform: `translate(1320px, ${330 + i * 46}px)` },
  ], { duration: 1300, delay: i * 250, easing: "ease-in-out", fill: "forwards" })));
  strangers.forEach((pill, i) => { pill.style.transform = `translate(1320px, ${330 + i * 46}px)`; });
}

/** ep02-s2. */
export const ep02Scene2 = {
  id: "ep02-s2",
  title: "Letters, words or something between?",
  kind: "film",
  setup: ep02s2Setup,
  beats: [
    {
      caption: `Cut into letters, the prompt is ${ep02F.tokens.prompt_characters} pieces. Every text gets long, and a letter means almost nothing on its own.`,
      run: (ctx) => ep02s2Fill(ctx, 0, 70),
    },
    {
      caption: `Cut into whole words, it is ${ep02F.tokens.prompt_words}. But every word ever written would need its own entry, and a new word would have none.`,
      run: async (ctx) => {
        await ep02s2Fill(ctx, 1, 160);
        await ep02s2Strangers(ctx);
      },
    },
    {
      caption: "The answer is in between: frequent words stay whole, rare words are built from smaller pieces.",
      more: `There are three ways to cut text, each with a cost.

Letters: only a few dozen symbols are needed, but texts become very long (${ep02F.tokens.prompt_characters} pieces for this prompt), and a single letter carries almost no meaning.

Whole words: short texts (${ep02F.tokens.prompt_words} pieces), but the list of words would have to hold every word ever written, and a new or misspelt word would have no entry at all.

Pieces in between, called subwords, get the best of both: common words like "the" stay whole, while a rare word like "catnap" is built from pieces the model already knows, such as "cat" + "nap".`,
      run: (ctx) => ep02s2Fill(ctx, 2, 160),
    },
  ],
};
