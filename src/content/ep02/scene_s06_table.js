/**
 * scene_s06_table.js — ep02-s6 "The embedding table": an ID points to a row
 * of numbers; Tiny's rows are readable; a real table is enormous.
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formatThousands } from "../../domain/format.js";
import { ep02F, ep02Tiny, ep02Tones, ep02Bars } from "./ep02_draw.js";
import { sceneN, sceneText, sceneFadeIn, sceneWord } from "../shared/scene_draw.js";

const ep02s6V = ep02F.embeddings.vectors;
const ep02s6Show = ["cat", "mat", "sat", "the"];
const ep02s6State = { rows: {}, bars: null, ghost: null };
const ep02s6Grid = { x: 110, y: 150, rowH: 46, colW: 104, wordW: 110 };

/**
 * The table: one row per token, one column per dimension.
 *
 * @returns {void}
 */
function ep02s6Setup(ctx) {
  stageAmbient(ctx, { seed: 26 });
  ep02s6State.ghost = ctx.el("g", { opacity: 0 });
  ctx.el("rect", { x: 60, y: 60, width: 1480, height: 620, rx: 24, class: "ep02-ghost" }, ep02s6State.ghost);
  const [V, D, N] = ep02F.tokens.typical_table;
  sceneText(ctx, ep02s6State.ghost, `a real model: ${formatThousands(V)} tokens × ${formatThousands(D)} numbers = ${formatThousands(N)}`,
    1510, 640, { cls: "ep02-label", anchor: "end" });
  // The label belongs to the real-model line only: Tiny's table beside it is exact.
  sceneText(ctx, ep02s6State.ghost, `real model: illustration, as of ${ep02F.tokens.as_of}`, 1510, 600, { cls: "ep02-small", anchor: "end" });
  ep02F.embeddings.dimensions.forEach((name, j) => {
    sceneText(ctx, ctx.root, name, ep02s6Grid.x + ep02s6Grid.wordW + j * ep02s6Grid.colW + ep02s6Grid.colW / 2, ep02s6Grid.y - 16,
      { cls: "ep02-small", anchor: "middle", tone: ep02Tones[j] });
  });
  ep02Tiny.vocab.forEach((word, i) => {
    const y = ep02s6Grid.y + i * ep02s6Grid.rowH;
    const row = ctx.el("g", { class: "ep02-table-row" });
    ctx.el("rect", { x: ep02s6Grid.x - 10, y, width: ep02s6Grid.wordW + 4 * ep02s6Grid.colW + 10, height: ep02s6Grid.rowH - 6, rx: 8, class: "ep02-row-plate" }, row);
    sceneText(ctx, row, `${i}  ${word}`, ep02s6Grid.x, y + 29, { cls: "ep02-label", tone: "prompt" });
    ep02s6V[word].forEach((value, j) => {
      sceneText(ctx, row, sceneN(value), ep02s6Grid.x + ep02s6Grid.wordW + j * ep02s6Grid.colW + ep02s6Grid.colW / 2, y + 29,
        { cls: "ep02-label", anchor: "middle" });
    });
    ep02s6State.rows[word] = row;
  });
  ep02s6State.bars = ctx.el("g", { opacity: 0 });
  ep02s6Show.forEach((word, k) => {
    const x = 760 + k * 190;
    ep02Bars(ctx, ep02s6State.bars, ep02s6V[word], x, 420, { scale: 190, bar: 30, gap: 8, values: false });
    sceneText(ctx, ep02s6State.bars, word, x + 68, 470, { cls: "ep02-label", anchor: "middle", tone: "prompt" });
  });
}

/**
 * Light one row of the table.
 *
 * @returns {Promise<void>}
 */
async function ep02s6Light(ctx, word) {
  const plate = ep02s6State.rows[word].firstChild;
  plate.classList.add("ep02-row-lit");
  await ctx.animate(plate, [{ opacity: 0.3 }, { opacity: 1 }], { duration: 500 });
}

const ep02s6Typical = ep02F.tokens.typical_table;

/** ep02-s6. */
export const ep02Scene6 = {
  id: "ep02-s6",
  title: "The embedding table",
  kind: "film",
  setup: ep02s6Setup,
  beats: [
    {
      caption: `So each ID points to a row of numbers: its embedding. Tiny's embeddings have ${sceneWord(ep02Tiny.d_model)} numbers each.`,
      more: `An embedding is a list of numbers that describes a token. The model keeps one row for every token in its vocabulary, all in one table, the embedding table.

Using it is a simple look-up: token ID ${ep02F.tokens.ids.cat} (cat) means "take row ${ep02F.tokens.ids.cat} of the table". No calculation is involved.

Tiny's rows have ${sceneWord(ep02Tiny.d_model)} numbers, which we will call animal, place, action and grammar. Cat's row is ${ep02s6V.cat.map((x) => sceneN(x)).join(", ")}: very animal, a little place, a little grammar.`,
      run: (ctx) => ep02s6Light(ctx, "cat"),
    },
    {
      caption: "Tiny's numbers were set by hand so you can read them: cat is mostly animal, mat mostly place, sat mostly action, the pure grammar.",
      run: async (ctx) => {
        for (const word of ep02s6Show.slice(1)) await ep02s6Light(ctx, word);
        await sceneFadeIn(ctx, ep02s6State.bars, 900);
      },
    },
    {
      caption: `A real model learns its embeddings, and its numbers cannot be read one by one. Its table holds ${formatThousands(ep02s6Typical[2])} numbers; Tiny's holds ${ep02F.tokens.tiny_table[2]}.`,
      more: `The table's size is (number of tokens) × (numbers per token).

Tiny: ${ep02F.tokens.tiny_table[0]} tokens × ${ep02F.tokens.tiny_table[1]} numbers = ${ep02F.tokens.tiny_table[2]} numbers.
A real model: ${formatThousands(ep02s6Typical[0])} × ${formatThousands(ep02s6Typical[1])} = ${formatThousands(ep02s6Typical[2])} numbers.

In a real model nobody chooses these numbers. They start random and are learned in training, so a single number has no simple name like "animal". Meaning is spread across all of them together. Tiny's were set by hand only so that you can read them.`,
      run: (ctx) => sceneFadeIn(ctx, ep02s6State.ghost, 1200),
    },
  ],
};
