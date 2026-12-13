/**
 * scene_s05_s06.js — ep01-s5 "Longer context, sharper guess" (one word of
 * context against two; the number of contexts explodes) and ep01-s6 "The
 * zero problem" (unseen sequences get zero; Tiny never does, and is not a table).
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formatThousands } from "../../domain/format.js";
import { sceneText, sceneFadeIn, sceneProbBars, scenePct, sceneWord } from "../shared/scene_draw.js";
import { ep01F, ep01Tiny, ep01Typical } from "./ep01_world.js";

const ep01s5One = ep01F.ngrams["2:the"];
const ep01s5Two = ep01F.ngrams["3:on the"];
const ep01s5V = ep01Tiny.vocab.length;
const ep01s5RealV = ep01Typical.typical_table[0];
const ep01s5State = { one: null, two: null, table: null, zero: null };

/**
 * Rows from a count table, most frequent first.
 *
 * @returns {{label: string, p: number}[]} Rows.
 */
function ep01Rows(table, tone) {
  return Object.keys(table.counts).map((w) => ({ label: w, p: table.probs[w], tone }));
}

/**
 * Two bar charts and a hidden table of context counts.
 *
 * @returns {void}
 */
function ep01s5Setup(ctx) {
  stageAmbient(ctx, { seed: 107 });
  sceneText(ctx, ctx.root, "after \"the\"", 200, 120, { cls: "scene-label", tone: "sky" });
  sceneText(ctx, ctx.root, "after \"on the\"", 900, 120, { cls: "scene-label", tone: "sky" });
  ep01s5State.one = sceneProbBars(ctx, ctx.root, ep01Rows(ep01s5One, "sky"), { x: 290, y: 180, width: 360, step: 58 });
  ep01s5State.two = sceneProbBars(ctx, ctx.root, ep01Rows(ep01s5Two, "sun"), { x: 990, y: 180, width: 360, step: 58 });
  ep01s5State.table = ctx.el("g", { opacity: 0 });
  [1, 2, 3].forEach((n, i) => {
    sceneText(ctx, ep01s5State.table, `${sceneWord(n)}-word contexts: ${formatThousands(ep01s5V ** n)}`, 200, 470 + i * 46, { cls: "scene-label" });
  });
  sceneText(ctx, ep01s5State.table, `with ${formatThousands(ep01s5RealV)} tokens, two-word contexts:`, 900, 470, { cls: "scene-label" });
  sceneText(ctx, ep01s5State.table, formatThousands(ep01s5RealV ** 2), 900, 540, { cls: "scene-big", size: 56, tone: "rose" });
  ep01s5State.zero = sceneText(ctx, ctx.root, "almost every count: 0", 900, 610, { cls: "scene-label", tone: "wrong" });
  ep01s5State.zero.setAttribute("opacity", "0");
}

/** ep01-s5. */
export const ep01Scene5 = {
  id: "ep01-s5",
  title: "Longer context, sharper guess",
  kind: "film",
  setup: ep01s5Setup,
  beats: [
    {
      caption: `With one word before it, the counts spread over ${sceneWord(Object.keys(ep01s5One.counts).length)} words. With two words before it, they narrow to ${sceneWord(Object.keys(ep01s5Two.counts).length)}.`,
      run: async (ctx) => {
        await ep01s5State.one.grow(900);
        await ep01s5State.two.grow(900);
      },
    },
    {
      caption: `But every extra word multiplies the contexts to count. With Tiny's ${sceneWord(ep01s5V)} tokens: ${ep01s5V}, ${ep01s5V ** 2}, ${formatThousands(ep01s5V ** 3)}. With a real vocabulary, billions.`,
      more: `Why does it multiply? With ${ep01s5V} possible words, one word of context can be any of ${ep01s5V} words. Two words of context: each of the ${ep01s5V} first words can be followed by any of ${ep01s5V} second words, so ${ep01s5V} × ${ep01s5V} = ${ep01s5V ** 2} pairs. Three words: ${ep01s5V} × ${ep01s5V} × ${ep01s5V} = ${formatThousands(ep01s5V ** 3)}.

A real model has about ${formatThousands(ep01s5RealV)} tokens. Two words of context already give ${formatThousands(ep01s5RealV)} × ${formatThousands(ep01s5RealV)} = ${formatThousands(ep01s5RealV ** 2)} possible pairs, and every extra word multiplies again.

No collection of text is big enough to see more than a tiny fraction of them, so a counting table runs out of data almost at once.`,
      run: (ctx) => sceneFadeIn(ctx, ep01s5State.table, 1000),
    },
    { caption: "Almost all of those sequences never appear in any text, so almost every count is zero.", run: (ctx) => sceneFadeIn(ctx, ep01s5State.zero, 700) },
  ],
};

