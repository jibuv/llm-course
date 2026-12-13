/**
 * ep08_world.js — episode 8's shared pictures: a number line with the 4-bit
 * grid (every multiple of the scale) and weights that snap onto it.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneN } from "../shared/scene_draw.js";

/** Episode 8's figures, episode 9's sizes and Tiny's. */
export const ep08F = bibleFigures.ep08;
export const ep08Vram = bibleFigures.ep09.vram;
export const ep08Tiny = bibleFigures.tiny;
export const ep08Block = bibleFigures.ep08.block;

/**
 * A number line from −range to +range with a tick at every multiple of the scale.
 *
 * @returns {{x: function(number): number, group: Element}} The line.
 */
export function ep08Line(ctx, parent, y, range, scale, qmax) {
  const x0 = 800;
  const unit = 640 / range;
  const group = ctx.el("g", {}, parent);
  ctx.el("line", { class: "ep08-axis", x1: x0 - range * unit, y1: y, x2: x0 + range * unit, y2: y }, group);
  for (let i = -qmax; i <= qmax; i += 1) {
    ctx.el("line", { class: "ep08-tick", x1: x0 + i * scale * unit, y1: y - 14, x2: x0 + i * scale * unit, y2: y + 14 }, group);
    if (Math.abs(i) % 2 === 1) sceneText(ctx, group, String(i), x0 + i * scale * unit, y + 44, { cls: "scene-small", anchor: "middle", tone: "scale" });
  }
  sceneText(ctx, group, "0", x0, y + 44, { cls: "scene-small", anchor: "middle", tone: "scale" });
  return { x: (v) => x0 + v * unit, group };
}

/**
 * A weight as a dot above the line with its value.
 *
 * @returns {Element} The dot's group.
 */
export function ep08Dot(ctx, parent, line, v, y, tone) {
  const g = ctx.el("g", {}, parent);
  ctx.el("circle", { cx: line.x(v), cy: y, r: 11, style: `fill: var(--tone-${tone})` }, g);
  sceneText(ctx, g, sceneN(v, 2), line.x(v), y - 22, { cls: "scene-small", anchor: "middle", tone });
  return g;
}

/**
 * Three probability bars whose labels and lengths can be reset at once.
 *
 * @returns {{group: Element, set: function(Object<string, number>): void}} The chart.
 */
export function ep08Bars(ctx, parent, x, y, width) {
  const group = ctx.el("g", {}, parent);
  const rows = [0, 1, 2].map((i) => {
    const label = sceneText(ctx, group, "", x - 20, y + i * 60 + 9, { cls: "scene-label", anchor: "end", tone: "prompt" });
    ctx.el("rect", { class: "scene-prob-track", x, y: y + i * 60 - 16, width, height: 32, rx: 8 }, group);
    const bar = ctx.el("rect", { class: "scene-prob-bar", x, y: y + i * 60 - 16, width: 2, height: 32, rx: 8, style: "fill: var(--tone-round)" }, group);
    const value = sceneText(ctx, group, "", x + width + 16, y + i * 60 + 9, { cls: "scene-label" });
    return { label, bar, value };
  });
  return {
    group,
    set(top) {
      Object.entries(top).slice(0, 3).forEach(([token, p], i) => {
        rows[i].label.textContent = token;
        rows[i].bar.setAttribute("width", Math.max(2, p * width));
        rows[i].value.textContent = `${(p * 100).toFixed(1)}%`;
      });
    },
  };
}
