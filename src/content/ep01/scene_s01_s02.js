/**
 * scene_s01_s02.js — ep01-s1 "Five words" (the prompt is typed; the camera
 * pulls back to the journey's main line) and ep01-s2 "One job" (a language
 * model gives every token a probability; Tiny, the course's toy model, is met).
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { bibleFigures } from "../bible/figures.js";
import { sceneText, scenePill, scenePillWidth, sceneFadeIn, sceneProbBars, scenePct, sceneWord, sceneN } from "../shared/scene_draw.js";
import { ep01Tiny, ep01Typical } from "./ep01_world.js";
import { formatThousands } from "../../domain/format.js";

const ep01s1State = { typed: null, cursor: null, line: null };
const ep01s1Places = ["The Overlook", "The Splitter", "The Tower", "The Wheel", "The Scroll"];
const ep01Words = ep01Tiny.prompt.split(" ");

/**
 * An empty line where the prompt will be typed; the journey line hidden below.
 *
 * @returns {void}
 */
function ep01s1Setup(ctx) {
  stageAmbient(ctx, { seed: 101 });
  ep01s1State.typed = sceneText(ctx, ctx.root, "", 800, 330, { cls: "scene-token", anchor: "middle", size: 80 });
  ep01s1State.cursor = ctx.el("rect", { x: 1180, y: 268, width: 8, height: 76, style: "fill: var(--tone-prompt)" });
  ep01s1State.line = ctx.el("g", { opacity: 0 });
  ctx.el("line", { x1: 240, y1: 520, x2: 1360, y2: 520, class: "ep01-journey" }, ep01s1State.line);
  ep01s1Places.forEach((name, i) => {
    const x = 240 + i * 280;
    ctx.el("circle", { cx: x, cy: 520, r: 20, class: "ep01-stop" }, ep01s1State.line);
    sceneText(ctx, ep01s1State.line, name, x, 584, { cls: "scene-small", anchor: "middle" });
  });
}

/**
 * Type the prompt letter by letter; the cursor follows.
 *
 * @returns {Promise<void>}
 */
async function ep01s1Type(ctx) {
  const text = ep01Tiny.prompt;
  for (let i = 1; i <= text.length; i += 1) {
    ep01s1State.typed.textContent = text.slice(0, i);
    const width = ep01s1State.typed.getComputedTextLength ? ep01s1State.typed.getComputedTextLength() : i * 48;
    ep01s1State.cursor.setAttribute("x", String(800 + width / 2 + 8));
    await ctx.wait(90);
  }
}

/**
 * Pull back: the prompt rises and shrinks; the main line of the journey appears.
 *
 * @returns {Promise<void>}
 */
async function ep01s1Pull(ctx) {
  ep01s1State.cursor.remove();
  ep01s1State.typed.style.transformOrigin = "800px 330px";
  await ctx.animate(ep01s1State.typed, [{ transform: "translateY(0px) scale(1)" }, { transform: "translateY(-120px) scale(0.6)" }],
    { duration: 1200, easing: "ease-in-out", fill: "forwards" });
  ep01s1State.typed.style.transform = "translateY(-120px) scale(0.6)";
  await sceneFadeIn(ctx, ep01s1State.line, 900);
  const token = scenePill(ctx, ep01s1State.line, "the cat sat on the", 240, 450, { size: 22 });
  await ctx.animate(token, [{ opacity: 0 }, { opacity: 1 }], { duration: 400 });
}

/** ep01-s1. */
export const ep01Scene1 = {
  id: "ep01-s1",
  title: "Five words",
  kind: "film",
  setup: ep01s1Setup,
  beats: [
    { caption: `You type ${sceneWord(ep01Words.length)} words: ${ep01Tiny.prompt}. This course follows them all the way through a language model.`, run: ep01s1Type },
    { caption: "From the Overlook you can see the whole route. The words are cut up, weighed against each other, and a next word is chosen.", run: ep01s1Pull },
  ],
};

const ep01s2P = bibleFigures.ep04.forward.probs_last;
const ep01s2Rest = 1 - ep01s2P.mat - ep01s2P.rug;
const ep01s2State = { bars: null, total: null, card: null };
const ep01s2Facts = [
  "a toy language model, built for this course",
  `${ep01Tiny.vocab.length} words · ${ep01Tiny.corpus.length} training sentences · ${ep01Tiny.params.total} numbers`,
  "small enough to check every step by hand",
];

/**
 * The prompt with a question mark, and empty probability bars.
 *
 * @returns {void}
 */
