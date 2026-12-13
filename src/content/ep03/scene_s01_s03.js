/**
 * scene_s01_s03.js — ep03-s1 "The Training Hall" (Tiny's error falls),
 * ep03-s2 "A neuron" (inputs times weights, plus a bias, then ReLU) and
 * ep03-s3 "One layer, eight neurons" (ReLU switches the negative ones off).
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { fRow, fVar, fOp, fNum, fSub, fText, fParen } from "../../domain/formula/formula_nodes.js";
import { sceneText, sceneFadeIn, sceneN, sceneWord } from "../shared/scene_draw.js";
import { ep03Tiny, ep03Mlp, ep03Cells, ep03Bars } from "./ep03_world.js";

const ep03Curve = ep03Tiny.training_curve;
const ep03s1State = { big: null, step: null };

/** ep03-s1. */
export const ep03Scene1 = {
  id: "ep03-s1",
  title: "The Training Hall",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 301 });
    ep03s1State.big = sceneText(ctx, ctx.root, sceneN(ep03Curve[0].loss, 2), 800, 380, { cls: "scene-big", anchor: "middle", size: 180, tone: "loss" });
    ep03s1State.step = sceneText(ctx, ctx.root, `error at step ${ep03Curve[0].step}`, 800, 470, { cls: "scene-label", anchor: "middle" });
  },
  beats: [
    {
      caption: `This is the Training Hall, where Tiny learned. At its first training step its error was ${sceneN(ep03Curve[0].loss, 2)}.`,
      run: (ctx) => ctx.animate(ep03s1State.big, [{ opacity: 0.4 }, { opacity: 1 }, { opacity: 0.6 }, { opacity: 1 }], { duration: 1800 }),
    },
    {
      caption: `${ep03Curve[ep03Curve.length - 1].step} steps later it was ${sceneN(ep03Curve[ep03Curve.length - 1].loss, 2)}. This episode opens the box and shows how.`,
      run: async (ctx) => {
        const last = ep03Curve[ep03Curve.length - 1];
        ep03s1State.step.textContent = `error at step ${last.step}`;
        await ctx.countTo(ep03s1State.big, ep03Curve[0].loss, last.loss, 2500, (v) => sceneN(v, 2));
      },
    },
  ],
};

const ep03Unit = ep03Mlp.units[0];
const ep03s2State = { inputs: null, weights: null, products: null, symbols: null, numbers: null, relu: null };
const ep03s2SymIds = ["z", "eq", "t1", "p1", "t2", "p2", "t3", "p3", "t4", "p4", "b"];

/**
 * Inputs, weights and products as rows of cells; two hidden formulas.
 *
 * @returns {void}
 */
function ep03s2Setup(ctx) {
  stageAmbient(ctx, { seed: 302 });
  const rows = [["inputs x", ep03Mlp.inputs, "prompt"], ["weights w", ep03Unit.weights, "weight"], ["x × w", ep03Unit.products, "grad"]];
  [ep03s2State.inputs, ep03s2State.weights, ep03s2State.products] = rows.map(([label, values, tone], i) => {
    const g = ctx.el("g", { opacity: 0 });
    sceneText(ctx, g, label, 270, 150 + i * 90, { cls: "scene-label", anchor: "end", tone });
    ep03Cells(ctx, g, values, 300, 150 + i * 90, { tone });
    return g;
  });
  const sym = [fVar("z", { id: "z" }), fOp("=", { id: "eq" })];
  for (let i = 1; i <= 4; i += 1) {
    sym.push(fRow([fSub(fVar("x"), fNum(i)), fSub(fVar("w"), fNum(i))], { id: `t${i}` }), fOp("+", { id: `p${i}` }));
  }
  sym.push(fVar("b", { id: "b", tone: "weight" }));
  ep03s2State.symbols = formulaDraw(ctx, fRow(sym), { x: 300, y: 470, size: 42 });
  formulaHide(ep03s2State.symbols, ep03s2SymIds);
  const nums = [fVar("z"), fOp("=")];
  ep03Unit.products.forEach((p, i) => { if (i) nums.push(fOp("+")); nums.push(fNum(sceneN(p, 2), { tone: "grad" })); });
  nums.push(fOp("+"), fParen(fNum(sceneN(ep03Unit.bias, 2), { tone: "weight" })), fOp("="), fNum(sceneN(ep03Unit.pre, 2), { id: "z" }));
  ep03s2State.numbers = formulaDraw(ctx, fRow(nums, { id: "all" }), { x: 300, y: 570, size: 42 });
  formulaHide(ep03s2State.numbers, ["all"]);
  ep03s2State.relu = formulaDraw(ctx, fRow([fText("ReLU"), fParen(fNum(sceneN(ep03Unit.pre, 2))), fOp("="), fNum(sceneN(ep03Unit.out, 2), { tone: "right" })], { id: "r" }), { x: 300, y: 650, size: 42 });
  formulaHide(ep03s2State.relu, ["r"]);
}

