/**
 * scene_s01_cold_open.js — ep02-s1 "Five words, no numbers": the prompt
 * arrives; a model can only do arithmetic; a blade of light sweeps across.
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { ep02Tiny, ep02F } from "./ep02_draw.js";
import { sceneWord, sceneText } from "../shared/scene_draw.js";

const ep02s1State = { words: [], grid: null, blade: null };
const ep02s1Size = 84;

/**
 * Draw the starting picture: hidden words, a hidden grid of digits, the blade off stage.
 *
 * @param {Object} ctx The scene context.
 * @returns {void}
 */
function ep02s1Setup(ctx) {
  stageAmbient(ctx, { seed: 21 });
  ep02s1State.grid = ctx.el("g", { class: "ep02-s1-grid", opacity: 0 });
  for (let row = 0; row < 7; row += 1) {
    for (let col = 0; col < 16; col += 1) {
      sceneText(ctx, ep02s1State.grid, String((row * 7 + col * 3) % 10), 120 + col * 92, 120 + row * 82, { cls: "ep02-small" });
    }
  }
  const words = ep02Tiny.prompt.split(" ");
  const charWidth = ep02s1Size * 0.6;
  const total = ep02Tiny.prompt.length * charWidth;
  let x = 800 - total / 2;
  ep02s1State.words = words.map((word) => {
    const node = sceneText(ctx, ctx.root, word, x, 360, { cls: "ep02-s1-word", size: ep02s1Size, tone: "prompt" });
    node.style.opacity = "0";
    x += (word.length + 1) * charWidth;
    return node;
  });
  ep02s1State.blade = ctx.el("rect", { class: "ep02-blade", x: -60, y: 150, width: 14, height: 360, rx: 7, opacity: 0.9 });
}

/**
 * The words arrive one by one; numbers flicker behind them and fade.
 *
 * @returns {Promise<void>}
 */
async function ep02s1Arrive(ctx) {
  for (const word of ep02s1State.words) {
    await ctx.animate(word, [{ opacity: 0, transform: "translateY(24px)" }, { opacity: 1, transform: "translateY(0)" }],
      { duration: 420, easing: "ease-out" });
    word.style.opacity = "1";
  }
  await ctx.animate(ep02s1State.grid, [{ opacity: 0 }, { opacity: 0.18 }, { opacity: 0.05 }, { opacity: 0.15 }, { opacity: 0 }],
    { duration: 2200 });
}

/**
 * The blade sweeps across; each word flashes as it is cut.
 *
 * @returns {Promise<void>}
 */
async function ep02s1Sweep(ctx) {
  const sweep = ctx.animate(ep02s1State.blade, [{ transform: "translateX(0px)" }, { transform: "translateX(1720px)" }],
    { duration: 2000, easing: "ease-in-out", fill: "forwards" });
  for (const word of ep02s1State.words) {
    await ctx.wait(300);
    ctx.animate(word, [{ transform: "translateY(0)" }, { transform: "translateY(-14px)" }, { transform: "translateY(0)" }],
      { duration: 380, easing: "ease-out" });
  }
  await sweep;
}

const ep02s1Words = sceneWord(ep02F.tokens.prompt_words, true);

/** ep02-s1. */
export const ep02Scene1 = {
  id: "ep02-s1",
  title: "Five words, no numbers",
  kind: "film",
  setup: ep02s1Setup,
  beats: [
    {
      caption: `${ep02s1Words} words arrive: ${ep02Tiny.prompt}. A model cannot read. It can only do arithmetic on numbers.`,
      run: ep02s1Arrive,
    },
    {
      caption: "So the text must become numbers. First, it has to be cut into pieces called tokens.",
      more: `A computer chip can only add and multiply numbers. A language model is a long chain of such sums, so before it can do anything with your words, each word must be replaced by numbers.

That happens in two steps, and this episode shows both. First the text is cut into pieces called tokens. Then each token is swapped for a short list of numbers, chosen so that words with similar meanings get similar numbers.

After that, the model never sees letters again: everything from here on is arithmetic.`,
      run: ep02s1Sweep,
    },
  ],
};
