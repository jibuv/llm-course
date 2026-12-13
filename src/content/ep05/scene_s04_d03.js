/**
 * scene_s04_d03.js — ep05-s4 "Temperature" (a slider re-weights the wheel),
 * ep05-d2 "The same answer every time", ep05-s5 "Top-k", ep05-s6 "Top-p",
 * ep05-s7 "Min-p" and ep05-d3 "Top-p 0.75".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { fRow, fVar, fOp, fFrac, fSup, fSub, fText, fBigOp } from "../../domain/formula/formula_nodes.js";
import { sceneText, sceneFadeIn, sceneN, scenePct } from "../shared/scene_draw.js";
import { ep05F, ep05Second } from "./ep05_world.js";

/**
 * Softmax of logits divided by a temperature.
 *
 * @returns {number[]} Probabilities.
 */
export function ep05Softmax(logits, t) {
  const e = logits.map((z) => Math.exp(z / t));
  const s = e.reduce((a, b) => a + b, 0);
  return e.map((x) => x / s);
}

/**
 * Horizontal bars whose widths can be set directly.
 *
 * @returns {{set: function(number[]): void, rows: Element[], bars: Element[], values: Element[]}} The bars.
 */
function ep05Bars(ctx, labels, x, y, w, step) {
  const bars = [];
  const values = [];
  const rows = labels.map((label, i) => {
    const g = ctx.el("g");
    sceneText(ctx, g, label, x - 20, y + i * step + 9, { cls: "scene-label", anchor: "end" });
    ctx.el("rect", { class: "scene-prob-track", x, y: y + i * step - 16, width: w, height: 32, rx: 8 }, g);
    bars.push(ctx.el("rect", { x, y: y + i * step - 16, width: 2, height: 32, rx: 8, style: "fill: var(--tone-prob)" }, g));
    values.push(sceneText(ctx, g, "", x + w + 16, y + i * step + 9, { cls: "scene-label" }));
    return g;
  });
  return {
    rows, bars, values,
    set(ps) { ps.forEach((p, i) => { bars[i].setAttribute("width", Math.max(2, p * w)); values[i].textContent = scenePct(p); }); },
  };
}

const ep05Logits = ep05F.ranked.map((r) => r.logit);
const ep05Top = ep05F.ranked.slice(0, 5).map((r) => r.token);
const ep05T = ep05F.temperature;
const ep05s4State = { bars: null, ask: null, f: null, label: null };

/** ep05-s4. */
export const ep05Scene4 = {
  id: "ep05-s4",
  title: "Temperature",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 505 });
    ep05s4State.bars = ep05Bars(ctx, ep05Top, 300, 140, 760, 66);
    ep05s4State.bars.set(ep05Softmax(ep05Logits, 1).slice(0, 5));
    ep05s4State.label = sceneText(ctx, ctx.root, "temperature 1", 300, 90, { cls: "scene-label", tone: "logit" });
    ep05s4State.f = formulaDraw(ctx, fRow([fSub(fVar("p"), fVar("i")), fOp("="), fFrac(fSup(fText("e"), fRow([fSub(fVar("z"), fVar("i")), fText("/"), fVar("T")])),
      fBigOp("Σ", fVar("j"), null, fSup(fText("e"), fRow([fSub(fVar("z"), fVar("j")), fText("/"), fVar("T")]))))], { id: "f" }), { x: 1230, y: 250, size: 40 });
    formulaHide(ep05s4State.f, ["f"]);
    ep05s4State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: "Temperature divides every logit before softmax. Below 1 it sharpens the wheel; above 1 it flattens it. Drag it to each mark.",
      run: async (ctx) => {
        await formulaBuild(ctx, ep05s4State.f, ["f"], { each: 800 });
        ep05s4State.ask.replaceChildren();
        await ctx.ask({
          type: "slider", root: ep05s4State.ask, x1: 300, x2: 1060, y: 520, min: 0.5, max: 5, step: 0.5, value: 1,
          stops: [0.5, 1, 2, 5].map((v) => ({ value: v, label: String(v) })), answer: 5,
          format: (v) => `T = ${v}`,
          onChange: (v) => { ep05s4State.label.textContent = `temperature ${v}`; ep05s4State.bars.set(ep05Softmax(ep05Logits, v).slice(0, 5)); },
          until: (v, visited) => [0.5, 1, 2, 5].every((s) => visited.has(s)),
        });
      },
    },
    {
      caption: `At 0.5, mat gets ${scenePct(ep05T["0.5"][0].prob)}; at 2, ${scenePct(ep05T["2.0"][0].prob)}. At 5 even sat gets ${scenePct(ep05T["5.0"][2].prob)}: the cat sat on the sat.`,
      run: (ctx) => ctx.wait(900),
    },
  ],
};

