/**
 * scene_s08_s11.js — ep12-s8 "Benchmark gaming", ep12-s9 "Hallucination",
 * ep12-s10 "LLM-as-judge", ep12-d3 "The swap test" and ep12-s11 "Test it yourself".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { sceneText, sceneFadeIn, sceneN, sceneProbBars } from "../shared/scene_draw.js";
import { ep12F, ep12Pct } from "./ep12_world.js";

const ep12Game = ep12F.gaming;
const ep12Base = 600;
const ep12Unit = 20;
const ep12Lo = 60;
const ep12s8State = { bars: null, line: null, best: null };

/** ep12-s8. */
export const ep12Scene8 = {
  id: "ep12-s8",
  title: "Benchmark gaming",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1210 });
    const y = (pct) => ep12Base - (pct - ep12Lo) * ep12Unit;
    // The dashed line goes in first, so the bars and their haloed labels sit on top of it.
    ep12s8State.line = ctx.el("g", { opacity: 0 });
    ep12s8State.bars = ctx.el("g", { opacity: 0 });
    const bestIndex = ep12Game.scores.indexOf(ep12Game.best);
    ep12Game.scores.forEach((s, i) => {
      const x = 300 + i * 100;
      const top = y(s * 100);
      ctx.el("rect", { x, y: top, width: 64, height: ep12Base - top, rx: 8, style: `fill: var(--tone-${i === bestIndex ? "score" : "noise"})`, opacity: i === bestIndex ? 1 : 0.6 }, ep12s8State.bars);
      sceneText(ctx, ep12s8State.bars, `#${i + 1}`, x + 32, ep12Base + 34, { cls: "scene-small", anchor: "middle", tone: "muted" });
      if (i !== bestIndex) sceneText(ctx, ep12s8State.bars, ep12Pct(s), x + 32, top - 12, { cls: "scene-small", anchor: "middle", size: 18 }).classList.add("ep12-halo");
    });
    ctx.el("line", { class: "ep12-true", x1: 260, y1: y(ep12Game.true * 100), x2: 1320, y2: y(ep12Game.true * 100) }, ep12s8State.line);
    sceneText(ctx, ep12s8State.line, `true skill ${ep12Pct(ep12Game.true)}`, 1340, y(ep12Game.true * 100) + 9, { cls: "scene-label" });
    ep12s8State.best = sceneText(ctx, ctx.root, `reported: ${ep12Pct(ep12Game.best)}`, 300 + bestIndex * 100 + 32, y(ep12Game.best * 100) - 20, { cls: "scene-label", anchor: "middle", tone: "score" });
    ep12s8State.best.setAttribute("opacity", "0");
    sceneText(ctx, ctx.root, `one model · ${ep12Game.tries} prompt formats · ${ep12Game.questions} questions`, 160, 90, { cls: "scene-label", tone: "muted" });
    sceneText(ctx, ctx.root, `bars start at ${ep12Lo}%`, 160, ep12Base + 72, { cls: "scene-small", tone: "muted", size: 18 });
  },
  beats: [
    { caption: `One model, one ${ep12Game.questions}-question test, ${ep12Game.tries} different prompt formats. Its true skill is ${ep12Pct(ep12Game.true)}, but each run's score wobbles by chance.`, run: async (ctx) => { await sceneFadeIn(ctx, ep12s8State.line, 600); await sceneFadeIn(ctx, ep12s8State.bars, 900); } },
    { caption: `Report only the best run and you announce ${ep12Pct(ep12Game.best)}: ${sceneN(ep12Game.best_gain_points, 0)} points of pure luck. Picking the best of many tries is quiet benchmark gaming.`, run: (ctx) => sceneFadeIn(ctx, ep12s8State.best, 700) },
    { caption: "Gaming also means training on test-like questions, or tuning until the number rises. The score improves; the model may not.", run: (ctx) => ctx.wait(900) },
  ],
};

const ep12Hal = ep12F.hallucination;
const ep12s9State = { prompt: null, bars: null };

/** ep12-s9. */
export const ep12Scene9 = {
  id: "ep12-s9",
  title: "Hallucination",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1211 });
    ep12s9State.prompt = sceneText(ctx, ctx.root, `${ep12Hal.prompt} …`, 160, 160, { cls: "scene-big", tone: "prompt" });
    ep12s9State.prompt.setAttribute("opacity", "0");
    ep12s9State.bars = sceneProbBars(ctx, ctx.root, ep12Hal.top.map((t) => ({ label: t.token, p: t.prob })), { x: 320, y: 300, width: 800, step: 70, tone: "score" });
  },
  beats: [
    { caption: `Feed Tiny nonsense: "${ep12Hal.prompt}". Nothing like it was ever in its training text.`, run: (ctx) => sceneFadeIn(ctx, ep12s9State.prompt, 700) },
    { caption: `It answers ${ep12Hal.said} with ${ep12Pct(ep12Hal.prob)} confidence anyway. A language model always produces a next token; it has no built-in way to say it does not know.`, run: (ctx) => ep12s9State.bars.grow(900) },
    { caption: "When a real model does this with facts, giving a fluent, confident, wrong answer, it is called hallucination. Some benchmarks check answers against known facts to measure it.", run: (ctx) => ctx.wait(900) },
  ],
};

const ep12Star = "answer ★";
const ep12Diamond = "answer ◆";

