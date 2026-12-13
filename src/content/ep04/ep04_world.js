/**
 * ep04_world.js — episode 4's shared pictures: the prompt as a row of tokens
 * with their positions, attention beams from the last token, and a plane for
 * drawing 2-number vectors as arrows.
 */

import { bibleFigures } from "../bible/figures.js";
import { scenePill, sceneText } from "../shared/scene_draw.js";

/** Episode 4's figures and Tiny's. */
export const ep04F = bibleFigures.ep04;
export const ep04Tiny = bibleFigures.tiny;
export const ep04Words = bibleFigures.tiny.prompt.split(" ");
export const ep04Fw = bibleFigures.ep04.forward;

/** The x of each prompt token in the row. */
export const ep04Xs = [260, 500, 740, 980, 1220];

/**
 * The prompt as pills at y, each with "position i" beneath.
 *
 * @returns {Element[]} The pills.
 */
export function ep04Row(ctx, parent, y, opts = {}) {
  return ep04Words.map((word, i) => {
    const g = ctx.el("g", {}, parent);
    scenePill(ctx, g, word, ep04Xs[i], y, { size: opts.size || 34, tone: i === 4 && opts.lastTone ? opts.lastTone : "prompt" });
    if (opts.positions !== false) sceneText(ctx, g, `position ${i}`, ep04Xs[i], y + 58, { cls: "scene-small", anchor: "middle", tone: "muted" });
    return g;
  });
}

/**
 * A beam of attention from the last token to token j, as thick as its weight.
 *
 * @returns {Element} The beam path.
 */
export function ep04Beam(ctx, parent, j, weight, y) {
  const from = ep04Xs[4];
  const to = ep04Xs[j];
  const width = 2 + 26 * weight;
  const style = `stroke-width: ${width}; opacity: ${0.25 + 0.75 * weight}`;
  if (j === 4) {
    return ctx.el("path", { class: "ep04-beam", d: `M ${from - 30} ${y - 30} C ${from - 60} ${y - 160} ${from + 60} ${y - 160} ${from + 30} ${y - 30}`, style }, parent);
  }
  const lift = 60 + (from - to) * 0.28;
  return ctx.el("path", { class: "ep04-beam", d: `M ${from} ${y - 30} Q ${(from + to) / 2} ${y - 30 - lift * 2} ${to} ${y - 30}`, style }, parent);
}

/**
 * A plane for 2-number vectors: axes through (cx, cy), `unit` pixels per 1.
 *
 * @returns {{cx: number, cy: number, unit: number, group: Element}} The plane.
 */
export function ep04Plane(ctx, parent, cx, cy, unit, half) {
  const group = ctx.el("g", {}, parent);
  ctx.el("line", { class: "ep04-axis", x1: cx - half, y1: cy, x2: cx + half, y2: cy }, group);
  ctx.el("line", { class: "ep04-axis", x1: cx, y1: cy - half, x2: cx, y2: cy + half }, group);
  return { cx, cy, unit, group };
}

/**
 * An arrow from the plane's origin to vector v, with a label at its tip.
 *
 * @returns {Element} The arrow's group.
 */
export function ep04Arrow(ctx, plane, v, tone, label) {
  const g = ctx.el("g", {}, plane.group);
  const x = plane.cx + v[0] * plane.unit;
  const y = plane.cy - v[1] * plane.unit;
  ctx.el("line", { class: "ep04-arrow", x1: plane.cx, y1: plane.cy, x2: x, y2: y, style: `stroke: var(--tone-${tone})` }, g);
  ctx.el("circle", { cx: x, cy: y, r: 9, style: `fill: var(--tone-${tone})` }, g);
  if (label) sceneText(ctx, g, label, x + (v[0] >= 0 ? 16 : -16), y + (v[1] >= 0 ? -12 : 30), { cls: "scene-small", anchor: v[0] >= 0 ? "start" : "end", tone });
  return g;
}
