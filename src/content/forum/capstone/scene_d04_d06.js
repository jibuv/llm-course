/**
 * scene_d04_d06.js — capstone-d4 "Offloading", capstone-d5 "The window",
 * capstone-s2 "Your machine" and capstone-d6 "Choose the file".
 */

import { stageAmbient } from "../../../interfaces/stage/ambient.js";
import { sceneText, sceneFadeIn, sceneN } from "../../shared/scene_draw.js";
import { capstoneData } from "./capstone_data.js";
import {
  capstoneCommandDraw, capstoneLight, capstoneDecide, capstoneAsOf, capstoneMachine, capstoneBpw,
  capstoneWeightsGb, capstoneThousands,
} from "./capstone_world.js";

const capstoneM2 = capstoneData.model;
/** A number flag's value, read from the card's own line: "-c" gives the window. */
const capstoneFlag = (flag) => Number(capstoneData.command.find((p) => p.startsWith(`${flag} `)).slice(flag.length + 1));
const capstoneCtx = capstoneFlag("-c");
const capstoneReply = capstoneFlag("-n");
const capstoneD4State = { ask: null };

/** capstone-d4. */
export const capstoneDecision4 = {
  id: "capstone-d4",
  title: "Offloading",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1505 });
    capstoneLight(capstoneCommandDraw(ctx, ctx.root, capstoneData.command, 130).pills, [4, 6]);
    sceneText(ctx, ctx.root, `-ngl 99 and -sm row. The model has ${capstoneM2.layers} layers.`, 100, 340, { cls: "scene-label" });
    capstoneD4State.ask = ctx.el("g");
  },
  beats: [
    {
      more: { title: "Layers on the card", text: [
  `-ngl is short for "number of GPU layers". The model is a stack of ${capstoneM2.layers} layers. Each layer placed on the graphics card runs from its fast memory; any layer left behind runs on the processor from slower system memory.`,
  `The program puts as many layers on the card as it is asked for, up to all ${capstoneM2.layers}. Asking for 99 is a common shorthand for "all of them", because no layer count here is that high.`,
  "-sm row only matters with two or more cards: it splits each layer between them. -fa switches on a faster way to compute attention, and --color only colours the text.",
] },
      caption: "-ngl sets how many layers go onto the graphics card. What does 99 mean for this model?",
      run: (ctx) => capstoneDecide(ctx, capstoneD4State.ask, [
        { id: "all", label: `All ${capstoneM2.layers} layers on the card`, hint: "" },
        { id: "pct", label: "99% of the weights on the card", hint: "It counts layers, not a percentage." },
        { id: "gb", label: "99 GB of memory reserved", hint: "It counts layers, not gigabytes." },
        { id: "threads", label: "99 processor threads", hint: "Threads have their own setting; -ngl is about the graphics card." },
      ], "all"),
    },
    { caption: `99 is more than ${capstoneM2.layers}, so every layer goes on the card. -sm row splits each layer across several cards, if you have them. Episode 9: offloading.`, run: (ctx) => ctx.wait(600) },
  ],
};

const capstoneD5State = { ask: null };