const ep05d2Options = [
  { id: "0.5", hint: "" },
  { id: "1", hint: "1 leaves the probabilities as Tiny gave them. A lower value sharpens them more." },
  { id: "2", hint: "Above 1 flattens the wheel: answers vary more." },
  { id: "5", hint: "5 flattens the wheel so much that nonsense gets real chances." },
];
const ep05d2State = { ask: null };

/** ep05-d2. */
export const ep05Decision2 = {
  id: "ep05-d2",
  title: "The same answer every time",
  kind: "decision",
  setup: (ctx) => { stageAmbient(ctx, { seed: 506 }); ep05d2State.ask = ctx.el("g"); },
  beats: [
    {
      caption: "You want Tiny to give the same sensible answer almost every time it is asked. Which temperature do you set?",
      run: async (ctx) => {
        for (;;) {
          ep05d2State.ask.replaceChildren();
          const chosen = await ctx.ask({
            type: "choice", root: ep05d2State.ask, prompt: "Which temperature?", answer: "0.5",
            options: ep05d2Options.map((o, i) => ({ id: o.id, label: o.id, x: 160 + i * 330, y: 300, width: 300, height: 100 })),
          });
          if (chosen === "0.5") return;
          ctx.hint(ep05d2Options.find((o) => o.id === chosen).hint, 4500);
          await ctx.wait(4500);
        }
      },
    },
    { caption: `0.5: mat ${scenePct(ep05T["0.5"][0].prob)}. Lower still approaches greedy decoding; a temperature of 0 is usually treated as greedy.`, run: (ctx) => ctx.wait(600) },
  ],
};

/**
 * A filter scene: the second prompt's bars, then the removed ones turn red and fade.
 *
 * @returns {Object} A scene.
 */
function ep05Filter(id, title, seed, beats) {
  const state = { bars: null };
  return {
    id, title, kind: "film",
    setup: (ctx) => {
      stageAmbient(ctx, { seed });
      sceneText(ctx, ctx.root, `${ep05F.second_prompt} …`, 300, 90, { cls: "scene-token", size: 30 });
      state.bars = ep05Bars(ctx, ep05Second.map((r) => r.token), 300, 170, 760, 66);
      state.bars.set(ep05Second.map((r) => r.prob));
      state.note = ctx.el("g");
    },
    beats: beats.map((b) => ({ caption: b.caption, run: (ctx) => b.run(ctx, state) })),
  };
}

/**
 * Keep only the named tokens: the others turn red and fade.
 *
 * @returns {Promise<void>}
 */
async function ep05Keep(ctx, state, kept) {
  ep05Second.forEach((r, i) => {
    const keep = kept.includes(r.token);
    state.bars.bars[i].style.fill = keep ? "var(--tone-right)" : "var(--tone-wrong)";
    state.bars.rows[i].style.opacity = keep ? "1" : "0.3";
  });
  await ctx.wait(900);
}

