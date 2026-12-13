/**
 * lab4_scenes_a.js — lab4-s1 "The plan", lab4-d1 "Chunk", lab4-d2 "Embed a
 * chunk" and lab4-d3 "The dot product".
 */

import { stageAmbient } from "../../../interfaces/stage/ambient.js";
import { sceneText, sceneFadeIn, sceneN, scenePill } from "../../shared/scene_draw.js";
import { practiceDecision, practiceTable, practiceRound } from "../practice_kit.js";
import { lab4E, lab4R, lab4C, lab4Row, lab4Sentence, lab4Vec, lab4Mean } from "./lab4_world.js";

const lab4s1State = { pills: null };

/** lab4-s1. */
export const lab4Scene1 = {
  id: "lab4-s1",
  title: "The plan",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1401 });
    sceneText(ctx, ctx.root, `question: "${lab4R.query}" · library: Tiny's ${lab4Sentence.pieces} different sentences`, 160, 150, { cls: "scene-label", size: 34, tone: "prompt" });
    lab4s1State.pills = ctx.el("g", { opacity: 0 });
    ["1 chunk the text", "2 embed each chunk", "3 rank by cosine", "4 assemble the prompt"].forEach((t, i) => {
      scenePill(ctx, lab4s1State.pills, t, 480 + (i % 2) * 640, 280 + Math.floor(i / 2) * 120, { tone: "sky" });
    });
  },
  beats: [
    { caption: `You will build a small RAG pipeline on Tiny's own sentences, to answer the question "${lab4R.query}".`, run: (ctx) => sceneFadeIn(ctx, lab4s1State.pills, 900) },
    { more: { title: "What RAG is", text: [
  "RAG stands for retrieval-augmented generation. A model only knows what was in its training data and what is in front of it in the prompt. RAG finds relevant text in your own documents and puts it into the prompt, so the model can answer from it.",
  "Chunk: cut the documents into pieces small enough to fit in a prompt. Embed: turn each piece into a list of numbers that captures its meaning. Rank: compare the question's numbers with every piece's numbers. Assemble: place the best pieces before the question.",
] },
  caption: "Four steps: cut the text into chunks, turn each into a vector, rank them against the question, and put the best into the prompt.", run: (ctx) => ctx.wait(900) },
  ],
};

const lab4Four = lab4C.rows.find((r) => r.size === 4);
const lab4Three = lab4C.rows.find((r) => r.size === 3);

/** lab4-d1. */
export const lab4Decision1 = practiceDecision({
  id: "lab4-d1", title: "Chunk", seed: 1402,
  draw: (ctx) => {
    sceneText(ctx, ctx.root, `the library: ${lab4C.tokens} tokens`, 160, 180, { cls: "scene-label", size: 40 });
    sceneText(ctx, ctx.root, `cut into pieces of ${lab4Four.size} tokens, no overlap`, 160, 270, { cls: "scene-label", size: 36, tone: "sun" });
  },
  more: `Pieces of ${lab4Four.size} tokens with no overlap: each chunk uses up ${lab4Four.size} tokens, so divide the total by ${lab4Four.size}. ${lab4C.tokens} ÷ ${lab4Four.size} has no remainder here, so every chunk is full.

A fixed size is simple but blind: it cuts wherever the count says, often in the middle of a sentence. That is why the next steps cut along sentences instead.`,
  caption: `How many chunks do ${lab4C.tokens} tokens make in pieces of ${lab4Four.size}?`,
  prompt: "How many chunks?",
  options: [
    { id: "right", label: String(lab4Four.pieces) },
    { id: "tokens", label: String(lab4C.tokens), hint: "That counts tokens, not pieces." },
    { id: "size", label: String(lab4Four.size), hint: "That is the size of each piece. Divide the total by it." },
    { id: "three", label: String(lab4Three.pieces), hint: `That is for pieces of ${lab4Three.size}.` },
  ],
  after: `${lab4C.tokens} ÷ ${lab4Four.size} = ${lab4Four.pieces}. For the next steps we cut along sentences instead: ${lab4Sentence.pieces} chunks of ${lab4Sentence.size} tokens.`,
});

