/**
 * lab4_episode.js — Exercise 4, "A small RAG": chunk Tiny's sentences, embed
 * them, rank them by cosine and assemble the prompt.
 */

import { lab4Scene1, lab4Decision1, lab4Decision2, lab4Decision3 } from "./lab4_scenes_a.js";
import { lab4Decision4, lab4Decision5, lab4Decision6, lab4Scene2 } from "./lab4_scenes_b.js";
import { lab4Q01, lab4Q02, lab4Q03, lab4Q04, lab4Q05, lab4Q06, lab4Q07 } from "./lab4_questions.js";

/** The exercise's cheat sheet. */
export const lab4Sheet = {
  lines: [
    { parts: [{ text: "chunk → embed → rank → assemble", tone: "teal" }], note: "No weights change." },
    { parts: [{ text: "chunk vector = average of its words' vectors", tone: "amber" }], note: "Real systems use an embedding model." },
    { parts: [{ text: "cosine = q · c ÷ (|q| × |c|)", tone: "amber" }], note: "1: same direction; 0: unrelated." },
    { parts: [{ text: "prompt = context, then question", tone: "plum" }], note: "The model answers from what it reads." },
    { parts: [{ text: "bad chunks, bad answers", tone: "ember" }], note: "Cut on sentence boundaries or overlap." },
  ],
  terms: [
    { term: "RAG", definition: "Retrieval-augmented generation: find text, put it in the prompt, then answer." },
    { term: "Chunk", definition: "A piece of a document, retrieved as one unit." },
    { term: "Embedding", definition: "A vector that stands for a word or a piece of text." },
    { term: "Cosine similarity", definition: "How closely two vectors point the same way, from −1 to 1." },
    { term: "Vector database", definition: "Stores chunk vectors and finds the nearest ones fast." },
    { term: "Context", definition: "The text placed in the prompt for the model to read." },
  ],
};

/** The playable exercise. */
export const lab4Episode = {
  id: "lab4",
  number: "Exercise 4",
  kicker: "Exercise 4",
  title: "A small RAG",
  blurb: "Build retrieval on Tiny's sentences: chunk, embed, rank by cosine, and assemble the prompt.",
  quizHeading: "The check",
  world: "lab4",
  background: "#1E2F3A",
  scenes: [lab4Scene1, lab4Decision1, lab4Decision2, lab4Decision3, lab4Decision4, lab4Decision5, lab4Decision6, lab4Scene2],
  quiz: [lab4Q01, lab4Q02, lab4Q03, lab4Q04, lab4Q05, lab4Q06, lab4Q07],
  sheet: lab4Sheet,
};
