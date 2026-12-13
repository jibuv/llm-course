/**
 * scene_s08_s11.js — ep03-s8 "Which way is downhill?" (p − y and one step on
 * the logits), ep03-s9 "The chain rule" (back to a real parameter), ep03-s10
 * "One step, then hundreds", ep03-d3 "The training step" (order the steps) and
 * ep03-s11 "Back to the journey".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { fRow, fVar, fOp, fNum, fSub, fFrac, fText, fParen } from "../../domain/formula/formula_nodes.js";
import { sceneText, sceneFadeIn, sceneN, sceneWord } from "../shared/scene_draw.js";
import { ep03F, ep03Tiny } from "./ep03_world.js";

const S = ep03F.step;
const LS = S.logit_step;
const ep03s8State = { grads: null, moves: null, f1: null, f2: null };

/** ep03-s8. */
export const ep03Scene8 = {
  id: "ep03-s8",
  title: "Which way is downhill?",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 310 });
    const rows = [["mat", LS.mat_before, S.grad_logits.mat, LS.mat_after], ["rug", LS.rug_before, S.grad_logits.rug, LS.rug_after]];
    ep03s8State.grads = ctx.el("g", { opacity: 0 });
    ep03s8State.moves = ctx.el("g", { opacity: 0 });
    rows.forEach(([t, z, g, z2], i) => {
      const y = 210 + i * 110;
      sceneText(ctx, ctx.root, t, 200, y, { cls: "scene-label", size: 34 });
      sceneText(ctx, ctx.root, `logit ${sceneN(z, 2)}`, 320, y, { cls: "scene-label", size: 34 });
      sceneText(ctx, ep03s8State.grads, `p − y = ${sceneN(g, 3)}`, 620, y, { cls: "scene-label", size: 34, tone: "grad" });
      sceneText(ctx, ep03s8State.moves, `${g < 0 ? "↑" : "↓"}  ${sceneN(z2, 2)}`, 1000, y, { cls: "scene-label", size: 34, tone: "right" });
    });
    sceneText(ctx, ep03s8State.moves, `p(mat): ${sceneN(S.prob_target, 3)} → ${sceneN(LS.prob_after, 3)}`, 1000, 430, { cls: "scene-label", tone: "right" });
    ep03s8State.f1 = formulaDraw(ctx, fRow([fFrac(fRow([fText("∂"), fVar("L")]), fRow([fText("∂"), fSub(fVar("z"), fVar("i"))])), fOp("="), fSub(fVar("p"), fVar("i")), fOp("−"), fSub(fVar("y"), fVar("i"))], { id: "f" }), { x: 200, y: 520, size: 40 });
    ep03s8State.f2 = formulaDraw(ctx, fRow([fSub(fVar("z"), fVar("i")), fOp("←"), fSub(fVar("z"), fVar("i")), fOp("−"), fVar("η", { tone: "weight" }), fParen(fRow([fSub(fVar("p"), fVar("i")), fOp("−"), fSub(fVar("y"), fVar("i"))]))], { id: "f" }), { x: 700, y: 540, size: 40 });
    formulaHide(ep03s8State.f1, ["f"]);
    formulaHide(ep03s8State.f2, ["f"]);
  },
  beats: [
    {
      caption: "Which way should each logit move to cut the loss? The gradient says. On a logit it is simply p − y: the probability, minus 1 for the right token.",
      more: `A gradient says how the loss changes when one number is nudged. If increasing a number would increase the loss, its gradient is positive; if increasing it would decrease the loss, its gradient is negative.

For logits feeding softmax and cross-entropy, the gradient has a neat form: p − y.
p is the probability the word received.
y is 1 for the right word and 0 for every other word.

The symbol ∂L/∂zᵢ reads "how much L changes when logit zᵢ changes". It is just the name of the gradient.`,
      run: async (ctx) => { await formulaBuild(ctx, ep03s8State.f1, ["f"], { each: 700 }); await sceneFadeIn(ctx, ep03s8State.grads, 800); },
    },
    {
      caption: `Mat: ${sceneN(S.prob_target, 3)} − 1 = ${sceneN(S.grad_logits.mat, 3)}. Rug: ${sceneN(S.grad_logits.rug, 3)}. A negative gradient means go up; a positive one means go down.`,
      more: `Mat is the right word, so y = 1: gradient = ${sceneN(S.prob_target, 3)} − 1 = ${sceneN(S.grad_logits.mat, 3)}. Negative, so raising mat's logit lowers the loss.

Rug is a wrong word, so y = 0: gradient = ${sceneN(S.grad_logits.rug, 3)} − 0 = ${sceneN(S.grad_logits.rug, 3)}. Positive, so raising rug's logit would raise the loss; it should go down.

The sizes matter too: the further Tiny was from the right answer, the bigger the gradients, and the bigger the correction.`,
      run: (ctx) => ctx.wait(900),
    },
    {
      caption: `Gradient descent steps against the gradient. With a learning rate η of ${sceneN(LS.rate, 0)}, mat goes to ${sceneN(LS.mat_after, 2)}, rug to ${sceneN(LS.rug_after, 2)}, and p(mat) rises to ${sceneN(LS.prob_after, 3)}.`,
      more: `The update rule: new value = old value − η × gradient. The Greek letter η (eta) is the learning rate: how big a step to take.

Mat: ${sceneN(LS.mat_before, 2)} − ${sceneN(LS.rate, 0)} × (${sceneN(S.grad_logits.mat, 3)}) = ${sceneN(LS.mat_after, 2)} (minus a negative goes up).
Rug: ${sceneN(LS.rug_before, 2)} − ${sceneN(LS.rate, 0)} × ${sceneN(S.grad_logits.rug, 3)} = ${sceneN(LS.rug_after, 2)}.

With the new logits, softmax gives mat ${sceneN(LS.prob_after, 3)} and the loss falls to ${sceneN(LS.loss_after, 3)}. "Descent" because each step goes downhill on the loss. Too big a learning rate overshoots; too small makes training crawl.`,
      run: async (ctx) => { await formulaBuild(ctx, ep03s8State.f2, ["f"], { each: 700 }); await sceneFadeIn(ctx, ep03s8State.moves, 900); },
    },
  ],
};

