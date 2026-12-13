/**
 * ep12_more.js — episode 12's "More info" texts, keyed by scene id and beat
 * index (from 0). Every figure comes from bibleFigures; arithmetic is shown
 * with the page's own numbers.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneN } from "../shared/scene_draw.js";

const ep12mF = bibleFigures.ep12;
const ep12mW = ep12mF.worked;
const ep12mGap = ep12mF.gap;
const ep12mNoise = ep12mF.noise.rows;
const ep12mAt = (n) => ep12mNoise.find((r) => r.questions === n);
const ep12mBoard = ep12mF.board.rows;
const ep12mSus = ep12mF.suspicious;
const ep12mGame = ep12mF.gaming;
const ep12mReal = ep12mF.real;
const ep12mSeen = ep12mF.contamination.seen;
const ep12mHal = ep12mF.hallucination;
const ep12mP = (x) => `${sceneN(x * 100, 0)}%`;
const ep12mTop = ep12mBoard[0];
const ep12mLast = ep12mBoard[ep12mBoard.length - 1];
const ep12mGapSe = (a, b, n) => Math.sqrt(a * (1 - a) / n + b * (1 - b) / n) * 100;
const ep12mOthers = ep12mBoard.slice(1, -1).map((r) => Math.round((ep12mTop.score - r.score) * 100));

/** Scene id → beat index → More info. */
export const ep12More = {
  "ep12-s2": {
    0: {
      title: "What makes a benchmark",
      text: [
        "A benchmark is like an exam that every model sits: the same questions, marked the same way, so scores can be compared. Each question has a known right answer that a program can check, for example a number or one letter out of A to D.",
        "Score = right answers ÷ questions. Get 150 of 200 right and the score is 150 ÷ 200 = 0.75, or 75%.",
      ],
    },
    2: {
      title: "The chance level",
      text: [
        `With ${ep12mReal.gpqa_diamond.options} options per question, a blind guess is right 1 time in ${ep12mReal.gpqa_diamond.options}: 1 ÷ ${ep12mReal.gpqa_diamond.options} = ${ep12mP(ep12mReal.gpqa_diamond.chance)}. A model that scores ${ep12mP(ep12mReal.gpqa_diamond.chance)} has shown nothing at all.`,
        "AIME answers are whole numbers from 0 to 999, so guessing almost never works there. Always compare a score with what guessing would get before deciding it is impressive.",
      ],
    },
  },
  "ep12-s3": {
    2: {
      title: "Why 60% flatters Tiny",
      text: [
        "Six ticks out of ten questions: 6 ÷ 10 = 0.6 = 60%.",
        "But each question was taken from a sentence Tiny trained on, so it has, in a sense, seen the answers. Some it still misses because the same start, like 'the cat sat on the', ends with mat in some sentences and rug in others, and Tiny can only give one top answer.",
      ],
    },
  },
  "ep12-s4": {
    0: {
      title: "Why a score wobbles",
      text: [
        "Imagine a model that truly gets 70% of all possible questions right. A test is one sample of those questions. By luck the sample may hold a few more easy ones, or a few more hard ones.",
        "It is like flipping a fair coin ten times: you expect five heads, but four or six are common. The score you see is the true skill plus some luck, and the standard error measures how big that luck usually is.",
      ],
    },
    1: {
      title: "Reading the formula",
      text: [
        "p is the score as a fraction, for example 0.7. 1 − p is the fraction wrong, 0.3. Their product p(1 − p) measures how mixed the results are: it is largest at 0.5 and zero if a model gets everything right or everything wrong.",
        "Dividing by n, the number of questions, and taking the square root gives the standard error. More questions means a smaller error, but because of the square root, only slowly.",
      ],
    },
    2: {
      title: "The arithmetic again",
      text: [
        `p = ${ep12mW.p}, so 1 − p = ${ep12mW.one_minus_p}, and p(1 − p) = ${ep12mW.p} × ${ep12mW.one_minus_p} = ${ep12mW.pq}.`,
        `Divide by n = ${ep12mW.n}: ${ep12mW.pq} ÷ ${ep12mW.n} = ${ep12mW.pq_over_n}.`,
        `Square root: √${ep12mW.pq_over_n} = ${ep12mW.se}. As a percentage that is ${sceneN(ep12mW.se_points, 1)} points.`,
      ],
    },
    3: {
      title: "Where 2 standard errors comes from",
      text: [
        "Scores from many repeated tests would pile up in a bell shape around the true skill. For that bell shape, about 95% of results land within 2 standard errors of the middle.",
        `So 2 × ${sceneN(ep12mW.se_points, 2)} ≈ ${sceneN(ep12mW.two_se_points, 1)} points: a measured ${ep12mP(ep12mW.p)} most likely means a true skill between ${sceneN(ep12mW.p * 100 - ep12mW.two_se_points, 1)}% and ${sceneN(ep12mW.p * 100 + ep12mW.two_se_points, 1)}%.`,
      ],
    },
  },
  "ep12-s5": {
    1: {
      title: "The square-root law",
      text: [
        `n sits inside the square root. Going from 100 to 1000 questions makes n ten times bigger, so the error shrinks by √10 ≈ 3.16, not by 10.`,
        `Check with the bars: ${sceneN(ep12mAt(100).plus_minus_points, 1)} ÷ ${sceneN(ep12mAt(1000).plus_minus_points, 1)} ≈ ${sceneN(ep12mAt(100).plus_minus_points / ep12mAt(1000).plus_minus_points, 1)}. To halve the error you need four times the questions.`,
      ],
    },
    2: {
      title: "Thirty questions, worked out",
      text: [
        `2 × √(0.7 × 0.3 ÷ 30) = 2 × √0.007 = 2 × ${sceneN(ep12mAt(30).standard_error, 4)} = ${sceneN(2 * ep12mAt(30).standard_error, 3)}, which is ±${sceneN(ep12mAt(30).plus_minus_points, 1)} points.`,
        `A model scoring 70% on ${ep12mReal.aime.papers_per_year} AIME papers could truly be anywhere from about ${sceneN(70 - ep12mAt(30).plus_minus_points, 0)}% to ${sceneN(70 + ep12mAt(30).plus_minus_points, 0)}%. One lucky question alone moves the score by 1 ÷ 30 ≈ 3.3 points.`,
      ],
    },
  },
  "ep12-d1": {
    1: {
      title: "Errors of a difference",
      text: [
        `Each score has its own wobble. Square each standard error (that square is called the variance): A: ${ep12mGap.a} × ${sceneN(1 - ep12mGap.a, 2)} ÷ ${ep12mGap.n} = ${ep12mGap.var_a}. B: ${ep12mGap.b} × ${sceneN(1 - ep12mGap.b, 2)} ÷ ${ep12mGap.n} = ${ep12mGap.var_b}.`,
        `The wobble of the gap A − B: add the variances, then take the square root: √(${ep12mGap.var_a} + ${ep12mGap.var_b}) = √${ep12mGap.sum} ≈ ${sceneN(Math.sqrt(ep12mGap.sum), 4)}, that is ${sceneN(ep12mGap.se_points, 1)} points.`,
        `The gap is ${sceneN(ep12mGap.gap_points, 0)} points, and ${sceneN(ep12mGap.gap_points, 1)} ÷ ${sceneN(ep12mGap.se_points, 1)} = ${sceneN(ep12mGap.in_se, 2)} standard errors. Only a gap of about 2 or more is convincing.`,
      ],
    },
  },
  "ep12-s6": {
    1: {
      title: "What overlapping bars mean",
      text: [
        `Each bar is the score ± 2 standard errors, about ${sceneN(ep12mBoard[0].two_se_points, 0)} to ${sceneN(ep12mBoard[ep12mBoard.length - 1].two_se_points, 0)} points here. If two bars overlap a lot, the true skills could easily be in the other order.`,
        "Overlapping bars do not prove two models are equal; they say this test cannot tell them apart. A bigger test, or a different one, might.",
      ],
    },
    2: {
      title: "Why only F stands out",
      text: [
        `Model A scored ${ep12mP(ep12mBoard[0].score)} and Model F ${ep12mP(ep12mBoard[ep12mBoard.length - 1].score)}: a gap of ${sceneN((ep12mBoard[0].score - ep12mBoard[ep12mBoard.length - 1].score) * 100, 0)} points.`,
        `With ${ep12mF.board.questions} questions each, the gap's standard error is √(${ep12mTop.score} × ${sceneN(1 - ep12mTop.score, 2)} ÷ ${ep12mF.board.questions} + ${ep12mLast.score} × ${sceneN(1 - ep12mLast.score, 2)} ÷ ${ep12mF.board.questions}) ≈ ${sceneN(ep12mGapSe(ep12mTop.score, ep12mLast.score, ep12mF.board.questions), 1)} points, so ${sceneN((ep12mTop.score - ep12mLast.score) * 100, 0)} points is over 2 standard errors. The other gaps to A, ${Math.min(...ep12mOthers)} to ${Math.max(...ep12mOthers)} points, are not.`,
      ],
    },
  },
  "ep12-s7": {
    1: {
      title: "Memorising is not knowing",
      text: [
        `On its own training sentences Tiny scored ${ep12mP(ep12mSeen.score)}. On sentences it never saw, built from the same ten words, it scored 0 of 6.`,
        "Tiny learned which words follow which in its ten sentences, not anything general about cats and dogs. A test made from training data measures memory; only fresh questions measure skill.",
      ],
    },
    2: {
      title: "How contamination happens",
      text: [
        "Big models are trained on huge copies of the public web. Benchmark questions and their answers are posted online, discussed, copied into study sites. Some of that text ends up in the training data, often by accident.",
        "A contaminated model can score well by recall. That is why fresh tests, written after a model's training data was collected, are the more honest check.",
      ],
    },
  },
  "ep12-d2": {
    1: {
      title: "13.5 standard errors, worked out",
      text: [
        `The drop is ${ep12mP(ep12mSus.old)} − ${ep12mP(ep12mSus.fresh)} = ${sceneN(ep12mSus.gap_points, 0)} points, on ${ep12mSus.questions} questions each.`,
        `Variances: ${ep12mSus.old} × ${sceneN(1 - ep12mSus.old, 1)} ÷ ${ep12mSus.questions} = ${sceneN(ep12mSus.old * (1 - ep12mSus.old) / ep12mSus.questions, 6)} and ${ep12mSus.fresh} × ${sceneN(1 - ep12mSus.fresh, 2)} ÷ ${ep12mSus.questions} = ${sceneN(ep12mSus.fresh * (1 - ep12mSus.fresh) / ep12mSus.questions, 6)}. Add and take the root: about ${sceneN(ep12mSus.se_points, 1)} points.`,
        `${sceneN(ep12mSus.gap_points, 0)} ÷ ${sceneN(ep12mSus.se_points, 1)} ≈ ${sceneN(ep12mSus.in_se, 1)} standard errors. Luck never does that; something real changed between the tests.`,
      ],
    },
  },
  "ep12-s8": {
    1: {
      title: "Why the best of ten is luck",
      text: [
        `Each run is the true skill, ${ep12mP(ep12mGame.true)}, plus some luck, roughly ± ${sceneN(ep12mAt(ep12mGame.questions).plus_minus_points, 1)} points at 2 standard errors for ${ep12mGame.questions} questions.`,
        `Run ${ep12mGame.tries} times and one run will usually land well above the middle just by chance. Reporting only that one, ${sceneN(ep12mGame.best * 100, 1)}%, adds ${sceneN(ep12mGame.best_gain_points, 0)} points that a new test would not repeat. Honest reports give the average of all runs, or say how many were tried.`,
      ],
    },
  },
  "ep12-s9": {
    1: {
      title: "Why a model always answers",
      text: [
        "The last step of a language model is a softmax, and a softmax always shares out exactly 100% among the tokens. There is no token for 'I have never seen anything like this'.",
        `So even for "${ep12mHal.prompt}" Tiny must pick: ${ep12mHal.said} gets ${sceneN(ep12mHal.prob * 100, 1)}%. A high probability shows the model's preference, not that the answer is true.`,
      ],
    },
  },
  "ep12-s10": {
    1: {
      title: "A judge's habits",
      text: [
        "A judge model was trained on text like any other, so it has preferences that have nothing to do with quality: the first answer it reads, longer and more detailed-looking answers, and answers in a style like its own.",
        "These are measurable. Ask the same question twice with the order swapped, or compare a short correct answer with a long wrong one, and see whether the verdict follows the content.",
      ],
    },
  },
  "ep12-s11": {
    1: {
      title: "Your own test, by the rules",
      text: [
        `With 30 questions and a score near 70%: 2 × √(0.7 × 0.3 ÷ 30) ≈ ${sceneN(2 * ep12mAt(30).standard_error, 3)}, so ±${sceneN(ep12mAt(30).plus_minus_points, 1)} points. Two models 10 points apart on your 30 questions are still too close to call.`,
        "Keep the conditions the same for every model: the same prompt, the same settings such as temperature, the same marking. Change one thing at a time, and if another model grades, run every comparison both ways round.",
      ],
    },
  },
};

/**
 * Attach the texts to a scene's beats.
 *
 * @param {Object} scene A scene.
 * @returns {Object} The same scene with `more` on the beats that have one.
 */
export function ep12MoreAttach(scene) {
  const texts = ep12More[scene.id];
  if (!texts) return scene;
  return { ...scene, beats: scene.beats.map((beat, index) => (texts[index] ? { ...beat, more: texts[index] } : beat)) };
}
