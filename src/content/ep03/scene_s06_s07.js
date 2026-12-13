/**
 * scene_s06_s07.js — ep03-s6 "Scores into probabilities" (logits and
 * softmax, worked), ep03-s7 "How wrong?" (cross-entropy as a curve) and
 * ep03-d2 "Tiny's loss" (choose −ln p; wrong options are real mistakes).
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { fRow, fVar, fOp, fNum, fSub, fSup, fFrac, fBigOp, fText } from "../../domain/formula/formula_nodes.js";
import { sceneText, sceneFadeIn, sceneN } from "../shared/scene_draw.js";
import { ep03F } from "./ep03_world.js";

const ep03Soft = ep03F.softmax;
const ep03Mat = ep03Soft.rows[0];
const ep03s6State = { cols: [], formula: null, worked: null };

/**
 * A table: token, logit, e^logit, probability; columns hidden; formulas hidden.
 *
 * @returns {void}
 */
function ep03s6Setup(ctx) {
  stageAmbient(ctx, { seed: 307 });
  const heads = [["token", 200], ["logit", 420], ["e^logit", 650], ["probability", 880]];
  ep03s6State.cols = heads.map(([title, x], c) => {
    const g = ctx.el("g", { opacity: 0 });
    sceneText(ctx, g, title, x, 120, { cls: "scene-small", anchor: "end", tone: ["prompt", "grad", "weight", "right"][c] });
    ep03Soft.rows.forEach((r, i) => {
      const text = [r.token === "." ? "full stop" : r.token, sceneN(r.logit, 2), sceneN(r.exp, 2), sceneN(r.prob, 3)][c];
      sceneText(ctx, g, text, x, 170 + i * 46, { cls: "scene-label", anchor: "end" });
    });
    return g;
  });
  const sigma = fBigOp("Σ", fVar("j"), null, fSup(fText("e"), fSub(fVar("z"), fVar("j"))));
  ep03s6State.formula = formulaDraw(ctx, fRow([fSub(fVar("p"), fVar("i")), fOp("="), fFrac(fSup(fText("e"), fSub(fVar("z"), fVar("i"))), sigma)], { id: "f" }), { x: 1040, y: 250, size: 44 });
  formulaHide(ep03s6State.formula, ["f"]);
  ep03s6State.worked = formulaDraw(ctx, fRow([fText("p(mat)"), fOp("="), fFrac(fNum(sceneN(ep03Mat.exp, 2)), fNum(sceneN(ep03Soft.sum, 1))), fOp("="), fNum(sceneN(ep03Mat.prob, 3), { tone: "right" })], { id: "w" }), { x: 1000, y: 470, size: 34 });
  formulaHide(ep03s6State.worked, ["w"]);
}

/** ep03-s6. */
export const ep03Scene6 = {
  id: "ep03-s6",
  title: "Scores into probabilities",
  kind: "film",
  setup: ep03s6Setup,
  beats: [
    {
      caption: `The last layer gives one score per token, called a logit. Tiny's top two: mat ${sceneN(ep03Mat.logit, 2)}, rug ${sceneN(ep03Soft.rows[1].logit, 2)}.`,
      more: `At the end of Tiny, one number is produced for every word in the vocabulary. These raw scores are called logits.

A logit can be any number: positive, negative, large or small. Only the comparison matters: a higher logit means "more likely next". Mat scores ${sceneN(ep03Mat.logit, 2)} and rug ${sceneN(ep03Soft.rows[1].logit, 2)}, so mat is favoured, and dog, at the bottom, is very unlikely.

Logits are not probabilities yet: they do not lie between 0 and 1 and do not add up to 1. The next step fixes that.`,
      run: async (ctx) => { await sceneFadeIn(ctx, ep03s6State.cols[0], 500); await sceneFadeIn(ctx, ep03s6State.cols[1], 700); },
    },
    {
      caption: "Softmax turns scores into probabilities: raise e to the power of each score, then divide each result by their total.",
      more: `Softmax has two steps.

1. Raise e to the power of each logit. The number e ≈ 2.718 is a constant from mathematics, like π. e to any power is always positive, and bigger logits give much bigger results: e^${sceneN(ep03Mat.logit, 2)} ≈ ${sceneN(ep03Mat.exp, 2)}, while e^${sceneN(ep03Soft.rows[1].logit, 2)} ≈ ${sceneN(ep03Soft.rows[1].exp, 2)}.

2. Divide each result by the total of all of them, ${sceneN(ep03Soft.sum, 1)}. Now every value is between 0 and 1 and they add up to exactly 1: a proper set of probabilities.

Because e to any power is never zero, no word ever gets probability exactly 0. That is why Tiny could never call "on the dog" impossible.`,
      run: async (ctx) => { await sceneFadeIn(ctx, ep03s6State.cols[2], 700); await formulaBuild(ctx, ep03s6State.formula, ["f"], { each: 800 }); },
    },
    {
      caption: `For mat: ${sceneN(ep03Mat.exp, 2)} ÷ ${sceneN(ep03Soft.sum, 1)} = ${sceneN(ep03Mat.prob, 3)}. Every probability Tiny has shown you was made this way.`,
      more: `p(mat) = e^(mat's logit) ÷ (sum of e^(every logit))
= ${sceneN(ep03Mat.exp, 2)} ÷ ${sceneN(ep03Soft.sum, 1)} = ${sceneN(ep03Mat.prob, 3)}.

The same for rug: ${sceneN(ep03Soft.rows[1].exp, 2)} ÷ ${sceneN(ep03Soft.sum, 1)} = ${sceneN(ep03Soft.rows[1].prob, 3)}.

Notice how the gap grew: the logits ${sceneN(ep03Mat.logit, 2)} and ${sceneN(ep03Soft.rows[1].logit, 2)} differ by only ${sceneN(ep03Mat.logit - ep03Soft.rows[1].logit, 2)}, but after e^ mat's share is almost twice rug's. Softmax turns small score differences into clear preferences.`,
      run: async (ctx) => { await sceneFadeIn(ctx, ep03s6State.cols[3], 700); await formulaBuild(ctx, ep03s6State.worked, ["w"], { each: 800 }); },
    },
  ],
};

