/**
 * scene_s04_s05.js — ep03-s4 "A layer is a matrix" (input row × weight
 * matrix + biases), ep03-d1 "Unit four" (one output by hand; wrong options are
 * real mistakes) and ep03-s5 "Layers stack" (4 → 8 → 4, counted).
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { fRow, fOp, fNum, fMatrix } from "../../domain/formula/formula_nodes.js";
import { sceneText, sceneFadeIn, sceneN, sceneWord } from "../shared/scene_draw.js";
import { ep03Tiny, ep03Mlp, ep03Cells } from "./ep03_world.js";

const ep03W1 = ep03Tiny.weights.W1;
const ep03B1 = ep03Tiny.weights.b1;
const ep03s4State = { formula: null, sums: null, bias: null, z: null };

/**
 * The matrix product, and three hidden rows of results.
 *
 * @returns {void}
 */
function ep03s4Setup(ctx) {
  stageAmbient(ctx, { seed: 304 });
  const x = fMatrix([ep03Mlp.inputs.map((v) => fNum(sceneN(v, 2)))], { id: "x" });
  const w = fMatrix(ep03W1.map((row) => row.map((v, j) => fNum(sceneN(v, 2), j === 0 ? { tone: "weight" } : {}))), { id: "w" });
  ep03s4State.formula = formulaDraw(ctx, fRow([x, fOp("×", { id: "times" }), w]), { x: 90, y: 230, size: 26 });
  formulaHide(ep03s4State.formula, ["x", "times", "w"]);
  const rows = [["x · column", ep03Mlp.units.map((u) => u.sum), "grad"], ["+ bias", ep03B1, "weight"], ["= z", ep03Mlp.units.map((u) => u.pre), "prompt"]];
  [ep03s4State.sums, ep03s4State.bias, ep03s4State.z] = rows.map(([label, values, tone], i) => {
    const g = ctx.el("g", { opacity: 0 });
    sceneText(ctx, g, label, 400, 440 + i * 80, { cls: "scene-label", anchor: "end", tone });
    ep03Cells(ctx, g, values, 420, 440 + i * 80, { tone, w: 88 });
    return g;
  });
}

/** ep03-s4. */
export const ep03Scene4 = {
  id: "ep03-s4",
  title: "A layer is a matrix",
  kind: "film",
  setup: ep03s4Setup,
  beats: [
    {
      caption: "Eight neurons at once are one multiplication: the input row times a grid of weights, a matrix with one column per neuron.",
      more: `A matrix is a grid of numbers: rows and columns. Here the grid has ${ep03W1.length} rows (one for each input) and ${ep03W1[0].length} columns (one for each neuron). Column 1 holds neuron 1's four weights, column 2 holds neuron 2's, and so on.

Multiplying the input row by the matrix means: take the dot product of the row with each column in turn. That gives ${ep03W1[0].length} answers at once, one per neuron.

Nothing new is happening; it is the same neuron calculation, done eight times and written compactly.`,
      run: (ctx) => formulaBuild(ctx, ep03s4State.formula, ["x", "times", "w"], { each: 600 }),
    },
    {
      caption: `Each output is the dot product of the row with one column. Column one gives ${sceneN(ep03Mlp.units[0].sum, 2)}, the sum you just saw.`,
      run: (ctx) => sceneFadeIn(ctx, ep03s4State.sums, 900),
    },
    {
      caption: "Add each neuron's bias and you have the layer: z = x W + b. Every layer in a language model is built this way.",
      more: `In the formula z = x W + b:
x is the row of ${ep03W1.length} inputs,
W is the matrix of weights,
b is the row of ${ep03B1.length} biases, one per neuron,
z is the row of ${ep03B1.length} results.

x W gives the eight dot products; adding b shifts each by its own bias. Then ReLU is applied to every number of z.

This one line, multiply by a matrix and add a bias, is the basic building block of every neural network, from Tiny to the largest models.`,
      run: async (ctx) => { await sceneFadeIn(ctx, ep03s4State.bias, 600); await sceneFadeIn(ctx, ep03s4State.z, 600); },
    },
  ],
};

const ep03d1U = ep03Mlp.units[3];
const ep03d1Options = [
  { id: "right", value: ep03d1U.pre, hint: "" },
  { id: "nobias", value: ep03d1U.sum, hint: "That is x · column four. Now add the neuron's bias." },
  { id: "weights", value: ep03d1U.weights.reduce((s, v) => s + v, 0), hint: "That adds up the weights alone. Multiply each by its input first." },
  { id: "sign", value: ep03d1U.sum - ep03d1U.bias, hint: "That subtracts the bias. The bias is added, and here it is negative." },
];
const ep03d1State = { ask: null };

