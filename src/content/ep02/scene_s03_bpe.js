/**
 * scene_s03_bpe.js — ep02-s3 "Byte-pair encoding": letters first; count the
 * pairs; merge the most frequent; the learner predicts the fourth merge; the
 * rest play out and the prompt is cut into its tokens.
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { bpeStrips, bpePairCounts, bpeMerge } from "../../domain/bpe.js";
import { ep02F, ep02Tiny } from "./ep02_draw.js";
import { scenePill, sceneText, sceneWord } from "../shared/scene_draw.js";
import { ep02BpeDrawStrips, ep02BpeAddVocab, ep02BpeSpotlight } from "./ep02_bpe_draw.js";

const ep02s3Merges = ep02F.bpe.merges;
const ep02s3State = { strips: [], stripGroup: null, vocab: null, vocabCount: 0, counter: null, spot: null, ask: null, prompt: null };

/**
 * Pair counts before merge number `index` (0-based).
 *
 * @param {number} index How many merges have been made.
 * @returns {Map<string, number>} Pair counts.
 */
function ep02s3CountsBefore(index) {
  let strips = bpeStrips(ep02Tiny.corpus);
  for (let i = 0; i < index; i += 1) strips = bpeMerge(strips, ep02s3Merges[i].pair);
  return bpePairCounts(strips);
}

/**
 * Strips and vocabulary as they stand after `done` merges; empty spotlight.
 *
 * @param {Object} ctx The scene context.
 * @param {number} done Merges already made (0 for the film, 3 for the decision).
 * @returns {void}
 */
function ep02s3SetupAfter(ctx, done) {
  stageAmbient(ctx, { seed: 23 });
  ep02s3State.strips = bpeStrips(ep02Tiny.corpus);
  for (let i = 0; i < done; i += 1) ep02s3State.strips = bpeMerge(ep02s3State.strips, ep02s3Merges[i].pair);
  ep02s3State.stripGroup = ctx.el("g");
  ep02BpeDrawStrips(ctx, ep02s3State.stripGroup, ep02s3State.strips, null);
  sceneText(ctx, ctx.root, "vocabulary", 800, 160, { cls: "ep02-label" });
  ep02s3State.counter = sceneText(ctx, ctx.root, "", 1520, 160, { cls: "ep02-label", anchor: "end" });
  ep02s3State.vocab = ctx.el("g");
  ep02s3State.vocabCount = 0;
  if (done) {
    for (const letter of ep02F.bpe.letters) ep02BpeAddVocab(ctx, ep02s3State.vocab, letter, ep02s3State.vocabCount++, false);
    for (let i = 0; i < done; i += 1) ep02BpeAddVocab(ctx, ep02s3State.vocab, ep02s3Merges[i].new, ep02s3State.vocabCount++, true);
    ep02s3State.counter.textContent = String(ep02s3State.vocabCount);
  }
  ep02s3State.spot = ctx.el("g");
  ep02s3State.ask = ctx.el("g");
  ep02s3State.prompt = ctx.el("g");
}

/**
 * Put a token in the vocabulary and update the count.
 *
 * @returns {Promise<void>}
 */
async function ep02s3Grow(ctx, token, isNew, ms) {
  const pill = ep02BpeAddVocab(ctx, ep02s3State.vocab, token, ep02s3State.vocabCount, isNew);
  ep02s3State.vocabCount += 1;
  ep02s3State.counter.textContent = String(ep02s3State.vocabCount);
  await ctx.animate(pill, [{ opacity: 0 }, { opacity: 1 }], { duration: ms });
}

/**
 * Merge number `index`: outline the pair, name it, join it everywhere, add the token.
 *
 * @returns {Promise<void>}
 */
async function ep02s3Merge(ctx, index, fast) {
  const step = ep02s3Merges[index];
  const marks = ep02BpeDrawStrips(ctx, ep02s3State.stripGroup, ep02s3State.strips, step.pair);
  ep02BpeSpotlight(ctx, ep02s3State.spot, step.pair, step.count);
  await Promise.all(marks.map((mark) => ctx.animate(mark, [{ opacity: 0 }, { opacity: 1 }, { opacity: 0.4 }, { opacity: 1 }],
    { duration: fast ? 400 : 1100 })));
  ep02s3State.strips = bpeMerge(ep02s3State.strips, step.pair);
  ep02BpeDrawStrips(ctx, ep02s3State.stripGroup, ep02s3State.strips, null);
  await ep02s3Grow(ctx, step.new, true, fast ? 150 : 400);
}

/**
 * The decision: which pair merges next? Wrong answers get their count as a hint.
 *
 * @returns {Promise<void>}
 */
