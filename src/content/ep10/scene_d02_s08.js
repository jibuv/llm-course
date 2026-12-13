/**
 * scene_d02_s08.js — ep10-d2 "Fastest that fits", ep10-s6 "Reasoning models",
 * ep10-s7 "Embedding models" and ep10-s8 "Rerankers".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formatThousands } from "../../domain/format.js";
import { sceneText, sceneFadeIn, sceneN } from "../shared/scene_draw.js";
import { ep10F, ep10Moe, ep10Laptop } from "./ep10_world.js";

const ep10RoomGb = 24;
const ep10d2Options = [
  { id: "moe", label: `MoE ${ep10Moe.total_b}B, ${ep10Moe.active_b}B active · ${sceneN(ep10Moe.total_gb, 2)} GB`, hint: "" },
  { id: "dense30", label: `dense ${ep10Moe.total_b}B · ${sceneN(ep10Moe.total_gb, 2)} GB`, hint: `It fits, but every token reads all ${sceneN(ep10Moe.total_gb, 2)} GB: ${sceneN(ep10Laptop.dense30_tokens_per_s, 1)} tokens per second at most.` },
  { id: "dense8", label: `dense ${ep10Moe.dense8_b}B · ${sceneN(ep10Moe.dense8_gb, 2)} GB`, hint: `It fits and manages ${sceneN(ep10Laptop.dense8_tokens_per_s, 1)} tokens per second, but another choice is faster.` },
  { id: "dense70", label: `dense ${ep10Moe.dense70_b}B · ${sceneN(ep10Moe.dense70_gb, 2)} GB`, hint: `${sceneN(ep10Moe.dense70_gb, 2)} GB does not fit in ${ep10RoomGb} GB.` },
];
const ep10d2State = { ask: null };

/** ep10-d2. */
export const ep10Decision2 = {
  id: "ep10-d2",
  title: "Fastest that fits",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1007 });
    sceneText(ctx, ctx.root, `Laptop: ${ep10RoomGb} GB of unified memory, ${ep10Laptop.gb_per_s} GB/s. All at Q4_K_M.`, 160, 160, { cls: "scene-label", size: 38 });
    ep10d2State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: "Which model is the fastest one that fits in this laptop's memory?",
      run: async (ctx) => {
        for (;;) {
          ep10d2State.ask.replaceChildren();
          const chosen = await ctx.ask({
            type: "choice", root: ep10d2State.ask, prompt: "Fastest that fits?", answer: "moe",
            options: ep10d2Options.map((o, i) => ({ id: o.id, label: o.label, x: 160 + (i % 2) * 680, y: 260 + Math.floor(i / 2) * 140, width: 640, height: 110 })),
          });
          if (chosen === "moe") return;
          ctx.hint(ep10d2Options.find((o) => o.id === chosen).hint, 4500);
          await ctx.wait(4500);
        }
      },
    },
    { caption: `The MoE: ${sceneN(ep10Moe.total_gb, 2)} GB fits with room for the KV cache, and it reads only ${sceneN(ep10Moe.active_gb, 2)} GB a token: up to ${sceneN(ep10Laptop.moe_tokens_per_s, 1)} tokens per second.`, run: (ctx) => ctx.wait(600) },
  ],
};

const ep10T = ep10F.thinking;
const ep10s6State = { think: null, answer: null, sums: null };
const ep10s6Px = 1100 / (ep10T.thinking + ep10T.answer);

/** ep10-s6. */
export const ep10Scene6 = {
  id: "ep10-s6",
  title: "Reasoning models",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1008 });
    sceneText(ctx, ctx.root, "answer only", 160, 190, { cls: "scene-small", tone: "muted" });
    ctx.el("rect", { x: 160, y: 210, width: ep10T.answer * ep10s6Px, height: 44, rx: 8, style: "fill: var(--tone-label)" });
    sceneText(ctx, ctx.root, `${formatThousands(ep10T.answer)} tokens`, 180 + ep10T.answer * ep10s6Px, 242, { cls: "scene-small" });
    ep10s6State.think = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep10s6State.think, "reasoning model", 160, 340, { cls: "scene-small", tone: "muted" });
    ctx.el("rect", { x: 160, y: 360, width: ep10T.thinking * ep10s6Px, height: 44, rx: 8, style: "fill: rgba(251, 241, 220, 0.35)" }, ep10s6State.think);
    sceneText(ctx, ep10s6State.think, `${formatThousands(ep10T.thinking)} thinking tokens`, 180, 392, { cls: "scene-small" });
    ctx.el("rect", { x: 160 + ep10T.thinking * ep10s6Px, y: 360, width: ep10T.answer * ep10s6Px, height: 44, rx: 8, style: "fill: var(--tone-label)" }, ep10s6State.think);
    ep10s6State.sums = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep10s6State.sums, `${formatThousands(ep10T.answer)} ÷ ${sceneN(ep10T.tokens_per_s, 1)} = ${sceneN(ep10T.seconds_answer_only, 1)} s`, 160, 500, { cls: "scene-label", tone: "label" });
    sceneText(ctx, ep10s6State.sums, `(${formatThousands(ep10T.thinking)} + ${formatThousands(ep10T.answer)}) ÷ ${sceneN(ep10T.tokens_per_s, 1)} = ${sceneN(ep10T.seconds_with_thinking, 1)} s`, 160, 560, { cls: "scene-label", tone: "total" });
    sceneText(ctx, ep10s6State.sums, `at ${sceneN(ep10T.tokens_per_s, 1)} tokens per second, dense ${ep10Moe.dense8_b}B on the laptop · illustration, as of ${ep10F.as_of}`, 160, 620, { cls: "scene-small", tone: "muted" });
  },
  beats: [
    { caption: "A reasoning model writes thinking tokens first: a scratch pad where it works the problem through, before the answer you see. Its name often says Thinking.", run: (ctx) => sceneFadeIn(ctx, ep10s6State.think, 900) },
    { caption: `Thinking tokens cost time like any others. ${formatThousands(ep10T.answer)} answer tokens take ${sceneN(ep10T.seconds_answer_only, 1)} s; with ${formatThousands(ep10T.thinking)} thinking tokens first, ${sceneN(ep10T.seconds_with_thinking, 1)} s.`, run: (ctx) => sceneFadeIn(ctx, ep10s6State.sums, 900) },
    { caption: "Thinking often helps on hard problems: maths, code, puzzles. For a quick everyday question, a model that answers straight away may serve you better.", run: (ctx) => ctx.wait(900) },
  ],
};