/** ep03-s2. */
export const ep03Scene2 = {
  id: "ep03-s2",
  title: "A neuron",
  kind: "film",
  setup: ep03s2Setup,
  beats: [
    {
      caption: "A neuron takes numbers in. Here are the four that reach one of Tiny's neurons, and that neuron's four weights.",
      more: `A neuron is the smallest working part of a neural network. Despite the name, it is just a tiny calculation: numbers in, one number out.

The four inputs are four numbers describing the last word of the prompt at this point inside Tiny (episode 4 shows how they are produced). The four weights belong to this neuron; they were set by training and decide how much each input counts.

A weight far from zero means "this input matters a lot to me". A negative weight means "this input pushes my answer down".`,
      run: async (ctx) => { await sceneFadeIn(ctx, ep03s2State.inputs, 600); await sceneFadeIn(ctx, ep03s2State.weights, 600); },
    },
    {
      caption: "It multiplies each input by its weight and adds them up: a dot product. Then it adds one more number of its own, its bias.",
      more: `Step 1, multiply each input by its own weight. Step 2, add the four results. That is a dot product, exactly as in episode 2.

Step 3, add the bias b: one extra number the neuron owns, also set by training. It shifts the result up or down whatever the inputs are, like a starting point.

Written as a formula: z = x₁w₁ + x₂w₂ + x₃w₃ + x₄w₄ + b. The small numbers 1 to 4 just say which input and which weight belong together.`,
      run: async (ctx) => { await sceneFadeIn(ctx, ep03s2State.products, 700); await formulaBuild(ctx, ep03s2State.symbols, ep03s2SymIds, { each: 250 }); },
    },
    {
      caption: `For this neuron the products add up to ${sceneN(ep03Unit.sum, 2)}; with its bias of ${sceneN(ep03Unit.bias, 2)}, that is ${sceneN(ep03Unit.pre, 2)}.`,
      more: `Each product, input × weight:
${ep03Mlp.inputs.map((x, i) => `${sceneN(x, 2)} × ${sceneN(ep03Unit.weights[i], 2)} = ${sceneN(ep03Unit.products[i], 2)}`).join("; ")}.

Notice that two negatives multiply to a positive: the inputs and weights here are mostly negative, yet the products are positive.

Sum: ${ep03Unit.products.map((p) => sceneN(p, 2)).join(" + ")} = ${sceneN(ep03Unit.sum, 2)}.
Add the bias: ${sceneN(ep03Unit.sum, 2)} + (${sceneN(ep03Unit.bias, 2)}) = ${sceneN(ep03Unit.pre, 2)}.`,
      run: (ctx) => formulaBuild(ctx, ep03s2State.numbers, ["all"], { each: 800 }),
    },
    {
      caption: "Last comes an activation function. Tiny's is ReLU: a positive number passes through unchanged; a negative one becomes zero.",
      more: `ReLU stands for "rectified linear unit", a long name for a very simple rule: if the number is positive, keep it; if it is negative, replace it with 0.

ReLU(${sceneN(ep03Unit.pre, 2)}) = ${sceneN(ep03Unit.out, 2)}, because ${sceneN(ep03Unit.pre, 2)} is positive. ReLU(−3) would be 0.

An activation function is whatever is applied to z at the end of a neuron. ReLU is a popular choice because it is cheap to compute and works well. Real models often use smoother cousins of it, but the idea is the same: a bend.`,
      run: (ctx) => formulaBuild(ctx, ep03s2State.relu, ["r"], { each: 700 }),
    },
  ],
};

const ep03Pre = ep03Mlp.units.map((u) => u.pre);
const ep03Pos = ep03Pre.filter((v) => v > 0).length;
const ep03s3State = { bars: [], off: [] };

/** ep03-s3. */
export const ep03Scene3 = {
  id: "ep03-s3",
  title: "One layer, eight neurons",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 303 });
    sceneText(ctx, ctx.root, "eight neurons, one word", 140, 80, { cls: "scene-label" });
    ep03s3State.bars = ep03Bars(ctx, ctx.root, ep03Pre, 180, 420, { scale: 55, gap: 160, labels: ep03Pre.map((_, i) => `unit ${i + 1}`) });
    ep03s3State.bars.forEach((g) => g.setAttribute("opacity", "0"));
  },
  beats: [
    {
      caption: `The same four inputs reach eight neurons, each with its own weights and bias. ${sceneWord(ep03Pos, true)} come out positive, ${sceneWord(8 - ep03Pos)} negative.`,
      run: async (ctx) => { for (const g of ep03s3State.bars) { await sceneFadeIn(ctx, g, 250); } },
    },
    {
      caption: `ReLU switches the negative ones off. For this word, only ${sceneWord(ep03Pos)} of the eight pass anything on.`,
      run: async (ctx) => {
        const off = ep03s3State.bars.filter((_, i) => ep03Pre[i] <= 0);
        await Promise.all(off.map((g) => ctx.animate(g, [{ opacity: 1 }, { opacity: 0.18 }], { duration: 900, fill: "forwards" })));
        off.forEach((g) => { g.style.opacity = "0.18"; });
      },
    },
    {
      caption: "Why the bend? Without it, two layers would multiply out into a single layer, and no stack of them could do more than one.",
      more: `Without the bend, every layer just multiplies and adds. And a multiply-and-add followed by another multiply-and-add can always be rewritten as one single multiply-and-add.

Example with plain numbers: multiply by 2, then multiply by 3, is the same as multiplying by 6. Stacking ten such layers would be no more powerful than one.

ReLU breaks this. Because it treats positive and negative numbers differently, two layers with a ReLU between them can represent patterns that no single layer can, such as "if this and that, but not the other". The bend is what makes depth worth having.`,
      run: (ctx) => ctx.wait(800),
    },
  ],
};