const ep03s9State = { chain: null, back: null, f: null };

/** ep03-s9. */
export const ep03Scene9 = {
  id: "ep03-s9",
  title: "The chain rule",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 311 });
    ep03s9State.chain = ctx.el("g", { opacity: 0 });
    const boxes = [["gain g₁", 200], ["f₁ = n₁ × g₁", 560], ["logits", 920], ["loss", 1240]];
    boxes.forEach(([t, x], i) => {
      ctx.el("rect", { x, y: 170, width: 260, height: 90, rx: 20, class: "ep03-cell" }, ep03s9State.chain);
      sceneText(ctx, ep03s9State.chain, t, x + 130, 226, { cls: "scene-label", anchor: "middle", tone: i === 3 ? "loss" : "prompt" });
      if (i < 3) sceneText(ctx, ep03s9State.chain, "→", x + 290, 226, { cls: "scene-label", anchor: "middle" });
    });
    ep03s9State.back = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep03s9State.back, `∂L/∂f₁ = ${sceneN(S.grad_f[0], 3)}`, 690, 330, { cls: "scene-label", anchor: "middle", tone: "grad" });
    sceneText(ctx, ep03s9State.back, `∂f₁/∂g₁ = n₁ = ${sceneN(S.normed_x3[0], 3)}`, 330, 330, { cls: "scene-label", anchor: "middle", tone: "grad" });
    ep03s9State.f = formulaDraw(ctx, fRow([fFrac(fRow([fText("∂"), fVar("L")]), fRow([fText("∂"), fSub(fVar("g"), fNum(1))])), fOp("="),
      fFrac(fRow([fText("∂"), fVar("L")]), fRow([fText("∂"), fSub(fVar("f"), fNum(1))])), fOp("×"), fFrac(fRow([fText("∂"), fSub(fVar("f"), fNum(1))]), fRow([fText("∂"), fSub(fVar("g"), fNum(1))])),
      fOp("="), fNum(sceneN(S.grad_f[0], 3)), fOp("×"), fParen(fNum(sceneN(S.normed_x3[0], 3))), fOp("="), fNum(sceneN(S.grad_g[0], 3), { tone: "grad" })], { id: "f" }), { x: 200, y: 500, size: 40 });
    formulaHide(ep03s9State.f, ["f"]);
  },
  beats: [
    {
      caption: "But logits cannot be moved by hand: parameters make them. Follow one of Tiny's last parameters, the gain g₁, along the chain to the loss.",
      run: (ctx) => sceneFadeIn(ctx, ep03s9State.chain, 1000),
    },
    {
      caption: `The chain rule passes the gradient back one link at a time, multiplying as it goes: ${sceneN(S.grad_f[0], 3)} × ${sceneN(S.normed_x3[0], 3)} = ${sceneN(S.grad_g[0], 3)}.`,
      more: `The logits are not stored numbers: they are calculated from parameters. To improve a parameter we need its gradient, and the chain rule gets it.

The chain rule: if a change in g₁ changes f₁, and a change in f₁ changes the loss, then multiply the two rates of change. Like gears: if gear A turns B twice as fast, and B turns C three times as fast, then A turns C 2 × 3 = 6 times as fast.

Here: ∂L/∂g₁ = ∂L/∂f₁ × ∂f₁/∂g₁ = ${sceneN(S.grad_f[0], 3)} × (${sceneN(S.normed_x3[0], 3)}) = ${sceneN(S.grad_g[0], 3)}.`,
      run: async (ctx) => { await sceneFadeIn(ctx, ep03s9State.back, 800); await formulaBuild(ctx, ep03s9State.f, ["f"], { each: 900 }); },
    },
    {
      caption: `Backpropagation is the chain rule done for all ${ep03Tiny.params.trained} of Tiny's trained numbers at once, from the loss back to the first layer.`,
      more: `Backpropagation works backwards through the network. Start at the loss, find the gradient for the last calculation, then use the chain rule to pass it one step back, then another, until every parameter has its gradient.

Going backwards is efficient: each step reuses the gradient just computed, so all ${ep03Tiny.params.trained} gradients cost about as much as running Tiny forwards once more.

Then every parameter takes one gradient-descent step at the same time. That whole cycle, forward, loss, backward, update, is one training step.`,
      run: (ctx) => ctx.wait(800),
    },
  ],
};

