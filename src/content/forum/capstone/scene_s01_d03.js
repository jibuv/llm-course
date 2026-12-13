/**
 * scene_s01_d03.js — capstone-s1 "The line", capstone-d1 "The file",
 * capstone-d2 "Total and active" and capstone-d3 "The template".
 */

import { stageAmbient } from "../../../interfaces/stage/ambient.js";
import { sceneText, sceneFadeIn } from "../../shared/scene_draw.js";
import { capstoneData } from "./capstone_data.js";
import { capstoneCommandDraw, capstoneLight, capstoneDecide, capstoneAsOf, capstoneBpw } from "./capstone_world.js";

const capstoneM = capstoneData.model;
const capstoneS1State = { line: null, note: null };

/** capstone-s1. */
export const capstoneScene1 = {
  id: "capstone-s1",
  title: "The line",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1501 });
    sceneText(ctx, ctx.root, "One line from a real model card", 100, 110, { cls: "scene-label", size: 38 });
    capstoneS1State.line = capstoneCommandDraw(ctx, ctx.root, capstoneData.command, 200);
    capstoneS1State.line.group.setAttribute("opacity", "0");
    capstoneS1State.note = capstoneAsOf(ctx, ctx.root, `${capstoneData.source.label}, as read on ${capstoneData.asOf}. Real pages change; this is how it read then.`, 420);
    capstoneS1State.note.setAttribute("opacity", "0");
  },
  beats: [
    { caption: "This line is copied from the official page of a real model. It downloads the model and starts a chat.", run: (ctx) => sceneFadeIn(ctx, capstoneS1State.line.group, 1200) },
    { more: { title: "How to read a command line", text: [
  `The first piece is the program to run, here ${capstoneData.command[0]}. Everything after it is an option, called a flag. A flag starts with one or two dashes, and many take a value after a space: "-ngl 99" means "set ngl to 99".`,
  "Flags can come in any order, and each one changes one setting. So you can read the line one pill at a time, ask what each setting controls, and decide whether it suits your own machine.",
] },
      caption: "It looks like noise. It is not: almost every piece is something this course taught. Read it piece by piece, then write your own.", run: (ctx) => sceneFadeIn(ctx, capstoneS1State.note, 700) },
  ],
};

const capstoneD1State = { ask: null };

/** capstone-d1. */
export const capstoneDecision1 = {
  id: "capstone-d1",
  title: "The file",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1502 });
    capstoneLight(capstoneCommandDraw(ctx, ctx.root, capstoneData.command, 130).pills, [1]);
    sceneText(ctx, ctx.root, `-hf fetches ${capstoneData.repo} from Hugging Face. Then comes ":Q8_0".`, 100, 340, { cls: "scene-label" });
    capstoneD1State.ask = ctx.el("g");
  },
  beats: [
    {
      more: { title: "What a quant name tells you", text: [
  `-hf downloads a file from Hugging Face. After the colon comes the quant: which rounded version of the weights to fetch. "Q" means quantised, and "8" is the number of bits each weight is rounded to.`,
  `Each block of weights also stores one 16-bit scale. Q8_0 averages ${capstoneBpw.Q8_0} bits a weight, so the scale adds ${(capstoneBpw.Q8_0 - 8).toFixed(1)} bits each: 16 ÷ ${(capstoneBpw.Q8_0 - 8).toFixed(1)} = ${Math.round(16 / (capstoneBpw.Q8_0 - 8))} weights share one scale.`,
  "The name is about precision, not file size, experts or versions: you will work out the size yourself in a moment.",
] },
      caption: "The -hf piece names the model to download. What does the “:Q8_0” at its end tell you?",
      run: (ctx) => capstoneDecide(ctx, capstoneD1State.ask, [
        { id: "quant", label: "An 8-bit quantised file", hint: "" },
        { id: "gb", label: "The file is 8 GB", hint: "Q8 is about bits, not gigabytes. Size = parameters × bits ÷ 8." },
        { id: "experts", label: "It uses 8 experts", hint: "Experts are in the model's design, not the file name's Q part." },
        { id: "version", label: "Version 8 of the model", hint: "Versions are in the name before the colon. Q marks the quantisation." },
      ], "quant"),
    },
    { caption: `Q8_0 stores each weight in 8 bits plus a shared scale: about ${capstoneBpw.Q8_0} bits a weight. Episode 8, The Press.`, run: (ctx) => ctx.wait(600) },
  ],
};

