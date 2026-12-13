/**
 * scene_s07_d03.js — ep07-s7 "Measuring drift" (KL divergence), ep07-s8
 * "Learning from a teacher", ep07-d2 "Which method?", ep07-s9 "Instruction
 * tuning and RLHF", ep07-s10 "Merges", ep07-s11 "Abliteration" and
 * ep07-d3 "An abliterated model".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { fRow, fOp, fNum, fText, fBigOp, fVar, fSub, fFrac, fParen } from "../../domain/formula/formula_nodes.js";
import { sceneText, sceneFadeIn, sceneN, scenePct } from "../shared/scene_draw.js";
import { ep07F, ep07Tiny, ep07Table, ep07Probes } from "./ep07_world.js";

const ep07D = ep07F.distillation;
const ep07s7State = { table: null, f: null, nums: null, soft: null };

/** ep07-s7. */
export const ep07Scene7 = {
  id: "ep07-s7",
  title: "Measuring drift",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 708 });
    ep07s7State.table = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep07s7State.table, "original p", 360, 120, { cls: "scene-small", anchor: "end", tone: "teacher" });
    sceneText(ctx, ep07s7State.table, "step 20 q", 520, 120, { cls: "scene-small", anchor: "end", tone: "student" });
    ep07D.kl_terms.slice(0, 2).forEach((t, i) => {
      sceneText(ctx, ep07s7State.table, t.token, 200, 175 + i * 52, { cls: "scene-label", anchor: "end" });
      sceneText(ctx, ep07s7State.table, sceneN(t.p, 3), 360, 175 + i * 52, { cls: "scene-label", anchor: "end", tone: "teacher" });
      sceneText(ctx, ep07s7State.table, sceneN(t.q, 3), 520, 175 + i * 52, { cls: "scene-label", anchor: "end", tone: "student" });
    });
    ep07s7State.f = formulaDraw(ctx, fRow([fText("KL"), fParen(fRow([fVar("p"), fText(" ‖ "), fVar("q")])), fOp("="), fBigOp("Σ", fVar("i"), null, fRow([fSub(fVar("p"), fVar("i")), fText(" ln "), fFrac(fSub(fVar("p"), fVar("i")), fSub(fVar("q"), fVar("i")))]))], { id: "f" }), { x: 700, y: 190, size: 40 });
    formulaHide(ep07s7State.f, ["f"]);
    const terms = ep07D.kl_terms;
    ep07s7State.nums = formulaDraw(ctx, fRow([fNum(sceneN(terms[0].term, 3)), fOp(terms[1].term < 0 ? "−" : "+"), fNum(sceneN(Math.abs(terms[1].term), 3)), fOp("+"), fNum(sceneN(terms[2].term, 3)), fText(`\u00a0(${terms[2].token})`), fOp("="), fNum(sceneN(ep07D.kl_teacher_student, 3), { tone: "change" })], { id: "n" }), { x: 200, y: 380, size: 38 });
    formulaHide(ep07s7State.nums, ["n"]);
    ep07s7State.soft = sceneText(ctx, ctx.root, `soft-label loss ${sceneN(ep07D.soft_label_loss, 3)} = entropy ${sceneN(ep07D.teacher_entropy, 3)} + KL ${sceneN(ep07D.kl_teacher_student, 3)}`, 200, 520, { cls: "scene-label", size: 32, tone: "teacher" });
    ep07s7State.soft.setAttribute("opacity", "0");
  },
  beats: [
    { caption: "How far has a fine-tuned model drifted from the original? KL divergence compares two probability lists, token by token.", run: async (ctx) => { await sceneFadeIn(ctx, ep07s7State.table, 700); await formulaBuild(ctx, ep07s7State.f, ["f"], { each: 900 }); } },
    { caption: `Original Tiny against step 20: ${sceneN(ep07D.kl_terms[0].term, 3)} from mat, ${sceneN(ep07D.kl_terms[1].term, 3)} from rug, ${sceneN(ep07D.kl_terms[2].term, 3)} from sat. KL = ${sceneN(ep07D.kl_teacher_student, 3)}; zero would mean no drift.`, run: (ctx) => formulaBuild(ctx, ep07s7State.nums, ["n"], { each: 900 }) },
    { caption: `Training on the original's whole list, a soft label, costs the list's entropy plus the KL: ${sceneN(ep07D.soft_label_loss, 3)} = ${sceneN(ep07D.teacher_entropy, 3)} + ${sceneN(ep07D.kl_teacher_student, 3)}. That is distillation's loss.`, run: (ctx) => sceneFadeIn(ctx, ep07s7State.soft, 800) },
  ],
};

