/**
 * scene_s04_d02.js — ep01-s4 "The old way: counting" (P(mat | on the) built
 * from counts) and ep01-d2 "After 'to the'" (the learner picks the right
 * division; each wrong option is a real mistake, computed from the counts).
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { formulaDraw, formulaBuild, formulaHide } from "../../interfaces/formula/formula_draw.js";
import { fRow, fText, fOp, fFrac, fNum } from "../../domain/formula/formula_nodes.js";
import { sceneText, sceneFadeIn, sceneN } from "../shared/scene_draw.js";
import { ep01F, ep01Tiny, ep01Corpus, ep01Mark } from "./ep01_world.js";

const ep01On = ep01F.ngrams["3:on the"];
const ep01s4State = { corpus: null, ctxMarks: null, matMarks: null, f1: null, f2: null };

/**
 * Corpus on the left, two hidden formula lines on the right.
 *
 * @returns {void}
 */
function ep01s4Setup(ctx) {
  stageAmbient(ctx, { seed: 105 });
  ep01s4State.corpus = ep01Corpus(ctx, ctx.root, 90, 130);
  ep01s4State.ctxMarks = ctx.el("g", { opacity: 0 });
  ep01Mark(ctx, ep01s4State.ctxMarks, ep01s4State.corpus, "on the");
  ep01s4State.matMarks = ctx.el("g", { opacity: 0 });
  ep01Mark(ctx, ep01s4State.matMarks, ep01s4State.corpus, "on the", "mat").marks.forEach((n) => n.remove());
  const line1 = fRow([fText("P(mat | on the)", { id: "lhs" }), fOp("=", { id: "eq" }),
    fFrac(fText("count(on the mat)", { tone: "sun" }), fText("count(on the)", { tone: "sky" }), { id: "frac" })]);
  const line2 = fRow([fOp("=", { id: "eq" }), fFrac(fNum(ep01On.counts.mat, { tone: "sun" }), fNum(ep01On.total, { tone: "sky" }), { id: "nums" }),
    fOp("=", { id: "eq2" }), fNum(sceneN(ep01On.probs.mat, 3), { id: "value" })]);
  ep01s4State.f1 = formulaDraw(ctx, line1, { x: 560, y: 260, size: 40 });
  ep01s4State.f2 = formulaDraw(ctx, line2, { x: 830, y: 420, size: 40 });
  formulaHide(ep01s4State.f1, ["lhs", "eq", "frac"]);
  formulaHide(ep01s4State.f2, ["eq", "nums", "eq2", "value"]);
}

/** ep01-s4. */
export const ep01Scene4 = {
  id: "ep01-s4",
  title: "The old way: counting",
  kind: "film",
  setup: ep01s4Setup,
  beats: [
    {
      caption: `Before neural networks, the next word was predicted by counting. "On the" appears ${ep01On.total} times in these sentences.`,
      run: (ctx) => sceneFadeIn(ctx, ep01s4State.ctxMarks, 900),
    },
    {
      caption: "The probability of the next word is how often the whole sequence appears, divided by how often the words before it appear.",
      more: `The formula reads: "the probability of mat, given that the text ends in on the". The bar | means "given".

Top: count(on the mat) is how many times the three words "on the mat" appear together.
Bottom: count(on the) is how many times "on the" appears at all, whatever follows.

Dividing the two answers the question: of all the times we saw "on the", what share of them went on to "mat"? This is called a conditional probability: a probability that depends on what came before.`,
      run: async (ctx) => {
        await sceneFadeIn(ctx, ep01s4State.matMarks, 700);
        await formulaBuild(ctx, ep01s4State.f1, ["lhs", "eq", "frac"], { each: 500 });
      },
    },
    {
      caption: `Mat follows ${ep01On.counts.mat} of the ${ep01On.total}: ${ep01On.counts.mat} ÷ ${ep01On.total} = ${sceneN(ep01On.probs.mat, 3)}. Counting three-word sequences like this is a trigram model; in general, an n-gram model.`,
      more: `Worked out: "on the" appears ${ep01On.total} times. In ${ep01On.counts.mat} of them, the next word is mat. So P(mat | on the) = ${ep01On.counts.mat} ÷ ${ep01On.total} = ${sceneN(ep01On.probs.mat, 3)}.

"Trigram" means a group of three words: two words of context plus the word being predicted. A bigram uses one word of context, a 4-gram uses three. The general name is n-gram, where n is the number of words in the group.

n-gram tables were the standard way to predict text for decades, in phone keyboards and early speech recognition, long before neural networks.`,
      run: (ctx) => formulaBuild(ctx, ep01s4State.f2, ["eq", "nums", "eq2", "value"], { each: 450 }),
    },
  ],
};

