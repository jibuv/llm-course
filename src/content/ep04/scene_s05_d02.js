/**
 * scene_s05_d02.js — ep04-s5 "Scores" (the query against every key, ÷ √d,
 * worked for "sat") and ep04-d2 "The score for on" (the learner's turn).
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { fRow, fVar, fOp, fNum, fFrac, fSqrt, fText, fParen } from "../../domain/formula/formula_nodes.js";
import { sceneText, sceneFadeIn, sceneN } from "../shared/scene_draw.js";
import { ep04F, ep04Fw, ep04Xs, ep04Row } from "./ep04_world.js";

const ep04s5W = ep04F.worked_score;
const ep04H2 = ep04Fw.heads[1];
const ep04s5State = { f: null, worked: null, scores: [] };

/**
 * A number in brackets when it is negative, for a worked product.
 *
 * @returns {Object} A formula node.
 */
function ep04Num(v, tone) {
  const n = fNum(sceneN(v, 2), tone ? { tone } : undefined);
  return v < 0 ? fParen(n) : n;
}

/** ep04-s5. */
export const ep04Scene5 = {
  id: "ep04-s5",
  title: "Scores",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 406 });
    ep04s5State.f = formulaDraw(ctx, fRow([fText("score"), fOp("="), fFrac(fRow([fVar("q", { tone: "query" }), fOp("·"), fVar("k", { tone: "key" })]), fSqrt(fVar("d")))], { id: "f" }), { x: 200, y: 160, size: 42 });
    formulaHide(ep04s5State.f, ["f"]);
    ep04s5State.worked = formulaDraw(ctx, fRow([
      ep04Num(ep04s5W.q[0], "query"), fOp("×"), ep04Num(ep04s5W.k[0], "key"), fOp("+"), ep04Num(ep04s5W.q[1], "query"), fOp("×"), ep04Num(ep04s5W.k[1], "key"),
      fOp("="), fNum(sceneN(ep04s5W.products[0], 2)), fOp("+"), fNum(sceneN(ep04s5W.products[1], 2)), fOp("="), fNum(sceneN(ep04s5W.dot, 2)),
      fText(" ÷ √2"), fOp("="), fNum(sceneN(ep04s5W.score, 2), { tone: "right" })], { id: "w" }), { x: 200, y: 280, size: 34 });
    formulaHide(ep04s5State.worked, ["w"]);
    ep04Row(ctx, ctx.root, 540, { lastTone: "query" });
    ep04s5State.scores = ep04H2.scores_last.map((s, j) => {
      const t = sceneText(ctx, ctx.root, sceneN(s, 2), ep04Xs[j], 440, { cls: "scene-big", anchor: "middle", size: 44, tone: "key" });
      t.setAttribute("opacity", "0");
      return t;
    });
  },
  beats: [
    {
      caption: "To decide where to look, the query is compared with every key by a dot product. A large result means a good match.",
      run: (ctx) => formulaBuild(ctx, ep04s5State.f, ["f"], { each: 900 }),
    },
    {
      caption: `For sat, in head 2: ${sceneN(ep04s5W.products[0], 2)} + ${sceneN(ep04s5W.products[1], 2)} = ${sceneN(ep04s5W.dot, 2)}. Divided by √2, the score is ${sceneN(ep04s5W.score, 2)}.`,
      run: async (ctx) => { await formulaBuild(ctx, ep04s5State.worked, ["w"], { each: 900 }); await sceneFadeIn(ctx, ep04s5State.scores[2], 600); },
    },
    {
      caption: "Dividing by the square root of the vectors' size, here 2, stops scores growing just because vectors are longer. Here are all five.",
      run: async (ctx) => { for (const t of ep04s5State.scores) await sceneFadeIn(ctx, t, 300); },
    },
  ],
};

const ep04d2Q = ep04s5W.q;
const ep04d2K = ep04H2.k[3];
const ep04d2P = [Number((ep04d2Q[0] * ep04d2K[0]).toFixed(2)), Number((ep04d2Q[1] * ep04d2K[1]).toFixed(2))];
const ep04d2Dot = Number((ep04d2P[0] + ep04d2P[1]).toFixed(2));
const ep04d2Options = [
  { id: "right", value: ep04d2Dot / Math.SQRT2, hint: "" },
  { id: "noscale", value: ep04d2Dot, hint: "That is the dot product. Now divide it by √2." },
  { id: "half", value: ep04d2Dot / 2, hint: "That divides by 2. The scale is the square root of 2." },
  { id: "one", value: ep04d2P[0] / Math.SQRT2, hint: "That uses only the first product. Add both, then divide." },
];
const ep04d2State = { ask: null };

/** ep04-d2. */
export const ep04Decision2 = {
  id: "ep04-d2",
  title: "The score for on",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 407 });
    sceneText(ctx, ctx.root, `query of the last the: [${ep04d2Q.map((v) => sceneN(v, 2)).join(", ")}]`, 200, 150, { cls: "scene-label", size: 34, tone: "query" });
    sceneText(ctx, ctx.root, `key of on: [${ep04d2K.map((v) => sceneN(v, 2)).join(", ")}]`, 200, 210, { cls: "scene-label", size: 34, tone: "key" });
    ep04d2State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: "Your turn: the score of the last the against on, in head 2. Multiply pair by pair, add, then divide by √2.",
      run: async (ctx) => {
        const order = [ep04d2Options[1], ep04d2Options[3], ep04d2Options[0], ep04d2Options[2]];
        for (;;) {
          ep04d2State.ask.replaceChildren();
          const chosen = await ctx.ask({
            type: "choice", root: ep04d2State.ask, prompt: "The score?", answer: "right",
            options: order.map((o, i) => ({ id: o.id, label: sceneN(o.value, 2), x: 200 + (i % 2) * 420, y: 280 + Math.floor(i / 2) * 130, width: 380, height: 100 })),
          });
          if (chosen === "right") return;
          ctx.hint(ep04d2Options.find((o) => o.id === chosen).hint, 4500);
          await ctx.wait(4500);
        }
      },
    },
    { caption: `${sceneN(ep04d2P[0], 2)} + ${sceneN(ep04d2P[1], 2)} = ${sceneN(ep04d2Dot, 2)}; ÷ √2 = ${sceneN(ep04d2Dot / Math.SQRT2, 2)}. A fair match, but well below sat's ${sceneN(ep04s5W.score, 2)}.`, run: (ctx) => ctx.wait(600) },
  ],
};
