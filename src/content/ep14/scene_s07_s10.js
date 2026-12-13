/**
 * scene_s07_s10.js — ep14-d4 "Ticket: worse elsewhere", ep14-s7 "The fine-tune
 * that forgot", ep14-s8 "Blame the retrieval", ep14-s9 "A difference that is
 * noise" and ep14-s10 "The checklist".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { ep14Lora, ep14Retrieval, ep14Noise, ep14Pct, ep14Ticket, ep14Settings, ep14Diagnose } from "./ep14_world.js";
import { ep14Complaints } from "./scene_s01_s03.js";

const ep14Before = ep14Lora.history[0];
const ep14After = ep14Lora.history[ep14Lora.history.length - 1];
const ep14Target = ep14Lora.target[0];
const ep14Top = (probes, prompt) => Object.entries(probes[prompt]).sort((a, b) => b[1] - a[1])[0];
const ep14d4State = { ask: null };

/** ep14-d4. */
export const ep14Decision4 = {
  id: "ep14-d4",
  title: "Ticket: worse elsewhere",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1410 });
    ep14Ticket(ctx, ctx.root, { x: 100, y: 100, width: 640, height: 90 }, ep14Complaints[5]);
    ep14Settings(ctx, ctx.root, { x: 820, y: 100, width: 640 }, [`LoRA, ${ep14After.step} steps on one example`, "same file, same samplers", "no documents attached", "the trained prompt works"]);
    ep14d4State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: "Ticket six: after a fine-tune the trained prompt works, but ordinary prompts got worse. What is the cause?",
      run: (ctx) => ep14Diagnose(ctx, ep14d4State.ask, [
        { id: "forgot", label: "the fine-tune forgot", hint: "" },
        { id: "quant", label: "file squeezed too far", hint: "The file was not squeezed again; only the weights were trained." },
        { id: "hot", label: "temperature too high", hint: "The samplers did not change." },
        { id: "rag", label: "bad retrieval", hint: "No documents are attached, so nothing was retrieved." },
      ], { x: 100, y: 370, width: 640, height: 100, columns: 2, rightAt: 0 }),
    },
    { more: `The trained prompt works, the file and samplers did not change, and no documents were attached. What is left is the training itself.

Every prompt runs through the same weights. Training pushed those weights hard towards one answer on one example, and nothing pushed back for the other prompts, so their answers drifted. That side effect is called catastrophic forgetting.`,
      caption: "Training on a few examples pulls shared weights, and other answers move with them. This is catastrophic forgetting.", run: (ctx) => ctx.wait(600) },
  ],
};

const ep14Probes = Object.keys(ep14Before.probes);
const ep14s7State = { rows: [] };

/** ep14-s7. */
export const ep14Scene7 = {
  id: "ep14-s7",
  title: "The fine-tune that forgot",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1411 });
    sceneText(ctx, ctx.root, "prompt", 100, 150, { cls: "scene-small", tone: "muted" });
    sceneText(ctx, ctx.root, `step ${ep14Before.step}`, 700, 150, { cls: "scene-small", tone: "muted" });
    sceneText(ctx, ctx.root, `after ${ep14After.step} steps`, 1120, 150, { cls: "scene-small", tone: "muted" });
    ep14s7State.rows = ep14Probes.map((prompt, i) => {
      const y = 240 + i * 110;
      const [b, pb] = ep14Top(ep14Before.probes, prompt);
      const [a, pa] = ep14Top(ep14After.probes, prompt);
      sceneText(ctx, ctx.root, `${prompt} …`, 100, y, { cls: "scene-label", tone: "prompt" });
      sceneText(ctx, ctx.root, `${b} ${ep14Pct(pb)}`, 700, y, { cls: "scene-label" });
      const after = sceneText(ctx, ctx.root, `${a} ${ep14Pct(pa)}`, 1120, y, { cls: "scene-label", tone: prompt === ep14Target ? "fix" : "symptom" });
      after.setAttribute("opacity", "0");
      return after;
    });
  },
  beats: [
    { caption: `In the Workshop a LoRA trained Tiny towards rug for ${ep14After.step} steps. On the trained prompt rug rose from ${ep14Pct(ep14Before.probes[ep14Target].rug)} to ${ep14Pct(ep14After.probes[ep14Target].rug)}.`, run: (ctx) => sceneFadeIn(ctx, ep14s7State.rows[ep14Probes.indexOf(ep14Target)], 800) },
    { more: `LoRA adds a small change to a weight matrix, and every prompt passes through that matrix. A change that helps one prompt shifts the numbers for all of them.

So 'the cat' now continues with ${ep14Top(ep14After.probes, "the cat")[0]}, ${ep14Pct(ep14Top(ep14After.probes, "the cat")[1])}, where it used to say ${ep14Top(ep14Before.probes, "the cat")[0]}. The fixes all work the same way: give training something that holds the other answers in place, such as ordinary examples, or stop before the drift grows.`,
      caption: `But the prompts nobody trained on moved too: 'the cat' now continues with ${ep14Top(ep14After.probes, "the cat")[0]}, and 'the dog ran to the' says ${ep14Top(ep14After.probes, "the dog ran to the")[0]}.`, run: async (ctx) => { for (const r of ep14s7State.rows) await sceneFadeIn(ctx, r, 500); } },
    { caption: "Keep a fixed set of ordinary prompts and run it before and after every fine-tune. Train for fewer steps, or mix in ordinary examples.", run: (ctx) => ctx.wait(900) },
  ],
};

