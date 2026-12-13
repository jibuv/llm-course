/**
 * scene_s07_s08.js — ep11-s7 "Tool calling", ep11-d3 "Model or program?" and
 * ep11-s8 "Agents and MCP".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { ep11F, ep11Card, ep11Box } from "./ep11_world.js";

const ep11Tool = ep11F.tool;
const ep11Sum = ep11Tool.call.input.replace("*", "×");
const ep11Request = `{"tool": "${ep11Tool.call.tool}", "input": "${ep11Tool.call.input}"}`;
const ep11Msgs = [
  ["you", ep11Tool.question, "query"],
  ["model", ep11Request, "tool"],
  ["program", `result: ${ep11Tool.result}`, "draft"],
  ["model", `${ep11Sum} = ${ep11Tool.result}.`, "right"],
];
const ep11s7State = { cards: [] };

/** ep11-s7. */
export const ep11Scene7 = {
  id: "ep11-s7",
  title: "Tool calling",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1109 });
    ep11s7State.cards = ep11Msgs.map(([who, text, tone], i) => {
      const card = ep11Card(ctx, ctx.root, [text], 360, 100 + i * 130, 1080, { tone, size: 32 });
      sceneText(ctx, card, who, 330, 150 + i * 130, { cls: "scene-label", anchor: "end", tone });
      return card;
    });
  },
  beats: [
    { caption: `Models are unreliable at exact sums: each digit is only a likely next token. So give the model a tool. You ask: ${ep11Tool.question}`, run: (ctx) => sceneFadeIn(ctx, ep11s7State.cards[0], 700) },
    { caption: "Instead of guessing, the model writes a request in a fixed format it was trained to produce. This is tool calling.", run: (ctx) => sceneFadeIn(ctx, ep11s7State.cards[1], 700) },
    { caption: `A program, not the model, runs the ${ep11Tool.call.tool} and pastes ${ep11Tool.result} back into the context, like any other text.`, run: (ctx) => sceneFadeIn(ctx, ep11s7State.cards[2], 700) },
    { caption: "The model reads the result and writes the answer. Every arrow here is text going in and out of the context window.", run: (ctx) => sceneFadeIn(ctx, ep11s7State.cards[3], 700) },
  ],
};

const ep11Jobs = [
  ["choose", "pick a tool", "model"],
  ["request", "write request", "model"],
  ["multiply", `do ${ep11Sum}`, "program"],
  ["paste", `paste ${ep11Tool.result}`, "program"],
  ["answer", "write answer", "model"],
];
const ep11d3Hints = {
  choose: "Deciding that a sum needs the calculator is next-token prediction: the model's job.",
  request: "The request is text the model writes, token by token.",
  multiply: "The model never runs code. A program does the arithmetic.",
  paste: "The program puts the result into the context; the model only reads it.",
  answer: "The final sentence is written by the model, reading the result.",
};
const ep11d3State = { ask: null };

/** ep11-d3. */
export const ep11Decision3 = {
  id: "ep11-d3",
  title: "Model or program?",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1110 });
    ep11d3State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: "Who does each job: the model, or the program around it? Drag each job into its tray.",
      run: async (ctx) => {
        ep11d3State.ask.replaceChildren();
        const items = ep11Jobs.map(([id, label], i) => ({ id, label, x: 330 + (i % 3) * 380, y: 150 + Math.floor(i / 3) * 90, width: 300, height: 60 }));
        const targets = [
          { id: "model", label: "the model", colour: "var(--tone-tool)", x: 160, y: 330, width: 1280, height: 100 },
          { id: "program", label: "the program", colour: "var(--tone-draft)", x: 160, y: 470, width: 1280, height: 100 },
        ];
        const pairs = Object.fromEntries(ep11Jobs.map(([id, , who]) => [id, who]));
        await ctx.ask({ type: "drag", multi: true, root: ep11d3State.ask, items, targets, pairs, answer: pairs, hintFor: (id) => ep11d3Hints[id] });
      },
    },
    { caption: "The model only ever writes text. Everything that touches the outside world is done by a program that reads that text.", run: (ctx) => ctx.wait(600) },
  ],
};

const ep11s8State = { loop: null, hub: null };

/** ep11-s8. */
export const ep11Scene8 = {
  id: "ep11-s8",
  title: "Agents and MCP",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1111 });
    ep11s8State.loop = ctx.el("g", { opacity: 0 });
    ctx.el("circle", { cx: 360, cy: 360, r: 190, class: "ep11-link", style: "stroke-dasharray: 14 12" }, ep11s8State.loop);
    ep11Box(ctx, ep11s8State.loop, "model", 360, 170, 220, "prompt");
    ep11Box(ctx, ep11s8State.loop, "tool call", 550, 400, 220, "tool");
    ep11Box(ctx, ep11s8State.loop, "result", 170, 400, 200, "draft");
    sceneText(ctx, ep11s8State.loop, "until the job is done", 360, 620, { cls: "scene-small", anchor: "middle", tone: "muted" });
    ep11s8State.hub = ctx.el("g", { opacity: 0 });
    ep11Box(ctx, ep11s8State.hub, "MCP", 1140, 360, 160, "query");
    ["chat app", "code editor", "your script"].forEach((label, i) => {
      ep11Box(ctx, ep11s8State.hub, label, 880, 200 + i * 160, 220, "prompt");
      ctx.el("line", { class: "ep11-link", x1: 990, y1: 200 + i * 160, x2: 1060, y2: 360 }, ep11s8State.hub);
    });
    ["files", "web search", "calendar"].forEach((label, i) => {
      ep11Box(ctx, ep11s8State.hub, label, 1420, 200 + i * 160, 200, "tool");
      ctx.el("line", { class: "ep11-link", x1: 1220, y1: 360, x2: 1320, y2: 200 + i * 160 }, ep11s8State.hub);
    });
  },
  beats: [
    { caption: "Let the model call tools again and again, choosing each step from the last result, until the job is done. That loop is an agent.", run: (ctx) => sceneFadeIn(ctx, ep11s8State.loop, 900) },
    { caption: "Every app once wired up every tool its own way. MCP, the Model Context Protocol, is one standard plug between apps and tool servers.", run: (ctx) => sceneFadeIn(ctx, ep11s8State.hub, 900) },
    { caption: "Agents bring power and risk: each step can go wrong, and a tool can delete as easily as it reads. Give tools only the access they need.", run: (ctx) => ctx.wait(900) },
  ],
};