const ep03s10State = { text: null };

/** ep03-s10. */
export const ep03Scene10 = {
  id: "ep03-s10",
  title: "One step, then hundreds",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 312 });
    ep03s10State.text = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep03s10State.text, `g₁: ${sceneN(S.g_before[0], 2)} → ${sceneN(S.g_after[0], 3)}`, 800, 230, { cls: "scene-big", anchor: "middle", size: 60, tone: "weight" });
    sceneText(ctx, ep03s10State.text, `mat's logit ${S.logit_moves.mat >= 0 ? "+" : ""}${sceneN(S.logit_moves.mat, 4)}  ·  rug's logit ${sceneN(S.logit_moves.rug, 4)}`, 800, 330, { cls: "scene-label", anchor: "middle", size: 34 });
  },
  beats: [
    {
      caption: `One real step: g₁ moves from ${sceneN(S.g_before[0], 2)} to ${sceneN(S.g_after[0], 3)}. Mat's logit moves by ${sceneN(S.logit_moves.mat, 4)}, rug's by ${sceneN(S.logit_moves.rug, 4)}: too small to see.`,
      more: `This is a real training step on one parameter, with the learning rate the course uses for Tiny's training.

g₁ changes from ${sceneN(S.g_before[0], 2)} to ${sceneN(S.g_after[0], 3)}. That small change shifts mat's logit by ${sceneN(S.logit_moves.mat, 4)} and rug's by ${sceneN(S.logit_moves.rug, 4)}.

Each step is tiny on purpose. Big jumps could fix this sentence but spoil others. Many small steps, each nudging all parameters a little, let the model find values that work for every sentence at once.`,
      run: (ctx) => sceneFadeIn(ctx, ep03s10State.text, 1000),
    },
    {
      caption: `So training repeats the step for every token of every sentence, again and again. Tiny took ${ep03Tiny.training_curve[ep03Tiny.training_curve.length - 1].step} steps; large models take hundreds of thousands.`,
      run: (ctx) => ctx.wait(900),
    },
  ],
};

const ep03d3Steps = [["run", "Run Tiny"], ["loss", "Measure the loss"], ["grad", "Find the gradients"], ["nudge", "Nudge the weights"]];
const ep03d3Places = ["first", "second", "third", "fourth"];
const ep03d3State = { ask: null };

/** ep03-d3. */
export const ep03Decision3 = {
  id: "ep03-d3",
  title: "The training step",
  kind: "decision",
  setup: (ctx) => { stageAmbient(ctx, { seed: 313 }); ep03d3State.ask = ctx.el("g"); },
  beats: [
    {
      caption: "Put one training step in order: drag each part to its place.",
      run: async (ctx) => {
        ep03d3State.ask.replaceChildren();
        const order = [2, 0, 3, 1];
        const pairs = Object.fromEntries(ep03d3Steps.map(([id], i) => [id, ep03d3Places[i]]));
        const hints = { run: "Nothing can be measured before Tiny has made its prediction.", loss: "The loss comes from the prediction, and the gradients come from the loss.", grad: "The chain rule needs a loss to start from, and comes before any change.", nudge: "Every weight moves against its gradient, last, once the gradients are known." };
        await ctx.ask({
          type: "drag", root: ep03d3State.ask, answer: pairs, pairs, hintFor: (id) => hints[id],
          items: order.map((k, i) => ({ id: ep03d3Steps[k][0], label: ep03d3Steps[k][1], x: 330, y: 166 + i * 120, width: 400, height: 64 })),
          targets: ep03d3Places.map((p, i) => ({ id: p, label: p, colour: "var(--colour-teal)", x: 760, y: 128 + i * 120, width: 700, height: 76 })),
        });
      },
    },
    { more: `One training step, in order:
1. Run Tiny: compute its probabilities for the next word (the forward pass).
2. Measure the loss: −ln of the probability given to the right word.
3. Find the gradients: backpropagation, using the chain rule from the loss back to every parameter.
4. Nudge the weights: each parameter moves a little against its gradient (gradient descent).

The order cannot change: you need the prediction to measure the loss, the loss to get gradients, and the gradients to know which way to nudge.`, caption: "Predict, measure, trace back, nudge: one step of gradient descent with backpropagation.", run: (ctx) => ctx.wait(700) },
  ],
};

/** ep03-s11. */
export const ep03Scene11 = {
  id: "ep03-s11",
  title: "Back to the journey",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 314 });
    sceneText(ctx, ctx.root, ep03Tiny.prompt, 800, 360, { cls: "scene-token", anchor: "middle", size: 60 });
  },
  beats: [
    { caption: `Every number Tiny uses was set this way, one small nudge at a time. The ${sceneWord(ep03Tiny.prompt.split(" ").length)} words wait at the Tower, where all this machinery meets.`, run: (ctx) => ctx.wait(1500) },
  ],
};
