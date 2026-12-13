/**
 * scene_s08_s10.js — ep06-s8 "Chat templates", ep06-s9 "Base and instruct",
 * ep06-d3 "Missing markers" and ep06-s10 "Designing the context".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { ep06F } from "./ep06_world.js";

const ep06Tpl = ep06F.chat.template;
const ep06s8State = { lines: [] };

/** ep06-s8. */
export const ep06Scene8 = {
  id: "ep06-s8",
  title: "Chat templates",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 610 });
    sceneText(ctx, ctx.root, `Illustration, as of ${ep06F.chat.as_of}: each model family has its own markers`, 160, 100, { cls: "scene-small", tone: "muted" });
    ep06s8State.lines = ep06Tpl.map((t, i) => {
      const g = ctx.el("g", { opacity: 0 });
      sceneText(ctx, g, t.role, 300, 210 + i * 110, { cls: "scene-label", anchor: "end", tone: "muted" });
      sceneText(ctx, g, `${t.start}${t.text}${t.end}`, 340, 210 + i * 110, { cls: "scene-token", size: 30, tone: t.role === "assistant" ? "cache" : "prompt" });
      return g;
    });
  },
  beats: [
    { caption: "A chat is not sent as a chat. The program joins it into one text, with special tokens marking who is speaking.", run: async (ctx) => { for (const g of ep06s8State.lines.slice(0, 2)) await sceneFadeIn(ctx, g, 700); } },
    { caption: "The system prompt comes first and sets the rules. The text ends with the assistant's marker: the model predicts what comes next, its own reply.", run: (ctx) => sceneFadeIn(ctx, ep06s8State.lines[2], 800) },
  ],
};

const ep06s9State = { base: null, inst: null };
const ep06Question = ep06Tpl[1].text;

/** ep06-s9. */
export const ep06Scene9 = {
  id: "ep06-s9",
  title: "Base and instruct",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 611 });
    ep06s9State.base = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep06s9State.base, "base model", 160, 170, { cls: "scene-label", size: 34, tone: "edge" });
    sceneText(ctx, ep06s9State.base, `${ep06Question} …`, 160, 230, { cls: "scene-token", size: 28 });
    sceneText(ctx, ep06s9State.base, "continues the text: perhaps more questions, as a quiz would", 160, 280, { cls: "scene-label" });
    ep06s9State.inst = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep06s9State.inst, "instruct model", 160, 400, { cls: "scene-label", size: 34, tone: "cache" });
    sceneText(ctx, ep06s9State.inst, `${ep06Tpl[1].start}${ep06Question}${ep06Tpl[1].end}${ep06Tpl[2].start} …`, 160, 460, { cls: "scene-token", size: 28 });
    sceneText(ctx, ep06s9State.inst, "trained on conversations in this template: it answers", 160, 510, { cls: "scene-label" });
  },
  beats: [
    { caption: "A base model has only learned to continue text. Given a question, it may carry on with more questions, as if writing a quiz.", run: (ctx) => sceneFadeIn(ctx, ep06s9State.base, 900) },
    { caption: "An instruct model was trained further on conversations in its own template, so after the assistant marker it answers. The markers are part of what it learned.", run: (ctx) => sceneFadeIn(ctx, ep06s9State.inst, 900) },
  ],
};

const ep06d3Options = [
  { id: "odd", label: "Replies go odd: no turn is marked", hint: "" },
  { id: "same", label: "Nothing changes", hint: "The model learned to answer after its assistant marker. Without it, where does its turn start?" },
  { id: "load", label: "The model will not load", hint: "The model loads fine; it is the text it reads that is wrong." },
  { id: "faster", label: "It answers faster", hint: "A few marker tokens make no difference to speed. The question is what it predicts." },
];
const ep06d3State = { ask: null };

/** ep06-d3. */
export const ep06Decision3 = {
  id: "ep06-d3",
  title: "Missing markers",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 612 });
    sceneText(ctx, ctx.root, "A chat program sends an instruct model plain text,", 160, 150, { cls: "scene-label", size: 34 });
    sceneText(ctx, ctx.root, "with none of the template's markers.", 160, 200, { cls: "scene-label", size: 34 });
    ep06d3State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: "What is the most likely result?",
      run: async (ctx) => {
        for (;;) {
          ep06d3State.ask.replaceChildren();
          const chosen = await ctx.ask({
            type: "choice", root: ep06d3State.ask, prompt: "Most likely?", answer: "odd",
            options: ep06d3Options.map((o, i) => ({ id: o.id, label: o.label, x: 160 + (i % 2) * 650, y: 280 + Math.floor(i / 2) * 140, width: 620, height: 100 })),
          });
          if (chosen === "odd") return;
          ctx.hint(ep06d3Options.find((o) => o.id === chosen).hint, 4500);
          await ctx.wait(4500);
        }
      },
    },
    { caption: "It continues the text as best it can: rambling, answering for the user, never stopping. A wrong template is one of the commonest local mistakes.", run: (ctx) => ctx.wait(600) },
  ],
};

const ep06s10State = { lines: [] };
const ep06s10Text = [
  ["instructions first", "the system prompt sets the rules for everything after it"],
  ["only what is needed", "every token costs cache memory, reading time and attention"],
  ["the question last", "nearest the reply, where the model writes from"],
  ["count in tokens", "and leave room in the window for the reply itself"],
];

/** ep06-s10. */
export const ep06Scene10 = {
  id: "ep06-s10",
  title: "Designing the context",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 613 });
    ep06s10State.lines = ep06s10Text.map(([a, b], i) => {
      const g = ctx.el("g", { opacity: 0 });
      sceneText(ctx, g, a, 160, 170 + i * 110, { cls: "scene-label", size: 36, tone: "cache" });
      sceneText(ctx, g, b, 160, 215 + i * 110, { cls: "scene-label" });
      return g;
    });
  },
  beats: [
    { caption: "So the context is something to design. Everything in it costs memory and time, and competes for the model's attention.", run: async (ctx) => { for (const g of ep06s10State.lines.slice(0, 2)) await sceneFadeIn(ctx, g, 600); } },
    { caption: "Put the rules first and the question last, count in tokens, and leave room for the reply. The words, and the reply, now travel on to the machine.", run: async (ctx) => { for (const g of ep06s10State.lines.slice(2)) await sceneFadeIn(ctx, g, 600); } },
  ],
};
