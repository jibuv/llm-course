/**
 * lab3_scenes_b.js — lab3-s2 "Training it", lab3-d4 "Side effects",
 * lab3-d5 "Real scale" and lab3-s3 "What the file holds".
 */

import { stageAmbient } from "../../../interfaces/stage/ambient.js";
import { sceneText, sceneFadeIn, sceneN, scenePct } from "../../shared/scene_draw.js";
import { formatThousands } from "../../../domain/format.js";
import { practiceDecision } from "../practice_kit.js";
import { lab3L, lab3Prompt, lab3Target, lab3First, lab3Last, lab3Bars } from "./lab3_world.js";

const lab3s2State = { bars: null, label: null };
const lab3Steps = lab3L.history;
const lab3Show = (h) => {
  lab3s2State.bars.set(h.probes[lab3Prompt]);
  lab3s2State.label.textContent = `after ${h.step} steps`;
};

/** lab3-s2. */
export const lab3Scene2 = {
  id: "lab3-s2",
  title: "Training it",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1306 });
    sceneText(ctx, ctx.root, `"${lab3Prompt} …"`, 160, 140, { cls: "scene-label", size: 40, tone: "prompt" });
    lab3s2State.label = sceneText(ctx, ctx.root, "", 160, 200, { cls: "scene-label", tone: "sun" });
    lab3s2State.bars = lab3Bars(ctx, ctx.root, 340, 280, 700);
    lab3Show(lab3Steps[0]);
  },
  beats: lab3Steps.slice(1).map((h, i) => ({
    caption: i === 0
      ? `Train only B and A on this one prompt. After ${h.step} steps "${lab3Target}" has ${scenePct(h.probes[lab3Prompt][lab3Target])}, up from ${scenePct(lab3First.probes[lab3Prompt][lab3Target])}.`
      : `After ${h.step} steps: "${lab3Target}" ${scenePct(h.probes[lab3Prompt][lab3Target])}.${i === lab3Steps.length - 2 ? " The job is done." : ""}`,
    run: async (ctx) => { lab3Show(h); await ctx.wait(1200); },
  })),
};

const lab3Others = Object.keys(lab3First.probes).filter((p) => p !== lab3Prompt);
const lab3Top = (probes) => Object.entries(probes).sort((a, b) => b[1] - a[1])[0];

/** lab3-d4. */
export const lab3Decision4 = practiceDecision({
  id: "lab3-d4", title: "Side effects", seed: 1307,
  draw: (ctx) => {
    sceneText(ctx, ctx.root, "prompt", 160, 130, { cls: "scene-small", tone: "muted" });
    sceneText(ctx, ctx.root, "step 0", 640, 130, { cls: "scene-small", tone: "muted" });
    sceneText(ctx, ctx.root, `step ${lab3Last.step}`, 1000, 130, { cls: "scene-small", tone: "muted" });
    lab3Others.forEach((p, i) => {
      const [a, pa] = lab3Top(lab3First.probes[p]);
      const [b, pb] = lab3Top(lab3Last.probes[p]);
      sceneText(ctx, ctx.root, `"${p} …"`, 160, 200 + i * 70, { cls: "scene-label", tone: "prompt" });
      sceneText(ctx, ctx.root, `${a} ${scenePct(pa)}`, 640, 200 + i * 70, { cls: "scene-label", tone: "right" });
      sceneText(ctx, ctx.root, `${b} ${scenePct(pb)}`, 1000, 200 + i * 70, { cls: "scene-label", tone: "wrong" });
    });
  },
  layout: "grid",
  top: 380,
  more: `The LoRA changed Wo, and every prompt passes through Wo, not just the one it was trained on. The training only ever asked for "${lab3Target}" after "${lab3Prompt}", and nothing told it to keep the other answers.

That is overfitting: the model fits its training example and gets worse elsewhere. Earlier answers being wrong, or the rank being too small, cannot explain why answers that used to be right have changed.`,
  caption: "Now check prompts it was never trained on. Their top answers changed. What went wrong?",
  prompt: "What went wrong?",
  options: [
    { id: "right", label: "Overfitting: one prompt fitted, others broke" },
    { id: "small", label: "A rank-1 LoRA is too small to learn", hint: `It learned its prompt: "${lab3Target}" rose to ${scenePct(lab3Last.probes[lab3Prompt][lab3Target])}.` },
    { id: "frozen", label: "Tiny's frozen weights were changed", hint: "Wo stayed frozen. But B × A is added for every prompt, so every prompt feels it." },
    { id: "already", label: "These answers were already wrong", hint: "Look at step 0: the old answers were the sensible ones." },
  ],
  after: `One prompt, ${lab3Last.step} steps, nothing else to hold it in place. Real fine-tunes mix in varied data and check prompts they did not train on.`,
});

