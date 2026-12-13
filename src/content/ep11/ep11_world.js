/**
 * ep11_world.js — episode 11's shared pictures: Tiny's four-bar vectors,
 * message cards and pipeline boxes.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneN } from "../shared/scene_draw.js";

/** Episode 11's figures and the embeddings from episode 2. */
export const ep11F = bibleFigures.ep11;
export const ep11Vectors = bibleFigures.ep02.embeddings.vectors;
export const ep11Window = bibleFigures.ep11.window;

const ep11Dims = ["animal", "place", "action", "grammar"];

/**
 * Four vertical bars on a zero line: animal, place, action, grammar.
 *
 * @returns {Element} The group.
 */
export function ep11Bars(ctx, parent, vector, x, y, opts = {}) {
  const scale = opts.scale || 110;
  const bar = opts.bar || 26;
  const gap = opts.gap || 8;
  const g = ctx.el("g", {}, parent);
  ctx.el("line", { class: "ep11-zero", x1: x - 6, y1: y, x2: x + 4 * (bar + gap), y2: y }, g);
  vector.forEach((v, i) => {
    const h = Math.abs(v) * scale;
    ctx.el("rect", { x: x + i * (bar + gap), y: v >= 0 ? y - h : y, width: bar, height: Math.max(1, h), rx: 4, style: `fill: var(--tone-${ep11Dims[i]})` }, g);
  });
  if (opts.label) sceneText(ctx, g, opts.label, x + 2 * (bar + gap) - gap / 2, y + 36, { cls: "scene-small", anchor: "middle", tone: opts.tone || "paper" });
  if (opts.values) sceneText(ctx, g, `[${vector.map((v) => sceneN(v, opts.places || 2)).join(", ")}]`, x + 2 * (bar + gap) - gap / 2, y + (opts.label ? 66 : 36), { cls: "scene-small", anchor: "middle", tone: "muted" });
  return g;
}

/**
 * A rounded card with lines of text.
 *
 * @returns {Element} The group, hidden until faded in.
 */
export function ep11Card(ctx, parent, lines, x, y, width, opts = {}) {
  const g = ctx.el("g", { opacity: opts.shown ? 1 : 0 }, parent);
  const height = 28 + lines.length * 38;
  ctx.el("rect", { class: "ep11-card", x, y, width, height, rx: 16, style: opts.tone ? `stroke: var(--tone-${opts.tone})` : undefined }, g);
  lines.forEach((line, i) => sceneText(ctx, g, line, x + 22, y + 44 + i * 38, { cls: "scene-label", tone: i === 0 && opts.tone ? opts.tone : undefined, size: opts.size }));
  return g;
}

/**
 * A labelled box centred at (x, y).
 *
 * @returns {Element} The group.
 */
export function ep11Box(ctx, parent, label, x, y, width, tone) {
  const g = ctx.el("g", {}, parent);
  ctx.el("rect", { class: "ep11-box", x: x - width / 2, y: y - 40, width, height: 80, rx: 18, style: tone ? `stroke: var(--tone-${tone})` : undefined }, g);
  sceneText(ctx, g, label, x, y + 9, { cls: "scene-label", anchor: "middle", tone });
  return g;
}

/**
 * A choice decision that repeats with a hint until the right option is chosen.
 *
 * @returns {Promise<void>}
 */
export async function ep11Choose(ctx, root, prompt, answer, options, layout) {
  for (;;) {
    root.replaceChildren();
    const chosen = await ctx.ask({
      type: "choice", root, prompt, answer,
      options: options.map((o, i) => ({ id: o.id, label: o.label, ...layout(i) })),
    });
    if (chosen === answer) return;
    ctx.hint(options.find((o) => o.id === chosen).hint, 4500);
    await ctx.wait(4500);
  }
}
