/**
 * scene_d07_s04.js — capstone-d7 "Choose the window", capstone-s3 "How fast?",
 * capstone-d8 "Choose the samplers" and capstone-s4 "Your line".
 */

import { stageAmbient } from "../../../interfaces/stage/ambient.js";
import { sceneText, sceneFadeIn, sceneN } from "../../shared/scene_draw.js";
import { capstoneData } from "./capstone_data.js";
import {
  capstoneCommandDraw, capstoneDecide, capstoneMachine, capstoneBpw, capstoneWeightsGb, capstoneKvBytes,
  capstoneKvGb, capstoneTotalGb, capstoneActiveGb, capstoneThousands, capstoneRound,
} from "./capstone_world.js";

const capstoneM3 = capstoneData.model;
const capstoneWindows = [8192, 40960, 65536, 131072];
const capstoneFits = (tokens) => capstoneTotalGb("Q4_K_M", tokens) <= capstoneMachine.vramGb;
const capstoneBest = Math.max(...capstoneWindows.filter(capstoneFits));
const capstoneD7State = { ask: null };

/** capstone-d7. */
export const capstoneDecision7 = {
  id: "capstone-d7",
  title: "Choose the window",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1509 });
    sceneText(ctx, ctx.root, `KV cache per token = 2 × ${capstoneM3.layers} layers × ${capstoneM3.kvHeads} KV heads × ${capstoneM3.headDim} × 2 bytes = ${capstoneThousands(capstoneKvBytes)} bytes`, 100, 120, { cls: "scene-label" });
    sceneText(ctx, ctx.root, `needed = ${sceneN(capstoneWeightsGb("Q4_K_M"), 2)} GB weights + KV cache + ${capstoneMachine.bufferGb} GB buffers ≤ ${capstoneMachine.vramGb} GB`, 100, 180, { cls: "scene-label", tone: "flag" });
    capstoneWindows.forEach((tokens, i) => {
      sceneText(ctx, ctx.root, `${capstoneThousands(tokens)} tokens: KV ${sceneN(capstoneKvGb(tokens), 2)} GB, total ${sceneN(capstoneTotalGb("Q4_K_M", tokens), 2)} GB`, 100 + (i % 2) * 720, 260 + Math.floor(i / 2) * 50, { cls: "scene-small", tone: capstoneFits(tokens) ? "fit" : "over" });
    });
    capstoneD7State.ask = ctx.el("g");
  },
  beats: [
    {
      more: { title: "How to size the KV cache", text: [
  `For every token in the window, each layer stores a key and a value for each KV head. Per token: 2 (key and value) × ${capstoneM3.layers} layers × ${capstoneM3.kvHeads} KV heads × ${capstoneM3.headDim} numbers × 2 bytes each = ${capstoneThousands(capstoneKvBytes)} bytes.`,
  `For ${capstoneThousands(capstoneBest)} tokens: ${capstoneThousands(capstoneKvBytes)} × ${capstoneThousands(capstoneBest)} bytes ≈ ${sceneN(capstoneKvGb(capstoneBest), 2)} GB.`,
  `Add it up: ${sceneN(capstoneWeightsGb("Q4_K_M"), 2)} GB weights + ${sceneN(capstoneKvGb(capstoneBest), 2)} GB cache + ${capstoneMachine.bufferGb} GB buffers = ${sceneN(capstoneTotalGb("Q4_K_M", capstoneBest), 2)} GB. Try the next window up the same way and it no longer fits in ${capstoneMachine.vramGb} GB.`,
] },
      caption: "A longer window means a bigger KV cache (Episode 6). What is the largest window that fits on your card?",
      run: (ctx) => capstoneDecide(ctx, capstoneD7State.ask, capstoneWindows.map((tokens) => ({
        id: String(tokens), label: `${capstoneThousands(tokens)} tokens`,
        hint: capstoneFits(tokens)
          ? `It fits, with ${sceneN(capstoneRound(capstoneMachine.vramGb - capstoneTotalGb("Q4_K_M", tokens)), 2)} GB to spare, but a longer window fits too.`
          : `${sceneN(capstoneTotalGb("Q4_K_M", tokens), 2)} GB is more than ${capstoneMachine.vramGb} GB.`,
      })), String(capstoneBest)),
    },
    { caption: `${capstoneThousands(capstoneBest)} tokens: ${sceneN(capstoneTotalGb("Q4_K_M", capstoneBest), 2)} GB of ${capstoneMachine.vramGb}. The same window as the card's own line.`, run: (ctx) => ctx.wait(600) },
  ],
};

