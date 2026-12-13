/**
 * scene_s04_s06.js — ep11-s4 "Why it missed", ep11-d2 "Fix the search",
 * ep11-s5 "Chunking" and ep11-s6 "Retrieval-augmented generation".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { fRow, fOp, fNum, fFrac, fText } from "../../domain/formula/formula_nodes.js";
import { sceneText, sceneFadeIn, sceneN, scenePill, scenePillWidth } from "../shared/scene_draw.js";
import { ep11F, ep11Vectors, ep11Window, ep11Bars, ep11Box, ep11Choose } from "./ep11_world.js";

const ep11Cw = ep11F.cosine_worked;
const ep11CatRow = ep11Cw.rows[0];
const ep11DogRow = ep11Cw.rows[1];
const ep11Gap = ep11CatRow.cosine - ep11DogRow.cosine;
const ep11s4State = { f1: null, f2: null };

function ep11CosFormula(ctx, row, y, tone) {
  return formulaDraw(ctx, fRow([
    fText(row.words[0], { id: "a", tone }), fOp("=", { id: "b" }),
    fFrac(fNum(sceneN(row.dot, 4)), fRow([fNum(sceneN(row.len_query, 4)), fOp("×"), fNum(sceneN(row.len_chunk, 4))]), { id: "c" }),
    fOp("=", { id: "d" }), fNum(sceneN(row.cosine, 3), { id: "e", tone }),
  ]), { x: 160, y, size: 38 });
}

/** ep11-s4. */
export const ep11Scene4 = {
  id: "ep11-s4",
  title: "Why it missed",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1105 });
    ep11Bars(ctx, ctx.root, ep11Cw.query, 200, 260, { scale: 160, label: "query", values: true, tone: "query" });
    ep11Bars(ctx, ctx.root, ep11CatRow.vector, 640, 260, { scale: 160, label: "cat sentence", values: true, places: 3 });
    ep11Bars(ctx, ctx.root, ep11DogRow.vector, 1080, 260, { scale: 160, label: "dog sentence", values: true, places: 3, tone: "doc" });
    sceneText(ctx, ctx.root, "cos = dot product ÷ (length × length)", 160, 400, { cls: "scene-label", tone: "muted" });
    ep11s4State.f1 = ep11CosFormula(ctx, ep11CatRow, 490, "query");
    ep11s4State.f2 = ep11CosFormula(ctx, ep11DogRow, 610, "doc");
    formulaHide(ep11s4State.f1, ["a", "b", "c", "d", "e"]);
    formulaHide(ep11s4State.f2, ["a", "b", "c", "d", "e"]);
  },
  beats: [
    { caption: `Why did cat win? Cat brings ${sceneN(ep11Vectors.cat[1], 1)} of place, which the query wants. Dog brings ${sceneN(ep11Vectors.dog[2], 1)} of action, which it hardly wants.`, run: (ctx) => ctx.wait(1200) },
    { caption: `Cosine is the dot product divided by both lengths: ${sceneN(ep11CatRow.dot, 4)} ÷ (${sceneN(ep11CatRow.len_query, 4)} × ${sceneN(ep11CatRow.len_chunk, 4)}) = ${sceneN(ep11CatRow.cosine, 3)} for the cat sentence.`, run: (ctx) => formulaBuild(ctx, ep11s4State.f1, ["a", "b", "c", "d", "e"], { each: 500 }) },
    { caption: `For the dog sentence, ${sceneN(ep11DogRow.cosine, 3)}. A gap of ${sceneN(ep11Gap, 3)} decides which sentence the model gets to read.`, run: (ctx) => formulaBuild(ctx, ep11s4State.f2, ["a", "b", "c", "d", "e"], { each: 500 }) },
  ],
};

const ep11Top3 = ep11F.retrieval.ranked.slice(0, 3);
const ep11Hits = (chunk) => ep11F.keywords.find((k) => k.chunk === chunk).hits;
const ep11QueryWords = ep11F.retrieval.query.split(" ");
const ep11d2Options = [
  { id: "check", label: "fetch the top 3, then check them again", hint: "" },
  { id: "bigger", label: "answer with a bigger model", hint: "A bigger model handed the cat sentence still reads about the cat." },
  { id: "top1", label: "fetch only the single best chunk", hint: "That is what went wrong: the single best by cosine was the cat sentence." },
  { id: "cool", label: "lower the temperature", hint: "Temperature acts after the model reads. The wrong chunk arrived before that." },
];
const ep11d2State = { ask: null, hits: null };

/** ep11-d2. */
export const ep11Decision2 = {
  id: "ep11-d2",
  title: "Fix the search",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1106 });
    ep11d2State.hits = ctx.el("g", { opacity: 0 });
    ep11Top3.forEach((row, i) => {
      sceneText(ctx, ctx.root, `${i + 1}. ${row.chunk}   ${sceneN(row.cosine, 3)}`, 160, 120 + i * 52, { cls: "scene-label", tone: i === 1 ? "doc" : "muted" });
      sceneText(ctx, ep11d2State.hits, `contains ${ep11Hits(row.chunk)} of "${ep11QueryWords.join("\", \"")}"`, 1000, 120 + i * 52, { cls: "scene-label", tone: ep11Hits(row.chunk) === 2 ? "right" : "query" });
    });
    ep11d2State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: "The right sentence was close behind. How do you make the search hand it over?",
      run: (ctx) => ep11Choose(ctx, ep11d2State.ask, "Fix the search", "check", ep11d2Options, (i) => ({ x: 160 + (i % 2) * 660, y: 320 + Math.floor(i / 2) * 140, width: 620, height: 110 })),
    },
    { caption: `Among the top 3, only the dog sentence contains both "${ep11QueryWords[0]}" and "${ep11QueryWords[1]}". A word check like this, or a reranker, fixes the order.`, run: (ctx) => sceneFadeIn(ctx, ep11d2State.hits, 900) },
  ],
};