const lab4All = lab4Row.chunk.split(" ");
const lab4Sum = lab4Row.words.reduce((acc, w) => acc.map((x, d) => practiceRound(x + lab4E[w][d], 3)), [0, 0, 0, 0]);

/** lab4-d2. */
export const lab4Decision2 = practiceDecision({
  id: "lab4-d2", title: "Embed a chunk", seed: 1403,
  draw: (ctx) => {
    sceneText(ctx, ctx.root, `chunk: "${lab4Row.chunk}" · rule: ${lab4R.rule}`, 120, 110, { cls: "scene-small", tone: "muted" });
    practiceTable(ctx, ctx.root, [["word", "embedding"], ...lab4Row.words.map((w) => [w, lab4Vec(lab4E[w], 1)])],
      { x: [160, 360], y: 170, step: 46, tones: ["prompt", "sky"] });
  },
  layout: "grid",
  top: 420,
  more: { title: "How to average vectors", text: [
  `Average each position separately. For the first number, add the first numbers of all ${lab4Row.words.length} content words and divide by ${lab4Row.words.length}. Then do the same for the second, third and fourth numbers.`,
  `The sums of the four positions are ${lab4Vec(lab4Sum)}. Divide each by ${lab4Row.words.length}.`,
  "Averaging gives one vector for the whole chunk. It is quick, but it blurs: a cat sentence and a dog sentence end up with very similar averages.",
] },
  caption: "Average the content words' embeddings, dimension by dimension. Which vector stands for this chunk?",
  prompt: "The chunk's vector?",
  options: [
    { id: "right", label: lab4Vec(lab4Row.vector) },
    { id: "sum", label: lab4Vec(lab4Sum, 1), hint: `That is the sum. Divide by ${lab4Row.words.length} for the average.` },
    { id: "all", label: lab4Vec(lab4Mean(lab4All)), hint: "The rule leaves out 'the' and '.'; average the content words only." },
    { id: "first", label: lab4Vec(lab4E[lab4Row.words[0]], 1), hint: "That is the first word alone. Use all of them." },
  ],
  after: `${lab4Vec(lab4Row.vector)}. The question gets a vector the same way: "${lab4R.query}" → ${lab4Vec(lab4R.query_vector, 2)}.`,
});

const lab4Q = lab4R.query_vector;
const lab4Products = lab4Q.map((q, d) => q * lab4Row.vector[d]);

/** lab4-d3. */
export const lab4Decision3 = practiceDecision({
  id: "lab4-d3", title: "The dot product", seed: 1405,
  draw: (ctx) => {
    sceneText(ctx, ctx.root, `question q = ${lab4Vec(lab4Q, 2)}`, 160, 170, { cls: "scene-label", size: 36, tone: "sun" });
    sceneText(ctx, ctx.root, `chunk c = ${lab4Vec(lab4Row.vector)}`, 160, 240, { cls: "scene-label", size: 36, tone: "sky" });
    sceneText(ctx, ctx.root, "q · c = q₁c₁ + q₂c₂ + q₃c₃ + q₄c₄", 160, 320, { cls: "scene-label", size: 32 });
  },
  more: `The same move as in attention: multiply the first numbers together, the second numbers together, and so on, then add all four results.

${lab4Q.map((q, d) => `${sceneN(q, 2)} × ${sceneN(lab4Row.vector[d], 3)}`).join(", ")}. Work out each product, then add them. Keep all the decimals until the end, and round only the final answer.`,
  caption: "First the dot product of the question and the chunk. Multiply pair by pair and add. What is q · c?",
  prompt: "What is q · c?",
  options: [
    { id: "right", label: sceneN(lab4Row.dot, 4) },
    { id: "first", label: sceneN(lab4Products[0], 4), hint: "That is only the first pair. Add all four products." },
    { id: "add", label: sceneN([...lab4Q, ...lab4Row.vector].reduce((a, b) => a + b, 0), 4), hint: "That adds every number. Multiply pair by pair first." },
    { id: "cos", label: sceneN(lab4Row.cosine, 4), hint: "That is already the cosine. The plain dot product comes first." },
  ],
  after: `${lab4Products.map((p) => sceneN(p, 5)).join(" + ")} = ${sceneN(lab4Products.reduce((a, b) => a + b, 0), 5)}, about ${sceneN(lab4Row.dot, 4)}.`,
});
