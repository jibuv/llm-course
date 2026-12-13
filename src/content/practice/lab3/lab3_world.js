/**
 * lab3_world.js — Exercise 3's givens: the rank-1 LoRA on Tiny's Wo from the
 * course's own training run, and a small bar chart for its probes.
 */

import { bibleFigures } from "../../bible/figures.js";
import { sceneText, scenePct } from "../../shared/scene_draw.js";

export const lab3L = bibleFigures.ep07.lora;
export const lab3Wo = bibleFigures.tiny.weights.Wo;
export const lab3Prompt = lab3L.target[0];
export const lab3Target = lab3L.target[1];
export const lab3First = lab3L.history[0];
export const lab3Last = lab3L.history[lab3L.history.length - 1];
export const lab3Size = lab3Wo.length;

/**
 * Three bars for one prompt's top words; `set` redraws them.
 *
 * @returns {{set: function(Object<string, number>): void}} The chart.
 */
export function lab3Bars(ctx, parent, x, y, width) {
  const rows = [0, 1, 2].map((i) => {
    const label = sceneText(ctx, parent, "", x - 20, y + i * 56 + 9, { cls: "scene-label", anchor: "end", tone: "prompt" });
    ctx.el("rect", { class: "lab-bar-track", x, y: y + i * 56 - 16, width, height: 32, rx: 8 }, parent);
    const bar = ctx.el("rect", { class: "lab-bar", x, y: y + i * 56 - 16, width: 2, height: 32, rx: 8 }, parent);
    const value = sceneText(ctx, parent, "", x + width + 16, y + i * 56 + 9, { cls: "scene-label" });
    return { label, bar, value };
  });
  return {
    set(top) {
      Object.entries(top).slice(0, 3).forEach(([word, p], i) => {
        rows[i].label.textContent = word;
        rows[i].bar.setAttribute("width", Math.max(2, p * width));
        rows[i].value.textContent = scenePct(p);
      });
    },
  };
}