const ep01To = ep01F.ngrams["3:to the"];
const ep01The = ep01F.ngrams["2:the"];
const ep01d2State = { corpus: null, marks: null, ask: null };

/** The four answers: the right division and three real mistakes. */
const ep01d2Options = [
  { id: "right", top: ep01To.counts.cat, bottom: ep01To.total, hint: "" },
  { id: "bigram", top: ep01The.counts.cat, bottom: ep01The.total, hint: "That counts cat after any \"the\". The words before are \"to the\": count only those." },
  { id: "sentences", top: ep01To.counts.cat, bottom: ep01F.ngrams.sentences, hint: "That divides by the number of sentences. Divide by how often \"to the\" appears." },
  { id: "every", top: ep01To.counts.cat, bottom: ep01The.total, hint: "That divides by every \"the\". Divide by how often \"to the\" appears." },
];

/**
 * Corpus on the left; the question and its options on the right.
 *
 * @returns {void}
 */
function ep01d2Setup(ctx) {
  stageAmbient(ctx, { seed: 106 });
  ep01d2State.corpus = ep01Corpus(ctx, ctx.root, 90, 130);
  ep01d2State.marks = ctx.el("g", { opacity: 0 });
  ep01Mark(ctx, ep01d2State.marks, ep01d2State.corpus, "to the");
  sceneText(ctx, ctx.root, "P(cat | to the) = ?", 700, 170, { cls: "scene-token", size: 36 });
  ep01d2State.ask = ctx.el("g");
}

/**
 * Ask until the right division is chosen.
 *
 * @returns {Promise<void>}
 */
async function ep01d2Ask(ctx) {
  const order = [ep01d2Options[1], ep01d2Options[0], ep01d2Options[3], ep01d2Options[2]];
  for (;;) {
    ep01d2State.ask.replaceChildren();
    const chosen = await ctx.ask({
      type: "choice", root: ep01d2State.ask, prompt: "P(cat | to the) = ?", answer: "right",
      options: order.map((o, i) => ({
        id: o.id, label: `${o.top} ÷ ${o.bottom} = ${sceneN(o.top / o.bottom, 2)}`,
        x: 700 + (i % 2) * 400, y: 250 + Math.floor(i / 2) * 130, width: 370, height: 100,
      })),
    });
    if (chosen === "right") return;
    ctx.hint(ep01d2Options.find((o) => o.id === chosen).hint, 4500);
    await ctx.wait(4500);
  }
}

/** ep01-d2. */
export const ep01Decision2 = {
  id: "ep01-d2",
  title: "After \"to the\"",
  kind: "decision",
  setup: ep01d2Setup,
  beats: [
    { caption: `Your turn, with the same ${ep01Tiny.corpus.length} sentences. What is the probability of cat after "to the"?`, run: ep01d2Ask },
    {
      caption: `"To the" appears ${ep01To.total} times, followed once each by cat, dog, mat and rug: ${sceneN(ep01To.probs.cat, 2)} each.`,
      more: `Same method as before. Find every "to the": there are ${ep01To.total}. Look at the word after each one: cat, dog, mat and rug, once each.

So P(cat | to the) = count(to the cat) ÷ count(to the) = 1 ÷ ${ep01To.total} = ${sceneN(ep01To.probs.cat, 2)}.

The four probabilities, ${sceneN(ep01To.probs.cat, 2)} each, add up to 1, as probabilities over every possible next word always must.`,
      run: (ctx) => sceneFadeIn(ctx, ep01d2State.marks, 900),
    },
  ],
};
