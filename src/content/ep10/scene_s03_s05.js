/**
 * scene_s03_s05.js — ep10-s3 "The model card", ep10-s4 "A mixture of experts"
 * and ep10-s5 "Total and active".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { fRow, fOp, fNum, fFrac, fSup, fVar } from "../../domain/formula/formula_nodes.js";
import { formatThousands } from "../../domain/format.js";
import { sceneText, sceneFadeIn, sceneN, scenePill } from "../shared/scene_draw.js";
import { ep10F, ep10Moe, ep10Laptop, ep10AsOf } from "./ep10_world.js";

const ep10Card = ep10F.card;
const ep10s3State = { head: null, rows: [], extra: null };
const ep10s3Rows = [
  ["total parameters", ep10Card.total_params],
  ["active parameters", ep10Card.active_params],
  ["experts", `${ep10Card.experts}, ${ep10Card.experts_per_token} used per token`],
  ["layers", String(ep10Card.layers)],
  ["context length", `${formatThousands(ep10Card.context)} tokens`],
  ["licence", ep10Card.licence],
];

/** ep10-s3. */
export const ep10Scene3 = {
  id: "ep10-s3",
  title: "The model card",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1004 });
    ep10s3State.head = ctx.el("g", { opacity: 0 });
    ctx.el("rect", { class: "ep10-card", x: 160, y: 90, width: 1280, height: 540, rx: 24 }, ep10s3State.head);
    sceneText(ctx, ep10s3State.head, "Hugging Face · model card", 210, 160, { cls: "scene-label", size: 36, tone: "label" });
    sceneText(ctx, ep10s3State.head, ep10F.name.replace(/-Q4_K_M\.gguf$/, ""), 210, 210, { cls: "scene-small", tone: "muted" });
    ep10s3State.rows = ep10s3Rows.map(([k, v], i) => {
      const g = ctx.el("g", { opacity: 0 });
      sceneText(ctx, g, k, 210, 290 + i * 52, { cls: "scene-label", tone: "muted" });
      sceneText(ctx, g, v, 620, 290 + i * 52, { cls: "scene-label", tone: i === 1 ? "active" : i === 0 ? "total" : "card" });
      return g;
    });
    ep10s3State.extra = sceneText(ctx, ctx.root, "also: the chat template, the training data, what it is meant for", 210, 600, { cls: "scene-small", tone: "label" });
    ep10s3State.extra.setAttribute("opacity", "0");
    ep10AsOf(ctx, ctx.root, 160, 670);
  },
  beats: [
    { caption: "Files like this live on Hugging Face, a website that hosts models. Every model there has a page of facts: its model card.", run: (ctx) => sceneFadeIn(ctx, ep10s3State.head, 900) },
    { caption: `The card fills in what the name rounds or leaves out: ${ep10Card.total_params} total, ${ep10Card.active_params} active, ${ep10Card.experts} experts with ${ep10Card.experts_per_token} working per token, and the context length.`, run: async (ctx) => { for (const r of ep10s3State.rows) await sceneFadeIn(ctx, r, 350); } },
    { caption: "It also gives the licence, the chat template and how the model was trained. Read the card before you trust the name.", run: (ctx) => sceneFadeIn(ctx, ep10s3State.extra, 700) },
  ],
};

const ep10R = ep10F.router;
const ep10s4State = { experts: [], scores: null, f: null, out: null };
const ep10ExY = (i) => 120 + i * 64;

