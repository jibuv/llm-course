/**
 * lab1_scenes_a.js — lab1-s1 "The givens", lab1-d1 "One product",
 * lab1-d2 "Scale it" and lab1-d3 "Who wins?".
 */

import { stageAmbient } from "../../../interfaces/stage/ambient.js";
import { sceneText, sceneFadeIn, sceneN } from "../../shared/scene_draw.js";
import { practiceDecision, practiceTable, practiceRound } from "../practice_kit.js";
import { lab1F, lab1H, lab1W, lab1Q, lab1Names, lab1Vec } from "./lab1_world.js";

const lab1s1State = { table: null };

/** lab1-s1. */
export const lab1Scene1 = {
  id: "lab1-s1",
  title: "The givens",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1101 });
    sceneText(ctx, ctx.root, `query q of "${lab1Names[lab1Names.length - 1]}" = ${lab1Vec(lab1Q)}`, 160, 130, { cls: "scene-label", size: 36, tone: "sun" });
    lab1s1State.table = ctx.el("g", { opacity: 0 });
    practiceTable(ctx, lab1s1State.table, [["word", "key k", "value v"], ...lab1Names.map((n, i) => [n, lab1Vec(lab1H.k[i]), lab1Vec(lab1H.v[i])])],
      { x: [160, 520, 900], y: 230, step: 66, tones: ["prompt", "sky", "rose"] });
  },
  beats: [
    { more: { title: "Query, key and value", text: [
  `Each word in the text gets three short lists of numbers from this head. The query says what the current word is looking for. Each word's key says what it offers to be matched against. Each word's value is the information it passes on if it is chosen.`,
  `This head works with ${lab1F.d_head} numbers per list (d_head = ${lab1F.d_head}). We stand at the last word, "${lab1Names[lab1Names.length - 1]}", whose query is ${lab1Vec(lab1Q)}. The head will compare that query with every key in the table, including its own.`,
] },
  caption: `Tiny's second head, at the last word. Its query is ${lab1Vec(lab1Q)}. Every word so far offers a key and a value.`, run: (ctx) => sceneFadeIn(ctx, lab1s1State.table, 900) },
    { caption: `Attention in four moves: multiply q by each key, divide by √${lab1F.d_head}, softmax the scores, mix the values. You do each one.`, run: (ctx) => ctx.wait(900) },
  ],
};

const [lab1P1, lab1P2] = lab1W.products;

/** lab1-d1. */
export const lab1Decision1 = practiceDecision({
  id: "lab1-d1", title: "One product", seed: 1102,
  draw: (ctx) => {
    sceneText(ctx, ctx.root, `q = ${lab1Vec(lab1W.q)};  k of "${lab1W.key_token}" = ${lab1Vec(lab1W.k)}`, 160, 170, { cls: "scene-label", size: 36 });
    sceneText(ctx, ctx.root, "q · k = q₁ × k₁ + q₂ × k₂", 160, 260, { cls: "scene-label", size: 36, tone: "sun" });
  },
  more: { title: "How to work out q · k", text: [
  `Multiply the first numbers together, multiply the second numbers together, then add the two results.`,
  `First pair: ${sceneN(lab1W.q[0], 2)} × ${sceneN(lab1W.k[0], 2)} = ${sceneN(lab1W.products[0], 2)}. Second pair: ${sceneN(lab1W.q[1], 2)} × ${sceneN(lab1W.k[1], 2)} = ${sceneN(lab1W.products[1], 2)}. A negative times a negative is positive, so this second product adds to the total.`,
  "Add them and you have the dot product. A big positive dot product means the query and the key point in a similar direction: this word is a good match.",
] },
  caption: "Start with one key. Multiply the two vectors pair by pair and add. What is q · k?",
  prompt: "What is q · k?",
  options: [
    { id: "right", label: sceneN(lab1W.dot, 2) },
    { id: "minus", label: sceneN(practiceRound(lab1P1 - lab1P2, 2), 2), hint: `Both products are added. ${sceneN(lab1W.q[1], 2)} × ${sceneN(lab1W.k[1], 2)} is positive: minus times minus is plus.` },
    { id: "first", label: sceneN(lab1P1, 2), hint: "That is only q₁ × k₁. Add the second pair, q₂ × k₂, too." },
    { id: "scaled", label: sceneN(lab1W.score, 2), hint: "That is already divided by √2. The dot product comes first." },
  ],
  after: `${sceneN(lab1P1, 2)} + ${sceneN(lab1P2, 2)} = ${sceneN(lab1W.dot, 2)}. Pairs multiplied and added: that is the dot product.`,
});