const lab3R = lab3L.real_scale;
const lab3Half = lab3R.matrix * lab3R.rank;

/** lab3-d5. */
export const lab3Decision5 = practiceDecision({
  id: "lab3-d5", title: "Real scale", seed: 1309,
  draw: (ctx) => {
    sceneText(ctx, ctx.root, `a real matrix: ${formatThousands(lab3R.matrix)} × ${formatThousands(lab3R.matrix)} · rank ${lab3R.rank}`, 160, 180, { cls: "scene-label", size: 38 });
    sceneText(ctx, ctx.root, `B is ${formatThousands(lab3R.matrix)} × ${lab3R.rank} · A is ${lab3R.rank} × ${formatThousands(lab3R.matrix)}`, 160, 270, { cls: "scene-label", size: 34, tone: "sun" });
  },
  more: { title: "How to count a real LoRA", text: [
  `Same counting as before, with bigger numbers. B is ${formatThousands(lab3R.matrix)} × ${lab3R.rank}: ${formatThousands(lab3R.matrix)} × ${lab3R.rank} = ${formatThousands(lab3Half)} numbers. A is ${lab3R.rank} × ${formatThousands(lab3R.matrix)}: also ${formatThousands(lab3Half)}.`,
  `Together: 2 × ${formatThousands(lab3Half)}. The full matrix is ${formatThousands(lab3R.matrix)} × ${formatThousands(lab3R.matrix)} = ${formatThousands(lab3R.full)} numbers. A real model has hundreds of matrices like this, so the saving adds up quickly.`,
] },
  caption: "Same idea on a real model's matrix. How many numbers does the LoRA train for it?",
  prompt: "How many trained numbers?",
  options: [
    { id: "right", label: formatThousands(lab3R.lora) },
    { id: "one", label: formatThousands(lab3Half), hint: "That is B alone. A has as many again." },
    { id: "full", label: formatThousands(lab3R.full), hint: "That is the full matrix, which LoRA freezes." },
    { id: "four", label: formatThousands(4 * lab3Half), hint: `2 × ${formatThousands(lab3R.matrix)} × ${lab3R.rank}, not 4 ×.` },
  ],
  after: `2 × ${formatThousands(lab3R.matrix)} × ${lab3R.rank} = ${formatThousands(lab3R.lora)}, against ${formatThousands(lab3R.full)} for the full matrix.`,
});

const lab3s3State = { lines: [] };

/** lab3-s3. */
export const lab3Scene3 = {
  id: "lab3-s3",
  title: "What the file holds",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1310 });
    lab3s3State.lines = [
      `${formatThousands(lab3R.lora)} ÷ ${formatThousands(lab3R.full)} = ${sceneN((100 * lab3R.lora) / lab3R.full, 2)}% of the matrix`,
      "a LoRA file: only B and A, for each matrix it changes",
      "merge: Wo′ = Wo + B × A, written back into one file",
    ].map((t, i) => {
      const n = sceneText(ctx, ctx.root, t, 160, 200 + i * 90, { cls: "scene-label", size: 36, tone: ["sun", "prompt", "sky"][i] });
      n.setAttribute("opacity", "0");
      return n;
    });
  },
  beats: [
    { more: `As a share: ${formatThousands(lab3R.lora)} ÷ ${formatThousands(lab3R.full)} = ${sceneN(lab3R.lora / lab3R.full, 4)}, and × 100 gives the percentage.

Training needs memory for each trained number's gradient and the optimiser's running averages, often several times the size of the numbers themselves. Train under 1% of them, and the frozen base can even be stored in fewer bits, as QLoRA does. That is what lets a fine-tune run on one consumer graphics card.`,
  caption: `The LoRA trains ${sceneN((100 * lab3R.lora) / lab3R.full, 2)}% of the matrix's numbers. That is why it fits on modest hardware.`, run: (ctx) => sceneFadeIn(ctx, lab3s3State.lines[0], 700) },
    { caption: "A LoRA file holds only B and A. Load it beside the base model, or merge it in for good: Wo′ = Wo + B × A.", run: async (ctx) => { await sceneFadeIn(ctx, lab3s3State.lines[1], 600); await sceneFadeIn(ctx, lab3s3State.lines[2], 600); } },
  ],
};
