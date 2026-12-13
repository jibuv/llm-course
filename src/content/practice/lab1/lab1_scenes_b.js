/**
 * lab1_scenes_b.js — lab1-d4 "Softmax", lab1-d5 "Mix the values" and
 * lab1-s2 "Check against Tiny".
 */

import { stageAmbient } from "../../../interfaces/stage/ambient.js";
import { sceneText, sceneFadeIn, sceneN, scenePct } from "../../shared/scene_draw.js";
import { practiceDecision, practiceTable, practiceRound } from "../practice_kit.js";
import { lab1F, lab1H, lab1Names, lab1Vec, lab1Exp, lab1ExpSum, lab1Out } from "./lab1_world.js";

const lab1Top = lab1H.weights_last.indexOf(Math.max(...lab1H.weights_last));
const lab1ScoreSum = lab1H.scores_last.reduce((a, b) => a + b, 0);
const lab1ByWeight = lab1H.weights_last.map((w, i) => i).sort((a, b) => lab1H.weights_last[b] - lab1H.weights_last[a]);

/** lab1-d4. */
export const lab1Decision4 = practiceDecision({
  id: "lab1-d4", title: "Softmax", seed: 1107,
  draw: (ctx) => {
    practiceTable(ctx, ctx.root, [["word", "score", "e^score"], ...lab1Names.map((n, i) => [n, sceneN(lab1H.scores_last[i], 2), sceneN(lab1Exp[i], 1)])],
      { x: [160, 460, 700], y: 120, step: 46, tones: ["prompt", "muted", "sun"] });
    sceneText(ctx, ctx.root, `total of e^score = ${sceneN(lab1ExpSum, 1)}`, 1000, 166, { cls: "scene-label", tone: "sun" });
  },
  top: 450,
  more: { title: "How to do softmax by hand", text: [
  `e is a fixed number, about 2.718. e^score means e multiplied by itself "score" times; a calculator's eˣ key does it. The result is always positive, and a bigger score gives a far bigger result.`,
  `Step 1: work out e^score for every word (the middle column). Step 2: add them all: ${lab1Exp.map((x) => sceneN(x, 1)).join(" + ")} = ${sceneN(lab1ExpSum, 1)}. Step 3: divide each one by that total.`,
  `For ${lab1Names[lab1Top]}: ${sceneN(lab1Exp[lab1Top], 1)} ÷ ${sceneN(lab1ExpSum, 1)}. The five weights always add up to 1, so they work like shares of attention.`,
] },
  caption: `Softmax: weight = e^score ÷ the total of all five. What weight does ${lab1Names[lab1Top]} get?`,
  prompt: `Weight of ${lab1Names[lab1Top]}?`,
  options: [
    { id: "right", label: sceneN(lab1H.weights_last[lab1Top], 3) },
    { id: "ratio", label: sceneN(lab1H.scores_last[lab1Top] / lab1ScoreSum, 3), hint: "Softmax uses e^score, not the score itself: exponentiate first, then divide by the total." },
    { id: "equal", label: sceneN(1 / lab1Names.length, 3), hint: "That is equal weight for every word, but the scores are not equal." },
    { id: "raw", label: sceneN(lab1Exp[lab1Top], 1), hint: "That is e^score before dividing by the total of all five." },
  ],
  after: `${sceneN(lab1Exp[lab1Top], 1)} ÷ ${sceneN(lab1ExpSum, 1)} = ${sceneN(lab1H.weights_last[lab1Top], 3)}. ${lab1Names[lab1ByWeight[0]]} takes ${scenePct(lab1H.weights_last[lab1ByWeight[0]])}, ${lab1Names[lab1ByWeight[1]]} ${scenePct(lab1H.weights_last[lab1ByWeight[1]])}.`,
});

const lab1Mean = practiceRound(lab1H.v.reduce((a, v) => a + v[0], 0) / lab1H.v.length, 2);
const lab1Share = practiceRound(lab1H.weights_last[lab1Top] * lab1H.v[lab1Top][0], 2);
const lab1d5State = { out: null };

