/**
 * practice_kit.js — what every Lab exercise shares: a decision scene built
 * from a description (computed candidates, one hint per typical mistake), a
 * plain text table, and rounding that matches the figures shown on screen.
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { sceneText } from "../shared/scene_draw.js";

/** Round to a number of places, as the figures on screen are. @param {number} v @param {number} places @returns {number} */
export function practiceRound(v, places) {
  const f = 10 ** places;
  return Math.round(v * f) / f;
}

/**
 * Draw rows of text in columns.
 *
 * @param {Object} ctx The scene context.
 * @param {Element} parent Where to draw.
 * @param {string[][]} rows Cells, first row is the header.
 * @param {{x: number[], y: number, step?: number, tones?: string[]}} at Column x positions and first baseline.
 * @returns {Element[]} One group per row.
 */
export function practiceTable(ctx, parent, rows, at) {
  const step = at.step || 50;
  return rows.map((cells, r) => {
    const g = ctx.el("g", {}, parent);
    cells.forEach((cell, c) => {
      sceneText(ctx, g, cell, at.x[c], at.y + r * step, {
        cls: r === 0 ? "scene-small" : "scene-label",
        tone: r === 0 ? "muted" : (at.tones && at.tones[c]) || undefined,
      });
    });
    return g;
  });
}

/**
 * Put the right option in a place that depends on the seed, so it is not always first.
 *
 * @param {Object[]} options Right option first.
 * @param {number} seed Any whole number.
 * @returns {Object[]} The same options, rotated.
 */
export function practiceRotate(options, seed) {
  const k = seed % options.length;
  return [...options.slice(k), ...options.slice(0, k)];
}

/**
 * A decision scene: a picture, one question, computed candidates.
 *
 * @param {Object} spec
 * @param {string} spec.id e.g. `"lab1-d1"`.
 * @param {string} spec.title Scene title.
 * @param {number} spec.seed Ambient seed; also places the right option.
 * @param {(ctx: Object) => void} spec.draw Draws the givens.
 * @param {string} spec.caption The question's caption.
 * @param {string} spec.prompt Short accessible prompt.
 * @param {{id: string, label: string, hint?: string}[]} spec.options Right option first, with id "right".
 * @param {string} spec.after Caption once answered.
 * @param {(ctx: Object) => Promise<void>} [spec.reveal] Drawn after the right answer.
 * @param {"row"|"grid"} [spec.layout] Four across (short labels) or two by two (long labels).
 * @param {number} [spec.top] y of the first row of options.
 * @param {*} [spec.more] "More info" for the question page: how to work it out.
 * @param {*} [spec.moreAfter] "More info" for the answer page.
 * @returns {Object} The scene.
 */
export function practiceDecision(spec) {
  const state = { ask: null };
  const placed = practiceRotate(spec.options, spec.seed);
  const top = spec.top || 440;
  const box = (i) => (spec.layout === "grid"
    ? { x: 120 + (i % 2) * 700, y: top + Math.floor(i / 2) * 120, width: 660, height: 100 }
    : { x: 120 + i * 345, y: top, width: 315, height: 100 });
  return {
    id: spec.id,
    title: spec.title,
    kind: "decision",
    setup: (ctx) => {
      stageAmbient(ctx, { seed: spec.seed });
      spec.draw(ctx);
      state.ask = ctx.el("g");
    },
    beats: [
      {
        caption: spec.caption,
        ...(spec.more ? { more: spec.more } : {}),
        run: async (ctx) => {
          for (;;) {
            state.ask.replaceChildren();
            const chosen = await ctx.ask({
              type: "choice", root: state.ask, prompt: spec.prompt, answer: "right",
              options: placed.map((o, i) => ({ id: o.id, label: o.label, ...box(i) })),
            });
            if (chosen === "right") return;
            const hint = (spec.options.find((o) => o.id === chosen) || {}).hint || "Not quite. Look at the givens again.";
            ctx.hint(hint, 4500);
            await ctx.wait(4500);
          }
        },
      },
      {
        caption: spec.after,
        ...(spec.moreAfter ? { more: spec.moreAfter } : {}),
        run: async (ctx) => {
          state.ask.replaceChildren();
          if (spec.reveal) await spec.reveal(ctx);
          await ctx.wait(600);
        },
      },
    ],
  };
}
