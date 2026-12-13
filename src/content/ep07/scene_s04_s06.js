/**
 * scene_s04_s06.js — ep07-s4 "LoRA" (W + BA), ep07-s5 "Training the LoRA",
 * ep07-d1 "Success?" and ep07-s6 "Overfitting".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { fRow, fOp, fNum, fMatrix, fVar, fSup, fText } from "../../domain/formula/formula_nodes.js";
import { formatThousands } from "../../domain/format.js";
import { sceneText, sceneFadeIn, sceneN, scenePct, sceneProbBars } from "../shared/scene_draw.js";
import { ep07F, ep07Tiny, ep07Steps, ep07Probes } from "./ep07_world.js";

const ep07L = ep07F.lora;
const ep07Last = ep07Steps[100];
const ep07s4State = { sym: null, nums: null, count: null };

/** ep07-s4. */
export const ep07Scene4 = {
  id: "ep07-s4",
  title: "LoRA",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 704 });
    ep07s4State.sym = formulaDraw(ctx, fRow([fSup(fVar("W"), fText("′")), fOp("="), fVar("W"), fOp("+"), fVar("B", { tone: "change" }), fVar("A", { tone: "change" })], { id: "f" }), { x: 160, y: 150, size: 48 });
    formulaHide(ep07s4State.sym, ["f"]);
    const B = fMatrix(ep07Last.B.map((v) => [fNum(sceneN(v, 2), { tone: "change" })]));
    const A = fMatrix([ep07Last.A.map((v) => fNum(sceneN(v, 2), { tone: "change" }))]);
    const BA = fMatrix(ep07Last.B.map((b) => ep07Last.A.map((a) => fNum(sceneN(b * a, 2)))));
    ep07s4State.nums = formulaDraw(ctx, fRow([B, fOp("×"), A, fOp("="), BA], { id: "n" }), { x: 160, y: 400, size: 30 });
    formulaHide(ep07s4State.nums, ["n"]);
    const rs = ep07L.real_scale;
    ep07s4State.count = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep07s4State.count, `Tiny: ${ep07L.lora_params} numbers instead of ${ep07L.full_params}`, 1120, 330, { cls: "scene-label", tone: "change" });
    sceneText(ctx, ep07s4State.count, `${formatThousands(rs.matrix)} × ${formatThousands(rs.matrix)}, rank ${rs.rank}:`, 1120, 400, { cls: "scene-label" });
    sceneText(ctx, ep07s4State.count, `${formatThousands(rs.lora)} instead of ${formatThousands(rs.full)}`, 1120, 445, { cls: "scene-label" });
    sceneText(ctx, ep07s4State.count, `${sceneN((100 * rs.lora) / rs.full, 2)}%`, 1120, 510, { cls: "scene-big", size: 54, tone: "change" });
  },
  beats: [
    { caption: "LoRA leaves the original weights W frozen and learns a small change beside them: a tall thin matrix B times a short wide matrix A.", run: (ctx) => formulaBuild(ctx, ep07s4State.sym, ["f"], { each: 900 }) },
    { caption: `For Tiny, B is 4 × 1 and A is 1 × 4. Their product is a full 4 × 4 change, built from just ${ep07L.lora_params} numbers. The 1 is the rank.`, run: (ctx) => formulaBuild(ctx, ep07s4State.nums, ["n"], { each: 1000 }) },
    {
      caption: `At real scale: a ${formatThousands(ep07L.real_scale.matrix)}-wide matrix with rank ${ep07L.real_scale.rank} trains ${sceneN((100 * ep07L.real_scale.lora) / ep07L.real_scale.full, 2)}% of the numbers. QLoRA does the same on a base stored in 4-bit numbers, to save memory.`,
      run: (ctx) => sceneFadeIn(ctx, ep07s4State.count, 900),
    },
  ],
};

const ep07s5State = { bars: null };
const ep07s5Order = [0, 5, 20, 100];

