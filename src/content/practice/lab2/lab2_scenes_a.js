/**
 * lab2_scenes_a.js — lab2-s1 "The loop", lab2-d1 "The loss", lab2-d2 "The
 * gradient" and lab2-d3 "The other word". Figures: one real training step on
 * Tiny, from the course's own autograd check.
 */

import { bibleFigures } from "../../bible/figures.js";
import { stageAmbient } from "../../../interfaces/stage/ambient.js";
import { sceneText, sceneFadeIn, sceneN, scenePct, scenePill } from "../../shared/scene_draw.js";
import { practiceDecision } from "../practice_kit.js";

export const lab2S = bibleFigures.ep03.step;
export const lab2Prompt = bibleFigures.tiny.prompt;
const lab2Rival = Object.entries(lab2S.grad_logits).filter(([t]) => t !== lab2S.target).sort((a, b) => b[1] - a[1])[0];
export const lab2RivalWord = lab2Rival[0];
export const lab2RivalGrad = lab2Rival[1];
const lab2s1State = { pills: null };

/** lab2-s1. */
export const lab2Scene1 = {
  id: "lab2-s1",
  title: "The loop",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1201 });
    sceneText(ctx, ctx.root, `"${lab2Prompt} …"  should be followed by "${lab2S.target}"`, 160, 150, { cls: "scene-label", size: 36, tone: "prompt" });
    lab2s1State.pills = ctx.el("g", { opacity: 0 });
    ["1 forward: probabilities", "2 loss: how wrong", "3 gradient: which way", "4 update: a small step"].forEach((t, i) => {
      scenePill(ctx, lab2s1State.pills, t, 480 + (i % 2) * 640, 280 + Math.floor(i / 2) * 120, { tone: "sun" });
    });
  },
  beats: [
    { more: { title: "The four moves of training", text: [
  "1. Forward: run the prompt through the model and get a probability for every word.",
  "2. Loss: turn the probability of the right word into one number that says how wrong the model was.",
  "3. Gradient: for every number in the model, work out which way it should move, and how strongly, to make the loss smaller.",
  `4. Update: move each number a small step that way. Then take the next example and repeat. Tiny ran this loop many times over its ${bibleFigures.tiny.corpus.length} sentences.`,
] },
  caption: `Training is one loop, run thousands of times. You will run one turn of it on Tiny, for the prompt "${lab2Prompt}" and the answer "${lab2S.target}".`, run: (ctx) => sceneFadeIn(ctx, lab2s1State.pills, 900) },
    { caption: `The forward pass is done: Tiny gives "${lab2S.target}" a probability of ${sceneN(lab2S.prob_target, 3)}. Now the other three moves are yours.`, run: (ctx) => ctx.wait(900) },
  ],
};

/** lab2-d1. */
export const lab2Decision1 = practiceDecision({
  id: "lab2-d1", title: "The loss", seed: 1202,
  draw: (ctx) => {
    sceneText(ctx, ctx.root, `p("${lab2S.target}") = ${sceneN(lab2S.prob_target, 3)}`, 160, 170, { cls: "scene-label", size: 40 });
    sceneText(ctx, ctx.root, "loss = −ln p", 160, 270, { cls: "scene-label", size: 40, tone: "sun" });
  },
  more: { title: "How to work out −ln p", text: [
  `The natural log, ln, answers the question "e to what power gives this number?" (e ≈ 2.718). ln 1 = 0, because e⁰ = 1. Any number between 0 and 1 has a negative ln, so the minus sign makes the loss positive.`,
  `Press ln on a calculator with ${sceneN(lab2S.prob_target, 3)}, then flip the sign. Check it the other way round: e^(−${sceneN(lab2S.loss, 3)}) ≈ ${sceneN(Math.exp(-lab2S.loss), 3)}.`,
  "The smaller the right word's probability, the bigger the loss: p = 0.5 gives about 0.69, p = 0.1 gives about 2.3. A confident wrong answer is punished hardest.",
] },
  caption: "The loss is minus the natural log of the right word's probability. What is it?",
  prompt: "What is the loss?",
  options: [
    { id: "right", label: sceneN(lab2S.loss, 3) },
    { id: "one", label: sceneN(1 - lab2S.prob_target, 3), hint: "That is 1 − p. The loss is −ln p, a logarithm." },
    { id: "p", label: sceneN(lab2S.prob_target, 3), hint: "That is the probability itself. Take −ln of it." },
    { id: "ten", label: sceneN(-Math.log10(lab2S.prob_target), 3), hint: "That uses log base 10. Use the natural log, ln, base e." },
  ],
  after: `−ln ${sceneN(lab2S.prob_target, 3)} = ${sceneN(lab2S.loss, 3)}. A perfect answer, p = 1, would give a loss of 0.`,
});