const ep07s8Rows = [
  ["distillation", "a teacher model (or its probabilities)", "the teacher's tokens, or its whole list"],
  ["SDFT", "the model itself, rewriting given answers", "its own rewritten answer"],
  ["OPD", "the student itself", "a teacher scoring every token it wrote"],
  ["OPSD", "the student itself", "itself as teacher, scoring each token"],
];
const ep07s8State = { rows: [] };

/** ep07-s8. */
export const ep07Scene8 = {
  id: "ep07-s8",
  title: "Learning from a teacher",
  kind: "film",
  setup: (ctx) => { stageAmbient(ctx, { seed: 709 }); ep07s8State.rows = ep07Table(ctx, ctx.root, ep07s8Rows, 140); },
  beats: [
    { caption: "Distillation trains a small student to copy a large teacher: on its text, or better, on its whole probability list, which says what else would have been fine.", run: (ctx) => sceneFadeIn(ctx, ep07s8State.rows[0], 800) },
    { caption: "SDFT has the model rewrite the training answers in its own words first, so learning them moves it less and it forgets less.", run: (ctx) => sceneFadeIn(ctx, ep07s8State.rows[1], 800) },
    { caption: "On-policy distillation (OPD) lets the student write, and the teacher grades each of its tokens. In OPSD the model is its own teacher.", run: async (ctx) => { await sceneFadeIn(ctx, ep07s8State.rows[2], 600); await sceneFadeIn(ctx, ep07s8State.rows[3], 600); } },
  ],
};

const ep07d2Options = [
  { id: "opd", label: "OPD", hint: "" },
  { id: "sft", label: "SFT", hint: "In SFT people write the answers. Here the small model writes them." },
  { id: "dist", label: "Distillation on the teacher's text", hint: "That trains on what the teacher wrote, not what the student writes." },
  { id: "rlhf", label: "RLHF", hint: "RLHF grades whole answers with a reward model, not each token with a teacher." },
];
const ep07d2State = { ask: null };

/** ep07-d2. */
export const ep07Decision2 = {
  id: "ep07-d2",
  title: "Which method?",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 710 });
    sceneText(ctx, ctx.root, "A small model writes answers to practice prompts.", 160, 150, { cls: "scene-label", size: 34 });
    sceneText(ctx, ctx.root, "A large model scores every token it wrote.", 160, 200, { cls: "scene-label", size: 34 });
    ep07d2State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: "Which method is this?",
      run: async (ctx) => {
        for (;;) {
          ep07d2State.ask.replaceChildren();
          const chosen = await ctx.ask({
            type: "choice", root: ep07d2State.ask, prompt: "Which method?", answer: "opd",
            options: ep07d2Options.map((o, i) => ({ id: o.id, label: o.label, x: 160 + (i % 2) * 650, y: 280 + Math.floor(i / 2) * 140, width: 620, height: 100 })),
          });
          if (chosen === "opd") return;
          ctx.hint(ep07d2Options.find((o) => o.id === chosen).hint, 4500);
          await ctx.wait(4500);
        }
      },
    },
    { caption: "On-policy distillation: the student learns on the text it actually produces, with the teacher's judgement on every token.", run: (ctx) => ctx.wait(600) },
  ],
};

const ep07s9State = { lines: [] };
const ep07s9Text = [
  ["instruction tuning", "SFT on instructions and answers in a chat template: base becomes instruct"],
  ["RLHF, step 1", "people rank pairs of answers"],
  ["RLHF, step 2", "a reward model learns to predict their rankings"],
  ["RLHF, step 3", "the model is trained to score well, with a KL leash to the original"],
];