const ep03Loss = ep03F.loss_examples;
const ep03Step = ep03F.step;
const ep03s7Chart = { x: 200, y: 600, w: 700, h: 440, max: 5 };
const ep03s7State = { curve: null, dots: [], formula: null };

/**
 * Where a (p, loss) point sits on the chart.
 *
 * @returns {{x: number, y: number}} Stage point.
 */
function ep03s7At(p, loss) {
  return { x: ep03s7Chart.x + p * ep03s7Chart.w, y: ep03s7Chart.y - (loss / ep03s7Chart.max) * ep03s7Chart.h };
}

/**
 * Axes, the −ln p curve hidden, the examples hidden.
 *
 * @returns {void}
 */
function ep03s7Setup(ctx) {
  stageAmbient(ctx, { seed: 308 });
  const c = ep03s7Chart;
  ctx.el("line", { class: "ep03-axis", x1: c.x, y1: c.y, x2: c.x + c.w, y2: c.y });
  ctx.el("line", { class: "ep03-axis", x1: c.x, y1: c.y, x2: c.x, y2: c.y - c.h });
  sceneText(ctx, ctx.root, "probability given to the right token", c.x + c.w, c.y + 44, { cls: "scene-small", anchor: "end" });
  sceneText(ctx, ctx.root, "loss", c.x - 14, c.y - c.h + 8, { cls: "scene-small", anchor: "end", tone: "loss" });
  ["0", "0.5", "1"].forEach((t, i) => sceneText(ctx, ctx.root, t, c.x + i * c.w / 2, c.y + 22, { cls: "scene-small", anchor: "middle" }));
  const pts = [];
  for (let k = 1; k <= 100; k += 1) { const p = k / 100; const at = ep03s7At(p, -Math.log(p)); pts.push(`${at.x},${at.y}`); }
  ep03s7State.curve = ctx.el("polyline", { points: pts.join(" "), class: "ep03-curve", pathLength: 1, style: "stroke-dasharray: 1 1; stroke-dashoffset: 1" });
  ep03s7State.dots = ep03Loss.map((e) => {
    const at = ep03s7At(e.prob, e.loss);
    const far = e.prob >= 0.85;
    const lift = far ? 0 : 12;
    const dx = far ? 0 : 18;
    const g = ctx.el("g", { opacity: 0 });
    const tiny = e.prob === ep03Step.prob_target;
    ctx.el("circle", { cx: at.x, cy: at.y, r: tiny ? 12 : 8, style: `fill: var(--tone-${tiny ? "right" : "prompt"})` }, g);
    // Tiny's own point sits close to 0.50 and the curve is crowded there, so its label joins
    // the column of labels on the right, above 0.90 and 0.99, in its own colour.
    const lx = far || tiny ? ep03s7Chart.x + ep03s7Chart.w + 24 : at.x + dx;
    const ly = far ? (e.prob >= 0.95 ? 600 : 560) : tiny ? 520 : at.y - lift;
    sceneText(ctx, g, `${sceneN(e.prob, tiny ? 3 : 2)} → ${sceneN(e.loss, 3)}`, lx, ly, { cls: "scene-small", tone: tiny ? "right" : "prompt" });
    return { g, tiny };
  });
  ep03s7State.formula = formulaDraw(ctx, fRow([fVar("L"), fOp("="), fOp("−"), fText("ln"), fText(" "), fVar("p"), fText("(right token)")], { id: "f" }), { x: 1000, y: 260, size: 44 });
  formulaHide(ep03s7State.formula, ["f"]);
}

