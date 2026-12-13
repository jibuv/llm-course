/**
 * scene_s04_s07.js — ep06-s4 "The KV cache" (Tiny's own keys and values,
 * kept), ep06-s5 "The cost of attention", ep06-d2 "Double the prompt",
 * ep06-s6 "How big is the cache?" and ep06-s7 "Reading fast, writing slow".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { fRow, fOp, fNum, fFrac, fVar, fParen, fText } from "../../domain/formula/formula_nodes.js";
import { formatThousands } from "../../domain/format.js";
import { sceneText, sceneFadeIn, sceneN, sceneWord } from "../shared/scene_draw.js";
import { ep06F, ep06Tiny, ep06Heads } from "./ep06_world.js";

const ep06KV = ep06F.kv;
const ep06s4Words = ep06Tiny.prompt.split(" ");
const ep06s4State = { rows: [], note: null };

/** ep06-s4. */
export const ep06Scene4 = {
  id: "ep06-s4",
  title: "The KV cache",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 605 });
    ["key, head 1", "value, head 1", "key, head 2", "value, head 2"].forEach((t, j) => sceneText(ctx, ctx.root, t, 420 + j * 260, 110, { cls: "scene-small", anchor: "middle", tone: j % 2 ? "rose" : "cache" }));
    ep06s4State.rows = ep06s4Words.map((w, i) => {
      const g = ctx.el("g", { opacity: 0 });
      const y = 160 + i * 70;
      sceneText(ctx, g, w, 250, y + 10, { cls: "scene-token", size: 28, anchor: "end" });
      [ep06Heads[0].k[i], ep06Heads[0].v[i], ep06Heads[1].k[i], ep06Heads[1].v[i]].forEach((vec, j) => {
        ctx.el("rect", { class: "ep06-cell", x: 320 + j * 260, y: y - 24, width: 200, height: 48, rx: 10 }, g);
        sceneText(ctx, g, vec.map((x) => sceneN(x, 2)).join("  "), 420 + j * 260, y + 9, { cls: "scene-small", anchor: "middle" });
      });
      return g;
    });
    ep06s4State.note = sceneText(ctx, ctx.root, `${ep06KV.tiny_per_token} numbers a token, ${ep06KV.tiny_prompt} for the prompt`, 320, 540, { cls: "scene-label", tone: "cache" });
    ep06s4State.note.setAttribute("opacity", "0");
  },
  beats: [
    {
      caption: "To write the next token, Tiny needs every earlier token's key and value. Thanks to the causal mask, those never change once made.",
      run: async (ctx) => { for (const g of ep06s4State.rows) await sceneFadeIn(ctx, g, 350); },
    },
    {
      caption: `So they are kept, not recomputed: the KV cache. Tiny's holds ${ep06KV.tiny_per_token} numbers a token, ${ep06KV.tiny_prompt} for the prompt. A new token adds only its own.`,
      run: (ctx) => sceneFadeIn(ctx, ep06s4State.note, 800),
    },
  ],
};

const ep06Cost = ep06F.attention_cost.rows;
const ep06s5State = { f: null, bars: [] };

/** ep06-s5. */
export const ep06Scene5 = {
  id: "ep06-s5",
  title: "The cost of attention",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 606 });
    ep06s5State.f = formulaDraw(ctx, fRow([fText("scores"), fOp("="), fNum("1"), fOp("+"), fNum("2"), fOp("+"), fText("…"), fOp("+"), fVar("n"), fOp("="),
      fFrac(fRow([fVar("n"), fParen(fRow([fVar("n"), fOp("+"), fNum("1")]))]), fNum("2"))], { id: "f" }), { x: 160, y: 150, size: 42 });
    formulaHide(ep06s5State.f, ["f"]);
    const max = ep06Cost[ep06Cost.length - 1].scores;
    ep06s5State.bars = ep06Cost.map((r, i) => {
      const g = ctx.el("g", { opacity: 0 });
      const y = 270 + i * 76;
      sceneText(ctx, g, `${formatThousands(r.tokens)} tokens`, 380, y + 10, { cls: "scene-label", anchor: "end" });
      ctx.el("rect", { class: "ep06-bar", x: 400, y: y - 20, width: Math.max(3, (r.scores / max) * 900), height: 40, rx: 8 }, g);
      sceneText(ctx, g, formatThousands(r.scores), 420 + Math.max(3, (r.scores / max) * 900), y + 10, { cls: "scene-label" });
      return g;
    });
  },
  beats: [
    {
      caption: "Reading a prompt, the first token scores 1 key, the second 2, and so on: n tokens make n(n + 1) ÷ 2 attention scores, per head, per layer.",
      run: (ctx) => formulaBuild(ctx, ep06s5State.f, ["f"], { each: 900 }),
    },
    {
      caption: `For Tiny's ${ep06Cost[0].tokens} tokens: ${ep06Cost[0].scores}. For ${formatThousands(ep06Cost[3].tokens)}: ${formatThousands(ep06Cost[3].scores)}. The work grows with the square of the length.`,
      run: async (ctx) => { for (const g of ep06s5State.bars) await sceneFadeIn(ctx, g, 400); },
    },
  ],
};