function ep12Cards(ctx, parent, first, second) {
  const g = ctx.el("g", {}, parent);
  [[first, 160], [second, 860]].forEach(([text, x], i) => {
    ctx.el("rect", { class: "ep12-card", x, y: 220, width: 580, height: 180, rx: 20 }, g);
    sceneText(ctx, g, `slot ${i + 1}`, x + 30, 266, { cls: "scene-small", tone: "muted" });
    sceneText(ctx, g, text, x + 290, 340, { cls: "scene-label", size: 44, anchor: "middle" });
  });
  return g;
}

const ep12s10State = { before: null, after: null, pick: null, pick2: null };

/** ep12-s10. */
export const ep12Scene10 = {
  id: "ep12-s10",
  title: "LLM-as-judge",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1212 });
    sceneText(ctx, ctx.root, "judge: which answer is better?", 800, 140, { cls: "scene-label", size: 36, anchor: "middle", tone: "score" });
    ep12s10State.before = ep12Cards(ctx, ctx.root, ep12Star, ep12Diamond);
    ep12s10State.before.setAttribute("opacity", "0");
    ep12s10State.after = ctx.el("g", { opacity: 0 });
    ep12Cards(ctx, ep12s10State.after, ep12Diamond, ep12Star);
    sceneText(ctx, ep12s10State.after, "same question, order swapped", 800, 480, { cls: "scene-label", anchor: "middle", tone: "noise" });
  },
  beats: [
    { caption: "Some tasks have no single right answer: a summary, an email, advice. Benchmarks then ask another model to grade. That is LLM-as-judge.", run: (ctx) => sceneFadeIn(ctx, ep12s10State.before, 800) },
    { caption: "Judges have habits. Many prefer whichever answer comes first, or the longer one, or one written in their own style.", run: (ctx) => ctx.wait(900) },
    { caption: "The swap test: ask again with the answers in the other order. A fair judge's choice follows the answer, not the slot.", run: async (ctx) => { ep12s10State.before.style.opacity = "0"; await sceneFadeIn(ctx, ep12s10State.after, 800); } },
  ],
};

const ep12d3Options = [
  { id: "slot", label: "It follows the slot", hint: "" },
  { id: "star", label: "★ is better", hint: "★ won only when it sat in slot 1." },
  { id: "diamond", label: "◆ is better", hint: "◆ won only when it sat in slot 1." },
  { id: "fine", label: "The judge works fine", hint: "A fair judge's pick follows the answer. This one's pick followed the slot." },
];
const ep12d3State = { ask: null };

/** ep12-d3. */
export const ep12Decision3 = {
  id: "ep12-d3",
  title: "The swap test",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1213 });
    sceneText(ctx, ctx.root, `Run 1: slot 1 = ${ep12Star}, slot 2 = ${ep12Diamond} → judge picks slot 1`, 160, 150, { cls: "scene-label", size: 32 });
    sceneText(ctx, ctx.root, `Run 2: slot 1 = ${ep12Diamond}, slot 2 = ${ep12Star} → judge picks slot 1`, 160, 210, { cls: "scene-label", size: 32 });
    ep12d3State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: "The judge picked the answer in slot 1 both times. What does that tell you?",
      run: async (ctx) => {
        for (;;) {
          ep12d3State.ask.replaceChildren();
          const chosen = await ctx.ask({
            type: "choice", root: ep12d3State.ask, prompt: "What does it tell you?", answer: "slot",
            options: ep12d3Options.map((o, i) => ({ id: o.id, label: o.label, x: 160 + (i % 2) * 660, y: 300 + Math.floor(i / 2) * 130, width: 620, height: 100 })),
          });
          if (chosen === "slot") return;
          ctx.hint(ep12d3Options.find((o) => o.id === chosen).hint, 4500);
          await ctx.wait(4500);
        }
      },
    },
    { caption: "The verdict follows position, not content: this comparison tells you nothing. Count a win only if it survives the swap, and check some verdicts yourself.", run: (ctx) => ctx.wait(600) },
  ],
};

const ep12Small = ep12F.noise.rows[0];
const ep12s11State = { lines: [] };

/** ep12-s11. */
export const ep12Scene11 = {
  id: "ep12-s11",
  title: "Test it yourself",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1214 });
    const lines = [
      ["1", "prompts from your own work, with answers you can check"],
      ["2", "new questions that no model can have seen"],
      ["3", `${ep12Small.questions} questions: trust only gaps bigger than ± ${sceneN(ep12Small.plus_minus_points, 1)} points`],
      ["4", "same settings for every model; swap the order for any judge"],
    ];
    ep12s11State.lines = lines.map(([n, text], i) => {
      const g = ctx.el("g", { opacity: 0 });
      sceneText(ctx, g, n, 180, 170 + i * 110, { cls: "scene-big", tone: "score", size: 56 });
      sceneText(ctx, g, text, 260, 160 + i * 110, { cls: "scene-label", size: 32 });
      return g;
    });
  },
  beats: [
    { caption: "The most useful benchmark is your own: prompts from your real work, with answers you can check, that no model has seen.", run: async (ctx) => { await sceneFadeIn(ctx, ep12s11State.lines[0], 500); await sceneFadeIn(ctx, ep12s11State.lines[1], 500); } },
    { caption: `Keep the Arena's rules. With ${ep12Small.questions} questions the error is ± ${sceneN(ep12Small.plus_minus_points, 1)} points, so trust only big gaps. Keep settings equal, and swap answers for any judge.`, run: async (ctx) => { await sceneFadeIn(ctx, ep12s11State.lines[2], 500); await sceneFadeIn(ctx, ep12s11State.lines[3], 500); } },
  ],
};
