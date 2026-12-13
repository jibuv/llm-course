/**
 * ep13_world.js — episode 13's shared pictures: a page of a document, a
 * two-bar chart and a highlight behind a line of text.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText } from "../shared/scene_draw.js";

/** Episode 13's figures and the earlier ones it reads. */
export const ep13F = bibleFigures.ep13;
export const ep13Imatrix = bibleFigures.ep08.imatrix;
export const ep13Tiny = bibleFigures.tiny;

/**
 * A page: a pale sheet with a heading.
 *
 * @returns {Element} The page's group.
 */
export function ep13Page(ctx, parent, x, y, width, height, heading) {
  const g = ctx.el("g", {}, parent);
  ctx.el("rect", { class: "ep13-page", x, y, width, height, rx: 14 }, g);
  sceneText(ctx, g, heading, x + 32, y + 56, { cls: "scene-label", size: 32, tone: "prompt" });
  ctx.el("line", { class: "ep13-rule", x1: x + 32, y1: y + 78, x2: x + width - 32, y2: y + 78 }, g);
  return g;
}

/**
 * A highlight band behind a line of text whose baseline is y.
 *
 * @returns {Element} The band.
 */
export function ep13Band(ctx, parent, x, y, width, kind) {
  return ctx.el("rect", { class: `ep13-${kind}`, x: x - 10, y: y - 30, width, height: 42, rx: 8, opacity: 0 }, parent);
}

/**
 * Vertical bars with values on top, labels below; heights are p × scale.
 *
 * @returns {Element} The chart's group.
 */
export function ep13Chart(ctx, parent, x, base, rows, scale) {
  const g = ctx.el("g", {}, parent);
  ctx.el("line", { class: "ep13-rule", x1: x - 20, y1: base, x2: x + rows.length * 180, y2: base }, g);
  rows.forEach((row, i) => {
    const bx = x + i * 180;
    const h = row.value * scale;
    ctx.el("rect", { x: bx, y: base - h, width: 120, height: h, rx: 6, style: `fill: var(--tone-${row.tone})` }, g);
    sceneText(ctx, g, row.text, bx + 60, base - h - 14, { cls: "scene-label", anchor: "middle" });
    sceneText(ctx, g, row.label, bx + 60, base + 34, { cls: "scene-small", anchor: "middle", tone: "muted" });
  });
  return g;
}