/** lab1-d5. */
export const lab1Decision5 = practiceDecision({
  id: "lab1-d5", title: "Mix the values", seed: 1109,
  draw: (ctx) => {
    practiceTable(ctx, ctx.root, [["word", "weight w", "value v"], ...lab1Names.map((n, i) => [n, sceneN(lab1H.weights_last[i], 3), lab1Vec(lab1H.v[i])])],
      { x: [160, 460, 700], y: 120, step: 46, tones: ["prompt", "sun", "rose"] });
    lab1d5State.out = sceneText(ctx, ctx.root, `output = ${lab1Vec(lab1Out)}`, 1000, 166, { cls: "scene-label", size: 36, tone: "right" });
    lab1d5State.out.setAttribute("opacity", "0");
  },
  top: 450,
  more: { title: "How to mix the values", text: [
  "Multiply each word's weight by the first number of its value, then add the five results. The second number of the output is made the same way from the second numbers.",
  `First numbers: ${lab1H.weights_last.map((w, i) => `${sceneN(w, 3)} × ${sceneN(lab1H.v[i][0], 2)}`).join(" + ")}.`,
  `That is ${lab1H.weights_last.map((w, i) => sceneN(practiceRound(w * lab1H.v[i][0], 3), 3)).join(" + ")}, which comes to about ${sceneN(lab1Out[0], 2)}. Because ${lab1Names[lab1Top]} has most of the weight, its value dominates the result.`,
] },
  caption: "Last move: output = the sum of weight × value over all five words. What is the output's first number?",
  prompt: "First number of the output?",
  options: [
    { id: "right", label: sceneN(lab1Out[0], 2) },
    { id: "mean", label: sceneN(lab1Mean, 2), hint: "That is a plain average. Each value counts by its weight, not equally." },
    { id: "own", label: sceneN(lab1H.v[lab1Top][0], 2), hint: `Close: ${lab1Names[lab1Top]} dominates, but the other words add a little too.` },
    { id: "share", label: sceneN(lab1Share, 2), hint: `That is ${lab1Names[lab1Top]}'s share only. Add every word's w × v.` },
  ],
  after: `The output is ${lab1Vec(lab1Out)}: mostly ${lab1Names[lab1Top]}'s value ${lab1Vec(lab1H.v[lab1Top])}, with a little of the others mixed in.`,
  reveal: (ctx) => sceneFadeIn(ctx, lab1d5State.out, 700),
});

const lab1Model = lab1F.z_last.slice(lab1F.d_head, 2 * lab1F.d_head);
const lab1s2State = { lines: [] };

/** lab1-s2. */
export const lab1Scene2 = {
  id: "lab1-s2",
  title: "Check against Tiny",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1110 });
    lab1s2State.lines = [
      [`your hand calculation:  ${lab1Vec(lab1Out)}`, "right"],
      [`Tiny's forward pass, head 2:  ${lab1Vec(lab1Model)}`, "sun"],
      [`both heads side by side, on to Wo:  [${lab1F.z_last.map((x) => sceneN(x, 2)).join(", ")}]`, "sky"],
    ].map(([t, tone], i) => {
      const n = sceneText(ctx, ctx.root, t, 160, 200 + i * 90, { cls: "scene-label", size: 36, tone });
      n.setAttribute("opacity", "0");
      return n;
    });
  },
  beats: [
    { caption: `Tiny's own forward pass gives head 2's output as ${lab1Vec(lab1Model)}. Your hand calculation matches.`, run: async (ctx) => { await sceneFadeIn(ctx, lab1s2State.lines[0], 600); await sceneFadeIn(ctx, lab1s2State.lines[1], 600); } },
    { more: `Tiny has ${lab1F.heads.length} heads. Each one has its own query, key and value numbers, so each looks for a different kind of match and produces its own ${lab1F.d_head}-number output.

The outputs are placed side by side into one list of ${lab1F.heads.length * lab1F.d_head} numbers, and the matrix Wo mixes them back into the word's running representation. Everything you did by hand, real models do in the same way, only with many more heads and much longer lists.`,
  caption: "Head 1 does the same with its own q, k and v. The two outputs sit side by side and go on to Wo. That is attention, by hand.", run: (ctx) => sceneFadeIn(ctx, lab1s2State.lines[2], 700) },
  ],
};
