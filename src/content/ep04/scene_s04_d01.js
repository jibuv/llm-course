/**
 * scene_s04_d01.js — ep04-s4 "Where am I? RoPE" (queries and keys turn by
 * 30° a position; only the gap counts) and ep04-d1 "How far to turn?".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { fRow, fVar, fOp, fNum, fText, fMatrix } from "../../domain/formula/formula_nodes.js";
import { sceneText, sceneFadeIn, sceneN } from "../shared/scene_draw.js";
import { ep04F, ep04Tiny, ep04Plane, ep04Arrow } from "./ep04_world.js";

const ep04s4W = ep04F.worked_score;
const ep04Deg = ep04Tiny.rope_degrees;
const ep04Rope = ep04F.forward.rope_example;
const ep04s4State = { plane: null, before: null, after: null, key: null, f: null, table: null };

/**
 * The plane with the unturned query; hidden turned query, key, formula and table.
 *
 * @returns {void}
 */
function ep04s4Setup(ctx) {
  stageAmbient(ctx, { seed: 404 });
  ep04s4State.plane = ep04Plane(ctx, ctx.root, 330, 360, 54, 230);
  const ghost = ep04Arrow(ctx, ep04s4State.plane, ep04s4W.q_before_rope, "query", "");
  ghost.setAttribute("opacity", "0.35");
  sceneText(ctx, ctx.root, `before: [${ep04s4W.q_before_rope.map((v) => sceneN(v, 2)).join(", ")}]`, 300, 320, { cls: "scene-small", tone: "query", anchor: "end" });
  ep04s4State.before = ep04Arrow(ctx, ep04s4State.plane, ep04s4W.q_before_rope, "query", "");
  ep04s4State.before.style.transformOrigin = "330px 360px";
  ep04s4State.after = ep04Arrow(ctx, ep04s4State.plane, ep04s4W.q, "query", `turned ${ep04s4W.angle_q}°: [${ep04s4W.q.map((v) => sceneN(v, 2)).join(", ")}]`);
  ep04s4State.after.setAttribute("opacity", "0");
  ep04s4State.key = ep04Arrow(ctx, ep04s4State.plane, ep04s4W.k, "key", `sat's key, turned ${ep04s4W.angle_k}°`);
  ep04s4State.key.setAttribute("opacity", "0");
  const rot = fMatrix([[fText("cos θ"), fText("−sin θ")], [fText("sin θ"), fText("cos θ")]]);
  ep04s4State.f = formulaDraw(ctx, fRow([fVar("θ"), fOp("="), fNum(`${ep04Deg}°`), fOp("×"), fText("position"), fText(" "), fVar("q′"), fOp("="), rot, fVar("q")], { id: "f" }), { x: 790, y: 200, size: 36 });
  formulaHide(ep04s4State.f, ["f"]);
  ep04s4State.table = ctx.el("g", { opacity: 0 });
  sceneText(ctx, ep04s4State.table, "the same query and key, at:", 840, 370, { cls: "scene-label" });
  ep04Rope.forEach((r, i) => sceneText(ctx, ep04s4State.table, `positions ${r.q_pos} and ${r.k_pos} (gap ${r.gap}): score ${sceneN(r.score, 3)}`, 860, 420 + i * 46, { cls: "scene-label", tone: r.gap === 1 ? "right" : "prompt" }));
}

/** ep04-s4. */
export const ep04Scene4 = {
  id: "ep04-s4",
  title: "Where am I? RoPE",
  kind: "film",
  setup: ep04s4Setup,
  beats: [
    {
      caption: `The two thes have identical vectors, so Tiny needs to know where each one stands. RoPE turns every query and key by ${ep04Deg}° per position.`,
      run: (ctx) => formulaBuild(ctx, ep04s4State.f, ["f"], { each: 900 }),
    },
    {
      caption: `The last the is at position 4, so its query turns ${ep04s4W.angle_q}°: from [${ep04s4W.q_before_rope.map((v) => sceneN(v, 2)).join(", ")}] to [${ep04s4W.q.map((v) => sceneN(v, 2)).join(", ")}]. Sat's key, at position 2, turns ${ep04s4W.angle_k}°.`,
      run: async (ctx) => {
        await ctx.animate(ep04s4State.before, [{ transform: "rotate(0deg)" }, { transform: `rotate(-${ep04s4W.angle_q}deg)` }], { duration: 2000, easing: "ease-in-out" });
        ep04s4State.before.style.opacity = "0";
        await sceneFadeIn(ctx, ep04s4State.after, 500);
        await sceneFadeIn(ctx, ep04s4State.key, 700);
      },
    },
    {
      caption: `Turn both and only the gap between them counts: one place apart scores ${sceneN(ep04Rope[0].score, 3)}, whether at positions ${ep04Rope[0].q_pos} and ${ep04Rope[0].k_pos} or ${ep04Rope[1].q_pos} and ${ep04Rope[1].k_pos}.`,
      run: (ctx) => sceneFadeIn(ctx, ep04s4State.table, 1000),
    },
  ],
};

const ep04d1Options = [
  { id: "right", deg: ep04Deg * 3, hint: "" },
  { id: "one", deg: ep04Deg, hint: `That is one step. Position 3 is three steps of ${ep04Deg}°.` },
  { id: "fromone", deg: ep04Deg * 4, hint: "That counts positions from 1. The first token is position 0." },
  { id: "deg", deg: 3, hint: `Positions count steps of ${ep04Deg}°, not single degrees.` },
];
const ep04d1State = { ask: null };

/** ep04-d1. */
export const ep04Decision1 = {
  id: "ep04-d1",
  title: "How far to turn?",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 405 });
    sceneText(ctx, ctx.root, `"on" is at position 3. RoPE turns ${ep04Deg}° per position.`, 200, 170, { cls: "scene-label", size: 36 });
    ep04d1State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: "How far does RoPE turn the key of on?",
      run: async (ctx) => {
        const order = [ep04d1Options[3], ep04d1Options[0], ep04d1Options[2], ep04d1Options[1]];
        for (;;) {
          ep04d1State.ask.replaceChildren();
          const chosen = await ctx.ask({
            type: "choice", root: ep04d1State.ask, prompt: "How far?", answer: "right",
            options: order.map((o, i) => ({ id: o.id, label: `${o.deg}°`, x: 200 + (i % 2) * 420, y: 260 + Math.floor(i / 2) * 130, width: 380, height: 100 })),
          });
          if (chosen === "right") return;
          ctx.hint(ep04d1Options.find((o) => o.id === chosen).hint, 4500);
          await ctx.wait(4500);
        }
      },
    },
    { caption: `${ep04Deg}° × 3 = ${ep04Deg * 3}°. Counting from position 0 matters: the first token is not turned at all.`, run: (ctx) => ctx.wait(600) },
  ],
};
