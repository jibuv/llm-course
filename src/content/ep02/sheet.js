/**
 * sheet.js — episode 2's cheat sheet: the formulas and facts on one page, and
 * the terms it adds to the glossary.
 */

/** One line per fact; tones colour the key part. */
export const ep02CheatLines = [
  { parts: [{ text: "text → tokens → token IDs → embeddings", tone: "teal" }], note: "Each step turns the prompt into something a model can do arithmetic on." },
  { parts: [{ text: "BPE: count neighbouring pairs, merge the most frequent, repeat", tone: "amber" }], note: "Vocabulary size = starting symbols + merges." },
  { parts: [{ text: "bigger vocabulary: fewer tokens per text, bigger table", tone: "plum" }], note: "Table size = vocabulary × numbers per embedding." },
  { parts: [{ text: "English: about 4 characters per token", tone: "lime" }], note: "A rule of thumb, not a law." },
  { parts: [{ text: "a · b = a₁b₁ + a₂b₂ + … + aₙbₙ", tone: "amber" }], note: "The dot product: multiply number by number, then add." },
  { parts: [{ text: "|a| = √(a₁² + a₂² + … + aₙ²)", tone: "teal" }], note: "A vector's length." },
  { parts: [{ text: "cos θ = a · b ÷ (|a| |b|)", tone: "ember" }], note: "Cosine similarity: from 1 (same direction) through 0 (unrelated) to −1 (opposite)." },
  { parts: [{ text: "IDs are labels; embeddings carry meaning; meaning is direction", tone: "lime" }], note: "" },
];

/** Every glossary term introduced in episode 2 (the glossary screen shows all of them). */
export const ep02GlossaryTerms = [
  { term: "Tokeniser", definition: "The program that cuts text into tokens and gives each its ID." },
  { term: "BPE (byte-pair encoding)", definition: "Building a vocabulary by repeatedly merging the most frequent pair of neighbouring symbols." },
  { term: "Subword", definition: "A piece of a word that is a token on its own, such as at in s|at." },
  { term: "Vocabulary size", definition: "How many different tokens a tokeniser knows; tens of thousands in real models." },
  { term: "Token ID", definition: "A token's position in the vocabulary: a label, not a meaning." },
  { term: "Embedding", definition: "The vector of numbers a token ID stands for; its direction carries meaning." },
  { term: "Vector", definition: "An ordered list of numbers, drawn as an arrow." },
  { term: "Dimension", definition: "One position in a vector; Tiny's embeddings have four." },
  { term: "Dot product", definition: "Multiply two vectors number by number and add: how much they agree." },
  { term: "Cosine similarity", definition: "The dot product divided by both lengths: closeness of direction, from −1 to 1." },
];

/** The six terms the one-page cheat sheet has room for. */
export const ep02SheetTerms = ep02GlossaryTerms.filter((entry) =>
  ["BPE (byte-pair encoding)", "Vocabulary size", "Token ID", "Embedding", "Dot product", "Cosine similarity"].includes(entry.term));