const ep01s6Second = ep01F.second;
const ep01s6To = ep01F.ngrams["3:to the"];
const ep01s6State = { zero: null, tiny: null, counts: null, model: null };

/**
 * Hidden: the zero line, Tiny's tiny probability, and two charts for "to the".
 *
 * @returns {void}
 */
function ep01s6Setup(ctx) {
  stageAmbient(ctx, { seed: 108 });
  ep01s6State.zero = ctx.el("g", { opacity: 0 });
  sceneText(ctx, ep01s6State.zero, `count("on the ${ep01F.unseen.word}") = ${ep01F.ngrams.unseen.count}   →   P = 0`, 200, 150, { cls: "scene-token", size: 34, tone: "wrong" });
  ep01s6State.tiny = ctx.el("g", { opacity: 0 });
  sceneText(ctx, ep01s6State.tiny, `Tiny: P(${ep01F.unseen.word}) ≈ ${ep01F.unseen.prob_text}   (about 1 in ${formatThousands(ep01F.unseen.one_in)})`, 200, 230, { cls: "scene-token", size: 30, tone: "rose" });
  sceneText(ctx, ctx.root, "after \"to the\": counts", 200, 340, { cls: "scene-label", tone: "sky" });
  sceneText(ctx, ctx.root, "after \"to the\": Tiny", 900, 340, { cls: "scene-label", tone: "rose" });
  ep01s6State.counts = sceneProbBars(ctx, ctx.root, ep01s6Second.map((r) => ({ label: r.token, p: ep01s6To.probs[r.token] || 0, tone: "sky" })),
    { x: 290, y: 400, width: 360, step: 58 });
  ep01s6State.model = sceneProbBars(ctx, ctx.root, ep01s6Second.map((r) => ({ label: r.token, p: r.prob, tone: "rose" })),
    { x: 990, y: 400, width: 360, step: 58 });
}

/** ep01-s6. */
export const ep01Scene6 = {
  id: "ep01-s6",
  title: "The zero problem",
  kind: "film",
  setup: ep01s6Setup,
  beats: [
    {
      caption: `"On the ${ep01F.unseen.word}" never appears in the ten sentences, so a count table gives it probability zero, though "the cat sat on the ${ep01F.unseen.word}" is a fine sentence.`,
      run: (ctx) => sceneFadeIn(ctx, ep01s6State.zero, 800),
    },
    { more: `A counting table can only report what it has seen. "On the ${ep01F.unseen.word}" was never seen, so its count is 0 and its probability is 0 ÷ ${ep01s5Two.total} = 0. The table would call the sentence impossible.

Tiny works differently: it computes a score for every word in its vocabulary and turns the scores into probabilities in a way that is never exactly zero (episode 3 shows how). ${ep01F.unseen.word[0].toUpperCase()}${ep01F.unseen.word.slice(1)} gets ${ep01F.unseen.prob_text}, about 1 in ${formatThousands(ep01F.unseen.one_in)}.

Unlikely but possible is the honest answer for a sentence that makes sense but never appeared in the training text.`, caption: `Tiny never gives exactly zero. ${ep01F.unseen.word[0].toUpperCase()}${ep01F.unseen.word.slice(1)} gets about ${ep01F.unseen.prob_text}: very unlikely, but possible.`, run: (ctx) => sceneFadeIn(ctx, ep01s6State.tiny, 800) },
    {
      caption: `And Tiny is not a table. After "to the" the counts give each word ${scenePct(ep01s6To.probs.cat)}; Tiny gives rug ${scenePct(ep01s6Second[0].prob)}. What it learned elsewhere leaks in, for better and worse.`,
      more: `The counts after "to the" are even: each of four words appeared once, ${scenePct(ep01s6To.probs.cat)} each. Tiny instead gives rug ${scenePct(ep01s6Second[0].prob)}.

Why? Tiny does not keep a separate table for every context. It learns general patterns that it shares across sentences, and in this case its patterns favour rug here. Sharing patterns is what lets it handle text it has never seen, like "on the ${ep01F.unseen.word}".

The price is that patterns learned in one place can blur answers in another. That trade-off, generalising versus copying exactly, runs through the whole course.`,
      run: async (ctx) => {
        await ep01s6State.counts.grow(800);
        await ep01s6State.model.grow(800);
      },
    },
  ],
};
