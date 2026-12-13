/**
 * scene_s01_d01.js — ep13-s1 "The Reading Room", ep13-s2 "Two kinds of
 * document", ep13-s3 "The abstract" and ep13-d1 "Where is the evidence?".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { sceneText, sceneFadeIn, sceneN, scenePct } from "../shared/scene_draw.js";
import { ep13F, ep13Tiny, ep13Page, ep13Band, ep13Chart } from "./ep13_world.js";

const ep13Note = ep13F.release_note;
const ep13Smaller = Math.round(100 * ep13Note.smaller);
const ep13s1State = { page: null, chart: null, claim: null };

/** ep13-s1. */
export const ep13Scene1 = {
  id: "ep13-s1",
  title: "The Reading Room",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1301 });
    ep13s1State.page = ep13Page(ctx, ctx.root, 360, 60, 880, 590, "Tiny-3bit · release notes (a made-up example)");
    ep13s1State.claim = sceneText(ctx, ep13s1State.page, `${ep13Smaller}% smaller. Same quality.`, 400, 200, { cls: "scene-label", size: 40, tone: "claim" });
    ep13s1State.claim.setAttribute("opacity", "0");
    ep13s1State.chart = ep13Chart(ctx, ep13s1State.page, 560, 560, [
      { label: "Tiny", value: ep13Note.chart.original, text: scenePct(ep13Note.chart.original), tone: "evidence" },
      { label: "Tiny-3bit", value: ep13Note.chart.tiny_3bit, text: scenePct(ep13Note.chart.tiny_3bit), tone: "claim" },
    ], 380);
    sceneText(ctx, ep13s1State.chart, `chance of "mat" after "${ep13Note.prompt}"`, 800, 260, { cls: "scene-small", anchor: "middle", tone: "muted" });
    ep13s1State.chart.setAttribute("opacity", "0");
  },
  beats: [
    { caption: `A release note arrives. Tiny rounded to ${ep13Note.bits} bits: "${ep13Smaller}% smaller, same quality." One bar chart as proof.`, run: async (ctx) => { await sceneFadeIn(ctx, ep13s1State.claim, 800); await sceneFadeIn(ctx, ep13s1State.chart, 900); } },
    { more: { title: "A true chart, a doubtful claim", text: [
  `The size claim is plain arithmetic. The original stores every weight in 16 bits. The rounded file uses ${ep13Note.bits} bits plus a shared scale, about ${sceneN(ep13Note.bits_per_weight, 0)} bits a weight. ${sceneN(ep13Note.bits_per_weight, 0)} ÷ 16 = ${sceneN(ep13Note.bits_per_weight / 16, 4)}, so the file is 1 − ${sceneN(ep13Note.bits_per_weight / 16, 4)} = ${sceneN(1 - ep13Note.bits_per_weight / 16, 4)}, about ${ep13Smaller}% smaller.`,
  `"Same quality" is the part to question. The chart shows one number: the chance of "mat" after "${ep13Note.prompt}". Two matching bars on one prompt say nothing about Tiny's other sentences. A chart can be completely true and still too small to support the sentence written above it.`,
] },
      caption: `${scenePct(ep13Note.chart.original)} against ${scenePct(ep13Note.chart.tiny_3bit)}. The chart is true. Whether the claim is true is a different question, and reading well means asking it.`, run: (ctx) => ctx.wait(900) },
  ],
};

const ep13Parts = [
  ["abstract", "the claims, in one paragraph"],
  ["figures and tables", "the evidence, at a glance"],
  ["method", "what was actually done"],
  ["ablations", "which part made the difference"],
  ["limitations", "where the claims stop"],
];
const ep13s2State = { paper: null, rows: [], notes: null };

/** ep13-s2. */
export const ep13Scene2 = {
  id: "ep13-s2",
  title: "Two kinds of document",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1302 });
    ep13s2State.paper = ep13Page(ctx, ctx.root, 100, 70, 820, 560, "A paper: read in this order");
    ep13s2State.rows = ep13Parts.map(([name, what], i) => {
      const g = ctx.el("g", { opacity: 0 }, ep13s2State.paper);
      sceneText(ctx, g, `${i + 1}. ${name}`, 140, 200 + i * 86, { cls: "scene-label", size: 32, tone: "claim" });
      sceneText(ctx, g, what, 180, 236 + i * 86, { cls: "scene-small", tone: "muted" });
      return g;
    });
    ep13s2State.notes = ep13Page(ctx, ctx.root, 980, 70, 520, 560, "Release notes");
    ["what changed?", "measured on what?", "against what?", "how many runs?"].forEach((q, i) => sceneText(ctx, ep13s2State.notes, q, 1020, 200 + i * 86, { cls: "scene-label", tone: "evidence" }));
    ep13s2State.notes.setAttribute("opacity", "0");
  },
  beats: [
    { more: { title: "The parts of a paper", text: [
  "The abstract is a one-paragraph summary: what was built and what it claims. Read it first, and underline every sentence that could turn out to be wrong.",
  "The figures and tables hold the evidence. For each claim, find the figure that is supposed to back it. The method says exactly what was done, so someone else could repeat it. The ablations switch parts off one at a time to show which part made the difference. The limitations say where the claims stop.",
  "You rarely need to read a paper from start to finish. Abstract, then the evidence for each claim, then the limitations is usually enough to judge it.",
] },
      caption: "A paper has a fixed shape. Read the abstract first, then the figures, then the method, the ablations and the limitations.", run: async (ctx) => { for (const r of ep13s2State.rows) await sceneFadeIn(ctx, r, 450); } },
    { more: { title: "Four questions for any number", text: [
  "What changed? A score means little unless you know what is different from the last version.",
  "Measured on what? One prompt, a handful of examples, or a full test set of hundreds of questions?",
  "Against what? A number needs a baseline beside it: the old version, or the plain method without the new trick.",
  "How many runs? Sampling is random, so one run can be lucky or unlucky. Several runs, or a stated margin of error, show how much the number wobbles.",
] },
      caption: "Release notes are shorter: what changed in a new version. Four questions test any number they quote.", run: (ctx) => sceneFadeIn(ctx, ep13s2State.notes, 900) },
  ],
};

