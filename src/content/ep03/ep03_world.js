/**
 * ep03_world.js — episode 3's figures and shared pictures: a vector drawn as a
 * row of number cells, and vertical bars for a layer's outputs.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneN } from "../shared/scene_draw.js";

/** Episode 3's figures, Tiny's, and the shown MLP layer. */
export const ep03F = bibleFigures.ep03;
export const ep03Tiny = bibleFigures.tiny;
export const ep03Mlp = bibleFigures.ep03.mlp_shown;

/**
 * A row of number cells (a vector), left to right.
 *
 * @returns {Element[]} The cells' groups.
 */
export function ep03Cells(ctx, parent, values, x, y, opts = {}) {
  const w = opts.w || 92;
  const tone = opts.tone || "prompt";
  return values.map((v, i) => {
    const g = ctx.el("g", {}, parent);
    ctx.el("rect", { class: "ep03-cell", x: x + i * (w + 8), y: y - 34, width: w, height: 52, rx: 10 }, g);
    sceneText(ctx, g, typeof v === "number" ? sceneN(v, opts.places ?? 2) : v, x + i * (w + 8) + w / 2, y, { cls: "scene-label", anchor: "middle", tone });
    return g;
  });
}

/**
 * Vertical bars from a zero line, one per value, labelled underneath.
 *
 * @returns {Element[]} One group per bar.
 */
export function ep03Bars(ctx, parent, values, x, y, opts = {}) {
  const scale = opts.scale || 40;
  const gap = opts.gap || 120;
  ctx.el("line", { class: "ep03-zero", x1: x - 20, y1: y, x2: x + gap * (values.length - 1) + 70, y2: y }, parent);
  return values.map((v, i) => {
    const g = ctx.el("g", {}, parent);
    const h = Math.max(2, Math.abs(v) * scale);
    ctx.el("rect", { x: x + i * gap, y: v >= 0 ? y - h : y, width: 50, height: h, rx: 6, style: `fill: var(--tone-${v > 0 ? (opts.tone || "weight") : "wrong"})` }, g);
    sceneText(ctx, g, sceneN(v, 2), x + i * gap + 25, v >= 0 ? y - h - 12 : y + h + 30, { cls: "scene-small", anchor: "middle" });
    if (opts.labels) sceneText(ctx, g, opts.labels[i], x + i * gap + 25, y + (v >= 0 ? 34 : -14), { cls: "scene-small", anchor: "middle", tone: "muted" });
    return g;
  });
}