async function ep02s3Decide(ctx) {
  const counts = ep02s3CountsBefore(3);
  const right = ep02s3Merges[3].pair;
  const options = [right, ["_", "."], ["_", "r"], ["_", "d"]];
  ep02s3State.spot.replaceChildren();
  ep02BpeDrawStrips(ctx, ep02s3State.stripGroup, ep02s3State.strips, null);
  const hints = {
    "_|.": "it appears only in _.", "_|r": "rug and ran together.", "_|d": "only in dog.",
  };
  for (;;) {
    ep02s3State.ask.replaceChildren();
    const chosen = await ctx.ask({
      type: "choice", root: ep02s3State.ask, prompt: "Which pair merges fourth?", answer: right.join("|"),
      options: options.map((pair, i) => ({
        id: pair.join("|"), label: `${pair[0]} + ${pair[1]}`,
        x: 820 + (i % 2) * 350, y: 400 + Math.floor(i / 2) * 120, width: 320, height: 90,
      })),
    });
    if (chosen === right.join("|")) break;
    ctx.hint(`${chosen.replace("|", " + ")}: ${counts.get(chosen)} times, ${hints[chosen]} Count again.`, 4000);
    await ctx.wait(4000);
  }
  ep02s3State.ask.replaceChildren();
  await ep02s3Merge(ctx, 3, false);
}

/**
 * The remaining merges in a flurry, then the prompt cut into its tokens.
 *
 * @returns {Promise<void>}
 */
async function ep02s3Finish(ctx) {
  for (let i = 4; i < ep02s3Merges.length; i += 1) await ep02s3Merge(ctx, i, true);
  ep02s3State.spot.replaceChildren();
  const tokens = ep02F.bpe.prompt_tokens;
  sceneText(ctx, ep02s3State.prompt, "the prompt", 800, 560, { cls: "ep02-label" });
  let x = 800;
  for (const token of tokens) {
    const w = Math.max(26, token.length * 26 * 0.62 + 24);
    const pill = scenePill(ctx, ep02s3State.prompt, token, x + w / 2, 620, { size: 26 });
    x += w + 10;
    await ctx.animate(pill, [{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
  }
}

/** ep02-s3: the first three merges. */
export const ep02Scene3 = {
  id: "ep02-s3",
  title: "Byte-pair encoding",
  kind: "film",
  setup: (ctx) => ep02s3SetupAfter(ctx, 0),
  beats: [
    {
      caption: `Byte-pair encoding starts from letters. The vocabulary is just the ${ep02F.bpe.letters.length} symbols in the text.`,
      run: async (ctx) => {
        for (const letter of ep02F.bpe.letters) await ep02s3Grow(ctx, letter, false, 120);
      },
    },
    {
      caption: "Count every pair of neighbours. The most frequent pair becomes a new token, everywhere at once.",
      more: `Byte-pair encoding, or BPE, builds the token list from data.

The little line _ marks a space: "_t" means a t at the start of a word. In Tiny's sentences, the pair _ followed by t appears ${ep02s3Merges[0].count} times, more than any other pair, so it is merged first into one new token, "${ep02s3Merges[0].new}".

Then the counting starts again with the new token included. Each merge adds exactly one token to the vocabulary. Frequent words quickly become single tokens; rare words stay as several pieces.`,
      run: (ctx) => ep02s3Merge(ctx, 0, false),
    },
    {
      caption: "Repeat. Two more merges and the word _the is a single token.",
      run: async (ctx) => {
        await ep02s3Merge(ctx, 1, false);
        await ep02s3Merge(ctx, 2, false);
      },
    },
  ],
};

/** ep02-d1: predict the fourth merge, then the rest play out. */
export const ep02Decision1 = {
  id: "ep02-d1",
  title: "Which pair next?",
  kind: "decision",
  setup: (ctx) => ep02s3SetupAfter(ctx, 3),
  beats: [
    { caption: "Which pair merges fourth? Count it on the strips.", run: ep02s3Decide },
    {
      caption: `After ${ep02s3Merges.length} merges the vocabulary has ${ep02F.bpe.vocab_size} tokens, and the prompt is ${sceneWord(ep02F.bpe.prompt_tokens.length)} of them.`,
      more: `The vocabulary started with the ${ep02F.bpe.letters.length} letters and symbols found in the text. Each merge adds one token, so after ${ep02s3Merges.length} merges it has ${ep02F.bpe.letters.length} + ${ep02s3Merges.length} = ${ep02F.bpe.vocab_size} tokens.

With those tokens, the prompt is cut into: ${ep02F.bpe.prompt_tokens.join(" | ")}. Words that are common in the sentences, like "the" and "cat", became whole tokens. "sat" and "on" are still in pieces, because the merges stopped before reaching them.

A real tokeniser does exactly this, but keeps merging until it has tens of thousands of tokens.`,
      run: ep02s3Finish,
    },
  ],
};
