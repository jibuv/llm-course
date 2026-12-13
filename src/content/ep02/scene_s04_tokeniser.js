/**
 * scene_s04_tokeniser.js — ep02-s4 "What a tokeniser does to text": spaces
 * belong to tokens, words split and share pieces; real vocabulary sizes; Tiny
 * keeps whole words.
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formatThousands } from "../../domain/format.js";
import { ep02F, ep02Tiny } from "./ep02_draw.js";
import { scenePill, sceneText, sceneFadeIn, sceneWord } from "../shared/scene_draw.js";

const ep02s4State = { prompt: null, ghosts: null, scale: null, tiny: null };
const ep02s4Range = ep02F.tokens.vocab_range;

/**
 * A row of pills centred on x = 800.
 *
 * @returns {Element[]} The pills.
 */
function ep02s4Row(ctx, parent, texts, y, size, tone) {
  const widths = texts.map((t) => Math.max(size * 1.2, t.length * size * 0.62 + size * 0.9));
  let x = 800 - (widths.reduce((s, w) => s + w, 0) + 14 * (texts.length - 1)) / 2;
  return texts.map((text, i) => {
    const pill = scenePill(ctx, parent, text, x + widths[i] / 2, y, { size, tone: typeof tone === "function" ? tone(text) : tone });
    x += widths[i] + 14;
    return pill;
  });
}

/**
 * The prompt's seven tokens; hidden ghosts, scale and Tiny's row.
 *
 * @returns {void}
 */
function ep02s4Setup(ctx) {
  stageAmbient(ctx, { seed: 24 });
  ep02s4State.prompt = ctx.el("g");
  ep02s4Row(ctx, ep02s4State.prompt, ep02F.bpe.prompt_tokens, 200, 38, (t) => (t === "at" ? "blade" : "prompt"));
  ep02s4State.ghosts = ctx.el("g", { opacity: 0 });
  ep02s4Row(ctx, ep02s4State.ghosts, ["_c", "at", "  ", "_m", "at", "  ", "_s", "at"], 340, 32,
    (t) => (t === "at" ? "blade" : "prompt")).forEach((pill, i) => { if (i % 3 === 2) pill.remove(); });
  ep02s4State.scale = ctx.el("g", { opacity: 0 });
  const rows = [["Tiny's tokeniser", ep02F.bpe.vocab_size], ["a small real one", ep02s4Range[0]], ["a large real one", ep02s4Range[1]]];
  rows.forEach(([label, size], i) => {
    const y = 440 + i * 70;
    sceneText(ctx, ep02s4State.scale, label, 360, y + 9, { cls: "ep02-label", anchor: "end" });
    ctx.el("rect", { x: 390, y: y - 18, width: Math.max(4, (size / ep02s4Range[1]) * 900), height: 36, rx: 8, class: "ep02-scale-bar" }, ep02s4State.scale);
    sceneText(ctx, ep02s4State.scale, formatThousands(size), 400 + Math.max(4, (size / ep02s4Range[1]) * 900) + 10, y + 9, { cls: "ep02-label" });
  });
  sceneText(ctx, ep02s4State.scale, `Illustration, as of ${ep02F.tokens.as_of}`, 1520, 650, { cls: "ep02-small", anchor: "end" });
  ep02s4State.tiny = ctx.el("g", { opacity: 0 });
  sceneText(ctx, ep02s4State.tiny, "Tiny's vocabulary", 800, 360, { cls: "ep02-label", anchor: "middle" });
  ep02s4Row(ctx, ep02s4State.tiny, ep02Tiny.vocab, 430, 30, "prompt");
}

/**
 * Beat 1: the shared "at" glows; cat, mat and sat appear cut the same way.
 *
 * @returns {Promise<void>}
 */
async function ep02s4Shared(ctx) {
  await sceneFadeIn(ctx, ep02s4State.ghosts, 800);
  const ats = [...ep02s4State.prompt.children, ...ep02s4State.ghosts.children]
    .filter((pill) => pill.textContent === "at");
  await Promise.all(ats.map((pill) => ctx.animate(pill, [{ opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }, { opacity: 0.3 }, { opacity: 1 }],
    { duration: 1600 })));
}

/**
 * Beat 3: everything else fades; Tiny's ten whole-word tokens appear.
 *
 * @returns {Promise<void>}
 */
async function ep02s4Tiny(ctx) {
  await Promise.all([ep02s4State.ghosts, ep02s4State.scale].map((g) =>
    ctx.animate(g, [{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: "forwards" })));
  ep02s4State.scale.remove();
  ep02s4State.ghosts.remove();
  await sceneFadeIn(ctx, ep02s4State.tiny, 900);
}

/** ep02-s4. */
export const ep02Scene4 = {
  id: "ep02-s4",
  title: "What a tokeniser does to text",
  kind: "film",
  setup: ep02s4Setup,
  beats: [
    {
      caption: "The space belongs to the token: _the is not the. And sat is two tokens; its at is the same token as in cat and mat.",
      run: ep02s4Shared,
    },
    {
      caption: `Real tokenisers learn far more merges: ${formatThousands(ep02s4Range[0])} to ${formatThousands(ep02s4Range[1])} tokens. In English, a token is about ${ep02F.tokens.chars_per_token} characters.`,
      more: `Real tokenisers are trained on enormous amounts of text and keep merging until the vocabulary has ${formatThousands(ep02s4Range[0])} to ${formatThousands(ep02s4Range[1])} tokens.

A useful rule of thumb: in English, one token is about ${ep02F.tokens.chars_per_token} characters, a little less than an average English word.

This matters later, because models measure everything in tokens: how much text they can take in at once, how fast they write, and what an online model charges.`,
      run: (ctx) => sceneFadeIn(ctx, ep02s4State.scale, 900),
    },
    {
      caption: `A bigger vocabulary means fewer tokens per text but a bigger table to learn. Tiny keeps it simple: its ${sceneWord(ep02Tiny.vocab.length)} tokens are whole words.`,
      run: ep02s4Tiny,
    },
  ],
};
