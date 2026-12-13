/**
 * scene_s04_s06.js — ep08-s4 "Bits per weight", ep08-s5 "Squeezing Tiny",
 * ep08-d2 "How far to squeeze" and ep08-s6 "Weights that matter".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { fRow, fOp, fNum, fFrac, fText } from "../../domain/formula/formula_nodes.js";
import { sceneText, sceneFadeIn, sceneN, scenePct } from "../shared/scene_draw.js";
import { ep08F, ep08Block, ep08Vram, ep08Bars } from "./ep08_world.js";

const ep08Group = ep08Block.values.length;
const ep08Bpw = ep08Block.bits + 16 / ep08Group;
const ep08Real = Object.entries(ep08F.bits_per_weight);
const ep08s4State = { f: null, table: null };

/** ep08-s4. */
export const ep08Scene4 = {
  id: "ep08-s4",
  title: "Bits per weight",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 805 });
    ep08s4State.f = formulaDraw(ctx, fRow([
      fText("bits per weight", { id: "a" }), fOp("=", { id: "b" }), fNum(ep08Block.bits, { id: "c", tone: "round" }), fOp("+", { id: "d" }),
      fFrac(fNum(16, { tone: "scale" }), fNum(ep08Group), { id: "e" }), fOp("=", { id: "g" }), fNum(ep08Bpw, { id: "h" }),
    ]), { x: 160, y: 160, size: 44 });
    formulaHide(ep08s4State.f, ["a", "b", "c", "d", "e", "g", "h"]);
    ep08s4State.table = ctx.el("g", { opacity: 0 });
    ep08Real.forEach(([name, bpw], i) => {
      const row = ep08Vram.rows.find((r) => r.quant === name);
      sceneText(ctx, ep08s4State.table, name, 160, 380 + i * 52, { cls: "scene-label", tone: "scale" });
      sceneText(ctx, ep08s4State.table, `${sceneN(bpw, 2)} bits`, 520, 380 + i * 52, { cls: "scene-label" });
      sceneText(ctx, ep08s4State.table, `8B model: ${sceneN(row.weights_gb, 2)} GB`, 820, 380 + i * 52, { cls: "scene-label", tone: "round" });
    });
    sceneText(ctx, ep08s4State.table, `Illustration, as of ${ep08Vram.as_of}`, 160, 380 + ep08Real.length * 52 + 10, { cls: "scene-small", tone: "muted" });
  },
  beats: [
    { caption: `The scale has to be stored too, as a 16-bit number shared by the block of ${ep08Group}. Spread over the block, that is ${16 / ep08Group} extra bits each.`, run: (ctx) => formulaBuild(ctx, ep08s4State.f, ["a", "b", "c", "d", "e", "g", "h"], { each: 500 }) },
    { caption: `Real formats use blocks of 32 or more and cleverer tricks. Q4_K_M averages about ${sceneN(ep08F.bits_per_weight.Q4_K_M, 2)} bits a weight, so an 8B model drops to about ${sceneN(ep08Vram.rows.find((r) => r.quant === "Q4_K_M").weights_gb, 2)} GB.`, run: (ctx) => sceneFadeIn(ctx, ep08s4State.table, 900) },
  ],
};

const ep08Rows = ep08F.by_bits.filter((r) => r.bits !== "original");
const ep08Orig = ep08F.by_bits.find((r) => r.bits === "original");
const ep08At = (b) => ep08Rows.find((r) => r.bits === b);
const ep08s5State = { ask: null, bars: null, label: null, loss: null };

function ep08s5Show(b) {
  const row = ep08At(b);
  ep08s5State.bars.set(row.top);
  ep08s5State.label.textContent = `${b} bits: ${sceneN(row.bits_per_weight, 0)} bits a weight with the scale`;
  ep08s5State.loss.textContent = `loss on all Tiny's sentences: ${sceneN(row.loss, 3)}   (original ${sceneN(ep08Orig.loss, 3)})`;
}

/** ep08-s5. */
export const ep08Scene5 = {
  id: "ep08-s5",
  title: "Squeezing Tiny",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 806 });
    sceneText(ctx, ctx.root, "the cat sat on the …", 160, 140, { cls: "scene-label", size: 40, tone: "prompt" });
    ep08s5State.label = sceneText(ctx, ctx.root, "", 160, 210, { cls: "scene-label", tone: "round" });
    ep08s5State.bars = ep08Bars(ctx, ctx.root, 300, 290, 800);
    ep08s5State.loss = sceneText(ctx, ctx.root, "", 160, 500, { cls: "scene-label", tone: "scale" });
    ep08s5State.ask = ctx.el("g");
    ep08s5Show(8);
  },
  beats: [
    {
      caption: "Squeeze every one of Tiny's weights to fewer bits. Drag through all four settings and watch the prompt and the loss.",
      run: async (ctx) => {
        const stops = ep08Rows.map((r) => r.bits);
        await ctx.ask({
          type: "slider", root: ep08s5State.ask, x1: 300, x2: 1100, y: 620, min: 2, max: 8, step: 1, value: 8,
          stops: stops.map((v) => ({ value: v, label: `${v} bits` })), answer: 2,
          format: (v) => `${v} bits`,
          onChange: (v) => { if (stops.includes(v)) ep08s5Show(v); },
          until: (v, visited) => stops.every((s) => visited.has(s)),
        });
      },
    },
    { caption: `8 bits change nothing you can see. 4 bits nudge the loss to ${sceneN(ep08At(4).loss, 3)}. At 3 bits the prompt looks fine, yet the loss jumps to ${sceneN(ep08At(3).loss, 3)}.`, run: (ctx) => ctx.wait(900) },
    { caption: `At 2 bits Tiny breaks: rug wins with ${scenePct(ep08At(2).top.rug)}. Quality falls off a cliff, not a gentle slope.`, run: (ctx) => ctx.wait(900) },
  ],
};