const ep14Hits = ep14Retrieval.ranked.slice(0, 3);
const ep14s8State = { list: null, reply: null };

/** ep14-s8. */
export const ep14Scene8 = {
  id: "ep14-s8",
  title: "Blame the retrieval",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1412 });
    ep14Ticket(ctx, ctx.root, { x: 100, y: 60, width: 700, height: 80 }, ep14Complaints[6]);
    sceneText(ctx, ctx.root, `search: "${ep14Retrieval.query}"`, 100, 210, { cls: "scene-label", tone: "prompt" });
    ep14s8State.list = ctx.el("g", { opacity: 0 });
    ep14Hits.forEach((h, i) => {
      const tone = i === 0 ? "symptom" : undefined;
      sceneText(ctx, ep14s8State.list, `${i + 1}.  ${h.chunk}`, 140, 280 + i * 56, { cls: "scene-label", tone });
      sceneText(ctx, ep14s8State.list, `cosine ${h.cosine.toFixed(3)}`, 900, 280 + i * 56, { cls: "scene-label", tone });
    });
    ep14s8State.reply = sceneText(ctx, ctx.root, `model, given chunk 1: "${ep14Hits[0].chunk.replace(" .", ".")}"`, 100, 520, { cls: "scene-label", tone: "cause" });
    ep14s8State.reply.setAttribute("opacity", "0");
  },
  beats: [
    { caption: "Ticket seven: 'I asked about the dog.' The question went through retrieval first, as in the Harbour. Look at what came back.", run: (ctx) => sceneFadeIn(ctx, ep14s8State.list, 800) },
    { more: `Search compares the question's vector with each chunk's vector by cosine: 1 means pointing the same way. Tiny makes a sentence vector by averaging its words' embeddings.

Cat and dog have similar embeddings, and once they are averaged with "sat", "on" and "rug", the difference almost disappears: ${ep14Hits[0].cosine.toFixed(3)} for the cat sentence against ${ep14Hits[1].cosine.toFixed(3)} for the dog one. The wrong sentence wins by ${(ep14Hits[0].cosine - ep14Hits[1].cosine).toFixed(3)}. Better embedding models, and reading what came back, are the fixes.`,
      caption: `The cat sentence scores ${ep14Hits[0].cosine.toFixed(3)}, just above the dog one at ${ep14Hits[1].cosine.toFixed(3)}. Averaged word vectors blur cat and dog.`, run: (ctx) => ctx.wait(900) },
    { caption: "The model answered faithfully from the wrong text. Read the retrieved chunks before you blame the model.", run: (ctx) => sceneFadeIn(ctx, ep14s8State.reply, 700) },
  ],
};

const ep14Cmp = ep14Noise.compare;
const ep14Se = (p) => Math.sqrt((p * (1 - p)) / ep14Cmp.questions) * 100;
const ep14Row = ep14Noise.rows.find((r) => r.questions === ep14Cmp.questions);
const ep14Big = ep14Noise.rows[ep14Noise.rows.length - 1];
const ep14s9State = { whiskers: null };