/** ep03-d1. */
export const ep03Decision1 = {
  id: "ep03-d1",
  title: "Unit four",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 305 });
    sceneText(ctx, ctx.root, "x", 270, 150, { cls: "scene-label", anchor: "end" });
    ep03Cells(ctx, ctx.root, ep03Mlp.inputs, 300, 150);
    sceneText(ctx, ctx.root, "column 4", 270, 240, { cls: "scene-label", anchor: "end", tone: "weight" });
    ep03Cells(ctx, ctx.root, ep03d1U.weights, 300, 240, { tone: "weight" });
    sceneText(ctx, ctx.root, `bias ${sceneN(ep03d1U.bias, 2)}`, 760, 240, { cls: "scene-label", tone: "weight" });
    ep03d1State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: "Your turn: what does neuron four give, before ReLU? Multiply, add, then add its bias.",
      run: async (ctx) => {
        const order = [ep03d1Options[1], ep03d1Options[2], ep03d1Options[0], ep03d1Options[3]];
        for (;;) {
          ep03d1State.ask.replaceChildren();
          const chosen = await ctx.ask({
            type: "choice", root: ep03d1State.ask, prompt: "Neuron four, before ReLU?", answer: "right",
            options: order.map((o, i) => ({ id: o.id, label: sceneN(o.value, 2), x: 300 + (i % 2) * 400, y: 330 + Math.floor(i / 2) * 130, width: 360, height: 100 })),
          });
          if (chosen === "right") return;
          ctx.hint(ep03d1Options.find((o) => o.id === chosen).hint, 4500);
          await ctx.wait(4500);
        }
      },
    },
    {
      caption: `${ep03d1U.products.map((p) => sceneN(p, 2)).join(" + ")} = ${sceneN(ep03d1U.sum, 2)}; plus ${sceneN(ep03d1U.bias, 2)} gives ${sceneN(ep03d1U.pre, 2)}. Positive, so ReLU keeps it.`,
      more: `Neuron four, step by step.

Products (input × weight): ${ep03Mlp.inputs.map((x, i) => `${sceneN(x, 2)} × ${sceneN(ep03d1U.weights[i], 2)}`).join(", ")} give ${ep03d1U.products.map((p) => sceneN(p, 2)).join(", ")}.
Sum: ${sceneN(ep03d1U.sum, 2)}.
Plus the bias: ${sceneN(ep03d1U.sum, 2)} + (${sceneN(ep03d1U.bias, 2)}) = ${sceneN(ep03d1U.pre, 2)}.

${sceneN(ep03d1U.pre, 2)} is positive, so ReLU passes it through unchanged. The usual slips: forgetting the bias (giving ${sceneN(ep03d1U.sum, 2)}), or a sign error when multiplying two negatives.`,
      run: (ctx) => ctx.wait(800),
    },
  ],
};

const ep03s5Counts = [ep03W1.length * ep03W1[0].length + ep03B1.length, ep03Tiny.weights.W2.length * ep03Tiny.weights.W2[0].length + ep03Tiny.weights.b2.length];
const ep03s5State = { net: null, count: null };

/**
 * Nodes for 4 inputs, 8 hidden units and 4 outputs, wired together.
 *
 * @returns {void}
 */
function ep03s5Setup(ctx) {
  stageAmbient(ctx, { seed: 306 });
  const columns = [[4, 300], [8, 760], [4, 1220]];
  const pos = columns.map(([n, x]) => Array.from({ length: n }, (_, i) => ({ x, y: 360 - ((n - 1) * 62) / 2 + i * 62 })));
  ep03s5State.net = ctx.el("g", { opacity: 0 });
  for (let c = 0; c < 2; c += 1) {
    for (const a of pos[c]) for (const b of pos[c + 1]) ctx.el("line", { class: "ep03-wire", x1: a.x, y1: a.y, x2: b.x, y2: b.y }, ep03s5State.net);
  }
  pos.forEach((col, c) => col.forEach((p, i) => ctx.el("circle", {
    cx: p.x, cy: p.y, r: 20, class: `ep03-node${c === 1 && ep03Mlp.units[i].pre <= 0 ? " ep03-node-off" : ""}`,
  }, ep03s5State.net)));
  ["4 in", "8 hidden", "4 out"].forEach((t, i) => sceneText(ctx, ep03s5State.net, t, columns[i][1], 640, { cls: "scene-label", anchor: "middle" }));
  ep03s5State.count = ctx.el("g", { opacity: 0 });
  sceneText(ctx, ep03s5State.count, `${ep03s5Counts[0]} parameters`, 530, 110, { cls: "scene-label", anchor: "middle", tone: "weight" });
  sceneText(ctx, ep03s5State.count, `${ep03s5Counts[1]} parameters`, 990, 110, { cls: "scene-label", anchor: "middle", tone: "weight" });
}

/** ep03-s5. */
export const ep03Scene5 = {
  id: "ep03-s5",
  title: "Layers stack",
  kind: "film",
  setup: ep03s5Setup,
  beats: [
    {
      caption: `Tiny's network has two layers: ${sceneWord(4)} numbers to eight, then eight back to ${sceneWord(4)}. Every line is a weight; the dim neurons are the ones ReLU switched off.`,
      run: (ctx) => sceneFadeIn(ctx, ep03s5State.net, 1200),
    },
    {
      caption: `Weights plus biases: ${ep03s5Counts[0]} + ${ep03s5Counts[1]} = ${ep03s5Counts[0] + ep03s5Counts[1]} parameters. The rest of Tiny computes with layers like these too; real models stack dozens, each far wider.`,
      more: `Counting parameters in a layer: (inputs × outputs) weights + (outputs) biases.

First layer: ${ep03W1.length} × ${ep03W1[0].length} = ${ep03W1.length * ep03W1[0].length} weights, plus ${ep03B1.length} biases = ${ep03s5Counts[0]}.
Second layer: ${ep03Tiny.weights.W2.length} × ${ep03Tiny.weights.W2[0].length} = ${ep03Tiny.weights.W2.length * ep03Tiny.weights.W2[0].length} weights, plus ${ep03Tiny.weights.W2[0].length} biases = ${ep03s5Counts[1]}.
Total: ${ep03s5Counts[0]} + ${ep03s5Counts[1]} = ${ep03s5Counts[0] + ep03s5Counts[1]}.

A network of layers like this is often called an MLP (multi-layer perceptron). In a real model each layer has thousands of inputs and outputs, so a single layer can hold tens of millions of parameters.`,
      run: (ctx) => sceneFadeIn(ctx, ep03s5State.count, 900),
    },
  ],
};
