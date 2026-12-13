/**
 * more.js — episode 5's "More info" texts (the Wheel): softmax, spinning,
 * seeds, temperature, top-k, top-p, min-p, the repetition penalty and
 * perplexity, each worked with the page's own numbers. Keyed by scene id,
 * then beat index.
 */

import { sceneN, scenePct } from "../shared/scene_draw.js";
import { ep05F, ep05Second } from "./ep05_world.js";

const ep05mR = ep05F.ranked;
const ep05mE = ep05mR.map((r) => Math.exp(r.logit));
const ep05mSum = ep05mE.reduce((a, b) => a + b, 0);
const ep05mBands = ep05F.draws.bands;
const ep05mT = ep05F.temperature;
const ep05mGap = ep05mR[0].logit - ep05mR[1].logit;
const ep05mSat = ep05mR.find((r) => r.token === "sat");
const ep05mBig = ep05mR[0].logit - ep05mSat.logit;
const ep05mAgain = ep05F.draws_again.draws.reduce((c, d) => ({ ...c, [d.token]: (c[d.token] || 0) + 1 }), {});
const ep05mK = ep05F.top_k_second;
const ep05mKSum = ep05mK.reduce((s, r) => s + r.prob, 0);
const ep05mRep = ep05F.repetition;
const ep05mPP = ep05F.perplexity;
const ep05mNeg = ep05mPP.steps.reduce((s, r) => s + r.neg_log, 0);
const ep05mP = ep05F.top_p_second[1];
const ep05mTop = ep05Second[0].prob;

