/**
 * lab3_scenes_a.js — lab3-s1 "The job", lab3-d1 "Count the numbers",
 * lab3-d2 "Start at zero" and lab3-d3 "One entry of B × A".
 */

import { stageAmbient } from "../../../interfaces/stage/ambient.js";
import { sceneText, sceneFadeIn, sceneN, scenePct } from "../../shared/scene_draw.js";
import { practiceDecision, practiceRound } from "../practice_kit.js";
import { lab3L, lab3Wo, lab3Prompt, lab3Target, lab3First, lab3Last, lab3Size, lab3Bars } from "./lab3_world.js";

const lab3s1State = { bars: null, note: null };
const lab3Start = lab3First.probes[lab3Prompt];

/** lab3-s1. */
export const lab3Scene1 = {
  id: "lab3-s1",
  title: "The job",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1301 });
    sceneText(ctx, ctx.root, `"${lab3Prompt} …"`, 160, 140, { cls: "scene-label", size: 40, tone: "prompt" });
    lab3s1State.bars = lab3Bars(ctx, ctx.root, 340, 230, 700);
    lab3s1State.bars.set(lab3Start);
    lab3s1State.note = sceneText(ctx, ctx.root, `Wo: ${lab3Size} × ${lab3Size} = ${lab3L.full_params} numbers, frozen. Learn instead: B (${lab3Size} × ${lab3L.rank}) and A (${lab3L.rank} × ${lab3Size}).`, 160, 480, { cls: "scene-label", tone: "sun" });
    lab3s1State.note.setAttribute("opacity", "0");
  },
  beats: [
    { caption: `The job: teach Tiny to say "${lab3Target}" here instead of "mat", which it now gives ${scenePct(lab3Start.mat)}. Without touching its own weights.`, run: (ctx) => ctx.wait(900) },
    { more: { title: "What a LoRA adds", text: [
  `Wo is one of Tiny's weight matrices: a ${lab3Size} × ${lab3Size} grid of ${lab3L.full_params} numbers. A LoRA leaves every one of them frozen and learns a correction instead.`,
  `The correction is B × A. B is a column of ${lab3Size} numbers and A is a row of ${lab3Size} numbers; multiplying them gives a full ${lab3Size} × ${lab3Size} grid. The model then uses Wo′ = Wo + B × A wherever it used Wo.`,
  `"Rank ${lab3L.rank}" means B has ${lab3L.rank} column and A has ${lab3L.rank} row. A higher rank gives the correction more freedom, at the cost of more numbers to train.`,
] },
  caption: `A LoRA freezes the matrix Wo and learns a small change beside it: Wo′ = Wo + B × A, with rank ${lab3L.rank}.`, run: (ctx) => sceneFadeIn(ctx, lab3s1State.note, 800) },
  ],
};

const lab3B = lab3Size * lab3L.rank;

/** lab3-d1. */
export const lab3Decision1 = practiceDecision({
  id: "lab3-d1", title: "Count the numbers", seed: 1302,
  draw: (ctx) => {
    sceneText(ctx, ctx.root, `B is ${lab3Size} × ${lab3L.rank} · A is ${lab3L.rank} × ${lab3Size}`, 160, 180, { cls: "scene-label", size: 40 });
    sceneText(ctx, ctx.root, `Wo is ${lab3Size} × ${lab3Size}`, 160, 270, { cls: "scene-label", size: 32, tone: "muted" });
  },
  more: `Count the numbers in each piece. A grid of r rows and c columns holds r × c numbers.

B is ${lab3Size} × ${lab3L.rank}, so it holds ${lab3Size} × ${lab3L.rank} = ${lab3B} numbers. A is ${lab3L.rank} × ${lab3Size}, which also holds ${lab3B}. Add the two. Compare that with Wo itself: ${lab3Size} × ${lab3Size} = ${lab3L.full_params}.`,
  caption: "How many numbers does this LoRA train, B and A together?",
  prompt: "How many trained numbers?",
  options: [
    { id: "right", label: String(lab3L.lora_params) },
    { id: "full", label: String(lab3L.full_params), hint: "That is Wo itself, which the LoRA leaves frozen." },
    { id: "one", label: String(lab3B), hint: "That is B alone. A has as many again: add both." },
    { id: "rank", label: String(lab3L.rank), hint: `The rank is ${lab3L.rank}; count every entry of B and A.` },
  ],
  after: `${lab3B} + ${lab3B} = ${lab3L.lora_params}, half of Wo's ${lab3L.full_params}. In a real model the saving is far bigger, as you will see.`,
});

