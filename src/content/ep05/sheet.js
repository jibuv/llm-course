/**
 * sheet.js — episode 5's cheat sheet and glossary terms.
 */

/** One line per fact. */
export const ep05CheatLines = [
  { parts: [{ text: "greedy: always the top token · sampling: spin the wheel", tone: "amber" }], note: "A spin is a random number laid against the cumulative probabilities." },
  { parts: [{ text: "temperature: pᵢ = softmax(zᵢ ÷ T)", tone: "teal" }], note: "T < 1 sharpens, T > 1 flattens; T = 0 is treated as greedy." },
  { parts: [{ text: "top-k: keep the k most likely, renormalise", tone: "plum" }], note: "" },
  { parts: [{ text: "top-p: keep the most likely until their total reaches p", tone: "plum" }], note: "" },
  { parts: [{ text: "min-p: keep p ≥ min-p × top probability", tone: "plum" }], note: "Adapts: keeps fewer when the model is sure." },
  { parts: [{ text: "repetition penalty: positive logit ÷ r, negative × r", tone: "ember" }], note: "Only for tokens already in the text." },
  { parts: [{ text: "perplexity = e^(mean of −ln p)", tone: "lime" }], note: "An effective number of choices; lower is better." },
  { parts: [{ text: "seed: fixes the random numbers", tone: "teal" }], note: "Same seed and settings, same reply." },
];

/** Every glossary term introduced in episode 5. */
export const ep05GlossaryTerms = [
  { term: "Temperature", definition: "Divides the logits before softmax: low sharpens, high flattens." },
  { term: "Sampling", definition: "Choosing the next token at random, in proportion to its probability." },
  { term: "Greedy decoding", definition: "Always choosing the most likely token." },
  { term: "Top-k", definition: "Keeping only the k most likely tokens before sampling." },
  { term: "Top-p", definition: "Keeping the most likely tokens until their total probability reaches p." },
  { term: "Min-p", definition: "Keeping tokens with at least min-p times the top token's probability." },
  { term: "Repetition penalty", definition: "Lowering the logits of tokens already in the text." },
  { term: "Seed", definition: "The starting value of the random numbers; fixing it repeats a reply." },
  { term: "Perplexity", definition: "e to the average −ln p a model gives a text: how surprised it is." },
];

/** The six the one-page sheet shows. */
export const ep05SheetTerms = ep05GlossaryTerms.filter((t) => ["Temperature", "Top-k", "Top-p", "Min-p", "Seed", "Perplexity"].includes(t.term));