/** More info for episode 5, by scene id and beat index. */
export const ep05More = {
  "ep05-s1": {
    1: {
      title: "From scores to probabilities",
      text: [
        "The Tower's last step gives one score per word, called a logit. Softmax, met in the Training Hall, turns them into probabilities: raise e to each score, then divide by the total.",
        `Here e^${sceneN(ep05mR[0].logit, 2)} ≈ ${sceneN(ep05mE[0], 0)} for mat and e^${sceneN(ep05mR[1].logit, 2)} ≈ ${sceneN(ep05mE[1], 0)} for rug; the other eight add only about ${sceneN(ep05mSum - ep05mE[0] - ep05mE[1], 0)}. The total is about ${sceneN(ep05mSum, 0)}, so mat gets ${sceneN(ep05mE[0], 0)} ÷ ${sceneN(ep05mSum, 0)} = ${scenePct(ep05mR[0].prob)}.`,
        "The probabilities say how likely each word is. They do not yet say which word is written: that choice is what this episode is about.",
      ],
    },
  },
  "ep05-s2": {
    1: {
      title: "Greedy or sampling?",
      text: [
        "Greedy decoding always writes the most likely token. It is predictable, but it gives the same reply every time and can fall into loops, repeating the same phrase over and over.",
        `Sampling picks at random, in proportion to the probabilities: rug, with ${scenePct(ep05mTop)}, is chosen about ${scenePct(ep05mTop)} of the time. Replies vary, and less likely but still sensible words get their turn. The settings that follow control how adventurous that choice is.`,
      ],
    },
  },
  "ep05-s3": {
    0: {
      title: "Turning probabilities into bands",
      text: [
        "Lay the probabilities end to end along a line from 0 to 1. Each token gets a band as wide as its probability.",
        `${ep05mBands.map((b) => `${b.token} from ${sceneN(b.from, 3)} to ${sceneN(b.to, 3)}`).join("; ")}. Each band starts where the one before ends: these are running totals.`,
        `A random number between 0 and 1 falls into one band. Because rug's band is ${sceneN(ep05mBands[0].to - ep05mBands[0].from, 3)} wide, it is hit ${scenePct(ep05mBands[0].to - ep05mBands[0].from)} of the time.`,
      ],
    },
    2: {
      title: "What a seed is",
      text: [
        "Computers make random numbers with a formula: each number is worked out from the one before. The seed is the starting point.",
        `Start from the same seed and you get exactly the same numbers, so the same spins and the same reply; useful for testing. With seed ${ep05F.draws_again.seed} instead of ${ep05F.draws.seed}, the ten spins give ${Object.entries(ep05mAgain).map(([t, n]) => `${t} ${n}`).join(", ")}.`,
      ],
    },
  },
  "ep05-d1": {
    1: `0.89 lies between ${sceneN(ep05mBands[2].from, 3)} and ${sceneN(ep05mBands[2].to, 3)}, which is cat's band. Cat is only ${scenePct(ep05mBands[2].to - ep05mBands[2].from)} likely, but a spin lands in its band that often, so now and then it is written. That is sampling working as intended, not a mistake.`,
  },
  "ep05-s4": {
    0: {
      title: "Temperature, worked",
      text: [
        `Temperature T divides every logit before softmax. Mat and rug start ${sceneN(ep05mGap, 2)} apart, and e^${sceneN(ep05mGap, 2)} ≈ ${sceneN(Math.exp(ep05mGap), 2)}: mat is ${sceneN(Math.exp(ep05mGap), 2)} times as likely as rug.`,
        `At T = 0.5 both are doubled, so the gap doubles to ${sceneN(ep05mGap * 2, 2)}, and e^${sceneN(ep05mGap * 2, 2)} ≈ ${sceneN(Math.exp(ep05mGap * 2), 2)}: mat pulls further ahead, ${scenePct(ep05mT["0.5"][0].prob)}.`,
        `At T = 2 the gap halves to ${sceneN(ep05mGap / 2, 3)}, and e^${sceneN(ep05mGap / 2, 3)} ≈ ${sceneN(Math.exp(ep05mGap / 2), 2)}: the two come closer, mat ${scenePct(ep05mT["2.0"][0].prob)}.`,
        "So below 1 the wheel gets sharper, above 1 flatter. Only the gaps between logits matter.",
      ],
    },
    1: {
      title: "Why sat appears at T = 5",
      text: [
        `Normally sat's logit is ${sceneN(ep05mBig, 2)} below mat's, and e^${sceneN(ep05mBig, 2)} ≈ ${sceneN(Math.exp(ep05mBig), 0)}: mat is hundreds of times as likely.`,
        `Divide by 5 and the gap shrinks to ${sceneN(ep05mBig / 5, 2)}, and e^${sceneN(ep05mBig / 5, 2)} ≈ ${sceneN(Math.exp(ep05mBig / 5), 1)}. Now mat is only about ${sceneN(Math.exp(ep05mBig / 5), 0)} times as likely as sat, so sat gets ${scenePct(ep05mT["5.0"][2].prob)}. A very high temperature lets nonsense through.`,
      ],
    },
  },
  "ep05-d2": {
    1: "A low temperature makes the most likely token even more likely, so answers repeat. You cannot divide by 0, so programs treat a temperature of 0 as greedy: always the top token. For facts and code, low is usual; for stories and ideas, higher.",
  },
  "ep05-s5": {
    1: {
      title: "Rescaling the survivors",
      text: [
        `After the cut, rug and mat together hold ${sceneN(ep05mK[0].prob, 3)} + ${sceneN(ep05mK[1].prob, 3)} = ${sceneN(ep05mKSum, 3)}. A wheel must add up to 1, so each is divided by ${sceneN(ep05mKSum, 3)}.`,
        `Rug: ${sceneN(ep05mK[0].prob, 3)} ÷ ${sceneN(ep05mKSum, 3)} = ${sceneN(ep05mK[0].renormalised, 3)}. Mat: ${sceneN(ep05mK[1].prob, 3)} ÷ ${sceneN(ep05mKSum, 3)} = ${sceneN(ep05mK[1].renormalised, 3)}. Their order and ratio stay the same; only the removed tokens' share is handed back.`,
      ],
    },
  },
  "ep05-s6": {
    0: {
      title: "Top-p: a running total",
      text: [
        "Sort the tokens from most to least likely and keep adding their probabilities. Stop as soon as the running total reaches p. Those tokens stay; the rest go.",
        "Unlike top-k, the number kept is not fixed. When the model is sure, one or two tokens reach p quickly; when it is unsure, more are needed. Top-p is also called nucleus sampling.",
      ],
    },
  },
  "ep05-s7": {
    0: {
      title: "Min-p: a cut that follows the top",
      text: [
        "Min-p sets the cut as a share of the most likely token's probability: cut = min-p × top probability. Every token below the cut goes.",
        `Here the top token, rug, has ${sceneN(ep05mTop, 3)}. With min-p 0.1 the cut is 0.1 × ${sceneN(ep05mTop, 3)} = ${sceneN(0.1 * ep05mTop, 3)}: anything less likely than that is removed.`,
      ],
    },
    3: "Compare two cases with min-p 0.1. If the top token had 0.90, the cut would be 0.09 and almost everything else would go: the model is sure, so few options survive. If the top had 0.30, the cut would be 0.03 and many tokens would stay. The filter loosens exactly when the model is unsure.",
  },
  "ep05-d3": {
    1: `Running totals, most likely first: rug ${sceneN(ep05F.top_p_second[0].cumulative, 3)}, which is below ${ep05mP.threshold}, so keep adding; plus mat, ${sceneN(ep05mP.cumulative, 3)}, which reaches ${ep05mP.threshold}, so stop. Rug and mat stay; cat and dog go.`,
  },
  "ep05-s8": {
    0: {
      title: "The repetition penalty, worked",
      text: [
        `Dog is already in the text, so its logit is divided by the penalty: ${sceneN(ep05mRep.logit_before, 2)} ÷ ${ep05mRep.penalty} = ${sceneN(ep05mRep.logit_after, 2)}. A smaller logit means a smaller probability after softmax: ${scenePct(ep05mRep.prob_before)} becomes ${scenePct(ep05mRep.prob_after)}.`,
        "Why multiply a negative logit instead? Dividing −2 by 1.3 gives about −1.54, which is larger, and would make the word more likely. Multiplying gives −2 × 1.3 = −2.6, smaller, as intended.",
      ],
    },
  },
  "ep05-s9": {
    0: {
      title: "Surprise as −ln p",
      text: [
        "If Tiny gave the actual next token probability p, its surprise is −ln p. Certain (p = 1) gives 0; p = 0.5 gives 0.69; a very small p gives a large number.",
        `For "${ep05mPP.steps[0].token}" after "${ep05mPP.steps[0].after}", Tiny gave ${sceneN(ep05mPP.steps[0].prob, 3)}, so the surprise is −ln ${sceneN(ep05mPP.steps[0].prob, 3)} = ${sceneN(ep05mPP.steps[0].neg_log, 3)}. This is the same loss Tiny was trained to make small.`,
      ],
    },
    1: {
      title: "Perplexity, worked",
      text: [
        `Add the six surprises: ${ep05mPP.steps.map((s) => sceneN(s.neg_log, 3)).join(" + ")} = ${sceneN(ep05mNeg, 3)}. Divide by 6: ${sceneN(ep05mPP.mean_neg_log, 3)}.`,
        `Raise e to that: e^${sceneN(ep05mPP.mean_neg_log, 3)} ≈ ${sceneN(ep05mPP.perplexity, 2)}.`,
        "A fair die with k equal sides has perplexity exactly k. So 1.33 means Tiny is, on average, about as unsure as choosing between 1.33 equal options: nearly certain at every step.",
      ],
    },
    2: `The word-pair table from the Overlook predicts each word only from the one before it, so it scores ${sceneN(ep05mPP.bigram, 3)}. Tiny looks at the whole text and scores ${sceneN(ep05mPP.perplexity, 2)}. Perplexity only compares fairly on the same text with the same tokens.`,
  },
  "ep05-s10": {
    0: "Each setting reshapes the wheel that the next one sees. Temperature changes every probability; top-k, top-p and min-p then remove tokens from that reshaped wheel; the repetition penalty works on the logits themselves. Swap the order and the same settings can keep different tokens.",
  },
};