/** capstone-d5. */
export const capstoneDecision5 = {
  id: "capstone-d5",
  title: "The window",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1506 });
    capstoneLight(capstoneCommandDraw(ctx, ctx.root, capstoneData.command, 130).pills, [12, 13, 14]);
    sceneText(ctx, ctx.root, `-c ${capstoneCtx}: the window, in tokens · -n ${capstoneReply}: the longest reply`, 100, 320, { cls: "scene-label" });
    sceneText(ctx, ctx.root, "--no-context-shift: what to do when the window is full.", 100, 365, { cls: "scene-label" });
    capstoneD5State.ask = ctx.el("g");
  },
  beats: [
    {
      more: { title: "Window, reply and a full window", text: [
  `-c ${capstoneCtx} sets the window: at most ${capstoneThousands(capstoneCtx)} tokens of prompt and reply together. -n ${capstoneReply} caps the reply at ${capstoneThousands(capstoneReply)} tokens.`,
  `So a prompt of up to ${capstoneThousands(capstoneCtx)} − ${capstoneThousands(capstoneReply)} = ${capstoneThousands(capstoneCtx - capstoneReply)} tokens still leaves room for the longest reply.`,
  "If the window fills anyway, many runners shift it: they throw away the oldest tokens and carry on, silently. --no-context-shift turns that off, so generation stops instead of quietly forgetting the start of the chat.",
] },
      caption: "Without the last flag, a full window silently drops its oldest tokens and carries on. What does that flag choose instead?",
      run: (ctx) => capstoneDecide(ctx, capstoneD5State.ask, [
        { id: "stop", label: "Stop, rather than forget silently", hint: "" },
        { id: "grow", label: "Grow the window without limit", hint: "The window is fixed by training and by memory; nothing grows it on the fly." },
        { id: "summary", label: "Summarise the old part", hint: "Runners do not summarise for you." },
        { id: "faster", label: "Skip the KV cache to save time", hint: "The cache is always used; this flag is about a full window." },
      ], "stop"),
    },
    { caption: `Episode 6: silent truncation drops the start of the chat, often the instructions. The prompt can use ${capstoneThousands(capstoneCtx - capstoneReply)} tokens and still leave the full reply room.`, run: (ctx) => ctx.wait(600) },
  ],
};

const capstoneQuants = ["fp16", "Q8_0", "Q6_K", "Q4_K_M"];
const capstoneS2State = { bars: null, limit: null };

/** capstone-s2. */
export const capstoneScene2 = {
  id: "capstone-s2",
  title: "Your machine",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1507 });
    sceneText(ctx, ctx.root, `Your machine: a graphics card with ${capstoneMachine.vramGb} GB at ${capstoneMachine.gbPerS} GB/s`, 100, 110, { cls: "scene-label", size: 34 });
    sceneText(ctx, ctx.root, `weights in GB = ${capstoneM2.totalB} billion × bits per weight ÷ 8`, 100, 170, { cls: "scene-label", tone: "flag" });
    const unit = 13;
    capstoneS2State.bars = ctx.el("g", { opacity: 0 });
    capstoneQuants.forEach((quant, i) => {
      const gb = capstoneWeightsGb(quant);
      const y = 240 + i * 80;
      sceneText(ctx, capstoneS2State.bars, quant, 320, y + 9, { cls: "scene-label", anchor: "end" });
      ctx.el("rect", { class: gb <= capstoneMachine.vramGb ? "forum-bar-fit" : "forum-bar-over", x: 340, y: y - 18, width: Math.min(gb, 70) * unit, height: 36, rx: 8 }, capstoneS2State.bars);
      sceneText(ctx, capstoneS2State.bars, `${capstoneM2.totalB} × ${capstoneBpw[quant]} ÷ 8 = ${sceneN(gb, 2)} GB`, 360 + Math.min(gb, 70) * unit - (gb > 60 ? 420 : 0), y + 9, { cls: "scene-small" });
    });
    capstoneS2State.limit = ctx.el("g", { opacity: 0 });
    ctx.el("line", { class: "forum-limit", x1: 340 + capstoneMachine.vramGb * unit, y1: 210, x2: 340 + capstoneMachine.vramGb * unit, y2: 560 }, capstoneS2State.limit);
    sceneText(ctx, capstoneS2State.limit, `${capstoneMachine.vramGb} GB`, 340 + capstoneMachine.vramGb * unit, 595, { cls: "scene-small", anchor: "middle", tone: "flag" });
    capstoneAsOf(ctx, ctx.root, `Illustration, as of ${capstoneMachine.asOf}: round figures for a high-end gaming card.`);
  },
  beats: [
    { more: { title: "How to work out a file size", text: [
  `${capstoneM2.totalB} billion weights × bits per weight gives billions of bits. Divide by 8, because a byte is 8 bits, and you have billions of bytes: gigabytes.`,
  `For Q4_K_M: ${capstoneM2.totalB} × ${capstoneBpw.Q4_K_M} = ${(capstoneM2.totalB * capstoneBpw.Q4_K_M).toFixed(2)}, then ÷ 8 = ${sceneN(capstoneWeightsGb("Q4_K_M"), 2)} GB. Every bar uses the same two steps with its own bits per weight.`,
  "That is the weights alone. The KV cache and working buffers need memory on top, which is why the weights must fit with room to spare.",
] },
      caption: `The card's line downloads Q8_0. Work out each file's size: ${capstoneM2.totalB} billion weights times bits per weight, divided by 8 bits a byte.`, run: (ctx) => sceneFadeIn(ctx, capstoneS2State.bars, 1000) },
    { caption: `Your card holds ${capstoneMachine.vramGb} GB. Q8_0 needs ${sceneN(capstoneWeightsGb("Q8_0"), 2)} GB for the weights alone: the card's own example will not fit on your machine.`, run: (ctx) => sceneFadeIn(ctx, capstoneS2State.limit, 700) },
  ],
};

