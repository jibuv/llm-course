/**
 * lab2_scenes_b.js — lab2-d4 "The update", lab2-d5 "A real weight",
 * lab2-s2 "Four hundred steps" and lab2-d6 "Read the curve".
 */

import { bibleFigures } from "../../bible/figures.js";
import { stageAmbient } from "../../../interfaces/stage/ambient.js";
import { sceneText, sceneFadeIn, sceneN, scenePct } from "../../shared/scene_draw.js";
import { practiceDecision, practiceRound } from "../practice_kit.js";
import { lab2S, lab2RivalWord } from "./lab2_scenes_a.js";

const lab2L = lab2S.logit_step;
const lab2G = lab2S.grad_logits[lab2S.target];

/** lab2-d4. */
export const lab2Decision4 = practiceDecision({
  id: "lab2-d4", title: "The update", seed: 1206,
  draw: (ctx) => {
    sceneText(ctx, ctx.root, `logit of "${lab2S.target}" = ${sceneN(lab2L.mat_before, 2)} · gradient = ${sceneN(lab2G, 3)} · rate = ${sceneN(lab2L.rate, 1)}`, 160, 170, { cls: "scene-label", size: 34 });
    sceneText(ctx, ctx.root, "new = old − rate × gradient", 160, 270, { cls: "scene-label", size: 40, tone: "sun" });
  },
  more: { title: "How to take the step", text: [
  `The rule is new = old − rate × gradient. Moving against the gradient means subtracting it.`,
  `For "${lab2S.target}": ${sceneN(lab2L.mat_before, 2)} − ${sceneN(lab2L.rate, 1)} × (${sceneN(lab2G, 3)}). The gradient is negative, and subtracting a negative number adds it: ${sceneN(lab2L.mat_before, 2)} + ${sceneN(-lab2G, 3)}.`,
  `The rate sets the step size. A rate that is too big overshoots; one that is too small makes training crawl. Real models use far smaller rates than ${sceneN(lab2L.rate, 1)}; Tiny's big step makes the change easy to see.`,
] },
  caption: `Take one step, rate ${sceneN(lab2L.rate, 1)}, against the gradient. What is "${lab2S.target}"'s new logit?`,
  prompt: "New logit?",
  options: [
    { id: "right", label: sceneN(lab2L.mat_after, 2) },
    { id: "sign", label: sceneN(practiceRound(lab2L.mat_before + lab2L.rate * lab2G, 2), 2), hint: `The gradient is ${sceneN(lab2G, 3)}: minus a minus is plus.` },
    { id: "same", label: sceneN(lab2L.mat_before, 2), hint: "That is the old logit. Apply the step." },
    { id: "rate", label: sceneN(lab2L.mat_before + lab2L.rate, 2), hint: "Move by rate × gradient, not by the rate alone." },
  ],
  after: `"${lab2S.target}" ${sceneN(lab2L.mat_before, 2)} → ${sceneN(lab2L.mat_after, 2)}, "${lab2RivalWord}" ${sceneN(lab2L.rug_before, 2)} → ${sceneN(lab2L.rug_after, 2)}. Now p = ${sceneN(lab2L.prob_after, 3)} and the loss falls to ${sceneN(lab2L.loss_after, 3)}.`,
});

const lab2Gi = lab2S.grad_g.indexOf(Math.min(...lab2S.grad_g));
const lab2Gb = lab2S.g_before[lab2Gi];
const lab2Gg = lab2S.grad_g[lab2Gi];

/** lab2-d5. */
export const lab2Decision5 = practiceDecision({
  id: "lab2-d5", title: "A real weight", seed: 1208,
  draw: (ctx) => {
    sceneText(ctx, ctx.root, "A real model cannot edit its logits: they come from weights.", 160, 150, { cls: "scene-label", tone: "muted" });
    sceneText(ctx, ctx.root, `final gain g${lab2Gi + 1} = ${sceneN(lab2Gb, 2)} · its gradient = ${sceneN(lab2Gg, 3)} · rate = ${sceneN(lab2S.rate, 1)}`, 160, 240, { cls: "scene-label", size: 34 });
  },
  more: { title: "From logits back to a weight", text: [
  "A model cannot set its logits directly: they are computed from its weights. So training needs the gradient for each weight, not for each logit.",
  `The chain rule links them: (how the loss changes with each logit) × (how that logit changes when the weight changes), added up over all the logits. For the final gain g${lab2Gi + 1}, that comes to ${sceneN(lab2Gg, 3)}.`,
  `Then the same update rule as before: ${sceneN(lab2Gb, 2)} − ${sceneN(lab2S.rate, 1)} × (${sceneN(lab2Gg, 3)}). Minus a negative is plus again.`,
] },
  caption: "The chain rule carries the gradient back to every weight. Same rule, one of Tiny's real weights: what is its new value?",
  prompt: "New weight?",
  options: [
    { id: "right", label: sceneN(lab2S.g_after[lab2Gi], 3) },
    { id: "sign", label: sceneN(lab2Gb + lab2S.rate * lab2Gg, 3), hint: `old − rate × gradient, and the gradient is ${sceneN(lab2Gg, 3)}.` },
    { id: "same", label: sceneN(lab2Gb, 3), hint: "That is the old value. Apply the step." },
    { id: "times", label: sceneN(lab2Gb * -lab2Gg, 3), hint: "Subtract rate × gradient; do not multiply the weight by it." },
  ],
  after: `${sceneN(lab2Gb, 2)} − ${sceneN(lab2S.rate, 1)} × (${sceneN(lab2Gg, 3)}) = ${sceneN(lab2S.g_after[lab2Gi], 3)}. On its own this moves p from ${scenePct(lab2S.prob_target)} to ${scenePct(lab2S.prob_target_after)}. All ${bibleFigures.tiny.params.trained} trained weights move each step.`,
});

