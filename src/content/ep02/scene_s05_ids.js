/**
 * scene_s05_ids.js — ep02-s5 "Token IDs": each token's row number in the
 * vocabulary is its ID; the learner drags the prompt's words onto their IDs;
 * IDs are only labels.
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { ep02F, ep02Tiny } from "./ep02_draw.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";

const ep02s5Ids = ep02F.tokens.ids;
const ep02s5Words = ep02Tiny.prompt.split(" ");
const ep02s5State = { ask: null, result: null, sum: null };
const ep02s5Slot = { x: 95, y: 145, w: 270, h: 66, gap: 12, rowGap: 22, perRow: 5 };

/**
 * The drag interaction: the prompt's words onto the vocabulary's ID slots.
 *
 * @returns {Object} The interaction.
 */
function ep02s5Interaction() {
  const items = ep02s5Words.map((word, i) => ({ id: `w${i}`, label: word, x: 360 + i * 220, y: 420, width: 120, height: 56 }));
  const targets = ep02Tiny.vocab.map((word) => {
    const n = ep02s5Ids[word];
    return {
      id: String(n), label: `${n}  ${word}`, colour: "var(--colour-teal)",
      x: ep02s5Slot.x + (n % ep02s5Slot.perRow) * (ep02s5Slot.w + ep02s5Slot.gap),
      y: ep02s5Slot.y + Math.floor(n / ep02s5Slot.perRow) * (ep02s5Slot.h + ep02s5Slot.rowGap),
      width: ep02s5Slot.w, height: ep02s5Slot.h,
    };
  });
  const pairs = Object.fromEntries(ep02s5Words.map((word, i) => [`w${i}`, String(ep02s5Ids[word])]));
  return { type: "drag", multi: true, items, targets, pairs, answer: pairs, hintFor: () => "Look the word up in the row of IDs above." };
}

/**
 * Title row, an empty space for the drag, hidden results.
 *
 * @returns {void}
 */
function ep02s5Setup(ctx) {
  stageAmbient(ctx, { seed: 25 });
  sceneText(ctx, ctx.root, "Tiny's vocabulary: each token's ID is its place in the list", 90, 120, { cls: "ep02-label" });
  ep02s5State.ask = ctx.el("g");
  ep02s5State.result = ctx.el("g", { opacity: 0 });
  sceneText(ctx, ep02s5State.result, ep02F.tokens.prompt_ids.join("   "), 800, 560, { cls: "ep02-big", anchor: "middle" });
  ep02s5State.sum = ctx.el("g", { opacity: 0 });
  const [cat, dog] = [ep02s5Ids.cat, ep02s5Ids.dog];
  const total = cat + dog;
  const word = ep02Tiny.vocab[total];
  sceneText(ctx, ep02s5State.sum, `cat + dog → ${cat} + ${dog} = ${total} → ${word}  ✗`, 800, 650, { cls: "ep02-spot", anchor: "middle", tone: "wrong" });
}

/** ep02-s5. */
export const ep02Scene5 = {
  id: "ep02-s5",
  title: "Token IDs",
  kind: "film",
  setup: ep02s5Setup,
  beats: [
    {
      caption: "Each token gets a number, its token ID: its place in the vocabulary. Give each word of the prompt its ID.",
      run: async (ctx) => {
        ep02s5State.ask.replaceChildren();
        await ctx.ask({ ...ep02s5Interaction(), root: ep02s5State.ask });
      },
    },
    {
      caption: `The prompt is now ${ep02F.tokens.prompt_ids.join(", ")}. But these numbers are only labels: cat plus dog does not make ${ep02Tiny.vocab[ep02s5Ids.cat + ep02s5Ids.dog]}.`,
      more: `A token ID is just a position in the vocabulary list, like a seat number. The: ${ep02s5Ids.the}, cat: ${ep02s5Ids.cat}, dog: ${ep02s5Ids.dog}.

Seat numbers carry no meaning. Cat is ${ep02s5Ids.cat} and dog is ${ep02s5Ids.dog}, and ${ep02s5Ids.cat} + ${ep02s5Ids.dog} = ${ep02s5Ids.cat + ep02s5Ids.dog}, which happens to be ${ep02Tiny.vocab[ep02s5Ids.cat + ep02s5Ids.dog]}. That is nonsense: the order of the list was arbitrary.

So the model cannot do useful arithmetic on IDs. It needs numbers that actually describe each word. That is the next step.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep02s5State.result, 700);
        await ctx.wait(600);
        await sceneFadeIn(ctx, ep02s5State.sum, 700);
      },
    },
  ],
};
