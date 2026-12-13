/**
 * lab4_scenes_b.js — lab4-d4 "Cosine", lab4-d5 "Rank", lab4-d6 "Assemble the
 * prompt" and lab4-s2 "Chunk size matters".
 */

import { stageAmbient } from "../../../interfaces/stage/ambient.js";
import { sceneText, sceneFadeIn, sceneN } from "../../shared/scene_draw.js";
import { practiceDecision, practiceTable } from "../practice_kit.js";
import { lab4R, lab4C, lab4Row } from "./lab4_world.js";

/** lab4-d4. */
export const lab4Decision4 = practiceDecision({
  id: "lab4-d4", title: "Cosine", seed: 1406,
  draw: (ctx) => {
    sceneText(ctx, ctx.root, `q · c = ${sceneN(lab4Row.dot, 4)};  |q| = ${sceneN(lab4Row.len_query, 4)};  |c| = ${sceneN(lab4Row.len_chunk, 4)}`, 160, 170, { cls: "scene-label", size: 34 });
    sceneText(ctx, ctx.root, "cosine = q · c ÷ (|q| × |c|)", 160, 260, { cls: "scene-label", size: 38, tone: "sun" });
  },
  more: { title: "How to work out the cosine", text: [
  `A vector's length is found like the long side of a right triangle, in four dimensions: square each number, add the squares, take the square root. The page gives both: |q| = ${sceneN(lab4Row.len_query, 4)} and |c| = ${sceneN(lab4Row.len_chunk, 4)}.`,
  `Multiply the two lengths, ${sceneN(lab4Row.len_query, 4)} × ${sceneN(lab4Row.len_chunk, 4)} = ${sceneN(lab4Row.len_query * lab4Row.len_chunk, 4)}, then divide the dot product by that: ${sceneN(lab4Row.dot, 4)} ÷ ${sceneN(lab4Row.len_query * lab4Row.len_chunk, 4)}.`,
  "The result is between −1 and 1. It measures only the angle between the vectors: 1 means they point exactly the same way, 0 means unrelated.",
] },
  caption: "Divide by both lengths, so long vectors don't win just for being long. What is the cosine?",
  prompt: "What is the cosine?",
  options: [
    { id: "right", label: sceneN(lab4Row.cosine, 3) },
    { id: "dot", label: sceneN(lab4Row.dot, 3), hint: "That is the dot product. Divide it by both lengths." },
    { id: "one", label: sceneN(lab4Row.dot / lab4Row.len_query, 3), hint: "That divides by the question's length only. Divide by both." },
    { id: "times", label: sceneN(lab4Row.dot * lab4Row.len_query * lab4Row.len_chunk, 3), hint: "Divide by the lengths; don't multiply." },
  ],
  after: `${sceneN(lab4Row.dot, 4)} ÷ (${sceneN(lab4Row.len_query, 4)} × ${sceneN(lab4Row.len_chunk, 4)}) = ${sceneN(lab4Row.cosine, 3)}. 1 would mean pointing exactly the same way.`,
});

const lab4Ranked = lab4R.ranked;
const lab4Shown = [...lab4Ranked].sort((a, b) => a.chunk.localeCompare(b.chunk));

/** lab4-d5. */
export const lab4Decision5 = practiceDecision({
  id: "lab4-d5", title: "Rank", seed: 1407,
  draw: (ctx) => {
    practiceTable(ctx, ctx.root, [["chunk", `cosine with "${lab4R.query}"`], ...lab4Shown.map((r) => [r.chunk, sceneN(r.cosine, 3)])],
      { x: [160, 640], y: 100, step: 35 });
  },
  layout: "grid",
  top: 430,
  more: `Search simply sorts the chunks by cosine, biggest first. Look down the cosine column for the largest number.

It is worth noticing which sentence wins, because the question mentioned a dog. The numbers decide, not the meaning you had in mind, so the top hit is not always the one a person would pick.`,
  caption: `Every chunk now has a cosine with "${lab4R.query}". Which chunk does the search put first?`,
  prompt: "Which chunk ranks first?",
  options: [
    { id: "right", label: lab4Ranked[0].chunk },
    { id: "dog", label: lab4Ranked[1].chunk, hint: `It looks like the better match, but its cosine, ${sceneN(lab4Ranked[1].cosine, 3)}, is lower than ${sceneN(lab4Ranked[0].cosine, 3)}.` },
    { id: "third", label: lab4Ranked[2].chunk, hint: `${sceneN(lab4Ranked[2].cosine, 3)} is close, but not the highest.` },
    { id: "last", label: lab4Ranked[lab4Ranked.length - 1].chunk, hint: "That one has the lowest cosine in the list." },
  ],
  after: `"${lab4Ranked[0].chunk}" wins, ${sceneN(lab4Ranked[0].cosine, 3)}. Cat and dog sit close in Tiny's embeddings, so search ranks by numbers, not by what you meant.`,
});