/** ep07-s5. */
export const ep07Scene5 = {
  id: "ep07-s5",
  title: "Training the LoRA",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 705 });
    sceneText(ctx, ctx.root, `probability of rug after "${ep07Tiny.prompt}"`, 300, 120, { cls: "scene-label" });
    ep07s5State.bars = sceneProbBars(ctx, ctx.root, ep07s5Order.map((s) => ({ label: `step ${s}`, p: ep07Steps[s].probes[ep07Tiny.prompt].rug, tone: "change" })), { x: 300, y: 210, width: 800, step: 90 });
  },
  beats: [
    {
      caption: `Gradient descent trains only B and A. Rug climbs: ${ep07s5Order.map((s) => scenePct(ep07Steps[s].probes[ep07Tiny.prompt].rug)).join(", ")} at steps ${ep07s5Order.join(", ")}.`,
      run: (ctx) => ep07s5State.bars.grow(1400),
    },
    { caption: `By step 100 rug leads with ${scenePct(ep07Last.probes[ep07Tiny.prompt].rug)}. The request is met.`, run: (ctx) => ctx.wait(800) },
  ],
};

const ep07d1Options = [
  { id: "others", label: "How it answers other prompts", hint: "" },
  { id: "steps", label: "How many steps it took", hint: "Speed is nice, but it says nothing about what else changed." },
  { id: "size", label: "How big B and A grew", hint: "The numbers inside B and A do not tell you what the model now does." },
  { id: "nothing", label: "Nothing: rug won", hint: "Training changed shared weights. Something else may have moved too." },
];
const ep07d1State = { ask: null };

/** ep07-d1. */
export const ep07Decision1 = {
  id: "ep07-d1",
  title: "Success?",
  kind: "decision",
  setup: (ctx) => { stageAmbient(ctx, { seed: 706 }); ep07d1State.ask = ctx.el("g"); },
  beats: [
    {
      caption: "Before calling the fine-tune a success, what else do you most need to check?",
      run: async (ctx) => {
        for (;;) {
          ep07d1State.ask.replaceChildren();
          const chosen = await ctx.ask({
            type: "choice", root: ep07d1State.ask, prompt: "Check what?", answer: "others",
            options: ep07d1Options.map((o, i) => ({ id: o.id, label: o.label, x: 160 + (i % 2) * 650, y: 200 + Math.floor(i / 2) * 140, width: 620, height: 100 })),
          });
          if (chosen === "others") return;
          ctx.hint(ep07d1Options.find((o) => o.id === chosen).hint, 4500);
          await ctx.wait(4500);
        }
      },
    },
    { caption: "The change was made to weights every prompt shares. So test the prompts you did not train on.", run: (ctx) => ctx.wait(600) },
  ],
};

const ep07s6State = { before: null, after: null };
const ep07Second = "the dog ran to the";

/** ep07-s6. */
export const ep07Scene6 = {
  id: "ep07-s6",
  title: "Overfitting",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 707 });
    sceneText(ctx, ctx.root, "before", 120, 100, { cls: "scene-label", tone: "muted" });
    ep07s6State.before = ep07Probes(ctx, ctx.root, ep07Steps[0].probes, 160);
    sceneText(ctx, ctx.root, "after 100 steps", 120, 400, { cls: "scene-label", tone: "change" });
    ep07s6State.after = ep07Probes(ctx, ctx.root, ep07Last.probes, 460);
  },
  beats: [
    {
      caption: `Other prompts moved too. "${ep07Second}" now says cat ${scenePct(ep07Last.probes[ep07Second].cat)}; "the cat" now says ran ${scenePct(ep07Last.probes["the cat"].ran)}, not sat.`,
      run: async (ctx) => { await ep07s6State.before.grow(); await ep07s6State.after.grow(); },
    },
    { caption: "Too much training on too little data: Tiny has overfit and forgotten what it knew. SDFT helps: rewrite the answers in its own words first, so training moves it less.", run: (ctx) => ctx.wait(1000) },
  ],
};
