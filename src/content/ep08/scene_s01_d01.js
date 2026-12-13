/**
 * scene_s01_d01.js — ep08-s1 "The Press", ep08-s2 "Precision", ep08-s3
 * "Rounding to a grid" and ep08-d1 "Round this one".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { fRow, fOp, fNum, fFrac, fText } from "../../domain/formula/formula_nodes.js";
import { formatThousands } from "../../domain/format.js";
import { sceneText, sceneFadeIn, sceneN } from "../shared/scene_draw.js";
import { ep08Block, ep08Vram, ep08Line, ep08Dot } from "./ep08_world.js";

const ep08Big = Math.max(...ep08Block.values.map(Math.abs));
const ep08BigInt = ep08Block.ints[ep08Block.values.indexOf(ep08Big)];
const ep08s1State = { inp: null, out: null, labels: null };

/** ep08-s1. */
export const ep08Scene1 = {
  id: "ep08-s1",
  title: "The Press",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 801 });
    ctx.el("rect", { class: "ep08-press", x: 640, y: 220, width: 320, height: 240, rx: 24 });
    ep08s1State.inp = sceneText(ctx, ctx.root, sceneN(ep08Big, 2), 300, 360, { cls: "scene-big", anchor: "middle", tone: "full" });
    ep08s1State.out = sceneText(ctx, ctx.root, String(ep08BigInt), 1300, 360, { cls: "scene-big", anchor: "middle", tone: "round" });
    ep08s1State.out.setAttribute("opacity", "0");
    // Labels stay once the weight has gone through, so the second page still says what happened.
    ep08s1State.labels = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep08s1State.labels, `in: ${sceneN(ep08Big, 2)}, a 16-bit number`, 300, 450, { cls: "scene-label", anchor: "middle", tone: "full" });
    sceneText(ctx, ep08s1State.labels, `out: ${ep08BigInt}, a ${ep08B.bits}-bit whole number`, 1300, 450, { cls: "scene-label", anchor: "middle", tone: "round" });
    sceneText(ctx, ep08s1State.labels, "the Press", 800, 510, { cls: "scene-small", anchor: "middle", tone: "scale" });
  },
  beats: [
    { caption: `A weight of ${sceneN(ep08Big, 2)} enters the Press. Out comes the integer ${ep08BigInt}, stored in just ${ep08Block.bits} bits.`, run: async (ctx) => { await ctx.animate(ep08s1State.inp, [{ transform: "translateX(0px)" }, { transform: "translateX(500px)", opacity: 0 }], { duration: 1400 }); ep08s1State.inp.style.opacity = "0"; await sceneFadeIn(ctx, ep08s1State.out, 700); await sceneFadeIn(ctx, ep08s1State.labels, 600); } },
    { caption: "Every weight of a model can be squeezed like this. The file shrinks, the model runs faster, and some precision is lost. How much is the question.", run: (ctx) => ctx.wait(900) },
  ],
};

const ep08Fp16 = ep08Vram.rows.find((r) => r.quant === "fp16");
const ep08s2State = { lines: null };

/** ep08-s2. */
export const ep08Scene2 = {
  id: "ep08-s2",
  title: "Precision",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 802 });
    ep08s2State.lines = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep08s2State.lines, `fp16: ${ep08Fp16.bits_per_weight} bits a weight`, 160, 220, { cls: "scene-label", size: 40, tone: "full" });
    sceneText(ctx, ep08s2State.lines, `${formatThousands(ep08Vram.params)} parameters × ${ep08Fp16.bits_per_weight} bits ÷ 8 = ${sceneN(ep08Fp16.weights_gb, 1)} GB`, 160, 320, { cls: "scene-label", size: 34 });
    sceneText(ctx, ep08s2State.lines, `Illustration, as of ${ep08Vram.as_of}: a typical 8B model`, 160, 400, { cls: "scene-small", tone: "muted" });
  },
  beats: [
    { caption: `Models are usually trained and shared in 16-bit numbers, fp16 or bf16: ${ep08Fp16.bits_per_weight} bits for every weight. That is their precision.`, run: (ctx) => sceneFadeIn(ctx, ep08s2State.lines, 900) },
    { caption: `So an 8B model is ${sceneN(ep08Fp16.weights_gb, 1)} GB before it does anything. Quantisation stores each weight in fewer bits.`, run: (ctx) => ctx.wait(900) },
  ],
};

const ep08B = ep08Block;
const ep08s3State = { line: null, full: null, round: null, errs: null, f: null };

