/**
 * scene_s06_s07.js — ep04-s6 "Where to look" (softmax into attention weights,
 * beams, the causal mask) and ep04-s7 "Gather the values" (the weighted sum,
 * then softmax(QKᵀ/√d) V).
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { fRow, fVar, fOp, fNum, fFrac, fSqrt, fText, fParen, fSup, fMatrix } from "../../domain/formula/formula_nodes.js";
import { sceneText, sceneFadeIn, sceneN, scenePct } from "../shared/scene_draw.js";
import { ep04Fw, ep04Words, ep04Xs, ep04Row, ep04Beam, ep04Plane, ep04Arrow } from "./ep04_world.js";

const ep04s6H2 = ep04Fw.heads[1];
const ep04Order = ep04s6H2.weights_last.map((w, j) => [w, j]).sort((a, b) => b[0] - a[0]);
const ep04s6State = { weights: [], beams: null, grid: null, row: null };

/** ep04-s6. */
export const ep04Scene6 = {
  id: "ep04-s6",
  title: "Where to look",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 408 });
    ep04s6State.beams = ctx.el("g", { opacity: 0 });
    ep04s6H2.weights_last.forEach((w, j) => ep04Beam(ctx, ep04s6State.beams, j, w, 560));
    ep04s6State.row = ctx.el("g");
    ep04Row(ctx, ep04s6State.row, 560, { lastTone: "query" });
    ep04s6State.weights = ep04s6H2.weights_last.map((w, j) => {
      const t = sceneText(ctx, ctx.root, sceneN(w, 3), ep04Xs[j], 662, { cls: "scene-label", anchor: "middle", tone: "right" });
      t.setAttribute("opacity", "0");
      return t;
    });
    ep04s6State.grid = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep04s6State.grid, "head 2: who each token looks at", 440, 100, { cls: "scene-label" });
    ep04Words.forEach((w, i) => {
      sceneText(ctx, ep04s6State.grid, w, 430, 186 + i * 60, { cls: "scene-small", anchor: "end" });
      sceneText(ctx, ep04s6State.grid, w, 480 + i * 110 + 50, 150, { cls: "scene-small", anchor: "middle" });
      ep04Words.forEach((_, j) => {
        const x = 480 + j * 110;
        const y = 158 + i * 60;
        if (j > i) {
          ctx.el("rect", { x, y: y + 4, width: 100, height: 50, rx: 8, style: "fill: rgba(255, 79, 109, 0.18)" }, ep04s6State.grid);
          sceneText(ctx, ep04s6State.grid, "hidden", x + 50, y + 36, { cls: "scene-small", anchor: "middle", tone: "wrong" });
        } else {
          const w2 = ep04s6H2.weights_all[i][j];
          ctx.el("rect", { x, y: y + 4, width: 100, height: 50, rx: 8, style: `fill: rgba(255, 244, 214, ${0.08 + 0.6 * w2})` }, ep04s6State.grid);
          sceneText(ctx, ep04s6State.grid, sceneN(w2, 2), x + 50, y + 36, { cls: "scene-small", anchor: "middle", tone: w2 > 0.5 ? "deep" : "prompt" });
        }
      });
    });
  },
  beats: [
    {
      caption: "Softmax turns the five scores into attention weights that add up to 1: how much of each token to take in.",
      run: async (ctx) => { for (const t of ep04s6State.weights) await sceneFadeIn(ctx, t, 300); },
    },
    {
      caption: `Head 2 puts ${scenePct(ep04Order[0][0])} of its attention on ${ep04Words[ep04Order[0][1]]}, ${scenePct(ep04Order[1][0])} on ${ep04Words[ep04Order[1][1]]}, and almost none anywhere else.`,
      run: (ctx) => sceneFadeIn(ctx, ep04s6State.beams, 1400),
    },
    {
      caption: "A token may only look back, never ahead: the causal mask hides every later token. A model that predicts the next word must not peek at it.",
      run: async (ctx) => {
        await Promise.all([ep04s6State.beams, ep04s6State.row, ...ep04s6State.weights].map((n) => ctx.animate(n, [{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: "forwards" })));
        [ep04s6State.beams, ep04s6State.row, ...ep04s6State.weights].forEach((n) => { n.style.opacity = "0"; });
        await sceneFadeIn(ctx, ep04s6State.grid, 900);
      },
    },
  ],
};

const ep04Z = ep04Fw.z_last.slice(2, 4);
const ep04s7State = { sum: null, plane: null, z: null, full: null };

/** ep04-s7. */
export const ep04Scene7 = {
  id: "ep04-s7",
  title: "Gather the values",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 409 });
    const terms = [fVar("z"), fOp("=")];
    ep04s6H2.weights_last.forEach((w, j) => {
      if (j) terms.push(fOp("+"));
      terms.push(fNum(sceneN(w, 3), { tone: "right" }), fMatrix([ep04s6H2.v[j].map((v) => fNum(sceneN(v, 2), { tone: "value" }))]));
    });
    ep04s7State.sum = formulaDraw(ctx, fRow(terms, { id: "s" }), { x: 90, y: 150, size: 25 });
    formulaHide(ep04s7State.sum, ["s"]);
    ep04s7State.z = formulaDraw(ctx, fRow([fOp("="), fMatrix([ep04Z.map((v) => fNum(sceneN(v, 2), { tone: "value" }))])], { id: "z" }), { x: 1160, y: 240, size: 34 });
    formulaHide(ep04s7State.z, ["z"]);
    ep04s7State.plane = ep04Plane(ctx, ctx.root, 420, 420, 80, 200);
    ep04s7State.plane.group.setAttribute("opacity", "0");
    ep04Arrow(ctx, ep04s7State.plane, ep04s6H2.v[2], "value", "sat's value");
    ep04Arrow(ctx, ep04s7State.plane, ep04Z, "right", "head 2's output");
    const qk = fFrac(fRow([fVar("Q"), fSup(fVar("K"), fText("T"))]), fSqrt(fVar("d")));
    ep04s7State.full = formulaDraw(ctx, fRow([fText("attention"), fOp("="), fText("softmax"), fParen(qk), fVar("V", { tone: "value" })], { id: "f" }), { x: 800, y: 470, size: 44 });
    formulaHide(ep04s7State.full, ["f"]);
  },
  beats: [
    {
      caption: "Each token also made a value: what it passes on. Head 2 adds up the values, each multiplied by its attention weight.",
      run: (ctx) => formulaBuild(ctx, ep04s7State.sum, ["s"], { each: 1200 }),
    },
    {
      caption: `The result is [${ep04Z.map((v) => sceneN(v, 2)).join(", ")}]: close to sat's own value, [${ep04s6H2.v[2].map((v) => sceneN(v, 2)).join(", ")}]. The last the now carries news of sat.`,
      run: async (ctx) => { await formulaBuild(ctx, ep04s7State.z, ["z"], { each: 700 }); await sceneFadeIn(ctx, ep04s7State.plane.group, 900); },
    },
    {
      caption: "That is the whole of attention, done for every token at once: softmax of QKᵀ divided by √d, times V.",
      run: (ctx) => formulaBuild(ctx, ep04s7State.full, ["f"], { each: 1000 }),
    },
  ],
};