/** lab1-d2. */
export const lab1Decision2 = practiceDecision({
  id: "lab1-d2", title: "Scale it", seed: 1103,
  draw: (ctx) => {
    sceneText(ctx, ctx.root, `q · k = ${sceneN(lab1W.dot, 2)};  d_head = ${lab1F.d_head}`, 160, 170, { cls: "scene-label", size: 36 });
    sceneText(ctx, ctx.root, "score = q · k ÷ √d_head", 160, 260, { cls: "scene-label", size: 36, tone: "sun" });
  },
  more: { title: "Why divide by √d_head", text: [
  `√${lab1F.d_head} is the number that gives ${lab1F.d_head} when multiplied by itself: ${sceneN(lab1F.sqrt_d, 3)} × ${sceneN(lab1F.sqrt_d, 3)} ≈ ${sceneN(lab1F.sqrt_d * lab1F.sqrt_d, 2)}. So the score is ${sceneN(lab1W.dot, 2)} ÷ ${sceneN(lab1F.sqrt_d, 3)}.`,
  "A dot product adds up one product per number in the list. Real heads use far longer lists, so their dot products get much bigger, and softmax would then give almost all the weight to one word. Dividing by the square root of the list's length keeps scores a similar size whatever the head width.",
] },
  caption: `Now scale it. √${lab1F.d_head} is about ${sceneN(lab1F.sqrt_d, 3)}. What is the score?`,
  prompt: "What is the score?",
  options: [
    { id: "right", label: sceneN(lab1W.score, 2) },
    { id: "half", label: sceneN(practiceRound(lab1W.dot / lab1F.d_head, 2), 2), hint: `Divide by the square root of d_head, about ${sceneN(lab1F.sqrt_d, 3)}, not by ${lab1F.d_head}.` },
    { id: "times", label: sceneN(practiceRound(lab1W.dot * lab1F.sqrt_d, 2), 2), hint: "Divide, don't multiply: scaling keeps scores from growing as heads get wider." },
    { id: "none", label: sceneN(lab1W.dot, 2), hint: "That is the dot product before scaling." },
  ],
  after: `${sceneN(lab1W.dot, 2)} ÷ ${sceneN(lab1F.sqrt_d, 3)} = ${sceneN(lab1W.score, 2)}. Wider heads give bigger dot products; the division keeps them in check.`,
});

const lab1Best = lab1H.scores_last.indexOf(Math.max(...lab1H.scores_last));
const lab1Second = lab1H.scores_last.indexOf([...lab1H.scores_last].sort((a, b) => b - a)[1]);
const lab1Own = lab1Names.length - 1;
const lab1Other = [0, 1, 2, 3, 4].find((i) => i !== lab1Best && i !== lab1Second && i !== lab1Own);

/** lab1-d3. */
export const lab1Decision3 = practiceDecision({
  id: "lab1-d3", title: "Who wins?", seed: 1106,
  draw: (ctx) => {
    practiceTable(ctx, ctx.root, [["word", "score = q · k ÷ √2"], ...lab1Names.map((n, i) => [n, sceneN(lab1H.scores_last[i], 2)])],
      { x: [160, 520], y: 120, step: 52, tones: ["prompt", "sun"] });
  },
  top: 460,
  more: `Each row's score is that word's key dotted with the query, then divided by √${lab1F.d_head}, exactly as you just did for one key.

Softmax keeps the order of the scores: the biggest score always gets the biggest weight. So you can answer by finding the largest number in the score column. A negative score is not an error; it only means a poor match, which will get a weight close to 0.`,
  caption: "The same two moves for every key give five scores. Which word will this head attend to most?",
  prompt: "Which word gets the most attention?",
  options: [
    { id: "right", label: lab1Names[lab1Best] },
    { id: "second", label: lab1Names[lab1Second], hint: `Close, but ${sceneN(lab1H.scores_last[lab1Best], 2)} is the higher score.` },
    { id: "own", label: lab1Names[lab1Own], hint: `A word does not attend to itself by default: its own score is only ${sceneN(lab1H.scores_last[lab1Own], 2)}.` },
    { id: "other", label: lab1Names[lab1Other], hint: "Look for the largest score in the list." },
  ],
  after: `The highest score, ${sceneN(lab1H.scores_last[lab1Best], 2)}, belongs to ${lab1Names[lab1Best]}. Softmax will turn that lead into most of the weight.`,
});