/** lab2-d2. */
export const lab2Decision2 = practiceDecision({
  id: "lab2-d2", title: "The gradient", seed: 1203,
  draw: (ctx) => {
    sceneText(ctx, ctx.root, `p("${lab2S.target}") = ${sceneN(lab2S.prob_target, 3)}`, 160, 170, { cls: "scene-label", size: 40 });
    sceneText(ctx, ctx.root, "gradient of the loss for the right word's logit = p − 1", 160, 270, { cls: "scene-label", size: 34, tone: "sun" });
  },
  more: { title: "The gradient for the right word", text: [
  `The gradient is a slope: if the logit rises by a tiny amount, how much does the loss change? A negative slope means "going up makes the loss smaller".`,
  `For softmax followed by −ln p, the slope works out very simply. For the right word it is p − 1; for every other word it is just that word's p. So here it is ${sceneN(lab2S.prob_target, 3)} − 1.`,
  "Notice what this means: when p is close to 1, the gradient is close to 0. A model that is already confident and right has little left to learn from that example.",
] },
  caption: `How does the loss change if "${lab2S.target}"'s logit goes up? That slope is the gradient. What is it?`,
  prompt: "What is the gradient?",
  options: [
    { id: "right", label: sceneN(lab2S.grad_logits[lab2S.target], 3) },
    { id: "p", label: sceneN(lab2S.prob_target, 3), hint: "For the right word the gradient is p − 1, not p." },
    { id: "sign", label: sceneN(1 - lab2S.prob_target, 3), hint: "Check the sign: p − 1 is negative whenever p is below 1." },
    { id: "big", label: sceneN(-lab2S.prob_target, 3), hint: `p − 1 = ${sceneN(lab2S.prob_target, 3)} − 1.` },
  ],
  after: `${sceneN(lab2S.prob_target, 3)} − 1 = ${sceneN(lab2S.grad_logits[lab2S.target], 3)}. Negative: raising the logit lowers the loss.`,
});

/** lab2-d3. */
export const lab2Decision3 = practiceDecision({
  id: "lab2-d3", title: "The other word", seed: 1205,
  draw: (ctx) => {
    sceneText(ctx, ctx.root, `gradient for "${lab2RivalWord}" = its probability = ${sceneN(lab2RivalGrad, 3)}`, 160, 170, { cls: "scene-label", size: 36 });
    sceneText(ctx, ctx.root, "training steps against the gradient", 160, 270, { cls: "scene-label", size: 36, tone: "sun" });
  },
  layout: "grid",
  top: 380,
  more: `"${lab2RivalWord}"'s gradient is its probability, ${sceneN(lab2RivalGrad, 3)}: a positive slope, so raising its logit would raise the loss. Training steps against the gradient, so its logit goes down.

The gradients for all ten words add up to 0: ${sceneN(lab2S.grad_logits[lab2S.target], 3)} for "${lab2S.target}", +${sceneN(lab2RivalGrad, 3)} for "${lab2RivalWord}", and almost nothing for the rest. What one word gains, the others give up.`,
  caption: `Every wrong word's gradient is its own probability. What happens to "${lab2RivalWord}"'s logit after the step?`,
  prompt: `What happens to ${lab2RivalWord}'s logit?`,
  options: [
    { id: "right", label: "It goes down" },
    { id: "up", label: "It goes up", hint: `Its gradient is +${sceneN(lab2RivalGrad, 3)}; stepping against it lowers the logit.` },
    { id: "same", label: "It stays the same", hint: `Only words with gradient 0 stay put; "${lab2RivalWord}" has ${sceneN(lab2RivalGrad, 3)}.` },
    { id: "zero", label: "It becomes zero", hint: "A step moves it by rate × gradient, not all the way to zero." },
  ],
  after: `"${lab2S.target}" goes up, "${lab2RivalWord}" goes down. Words Tiny gave almost no chance barely move: their gradients are nearly 0.`,
});
