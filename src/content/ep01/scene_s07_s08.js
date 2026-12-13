/**
 * scene_s07_s08.js — ep01-s7 "Parameters" (Tiny's 184 learned numbers, and
 * what 7B and 70B count) and ep01-s8 "Training and inference" (Tiny's real
 * training curve; then the numbers frozen while the model is used).
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formatThousands } from "../../domain/format.js";
import { sceneText, sceneFadeIn, sceneN } from "../shared/scene_draw.js";
import { ep01Tiny } from "./ep01_world.js";

const ep01s7Count = ep01Tiny.params.total;
const ep01s7Sizes = [7, 70];
const ep01s7State = { dots: null, seven: null, seventy: null };

/**
 * A grid of dots, one per parameter; hidden size labels.
 *
 * @returns {void}
 */
function ep01s7Setup(ctx) {
  stageAmbient(ctx, { seed: 109 });
  ep01s7State.dots = ctx.el("g", { opacity: 0 });
  const columns = 23;
  for (let i = 0; i < ep01s7Count; i += 1) {
    ctx.el("circle", { cx: 160 + (i % columns) * 26, cy: 170 + Math.floor(i / columns) * 26, r: 8, class: "ep01-dot" }, ep01s7State.dots);
  }
  sceneText(ctx, ep01s7State.dots, `Tiny: ${ep01s7Count} parameters`, 160, 440, { cls: "scene-label", tone: "rose" });
  [ep01s7State.seven, ep01s7State.seventy] = ep01s7Sizes.map((b, i) => {
    const g = ctx.el("g", { opacity: 0 });
    sceneText(ctx, g, `${b}B = ${formatThousands(b * 1e9)}`, 820, 220 + i * 200, { cls: "scene-big", size: 54, tone: "sun" });
    sceneText(ctx, g, `about ${formatThousands(Math.round(b * 1e9 / ep01s7Count / 1e6))} million Tinies`, 820, 270 + i * 200, { cls: "scene-label" });
    return g;
  });
}

/** ep01-s7. */
export const ep01Scene7 = {
  id: "ep01-s7",
  title: "Parameters",
  kind: "film",
  setup: ep01s7Setup,
  beats: [
    {
      caption: `Tiny's probabilities come from ${ep01s7Count} numbers it learned: its parameters. Change them and every probability changes.`,
      more: `A parameter is one number inside the model that was set by training. Tiny has ${ep01s7Count} of them (${ep01Tiny.params.trained} learned in training, and ${ep01Tiny.params.embeddings} set by hand so you can read them easily).

Every probability Tiny gives is calculated from these numbers and the words you typed. Nothing else is stored: no list of sentences, no dictionary. If you changed one parameter, some of the probabilities would change too.

Each dot on screen is one parameter. Later episodes show exactly which calculation each of them takes part in.`,
      run: (ctx) => sceneFadeIn(ctx, ep01s7State.dots, 1200),
    },
    {
      caption: `A "7B" model has 7 billion parameters: as many as ${formatThousands(Math.round(7e9 / ep01s7Count / 1e6))} million Tinies. The B in a model's name counts parameters.`,
      more: `B stands for billion: 1,000,000,000. A 7B model has 7,000,000,000 parameters.

How many Tinies is that? 7,000,000,000 ÷ ${ep01s7Count} ≈ ${formatThousands(Math.round(7e9 / ep01s7Count))}, about ${formatThousands(Math.round(7e9 / ep01s7Count / 1e6))} million.

When you see a model called something-7B or something-70B, the number tells you its size in parameters. Size matters twice: a bigger model can learn more patterns, but it also needs more memory to store and more arithmetic to run. Episode 9 turns that into gigabytes.`,
      run: (ctx) => sceneFadeIn(ctx, ep01s7State.seven, 900),
    },
    { caption: "A 70B model has ten times as many again. More parameters can hold more patterns, and need more memory and more arithmetic.", run: (ctx) => sceneFadeIn(ctx, ep01s7State.seventy, 900) },
  ],
};

const ep01s8Curve = ep01Tiny.training_curve;
const ep01s8Chart = { x: 160, y: 560, w: 620, h: 380, maxStep: ep01s8Curve[ep01s8Curve.length - 1].step, maxLoss: 3 };
const ep01s8State = { path: null, infer: null };

/**
 * Axes, the hidden training curve, and the hidden inference picture.
 *
 * @returns {void}
 */