const ep08d2Options = [
  { id: "4", label: "4 bits", hint: "" },
  { id: "8", label: "8 bits", hint: `8 bits is safe but the file stays large: ${sceneN(ep08At(8).bits_per_weight, 0)} bits a weight against ${sceneN(ep08At(4).bits_per_weight, 0)}.` },
  { id: "3", label: "3 bits", hint: `The prompt looked fine, but the loss over all sentences was ${sceneN(ep08At(3).loss, 3)}. One prompt is not a test.` },
  { id: "2", label: "2 bits", hint: `At 2 bits Tiny said rug, ${scenePct(ep08At(2).top.rug)}.` },
];
const ep08d2State = { ask: null };

/** ep08-d2. */
export const ep08Decision2 = {
  id: "ep08-d2",
  title: "How far to squeeze",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 807 });
    sceneText(ctx, ctx.root, "Smallest file that still works like the original?", 160, 160, { cls: "scene-label", size: 40 });
    ep08d2State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: "You want Tiny as small as possible while it still behaves like the original. Which setting do you ship?",
      run: async (ctx) => {
        for (;;) {
          ep08d2State.ask.replaceChildren();
          const chosen = await ctx.ask({
            type: "choice", root: ep08d2State.ask, prompt: "Which setting?", answer: "4",
            options: ep08d2Options.map((o, i) => ({ id: o.id, label: o.label, x: 160 + i * 330, y: 280, width: 300, height: 100 })),
          });
          if (chosen === "4") return;
          ctx.hint(ep08d2Options.find((o) => o.id === chosen).hint, 4500);
          await ctx.wait(4500);
        }
      },
    },
    { caption: `4 bits: loss ${sceneN(ep08At(4).loss, 3)} against ${sceneN(ep08Orig.loss, 3)}, at ${sceneN(ep08At(4).bits_per_weight, 0)} bits a weight. That is why 4-bit files are the usual choice.`, run: (ctx) => ctx.wait(600) },
  ],
};

const ep08Imx = ep08F.imatrix;
const ep08Dims = ["animal", "place", "action", "grammar"];
const ep08s6State = { bars: null, after: null };

/** ep08-s6. */
export const ep08Scene6 = {
  id: "ep08-s6",
  title: "Weights that matter",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 808 });
    sceneText(ctx, ctx.root, "how hard each input to the MLP's first matrix, W1, is used", 160, 150, { cls: "scene-label", tone: "muted" });
    const top = Math.max(...ep08Imx.importance);
    ep08s6State.bars = ctx.el("g", { opacity: 0 });
    ep08Imx.importance.forEach((v, i) => {
      sceneText(ctx, ep08s6State.bars, ep08Dims[i], 340, 230 + i * 64, { cls: "scene-label", anchor: "end" });
      ctx.el("rect", { x: 360, y: 206 + i * 64, width: (v / top) * 600, height: 34, rx: 8, style: "fill: var(--tone-scale)" }, ep08s6State.bars);
      sceneText(ctx, ep08s6State.bars, sceneN(v, 3), 380 + (v / top) * 600, 230 + i * 64, { cls: "scene-label" });
    });
    ep08s6State.after = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep08s6State.after, `only W1 at ${ep08Imx.bits} bits, plain: loss ${sceneN(ep08Imx.loss_plain, 3)}`, 160, 540, { cls: "scene-label", tone: "wrong" });
    sceneText(ctx, ep08s6State.after, `only W1 at ${ep08Imx.bits} bits, with importance: loss ${sceneN(ep08Imx.loss_imatrix, 3)}   (original ${sceneN(ep08Imx.loss_original, 3)})`, 160, 600, { cls: "scene-label", tone: "round" });
  },
  beats: [
    { caption: "Not every weight matters equally. Run some sample text through the model and record how strongly each input dimension is used.", run: (ctx) => sceneFadeIn(ctx, ep08s6State.bars, 900) },
    { caption: "That record is an importance matrix, or imatrix. Rounding then picks scales that keep the busy dimensions most accurate.", run: (ctx) => ctx.wait(900) },
    { caption: `Squeeze just W1, the MLP's first matrix, to ${ep08Imx.bits} bits. The imatrix pulls the loss from ${sceneN(ep08Imx.loss_plain, 3)} down to ${sceneN(ep08Imx.loss_imatrix, 3)}, at the same size.`, run: (ctx) => sceneFadeIn(ctx, ep08s6State.after, 900) },
  ],
};