const ep10Sen = ep10F.sentences;
const ep10s7State = { vecs: null, cos: null };

/** ep10-s7. */
export const ep10Scene7 = {
  id: "ep10-s7",
  title: "Embedding models",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1009 });
    ep10Sen.sentences.forEach((s, i) => sceneText(ctx, ctx.root, s, 160, 150 + i * 70, { cls: "scene-label", tone: "prompt" }));
    ep10s7State.vecs = ctx.el("g", { opacity: 0 });
    ep10Sen.vectors.forEach((v, i) => sceneText(ctx, ep10s7State.vecs, `→ [${v.map((x) => sceneN(x, 3)).join(", ")}]`, 620, 150 + i * 70, { cls: "scene-label", tone: "label" }));
    ep10s7State.cos = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep10s7State.cos, `cosine(first, second) = ${sceneN(ep10Sen.cosine_01, 3)}`, 160, 420, { cls: "scene-label", size: 34, tone: "active" });
    sceneText(ctx, ep10s7State.cos, `cosine(first, third) = ${sceneN(ep10Sen.cosine_02, 3)}`, 160, 480, { cls: "scene-label", size: 34, tone: "total" });
  },
  beats: [
    { caption: "Some models never chat. An embedding model reads a whole text and returns one vector: a list of numbers standing for its meaning.", run: (ctx) => ctx.wait(900) },
    { caption: "Tiny can fake one: average its word vectors, leaving out ‘the’ and the full stop. Each sentence becomes four numbers. Real ones use hundreds or thousands.", run: (ctx) => sceneFadeIn(ctx, ep10s7State.vecs, 900) },
    { caption: `Compare with cosine. The two sitting sentences score ${sceneN(ep10Sen.cosine_01, 3)}; the running one only ${sceneN(ep10Sen.cosine_02, 3)}. Close vectors, close meaning.`, run: (ctx) => sceneFadeIn(ctx, ep10s7State.cos, 900) },
  ],
};

const ep10s8State = { pair: null, out: null, note: null };

/** ep10-s8. */
export const ep10Scene8 = {
  id: "ep10-s8",
  title: "Rerankers",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1010 });
    ep10s8State.pair = ctx.el("g", { opacity: 0 });
    ctx.el("rect", { class: "ep10-card", x: 160, y: 140, width: 520, height: 110, rx: 16 }, ep10s8State.pair);
    sceneText(ctx, ep10s8State.pair, "question", 190, 205, { cls: "scene-label", tone: "prompt" });
    ctx.el("rect", { class: "ep10-card", x: 160, y: 300, width: 520, height: 180, rx: 16 }, ep10s8State.pair);
    sceneText(ctx, ep10s8State.pair, "one passage", 190, 400, { cls: "scene-label", tone: "prompt" });
    ctx.el("path", { class: "ep10-wire", d: "M680 195 C 760 195, 760 310, 820 310 M680 390 C 760 390, 760 310, 820 310" }, ep10s8State.pair);
    ctx.el("rect", { class: "ep10-card", x: 820, y: 260, width: 240, height: 100, rx: 16 }, ep10s8State.pair);
    sceneText(ctx, ep10s8State.pair, "reranker", 940, 322, { cls: "scene-label", anchor: "middle", tone: "label" });
    ep10s8State.out = ctx.el("g", { opacity: 0 });
    ctx.el("path", { class: "ep10-wire", d: "M1060 310 L 1180 310" }, ep10s8State.out);
    sceneText(ctx, ep10s8State.out, "one score", 1200, 320, { cls: "scene-label", tone: "active" });
    ep10s8State.note = sceneText(ctx, ctx.root, "runs once for every passage: careful, but slower", 160, 580, { cls: "scene-label", tone: "muted" });
    ep10s8State.note.setAttribute("opacity", "0");
  },
  beats: [
    { caption: "A reranker is a cousin of the embedding model. It reads a question and one passage together, side by side.", run: (ctx) => sceneFadeIn(ctx, ep10s8State.pair, 900) },
    { caption: "It returns a single score: how well this passage answers this question. Reading both at once is more careful than comparing two separate vectors.", run: (ctx) => sceneFadeIn(ctx, ep10s8State.out, 700) },
    { caption: "But it must run once for every passage. So embeddings sort many texts quickly, and a reranker puts the best few in order.", run: (ctx) => sceneFadeIn(ctx, ep10s8State.note, 700) },
  ],
};
