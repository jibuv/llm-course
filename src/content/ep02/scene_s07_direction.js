/**
 * scene_s07_direction.js — ep02-s7 "Meaning as direction": the first two
 * numbers of cat, dog, mat and rug drawn as arrows on a plane; the angle
 * between two arrows is how alike they are.
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { ep02F } from "./ep02_draw.js";
import { sceneText, sceneN } from "../shared/scene_draw.js";

const ep02s7V = ep02F.embeddings.vectors;
const ep02s7O = { x: 420, y: 620, unit: 470 };
const ep02s7Words = [["cat", "animal"], ["dog", "animal"], ["mat", "place"], ["rug", "place"]];
const ep02s7State = { arrows: {}, arcs: null };
/** Where each word's label sits relative to its arrow's tip: dx, dy, text anchor. */
const ep02s7LabelAt = { cat: [0, -24, "middle"], dog: [0, 42, "middle"], mat: [-20, 8, "end"], rug: [20, 8, "start"] };

/**
 * Where a vector's first two numbers land on the plane.
 *
 * @returns {{x: number, y: number}} Stage point.
 */
function ep02s7Point(v) {
  return { x: ep02s7O.x + v[0] * ep02s7O.unit, y: ep02s7O.y - v[1] * ep02s7O.unit };
}

/**
 * Axes, hidden arrows, hidden arcs.
 *
 * @returns {void}
 */
function ep02s7Setup(ctx) {
  stageAmbient(ctx, { seed: 27 });
  ctx.el("line", { x1: ep02s7O.x, y1: ep02s7O.y, x2: ep02s7O.x + 560, y2: ep02s7O.y, class: "ep02-axis", style: "stroke: var(--tone-animal)" });
  ctx.el("line", { x1: ep02s7O.x, y1: ep02s7O.y, x2: ep02s7O.x, y2: ep02s7O.y - 540, class: "ep02-axis", style: "stroke: var(--tone-place)" });
  sceneText(ctx, ctx.root, "animal →", ep02s7O.x + 570, ep02s7O.y + 8, { cls: "ep02-label", tone: "animal" });
  sceneText(ctx, ctx.root, "↑ place", ep02s7O.x - 20, ep02s7O.y - 552, { cls: "ep02-label", anchor: "end", tone: "place" });
  for (const [word, tone] of ep02s7Words) {
    const end = ep02s7Point(ep02s7V[word]);
    const g = ctx.el("g", { class: "ep02-arrow", opacity: 0 });
    ctx.el("line", { x1: ep02s7O.x, y1: ep02s7O.y, x2: end.x, y2: end.y, style: `stroke: var(--tone-${tone})`, class: "ep02-arrow-line" }, g);
    ctx.el("circle", { cx: end.x, cy: end.y, r: 9, style: `fill: var(--tone-${tone})` }, g);
    const [dx, dy, anchor] = ep02s7LabelAt[word];
    sceneText(ctx, g, word, end.x + dx, end.y + dy, { cls: "ep02-label", anchor, tone: "prompt" });
    ep02s7State.arrows[word] = g;
  }
  ep02s7State.arcs = ctx.el("g", { opacity: 0 });
  const arc = (a, b, r, label, tone) => {
    const pa = Math.atan2(ep02s7V[a][1], ep02s7V[a][0]);
    const pb = Math.atan2(ep02s7V[b][1], ep02s7V[b][0]);
    const p1 = { x: ep02s7O.x + r * Math.cos(pa), y: ep02s7O.y - r * Math.sin(pa) };
    const p2 = { x: ep02s7O.x + r * Math.cos(pb), y: ep02s7O.y - r * Math.sin(pb) };
    ctx.el("path", { d: `M ${p1.x} ${p1.y} A ${r} ${r} 0 0 0 ${p2.x} ${p2.y}`, class: "ep02-arc", style: `stroke: var(--tone-${tone})` }, ep02s7State.arcs);
    const mid = (pa + pb) / 2;
    sceneText(ctx, ep02s7State.arcs, label, ep02s7O.x + (r + 24) * Math.cos(mid), ep02s7O.y - (r + 24) * Math.sin(mid), { cls: "ep02-small", tone });
  };
  arc("dog", "cat", 300, "small angle: alike", "blade");
  ep02s7State.arcs.lastChild.setAttribute("x", String(ep02s7O.x + 330));
  arc("cat", "mat", 150, "wide angle: unalike", "wrong");
}

/** ep02-s7. */
export const ep02Scene7 = {
  id: "ep02-s7",
  title: "Meaning as direction",
  kind: "film",
  setup: ep02s7Setup,
  beats: [
    {
      caption: "Draw only the first two numbers and each word becomes an arrow. Cat and dog point one way; mat and rug point another.",
      more: `A list of numbers can be drawn as an arrow. Take cat: animal ${sceneN(ep02s7V.cat[0])}, place ${sceneN(ep02s7V.cat[1])}. Start at the corner, go ${sceneN(ep02s7V.cat[0])} along the animal axis and ${sceneN(ep02s7V.cat[1])} up the place axis, and draw an arrow to that point.

Such an arrow is called a vector. Here we can only draw two of the four numbers, because paper has two directions. The maths works the same in four directions, or in thousands; we just cannot picture it.

Words with similar meanings get arrows pointing in similar directions.`,
      run: async (ctx) => {
        for (const [word] of ep02s7Words) {
          const g = ep02s7State.arrows[word];
          await ctx.animate(g, [{ opacity: 0 }, { opacity: 1 }], { duration: 500 });
          g.setAttribute("opacity", "1");
        }
      },
    },
    {
      caption: "The angle between two arrows says how alike two words are. To measure it with numbers, start with the dot product.",
      run: async (ctx) => {
        await ctx.animate(ep02s7State.arcs, [{ opacity: 0 }, { opacity: 1 }], { duration: 900 });
        ep02s7State.arcs.setAttribute("opacity", "1");
      },
    },
  ],
};
