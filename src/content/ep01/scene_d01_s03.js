/**
 * scene_d01_s03.js — ep01-d1 "Before Tiny answers" (the learner counts what
 * follows "on the" in the training sentences) and ep01-s3 "A reply, one token
 * at a time" (predict, append, run again).
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { sceneText, scenePill, scenePillWidth, sceneFadeIn, scenePct, sceneN } from "../shared/scene_draw.js";
import { ep01F, ep01Tiny, ep01Corpus, ep01Mark } from "./ep01_world.js";

const ep01d1Counts = ep01F.ngrams["3:on the"].counts;
const ep01d1State = { corpus: null, marks: null, ask: null };

/**
 * The ten sentences on the left; room for the choice on the right.
 *
 * @returns {void}
 */
function ep01d1Setup(ctx) {
  stageAmbient(ctx, { seed: 103 });
  ep01d1State.corpus = ep01Corpus(ctx, ctx.root, 90, 130);
  ep01d1State.marks = ctx.el("g", { opacity: 0 });
  ep01Mark(ctx, ep01d1State.marks, ep01d1State.corpus, "on the");
  ep01d1State.ask = ctx.el("g");
  sceneText(ctx, ctx.root, `${ep01Tiny.prompt} …`, 1000, 160, { cls: "scene-token", size: 30 });
}

/**
 * Ask until the most frequent follower is chosen.
 *
 * @returns {Promise<void>}
 */
async function ep01d1Ask(ctx) {
  const count = (w) => ep01d1Counts[w] || 0;
  const hints = {
    rug: `Rug follows "on the" ${count("rug")} times. Count mat too.`,
    dog: `Dog follows "on the" ${count("dog")} times in these sentences.`,
    sat: "Sat comes after cat or dog, never after \"on the\".",
  };
  for (;;) {
    ep01d1State.ask.replaceChildren();
    const chosen = await ctx.ask({
      type: "choice", root: ep01d1State.ask, prompt: "Which word is most likely next?", answer: "mat",
      options: ["rug", "mat", "dog", "sat"].map((w, i) => ({ id: w, label: w, x: 1000 + (i % 2) * 270, y: 260 + Math.floor(i / 2) * 130, width: 240, height: 100 })),
    });
    if (chosen === "mat") return;
    ctx.hint(hints[chosen], 4000);
    await ctx.wait(4000);
  }
}

/** ep01-d1. */
export const ep01Decision1 = {
  id: "ep01-d1",
  title: "Before Tiny answers",
  kind: "decision",
  setup: ep01d1Setup,
  beats: [
    { caption: `Tiny learned from these ${ep01Tiny.corpus.length} sentences. Before it answers, you try: which word most often comes after "on the"?`, run: ep01d1Ask },
    {
      caption: `Mat follows "on the" ${ep01d1Counts.mat} times and rug ${ep01d1Counts.rug} times. Tiny's ${scenePct(ep01F.first[0].prob)} for mat is close to ${ep01d1Counts.mat} out of ${ep01d1Counts.mat + ep01d1Counts.rug}.`,
      more: `Counting is the simplest way to guess the next word. Look at every place "on the" appears and see what comes after it: mat ${ep01d1Counts.mat} times, rug ${ep01d1Counts.rug} times.

So out of ${ep01d1Counts.mat + ep01d1Counts.rug} times, mat came next ${ep01d1Counts.mat} times: ${ep01d1Counts.mat} ÷ ${ep01d1Counts.mat + ep01d1Counts.rug} = ${sceneN(ep01d1Counts.mat / (ep01d1Counts.mat + ep01d1Counts.rug), 3)}, about ${scenePct(ep01d1Counts.mat / (ep01d1Counts.mat + ep01d1Counts.rug))}.

Tiny says ${scenePct(ep01F.first[0].prob)}: close, but not the same. Tiny did not simply count. It learned patterns from all ${ep01Tiny.corpus.length} sentences at once, so other sentences nudge its answer a little. That difference is the whole story of the episodes to come.`,
      run: (ctx) => sceneFadeIn(ctx, ep01d1State.marks, 900),
    },
  ],
};