const capstoneD2State = { ask: null };

/** capstone-d2. */
export const capstoneDecision2 = {
  id: "capstone-d2",
  title: "Total and active",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1503 });
    capstoneLight(capstoneCommandDraw(ctx, ctx.root, capstoneData.command, 130).pills, [1]);
    sceneText(ctx, ctx.root, `The model card: ${capstoneM.totalB}B parameters in total, ${capstoneM.activeB}B activated;`, 100, 320, { cls: "scene-label" });
    sceneText(ctx, ctx.root, `${capstoneM.experts} experts, ${capstoneM.activeExperts} used for each token.`, 100, 365, { cls: "scene-label" });
    capstoneD2State.ask = ctx.el("g");
  },
  beats: [
    {
      more: { title: "Total and active parameters", text: [
  `A mixture of experts splits part of each layer into many small expert networks: ${capstoneM.experts} here. For each token a small router picks only ${capstoneM.activeExperts} of them, so only about ${capstoneM.activeB}B of the ${capstoneM.totalB}B parameters do any work.`,
  "Writing speed is limited by how many bytes must be read from memory for each new token, and only the active experts are read. So the speed follows the active number.",
  `Memory is different: the router may pick any expert for the next token, so all ${capstoneM.totalB}B must be loaded. Memory follows the total.`,
] },
      caption: "The name says 30B-A3B: a mixture of experts. Which number decides how fast it can write?",
      run: (ctx) => capstoneDecide(ctx, capstoneD2State.ask, [
        { id: "active", label: `${capstoneM.activeB}B, the active ones`, hint: "" },
        { id: "total", label: `${capstoneM.totalB}B, the total`, hint: `${capstoneM.totalB}B decides the memory: every expert is loaded. Speed depends on what each token reads.` },
        { id: "experts", label: `${capstoneM.experts}, the experts`, hint: "That counts experts, not parameters read." },
        { id: "both", label: "Their sum", hint: "The active parameters are part of the total, not added to it." },
      ], "active"),
    },
    { caption: `Each token reads only ${capstoneM.activeB}B parameters, so it writes like a small model, while memory must hold all ${capstoneM.totalB}B. Episode 10, The Label Shop.`, run: (ctx) => ctx.wait(600) },
  ],
};

const capstoneD3State = { ask: null };

/** capstone-d3. */
export const capstoneDecision3 = {
  id: "capstone-d3",
  title: "The template",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1504 });
    capstoneLight(capstoneCommandDraw(ctx, ctx.root, capstoneData.command, 130).pills, [2]);
    sceneText(ctx, ctx.root, "--jinja: use the chat template stored inside the file.", 100, 340, { cls: "scene-label" });
    capstoneD3State.ask = ctx.el("g");
  },
  beats: [
    {
      more: `A chat is turned into one long text before the model reads it. The chat template is the recipe for that: which special tokens mark the start and end of each speaker's turn.

The template is stored inside the GGUF file, written in a small language called Jinja. --jinja tells the program to use that stored recipe, so the layout matches what the model saw in training. A wrong layout gives odd, rambling or broken replies, while everything still appears to run.`,
      caption: "The template wraps each message in the special tokens the model was trained on. What happens if it is wrong?",
      run: (ctx) => capstoneDecide(ctx, capstoneD3State.ask, [
        { id: "odd", label: "Odd, rambling or broken answers", hint: "" },
        { id: "nothing", label: "Nothing; text is text", hint: "The model learned one exact layout of roles and markers. A different one is text it never saw." },
        { id: "crash", label: "The program refuses to start", hint: "It usually starts fine; the damage shows in the answers." },
        { id: "slow", label: "Only the speed drops", hint: "Speed is the same; quality suffers." },
      ], "odd"),
    },
    { caption: "Episode 6: chat is one long text in a fixed layout. The wrong template is one of the repair shop's classic faults, Episode 14.", run: (ctx) => ctx.wait(600) },
  ],
};
