/**
 * scene_s04_s06.js — ep14-s4 "Silent truncation", ep14-d3 "Ticket: rug from a
 * smaller file", ep14-s5 "Squeezed too far" and ep14-s6 "The wrong template".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { ep14Truncation, ep14Bits, ep14Chat, ep14Pct, ep14Ticket, ep14Settings, ep14Bars, ep14Diagnose } from "./ep14_world.js";
import { ep14Complaints } from "./scene_s01_s03.js";

const ep14Full = ep14Truncation[0];
const ep14Cut = ep14Truncation.find((r) => r.top[0].token !== ep14Full.top[0].token);
const ep14Words = ep14Full.text.split(" ");
const ep14s4State = { words: [], bars: null, seen: null };

/** ep14-s4. */
export const ep14Scene4 = {
  id: "ep14-s4",
  title: "Silent truncation",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1406 });
    ep14Ticket(ctx, ctx.root, { x: 100, y: 60, width: 700, height: 80 }, ep14Complaints[2]);
    ep14s4State.words = ep14Words.map((w, i) => sceneText(ctx, ctx.root, w, 160 + i * 170, 250, { cls: "scene-label", size: 44, tone: "prompt" }));
    ep14s4State.seen = sceneText(ctx, ctx.root, `the model sees: ${ep14Full.text}`, 160, 330, { cls: "scene-small", tone: "muted" });
    ep14s4State.bars = ep14Bars(ctx, ctx.root, { x: 300, y: 430, width: 700, rows: 2, tone: "cause" });
    ep14s4State.bars.set(ep14Full.top);
  },
  beats: [
    { more: `The window is the most tokens a model can look at at once. When a chat grows longer than that, the program has to drop something, and most programs silently drop the oldest tokens.

The model never knows anything was removed: it simply answers from what is left. Here the full text is '${ep14Full.text}', and Tiny's top answer is ${ep14Full.top[0].token}, ${ep14Pct(ep14Full.top[0].prob)}.`,
      caption: `Ticket three: 'it forgot what I said first.' A chat longer than the window loses its oldest tokens, and usually nobody is told. Here Tiny says ${ep14Full.top[0].token}.`, run: (ctx) => ctx.wait(900) },
    {
      more: `Without "the cat sat", Tiny only sees '${ep14Cut.text}'. In its training sentences "on the" is followed by many things, and with the cat gone, ${ep14Cut.top[0].token} becomes the most likely: ${ep14Pct(ep14Cut.top[0].prob)}.

In a real chat the dropped part is often the system prompt or the first instructions, which is exactly where the rules were. If a model "forgets" something said early, count the tokens and compare with the context length setting first.`,
      caption: `Drop the first ${ep14Cut.dropped} tokens and Tiny sees only '${ep14Cut.text}'. Now ${ep14Cut.top[0].token} wins with ${ep14Pct(ep14Cut.top[0].prob)}: the cat was forgotten.`,
      run: async (ctx) => {
        for (let i = 0; i < ep14Cut.dropped; i += 1) {
          const row = ep14Truncation[i + 1];
          await ctx.animate(ep14s4State.words[i], [{ opacity: 1 }, { opacity: 0.15 }], { duration: 500 });
          ep14s4State.words[i].style.opacity = "0.15";
          ep14s4State.seen.textContent = `the model sees: ${row.text}`;
          ep14s4State.bars.set(row.top);
          await ctx.wait(500);
        }
      },
    },
    { caption: "Real chats lose the system prompt or an early fact this way. Check the context length setting and count the tokens before you blame the model.", run: (ctx) => ctx.wait(900) },
  ],
};

const ep14s5Four = ep14Bits.find((r) => r.bits === 4);
const ep14Two = ep14Bits.find((r) => r.bits === 2);
const ep14s5Orig = ep14Bits.find((r) => r.bits === "original");
const ep14d3State = { ask: null };

/** ep14-d3. */
export const ep14Decision3 = {
  id: "ep14-d3",
  title: "Ticket: rug from a smaller file",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1407 });
    ep14Ticket(ctx, ctx.root, { x: 100, y: 100, width: 640, height: 90 }, ep14Complaints[3]);
    ep14Settings(ctx, ctx.root, { x: 820, y: 100, width: 640 }, ["temperature 1, min-p first", "same chat template", "context far from full", `file: ${ep14Two.bits}-bit, was ${ep14s5Four.bits}-bit`]);
    ep14d3State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: "Ticket four: the owner swapped to a much smaller file to save memory. Now 'the cat sat on the' gives rug. What is the cause?",
      run: (ctx) => ep14Diagnose(ctx, ep14d3State.ask, [
        { id: "quant", label: "file squeezed too far", hint: "" },
        { id: "hot", label: "temperature too high", hint: `Temperature 1 did not change, and with the ${ep14s5Four.bits}-bit file Tiny said ${Object.keys(ep14s5Four.top)[0]}.` },
        { id: "template", label: "wrong chat template", hint: "The template is the same; only the file changed." },
        { id: "trunc", label: "context cut short", hint: "The context is far from full, so nothing was dropped." },
      ], { x: 100, y: 370, width: 640, height: 100, columns: 2, rightAt: 3 }),
    },
    { caption: "Only the file changed, so the file is the suspect. Change one thing at a time and the cause has nowhere to hide.", run: (ctx) => ctx.wait(600) },
  ],
};

