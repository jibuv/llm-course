/**
 * lab3_episode.js — Exercise 3, "Fine-tune a LoRA": a rank-1 LoRA on Tiny's
 * Wo, counted, multiplied out, trained and checked for side effects.
 */

import { lab3Scene1, lab3Decision1, lab3Decision2, lab3Decision3 } from "./lab3_scenes_a.js";
import { lab3Scene2, lab3Decision4, lab3Decision5, lab3Scene3 } from "./lab3_scenes_b.js";
import { lab3Q01, lab3Q02, lab3Q03, lab3Q04, lab3Q05, lab3Q06, lab3Q07 } from "./lab3_questions.js";

/** The exercise's cheat sheet. */
export const lab3Sheet = {
  lines: [
    { parts: [{ text: "W′ = W + B × A", tone: "plum" }], note: "W frozen; B is d × r, A is r × d." },
    { parts: [{ text: "trained numbers = 2 × d × r", tone: "amber" }], note: "Against d × d for the full matrix." },
    { parts: [{ text: "entry (i, j) of B × A = Bᵢ × Aⱼ", tone: "teal" }], note: "Rank 1: every entry is one product." },
    { parts: [{ text: "B starts at 0, A random", tone: "teal" }], note: "So training starts from the original model." },
    { parts: [{ text: "check prompts you did not train on", tone: "ember" }], note: "B × A is added for every prompt." },
  ],
  terms: [
    { term: "LoRA", definition: "Low-rank adaptation: learning B × A beside a frozen matrix." },
    { term: "Rank", definition: "The inner size r of B and A; how much the change can express." },
    { term: "Frozen", definition: "Weights that training leaves unchanged." },
    { term: "Merge", definition: "Adding B × A into W for good, giving one ordinary model." },
    { term: "QLoRA", definition: "LoRA on a base model stored in 4-bit numbers." },
    { term: "Overfitting", definition: "Fitting the training examples at the cost of everything else." },
  ],
};

/** The playable exercise. */
export const lab3Episode = {
  id: "lab3",
  number: "Exercise 3",
  kicker: "Exercise 3",
  title: "Fine-tune a LoRA",
  blurb: "Count, multiply out and train a rank-1 LoRA on Tiny, then catch its side effects.",
  quizHeading: "The check",
  world: "lab3",
  background: "#3A2E1E",
  scenes: [lab3Scene1, lab3Decision1, lab3Decision2, lab3Decision3, lab3Scene2, lab3Decision4, lab3Decision5, lab3Scene3],
  quiz: [lab3Q01, lab3Q02, lab3Q03, lab3Q04, lab3Q05, lab3Q06, lab3Q07],
  sheet: lab3Sheet,
};
