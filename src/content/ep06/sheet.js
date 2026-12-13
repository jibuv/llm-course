/**
 * sheet.js — episode 6's cheat sheet and glossary terms.
 */

/** One line per fact. */
export const ep06CheatLines = [
  { parts: [{ text: "context window: the tokens a model can attend to", tone: "teal" }], note: "Counted in tokens. Overflow drops the oldest, often silently." },
  { parts: [{ text: "KV cache: keep every earlier key and value", tone: "amber" }], note: "Safe because of the causal mask; a new token adds only its own." },
  { parts: [{ text: "scores to read n tokens = n(n + 1) ÷ 2", tone: "ember" }], note: "Double the context, about four times the attention work." },
  { parts: [{ text: "cache per token = 2 × layers × KV heads × head size × bytes", tone: "amber" }], note: "GQA shares KV heads among query heads: a smaller cache." },
  { parts: [{ text: "time to first token = prompt ÷ reading speed", tone: "teal" }], note: "Reading is parallel and fast; writing is one token at a time." },
  { parts: [{ text: "chat template: special tokens mark each turn", tone: "plum" }], note: "The system prompt first; the assistant marker last." },
  { parts: [{ text: "base: continues text · instruct: answers in its template", tone: "lime" }], note: "" },
];

/** Every glossary term introduced in episode 6. */
export const ep06GlossaryTerms = [
  { term: "Context window", definition: "How many tokens a model can attend to at once." },
  { term: "KV cache", definition: "The stored keys and values of earlier tokens, reused for each new one." },
  { term: "Prompt processing", definition: "Reading the prompt, all tokens in parallel." },
  { term: "Time to first token", definition: "How long before the first token of a reply appears." },
  { term: "Chat template", definition: "The format, with special tokens, that turns a conversation into one text." },
  { term: "System prompt", definition: "Instructions placed first in the context, setting rules for the reply." },
  { term: "Base model", definition: "A model trained only to continue text." },
  { term: "Instruct model", definition: "A model trained further to answer in a chat template." },
  { term: "Special token", definition: "A token that marks structure, such as the start of a turn." },
  { term: "GQA (grouped-query attention)", definition: "Several query heads sharing one key-and-value head, shrinking the cache." },
  { term: "Truncation", definition: "Dropping tokens, usually the oldest, to fit the window." },
];

/** The six the one-page sheet shows. */
export const ep06SheetTerms = ep06GlossaryTerms.filter((t) => ["Context window", "KV cache", "Time to first token", "Chat template", "Instruct model", "GQA (grouped-query attention)"].includes(t.term));
