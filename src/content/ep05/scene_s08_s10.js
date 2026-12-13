/**
 * scene_s08_s10.js — ep05-s8 "Repetition penalty", ep05-s9 "How surprised?"
 * (perplexity) and ep05-s10 "The settings together".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { fRow, fOp, fNum, fSup, fText, fFrac } from "../../domain/formula/formula_nodes.js";
import { sceneText, sceneFadeIn, sceneN, scenePct } from "../shared/scene_draw.js";
import { ep05F } from "./ep05_world.js";

const ep05R = ep05F.repetition;
const ep05s8State = { f: null, after: null };

/** ep05-s8. */
export const ep05Scene8 = {
  id: "ep05-s8",
  title: "Repetition penalty",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 511 });
    sceneText(ctx, ctx.root, ep05F.second_prompt.replace(ep05R.token, `[${ep05R.token}]`), 200, 130, { cls: "scene-token", size: 40 });
    ep05s8State.f = formulaDraw(ctx, fRow([fText(`logit(${ep05R.token})`), fOp("="), fFrac(fNum(sceneN(ep05R.logit_before, 2), { tone: "logit" }), fNum(String(ep05R.penalty))), fOp("="), fNum(sceneN(ep05R.logit_after, 2), { tone: "logit" })], { id: "f" }), { x: 200, y: 300, size: 44 });
    formulaHide(ep05s8State.f, ["f"]);
    ep05s8State.after = sceneText(ctx, ctx.root, `p(${ep05R.token}): ${scenePct(ep05R.prob_before)} → ${scenePct(ep05R.prob_after)}`, 200, 440, { cls: "scene-label", size: 36, tone: "prob" });
    ep05s8State.after.setAttribute("opacity", "0");
  },
  beats: [
    {
      caption: `${ep05R.token[0].toUpperCase()}${ep05R.token.slice(1)} is already in the text. A repetition penalty of ${ep05R.penalty} divides the logit of every token already used: ${sceneN(ep05R.logit_before, 2)} ÷ ${ep05R.penalty} = ${sceneN(ep05R.logit_after, 2)}.`,
      run: (ctx) => formulaBuild(ctx, ep05s8State.f, ["f"], { each: 900 }),
    },
    {
      caption: `Its probability falls from ${scenePct(ep05R.prob_before)} to ${scenePct(ep05R.prob_after)}. A negative logit is multiplied instead, so it falls too. Too strong a penalty bans the words a sentence needs.`,
      run: (ctx) => sceneFadeIn(ctx, ep05s8State.after, 800),
    },
  ],
};

const ep05PP = ep05F.perplexity;
const ep05s9State = { rows: [], f: null, pair: null };

/** ep05-s9. */
export const ep05Scene9 = {
  id: "ep05-s9",
  title: "How surprised?",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 512 });
    sceneText(ctx, ctx.root, "next token", 300, 110, { cls: "scene-small", anchor: "end" });
    sceneText(ctx, ctx.root, "Tiny's p", 470, 110, { cls: "scene-small", anchor: "end", tone: "prob" });
    sceneText(ctx, ctx.root, "−ln p", 640, 110, { cls: "scene-small", anchor: "end", tone: "logit" });
    ep05s9State.rows = ep05PP.steps.map((s, i) => {
      const g = ctx.el("g", { opacity: 0 });
      sceneText(ctx, g, s.token === "." ? "full stop" : s.token, 300, 160 + i * 52, { cls: "scene-label", anchor: "end" });
      sceneText(ctx, g, sceneN(s.prob, 3), 470, 160 + i * 52, { cls: "scene-label", anchor: "end", tone: "prob" });
      sceneText(ctx, g, sceneN(s.neg_log, 3), 640, 160 + i * 52, { cls: "scene-label", anchor: "end", tone: "logit" });
      return g;
    });
    ep05s9State.f = formulaDraw(ctx, fRow([fText("perplexity"), fOp("="), fSup(fText("e"), fText("mean −ln p")), fOp("="), fSup(fText("e"), fNum(sceneN(ep05PP.mean_neg_log, 3))), fOp("="), fNum(sceneN(ep05PP.perplexity, 2), { tone: "right" })], { id: "f" }), { x: 760, y: 260, size: 40 });
    formulaHide(ep05s9State.f, ["f"]);
    ep05s9State.pair = sceneText(ctx, ctx.root, `word-pair counts: ${sceneN(ep05PP.bigram, 3)}`, 760, 380, { cls: "scene-label", tone: "muted" });
    ep05s9State.pair.setAttribute("opacity", "0");
  },
  beats: [
    {
      caption: `How surprised is Tiny by a whole sentence? Read "${ep05PP.sentence}" one token at a time and take −ln of the probability Tiny gave each.`,
      run: async (ctx) => { for (const g of ep05s9State.rows) await sceneFadeIn(ctx, g, 300); },
    },
    {
      caption: `Average them, ${sceneN(ep05PP.mean_neg_log, 3)}, and raise e to that: the perplexity, ${sceneN(ep05PP.perplexity, 2)}. Tiny is as unsure as if it were choosing among ${sceneN(ep05PP.perplexity, 2)} equal options.`,
      run: (ctx) => formulaBuild(ctx, ep05s9State.f, ["f"], { each: 1000 }),
    },
    {
      caption: `Lower is better. Counting word pairs scores ${sceneN(ep05PP.bigram, 3)} on the same sentence: Tiny predicts it better.`,
      run: (ctx) => sceneFadeIn(ctx, ep05s9State.pair, 800),
    },
  ],
};

const ep05s10State = { lines: [] };
const ep05s10Text = [
  ["greedy", "always the top token: no wheel at all"],
  ["temperature", "sharpens or flattens the wheel"],
  ["top-k, top-p, min-p", "remove slices before the spin"],
  ["repetition penalty", "pushes down tokens already used"],
  ["seed", "fixes the spins, so a reply can be repeated"],
];

/** ep05-s10. */
export const ep05Scene10 = {
  id: "ep05-s10",
  title: "The settings together",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 513 });
    ep05s10State.lines = ep05s10Text.map(([a, b], i) => {
      const g = ctx.el("g", { opacity: 0 });
      sceneText(ctx, g, a, 560, 160 + i * 80, { cls: "scene-label", size: 34, anchor: "end", tone: "prob" });
      sceneText(ctx, g, b, 600, 160 + i * 80, { cls: "scene-label", size: 30 });
      return g;
    });
  },
  beats: [
    { caption: "These settings work as a chain: each changes the wheel the next one sees, so the order in which a program applies them matters.", run: async (ctx) => { for (const g of ep05s10State.lines) await sceneFadeIn(ctx, g, 400); } },
    { caption: "Tiny writes mat, or now and then rug. The reply joins the text, and the words move on to the Scroll.", run: (ctx) => ctx.wait(900) },
  ],
};