/** ep07-s9. */
export const ep07Scene9 = {
  id: "ep07-s9",
  title: "Instruction tuning and RLHF",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 711 });
    ep07s9State.lines = ep07s9Text.map(([a, b], i) => {
      const g = ctx.el("g", { opacity: 0 });
      sceneText(ctx, g, a, 160, 160 + i * 110, { cls: "scene-label", size: 34, tone: i ? "teacher" : "student" });
      sceneText(ctx, g, b, 160, 205 + i * 110, { cls: "scene-label" });
      return g;
    });
  },
  beats: [
    { caption: "Instruction tuning is how a base model becomes an instruct model: SFT on many instructions and answers, written in its chat template.", run: (ctx) => sceneFadeIn(ctx, ep07s9State.lines[0], 800) },
    { caption: "RLHF goes further. People rank answers; a reward model learns their taste; the model is trained to please it, while a KL penalty stops it drifting too far.", run: async (ctx) => { for (const g of ep07s9State.lines.slice(1)) await sceneFadeIn(ctx, g, 500); } },
  ],
};

const ep07M = ep07F.merge;
const ep07s10State = { probes: null };

/** ep07-s10. */
export const ep07Scene10 = {
  id: "ep07-s10",
  title: "Merges",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 712 });
    sceneText(ctx, ctx.root, `original weights + ${ep07M.weight} × the step-${ep07M.from_step} change`, 120, 120, { cls: "scene-label", size: 32, tone: "change" });
    ep07s10State.probes = ep07Probes(ctx, ctx.root, ep07M.merged, 220);
  },
  beats: [
    { caption: "A model merge mixes weights directly, with no training. Here: the original Tiny plus half of the fine-tune's change.", run: (ctx) => ep07s10State.probes.grow() },
    { caption: `Rug ${scenePct(ep07M.merged[ep07Tiny.prompt].rug)}, mat ${scenePct(ep07M.merged[ep07Tiny.prompt].mat)}, and "the cat" back to sat ${scenePct(ep07M.merged["the cat"].sat)}: half the effect, half the damage. Real merges mix fine-tunes of the same base.`, run: (ctx) => ctx.wait(900) },
  ],
};

const ep07Ab = ep07F.abliteration;
const ep07s11State = { probes: null };

/** ep07-s11. */
export const ep07Scene11 = {
  id: "ep07-s11",
  title: "Abliteration",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 713 });
    sceneText(ctx, ctx.root, `remove the direction mat − rug from every layer's output`, 120, 120, { cls: "scene-label", size: 32, tone: "change" });
    ep07s11State.probes = ep07Probes(ctx, ctx.root, ep07Ab.after, 220);
  },
  beats: [
    { caption: "Abliteration edits weights to delete one direction from what the layers can write. Here, the direction that separates mat from rug.", run: (ctx) => ep07s11State.probes.grow() },
    { caption: `Tiny can no longer tell them apart: rug ${scenePct(ep07Ab.after[ep07Tiny.prompt].rug)}, mat ${scenePct(ep07Ab.after[ep07Tiny.prompt].mat)}. And "the cat" suffers: sat falls to ${scenePct(ep07Ab.after["the cat"].sat)}. Real abliteration removes a refusal direction.`, run: (ctx) => ctx.wait(900) },
  ],
};

const ep07d3Options = [
  { id: "less", label: "Refuses less; may slip a little elsewhere", hint: "" },
  { id: "smart", label: "Smarter at everything", hint: "Removing a direction adds no knowledge; it usually costs a little." },
  { id: "same", label: "Exactly the same model", hint: "Its weights were edited; behaviour changes." },
  { id: "new", label: "Trained on new data", hint: "Abliteration edits weights directly, with no training." },
];
const ep07d3State = { ask: null };

/** ep07-d3. */
export const ep07Decision3 = {
  id: "ep07-d3",
  title: "An abliterated model",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 714 });
    sceneText(ctx, ctx.root, "You download a model whose name ends in \"abliterated\".", 160, 150, { cls: "scene-label", size: 34 });
    ep07d3State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: "What should you expect of it, compared with the original?",
      run: async (ctx) => {
        for (;;) {
          ep07d3State.ask.replaceChildren();
          const chosen = await ctx.ask({
            type: "choice", root: ep07d3State.ask, prompt: "What to expect?", answer: "less",
            options: ep07d3Options.map((o, i) => ({ id: o.id, label: o.label, x: 160 + (i % 2) * 650, y: 240 + Math.floor(i / 2) * 140, width: 620, height: 100 })),
          });
          if (chosen === "less") return;
          ctx.hint(ep07d3Options.find((o) => o.id === chosen).hint, 4500);
          await ctx.wait(4500);
        }
      },
    },
    { caption: "Like Tiny losing mat-or-rug, it loses its refusals, and edits like this rarely come free.", run: (ctx) => ctx.wait(600) },
  ],
};