/** ep14-s9. */
export const ep14Scene9 = {
  id: "ep14-s9",
  title: "A difference that is noise",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1413 });
    const x = (pts) => 360 + (pts - 55) * 36;
    ctx.el("line", { class: "ep14-divider", x1: x(55), y1: 480, x2: x(85), y2: 480 });
    for (let pts = 55; pts <= 85; pts += 5) sceneText(ctx, ctx.root, `${pts}%`, x(pts), 520, { cls: "scene-small", anchor: "middle", tone: "muted" });
    ep14s9State.whiskers = ctx.el("g", { opacity: 0 });
    [["A", ep14Cmp.a, 260], ["B", ep14Cmp.b, 380]].forEach(([name, p, y]) => {
      const mid = p * 100;
      const half = 2 * ep14Se(p);
      sceneText(ctx, ctx.root, `${name}  ${Math.round(mid)}%`, 100, y + 10, { cls: "scene-label", tone: "prompt" });
      ctx.el("circle", { cx: x(mid), cy: y, r: 14, style: "fill: var(--tone-cause)" });
      ctx.el("line", { x1: x(mid - half), y1: y, x2: x(mid + half), y2: y, style: "stroke: var(--tone-cause); stroke-width: 4" }, ep14s9State.whiskers);
      sceneText(ctx, ep14s9State.whiskers, `±${half.toFixed(1)}`, x(mid + half) + 16, y + 9, { cls: "scene-small", tone: "cause" });
    });
    sceneText(ctx, ctx.root, `${ep14Cmp.questions} questions each`, 100, 160, { cls: "scene-label", tone: "muted" });
  },
  beats: [
    { caption: `Ticket eight: model A beat model B, ${Math.round(ep14Cmp.a * 100)}% to ${Math.round(ep14Cmp.b * 100)}%, on ${ep14Cmp.questions} questions. Is A really better?`, run: (ctx) => ctx.wait(900) },
    { more: { title: "Each score's margin", text: [
  `For a score p on n questions the standard error is √(p × (1 − p) ÷ n). For A: √(${ep14Cmp.a} × ${(1 - ep14Cmp.a).toFixed(2)} ÷ ${ep14Cmp.questions}) = ${(ep14Se(ep14Cmp.a) / 100).toFixed(4)}, about ${ep14Se(ep14Cmp.a).toFixed(1)} points. For B: about ${ep14Se(ep14Cmp.b).toFixed(1)} points.`,
  `Two standard errors either side gives the range a re-run could easily land in: ±${(2 * ep14Se(ep14Cmp.a)).toFixed(1)} and ±${(2 * ep14Se(ep14Cmp.b)).toFixed(1)}. The two ranges overlap almost completely, so the bars cannot tell A and B apart.`,
] },
      caption: `Luck alone moves a score on ${ep14Cmp.questions} questions by about two standard errors: ±${(2 * ep14Se(ep14Cmp.a)).toFixed(1)} for A, ±${(2 * ep14Se(ep14Cmp.b)).toFixed(1)} for B. The ranges overlap almost entirely.`, run: (ctx) => sceneFadeIn(ctx, ep14s9State.whiskers, 800) },
    { more: { title: "The standard error of a gap", text: [
  `A gap between two noisy scores is noisier than either. The two wobbles combine like the sides of a right triangle: √(${ep14Se(ep14Cmp.a).toFixed(2)}² + ${ep14Se(ep14Cmp.b).toFixed(2)}²) ≈ ${ep14Cmp.se_of_gap_points} points.`,
  `The gap is ${ep14Cmp.gap_points.toFixed(1)} points, and ${ep14Cmp.gap_points.toFixed(1)} ÷ ${ep14Cmp.se_of_gap_points} = ${ep14Cmp.gap_in_standard_errors} standard errors: well inside what luck alone produces. Trust a gap of more than about two.`,
  `More questions shrink the wobble, but slowly, because n sits under a square root: ${ep14Big.questions} questions bring the range for a 70% score down to ±${ep14Big.plus_minus_points}.`,
] },
      caption: `The ${ep14Cmp.gap_points.toFixed(1)}-point gap has a standard error of ${ep14Cmp.se_of_gap_points}: it is only ${ep14Cmp.gap_in_standard_errors} of them. On ${ep14Big.questions} questions the range shrinks to ±${ep14Big.plus_minus_points}.`, run: (ctx) => ctx.wait(900) },
  ],
};

const ep14Checks = [
  ["chat template", "the model's own markers?"],
  ["context length", "did anything fall out?"],
  ["sampler settings", "one change at a time, in a sensible order"],
  ["file size", "4 bits or more?"],
  ["retrieved text", "read what the model was given"],
  ["recent fine-tunes", "re-run your ordinary prompts"],
  ["enough test prompts", "is the gap bigger than two standard errors?"],
];
const ep14s10State = { items: [] };

/** ep14-s10. */
export const ep14Scene10 = {
  id: "ep14-s10",
  title: "The checklist",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1414 });
    ep14s10State.items = ep14Checks.map(([name, note], i) => {
      const g = ctx.el("g", { opacity: 0 });
      sceneText(ctx, g, `${i + 1}`, 140, 150 + i * 72, { cls: "scene-label", size: 36, tone: "fix" });
      sceneText(ctx, g, name, 200, 150 + i * 72, { cls: "scene-label", size: 34 });
      sceneText(ctx, g, note, 720, 150 + i * 72, { cls: "scene-small", tone: "muted" });
      return g;
    });
  },
  beats: [
    { more: `The order runs from the cheapest and most common faults to the rarest. The template and the context length take a minute to check and cause a large share of complaints. Sampler settings are next: change one at a time, cut before you heat.

Then the file: 4 bits or more is usually safe. Then what retrieval put in front of the model, then any recent fine-tune. Last, before believing any comparison, check the gap is bigger than about two standard errors.`,
      caption: "Before you blame the model, check in this order: template, context, samplers, file size, retrieved text, recent fine-tunes, and enough test prompts.", run: async (ctx) => { for (const it of ep14s10State.items) await sceneFadeIn(ctx, it, 350); } },
    { caption: "Every ticket today came down to a number you can now work out yourself: a probability, a loss, a cosine or a standard error.", run: (ctx) => ctx.wait(900) },
    { caption: "That is the whole journey, from five typed words to a working diagnosis. The map stays open: revisit any station whenever you like.", run: (ctx) => ctx.wait(900) },
  ],
};