/** lab3-d2. */
export const lab3Decision2 = practiceDecision({
  id: "lab3-d2", title: "Start at zero", seed: 1303,
  draw: (ctx) => {
    sceneText(ctx, ctx.root, `at step 0: A = [${lab3First.A.map((x) => sceneN(x, 2)).join(", ")}]`, 160, 170, { cls: "scene-label", size: 34 });
    sceneText(ctx, ctx.root, `B = [${lab3First.B.map((x) => sceneN(x, 2)).join(", ")}]`, 160, 240, { cls: "scene-label", size: 34, tone: "sun" });
  },
  layout: "grid",
  top: 360,
  more: `Every entry of B × A is one B number times one A number. If every B number is 0, every product is 0, so B × A is a grid of zeros and Wo′ = Wo + 0 = Wo.

That means the fine-tune starts from exactly the original model: nothing is broken at step 0. A is random so that, as soon as B moves away from 0, the different entries change in different ways. If both started at 0, their gradients would also be 0 and nothing would ever move.`,
  caption: "A starts as small random numbers, but B starts as all zeros. Why?",
  prompt: "Why does B start at zero?",
  options: [
    { id: "right", label: "So B × A = 0 and Tiny starts unchanged" },
    { id: "rate", label: "So the learning rate can be larger", hint: "Zero is about the starting point, not the step size." },
    { id: "fast", label: "Because zeros train faster", hint: "Zeros are not faster. Ask what B × A equals at the start." },
    { id: "memory", label: "To save memory", hint: "Zeros take the same memory as any number." },
  ],
  after: "Anything times zero is zero, so Wo′ = Wo at step 0. Training then grows the change from nothing.",
});

const lab3Pairs = [];
for (let i = 0; i < lab3Size; i += 1) for (let j = 0; j < lab3Size; j += 1) lab3Pairs.push([i, j]);
const [lab3I, lab3J] = lab3Pairs.sort((p, q) => Math.abs(lab3Last.B[q[0]] * lab3Last.A[q[1]]) - Math.abs(lab3Last.B[p[0]] * lab3Last.A[p[1]]))[0];
export const lab3Entry = practiceRound(lab3Last.B[lab3I] * lab3Last.A[lab3J], 3);
export const lab3EntryAt = [lab3I, lab3J];
const lab3Dot = practiceRound(lab3Last.B.reduce((acc, b, i) => acc + b * lab3Last.A[i], 0), 3);

/** lab3-d3. */
export const lab3Decision3 = practiceDecision({
  id: "lab3-d3", title: "One entry of B × A", seed: 1305,
  draw: (ctx) => {
    sceneText(ctx, ctx.root, `after ${lab3Last.step} steps: B = [${lab3Last.B.map((x) => sceneN(x, 3)).join(", ")}]`, 160, 160, { cls: "scene-label", size: 32 });
    sceneText(ctx, ctx.root, `A = [${lab3Last.A.map((x) => sceneN(x, 3)).join(", ")}]`, 160, 220, { cls: "scene-label", size: 32 });
    sceneText(ctx, ctx.root, `entry (row ${lab3I + 1}, column ${lab3J + 1}) of B × A = B${lab3I + 1} × A${lab3J + 1}`, 160, 310, { cls: "scene-label", size: 32, tone: "sun" });
  },
  more: { title: "How to find one entry of B × A", text: [
  `With rank ${lab3L.rank}, entry (row i, column j) of B × A is simply the i-th number of B times the j-th number of A.`,
  `Row ${lab3I + 1} means B's number ${lab3I + 1}: ${sceneN(lab3Last.B[lab3I], 3)}. Column ${lab3J + 1} means A's number ${lab3J + 1}: ${sceneN(lab3Last.A[lab3J], 3)}. Multiply them: ${sceneN(lab3Last.B[lab3I], 3)} × ${sceneN(lab3Last.A[lab3J], 3)}.`,
  "Watch the signs: a positive times a positive is positive, and a negative times a negative is also positive. Only mixed signs give a negative entry.",
] },
  caption: `B × A is a ${lab3Size} × ${lab3Size} grid: one entry for each pair of a B number and an A number. What is entry (${lab3I + 1}, ${lab3J + 1})?`,
  prompt: "That entry of B × A?",
  options: [
    { id: "right", label: sceneN(lab3Entry, 3) },
    { id: "sum", label: sceneN(lab3Last.B[lab3I] + lab3Last.A[lab3J], 3), hint: `Multiply, don't add: B${lab3I + 1} × A${lab3J + 1}.` },
    { id: "dot", label: sceneN(lab3Dot, 3), hint: "That adds all four products into one number. Here each entry is a single product." },
    { id: "b", label: sceneN(lab3Last.B[lab3I], 3), hint: `That is B${lab3I + 1} alone; multiply it by A${lab3J + 1}.` },
  ],
  after: `So the new Wo′ has entry (${lab3I + 1}, ${lab3J + 1}) = ${sceneN(lab3Wo[lab3I][lab3J], 2)} + ${sceneN(lab3Entry, 3)} = ${sceneN(lab3Wo[lab3I][lab3J] + lab3Entry, 3)}. Wo itself never changed.`,
});