const ep05K = ep05F.top_k_second;
/** ep05-s5. */
export const ep05Scene5 = ep05Filter("ep05-s5", "Top-k", 507, [
  { caption: `Top-k keeps only the k most likely tokens. With k = ${ep05K.length}, ${ep05K.map((r) => r.token).join(" and ")} stay; the rest are removed.`, run: (ctx, s) => ep05Keep(ctx, s, ep05K.map((r) => r.token)) },
  {
    caption: `The survivors are rescaled to add up to 1: ${ep05K.map((r) => `${r.token} ${scenePct(r.renormalised)}`).join(", ")}. The wheel has fewer, wider slices.`,
    run: async (ctx, s) => { ep05K.forEach((r, i) => { s.bars.bars[i].setAttribute("width", r.renormalised * 760); s.bars.values[i].textContent = scenePct(r.renormalised); }); await ctx.wait(800); },
  },
]);

const ep05P = ep05F.top_p_second;
/** ep05-s6. */
export const ep05Scene6 = ep05Filter("ep05-s6", "Top-p", 508, ep05P.map((p) => ({
  caption: `Top-p ${p.threshold}: add the most likely tokens until their total reaches ${p.threshold}. ${p.kept.join(", ")}: ${sceneN(p.cumulative, 3)}.`,
  run: (ctx, s) => ep05Keep(ctx, s, p.kept),
})));

const ep05M = ep05F.min_p_second;
/** ep05-s7. */
export const ep05Scene7 = ep05Filter("ep05-s7", "Min-p", 509, [
  ...ep05M.map((m) => ({
    caption: `Min-p ${m.ratio}: the cut is ${m.ratio} × ${sceneN(ep05Second[0].prob, 3)} = ${sceneN(m.cutoff, 3)}. ${m.kept.length === 1 ? `Only ${m.kept[0]} stays` : `${m.kept.join(", ")} stay`}.`,
    run: (ctx, s) => ep05Keep(ctx, s, m.kept),
  })),
  { caption: "Because the cut follows the top token, min-p keeps few tokens when Tiny is sure and more when it is not.", run: (ctx) => ctx.wait(600) },
]);

const ep05d3P = ep05P[1];
const ep05d3Sets = [["rug"], ["rug", "mat"], ["rug", "mat", "cat"], ["rug", "mat", "cat", "dog"]];
const ep05d3State = { ask: null };

/** ep05-d3. */
export const ep05Decision3 = {
  id: "ep05-d3",
  title: `Top-p ${ep05d3P.threshold}`,
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 510 });
    ep05Second.forEach((r, i) => sceneText(ctx, ctx.root, `${r.token}  ${sceneN(r.prob, 3)}`, 200, 150 + i * 52, { cls: "scene-label", size: 32 }));
    ep05d3State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: `With top-p ${ep05d3P.threshold}, which tokens stay on the wheel?`,
      run: async (ctx) => {
        const right = ep05d3P.kept.join("|");
        for (;;) {
          ep05d3State.ask.replaceChildren();
          const chosen = await ctx.ask({
            type: "choice", root: ep05d3State.ask, prompt: "Which stay?", answer: right,
            options: ep05d3Sets.map((set, i) => ({ id: set.join("|"), label: set.join(", "), x: 600 + (i % 2) * 460, y: 150 + Math.floor(i / 2) * 140, width: 430, height: 100 })),
          });
          if (chosen === right) return;
          const set = chosen.split("|");
          const total = ep05Second.filter((r) => set.includes(r.token)).reduce((s, r) => s + r.prob, 0);
          ctx.hint(`Those add up to ${sceneN(total, 3)}. Keep adding the most likely tokens just until the total reaches ${ep05d3P.threshold}.`, 5000);
          await ctx.wait(5000);
        }
      },
    },
    { caption: `${ep05d3P.kept.join(" and ")}: ${sceneN(ep05d3P.cumulative, 3)}, the first total to reach ${ep05d3P.threshold}.`, run: (ctx) => ctx.wait(600) },
  ],
};