const ep06d2A = ep06Cost[3];
const ep06d2B = ep06Cost[4];
const ep06d2Options = [
  { id: "four", label: "about 4 times", hint: "" },
  { id: "two", label: "twice", hint: "Each token now scores twice as many keys, and there are twice as many tokens." },
  { id: "eight", label: "8 times", hint: "Twice the tokens, each with twice the keys: 2 × 2." },
  { id: "same", label: "the same", hint: "More tokens always mean more scores." },
];
const ep06d2State = { ask: null };

/** ep06-d2. */
export const ep06Decision2 = {
  id: "ep06-d2",
  title: "Double the prompt",
  kind: "decision",
  setup: (ctx) => { stageAmbient(ctx, { seed: 607 }); ep06d2State.ask = ctx.el("g"); },
  beats: [
    {
      caption: `A prompt grows from ${formatThousands(ep06d2A.tokens)} to ${formatThousands(ep06d2B.tokens)} tokens. How much more attention work does reading it take?`,
      run: async (ctx) => {
        for (;;) {
          ep06d2State.ask.replaceChildren();
          const chosen = await ctx.ask({
            type: "choice", root: ep06d2State.ask, prompt: "How much more?", answer: "four",
            options: ep06d2Options.map((o, i) => ({ id: o.id, label: o.label, x: 160 + (i % 2) * 650, y: 220 + Math.floor(i / 2) * 140, width: 600, height: 100 })),
          });
          if (chosen === "four") return;
          ctx.hint(ep06d2Options.find((o) => o.id === chosen).hint, 4500);
          await ctx.wait(4500);
        }
      },
    },
    { caption: `${formatThousands(ep06d2B.scores)} ÷ ${formatThousands(ep06d2A.scores)} = ${sceneN(ep06d2B.scores / ep06d2A.scores, 2)}. Double the context, four times the attention.`, run: (ctx) => ctx.wait(600) },
  ],
};

const ep06Typ = ep06KV.typical;
const ep06s6State = { f: null, rows: [] };