const ep14Rows = (top) => Object.entries(top).map(([token, prob]) => ({ token, prob }));
const ep14s5State = { left: null, right: null };

function ep14BitsPanel(ctx, x, row, tone) {
  const g = ctx.el("g", { opacity: 0 });
  sceneText(ctx, g, `${row.bits} bits`, x, 170, { cls: "scene-big", tone, size: 60 });
  const bars = ep14Bars(ctx, g, { x: x + 90, y: 270, width: 400, tone });
  bars.set(ep14Rows(row.top));
  sceneText(ctx, g, `loss ${row.loss.toFixed(3)}`, x, 500, { cls: "scene-label", size: 36, tone });
  return g;
}

/** ep14-s5. */
export const ep14Scene5 = {
  id: "ep14-s5",
  title: "Squeezed too far",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1408 });
    ctx.el("line", { class: "ep14-divider", x1: 800, y1: 110, x2: 800, y2: 560 });
    ep14s5State.left = ep14BitsPanel(ctx, 90, ep14s5Four, "fix");
    ep14s5State.right = ep14BitsPanel(ctx, 860, ep14Two, "symptom");
    sceneText(ctx, ctx.root, `original loss ${ep14s5Orig.loss.toFixed(3)}`, 90, 620, { cls: "scene-small", tone: "muted" });
  },
  beats: [
    { caption: `You saw this in the Press. At ${ep14s5Four.bits} bits Tiny still says mat, ${ep14Pct(ep14s5Four.top.mat)}, with loss ${ep14s5Four.loss.toFixed(3)} against ${ep14s5Orig.loss.toFixed(3)}.`, run: (ctx) => sceneFadeIn(ctx, ep14s5State.left, 800) },
    { more: `Each weight at ${ep14Two.bits} bits can take only a handful of values. The rounding error becomes as large as the differences that make Tiny prefer mat, so the answer flips to rug.

The loss shows it is not one prompt: ${ep14Two.loss.toFixed(3)} against ${ep14s5Orig.loss.toFixed(3)} for the original, over all of Tiny's sentences. At ${ep14s5Four.bits} bits the loss was ${ep14s5Four.loss.toFixed(3)}, almost unchanged. Between those, quality does not fade gently; it collapses.`,
      caption: `At ${ep14Two.bits} bits rug wins with ${ep14Pct(ep14Two.top.rug)}, and the loss jumps to ${ep14Two.loss.toFixed(3)}. Quality falls off a cliff, not a slope.`, run: (ctx) => sceneFadeIn(ctx, ep14s5State.right, 800) },
    { caption: "The fix is a bigger file, not new settings. If it will not fit, a smaller model at 4 bits is often the better trade.", run: (ctx) => ctx.wait(900) },
  ],
};

const ep14Turns = ep14Chat.template;
const ep14s6State = { left: null, right: null };

/** ep14-s6. */
export const ep14Scene6 = {
  id: "ep14-s6",
  title: "The wrong template",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1409 });
    ep14s6State.left = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep14s6State.left, "what the model was trained on", 100, 140, { cls: "scene-label", tone: "fix" });
    ep14Turns.forEach((t, i) => sceneText(ctx, ep14s6State.left, `${t.start}${t.text}${t.end}`, 100, 210 + i * 50, { cls: "scene-small" }));
    ep14s6State.right = ctx.el("g", { opacity: 0 });
    sceneText(ctx, ep14s6State.right, "what the program sent, and the reply", 860, 140, { cls: "scene-label", tone: "symptom" });
    ep14Turns.filter((t) => t.text).forEach((t, i) => sceneText(ctx, ep14s6State.right, `${t.role}: ${t.text}`, 860, 210 + i * 50, { cls: "scene-small" }));
    sceneText(ctx, ep14s6State.right, `reply: The cat sat on the mat. ${ep14Turns[1].start}Where did the dog sit?`, 860, 360, { cls: "scene-small", tone: "symptom" });
    sceneText(ctx, ctx.root, "Illustration", 100, 620, { cls: "scene-small", tone: "muted" });
  },
  beats: [
    { caption: `Ticket five: the reply prints ${ep14Turns[1].start} and keeps going, writing both sides of the chat. The model learned one chat template.`, run: (ctx) => sceneFadeIn(ctx, ep14s6State.left, 800) },
    { more: `During training, every chat was wrapped in the same special markers, such as ${ep14Turns[0].start} and ${ep14Turns[1].start}. The model learned that a turn ends at its end marker and that the next speaker's marker follows.

Plain labels like "user:" are just ordinary words to the model. With no end marker it never learns its turn is over, so it keeps writing, and the most likely continuation is the next user turn. The program, not the model, chose the wrong layout.`,
      caption: "The program sent plain labels instead. Without its own markers the model cannot tell whose turn it is, so it invents the next turn too.", run: (ctx) => sceneFadeIn(ctx, ep14s6State.right, 800) },
    { caption: "The fix is in the program, not the model: use the template stored with the model. GGUF files usually carry it.", run: (ctx) => ctx.wait(900) },
  ],
};
