/**
 * ep10_world.js — episode 10's shared pictures: the file name as a row of
 * pills, one per part, and the dated-data note.
 */

import { bibleFigures } from "../bible/figures.js";
import { scenePill, scenePillWidth, sceneText } from "../shared/scene_draw.js";

/** Episode 10's figures. */
export const ep10F = bibleFigures.ep10;
export const ep10Moe = bibleFigures.ep10.moe;
export const ep10Laptop = bibleFigures.ep10.moe.rows.find((r) => r.machine === "laptop with unified memory");

/** The seven parts of the name, joined back into the file name. */
export const ep10Parts = ep10F.parts;

/**
 * Draw the file name as one pill per part, centred on x = 800.
 *
 * @returns {{pills: Element[], xs: number[]}} The pills and their centres.
 */
export function ep10NameRow(ctx, parent, y, size = 34) {
  const gap = 14;
  const widths = ep10Parts.map((p) => scenePillWidth(p.text, size));
  const total = widths.reduce((a, b) => a + b, 0) + gap * (widths.length - 1);
  let x = 800 - total / 2;
  const xs = [];
  const pills = ep10Parts.map((p, i) => {
    const cx = x + widths[i] / 2;
    xs.push(cx);
    x += widths[i] + gap;
    return scenePill(ctx, parent, p.text, cx, y, { size, tone: "label" });
  });
  return { pills, xs };
}

/**
 * The small note that marks dated, real-world data.
 *
 * @returns {Element} The text.
 */
export function ep10AsOf(ctx, parent, x, y) {
  return sceneText(ctx, parent, `Illustration, as of ${ep10F.as_of}`, x, y, { cls: "scene-small", tone: "muted" });
}
