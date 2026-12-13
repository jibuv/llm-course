/**
 * ep12_world.js — episode 12's shared pictures: a percentage axis with
 * error bars, and a row of Tiny's fill-in test.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText } from "../shared/scene_draw.js";

/** Episode 12's figures. */
export const ep12F = bibleFigures.ep12;

/** A score as a percentage with one decimal when needed: 0.72 → "72%". */
export function ep12Pct(p) {
  const v = Math.round(p * 1000) / 10;
  return `${Number.isInteger(v) ? v : v.toFixed(1)}%`;
}

/**
 * A horizontal percentage axis from lo to hi (in %), with a label every `every`.
 *
 * @returns {{x: function(number): number, group: Element}} x maps a percentage to a pixel.
 */
export function ep12Axis(ctx, parent, opts) {
  const { x1, x2, y, lo, hi, every, top } = opts;
  const x = (pct) => x1 + ((pct - lo) / (hi - lo)) * (x2 - x1);
  const group = ctx.el("g", {}, parent);
  for (let v = lo; v <= hi + 1e-9; v += every) {
    ctx.el("line", { class: "ep12-grid", x1: x(v), y1: top, x2: x(v), y2: y }, group);
    sceneText(ctx, group, `${v}%`, x(v), y + 36, { cls: "scene-small", anchor: "middle", tone: "muted" });
  }
  ctx.el("line", { class: "ep12-axis", x1, y1: y, x2, y2: y }, group);
  return { x, group };
}

/**
 * A score dot with a ±half-width error bar, both in percentage points.
 *
 * @returns {Element} The group.
 */
export function ep12ErrorBar(ctx, parent, axis, pct, half, y, tone) {
  const g = ctx.el("g", {}, parent);
  ctx.el("line", { class: "ep12-bar", x1: axis.x(pct - half), y1: y, x2: axis.x(pct + half), y2: y }, g);
  ctx.el("line", { class: "ep12-bar", x1: axis.x(pct - half), y1: y - 12, x2: axis.x(pct - half), y2: y + 12 }, g);
  ctx.el("line", { class: "ep12-bar", x1: axis.x(pct + half), y1: y - 12, x2: axis.x(pct + half), y2: y + 12 }, g);
  ctx.el("circle", { cx: axis.x(pct), cy: y, r: 12, style: `fill: var(--tone-${tone})` }, g);
  return g;
}

/**
 * One fill-in question: prompt, Tiny's answer, the expected answer and a mark.
 *
 * @returns {Element} The row.
 */
export function ep12TestRow(ctx, parent, row, x, y) {
  const g = ctx.el("g", {}, parent);
  sceneText(ctx, g, `${row.prompt} …`, x, y, { cls: "scene-small" });
  sceneText(ctx, g, `Tiny: ${row.said}`, x + 330, y, { cls: "scene-small", tone: "score" });
  sceneText(ctx, g, `answer: ${row.answer}`, x + 500, y, { cls: "scene-small", tone: "muted" });
  sceneText(ctx, g, row.right ? "✓" : "✗", x + 680, y, { cls: "scene-label", tone: row.right ? "right" : "wrong" });
  return g;
}