/** ep06-s6. */
export const ep06Scene6 = {
  id: "ep06-s6",
  title: "How big is the cache?",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 608 });
    sceneText(ctx, ctx.root, `Illustration, as of ${ep06F.chat.as_of}: a typical 8B model`, 160, 100, { cls: "scene-small", tone: "muted" });
    ep06s6State.f = formulaDraw(ctx, fRow([fNum("2"), fOp("×"), fNum(ep06Typ.layers), fText("\u00a0layers"), fOp("×"), fNum(ep06Typ.kv_heads), fText("\u00a0KV heads"), fOp("×"), fNum(ep06Typ.head_dim), fOp("×"), fNum(ep06Typ.kv_bytes), fText("\u00a0bytes"), fOp("="),
      fNum(formatThousands(ep06KV.typical_bytes_per_token), { tone: "cache" }), fText("\u00a0bytes a token")], { id: "f" }), { x: 160, y: 190, size: 34 });
    formulaHide(ep06s6State.f, ["f"]);
    ep06s6State.rows = ep06KV.by_context.map((r, i) => {
      const g = ctx.el("g", { opacity: 0 });
      sceneText(ctx, g, `${formatThousands(r.tokens)} tokens`, 420, 310 + i * 70, { cls: "scene-label", anchor: "end" });
      sceneText(ctx, g, `${sceneN(r.gib, 1)} GiB`, 480, 310 + i * 70, { cls: "scene-label", size: 34, tone: "cache" });
      sceneText(ctx, g, `without GQA: ${sceneN(r.gib_without_gqa, 1)} GiB`, 760, 310 + i * 70, { cls: "scene-label", tone: "cost" });
      return g;
    });
  },
  beats: [
    { caption: `In a real model every layer and every KV head keeps a key and a value per token: ${formatThousands(ep06KV.typical_bytes_per_token)} bytes, ${ep06KV.typical_kib_per_token} KiB, per token.`, run: (ctx) => formulaBuild(ctx, ep06s6State.f, ["f"], { each: 1000 }) },
    {
      caption: `${formatThousands(ep06KV.by_context[1].tokens)} tokens need ${sceneN(ep06KV.by_context[1].gib, 1)} GiB; ${formatThousands(ep06KV.by_context[3].tokens)} need ${sceneN(ep06KV.by_context[3].gib, 1)} GiB, on top of the model itself.`,
      run: async (ctx) => { for (const g of ep06s6State.rows) await sceneFadeIn(ctx, g, 400); },
    },
    { caption: `Grouped-query attention (GQA) lets ${ep06Typ.query_heads / ep06Typ.kv_heads} query heads share one key and value head: ${ep06Typ.kv_heads} KV heads instead of ${ep06Typ.query_heads}, a cache ${sceneWord(ep06Typ.query_heads / ep06Typ.kv_heads)} times smaller.`, run: (ctx) => ctx.wait(900) },
  ],
};

const ep06Sp = ep06F.speed;
const ep06Ch = ep06F.chat;
const ep06s7State = { read: null, write: null };

/** ep06-s7. */
export const ep06Scene7 = {
  id: "ep06-s7",
  title: "Reading fast, writing slow",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 609 });
    sceneText(ctx, ctx.root, `Illustration, as of ${ep06Sp.as_of}`, 160, 100, { cls: "scene-small", tone: "muted" });
    ep06s7State.read = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep06s7State.read, `reading the prompt: ${formatThousands(ep06Sp.speeds.prompt_tokens_per_s)} tokens/s, all at once`, 160, 220, { cls: "scene-label", size: 34, tone: "edge" });
    sceneText(ctx, ep06s7State.read, `${formatThousands(ep06Sp.prompt_tokens)} tokens ÷ ${formatThousands(ep06Sp.speeds.prompt_tokens_per_s)} = ${sceneN(ep06Sp.time_to_first_token_s, 1)} s before the first word: the time to first token`, 160, 280, { cls: "scene-label" });
    ep06s7State.write = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep06s7State.write, `writing the reply: ${ep06Sp.speeds.generation_tokens_per_s} tokens/s, one at a time`, 160, 400, { cls: "scene-label", size: 34, tone: "cost" });
    sceneText(ctx, ep06s7State.write, `${ep06Ch.reply_tokens} tokens ÷ ${ep06Sp.speeds.generation_tokens_per_s} = ${sceneN(ep06Ch.reply_seconds, 1)} s`, 160, 460, { cls: "scene-label" });
  },
  beats: [
    { caption: `Prompt processing reads every prompt token at once, in parallel: here ${formatThousands(ep06Sp.speeds.prompt_tokens_per_s)} tokens a second. ${formatThousands(ep06Sp.prompt_tokens)} tokens take ${sceneN(ep06Sp.time_to_first_token_s, 1)} seconds.`, run: (ctx) => sceneFadeIn(ctx, ep06s7State.read, 900) },
    { caption: `Generation must go one token at a time, each waiting for the last: ${ep06Sp.speeds.generation_tokens_per_s} a second. A ${ep06Ch.reply_tokens}-token reply takes ${sceneN(ep06Ch.reply_seconds, 1)} seconds.`, run: (ctx) => sceneFadeIn(ctx, ep06s7State.write, 900) },
  ],
};
