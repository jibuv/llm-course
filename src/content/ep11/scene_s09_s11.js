/**
 * scene_s09_s11.js — ep11-s9 "Grammar", ep11-d4 "After the mask",
 * ep11-s10 "Speculative decoding" and ep11-s11 "Checking the draft".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { fRow, fOp, fNum, fFrac, fText, fParen } from "../../domain/formula/formula_nodes.js";
import { sceneText, sceneFadeIn, sceneN, scenePct, scenePill } from "../shared/scene_draw.js";
import { ep11F, ep11Card, ep11Choose } from "./ep11_world.js";

const ep11G = ep11F.grammar;
const ep11Mat = ep11G.rows.find((r) => r.token === ep11G.allowed[0]);
const ep11Rug = ep11G.rows.find((r) => r.token === ep11G.allowed[1]);
const ep11Sat = ep11G.rows.find((r) => r.token === "sat");
const ep11BarW = 560;
const ep11s9State = { rows: [], rule: null, f: null };

/** ep11-s9. */
export const ep11Scene9 = {
  id: "ep11-s9",
  title: "Grammar",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1112 });
    sceneText(ctx, ctx.root, `"${ep11G.prompt} …" at temperature ${ep11G.temperature}`, 160, 100, { cls: "scene-label", tone: "prompt" });
    ep11s9State.rows = ep11G.rows.map((row, i) => {
      const y = 160 + i * 46;
      const g = ctx.el("g", {});
      sceneText(ctx, g, row.token, 280, y + 8, { cls: "scene-label", anchor: "end", tone: row.allowed ? "query" : "paper" });
      ctx.el("rect", { class: "ep11-track", x: 300, y: y - 14, width: ep11BarW, height: 28, rx: 7 }, g);
      const bar = ctx.el("rect", { x: 300, y: y - 14, width: Math.max(2, row.p * ep11BarW), height: 28, rx: 7, style: `fill: var(--tone-${row.allowed ? "query" : "draft"})` }, g);
      const value = sceneText(ctx, g, sceneN(row.p, 3), 880, y + 8, { cls: "scene-label" });
      return { row, g, bar, value };
    });
    ep11s9State.rule = ep11Card(ctx, ctx.root, ["grammar", ep11G.rule.replace("sentence = ", "")], 1020, 140, 500, { tone: "tool", size: 24 });
    ep11s9State.f = formulaDraw(ctx, fRow([
      fText(ep11Mat.token, { id: "a", tone: "query" }), fOp("=", { id: "b" }),
      fFrac(fNum(sceneN(ep11Mat.p, 3)), fRow([fNum(sceneN(ep11Mat.p, 3)), fOp("+"), fNum(sceneN(ep11Rug.p, 3))]), { id: "c" }),
      fOp("=", { id: "d" }), fNum(sceneN(ep11Mat.after, 3), { id: "e", tone: "query" }),
    ]), { x: 1000, y: 420, size: 38 });
    formulaHide(ep11s9State.f, ["a", "b", "c", "d", "e"]);
  },
  beats: [
    { caption: `Make Tiny run hot, temperature ${ep11G.temperature}. After "${ep11G.prompt}", ${ep11Mat.token} gets ${scenePct(ep11Mat.p)}, and even sat gets ${scenePct(ep11Sat.p)}.`, run: (ctx) => ctx.wait(1200) },
    {
      caption: "A grammar lists what may come next. Ours says a sentence ends: the · place · full stop. So only a place word fits here.",
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep11s9State.rule, 700);
        await Promise.all(ep11s9State.rows.filter((r) => !r.row.allowed).map(async (r) => {
          await ctx.animate(r.g, [{ opacity: 1 }, { opacity: 0.25 }], { duration: 700 });
          r.g.style.opacity = "0.25";
          r.bar.setAttribute("width", 2);
          r.value.textContent = "0";
        }));
      },
    },
    {
      caption: `Every other token is set to 0, and the survivors are rescaled to add up to 1: ${sceneN(ep11Mat.p, 3)} ÷ ${sceneN(ep11G.kept, 3)} = ${sceneN(ep11Mat.after, 3)}.`,
      run: async (ctx) => {
        await formulaBuild(ctx, ep11s9State.f, ["a", "b", "c", "d", "e"], { each: 450 });
        for (const r of ep11s9State.rows.filter((x) => x.row.allowed)) {
          const w = r.row.after * ep11BarW;
          await ctx.animate(r.bar, [{ width: `${r.row.p * ep11BarW}px` }, { width: `${w}px` }], { duration: 700, easing: "ease-out" });
          r.bar.setAttribute("width", w);
          r.value.textContent = sceneN(r.row.after, 3);
        }
      },
    },
    { caption: "This is structured output. Real grammars force valid JSON or a fixed list of answers, so a program can always read the reply.", run: (ctx) => ctx.wait(900) },
  ],
};