const ep01s3Steps = ep01F.generation.greedy;
const ep01s3State = { row: null, end: 0, box: null, out: null };

/**
 * The prompt as pills, and Tiny as a glowing box below.
 *
 * @returns {void}
 */
function ep01s3Setup(ctx) {
  stageAmbient(ctx, { seed: 104 });
  ep01s3State.row = ctx.el("g");
  let x = 200;
  for (const word of ep01Tiny.prompt.split(" ")) {
    const w = scenePillWidth(word, 34);
    scenePill(ctx, ep01s3State.row, word, x + w / 2, 160, { size: 34 });
    x += w + 16;
  }
  ep01s3State.end = x;
  ep01s3State.box = ctx.el("g");
  ctx.el("rect", { x: 560, y: 360, width: 480, height: 170, rx: 30, class: "ep01-model" }, ep01s3State.box);
  sceneText(ctx, ep01s3State.box, "Tiny", 800, 462, { cls: "scene-title", anchor: "middle" });
  ctx.el("path", { d: "M 520 200 C 400 300 460 440 560 445", class: "ep01-flow" }, ep01s3State.box);
  ep01s3State.out = ctx.el("g");
}

/**
 * One step: the text flows in, a token comes out with its probability and joins the text.
 *
 * @returns {Promise<void>}
 */
async function ep01s3Step(ctx, step) {
  await ctx.animate(ep01s3State.box, [{ opacity: 1 }, { opacity: 0.55 }, { opacity: 1 }], { duration: 900 });
  ep01s3State.out.replaceChildren();
  const name = step.token === "." ? "full stop" : step.token;
  const label = sceneText(ctx, ep01s3State.out, `${name}  ${scenePct(step.prob)}`, 800, 610, { cls: "scene-label", anchor: "middle", tone: "sun" });
  await sceneFadeIn(ctx, label, 500);
  const w = scenePillWidth(step.token, 34);
  const pill = scenePill(ctx, ep01s3State.row, step.token, ep01s3State.end + w / 2, 160, { size: 34, tone: "sun" });
  ep01s3State.end += w + 16;
  await ctx.animate(pill, [{ opacity: 0 }, { opacity: 1 }], { duration: 600 });
}

/** ep01-s3. */
export const ep01Scene3 = {
  id: "ep01-s3",
  title: "A reply, one token at a time",
  kind: "film",
  setup: ep01s3Setup,
  beats: [
    { caption: `A reply is built one token at a time. Tiny's most likely token is ${ep01s3Steps[0].token}, and ${ep01s3Steps[0].token} joins the text.`, run: (ctx) => ep01s3Step(ctx, ep01s3Steps[0]) },
    { caption: `Then Tiny runs again on the longer text. This time the full stop: ${scenePct(ep01s3Steps[1].prob)}.`, run: (ctx) => ep01s3Step(ctx, ep01s3Steps[1]) },
    {
      caption: "Every reply, however long, is this one step repeated: predict the next token, add it to the text, predict again.",
      more: `This loop is how every chatbot writes. The model never plans a whole sentence. It produces one token, adds it to the end of the text, and then runs again on the slightly longer text.

Here: "${ep01Tiny.prompt}" gives ${ep01s3Steps[0].token}. Now the text is "${ep01Tiny.prompt} ${ep01s3Steps[0].token}", and running Tiny again gives the full stop, ${scenePct(ep01s3Steps[1].prob)}.

A long answer means running the model hundreds of times, once per token. That is why replies appear word by word on screen, and why longer answers take longer.`,
      run: async (ctx) => {
        const loop = ctx.el("path", { d: "M 1040 445 C 1200 440 1260 300 1150 200", class: "ep01-flow" });
        await sceneFadeIn(ctx, loop, 900);
      },
    },
  ],
};
