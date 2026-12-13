/**
 * more_b.js — episode 4's "More info" texts, scenes 8 to 13 (softmax, values,
 * heads, switching a head off, the residual stream, the full floor). Keyed by
 * scene id, then beat index.
 */

import { sceneN, scenePct } from "../shared/scene_draw.js";
import { ep04F, ep04Fw, ep04Words } from "./ep04_world.js";

const ep04mbH1 = ep04Fw.heads[0];
const ep04mbH2 = ep04Fw.heads[1];
const ep04mbS = ep04mbH2.scores_last;
const ep04mbE = ep04mbS.map((s) => Math.exp(s));
const ep04mbSum = ep04mbE.reduce((a, b) => a + b, 0);
const ep04mbW = ep04mbH2.weights_last;
const ep04mbVals = ep04mbH2.v;
const ep04mbV = (v) => `[${v.map((x) => sceneN(x, 2)).join(", ")}]`;
const ep04mbExp = (x) => (x >= 10 ? sceneN(x, 1) : x >= 0.1 ? sceneN(x, 2) : sceneN(x, 3));
const ep04mbP = (x) => (x < 0 ? `(${sceneN(x, 2)})` : sceneN(x, 2));
const ep04mbTerms = (c) => ep04mbW.map((w, j) => `${sceneN(w, 3)} × ${ep04mbP(ep04mbVals[j][c])}`).join(" + ");
const ep04mbName = (j) => (ep04Words[j] === "the" ? (j === 0 ? "first the" : "last the") : ep04Words[j]);
const ep04mbZ = [0, 1].map((c) => ep04mbW.reduce((sum, w, j) => sum + w * ep04mbVals[j][c], 0));
const ep04mbRms = Math.sqrt(ep04Fw.x[4].reduce((s, x) => s + x * x, 0) / ep04Fw.x[4].length);
const ep04mbLog = ep04Fw.logits_last;
const ep04mbOff = ep04F.head_off.without_head_2;