const ep11d4Options = [
  { id: "right", label: sceneN(ep11Rug.after, 3), hint: "" },
  { id: "same", label: sceneN(ep11Rug.p, 3), hint: "That is rug before the mask. The survivors must add up to 1 again." },
  { id: "plus", label: sceneN(ep11Rug.p + ep11Sat.p, 3), hint: "Sat's share is not handed to rug. Both survivors are divided by what is left." },
  { id: "flip", label: sceneN(1 - ep11Mat.p, 3), hint: `That is 1 minus mat's old share. Divide rug's ${sceneN(ep11Rug.p, 3)} by ${sceneN(ep11G.kept, 3)}.` },
];
const ep11d4State = { ask: null };

/** ep11-d4. */
export const ep11Decision4 = {
  id: "ep11-d4",
  title: "After the mask",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1113 });
    sceneText(ctx, ctx.root, `before the mask: ${ep11Mat.token} ${sceneN(ep11Mat.p, 3)} · ${ep11Rug.token} ${sceneN(ep11Rug.p, 3)} · all others 0 after it`, 160, 160, { cls: "scene-label", size: 34 });
    ep11d4State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: `Mat became ${sceneN(ep11Mat.after, 3)}. What is rug's probability after the mask?`,
      run: (ctx) => ep11Choose(ctx, ep11d4State.ask, "Rug after the mask?", "right", ep11d4Options, (i) => ({ x: 160 + i * 330, y: 300, width: 300, height: 100 })),
    },
    { caption: `${sceneN(ep11Rug.p, 3)} ÷ ${sceneN(ep11G.kept, 3)} = ${sceneN(ep11Rug.after, 3)}, and ${sceneN(ep11Mat.after, 3)} + ${sceneN(ep11Rug.after, 3)} = 1. The same softmax rescaling as ever, over fewer tokens.`, run: (ctx) => ctx.wait(600) },
  ],
};

const ep11Spec = ep11F.speculative;
const ep11Exp = ep11F.expected;
const ep11s10State = { draft: null, check: null };

/** ep11-s10. */
export const ep11Scene10 = {
  id: "ep11-s10",
  title: "Speculative decoding",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1114 });
    scenePill(ctx, ctx.root, ep11Spec.prompt, 300, 300, { size: 36, tone: "prompt" });
    ep11s10State.draft = ctx.el("g", { opacity: 0 });
    ep11s10State.check = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep11s10State.draft, "draft: trigram table", 560, 200, { cls: "scene-label", tone: "draft" });
    sceneText(ctx, ep11s10State.check, "Tiny, one pass", 560, 440, { cls: "scene-label", tone: "query" });
    ep11Spec.draft.forEach((d, i) => {
      const x = 650 + i * 240;
      scenePill(ctx, ep11s10State.draft, d.token, x, 300, { size: 36, tone: "draft" });
      sceneText(ctx, ep11s10State.draft, `q = ${sceneN(d.q, 3)}`, x, 370, { cls: "scene-small", anchor: "middle", tone: "draft" });
      sceneText(ctx, ep11s10State.check, `p = ${sceneN(d.p, 3)}`, x, 500, { cls: "scene-label", anchor: "middle", tone: "query" });
    });
  },
  beats: [
    { caption: "A big model reads all its weights for every single token. Speculative decoding lets a cheap draft model guess several tokens first.", run: (ctx) => ctx.wait(1000) },
    { caption: `Our draft model is the trigram count table from the Overlook. After "${ep11Spec.prompt}" it guesses ${ep11Spec.draft.map((d) => d.token).join(", ")}.`, run: (ctx) => sceneFadeIn(ctx, ep11s10State.draft, 900) },
    { caption: "Tiny then checks all three guesses in a single pass: one pass scores every position at once, just like reading a prompt.", run: (ctx) => sceneFadeIn(ctx, ep11s10State.check, 900) },
  ],
};

