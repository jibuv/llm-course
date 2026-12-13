/**
 * lab1_episode.js — Exercise 1, "Attention by hand": the learner computes
 * one head of Tiny's attention, step by step, then checks it against Tiny.
 */

import { lab1Scene1, lab1Decision1, lab1Decision2, lab1Decision3 } from "./lab1_scenes_a.js";
import { lab1Decision4, lab1Decision5, lab1Scene2 } from "./lab1_scenes_b.js";
import { lab1Q01, lab1Q02, lab1Q03, lab1Q04, lab1Q05, lab1Q06, lab1Q07 } from "./lab1_questions.js";

/** The exercise's cheat sheet. */
export const lab1Sheet = {
  lines: [
    { parts: [{ text: "q · k = q₁k₁ + q₂k₂ + …", tone: "teal" }], note: "Multiply pair by pair, add." },
    { parts: [{ text: "score = q · k ÷ √d_head", tone: "amber" }], note: "Keeps wide heads from giving extreme scores." },
    { parts: [{ text: "weight = e^score ÷ Σ e^score", tone: "amber" }], note: "Softmax: positive, adds up to 1." },
    { parts: [{ text: "output = Σ weight × value", tone: "plum" }], note: "Mostly the value of the word with the top score." },
    { parts: [{ text: "causal mask: only earlier words and itself", tone: "ember" }], note: "Later scores are −∞, weight 0." },
  ],
  terms: [
    { term: "Query", definition: "What a word is looking for: q = a × Wq." },
    { term: "Key", definition: "What a word offers to be found by: k = a × Wk." },
    { term: "Value", definition: "What a word passes on when attended to: v = a × Wv." },
    { term: "Score", definition: "q · k ÷ √d_head: how well a key fits the query." },
    { term: "Softmax", definition: "Turns scores into weights that are positive and add up to 1." },
    { term: "Head output", definition: "The weighted sum of the values." },
  ],
};

/** The playable exercise. */
export const lab1Episode = {
  id: "lab1",
  number: "Exercise 1",
  kicker: "Exercise 1",
  title: "Attention by hand",
  blurb: "Compute one head of Tiny's attention yourself: dot products, scaling, softmax and the mix of values.",
  quizHeading: "The check",
  world: "lab1",
  background: "#1E3A34",
  scenes: [lab1Scene1, lab1Decision1, lab1Decision2, lab1Decision3, lab1Decision4, lab1Decision5, lab1Scene2],
  quiz: [lab1Q01, lab1Q02, lab1Q03, lab1Q04, lab1Q05, lab1Q06, lab1Q07],
  sheet: lab1Sheet,
};
