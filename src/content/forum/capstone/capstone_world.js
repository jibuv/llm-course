/**
 * capstone_world.js — the capstone's arithmetic and shared pictures: the
 * command line as a row of pills, and a decision that hints until it is right.
 * Every figure is computed from the dated card data and the bible.
 */

import { bibleFigures } from "../../bible/figures.js";
import { sceneText, scenePillWidth } from "../../shared/scene_draw.js";
import { capstoneData } from "./capstone_data.js";

/** The learner's machine: the bible's gaming card. */
export const capstoneMachine = Object.freeze({
  vramGb: bibleFigures.ep09.big.gaming_vram_gb,
  gbPerS: bibleFigures.ep09.big.gaming_gb_per_s,
  bufferGb: Math.max(...bibleFigures.ep09.fit.buffer_gb),
  asOf: bibleFigures.ep09.big.as_of,
});

/** Bits per weight, from episode 8. */
export const capstoneBpw = bibleFigures.ep08.bits_per_weight;

/** Round to 2 decimals, so sums add up on screen. @param {number} v @returns {number} */
export function capstoneRound(v) {
  return Math.round(v * 100) / 100;
}

/** GB of weights at a quant. @param {string} quant @returns {number} */
export function capstoneWeightsGb(quant) {
  return capstoneRound((capstoneData.model.totalB * capstoneBpw[quant]) / 8);
}

/** KV cache bytes per token: 2 (K and V) × layers × KV heads × head size × 2 bytes. */
export const capstoneKvBytes = 2 * capstoneData.model.layers * capstoneData.model.kvHeads * capstoneData.model.headDim * 2;

/** GB of KV cache for a window. @param {number} tokens @returns {number} */
export function capstoneKvGb(tokens) {
  return capstoneRound((capstoneKvBytes * tokens) / 1e9);
}

/** Weights + KV + buffer, from the rounded parts. @returns {number} */
export function capstoneTotalGb(quant, tokens) {
  return capstoneRound(capstoneWeightsGb(quant) + capstoneKvGb(tokens) + capstoneMachine.bufferGb);
}

/** GB read for each token: the active parameters only. */
export const capstoneActiveGb = capstoneRound((capstoneData.model.activeB * capstoneBpw.Q4_K_M) / 8);

/** A number with thousands commas. @param {number} n @returns {string} */
export function capstoneThousands(n) {
  return n.toLocaleString("en-GB");
}

/**
 * The command line as pills, wrapped into rows across the stage.
 *
 * @returns {{group: Element, pills: Element[]}} The pills, one per piece.
 */
export function capstoneCommandDraw(ctx, parent, pieces, top) {
  const group = ctx.el("g", { class: "forum-command" }, parent);
  const size = 22;
  let x = 100;
  let y = top;
  const pills = pieces.map((piece) => {
    const width = scenePillWidth(piece, size);
    if (x + width > 1500) {
      x = 100;
      y += 50;
    }
    const pill = ctx.el("g", { class: "forum-pill", transform: `translate(${x + width / 2} ${y})` }, group);
    ctx.el("rect", { class: "forum-pill-plate", x: -width / 2, y: -18, width, height: 36, rx: 18 }, pill);
    sceneText(ctx, pill, piece, 0, 8, { cls: "forum-pill-text", anchor: "middle", size });
    x += width + 10;
    return pill;
  });
  return { group, pills };
}

/** Light some pills and dim the rest. @param {Element[]} pills @param {number[]} lit @returns {void} */
export function capstoneLight(pills, lit) {
  pills.forEach((pill, i) => pill.classList.toggle("forum-pill-lit", lit.includes(i)));
  pills.forEach((pill, i) => pill.classList.toggle("forum-pill-dim", lit.length > 0 && !lit.includes(i)));
}

/**
 * Ask a choice in a 2 × 2 grid until the right one is picked, hinting each wrong one.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} root Where the options go.
 * @param {{id: string, label: string, hint: string}[]} options Four options; labels ≤ 36 characters.
 * @param {string} answer The right id.
 * @returns {Promise<void>}
 */
export async function capstoneDecide(ctx, root, options, answer) {
  for (;;) {
    root.replaceChildren();
    const chosen = await ctx.ask({
      type: "choice", root, prompt: "Choose one", answer,
      options: options.map((o, i) => ({ id: o.id, label: o.label, x: 100 + (i % 2) * 720, y: 420 + Math.floor(i / 2) * 125, width: 680, height: 100 })),
    });
    if (chosen === answer) return;
    ctx.hint(options.find((o) => o.id === chosen).hint, 5000);
    await ctx.wait(5000);
  }
}

/** The dated line under a picture. @returns {Element} */
export function capstoneAsOf(ctx, parent, text, y = 660) {
  return sceneText(ctx, parent, text, 100, y, { cls: "scene-small", tone: "muted" });
}