/** ep08-s3. */
export const ep08Scene3 = {
  id: "ep08-s3",
  title: "Rounding to a grid",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 803 });
    ep08s3State.f = formulaDraw(ctx, fRow([fText("scale"), fOp("="), fFrac(fText("largest |w|"), fNum(ep08B.qmax)), fOp("="), fFrac(fNum(sceneN(ep08Big, 2)), fNum(ep08B.qmax)), fOp("="), fNum(sceneN(ep08B.scale, 2), { tone: "scale" })], { id: "f" }), { x: 160, y: 130, size: 40 });
    formulaHide(ep08s3State.f, ["f"]);
    ep08s3State.line = ep08Line(ctx, ctx.root, 420, 3, ep08B.scale, ep08B.qmax);
    ep08s3State.line.group.setAttribute("opacity", "0");
    ep08s3State.full = ctx.el("g", { opacity: 0 });
    ep08B.values.forEach((v, i) => ep08Dot(ctx, ep08s3State.full, ep08s3State.line, v, 330 - (i % 2) * 50, "full"));
    ep08s3State.round = ctx.el("g", { opacity: 0 });
    ep08B.restored.forEach((v) => ctx.el("circle", { cx: ep08s3State.line.x(v), cy: 420, r: 12, style: "fill: var(--tone-round)" }, ep08s3State.round));
    ep08s3State.errs = sceneText(ctx, ctx.root, `integers: ${ep08B.ints.join(", ")}    largest error ${sceneN(ep08B.max_error, 2)} ≤ half a step, ${sceneN(ep08B.half_step, 3)}`, 160, 560, { cls: "scene-label", tone: "round" });
    ep08s3State.errs.setAttribute("opacity", "0");
  },
  beats: [
    { caption: `Take a block of ${ep08B.values.length} of Tiny's weights. At ${ep08B.bits} bits each may only be a whole number from −${ep08B.qmax} to ${ep08B.qmax}, times one shared scale.`, run: async (ctx) => { await sceneFadeIn(ctx, ep08s3State.full, 800); await sceneFadeIn(ctx, ep08s3State.line.group, 800); } },
    { caption: `The scale maps the largest weight onto ${ep08B.qmax}: ${sceneN(ep08Big, 2)} ÷ ${ep08B.qmax} = ${sceneN(ep08B.scale, 2)}. The grid's ticks are its multiples.`, run: (ctx) => formulaBuild(ctx, ep08s3State.f, ["f"], { each: 900 }) },
    { caption: `Each weight snaps to its nearest tick and is stored as that tick's number. No weight moves more than half a step: here at most ${sceneN(ep08B.max_error, 2)}.`, run: async (ctx) => { await sceneFadeIn(ctx, ep08s3State.round, 900); await sceneFadeIn(ctx, ep08s3State.errs, 700); } },
  ],
};

const ep08d1I = ep08B.values.indexOf(Math.max(...ep08B.values.filter((v) => Math.abs(v / ep08B.scale - Math.round(v / ep08B.scale)) > 0.3 && v > 0)));
const ep08d1W = ep08B.values[ep08d1I];
const ep08d1Exact = ep08d1W / ep08B.scale;
const ep08d1Options = [
  { id: "right", label: String(ep08B.ints[ep08d1I]), hint: "" },
  { id: "down", label: String(Math.floor(ep08d1Exact)), hint: `${sceneN(ep08d1W, 2)} ÷ ${sceneN(ep08B.scale, 2)} = ${sceneN(ep08d1Exact, 2)}: round to the nearest whole number, not down.` },
  { id: "raw", label: sceneN(ep08d1W, 2), hint: "That is the weight itself. Store the number of steps of the scale." },
  { id: "max", label: String(ep08B.qmax), hint: `${ep08B.qmax} is kept for the largest weight, ${sceneN(ep08Big, 2)}.` },
];
const ep08d1State = { ask: null };

/** ep08-d1. */
export const ep08Decision1 = {
  id: "ep08-d1",
  title: "Round this one",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 804 });
    sceneText(ctx, ctx.root, `weight ${sceneN(ep08d1W, 2)}, scale ${sceneN(ep08B.scale, 2)}, ${ep08B.bits} bits`, 160, 160, { cls: "scene-label", size: 40 });
    ep08d1State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: "Which integer is stored for this weight?",
      run: async (ctx) => {
        for (;;) {
          ep08d1State.ask.replaceChildren();
          const chosen = await ctx.ask({
            type: "choice", root: ep08d1State.ask, prompt: "Which integer?", answer: "right",
            options: ep08d1Options.map((o, i) => ({ id: o.id, label: o.label, x: 160 + i * 330, y: 280, width: 300, height: 100 })),
          });
          if (chosen === "right") return;
          ctx.hint(ep08d1Options.find((o) => o.id === chosen).hint, 4500);
          await ctx.wait(4500);
        }
      },
    },
    { caption: `${sceneN(ep08d1W, 2)} ÷ ${sceneN(ep08B.scale, 2)} = ${sceneN(ep08d1Exact, 2)}, rounded to ${ep08B.ints[ep08d1I]}. It comes back as ${ep08B.ints[ep08d1I]} × ${sceneN(ep08B.scale, 2)} = ${sceneN(ep08B.restored[ep08d1I], 2)}.`, run: (ctx) => ctx.wait(600) },
  ],
};