const ep13Loss = ep13F.ablation[0].loss;
const ep13Abstract = [
  { text: `We train a ${ep13Tiny.params.total}-parameter, one-layer transformer`, claim: false },
  { text: `on ${ep13F.tiny_facts.sentences} short sentences. It reaches a loss of ${sceneN(ep13Loss, 3)}`, claim: true },
  { text: "and predicts the next word well. Its second", claim: true },
  { text: "attention head is essential to its answers.", claim: true },
];
const ep13s3State = { bands: [] };

/** ep13-s3. */
export const ep13Scene3 = {
  id: "ep13-s3",
  title: "The abstract",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1303 });
    const page = ep13Page(ctx, ctx.root, 200, 70, 1200, 480, "Tiny: a language model you can read · Abstract");
    ep13s3State.bands = ep13Abstract.map((line, i) => (line.claim ? ep13Band(ctx, page, 240, 210 + i * 70, 1080, "mark") : null));
    ep13Abstract.forEach((line, i) => sceneText(ctx, page, line.text, 240, 210 + i * 70, { cls: "scene-label", size: 34 }));
  },
  beats: [
    { caption: "Treat Tiny as a paper. Its abstract is one paragraph: what was built and what it claims.", run: (ctx) => ctx.wait(1200) },
    { more: `A claim is any sentence that evidence could prove wrong. "A loss of ${sceneN(ep13Loss, 3)}" can be checked against a table. "Predicts the next word well" is vaguer: well compared with what, and measured how? "Essential" is the strongest word here, so it needs the strongest evidence.

The sentence about ${ep13Tiny.corpus.length} training sentences is a fact about the setup, not a claim about results. Separating the two tells you which numbers to go looking for.`,
      caption: "The claims are the sentences that could be wrong: a loss, \"predicts well\", \"essential\". Each one should have evidence somewhere further in.", run: async (ctx) => { for (const b of ep13s3State.bands.filter(Boolean)) await sceneFadeIn(ctx, b, 500); } },
  ],
};

const ep13d1Options = [
  { id: "ablation", label: "the ablation table", hint: "" },
  { id: "abstract", label: "the abstract again", hint: "The abstract states the claim; it cannot also be the evidence for it." },
  { id: "method", label: "the method", hint: "The method says how Tiny was built. It does not test what happens without head 2." },
  { id: "title", label: "the title", hint: "A title names the work; it proves nothing." },
];
const ep13d1State = { ask: null };

/** ep13-d1. */
export const ep13Decision1 = {
  id: "ep13-d1",
  title: "Where is the evidence?",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1304 });
    sceneText(ctx, ctx.root, "\"Its second attention head is essential.\"", 160, 160, { cls: "scene-label", size: 40, tone: "claim" });
    ep13d1State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: "Where in the paper would you check this claim?",
      run: async (ctx) => {
        for (;;) {
          ep13d1State.ask.replaceChildren();
          const chosen = await ctx.ask({
            type: "choice", root: ep13d1State.ask, prompt: "Where is the evidence?", answer: "ablation",
            options: ep13d1Options.map((o, i) => ({ id: o.id, label: o.label, x: 160 + (i % 2) * 680, y: 260 + Math.floor(i / 2) * 140, width: 640, height: 110 })),
          });
          if (chosen === "ablation") return;
          ctx.hint(ep13d1Options.find((o) => o.id === chosen).hint, 4500);
          await ctx.wait(4500);
        }
      },
    },
    { more: { title: "What an ablation is", text: [
  "To find out what one part of a machine does, remove it and see what breaks, changing nothing else. A model works the same way: switch off one head, or the MLP, keep every other weight exactly as it was, and measure again.",
  "If the claim \"head 2 is essential\" is true, the measurements with head 2 switched off must be much worse. The ablation table is where that test lives, so that is where you check.",
] },
      caption: "An ablation switches one part off and measures what breaks. If head 2 is essential, removing it must hurt.", run: (ctx) => ctx.wait(600) },
  ],
};