const capstoneDenseTps = capstoneRound(capstoneMachine.gbPerS / capstoneWeightsGb("Q4_K_M"));
const capstoneMoeTps = capstoneRound(capstoneMachine.gbPerS / capstoneActiveGb);
const capstoneS3State = { lines: [] };

/** capstone-s3. */
export const capstoneScene3 = {
  id: "capstone-s3",
  title: "How fast?",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1510 });
    capstoneS3State.lines = [
      [`read for each token = ${capstoneM3.activeB} billion × ${capstoneBpw.Q4_K_M} ÷ 8 = ${sceneN(capstoneActiveGb, 2)} GB`, "flag"],
      [`tokens per second ≤ ${capstoneMachine.gbPerS} ÷ ${sceneN(capstoneActiveGb, 2)} = ${sceneN(capstoneMoeTps, 0)}`, "fit"],
      [`if all ${capstoneM3.totalB}B were read: ${capstoneMachine.gbPerS} ÷ ${sceneN(capstoneWeightsGb("Q4_K_M"), 2)} = ${sceneN(capstoneDenseTps, 0)}`, "muted"],
    ].map(([text, tone], i) => {
      const node = sceneText(ctx, ctx.root, text, 100, 200 + i * 90, { cls: "scene-label", size: 34, tone });
      node.setAttribute("opacity", "0");
      return node;
    });
  },
  beats: [
    { caption: `Episode 9: each new token reads the weights it uses once. Here that is only the ${capstoneM3.activeB}B active parameters.`, run: (ctx) => sceneFadeIn(ctx, capstoneS3State.lines[0], 800) },
    { more: { title: "The speed limit, step by step", text: [
  `Bytes read per token: ${capstoneM3.activeB} billion active weights × ${capstoneBpw.Q4_K_M} bits ÷ 8 = ${sceneN(capstoneActiveGb, 2)} GB.`,
  `The card reads ${capstoneMachine.gbPerS} GB a second, so at most ${capstoneMachine.gbPerS} ÷ ${sceneN(capstoneActiveGb, 2)} = ${sceneN(capstoneMoeTps, 0)} tokens a second.`,
  "This is an upper limit, not a prediction. The router, attention over a growing KV cache and the program's own overheads all take time, so real speeds are well below it.",
] },
      caption: `So at most ${sceneN(capstoneMoeTps, 0)} tokens a second. Real runs are slower: the router, attention and the KV cache cost time too.`, run: (ctx) => sceneFadeIn(ctx, capstoneS3State.lines[1], 800) },
    { caption: `A dense model of the same size would top out near ${sceneN(capstoneDenseTps, 0)}. That gap is why mixtures of experts are popular for home use.`, run: (ctx) => sceneFadeIn(ctx, capstoneS3State.lines[2], 800) },
  ],
};

const capstoneT = capstoneData.thinking;
const capstoneN = capstoneData.nonThinking;
const capstoneD8State = { ask: null };