const lab2Curve = bibleFigures.tiny.training_curve;
const lab2Px = (step) => 200 + ((step - 1) / (lab2Curve[lab2Curve.length - 1].step - 1)) * 1200;
const lab2Py = (loss) => 600 - (loss / 3) * 460;
const lab2s2State = { line: null };

/** lab2-s2. */
export const lab2Scene2 = {
  id: "lab2-s2",
  title: "Four hundred steps",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1209 });
    ctx.el("line", { class: "lab-axis", x1: 200, y1: 600, x2: 1400, y2: 600 });
    ctx.el("line", { class: "lab-axis", x1: 200, y1: 600, x2: 200, y2: 120 });
    [0, 1, 2, 3].forEach((v) => sceneText(ctx, ctx.root, String(v), 170, lab2Py(v) + 8, { cls: "scene-small", anchor: "end", tone: "muted" }));
    [1, 100, 200, 300, 400].forEach((s) => sceneText(ctx, ctx.root, String(s), lab2Px(s), 640, { cls: "scene-small", anchor: "middle", tone: "muted" }));
    sceneText(ctx, ctx.root, "loss", 120, 110, { cls: "scene-small", tone: "muted" });
    sceneText(ctx, ctx.root, "step", 1420, 608, { cls: "scene-small", tone: "muted" });
    lab2s2State.line = ctx.el("polyline", { class: "lab-curve", points: lab2Curve.map((p) => `${lab2Px(p.step)},${lab2Py(p.loss)}`).join(" "), opacity: 0 });
  },
  beats: [
    { more: `The curve shows the average loss over all of Tiny's predictions after each training step. Each step nudges every weight a little, as you just did for one.

A loss of ${sceneN(lab2Curve[lab2Curve.length - 1].loss, 2)} means the right word typically gets about e^(−${sceneN(lab2Curve[lab2Curve.length - 1].loss, 2)}) ≈ ${sceneN(Math.exp(-lab2Curve[lab2Curve.length - 1].loss), 2)} of the probability. At the start, ${sceneN(lab2Curve[0].loss, 2)} meant only about ${sceneN(Math.exp(-lab2Curve[0].loss), 2)}, close to guessing among ${bibleFigures.tiny.vocab.length} words.`,
  caption: `Repeat the loop over all of Tiny's sentences, 400 times. The average loss falls from ${sceneN(lab2Curve[0].loss, 2)} to ${sceneN(lab2Curve[lab2Curve.length - 1].loss, 2)}.`, run: (ctx) => sceneFadeIn(ctx, lab2s2State.line, 1400) },
    { caption: "Fast at first, then slower: the easy patterns are learned early, the fine ones take many more steps.", run: (ctx) => ctx.wait(900) },
  ],
};

const lab2Below = lab2Curve.find((p) => p.loss < 1);
const lab2Before = lab2Curve[lab2Curve.indexOf(lab2Below) - 1];

/** lab2-d6. */
export const lab2Decision6 = practiceDecision({
  id: "lab2-d6", title: "Read the curve", seed: 1210,
  draw: (ctx) => {
    ctx.el("line", { class: "lab-axis", x1: 200, y1: 340, x2: 1400, y2: 340 });
    const py = (loss) => 340 - (loss / 3) * 220;
    ctx.el("polyline", { class: "lab-curve", points: lab2Curve.map((p) => `${lab2Px(p.step)},${py(p.loss)}`).join(" ") });
    ctx.el("line", { class: "lab-mark", x1: 200, y1: py(1), x2: 1400, y2: py(1) });
    sceneText(ctx, ctx.root, "loss 1", 190, py(1) + 8, { cls: "scene-small", anchor: "end", tone: "wrong" });
    lab2Curve.filter((p) => [lab2Before.step, lab2Below.step, 100, 400].includes(p.step)).forEach((p) => {
      ctx.el("circle", { cx: lab2Px(p.step), cy: py(p.loss), r: 7, style: "fill: var(--tone-paper)" });
      const below = p.loss < 1 && p.step !== lab2Curve[lab2Curve.length - 1].step;
      sceneText(ctx, ctx.root, `${p.step}: ${sceneN(p.loss, 2)}`, lab2Px(p.step) + (below ? 0 : 12), py(p.loss) + (below ? 34 : -14), { cls: "scene-small", anchor: below ? "middle" : "start" });
    });
  },
  more: `The red dashed line is loss 1. Read each marked point from left to right and find the first one that sits below that line.

Each label gives the step and the loss there, so you can also check by number: the first label with a loss smaller than 1 is the answer.`,
  caption: "At which of the marked steps is the loss first below 1?",
  prompt: "First step below a loss of 1?",
  options: [
    { id: "right", label: `step ${lab2Below.step}` },
    { id: "before", label: `step ${lab2Before.step}`, hint: `At step ${lab2Before.step} the loss is still ${sceneN(lab2Before.loss, 2)}.` },
    { id: "hundred", label: "step 100", hint: "It is below 1 at step 100, but earlier too." },
    { id: "end", label: `step ${lab2Curve[lab2Curve.length - 1].step}`, hint: "Long before the end." },
  ],
  after: `Step ${lab2Below.step}: ${sceneN(lab2Below.loss, 2)}. After that, each further drop costs more steps.`,
});
