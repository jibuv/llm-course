/**
 * scene_s08_s09.js — ep09-s8 "The runners", ep09-d3 "Which runner?" and
 * ep09-s9 "The bill".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formatThousands } from "../../domain/format.js";
import { sceneText, sceneFadeIn, sceneN } from "../shared/scene_draw.js";
import { ep09F, ep09AskUntil, ep09Grid, ep09Dated } from "./ep09_world.js";

const ep09Run = ep09F.runners.rows;
const ep09RunName = (i) => ep09Run[i].name;
const ep09s8State = { cards: [] };

/** ep09-s8. */
export const ep09Scene8 = {
  id: "ep09-s8",
  title: "The runners",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 910 });
    ep09s8State.cards = ep09Run.map((r, i) => {
      const g = ctx.el("g", { opacity: 0 });
      const x = 100 + (i % 2) * 720;
      const y = 90 + Math.floor(i / 2) * 270;
      ctx.el("rect", { class: i === 3 ? "ep09-gpu" : "ep09-box", x, y, width: 680, height: 240, rx: 20 }, g);
      sceneText(ctx, g, r.name, x + 32, y + 70, { cls: "scene-label", size: 46, tone: i === 3 ? "gpu" : "mem" });
      r.lines.forEach((l, j) => sceneText(ctx, g, l, x + 32, y + 125 + j * 40, { cls: "scene-small" }));
      return g;
    });
    ep09Dated(ctx, ctx.root, 650).textContent = `Illustration, as of ${ep09F.runners.as_of}: these programs change often`;
  },
  beats: [
    { caption: "A runner is the program that loads the file and does all this reading. Four names cover most set-ups.", run: async (ctx) => { for (const c of ep09s8State.cards) await sceneFadeIn(ctx, c, 450); } },
    { caption: `For one person on their own machine: ${ep09RunName(2)} for a chat window, ${ep09RunName(1)} for one command, ${ep09RunName(0)} underneath. For many users on a GPU server: ${ep09RunName(3)}.`, run: (ctx) => ctx.wait(900) },
  ],
};

const ep09d3Options = [
  { id: "server", label: ep09RunName(3), hint: "" },
  { id: "app", label: ep09RunName(2), hint: `${ep09RunName(2)} is a desktop app for the person sitting at it.` },
  { id: "one", label: ep09RunName(1), hint: `${ep09RunName(1)} is handy for one person, but not built to serve many requests at once.` },
  { id: "engine", label: ep09RunName(0), hint: `${ep09RunName(0)} can serve, but ${ep09RunName(3)} is built for many users on GPUs.` },
];
const ep09d3State = { ask: null };

/** ep09-d3. */
export const ep09Decision3 = {
  id: "ep09-d3",
  title: "Which runner?",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 911 });
    sceneText(ctx, ctx.root, "Fifty colleagues, one model, one GPU server, many questions at once.", 160, 160, { cls: "scene-label", size: 34 });
    ep09d3State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: "Your team wants to share one model from a GPU server. Which runner fits?",
      run: (ctx) => ep09AskUntil(ctx, ep09d3State.ask, "Which runner?", ep09d3Options, "server", ep09Grid),
    },
    { caption: `${ep09RunName(3)}: it handles many users' requests together on the GPUs. The others shine for one person at their own machine.`, run: (ctx) => ctx.wait(600) },
  ],
};

const ep09Cost = ep09F.cost;
const ep09Secs = 1_000_000 / ep09Cost.tokens_per_s;
const ep09s9State = { lines: [] };

/** ep09-s9. */
export const ep09Scene9 = {
  id: "ep09-s9",
  title: "The bill",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 912 });
    const kw = ep09Cost.watts / 1000;
    const lines = [
      [`1,000,000 tokens ÷ ${ep09Cost.tokens_per_s} tokens/s = ${formatThousands(ep09Secs)} s = ${sceneN(ep09Cost.hours_per_million, 2)} hours`, "sun"],
      [`${ep09Cost.watts} W = ${sceneN(kw, 2)} kW;  ${sceneN(ep09Cost.hours_per_million, 2)} h × ${sceneN(kw, 2)} kW = ${sceneN(ep09Cost.kwh, 2)} kWh`, "mem"],
      [`${sceneN(ep09Cost.kwh, 2)} kWh × ${sceneN(ep09Cost.price_per_kwh, 2)} a kWh = ${sceneN(ep09Cost.electricity_per_million, 2)} per million tokens`, "mem"],
      [`an API, for comparison: about ${sceneN(ep09Cost.api_per_million, 2)} per million tokens`, "gpu"],
    ];
    ep09s9State.lines = lines.map(([t, tone], i) => {
      const node = sceneText(ctx, ctx.root, t, 160, 170 + i * 80, { cls: "scene-label", size: 30, tone });
      node.setAttribute("opacity", "0");
      return node;
    });
    ep09Dated(ctx, ctx.root, 560).textContent = `Illustration, as of ${ep09Cost.as_of}: prices in any currency, round figures`;
  },
  beats: [
    { caption: `What does a million tokens cost at home? At ${ep09Cost.tokens_per_s} tokens a second, 1,000,000 ÷ ${ep09Cost.tokens_per_s} = ${formatThousands(ep09Secs)} seconds: ${sceneN(ep09Cost.hours_per_million, 2)} hours.`, run: (ctx) => sceneFadeIn(ctx, ep09s9State.lines[0], 800) },
    { caption: `The machine draws about ${ep09Cost.watts} watts. ${sceneN(ep09Cost.hours_per_million, 2)} hours of that is ${sceneN(ep09Cost.kwh, 2)} kWh, or ${sceneN(ep09Cost.electricity_per_million, 2)} at ${sceneN(ep09Cost.price_per_kwh, 2)} a kWh.`, run: async (ctx) => { await sceneFadeIn(ctx, ep09s9State.lines[1], 700); await sceneFadeIn(ctx, ep09s9State.lines[2], 700); } },
    { caption: `An API may charge about ${sceneN(ep09Cost.api_per_million, 2)} for the same. Running locally is about privacy, control and working offline, not always about price.`, run: (ctx) => sceneFadeIn(ctx, ep09s9State.lines[3], 700) },
  ],
};