const lab4d6State = { prompt: null };

/** lab4-d6. */
export const lab4Decision6 = practiceDecision({
  id: "lab4-d6", title: "Assemble the prompt", seed: 1409,
  draw: (ctx) => {
    sceneText(ctx, ctx.root, `top two: "${lab4Ranked[0].chunk}" and "${lab4Ranked[1].chunk}"`, 160, 160, { cls: "scene-label", size: 30 });
    lab4d6State.prompt = ctx.el("g", { opacity: 0 });
    [`Context: ${lab4Ranked[0].chunk} / ${lab4Ranked[1].chunk}`, "Question: where did the dog sit?", "Answer:"].forEach((t, i) => {
      sceneText(ctx, lab4d6State.prompt, t, 160, 240 + i * 50, { cls: "scene-label", tone: ["sky", "prompt", "sun"][i] });
    });
  },
  layout: "grid",
  top: 420,
  more: `The model only reads its prompt. To answer from your documents, the retrieved chunks must be in the prompt, and placed before the question so the model reads the context first.

A typical layout is "Context: …", then "Question: …", then "Answer:". The model continues from "Answer:", using whatever context it was given, right or wrong.`,
  caption: "Last step: what goes into the prompt the model reads?",
  prompt: "What goes into the prompt?",
  options: [
    { id: "right", label: "The top chunks as context, then the question" },
    { id: "alone", label: "The question alone", hint: "Then the model never sees what the search found." },
    { id: "all", label: "Every chunk in the library, no question", hint: "The model needs the question, and only the best chunks: the context window is limited." },
    { id: "after", label: "The question; the chunks after the reply", hint: "The model reads before it writes: context must come before the reply." },
  ],
  after: "Retrieved text first, then the question. The model answers from what you put in front of it, so a bad search gives a confident wrong answer.",
  reveal: (ctx) => sceneFadeIn(ctx, lab4d6State.prompt, 800),
});

const lab4s2State = { rows: [] };

/** lab4-s2. */
export const lab4Scene2 = {
  id: "lab4-s2",
  title: "Chunk size matters",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1410 });
    lab4s2State.rows = practiceTable(ctx, ctx.root, [["piece size", "chunks", "top hit", "cosine"], ...lab4C.rows.map((r) => [`${r.size} tokens`, String(r.pieces), `"${r.best}"`, sceneN(r.cosine, 3)])],
      { x: [160, 440, 640, 1180], y: 160, step: 70, tones: ["prompt", "muted", "sky", "sun"] });
    lab4s2State.rows.slice(1).forEach((row) => row.setAttribute("opacity", "0"));
  },
  beats: [
    { caption: `Change only the piece size and search "${lab4R.query}" again. The top hit changes every time.`, run: async (ctx) => { for (const row of lab4s2State.rows.slice(1)) await sceneFadeIn(ctx, row, 600); } },
    { more: `With ${lab4C.rows.find((r) => r.cosine === Math.max(...lab4C.rows.map((x) => x.cosine))).size}-token pieces, one chunk happens to contain exactly the question's content words, so its average equals the question's vector and the cosine is a perfect 1.000. But that chunk is the end of one sentence glued to the start of the next: useless as an answer.

Cutting along sentence ends keeps each chunk meaningful. Overlapping chunks, where each piece repeats the end of the one before, is the other common fix.`,
  caption: `In ${lab4C.rows.find((r) => r.cosine === Math.max(...lab4C.rows.map((x) => x.cosine))).size}-token pieces the best match scores a perfect ${sceneN(Math.max(...lab4C.rows.map((x) => x.cosine)), 3)}, yet it is half of two sentences. Cut along sentences, or overlap pieces.`, run: (ctx) => ctx.wait(1000) },
  ],
};