/** capstone-d8. */
export const capstoneDecision8 = {
  id: "capstone-d8",
  title: "Choose the samplers",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1511 });
    sceneText(ctx, ctx.root, "You want careful, step-by-step answers: the model's thinking mode.", 100, 160, { cls: "scene-label", size: 34 });
    sceneText(ctx, ctx.root, "Each option: temperature · top-k · top-p · min-p", 100, 250, { cls: "scene-small", tone: "muted" });
    capstoneD8State.ask = ctx.el("g");
  },
  beats: [
    {
      more: `In thinking mode the model writes out its reasoning before answering, and the card recommends calmer sampling for it: temperature ${capstoneT.temp}, top-k ${capstoneT.topK}, top-p ${capstoneT.topP}.

Read each option in the order shown: temperature, top-k, top-p, min-p. A temperature of 0 always picks the top token; ${capstoneN.temp} with top-p ${capstoneN.topP} is the card's setting for the other mode. Min-p 0 means min-p is off.`,
      caption: "The model card gives settings for each mode. Which do you use?",
      run: (ctx) => capstoneDecide(ctx, capstoneD8State.ask, [
        { id: "think", label: `${capstoneT.temp} · ${capstoneT.topK} · ${capstoneT.topP} · ${capstoneT.minP}`, hint: "" },
        { id: "greedy", label: "0 · 1 · 1 · 0", hint: "Temperature 0 is greedy decoding. The card warns it causes endless repetition." },
        { id: "non", label: `${capstoneN.temp} · ${capstoneN.topK} · ${capstoneN.topP} · ${capstoneN.minP}`, hint: "The card gives these for non-thinking mode." },
        { id: "hot", label: "1.5 · 0 · 1 · 0", hint: "Temperature 1.5 with no cut-off lets unlikely tokens in: incoherent reasoning. Episode 5." },
      ], "think"),
    },
    { caption: `Thinking mode: temperature ${capstoneT.temp}, top-k ${capstoneT.topK}, top-p ${capstoneT.topP}, min-p off, and a presence penalty of ${capstoneT.presence} against loops in quantised files.`, run: (ctx) => ctx.wait(600) },
  ],
};

const capstoneMine = [
  "./llama-cli", `-hf ${capstoneData.repo}:Q4_K_M`, "--jinja", "-ngl 99",
  `--temp ${capstoneT.temp}`, `--top-k ${capstoneT.topK}`, `--top-p ${capstoneT.topP}`, `--min-p ${capstoneT.minP}`,
  `--presence-penalty ${capstoneT.presence}`, `-c ${capstoneBest}`, "-n 32768", "--no-context-shift",
];
const capstoneS4State = { line: null, sums: null };

/** capstone-s4. */
export const capstoneScene4 = {
  id: "capstone-s4",
  title: "Your line",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1512 });
    sceneText(ctx, ctx.root, "Your line, for your machine", 100, 110, { cls: "scene-label", size: 38 });
    capstoneS4State.line = capstoneCommandDraw(ctx, ctx.root, capstoneMine, 200);
    capstoneS4State.line.group.setAttribute("opacity", "0");
    capstoneS4State.sums = ctx.el("g", { opacity: 0 });
    sceneText(ctx, capstoneS4State.sums, `memory: ${sceneN(capstoneTotalGb("Q4_K_M", capstoneBest), 2)} of ${capstoneMachine.vramGb} GB · speed: at most ${sceneN(capstoneMoeTps, 0)} tokens a second`, 100, 400, { cls: "scene-label", tone: "fit" });
  },
  beats: [
    { more: `Compare your line with the card's, flag by flag. The quant changed from Q8_0 to Q4_K_M, because ${sceneN(capstoneWeightsGb("Q8_0"), 2)} GB cannot fit in ${capstoneMachine.vramGb} GB. -sm row is gone because you have one card.

Everything else stays as the card says: the template, the sampler settings, the window of ${capstoneThousands(capstoneBest)} tokens, which you showed fits at ${sceneN(capstoneTotalGb("Q4_K_M", capstoneBest), 2)} GB.`,
      caption: "Same model, same template, same samplers as the card. Changed: the file, from Q8_0 to Q4_K_M, so it fits your card; and no row split, with one card.", run: (ctx) => sceneFadeIn(ctx, capstoneS4State.line.group, 1200) },
    { caption: "You read a real line piece by piece and rewrote it from arithmetic. That is the whole course in one command.", run: (ctx) => sceneFadeIn(ctx, capstoneS4State.sums, 800) },
  ],
};