const ep11Chunks = ep11F.chunking;
const ep11Sizes = ep11Chunks.rows.map((r) => r.size);
const ep11s5State = { ask: null, pieces: null, best: null };

function ep11s5Show(ctx, size) {
  const row = ep11Chunks.rows.find((r) => r.size === size);
  ep11s5State.pieces.replaceChildren();
  let x = 160;
  let y = 200;
  row.cut.forEach((piece) => {
    const w = scenePillWidth(piece, 22);
    if (x + w > 1460) { x = 160; y += 62; }
    scenePill(ctx, ep11s5State.pieces, piece, x + w / 2, y, { size: 22, tone: piece === row.best ? "query" : "doc" });
    x += w + 14;
  });
  ep11s5State.best.textContent = `${size} tokens a chunk: ${row.pieces} chunks · best match "${row.best}", cosine ${sceneN(row.cosine, 3)}`;
}

/** ep11-s5. */
export const ep11Scene5 = {
  id: "ep11-s5",
  title: "Chunking",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1107 });
    sceneText(ctx, ctx.root, `Tiny's eight different sentences as one text of ${ep11Chunks.tokens} tokens`, 160, 120, { cls: "scene-label", tone: "muted" });
    ep11s5State.pieces = ctx.el("g");
    ep11s5State.best = sceneText(ctx, ctx.root, "", 160, 520, { cls: "scene-label", tone: "query" });
    ep11s5State.ask = ctx.el("g");
    ep11s5Show(ctx, ep11Sizes[ep11Sizes.length - 1]);
  },
  beats: [
    {
      caption: "Long documents are cut into pieces before storing: chunking. Try all three chunk sizes and watch which piece matches \"dog rug\" best.",
      run: (ctx) => ctx.ask({
        type: "slider", root: ep11s5State.ask, x1: 300, x2: 1100, y: 620, min: ep11Sizes[0], max: ep11Sizes[ep11Sizes.length - 1], step: 1, value: ep11Sizes[ep11Sizes.length - 1],
        stops: ep11Sizes.map((v) => ({ value: v, label: `${v} tokens` })), answer: ep11Sizes[0],
        format: (v) => `${v} tokens`,
        onChange: (v) => { if (ep11Sizes.includes(v)) ep11s5Show(ctx, v); },
        until: (v, visited) => ep11Sizes.every((s) => visited.has(s)),
      }),
    },
    { caption: `Cut into ${ep11Chunks.rows[1].size}s, "${ep11Chunks.rows[1].best}" scores a perfect ${sceneN(ep11Chunks.rows[1].cosine, 3)}. It is the end of one sentence glued to the start of another.`, run: (ctx) => { ep11s5State.ask.replaceChildren(); ep11s5Show(ctx, ep11Chunks.rows[1].size); return ctx.wait(900); } },
    { caption: "A chunk that cuts across meaning can match well and say nothing. Cut along sentences or paragraphs, often with a little overlap.", run: (ctx) => ctx.wait(900) },
  ],
};

const ep11s6State = { first: null, second: null, window: null };

/** ep11-s6. */
export const ep11Scene6 = {
  id: "ep11-s6",
  title: "Retrieval-augmented generation",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1108 });
    ep11s6State.first = ctx.el("g", { opacity: 0 });
    [["question", 230, "query"], ["query vector", 610, "query"], ["vector database", 990, "draft"], ["top chunks", 1370, "doc"]].forEach(([label, x, tone], i) => {
      ep11Box(ctx, ep11s6State.first, label, x, 200, 300, tone);
      if (i < 3) ctx.el("line", { class: "ep11-link", x1: x + 150, y1: 200, x2: x + 230, y2: 200 }, ep11s6State.first);
    });
    ep11s6State.second = ctx.el("g", { opacity: 0 });
    ctx.el("line", { class: "ep11-link", x1: 1370, y1: 240, x2: 1370, y2: 340 }, ep11s6State.second);
    [["prompt: chunks + question", 1220, "doc"], ["model", 780, "prompt"], ["answer", 420, "right"]].forEach(([label, x, tone], i) => {
      ep11Box(ctx, ep11s6State.second, label, x, 380, i === 0 ? 420 : 260, tone);
      if (i < 2) ctx.el("line", { class: "ep11-link", x1: x - (i === 0 ? 210 : 130), y1: 380, x2: x - (i === 0 ? 310 : 230), y2: 380 }, ep11s6State.second);
    });
    ep11s6State.window = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep11s6State.window, `Tiny's window: ${ep11Window.tokens} tokens · one chunk: ${ep11Window.chunk_tokens} tokens`, 160, 560, { cls: "scene-label", tone: "wrong" });
  },
  beats: [
    { caption: "Put together, this is retrieval-augmented generation, RAG. The question becomes a vector, and the vector database returns the nearest chunks.", run: (ctx) => sceneFadeIn(ctx, ep11s6State.first, 1000) },
    { caption: "The chunks are pasted into the prompt above the question, and the model answers from them. Its weights never change.", run: (ctx) => sceneFadeIn(ctx, ep11s6State.second, 1000) },
    { caption: `One catch: Tiny's window holds ${ep11Window.tokens} tokens and a chunk is ${ep11Window.chunk_tokens}. Real context windows hold thousands of tokens, so several chunks fit.`, run: (ctx) => sceneFadeIn(ctx, ep11s6State.window, 800) },
  ],
};
