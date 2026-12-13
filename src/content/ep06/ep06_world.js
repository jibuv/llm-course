/**
 * ep06_world.js — episode 6's shared pictures: a strip of window slots with
 * tokens in them, and the cyan frame marking what the model can see.
 */

import { bibleFigures } from "../bible/figures.js";
import { scenePill } from "../shared/scene_draw.js";

/** Episode 6's figures, Tiny's and episode 4's (keys and values). */
export const ep06F = bibleFigures.ep06;
export const ep06Tiny = bibleFigures.tiny;
export const ep06Heads = bibleFigures.ep04.forward.heads;
export const ep06Window = bibleFigures.tiny.window;

/**
 * A row of slots with a token in each (empty strings leave the slot empty).
 *
 * @returns {{x: function(number): number, pills: Element[]}} Slot positions and the pills.
 */
export function ep06Slots(ctx, parent, tokens, x0, y, opts = {}) {
  const step = opts.step || 170;
  const n = opts.slots || tokens.length;
  for (let i = 0; i < n; i += 1) ctx.el("rect", { class: "ep06-slot", x: x0 + i * step - 70, y: y - 40, width: 140, height: 80, rx: 16 }, parent);
  const pills = tokens.map((t, i) => (t ? scenePill(ctx, parent, t, x0 + i * step, y, { size: opts.size || 30, tone: opts.tones ? opts.tones[i] : "prompt" }) : null));
  return { x: (i) => x0 + i * step, pills };
}

/**
 * The cyan frame around slots first..last.
 *
 * @returns {Element} The frame.
 */
export function ep06Frame(ctx, parent, x0, y, first, last, step = 170) {
  return ctx.el("rect", { class: "ep06-window", x: x0 + first * step - 84, y: y - 56, width: (last - first) * step + 168, height: 112, rx: 22 }, parent);
}