/** ep10-s4. */
export const ep10Scene4 = {
  id: "ep10-s4",
  title: "A mixture of experts",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1005 });
    scenePill(ctx, ctx.root, "mat", 200, 380, { size: 34, tone: "prompt" });
    ctx.el("rect", { class: "ep10-card", x: 300, y: 345, width: 170, height: 70, rx: 14 });
    sceneText(ctx, ctx.root, "router", 385, 390, { cls: "scene-label", anchor: "middle", tone: "label" });
    ep10s4State.experts = ep10R.scores.map((s, i) => {
      ctx.el("path", { class: "ep10-wire", d: `M470 380 C 540 380, 540 ${ep10ExY(i) + 24}, 600 ${ep10ExY(i) + 24}` });
      const box = ctx.el("rect", { class: "ep10-expert", x: 600, y: ep10ExY(i), width: 220, height: 48, rx: 10 });
      sceneText(ctx, ctx.root, `expert ${i + 1}`, 710, ep10ExY(i) + 33, { cls: "scene-small", anchor: "middle" });
      return box;
    });
    ep10s4State.scores = ctx.el("g", { opacity: 0 });
    ep10R.scores.forEach((s, i) => sceneText(ctx, ep10s4State.scores, sceneN(s, 1), 840, ep10ExY(i) + 33, { cls: "scene-small", tone: "label" }));
    const [a, b] = ep10R.chosen.map((c) => ep10R.scores[c - 1]);
    const ePow = (v) => fSup(fVar("e"), fNum(sceneN(v, 1)));
    ep10s4State.f = formulaDraw(ctx, fRow([
      fFrac(ePow(a), fRow([ePow(a), fOp("+"), ePow(b)]), { id: "p" }), fOp("=", { id: "q" }), fNum(sceneN(ep10R.weights[0], 3), { id: "r", tone: "active" }),
    ]), { x: 960, y: 300, size: 40 });
    formulaHide(ep10s4State.f, ["p", "q", "r"]);
    ep10s4State.out = sceneText(ctx, ctx.root, `${sceneN(ep10R.weights[0], 3)} × expert ${ep10R.chosen[0]} + ${sceneN(ep10R.weights[1], 3)} × expert ${ep10R.chosen[1]}`, 960, 470, { cls: "scene-label", tone: "active" });
    ep10s4State.out.setAttribute("opacity", "0");
  },
  beats: [
    { caption: `In a mixture of experts the MLP is split into many smaller MLPs, the experts. A small router scores all ${ep10R.scores.length} of them for each token.`, run: (ctx) => sceneFadeIn(ctx, ep10s4State.scores, 900) },
    { caption: `Only the top two run: expert ${ep10R.chosen[0]} scored ${sceneN(ep10R.scores[ep10R.chosen[0] - 1], 1)} and expert ${ep10R.chosen[1]} scored ${sceneN(ep10R.scores[ep10R.chosen[1] - 1], 1)}. The other ${ep10R.scores.length - 2} are skipped, and that saves time.`, run: async (ctx) => { for (const c of ep10R.chosen) ep10s4State.experts[c - 1].setAttribute("class", "ep10-expert-on"); await ctx.wait(900); } },
    { caption: `A softmax over the two scores sets how much each counts: ${sceneN(ep10R.weights[0], 3)} and ${sceneN(ep10R.weights[1], 3)}. The token's output is that mix of the two experts.`, run: async (ctx) => { await formulaBuild(ctx, ep10s4State.f, ["p", "q", "r"], { each: 600 }); await sceneFadeIn(ctx, ep10s4State.out, 600); } },
  ],
};

const ep10M = ep10Moe;
const ep10s5State = { lines: [], ask: null, label: null, bars: [] };
const ep10s5Models = [
  { key: "moe_tokens_per_s", name: `MoE ${ep10M.total_b}B, ${ep10M.active_b}B active`, tone: "active" },
  { key: "dense30_tokens_per_s", name: `dense ${ep10M.total_b}B`, tone: "total" },
  { key: "dense8_tokens_per_s", name: `dense ${ep10M.dense8_b}B`, tone: "label" },
];

function ep10s5Show(i) {
  const row = ep10M.rows[i];
  const top = Math.max(...ep10s5Models.map((m) => row[m.key]));
  ep10s5State.label.textContent = `${row.machine}: ${row.gb_per_s} GB/s`;
  ep10s5Models.forEach((m, j) => {
    ep10s5State.bars[j].bar.setAttribute("width", Math.max(2, (row[m.key] / top) * 560));
    ep10s5State.bars[j].value.textContent = `${sceneN(row[m.key], 1)} tokens/s at most`;
  });
}

