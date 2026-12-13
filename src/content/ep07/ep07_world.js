/**
 * ep07_world.js — episode 7's shared pictures: rows of the comparison table
 * (method, who writes the text, what it is graded against) and probe charts
 * (Tiny's answers to three prompts at a training step).
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneProbBars } from "../shared/scene_draw.js";

/** Episode 7's figures and Tiny's. */
export const ep07F = bibleFigures.ep07;
export const ep07Tiny = bibleFigures.tiny;
export const ep07Steps = Object.fromEntries(bibleFigures.ep07.lora.history.map((h) => [h.step, h]));

/**
 * Comparison-table rows, hidden, under a heading row.
 *
 * @returns {Element[]} One group per row, to fade in.
 */
export function ep07Table(ctx, parent, rows, y0) {
  sceneText(ctx, parent, "method", 120, y0, { cls: "scene-small", tone: "muted" });
  sceneText(ctx, parent, "who writes the training text", 470, y0, { cls: "scene-small", tone: "muted" });
  sceneText(ctx, parent, "graded against", 1010, y0, { cls: "scene-small", tone: "muted" });
  return rows.map(([m, w, g], i) => {
    const y = y0 + 50 + i * 74;
    const row = ctx.el("g", { opacity: 0 }, parent);
    ctx.el("rect", { class: "ep07-row", x: 100, y: y - 34, width: 1400, height: 62, rx: 12 }, row);
    sceneText(ctx, row, m, 120, y + 6, { cls: "scene-label", tone: "student" });
    sceneText(ctx, row, w, 470, y + 6, { cls: "scene-label" });
    sceneText(ctx, row, g, 1010, y + 6, { cls: "scene-label", tone: "teacher" });
    return row;
  });
}

/**
 * Tiny's top answers to each probe prompt at one step, as three small bar charts.
 *
 * @returns {{group: Element, grow: function(): Promise<void>}} The charts.
 */
export function ep07Probes(ctx, parent, probes, y0) {
  const group = ctx.el("g", {}, parent);
  const charts = Object.entries(probes).map(([prompt, top], i) => {
    const x = 120 + i * 480;
    sceneText(ctx, group, `${prompt} …`, x, y0, { cls: "scene-token", size: 24 });
    return sceneProbBars(ctx, group, Object.entries(top).slice(0, 2).map(([t, p]) => ({ label: t, p, tone: "student" })), { x: x + 70, y: y0 + 60, width: 260, step: 56 });
  });
  return { group, grow: () => Promise.all(charts.map((c) => c.grow(700))) };
}