const ep11Last = ep11Spec.draft[ep11Spec.draft.length - 1];
const ep11s11State = { table: null, f: null, sums: null };

/** ep11-s11. */
export const ep11Scene11 = {
  id: "ep11-s11",
  title: "Checking the draft",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1115 });
    ep11s11State.f = formulaDraw(ctx, fRow([
      fText("accept", { id: "a" }), fOp("=", { id: "b" }), fText("min", { id: "c" }),
      fParen(fRow([fNum(1), fOp(","), fFrac(fText("p", { tone: "query" }), fText("q", { tone: "draft" }))]), "(", { id: "d" }),
    ]), { x: 160, y: 130, size: 40 });
    formulaHide(ep11s11State.f, ["a", "b", "c", "d"]);
    ep11s11State.table = ctx.el("g", { opacity: 0 });
    ["token", "q", "p", "accept"].forEach((h, j) => sceneText(ctx, ep11s11State.table, h, 160 + j * 200, 260, { cls: "scene-small", tone: "muted" }));
    ep11Spec.draft.forEach((d, i) => {
      [d.token, sceneN(d.q, 3), sceneN(d.p, 3), sceneN(d.accept, 3)].forEach((v, j) => sceneText(ctx, ep11s11State.table, v, 160 + j * 200, 310 + i * 50, { cls: "scene-label", tone: ["prompt", "draft", "query", "right"][j] }));
    });
    ep11s11State.sums = ctx.el("g", { opacity: 0 });
    const a = ep11Exp.accept;
    const pre = ep11Exp.prefix_probabilities;
    sceneText(ctx, ep11s11State.sums, `all three kept: ${a.map((x) => sceneN(x, 3)).join(" × ")} = ${sceneN(pre[2], 3)}`, 160, 500, { cls: "scene-label", tone: "right" });
    sceneText(ctx, ep11s11State.sums, `tokens per check: 1 + ${pre.map((x) => sceneN(x, 3)).join(" + ")} = ${sceneN(ep11Exp.per_check, 3)}`, 160, 560, { cls: "scene-label", tone: "query" });
  },
  beats: [
    { caption: `Each guess is kept with probability min(1, p ÷ q): p is Tiny's, q the draft's. For ${ep11Last.token}: ${sceneN(ep11Last.p, 3)} ÷ ${sceneN(ep11Last.q, 3)} = ${sceneN(ep11Last.accept, 3)}.`, run: async (ctx) => { await formulaBuild(ctx, ep11s11State.f, ["a", "b", "c", "d"], { each: 400 }); await sceneFadeIn(ctx, ep11s11State.table, 800); } },
    { caption: `All three survive with probability ${sceneN(ep11Exp.prefix_probabilities[2], 3)}. At the first rejection, Tiny writes its own token there and the later guesses are thrown away.`, run: (ctx) => sceneFadeIn(ctx, ep11s11State.sums, 800) },
    { caption: `So one check yields ${sceneN(ep11Exp.per_check, 3)} tokens on average instead of 1, and the text follows exactly the probabilities Tiny alone would give.`, run: (ctx) => ctx.wait(900) },
    { caption: "MTP, multi-token prediction, trains extra heads that guess the tokens after the next one, so a model can be its own draft.", run: (ctx) => ctx.wait(900) },
  ],
};
