/**
 * ep02_bpe_draw.js — the pictures of the byte-pair-encoding scene: the
 * corpus's words as strips of symbols with their counts, the vocabulary as a
 * grid of pills, and a spotlight naming the pair being merged.
 */

import { scenePill, sceneText } from "../shared/scene_draw.js";

const ep02BpeStrip = { x: 90, top: 118, step: 52, size: 22 };
const ep02BpeVocab = { x: 800, top: 200, colW: 88, rowH: 58, perRow: 8, size: 22 };

/**
 * Draw every word strip; pairs equal to `highlight` are outlined in blade colour.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} group Cleared and redrawn.
 * @param {{symbols: string[], count: number}[]} strips The words.
 * @param {string[]|null} highlight A pair to outline.
 * @returns {Element[]} The highlighted pair outlines.
 */
export function ep02BpeDrawStrips(ctx, group, strips, highlight) {
  group.replaceChildren();
  const marks = [];
  strips.forEach((strip, row) => {
    const y = ep02BpeStrip.top + row * ep02BpeStrip.step;
    let x = ep02BpeStrip.x;
    const lefts = [];
    const widths = strip.symbols.map((s) => Math.max(ep02BpeStrip.size * 1.2, s.length * ep02BpeStrip.size * 0.62 + ep02BpeStrip.size * 0.9));
    strip.symbols.forEach((symbol, i) => {
      lefts.push(x);
      scenePill(ctx, group, symbol, x + widths[i] / 2, y, { size: ep02BpeStrip.size });
      x += widths[i] + 4;
    });
    sceneText(ctx, group, `× ${strip.count}`, 560, y + 8, { cls: "ep02-small" });
    if (!highlight) return;
    for (let i = 0; i + 1 < strip.symbols.length; i += 1) {
      if (strip.symbols[i] === highlight[0] && strip.symbols[i + 1] === highlight[1]) {
        marks.push(ctx.el("rect", {
          class: "ep02-bpe-mark", x: lefts[i] - 5, y: y - 22, width: lefts[i + 1] + widths[i + 1] - lefts[i] + 10, height: 44, rx: 22,
        }, group));
      }
    }
  });
  return marks;
}

/**
 * The centre of vocabulary cell n.
 *
 * @param {number} n The cell's index.
 * @returns {{x: number, y: number}} Its centre.
 */
export function ep02BpeVocabSpot(n) {
  return {
    x: ep02BpeVocab.x + (n % ep02BpeVocab.perRow) * ep02BpeVocab.colW + ep02BpeVocab.colW / 2,
    y: ep02BpeVocab.top + Math.floor(n / ep02BpeVocab.perRow) * ep02BpeVocab.rowH,
  };
}

/**
 * Add one token to the vocabulary grid.
 *
 * @returns {Element} Its pill.
 */
export function ep02BpeAddVocab(ctx, group, token, n, isNew) {
  const spot = ep02BpeVocabSpot(n);
  return scenePill(ctx, group, token, spot.x, spot.y, { size: ep02BpeVocab.size, tone: isNew ? "blade" : "prompt" });
}

/**
 * Write the spotlight: "_ + t → _t" and "24 times".
 *
 * @returns {void}
 */
export function ep02BpeSpotlight(ctx, group, pair, count) {
  group.replaceChildren();
  sceneText(ctx, group, `${pair[0]} + ${pair[1]} → ${pair[0]}${pair[1]}`, 800, 110, { cls: "ep02-spot", tone: "blade" });
  sceneText(ctx, group, `${count} times`, 1520, 110, { cls: "ep02-label", anchor: "end" });
}
