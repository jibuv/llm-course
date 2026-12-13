/**
 * lab2_episode.js — Exercise 2, "Train a tiny model": one real training step
 * on Tiny, by hand, then the whole 400-step curve.
 */

import { lab2Scene1, lab2Decision1, lab2Decision2, lab2Decision3 } from "./lab2_scenes_a.js";
import { lab2Decision4, lab2Decision5, lab2Scene2, lab2Decision6 } from "./lab2_scenes_b.js";
import { lab2Q01, lab2Q02, lab2Q03, lab2Q04, lab2Q05, lab2Q06, lab2Q07 } from "./lab2_questions.js";

/** The exercise's cheat sheet. */
export const lab2Sheet = {
  lines: [
    { parts: [{ text: "loss = −ln p(right word)", tone: "amber" }], note: "0 when p = 1; grows fast as p falls." },
    { parts: [{ text: "gradient: p − 1 for the right word, p for the others", tone: "teal" }], note: "For the logits, after softmax." },
    { parts: [{ text: "new = old − rate × gradient", tone: "plum" }], note: "Step against the slope." },
    { parts: [{ text: "chain rule: the gradient flows back to every weight", tone: "teal" }], note: "One step moves all trained weights a little." },
    { parts: [{ text: "perplexity = e^average loss", tone: "lime" }], note: "How many equally likely words it is torn between." },
  ],
  terms: [
    { term: "Forward pass", definition: "Running the model on an input to get its probabilities." },
    { term: "Loss", definition: "−ln of the probability given to the right word." },
    { term: "Gradient", definition: "How the loss changes as one number changes: the slope." },
    { term: "Learning rate", definition: "How big a step training takes against the gradient." },
    { term: "Chain rule", definition: "Multiplies slopes along the way to carry the gradient back to each weight." },
    { term: "Training curve", definition: "The loss plotted against the step." },
  ],
};

/** The playable exercise. */
export const lab2Episode = {
  id: "lab2",
  number: "Exercise 2",
  kicker: "Exercise 2",
  title: "Train a tiny model",
  blurb: "Run one turn of the training loop on Tiny yourself: loss, gradients, an update. Then read the 400-step curve.",
  quizHeading: "The check",
  world: "lab2",
  background: "#26361C",
  scenes: [lab2Scene1, lab2Decision1, lab2Decision2, lab2Decision3, lab2Decision4, lab2Decision5, lab2Scene2, lab2Decision6],
  quiz: [lab2Q01, lab2Q02, lab2Q03, lab2Q04, lab2Q05, lab2Q06, lab2Q07],
  sheet: lab2Sheet,
};
