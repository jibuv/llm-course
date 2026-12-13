/**
 * ep09_world.js — episode 9's shared pictures: a stopwatch, a memory bar
 * against a capacity line, and the ask-until-right loop of its decisions.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneN } from "../shared/scene_draw.js";

/** Episode 9's figures and the KV cache figures of episode 6. */
export const ep09F = bibleFigures.ep09;
export const ep09Kv = bibleFigures.ep06.kv;

/** The 8B model's row for a quantisation, from the VRAM table. */
export function ep09Row(quant) {
  return ep09F.vram.rows.find((r) => r.quant === quant);
}

/** The KV cache of an 8,192-token context, in GB: the gap between the two VRAM columns. */
export const ep09KvGb = Number((ep09Row("Q4_K_M").with_8k_context_gb - ep09Row("Q4_K_M").weights_gb).toFixed(2));

/**
 * A stopwatch whose hand can be set running.
 *
 * @returns {{group: Element, run: function(number, number=): Promise<void>}} The stopwatch.
 */
export function ep09Stopwatch(ctx, parent, cx, cy, r) {
  const group = ctx.el("g", {}, parent);
  ctx.el("rect", { x: cx - 18, y: cy - r - 34, width: 36, height: 24, rx: 6, style: "fill: var(--tone-sun)" }, group);
  ctx.el("circle", { class: "ep09-dial", cx, cy, r }, group);
  for (let i = 0; i < 12; i += 1) {
    const a = (i / 12) * 2 * Math.PI;
    ctx.el("line", { x1: cx + Math.sin(a) * (r - 18), y1: cy - Math.cos(a) * (r - 18), x2: cx + Math.sin(a) * (r - 6), y2: cy - Math.cos(a) * (r - 6), style: "stroke: var(--tone-sun); stroke-width: 3" }, group);
  }
  const hand = ctx.el("g", {}, group);
  hand.style.transformOrigin = `${cx}px ${cy}px`;
  ctx.el("line", { class: "ep09-hand", x1: cx, y1: cy, x2: cx, y2: cy - r + 26 }, hand);
  ctx.el("circle", { cx, cy, r: 10, style: "fill: var(--tone-sun)" }, group);
  return {
    group,
    async run(ms, turns = 1) {
      await ctx.animate(hand, [{ transform: "rotate(0deg)" }, { transform: `rotate(${turns * 360}deg)` }], { duration: ms, easing: "linear" });
      hand.style.transform = `rotate(${turns * 360}deg)`;
    },
  };
}

/**
 * A stacked bar of GB against a capacity line. Parts are drawn left to right.
 *
 * @param {{label: string, gb: number, tone: string}[]} parts The parts.
 * @param {{x: number, y: number, width: number, max: number, capacity?: number, capLabel?: string}} at Where and the scale.
 * @returns {{group: Element, parts: Element[]}} The bar.
 */
export function ep09MemBar(ctx, parent, parts, at) {
  const group = ctx.el("g", {}, parent);
  const unit = at.width / at.max;
  ctx.el("rect", { class: "ep09-track", x: at.x, y: at.y, width: at.width, height: 56, rx: 10 }, group);
  let x = at.x;
  const drawn = parts.map((p) => {
    const g = ctx.el("g", {}, group);
    ctx.el("rect", { x, y: at.y, width: Math.max(2, p.gb * unit), height: 56, rx: 6, style: `fill: var(--tone-${p.tone}); opacity: 0.85` }, g);
    sceneText(ctx, g, p.label, x + 10, at.y + 92, { cls: "scene-small", tone: p.tone });
    x += p.gb * unit;
    return g;
  });
  if (at.capacity) {
    const cx = at.x + at.capacity * unit;
    ctx.el("line", { class: "ep09-cap", x1: cx, y1: at.y - 30, x2: cx, y2: at.y + 70 }, group);
    sceneText(ctx, group, at.capLabel || `${sceneN(at.capacity, 0)} GB`, cx, at.y - 42, { cls: "scene-small", anchor: "middle", tone: "slow" });
  }
  return { group, parts: drawn };
}

/**
 * Ask a choice until the right option is picked; a wrong one shows its hint.
 *
 * @param {{id: string, label: string, hint: string}[]} options The options; hint "" on the right one.
 * @param {function(number): {x: number, y: number, width: number, height: number}} place Each option's box.
 */
export async function ep09AskUntil(ctx, root, prompt, options, answer, place) {
  for (;;) {
    root.replaceChildren();
    const chosen = await ctx.ask({
      type: "choice", root, prompt, answer,
      options: options.map((o, i) => ({ id: o.id, label: o.label, ...place(i) })),
    });
    if (chosen === answer) return;
    ctx.hint(options.find((o) => o.id === chosen).hint, 5000);
    await ctx.wait(5000);
  }
}

/** Four boxes in two rows of two, for decisions. */
export function ep09Grid(i) {
  return { x: 160 + (i % 2) * 680, y: 260 + Math.floor(i / 2) * 140, width: 640, height: 110 };
}

/** The dated-figures label every real-machine picture carries. */
export function ep09Dated(ctx, parent, y = 660) {
  return sceneText(ctx, parent, `Illustration, as of ${ep09F.vram.as_of}: round figures for typical machines`, 160, y, { cls: "scene-small", tone: "muted" });
}
