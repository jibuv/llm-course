/**
 * ep02_draw.js — episode 2's own pictures: vectors as groups of four coloured
 * bars, plus its figures and dimension tones. Text, pills, fades and numbers
 * come from content/shared/scene_draw.js. Every figure comes from `bibleFigures`.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneN } from "../shared/scene_draw.js";

/** Episode 2's figures and Tiny's. */
export const ep02F = bibleFigures.ep02;
export const ep02Tiny = bibleFigures.tiny;

/** Dimension tones, in Tiny's order: animal, place, action, grammar. */
export const ep02Tones = ["animal", "place", "action", "grammar"];

/**
 * A vector as four bars on a zero line, each in its dimension's colour.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {number[]} vector Four numbers.
 * @param {number} x Left edge.
 * @param {number} y The zero line.
 * @param {{scale?: number, bar?: number, gap?: number, values?: boolean}} [opts] Pixels per unit, bar width, gap, show values.
 * @returns {Element} The group.
 */
export function ep02Bars(ctx, parent, vector, x, y, opts = {}) {
  const scale = opts.scale || 120;
  const bar = opts.bar || 26;
  const gap = opts.gap || 8;
  const group = ctx.el("g", { class: "ep02-bars", transform: `translate(${x} ${y})` }, parent);
  ctx.el("line", { class: "ep02-zero", x1: -6, y1: 0, x2: vector.length * (bar + gap) - gap + 6, y2: 0 }, group);
  vector.forEach((value, i) => {
    const h = Math.abs(value) * scale;
    ctx.el("rect", {
      x: i * (bar + gap), y: value >= 0 ? -h : 0, width: bar, height: Math.max(h, 1.5), rx: 4,
      style: `fill: var(--tone-${ep02Tones[i]})`,
    }, group);
    if (opts.values) {
      const t = ctx.el("text", {
        class: "ep02-small", x: i * (bar + gap) + bar / 2, y: value >= 0 ? -h - 10 : h + 26, "text-anchor": "middle",
      }, group);
      t.textContent = sceneN(value);
    }
  });
  return group;
}