function ep01s8Setup(ctx) {
  stageAmbient(ctx, { seed: 110 });
  const c = ep01s8Chart;
  ctx.el("line", { x1: c.x, y1: c.y, x2: c.x + c.w, y2: c.y, class: "ep01-axis" });
  ctx.el("line", { x1: c.x, y1: c.y, x2: c.x, y2: c.y - c.h, class: "ep01-axis" });
  sceneText(ctx, ctx.root, "training steps", c.x + c.w, c.y + 40, { cls: "scene-small", anchor: "end" });
  sceneText(ctx, ctx.root, "error", c.x - 16, c.y - c.h + 10, { cls: "scene-small", anchor: "end" });
  sceneText(ctx, ctx.root, String(c.maxStep), c.x + c.w, c.y + 70, { cls: "scene-small", anchor: "end" });
  const pts = ep01s8Curve.map((p) => `${c.x + (p.step / c.maxStep) * c.w},${c.y - (p.loss / c.maxLoss) * c.h}`).join(" ");
  ep01s8State.path = ctx.el("polyline", { points: pts, class: "ep01-curve", pathLength: 1, style: "stroke-dasharray: 1 1; stroke-dashoffset: 1" });
  const first = ep01s8Curve[0];
  const last = ep01s8Curve[ep01s8Curve.length - 1];
  sceneText(ctx, ctx.root, sceneN(first.loss, 2), c.x + 14, c.y - (first.loss / c.maxLoss) * c.h, { cls: "scene-small", tone: "rose" });
  sceneText(ctx, ctx.root, sceneN(last.loss, 2), c.x + c.w - 6, c.y - (last.loss / c.maxLoss) * c.h - 16, { cls: "scene-small", anchor: "end", tone: "rose" });
  ep01s8State.infer = ctx.el("g", { opacity: 0 });
  ctx.el("rect", { x: 980, y: 260, width: 300, height: 140, rx: 26, class: "ep01-model" }, ep01s8State.infer);
  sceneText(ctx, ep01s8State.infer, "Tiny", 1130, 345, { cls: "scene-title", anchor: "middle" });
  sceneText(ctx, ep01s8State.infer, "numbers fixed", 1130, 440, { cls: "scene-small", anchor: "middle", tone: "rose" });
  sceneText(ctx, ep01s8State.infer, "prompt in", 1130, 220, { cls: "scene-label", anchor: "middle" });
  sceneText(ctx, ep01s8State.infer, "probabilities out", 1130, 500, { cls: "scene-label", anchor: "middle", tone: "sun" });
}

/** ep01-s8. */
export const ep01Scene8 = {
  id: "ep01-s8",
  title: "Training and inference",
  kind: "film",
  setup: ep01s8Setup,
  beats: [
    {
      caption: `Training is how Tiny got its numbers. They started random; each step nudged all ${ep01s7Count} of them to make the right next word more likely.`,
      more: `Training means: start with random numbers, then improve them a little at a time.

One training step works like this. Take a sentence, such as "${ep01Tiny.corpus[0]}". Show Tiny the first words and ask for the next one. Measure how wrong its probabilities were. Then nudge every one of the ${ep01s7Count} numbers slightly in the direction that would have made the right word more likely.

Repeat this many times over all ${ep01Tiny.corpus.length} sentences and the numbers settle into values that predict well. Episode 3 shows one such step with real numbers.`,
      run: async (ctx) => {
        await ctx.animate(ep01s8State.path, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 2600, easing: "ease-out" });
        ep01s8State.path.style.strokeDashoffset = "0";
      },
    },
    {
      caption: `Over ${ep01s8Chart.maxStep} steps its error fell from ${sceneN(ep01s8Curve[0].loss, 2)} to ${sceneN(ep01s8Curve[ep01s8Curve.length - 1].loss, 2)}. Training a real model takes weeks on many machines.`,
      more: `The error is one number measuring how surprised Tiny was by the right next words, averaged over its training sentences. Lower means better predictions. Episode 3 shows exactly how it is calculated.

At the start the numbers were random and the error was ${sceneN(ep01s8Curve[0].loss, 2)}. After ${ep01s8Chart.maxStep} steps it was ${sceneN(ep01s8Curve[ep01s8Curve.length - 1].loss, 2)}. The curve drops fast at first, when there is a lot to fix, then flattens as the improvements get smaller.

It never reaches 0, because some contexts genuinely have more than one right answer: after "on the" both mat and rug appear in the sentences.`,
      run: (ctx) => ctx.wait(800),
    },
    {
      caption: "Inference is using the model: the numbers stay fixed, your prompt goes in, probabilities come out. It happens every time you ask.",
      more: `A model's life has two stages.

Training happens once, before release. It is slow and expensive, and it changes the parameters.

Inference is every use after that: your prompt goes in, the model calculates, and probabilities come out. The parameters are only read, never changed. Asking a chatbot a question is inference.

So when you chat with a model, it does not learn from you as you go. Its numbers stay exactly as training left them.`,
      run: (ctx) => sceneFadeIn(ctx, ep01s8State.infer, 900),
    },
  ],
};
