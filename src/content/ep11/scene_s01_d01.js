/**
 * scene_s01_d01.js — ep11-s1 "The Harbour", ep11-s2 "Questions into vectors",
 * ep11-s3 "Nearest neighbour" and ep11-d1 "Who got it wrong?".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { sceneText, sceneFadeIn, sceneN, scenePct, sceneProbBars } from "../shared/scene_draw.js";
import { ep11F, ep11Vectors, ep11Bars, ep11Card, ep11Choose } from "./ep11_world.js";

const ep11Guess = ep11F.guess;
const ep11s1State = { bars: null, note: null };

/** ep11-s1. */
export const ep11Scene1 = {
  id: "ep11-s1",
  title: "The Harbour",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1101 });
    sceneText(ctx, ctx.root, `${ep11Guess.prompt} …`, 160, 170, { cls: "scene-label", size: 44, tone: "prompt" });
    ep11s1State.bars = sceneProbBars(ctx, ctx.root, ep11Guess.top.slice(0, 2).map((t) => ({ label: t.token, p: t.p })), { x: 300, y: 300, width: 460, step: 70, tone: "query" });
    const words = ep11Guess.note.split(" ");
    ep11s1State.note = ep11Card(ctx, ctx.root, [`${words[0]}`, words.slice(1).join(" ")], 1040, 240, 440, { tone: "doc", size: 34 });
  },
  beats: [
    { caption: `Ask Tiny: ${ep11Guess.prompt} … It says ${ep11Guess.top[0].token}, ${scenePct(ep11Guess.top[0].p)}, because its training sentences said mat most often.`, run: (ctx) => ep11s1State.bars.grow(1000) },
    { caption: "But today's note says rug. Tiny cannot read it: everything Tiny knows was frozen into its weights during training.", run: (ctx) => sceneFadeIn(ctx, ep11s1State.note, 900) },
    { caption: "The Harbour is where a model meets documents, tools and other programs. None of them changes a single weight.", run: (ctx) => ctx.wait(900) },
  ],
};

const ep11Ret = ep11F.retrieval;
const ep11Top = ep11Ret.ranked[0];
const ep11Words = ep11Ret.query.split(" ");
const ep11Avg = (a, b, i) => `(${sceneN(a[i], 1)} + ${sceneN(b[i], 1)}) ÷ 2 = ${sceneN(ep11Ret.query_vector[i], 2)}`;
const ep11s2State = { words: null, query: null, chunk: null };

/** ep11-s2. */
export const ep11Scene2 = {
  id: "ep11-s2",
  title: "Questions into vectors",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1102 });
    sceneText(ctx, ctx.root, `query: "${ep11Ret.query}"`, 160, 120, { cls: "scene-label", size: 36, tone: "query" });
    ep11s2State.words = ctx.el("g", { opacity: 0 });
    ep11Bars(ctx, ep11s2State.words, ep11Vectors[ep11Words[0]], 180, 400, { scale: 160, label: ep11Words[0], values: true, places: 1 });
    sceneText(ctx, ep11s2State.words, "+", 375, 380, { cls: "scene-big", anchor: "middle", size: 50 });
    ep11Bars(ctx, ep11s2State.words, ep11Vectors[ep11Words[1]], 430, 400, { scale: 160, label: ep11Words[1], values: true, places: 1 });
    ep11s2State.query = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep11s2State.query, "÷ 2 =", 680, 380, { cls: "scene-label", anchor: "middle", size: 40 });
    ep11Bars(ctx, ep11s2State.query, ep11Ret.query_vector, 760, 400, { scale: 160, label: "query", values: true, tone: "query" });
    ["animal", "place", "action", "grammar"].forEach((dim, i) => sceneText(ctx, ep11s2State.query, `${dim}: ${ep11Avg(ep11Vectors[ep11Words[0]], ep11Vectors[ep11Words[1]], i)}`, 160 + (i % 2) * 520, 540 + Math.floor(i / 2) * 50, { cls: "scene-label", tone: "muted" }));
    ep11s2State.chunk = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep11s2State.chunk, `"${ep11Top.chunk}"`, 1310, 160, { cls: "scene-small", anchor: "middle", tone: "doc" });
    ep11Bars(ctx, ep11s2State.chunk, ep11Top.vector, 1240, 400, { scale: 160, label: "a chunk", values: true, places: 3, tone: "doc" });
  },
  beats: [
    { caption: "To search by meaning, turn the question into a vector. Take the embeddings of dog and rug from the Splitter.", run: (ctx) => sceneFadeIn(ctx, ep11s2State.words, 900) },
    { caption: `Average them number by number: animal ${ep11Avg(ep11Vectors[ep11Words[0]], ep11Vectors[ep11Words[1]], 0)}. The query vector is [${ep11Ret.query_vector.map((v) => sceneN(v, 2)).join(", ")}].`, run: (ctx) => sceneFadeIn(ctx, ep11s2State.query, 900) },
    { caption: "Every stored sentence, called a chunk, gets the same treatment. 'the' and '.' are left out: every sentence has them, so they say nothing.", run: (ctx) => sceneFadeIn(ctx, ep11s2State.chunk, 900) },
  ],
};

