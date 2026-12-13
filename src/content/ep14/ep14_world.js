/**
 * ep14_world.js — episode 14's figures and shared pictures: a symptom ticket,
 * re-settable probability bars, and the diagnose-until-right decision loop.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText } from "../shared/scene_draw.js";

/** The figures each trap reuses. */
export const ep14F = bibleFigures.ep14;
export const ep14Hot = bibleFigures.ep05.temperature;
export const ep14Truncation = bibleFigures.ep06.truncation;
export const ep14Chat = bibleFigures.ep06.chat;
export const ep14Lora = bibleFigures.ep07.lora;
export const ep14Bits = bibleFigures.ep08.by_bits;
export const ep14Retrieval = bibleFigures.ep11.retrieval;
export const ep14Noise = bibleFigures.ep12.noise;

/** A probability as a percentage with one decimal. */
export function ep14Pct(p) {
  return `${(p * 100).toFixed(1)}%`;
}

/**
 * A ticket: a red-edged card with a symptom in quotes and optional lines under it.
 *
 * @returns {Element} The card's group.
 */
export function ep14Ticket(ctx, parent, at, symptom, lines = []) {
  const g = ctx.el("g", {}, parent);
  ctx.el("rect", { class: "ep14-ticket", x: at.x, y: at.y, width: at.width, height: at.height, rx: 16 }, g);
  sceneText(ctx, g, symptom, at.x + 24, at.y + 48, { cls: "scene-label", tone: "symptom", size: at.size || 26 });
  lines.forEach((line, i) => sceneText(ctx, g, line, at.x + 24, at.y + 96 + i * 38, { cls: "scene-small" }));
  return g;
}

/**
 * A settings card: the knobs of the set-up, one per line.
 *
 * @returns {Element} The card's group.
 */
export function ep14Settings(ctx, parent, at, lines) {
  const g = ctx.el("g", {}, parent);
  ctx.el("rect", { class: "ep14-settings", x: at.x, y: at.y, width: at.width, height: 60 + lines.length * 40, rx: 14 }, g);
  sceneText(ctx, g, "settings", at.x + 24, at.y + 40, { cls: "scene-small", tone: "muted" });
  lines.forEach((line, i) => sceneText(ctx, g, line, at.x + 24, at.y + 84 + i * 40, { cls: "scene-label" }));
  return g;
}

/**
 * Up to four probability bars whose labels and lengths can be reset at once.
 *
 * @returns {{group: Element, set: function({token: string, prob: number}[]): void}} The chart.
 */
export function ep14Bars(ctx, parent, at) {
  const group = ctx.el("g", {}, parent);
  const step = at.step || 60;
  const rows = [0, 1, 2, 3].slice(0, at.rows || 3).map((i) => {
    const y = at.y + i * step;
    const label = sceneText(ctx, group, "", at.x - 20, y + 9, { cls: "scene-label", anchor: "end", tone: "prompt" });
    ctx.el("rect", { class: "scene-prob-track", x: at.x, y: y - 16, width: at.width, height: 32, rx: 8 }, group);
    const bar = ctx.el("rect", { class: "scene-prob-bar", x: at.x, y: y - 16, width: 2, height: 32, rx: 8, style: `fill: var(--tone-${at.tone || "cause"})` }, group);
    const value = sceneText(ctx, group, "", at.x + at.width + 16, y + 9, { cls: "scene-label" });
    return { label, bar, value };
  });
  return {
    group,
    set(top) {
      rows.forEach((row, i) => {
        const item = top[i];
        row.label.textContent = item ? item.token : "";
        row.bar.setAttribute("width", item ? Math.max(2, item.prob * at.width) : 0);
        row.value.textContent = item ? ep14Pct(item.prob) : "";
      });
    },
  };
}

/**
 * Ask a choice until the right option is picked; each wrong one shows its own hint.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} root Where the options go.
 * @param {{id: string, label: string, hint: string}[]} options The first is right.
 * @param {{x: number, y: number, width: number, height: number, columns: number, gap?: number, rightAt?: number}} grid Layout; rightAt is the right option's slot.
 */
export async function ep14Diagnose(ctx, root, options, grid) {
  const answer = options[0].id;
  const order = options.slice(1);
  order.splice(grid.rightAt || 0, 0, options[0]);
  const gap = grid.gap || 30;
  for (;;) {
    root.replaceChildren();
    const chosen = await ctx.ask({
      type: "choice", root, prompt: "What is the cause?", answer,
      options: order.map((o, i) => ({
        id: o.id, label: o.label,
        x: grid.x + (i % grid.columns) * (grid.width + gap),
        y: grid.y + Math.floor(i / grid.columns) * (grid.height + gap),
        width: grid.width, height: grid.height,
      })),
    });
    if (chosen === answer) return;
    ctx.hint(options.find((o) => o.id === chosen).hint, 5000);
    await ctx.wait(5000);
  }
}
