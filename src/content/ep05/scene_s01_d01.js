/**
 * scene_s01_d01.js — ep05-s1 "Ten scores", ep05-s2 "Greedy or the wheel",
 * ep05-s3 "Spin" (bands, ten seeded spins) and ep05-d1 "Where does it land?".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { sceneText, sceneFadeIn, sceneN, scenePct, sceneWord } from "../shared/scene_draw.js";
import { ep05F, ep05Second, ep05Wheel, ep05Strip } from "./ep05_world.js";

const ep05s1State = { rows: [] };

/** ep05-s1. */
export const ep05Scene1 = {
  id: "ep05-s1",
  title: "Ten scores",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 501 });
    ep05s1State.rows = ep05F.ranked.map((r, i) => {
      const g = ctx.el("g", { opacity: 0 });
      sceneText(ctx, g, r.token === "." ? "full stop" : r.token, 700, 110 + i * 52, { cls: "scene-label", anchor: "end", tone: i ? "prompt" : "prob" });
      sceneText(ctx, g, sceneN(r.logit, 2), 740, 110 + i * 52, { cls: "scene-label", tone: "logit", size: i ? 26 : 34 });
      return g;
    });
  },
  beats: [
    {
      caption: `${sceneWord(ep05F.ranked.length, true)} scores arrive from the Tower, one per token, with mat on ${sceneN(ep05F.ranked[0].logit, 2)}. Here at the Wheel, one token is chosen.`,
      run: async (ctx) => { for (const g of ep05s1State.rows) await sceneFadeIn(ctx, g, 200); },
    },
    { caption: "Softmax turns the scores into probabilities. What happens next is a choice, and how it is made can be tuned.", run: (ctx) => ctx.wait(900) },
  ],
};

const ep05s2State = { wheel: null, list: null, greedy: null };

/** ep05-s2. */
export const ep05Scene2 = {
  id: "ep05-s2",
  title: "Greedy or the wheel",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 502 });
    sceneText(ctx, ctx.root, `${ep05F.second_prompt} …`, 120, 120, { cls: "scene-token", size: 36 });
    ep05s2State.list = ctx.el("g", { opacity: 0 });
    ep05Second.forEach((r, i) => sceneText(ctx, ep05s2State.list, `${r.token}  ${scenePct(r.prob)}`, 140, 230 + i * 56, { cls: "scene-label", size: 32 }));
    ep05s2State.greedy = sceneText(ctx, ctx.root, `greedy: ${ep05Second[0].token}, every time`, 140, 520, { cls: "scene-label", tone: "prob" });
    ep05s2State.greedy.setAttribute("opacity", "0");
    const g = ctx.el("g", { opacity: 0 });
    ep05s2State.wheel = ep05Wheel(ctx, g, ep05Second, 1050, 380, 230);
    ep05s2State.wheelGroup = g;
  },
  beats: [
    {
      caption: `Take a prompt with more than one good ending: ${ep05F.second_prompt}. Tiny gives ${ep05Second.map((r) => `${r.token} ${scenePct(r.prob)}`).join(", ")}.`,
      run: (ctx) => sceneFadeIn(ctx, ep05s2State.list, 900),
    },
    {
      caption: `Greedy decoding always takes the most likely token: ${ep05Second[0].token}, every time. Sampling instead spins a wheel whose slices are the probabilities.`,
      run: async (ctx) => { await sceneFadeIn(ctx, ep05s2State.greedy, 600); await sceneFadeIn(ctx, ep05s2State.wheelGroup, 900); await ep05s2State.wheel.spin(ep05F.draws.draws[0].r); },
    },
  ],
};

const ep05D = ep05F.draws;
const ep05s3State = { strip: null, list: null, again: null };

/** ep05-s3. */
export const ep05Scene3 = {
  id: "ep05-s3",
  title: "Spin",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 503 });
    ep05s3State.strip = ep05Strip(ctx, ctx.root, ep05D.bands, 160, 170, 1280);
    ep05s3State.list = ctx.el("g", { opacity: 0 });
    ep05D.draws.forEach((d, i) => sceneText(ctx, ep05s3State.list, `${sceneN(d.r, 2)} → ${d.token}`, 160 + (i % 5) * 260, 400 + Math.floor(i / 5) * 50, { cls: "scene-label" }));
    sceneText(ctx, ep05s3State.list, `seed ${ep05D.seed}: ${Object.entries(ep05D.counts).map(([t, c]) => `${t} ${c}`).join(", ")}`, 160, 520, { cls: "scene-label", tone: "prob" });
    ep05s3State.again = sceneText(ctx, ctx.root, `seed ${ep05F.draws_again.seed}: ${Object.entries(ep05F.draws_again.counts).map(([t, c]) => `${t} ${c}`).join(", ")}`, 160, 580, { cls: "scene-label", tone: "logit" });
    ep05s3State.again.setAttribute("opacity", "0");
  },
  beats: [
    {
      caption: `A spin is a random number between 0 and 1. Lay the probabilities end to end: ${sceneN(ep05D.draws[0].r, 2)} lands in ${ep05D.draws[0].token}'s band.`,
      run: (ctx) => sceneFadeIn(ctx, ep05s3State.strip.mark(ep05D.draws[0].r), 700),
    },
    {
      caption: `Ten spins with seed ${ep05D.seed}: ${Object.entries(ep05D.counts).map(([t, c]) => `${t} ${c}`).join(", ")}. Likely tokens come up often, unlikely ones now and then.`,
      run: (ctx) => sceneFadeIn(ctx, ep05s3State.list, 1000),
    },
    {
      caption: "The seed fixes the random numbers: the same seed gives the same spins, so the same reply. Another seed, other spins.",
      run: (ctx) => sceneFadeIn(ctx, ep05s3State.again, 800),
    },
  ],
};

const ep05d1Draw = ep05D.clear.find((d) => d.token === "cat") || ep05D.draws[0];
const ep05d1State = { ask: null, strip: null };

/** ep05-d1. */
export const ep05Decision1 = {
  id: "ep05-d1",
  title: "Where does it land?",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 504 });
    ep05d1State.strip = ep05Strip(ctx, ctx.root, ep05D.bands, 160, 170, 1280);
    ep05d1State.strip.mark(ep05d1Draw.r);
    ep05d1State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: `The spin is ${sceneN(ep05d1Draw.r, 2)}. Which token does Tiny write?`,
      run: async (ctx) => {
        for (;;) {
          ep05d1State.ask.replaceChildren();
          const chosen = await ctx.ask({
            type: "choice", root: ep05d1State.ask, prompt: "Which token?", answer: ep05d1Draw.token,
            options: ep05D.bands.map((b, i) => ({ id: b.token, label: b.token, x: 160 + i * 330, y: 400, width: 300, height: 100 })),
          });
          if (chosen === ep05d1Draw.token) return;
          const b = ep05D.bands.find((x) => x.token === chosen);
          ctx.hint(`${chosen}'s band runs from ${sceneN(b.from, 3)} to ${sceneN(b.to, 3)}. Where is ${sceneN(ep05d1Draw.r, 2)}?`, 4500);
          await ctx.wait(4500);
        }
      },
    },
    { caption: `${sceneN(ep05d1Draw.r, 2)} is past ${sceneN(ep05D.bands[1].to, 3)} and short of ${sceneN(ep05D.bands[2].to, 3)}: ${ep05d1Draw.token}. A less likely token, chosen fairly.`, run: (ctx) => ctx.wait(600) },
  ],
};