/** ep03-s7. */
export const ep03Scene7 = {
  id: "ep03-s7",
  title: "How wrong?",
  kind: "film",
  setup: ep03s7Setup,
  beats: [
    {
      caption: "Training needs one number for how wrong Tiny is: the loss. Take the probability Tiny gave the right token, and take minus its natural log.",
      more: `The loss measures how bad a prediction was. It uses the natural logarithm, ln, the opposite of e^: ln(e^x) = x, and ln(1) = 0.

For a probability p between 0 and 1, ln p is negative (ln 0.5 ≈ −0.693), so the minus sign makes the loss positive: L = −ln p.

The curve shows the effect. If Tiny gave the right word probability 1, the loss is −ln 1 = 0: perfect. As the probability falls towards 0, the loss climbs steeply. Training tries to make this number as small as possible.`,
      run: async (ctx) => {
        await formulaBuild(ctx, ep03s7State.formula, ["f"], { each: 700 });
        await ctx.animate(ep03s7State.curve, [{ strokeDashoffset: 1 }, { strokeDashoffset: 0 }], { duration: 2000 });
        ep03s7State.curve.style.strokeDashoffset = "0";
      },
    },
    {
      caption: `Sure and right costs almost nothing: ${sceneN(ep03Loss[0].prob, 2)} costs ${sceneN(ep03Loss[0].loss, 2)}. Confidently wrong is punished hard: ${sceneN(ep03Loss[5].prob, 2)} costs ${sceneN(ep03Loss[5].loss, 3)}.`,
      run: async (ctx) => { for (const d of ep03s7State.dots.filter((x) => !x.tiny)) await sceneFadeIn(ctx, d.g, 350); },
    },
    {
      caption: `For the prompt the right token is mat, given ${sceneN(ep03Step.prob_target, 3)}: a loss of ${sceneN(ep03Step.loss, 3)}. This loss is called cross-entropy.`,
      more: `In Tiny's training sentences, "the cat sat on the" is followed by mat, so mat is the right token here.

Tiny gave mat ${sceneN(ep03Step.prob_target, 3)}, so the loss is −ln ${sceneN(ep03Step.prob_target, 3)} = ${sceneN(ep03Step.loss, 3)}.

This loss is called cross-entropy. The name comes from information theory, but the calculation is just what you see: minus the log of the probability given to the right answer. Averaged over every word of every training sentence, it gives the "error" curve from episode 1.`,
      run: (ctx) => sceneFadeIn(ctx, ep03s7State.dots.find((x) => x.tiny).g, 700),
    },
  ],
};

const ep03d2P = ep03Step.prob_target;
const ep03d2Options = [
  { id: "right", value: -Math.log(ep03d2P), hint: "" },
  { id: "one", value: 1 - ep03d2P, hint: "That is one minus the probability. Cross-entropy is minus its natural log." },
  { id: "ten", value: -Math.log10(ep03d2P), hint: "That uses log base 10. Cross-entropy uses the natural log, ln." },
  { id: "p", value: ep03d2P, hint: "That is the probability itself. The loss is minus its natural log." },
];
const ep03d2State = { ask: null };

/** ep03-d2. */
export const ep03Decision2 = {
  id: "ep03-d2",
  title: "Tiny's loss",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 309 });
    sceneText(ctx, ctx.root, `Tiny gives the right token, mat, ${sceneN(ep03d2P, 3)}.`, 200, 170, { cls: "scene-label", size: 36 });
    ep03d2State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: "What is Tiny's loss on this prediction?",
      run: async (ctx) => {
        const order = [ep03d2Options[1], ep03d2Options[0], ep03d2Options[3], ep03d2Options[2]];
        for (;;) {
          ep03d2State.ask.replaceChildren();
          const chosen = await ctx.ask({
            type: "choice", root: ep03d2State.ask, prompt: "Tiny's loss?", answer: "right",
            options: order.map((o, i) => ({ id: o.id, label: sceneN(o.value, 3), x: 200 + (i % 2) * 420, y: 260 + Math.floor(i / 2) * 130, width: 380, height: 100 })),
          });
          if (chosen === "right") return;
          ctx.hint(ep03d2Options.find((o) => o.id === chosen).hint, 4500);
          await ctx.wait(4500);
        }
      },
    },
    { more: `Loss = −ln(probability of the right token) = −ln ${sceneN(ep03d2P, 3)} = ${sceneN(ep03Step.loss, 3)}.

On a calculator: ln ${sceneN(ep03d2P, 3)} ≈ −${sceneN(ep03Step.loss, 3)}, then change the sign.

The other options were traps: ${sceneN(ep03d2P, 3)} is the probability itself, not the loss, and 1 − ${sceneN(ep03d2P, 3)} = ${sceneN(1 - ep03d2P, 3)} is the probability left for the other words. Neither measures surprise the way the log does.`, caption: `−ln ${sceneN(ep03d2P, 3)} = ${sceneN(ep03Step.loss, 3)}. Had Tiny been certain of mat, the loss would be zero.`, run: (ctx) => ctx.wait(600) },
  ],
};
