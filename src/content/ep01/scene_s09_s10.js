/**
 * scene_s09_s10.js — ep01-s9 "Two ways to get a model" (open weights and API
 * models), ep01-d3 "Which kind fits?" (a judgement with a defensible answer)
 * and ep01-s10 "The road ahead" (the prompt sets off for the Splitter).
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { sceneText, scenePill, sceneFadeIn, sceneWord } from "../shared/scene_draw.js";
import { ep01Tiny } from "./ep01_world.js";

const ep01s9State = { open: null, api: null, compare: null };

/**
 * One of the two doors: a framed panel with a title and three lines.
 *
 * @returns {Element} The panel.
 */
function ep01Door(ctx, x, title, tone, lines) {
  const g = ctx.el("g", { opacity: 0 });
  ctx.el("rect", { x, y: 110, width: 600, height: 400, rx: 30, class: "ep01-door", style: `stroke: var(--tone-${tone})` }, g);
  sceneText(ctx, g, title, x + 300, 180, { cls: "scene-title", anchor: "middle", size: 46 });
  lines.forEach((line, i) => sceneText(ctx, g, line, x + 50, 260 + i * 56, { cls: "scene-label" }));
  return g;
}

/**
 * Two hidden panels and a hidden comparison line.
 *
 * @returns {void}
 */
function ep01s9Setup(ctx) {
  stageAmbient(ctx, { seed: 111 });
  ep01s9State.open = ep01Door(ctx, 120, "Open weights", "rose",
    ["a file of all the parameters", "downloaded once", "run on your own machine", "yours to inspect and change"]);
  ep01s9State.api = ep01Door(ctx, 880, "API model", "sky",
    ["the parameters stay with the provider", "you send your text over the internet", "their servers run the model", "the reply comes back to you"]);
  ep01s9State.compare = ctx.el("g", { opacity: 0 });
  sceneText(ctx, ep01s9State.compare, "private, offline, changeable · you supply the machine", 420, 600, { cls: "scene-small", anchor: "middle", tone: "rose" });
  sceneText(ctx, ep01s9State.compare, "no machine needed · your text leaves your machine", 1180, 600, { cls: "scene-small", anchor: "middle", tone: "sky" });
}

/** ep01-s9. */
export const ep01Scene9 = {
  id: "ep01-s9",
  title: "Two ways to get a model",
  kind: "film",
  setup: ep01s9Setup,
  beats: [
    { caption: "Some models are released as open weights: a file holding every parameter. You download it and run it on your own machine.", run: (ctx) => sceneFadeIn(ctx, ep01s9State.open, 900) },
    { caption: "Others are API models: the parameters never leave the provider. You send your text over the internet and get the reply back.", run: (ctx) => sceneFadeIn(ctx, ep01s9State.api, 900) },
    { more: `"Weights" is another name for parameters.

Open weights: you download the file of parameters and run the model on your own computer. Your text never leaves your machine, it works without internet, and you can even change the model. But your computer must be powerful enough to run it.

API model: the company keeps the parameters on its own servers. You send your text over the internet, their computers run the model, and they send back the reply. You need no special hardware, but you must trust them with your text.

Neither is better in general. The right choice depends on privacy, cost and the hardware you have.`, caption: "Open weights keep your text private and work offline, but you supply the machine. An API needs no machine, but your text leaves yours.", run: (ctx) => sceneFadeIn(ctx, ep01s9State.compare, 900) },
  ],
};

const ep01d3State = { ask: null };
const ep01d3Options = [
  { id: "open", label: "Open weights, on the clinic's PC", hint: "" },
  { id: "api", label: "An API model", hint: "The notes would travel over the internet to the provider's servers: outside the building." },
  { id: "either", label: "Either: both keep the notes inside", hint: "Only open weights run inside the building. An API sends the text to the provider." },
  { id: "neither", label: "Neither can summarise notes", hint: "Both kinds can summarise. The question is where the notes have to go." },
];

/** ep01-d3. */
export const ep01Decision3 = {
  id: "ep01-d3",
  title: "Which kind fits?",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 112 });
    sceneText(ctx, ctx.root, "A clinic wants a model to summarise patient notes.", 160, 150, { cls: "scene-label", size: 34 });
    sceneText(ctx, ctx.root, "The notes must never leave the building.", 160, 205, { cls: "scene-label", size: 34, tone: "wrong" });
    ep01d3State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: "Which kind of model fits the clinic?",
      run: async (ctx) => {
        for (;;) {
          ep01d3State.ask.replaceChildren();
          const chosen = await ctx.ask({
            type: "choice", root: ep01d3State.ask, prompt: "Which kind of model fits?", answer: "open",
            options: ep01d3Options.map((o, i) => ({ id: o.id, label: o.label, x: 160 + (i % 2) * 650, y: 290 + Math.floor(i / 2) * 140, width: 620, height: 110 })),
          });
          if (chosen === "open") return;
          ctx.hint(ep01d3Options.find((o) => o.id === chosen).hint, 4500);
          await ctx.wait(4500);
        }
      },
    },
    { more: `The clinic's rule is that patient notes must never leave the building. With an API model, the notes would be sent over the internet to someone else's computers, so that breaks the rule.

With open weights, the model file is downloaded once and runs on the clinic's own PC. The notes stay in the building, and only the model's parameters travelled.

The cost is that the clinic must own a computer powerful enough to run the model. Episode 9 shows how to work out whether a given model fits a given machine.`, caption: "Open weights: the parameters come to the notes, instead of the notes going to the parameters.", run: (ctx) => ctx.wait(600) },
  ],
};

const ep01s10Places = ["The Overlook", "The Splitter", "The Tower", "The Wheel", "The Scroll"];
const ep01s10State = { token: null };

/** ep01-s10. */
export const ep01Scene10 = {
  id: "ep01-s10",
  title: "The road ahead",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 113 });
    ctx.el("line", { x1: 240, y1: 400, x2: 1360, y2: 400, class: "ep01-journey" });
    ep01s10Places.forEach((name, i) => {
      ctx.el("circle", { cx: 240 + i * 280, cy: 400, r: 20, class: "ep01-stop" });
      sceneText(ctx, ctx.root, name, 240 + i * 280, 470, { cls: "scene-small", anchor: "middle" });
    });
    ep01s10State.token = ctx.el("g");
    scenePill(ctx, ep01s10State.token, ep01Tiny.prompt, 0, 0, { size: 24 });
    ep01s10State.token.style.transform = "translate(240px, 330px)";
  },
  beats: [
    {
      caption: `The ${sceneWord(ep01Tiny.prompt.split(" ").length)} words set off. First stop: the Splitter, where text is cut into tokens and turned into numbers.`,
      run: async (ctx) => {
        await ctx.animate(ep01s10State.token, [{ transform: "translate(240px, 330px)" }, { transform: "translate(520px, 330px)" }],
          { duration: 2400, easing: "ease-in-out" });
        ep01s10State.token.style.transform = "translate(520px, 330px)";
      },
    },
  ],
};