function ep01s2Setup(ctx) {
  stageAmbient(ctx, { seed: 102 });
  let x = 300;
  for (const word of [...ep01Words, "?"]) {
    const w = scenePillWidth(word, 34);
    scenePill(ctx, ctx.root, word, x + w / 2, 140, { size: 34, tone: word === "?" ? "sun" : "prompt" });
    x += w + 18;
  }
  ep01s2State.bars = sceneProbBars(ctx, ctx.root, [
    { label: "mat", p: ep01s2P.mat }, { label: "rug", p: ep01s2P.rug },
    { label: `the other ${sceneWord(ep01Tiny.vocab.length - 2)}`, p: ep01s2Rest },
  ], { x: 520, y: 300, width: 720, step: 90 });
  ep01s2State.total = sceneText(ctx, ctx.root, "together: 100%", 520, 600, { cls: "scene-label", tone: "sun" });
  ep01s2State.total.setAttribute("opacity", "0");
  // Tiny's card: who is giving these probabilities.
  ep01s2State.card = ctx.el("g", { opacity: 0 });
  ctx.el("rect", { x: 860, y: 506, width: 640, height: 170, rx: 18, style: "fill: rgba(255, 143, 177, 0.12); stroke: var(--tone-rose); stroke-width: 3" }, ep01s2State.card);
  sceneText(ctx, ep01s2State.card, "Tiny", 890, 552, { cls: "scene-label", size: 34, tone: "rose" });
  ep01s2Facts.forEach((line, i) => sceneText(ctx, ep01s2State.card, line, 890, 596 + i * 34, { cls: "scene-small", size: 22 }));
}

/** ep01-s2. */
export const ep01Scene2 = {
  id: "ep01-s2",
  title: "One job",
  kind: "film",
  setup: ep01s2Setup,
  beats: [
    {
      caption: "A language model has one job. Given the text so far, it gives every token in its vocabulary a probability of coming next.",
      run: (ctx) => ep01s2State.bars.grow(1200),
      more: `A token is one piece of text the model works with. For now, think of a token as a word; episode 2 shows that real models often cut words into smaller pieces.

The vocabulary is the fixed list of every token the model knows. It can only ever choose its next token from that list.

So "predict the next token" means: look at the text so far, and give each token in the vocabulary a score of how likely it is to come next. That list of chances is the model's whole answer.`,
    },
    {
      caption: `These numbers come from Tiny, a toy language model built for this course: ${ep01Tiny.vocab.length} words, ${ep01Tiny.corpus.length} training sentences, ${ep01Tiny.params.total} numbers. Small enough to check every step by hand.`,
      run: (ctx) => sceneFadeIn(ctx, ep01s2State.card, 800),
      more: {
        title: "Meet Tiny",
        text: [
          `Real language models are far too big to watch working: billions of numbers, and a vocabulary of around ${formatThousands(ep01Typical.typical_table[0])} tokens. So this course uses Tiny, a language model built just for it.`,
          `Tiny knows only ${ep01Tiny.vocab.length} words: ${ep01Tiny.vocab.join(", ")}. It learned from ${ep01Tiny.corpus.length} short sentences such as "${ep01Tiny.corpus[0]}". All of what it knows is stored in ${ep01Tiny.params.total} numbers.`,
          `That is small enough that every number can be put on screen, and every calculation can be checked with a pencil. When a page says Tiny gives mat ${scenePct(ep01s2P.mat)}, you could work it out yourself.`,
          "Tiny is built the same way as a real model, with the same parts doing the same jobs. Only the size differs. Whatever you see Tiny do, a real model does too, just millions of times larger.",
        ],
      },
    },
    {
      caption: `Tiny says mat ${scenePct(ep01s2P.mat)} and rug ${scenePct(ep01s2P.rug)}. The other ${sceneWord(ep01Tiny.vocab.length - 2)} tokens share the last ${scenePct(ep01s2Rest)}.`,
      run: (ctx) => sceneFadeIn(ctx, ep01s2State.total, 700),
      more: `A probability is a number from 0 to 1, often written as a percentage: ${sceneN(ep01s2P.mat, 3)} is ${scenePct(ep01s2P.mat)}. It says how likely something is. 0 means never, 1 means certain.

Tiny gives a probability to every one of its ${ep01Tiny.vocab.length} words, and together they always add up to 1, because the next word has to be one of them: ${scenePct(ep01s2P.mat)} + ${scenePct(ep01s2P.rug)} + ${scenePct(ep01s2Rest)} = 100%.

Tiny does not "know" the answer is mat. It thinks mat is more likely than rug, roughly two to one, because of the sentences it learned from.`,
    },
  ],
};