const capstoneD6State = { ask: null };

/** capstone-d6. */
export const capstoneDecision6 = {
  id: "capstone-d6",
  title: "Choose the file",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1508 });
    sceneText(ctx, ctx.root, `${capstoneMachine.vramGb} GB card. The weights must fit with room to spare.`, 100, 160, { cls: "scene-label", size: 36 });
    sceneText(ctx, ctx.root, capstoneQuants.map((q) => `${q} ${sceneN(capstoneWeightsGb(q), 2)} GB`).join("  ·  "), 100, 260, { cls: "scene-label", tone: "flag" });
    capstoneD6State.ask = ctx.el("g");
  },
  beats: [
    {
      more: `The weights must fit on the card with room left for the KV cache and buffers. Check each option against ${capstoneMachine.vramGb} GB.

fp16 (${sceneN(capstoneWeightsGb("fp16"), 2)} GB) and Q8_0 (${sceneN(capstoneWeightsGb("Q8_0"), 2)} GB) do not fit at all. Q6_K (${sceneN(capstoneWeightsGb("Q6_K"), 2)} GB) is already over ${capstoneMachine.vramGb} before anything else is added. Q4_K_M (${sceneN(capstoneWeightsGb("Q4_K_M"), 2)} GB) leaves ${capstoneMachine.vramGb} − ${sceneN(capstoneWeightsGb("Q4_K_M"), 2)} = ${sceneN(capstoneMachine.vramGb - capstoneWeightsGb("Q4_K_M"), 2)} GB for the rest.`,
      caption: "Which file do you download?",
      run: (ctx) => capstoneDecide(ctx, capstoneD6State.ask, [
        { id: "Q4_K_M", label: `Q4_K_M, ${sceneN(capstoneWeightsGb("Q4_K_M"), 2)} GB`, hint: "" },
        { id: "Q6_K", label: `Q6_K, ${sceneN(capstoneWeightsGb("Q6_K"), 2)} GB`, hint: `${sceneN(capstoneWeightsGb("Q6_K"), 2)} GB is more than the ${capstoneMachine.vramGb} GB card, before any KV cache.` },
        { id: "Q8_0", label: `Q8_0, ${sceneN(capstoneWeightsGb("Q8_0"), 2)} GB`, hint: `The card's own choice, but ${sceneN(capstoneWeightsGb("Q8_0"), 2)} GB will not fit in ${capstoneMachine.vramGb} GB.` },
        { id: "fp16", label: `fp16, ${sceneN(capstoneWeightsGb("fp16"), 2)} GB`, hint: "More than twice the card." },
      ], "Q4_K_M"),
    },
    { caption: `Q4_K_M: ${sceneN(capstoneWeightsGb("Q4_K_M"), 2)} GB, leaving ${sceneN(capstoneMachine.vramGb - capstoneWeightsGb("Q4_K_M"), 2)} GB for the KV cache and buffers. The usual 4-bit choice from Episode 8.`, run: (ctx) => ctx.wait(600) },
  ],
};
