/**
 * scene_s01_s03.js — ep04-s1 "The Tower", ep04-s2 "Who matters?" and
 * ep04-s3 "Query, key, value" (the last "the"'s query by matrix multiplication).
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { fRow, fOp, fNum, fMatrix } from "../../domain/formula/formula_nodes.js";
import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneFadeIn, sceneN, sceneWord } from "../shared/scene_draw.js";
import { ep04F, ep04Words, ep04Xs, ep04Row } from "./ep04_world.js";

const ep04Layers = bibleFigures.ep06.kv.typical.layers;
const ep04s1State = { row: null, tower: null, ghosts: null };

/** ep04-s1. */
export const ep04Scene1 = {
  id: "ep04-s1",
  title: "The Tower",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 401 });
    ep04s1State.ghosts = ctx.el("g", { opacity: 0 });
    for (let i = 0; i < ep04Layers; i += 1) ctx.el("rect", { class: "ep04-floor", x: 1340, y: 540 - i * 14, width: 180, height: 10, rx: 3, style: "opacity: 0.5" }, ep04s1State.ghosts);
    sceneText(ctx, ep04s1State.ghosts, `typical 8B model: ${ep04Layers} floors`, 1430, 620, { cls: "scene-small", anchor: "middle" });
    sceneText(ctx, ep04s1State.ghosts, `Illustration, as of ${bibleFigures.as_of}`, 1430, 650, { cls: "scene-small", anchor: "middle", tone: "muted" });
    ep04s1State.tower = ctx.el("g");
    ctx.el("rect", { class: "ep04-floor", x: 120, y: 300, width: 1180, height: 200, rx: 24 }, ep04s1State.tower);
    sceneText(ctx, ep04s1State.tower, "Tiny: one floor", 140, 280, { cls: "scene-label" });
    ep04s1State.row = ctx.el("g", { opacity: 0 });
    ep04Row(ctx, ep04s1State.row, 400, { positions: false });
  },
  beats: [
    {
      caption: `${sceneWord(ep04Words.length, true)} tokens step into the Tower. Here they look at one another before Tiny makes its guess.`,
      run: (ctx) => sceneFadeIn(ctx, ep04s1State.row, 1200),
    },
    {
      caption: `Tiny's tower has one floor. A typical 8B model has ${ep04Layers}, and every floor does the same two things: attention, then an MLP.`,
      run: async (ctx) => {
        await ctx.animate(ep04s1State.tower, [{ opacity: 1 }, { opacity: 0.6 }, { opacity: 1 }], { duration: 900 });
        await sceneFadeIn(ctx, ep04s1State.ghosts, 1200);
      },
    },
  ],
};

const ep04s2State = { row: null, rings: null, note: null };

/** ep04-s2. */
export const ep04Scene2 = {
  id: "ep04-s2",
  title: "Who matters?",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 402 });
    ep04s2State.row = ep04Row(ctx, ctx.root, 430, { lastTone: "query" });
    sceneText(ctx, ctx.root, "?", ep04Xs[4] + 150, 445, { cls: "scene-big", tone: "query" });
    ep04s2State.rings = ctx.el("g", { opacity: 0 });
    for (const j of [2, 3]) ctx.el("ellipse", { cx: ep04Xs[j], cy: 448, rx: 104, ry: 74, class: "ep04-arc", style: "stroke: var(--tone-key)" }, ep04s2State.rings);
    ep04s2State.note = sceneText(ctx, ctx.root, "same vector as the first the: it knows nothing of what came before", ep04Xs[4], 250, { cls: "scene-small", anchor: "middle", tone: "query" });
    ep04s2State.note.setAttribute("opacity", "0");
  },
  beats: [
    {
      caption: "Tiny must guess what follows the last the. On its own, that the is the same vector as the first: it knows nothing of what came before.",
      run: (ctx) => sceneFadeIn(ctx, ep04s2State.note, 900),
    },
    {
      caption: "The clues are earlier, in sat and on. Attention lets each token take in information from the tokens before it, in proportions it works out itself.",
      run: (ctx) => sceneFadeIn(ctx, ep04s2State.rings, 900),
    },
  ],
};

const ep04s3W = ep04F.worked_score;
const ep04s3State = { f: null, roles: null };

/** ep04-s3. */
export const ep04Scene3 = {
  id: "ep04-s3",
  title: "Query, key, value",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 403 });
    ep04s3State.roles = ctx.el("g", { opacity: 0 });
    [["query", "what am I looking for?"], ["key", "what do I contain?"], ["value", "what do I pass on?"]].forEach(([t, d], i) => {
      sceneText(ctx, ep04s3State.roles, t, 200, 140 + i * 60, { cls: "scene-label", size: 34, tone: t });
      sceneText(ctx, ep04s3State.roles, d, 360, 140 + i * 60, { cls: "scene-label" });
    });
    const a = fMatrix([ep04s3W.a_query.map((v) => fNum(sceneN(v, 2)))], { id: "a" });
    const wq = fMatrix(ep04s3W.Wq.map((row, i) => row.map((v) => fNum(sceneN(v, 2), i === 3 ? { tone: "query" } : {}))), { id: "w" });
    const q = fMatrix([ep04s3W.q_before_rope.map((v) => fNum(sceneN(v, 2), { tone: "query" }))], { id: "q" });
    ep04s3State.f = formulaDraw(ctx, fRow([a, fOp("×", { id: "x" }), wq, fOp("=", { id: "eq" }), q]), { x: 200, y: 470, size: 36 });
    formulaHide(ep04s3State.f, ["a", "x", "w", "eq", "q"]);
  },
  beats: [
    {
      caption: "First each token's vector is normalised, then multiplied by three weight matrices. Out come three small vectors: a query, a key and a value.",
      run: (ctx) => formulaBuild(ctx, ep04s3State.f, ["a", "x", "w"], { each: 600 }),
    },
    { caption: "The query asks what the token is looking for. The key says what it contains. The value is what it passes on if chosen.", run: (ctx) => sceneFadeIn(ctx, ep04s3State.roles, 1000) },
    {
      caption: `For the last the in head 2: its vector is [${ep04s3W.a_query.map((v) => sceneN(v, 0)).join(", ")}], so its query is twice the last row of the matrix: [${ep04s3W.q_before_rope.map((v) => sceneN(v, 2)).join(", ")}].`,
      run: (ctx) => formulaBuild(ctx, ep04s3State.f, ["eq", "q"], { each: 700 }),
    },
  ],
};