const ep11s3State = { rows: [], bars: [] };

/** ep11-s3. */
export const ep11Scene3 = {
  id: "ep11-s3",
  title: "Nearest neighbour",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1103 });
    sceneText(ctx, ctx.root, `cosine similarity with "${ep11Ret.query}"`, 160, 110, { cls: "scene-label", tone: "muted" });
    ep11s3State.bars = ep11Ret.ranked.map((row, i) => {
      const y = 170 + i * 60;
      const tone = i === 0 ? "query" : i === 1 ? "doc" : "muted";
      sceneText(ctx, ctx.root, row.chunk, 160, y + 9, { cls: "scene-label", tone });
      ctx.el("rect", { class: "ep11-track", x: 620, y: y - 15, width: 600, height: 30, rx: 8 });
      const bar = ctx.el("rect", { x: 620, y: y - 15, width: 0, height: 30, rx: 8, style: `fill: var(--tone-${i < 2 ? tone : "draft"})` });
      const value = sceneText(ctx, ctx.root, sceneN(row.cosine, 3), 1240, y + 9, { cls: "scene-label", tone });
      value.setAttribute("opacity", "0");
      return { bar, value, w: row.cosine * 600 };
    });
  },
  beats: [
    {
      caption: "Compare the query with every chunk by cosine similarity, then rank them. The closest chunks are its nearest neighbours.",
      run: async (ctx) => {
        for (const b of ep11s3State.bars) {
          await ctx.animate(b.bar, [{ width: "0px" }, { width: `${b.w}px` }], { duration: 260, easing: "ease-out" });
          b.bar.setAttribute("width", b.w);
          b.value.setAttribute("opacity", "1");
        }
      },
    },
    { caption: `A vector database stores millions of chunk vectors and finds the nearest neighbours fast. Top here: ${ep11Top.chunk.replace(" .", "")}, ${sceneN(ep11Top.cosine, 3)}.`, run: (ctx) => ctx.wait(900) },
    { caption: `The dog sentence, the one that answers the question, comes second at ${sceneN(ep11Ret.ranked[1].cosine, 3)}. The search hands over only its top chunk.`, run: (ctx) => ctx.wait(900) },
  ],
};

const ep11d1Options = [
  { id: "search", label: "the search", hint: "" },
  { id: "model", label: "the model", hint: "It answered from what it was handed. Give it the cat sentence and it can only talk about the cat." },
  { id: "temp", label: "the temperature", hint: "Sampling picks among the model's guesses. The wrong sentence arrived before any sampling." },
  { id: "note", label: "the note", hint: "The note was right: the dog sat on the rug. It was simply never fetched." },
];
const ep11d1State = { ask: null };

/** ep11-d1. */
export const ep11Decision1 = {
  id: "ep11-d1",
  title: "Who got it wrong?",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1104 });
    ep11Card(ctx, ctx.root, ["question: where did the dog sit today?", `handed over: ${ep11Top.chunk}`, "reply: talks about the cat"], 160, 110, 1280, { shown: true, tone: "query" });
    ep11d1State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: "The model's reply is about the wrong animal. Which part of the set-up got it wrong?",
      run: (ctx) => ep11Choose(ctx, ep11d1State.ask, "Who got it wrong?", "search", ep11d1Options, (i) => ({ x: 160 + i * 330, y: 360, width: 300, height: 100 })),
    },
    { caption: `The search ranked the cat sentence first, ${sceneN(ep11Top.cosine, 3)} against ${sceneN(ep11Ret.ranked[1].cosine, 3)}. Blaming the model for a retrieval miss is a common mistake.`, run: (ctx) => ctx.wait(600) },
  ],
};
