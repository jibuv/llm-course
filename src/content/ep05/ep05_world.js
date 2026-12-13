/**
 * ep05_world.js — episode 5's shared pictures: the wheel (a pie of
 * probabilities with a pointer that a spin lands on) and the strip of
 * cumulative bands a random number falls into.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneText, sceneN, scenePct } from "../shared/scene_draw.js";

/** Episode 5's figures and Tiny's. */
export const ep05F = bibleFigures.ep05;
export const ep05Tiny = bibleFigures.tiny;
export const ep05Second = bibleFigures.ep05.ranked_second.filter((r) => r.prob > 0);
export const ep05Tone = (i) => `s${(i % 4) + 1}`;

/**
 * A wheel at (cx, cy): one slice per token, in order, clockwise from the top.
 *
 * @returns {{group: Element, spin: function(number, number): Promise<void>}} The wheel and its spin.
 */
export function ep05Wheel(ctx, parent, rows, cx, cy, r) {
  const outer = ctx.el("g", {}, parent);
  const group = ctx.el("g", {}, outer);
  group.style.transformOrigin = `${cx}px ${cy}px`;
  let start = 0;
  const total = rows.reduce((s, x) => s + x.prob, 0);
  rows.forEach((row, i) => {
    const frac = row.prob / total;
    const a0 = start * 2 * Math.PI - Math.PI / 2;
    const a1 = (start + frac) * 2 * Math.PI - Math.PI / 2;
    const big = frac > 0.5 ? 1 : 0;
    const p0 = [cx + r * Math.cos(a0), cy + r * Math.sin(a0)];
    const p1 = [cx + r * Math.cos(a1), cy + r * Math.sin(a1)];
    ctx.el("path", { class: "ep05-slice", d: `M ${cx} ${cy} L ${p0[0]} ${p0[1]} A ${r} ${r} 0 ${big} 1 ${p1[0]} ${p1[1]} Z`, style: `fill: var(--tone-${ep05Tone(i)})` }, group);
    const mid = (a0 + a1) / 2;
    if (frac > 0.06) sceneText(ctx, group, row.token, cx + r * 0.62 * Math.cos(mid), cy + r * 0.62 * Math.sin(mid) + 9, { cls: "scene-label", anchor: "middle", tone: "deep" });
    start += frac;
  });
  const needle = ctx.el("g", {}, outer);
  needle.style.transformOrigin = `${cx}px ${cy}px`;
  ctx.el("line", { class: "ep05-mark", x1: cx, y1: cy, x2: cx, y2: cy - r - 10 }, needle);
  ctx.el("path", { class: "ep05-pointer", d: `M ${cx - 16} ${cy - r - 34} L ${cx + 16} ${cy - r - 34} L ${cx} ${cy - r + 2} Z` }, needle);
  ctx.el("circle", { cx, cy, r: 12, class: "ep05-pointer" }, outer);
  return {
    group,
    async spin(x, turns = 3) {
      const end = turns * 360 + x * 360;
      await ctx.animate(needle, [{ transform: "rotate(0deg)" }, { transform: `rotate(${end}deg)` }], { duration: 2600, easing: "cubic-bezier(.2,.7,.2,1)" });
      needle.style.transform = `rotate(${end}deg)`;
    },
  };
}

/**
 * The cumulative strip: bands laid end to end from 0 to 1.
 *
 * @returns {{group: Element, mark: function(number): Element}} The strip and a marker maker.
 */
export function ep05Strip(ctx, parent, bands, x, y, w) {
  const group = ctx.el("g", {}, parent);
  bands.forEach((b, i) => {
    ctx.el("rect", { class: "ep05-band", x: x + b.from * w, y, width: (b.to - b.from) * w, height: 56, style: `fill: var(--tone-${ep05Tone(i)})` }, group);
    if (b.to - b.from > 0.08) sceneText(ctx, group, `${b.token} ${scenePct(b.to - b.from)}`, x + ((b.from + b.to) / 2) * w, y + 38, { cls: "scene-small", anchor: "middle", tone: "deep" });
    if (b.to < 0.999) sceneText(ctx, group, sceneN(b.to, 3), x + b.to * w, y + 88, { cls: "scene-small", anchor: "middle" });
  });
  sceneText(ctx, group, "1", x + w, y - 10, { cls: "scene-small", anchor: "middle" });
  sceneText(ctx, group, "0", x, y + 88, { cls: "scene-small", anchor: "middle" });
  return {
    group,
    mark(r) {
      const g = ctx.el("g", {}, group);
      ctx.el("line", { class: "ep05-mark", x1: x + r * w, y1: y - 30, x2: x + r * w, y2: y + 2 }, g);
      ctx.el("path", { class: "ep05-pointer", d: `M ${x + r * w - 10} ${y - 4} L ${x + r * w + 10} ${y - 4} L ${x + r * w} ${y + 10} Z` }, g);
      sceneText(ctx, g, sceneN(r, 2), x + r * w, y - 40, { cls: "scene-label", anchor: "middle" });
      return g;
    },
  };
}