/** More info for scenes 8–13, by scene id and beat index. */
export const ep04MoreB = {
  "ep04-s6": {
    0: {
      title: "Softmax, worked",
      text: [
        "Softmax does two things: it makes every score positive, and it makes them add up to 1.",
        `Step 1, raise e (about 2.718) to each score: ${ep04mbS.map((s, j) => `${ep04mbName(j)} e^${sceneN(s, 2)} ≈ ${ep04mbExp(ep04mbE[j])}`).join("; ")}.`,
        `Step 2, add them: about ${sceneN(ep04mbSum, 1)}.`,
        `Step 3, divide each by the total: sat ${sceneN(ep04mbE[2], 1)} ÷ ${sceneN(ep04mbSum, 1)} = ${sceneN(ep04mbW[2], 3)}, cat ${sceneN(ep04mbE[1], 1)} ÷ ${sceneN(ep04mbSum, 1)} = ${sceneN(ep04mbW[1], 3)}, and so on.`,
        "Because e to a power grows so fast, a lead of a couple of points in score becomes a big lead in weight.",
      ],
    },
    2: {
      title: "The causal mask",
      text: [
        "In the grid, each row is the token doing the looking and each column the token looked at. Everything to the right of the diagonal is a later token, so it is hidden.",
        "In practice the hidden score is set to minus infinity before softmax. e to the power of minus infinity is 0, so it gets no weight, and the rest of the row still adds up to 1.",
        "Why: in training, Tiny predicts every next token of a sentence at once. If a token could see the one after it, it would simply copy it and learn nothing.",
      ],
    },
  },
  "ep04-s7": {
    1: {
      title: "Mixing the values, worked",
      text: [
        "Each value is multiplied by its attention weight, and the results are added, one number at a time.",
        `First number: ${ep04mbTerms(0)} = ${sceneN(ep04mbZ[0], 2)}.`,
        `Second number: ${ep04mbTerms(1)} = ${sceneN(ep04mbZ[1], 2)}.`,
        `Sat's weight, ${sceneN(ep04mbW[2], 3)}, is so large that the result lands close to sat's own value, ${ep04mbV(ep04mbVals[2])}.`,
      ],
    },
    2: {
      title: "Reading the attention formula",
      text: [
        "Q is a table with one row per token: all the queries. Kᵀ is the table of keys turned on its side (T for transpose: rows become columns). So Q times Kᵀ gives every query-key dot product at once, a grid of scores with one row per token.",
        "Divide by √d, apply softmax to each row with the mask, and multiply by V, the table of values. Each row of the answer is one token's weighted mix of values: what you just worked out by hand for the last the, done for all five tokens together.",
      ],
    },
  },
  "ep04-s8": {
    0: {
      title: "Why more than one head?",
      text: [
        "One head makes one set of proportions, so it can follow one clue at a time. With two heads Tiny can look in two ways at once.",
        `Here head 1 puts ${scenePct(Math.max(...ep04mbH1.weights_last))} of its attention on the last the itself, keeping track of what the token is. Head 2 puts ${scenePct(ep04mbW[2])} on sat, the verb that decides what comes next.`,
        "Nobody assigned these jobs: training found that this split made the guesses better. Real models have many more heads on every floor.",
      ],
    },
    2: {
      title: "Joining the heads",
      text: [
        `Each head gives ${ep04mbH1.v[0].length} numbers. Side by side they make ${ep04Fw.z_last.length}: ${ep04mbV(ep04Fw.z_last.slice(0, 2))} from head 1 and ${ep04mbV(ep04Fw.z_last.slice(2))} from head 2.`,
        `One more learned matrix, called Wo, mixes them into a vector the same size as the token's own: ${ep04mbV(ep04Fw.attn_last)}. That is what gets added to the token on page 12.1. Wo decides how much of each head's findings goes where.`,
      ],
    },
  },
  "ep04-d3": {
    1: {
      title: "What switching a head off shows",
      text: [
        "Turning one part off and watching what breaks is a good way to find out what that part does.",
        "Without head 2, nothing carries sat's news to the last the. The last the then looks just like a the at the very start of a sentence, and in Tiny's sentences the word after a first the is an animal.",
        `So Tiny answers ${Object.entries(ep04mbOff).slice(0, 2).map(([t, p]) => `${t} ${scenePct(p)}`).join(", ")}: the sentence's beginning, not its end.`,
      ],
    },
  },
  "ep04-s9": {
    0: {
      title: "The residual stream, worked",
      text: [
        `Think of the stream as a running total for each token. It starts as the token's embedding, ${ep04mbV(ep04Fw.x[4])} for the last the. Attention's output, ${ep04mbV(ep04Fw.attn_last)}, is added number by number.`,
        `The sum is ${ep04mbV(ep04Fw.x2_last)}. Nothing is thrown away: the original numbers are still in there, combined with what attention gathered.`,
      ],
    },
    2: {
      title: "RMSNorm, worked",
      text: [
        "RMS stands for root mean square: square every number, take the mean, then the square root.",
        `For ${ep04mbV(ep04Fw.x[4])}: the squares are ${ep04Fw.x[4].map((x) => sceneN(x * x, 0)).join(", ")}; their mean is ${sceneN(ep04Fw.x[4].reduce((s, x) => s + x * x, 0), 0)} ÷ ${ep04Fw.x[4].length} = ${sceneN(ep04mbRms * ep04mbRms, 2)}; the square root is ${sceneN(ep04mbRms, 1)}. Dividing every number by ${sceneN(ep04mbRms, 1)} gives ${ep04mbV(ep04Fw.a[4])}.`,
        "Without this rescaling, numbers could grow or shrink floor after floor, and training would become unstable.",
      ],
    },
  },
  "ep04-s10": {
    1: {
      title: "Decoder-only",
      text: [
        "Decoder-only means the whole model is one stack of these floors, with the causal mask everywhere and nothing else.",
        "Every token's vector is updated, but only the last token's final vector is used for the guess, because it is the only one that has been able to look at the whole text. The other tokens still matter: they are what the last token looked at.",
      ],
    },
    2: {
      title: "From the last vector to a guess",
      text: [
        "After the floor, the last token's vector is compared with each of the ten words' embeddings, one dot product per word. These are the logits.",
        `Softmax turns them into probabilities, as it did for the attention weights. Mat's logit ${sceneN(ep04mbLog.mat, 2)} beats rug's ${sceneN(ep04mbLog.rug, 2)} by ${sceneN(ep04mbLog.mat - ep04mbLog.rug, 2)}, and e^${sceneN(ep04mbLog.mat - ep04mbLog.rug, 2)} ≈ ${sceneN(Math.exp(ep04mbLog.mat - ep04mbLog.rug), 2)}: mat is about ${sceneN(Math.exp(ep04mbLog.mat - ep04mbLog.rug), 1)} times as likely as rug. The other words are far behind.`,
      ],
    },
  },
};
