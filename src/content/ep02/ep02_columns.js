/**
 * ep02_columns.js — two vectors drawn as columns of four coloured cells, side
 * by side, with a word above each: the picture the dot product, length and
 * cosine scenes work on. Cells can be lit pair by pair.
 */

import { ep02Tones } from "./ep02_draw.js";
import { sceneN, sceneText } from "../shared/scene_draw.js";

const ep02ColCell = { w: 96, h: 64, gap: 10 };

/**
 * Draw one column: a word, then four cells holding the vector's numbers.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {string} word The word above the column.
 * @param {number[]} vector Four numbers.
 * @param {number} x Left edge.
 * @param {number} y Top of the first cell.
 * @returns {{group: Element, cells: Element[], word: Element}} The column.
 */
export function ep02Column(ctx, parent, word, vector, x, y) {
  const group = ctx.el("g", { class: "ep02-column" }, parent);
  const title = sceneText(ctx, group, word, x + ep02ColCell.w / 2, y - 22, { cls: "ep02-label", anchor: "middle", tone: "prompt" });
  const cells = vector.map((value, i) => {
    const top = y + i * (ep02ColCell.h + ep02ColCell.gap);
    const cell = ctx.el("g", { class: "ep02-col-cell" }, group);
    ctx.el("rect", {
      x, y: top, width: ep02ColCell.w, height: ep02ColCell.h, rx: 10,
      style: `fill: var(--tone-${ep02Tones[i]}); fill-opacity: 0.18; stroke: var(--tone-${ep02Tones[i]}); stroke-width: 3`,
    }, cell);
    sceneText(ctx, cell, sceneN(value), x + ep02ColCell.w / 2, top + 42, { cls: "ep02-cell-number", anchor: "middle" });
    return cell;
  });
  return { group, cells, word: title };
}

/**
 * The centre of cell i of a column whose left edge is x and top is y.
 *
 * @returns {{x: number, y: number}} The centre.
 */
export function ep02CellCentre(x, y, i) {
  return { x: x + ep02ColCell.w / 2, y: y + i * (ep02ColCell.h + ep02ColCell.gap) + ep02ColCell.h / 2 };
}

/**
 * Light a pair of cells (one in each column) for a moment.
 *
 * @returns {Promise<void>}
 */
export async function ep02LightPair(ctx, a, b, i, ms = 500) {
  const frames = [{ opacity: 1 }, { opacity: 0.35 }, { opacity: 1 }];
  await Promise.all([ctx.animate(a.cells[i], frames, { duration: ms }), ctx.animate(b.cells[i], frames, { duration: ms })]);
}
