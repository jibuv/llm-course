/**
 * sheet.js — episode 1's cheat sheet and glossary terms.
 */

/** One line per fact. */
export const ep01CheatLines = [
  { parts: [{ text: "a language model gives every token a probability of coming next", tone: "amber" }], note: "The probabilities over the whole vocabulary add up to 1." },
  { parts: [{ text: "a reply = predict, add the token, predict again", tone: "teal" }], note: "One run of the model per token of the reply." },
  { parts: [{ text: "P(w | context) = count(context w) ÷ count(context)", tone: "plum" }], note: "The n-gram way: counting." },
  { parts: [{ text: "contexts to count = Vⁿ", tone: "ember" }], note: "V tokens, n words of context: the table explodes, and most counts are zero." },
  { parts: [{ text: "7B = 7,000,000,000 parameters", tone: "lime" }], note: "Parameters are the numbers a model learns." },
  { parts: [{ text: "training changes the parameters; inference uses them", tone: "teal" }], note: "Training happens once, at great cost; inference every time you ask." },
  { parts: [{ text: "open weights: run it yourself · API: send your text away", tone: "amber" }], note: "Privacy and offline use against needing your own machine." },
];

/** Every glossary term introduced in episode 1. */
export const ep01GlossaryTerms = [
  { term: "Token", definition: "A piece of text a model reads and writes: a word or part of one." },
  { term: "Language model", definition: "A model that gives every token a probability of coming next." },
  { term: "LLM", definition: "Large language model: a language model with billions of parameters." },
  { term: "Next-token prediction", definition: "The one job of a language model; replies repeat it token by token." },
  { term: "Parameter", definition: "A number the model learned in training; \"7B\" means 7 billion of them." },
  { term: "Training", definition: "Adjusting the parameters so the right next tokens become more likely." },
  { term: "Inference", definition: "Using a trained model: parameters fixed, prompt in, probabilities out." },
  { term: "n-gram", definition: "Predicting the next word from counts of the n − 1 words before it." },
  { term: "Open weights", definition: "A model released as a file of its parameters, to run yourself." },
  { term: "API model", definition: "A model you use by sending text to its provider's servers." },
];

/** The six the one-page sheet shows. */
export const ep01SheetTerms = ep01GlossaryTerms.filter((t) => ["Next-token prediction", "Parameter", "Training", "Inference", "n-gram", "Open weights"].includes(t.term));