/** ep10-s5. */
export const ep10Scene5 = {
  id: "ep10-s5",
  title: "Total and active",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1006 });
    const bpw = sceneN(ep10M.bits_per_weight, 2);
    ep10s5State.lines = [
      [`memory: ${ep10M.total_b}B × ${bpw} ÷ 8 = ${sceneN(ep10M.total_gb, 2)} GB`, "total"],
      [`read for each token: ${ep10M.active_b}B × ${bpw} ÷ 8 = ${sceneN(ep10M.active_gb, 2)} GB`, "active"],
    ].map(([t, tone], i) => { const n = sceneText(ctx, ctx.root, t, 160, 110 + i * 54, { cls: "scene-label", size: 32, tone }); n.setAttribute("opacity", "0"); return n; });
    ep10s5State.label = sceneText(ctx, ctx.root, "", 160, 250, { cls: "scene-label", tone: "muted" });
    ep10s5State.bars = ep10s5Models.map((m, j) => {
      const y = 300 + j * 66;
      sceneText(ctx, ctx.root, m.name, 520, y + 9, { cls: "scene-small", anchor: "end", tone: m.tone });
      ctx.el("rect", { class: "scene-prob-track", x: 540, y: y - 16, width: 560, height: 32, rx: 8 });
      const bar = ctx.el("rect", { x: 540, y: y - 16, width: 2, height: 32, rx: 8, style: `fill: var(--tone-${m.tone})` });
      const value = sceneText(ctx, ctx.root, "", 1116, y + 9, { cls: "scene-small" });
      return { bar, value };
    });
    ep10AsOf(ctx, ctx.root, 160, 670);
    ep10s5State.ask = ctx.el("g");
    ep10s5Show(ep10M.rows.indexOf(ep10Laptop));
  },
  beats: [
    { caption: `Memory follows the total: all ${ep10M.total_b}B parameters must be loaded, ${sceneN(ep10M.total_gb, 2)} GB. But each token reads only the ${ep10M.active_b}B active ones: ${sceneN(ep10M.active_gb, 2)} GB.`, run: async (ctx) => { for (const l of ep10s5State.lines) await sceneFadeIn(ctx, l, 700); } },
    {
      caption: "Speed is limited by bandwidth ÷ the GB read for each token. Drag through all four machines and compare the three models.",
      run: async (ctx) => {
        const stops = ep10M.rows.map((r, i) => i);
        await ctx.ask({
          type: "slider", root: ep10s5State.ask, x1: 300, x2: 1100, y: 580, min: 0, max: stops.length - 1, step: 1, value: ep10M.rows.indexOf(ep10Laptop),
          stops: stops.map((i) => ({ value: i, label: `${ep10M.rows[i].gb_per_s} GB/s` })), answer: 0,
          format: (v) => `${ep10M.rows[v].gb_per_s} GB/s`,
          onChange: (v) => ep10s5Show(v),
          until: (v, visited) => stops.every((s) => visited.has(s)),
        });
      },
    },
    { caption: `On the laptop: MoE ${sceneN(ep10Laptop.moe_tokens_per_s, 1)} tokens per second, dense ${ep10M.total_b}B ${sceneN(ep10Laptop.dense30_tokens_per_s, 1)}, dense ${ep10M.dense8_b}B ${sceneN(ep10Laptop.dense8_tokens_per_s, 1)}. The memory of a ${ep10M.total_b}B, the speed of a ${ep10M.active_b}B.`, run: (ctx) => { ep10s5State.ask.replaceChildren(); ep10s5Show(ep10M.rows.indexOf(ep10Laptop)); return ctx.wait(900); } },
  ],
};
