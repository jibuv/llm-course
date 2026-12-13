/**
 * sheet.js — episode 14's cheat sheet and glossary terms (the traps' names; no
 * new spine terms are introduced in episode 14).
 */

/** One line per fact. */
export const ep14CheatLines = [
  { parts: [{ text: "check: template · context · samplers · file · retrieval · fine-tune · test size", tone: "lime" }], note: "In that order; change one thing at a time." },
  { parts: [{ text: "odds = e^((a − b) ÷ T)", tone: "amber" }], note: "Heat shrinks gaps; min-p after heating cuts too little." },
  { parts: [{ text: "penalty: logit ÷ p", tone: "amber" }], note: "It hits needed words too: “the” can vanish." },
  { parts: [{ text: "dropped = chat + reply − window", tone: "ember" }], note: "Oldest tokens go first, usually without warning." },
  { parts: [{ text: "SE = √(p(1 − p) ÷ n)", tone: "teal" }], note: "A gap under two standard errors is not evidence." },
  { parts: [{ text: "below 4 bits: a cliff", tone: "plum" }], note: "Re-run ordinary prompts after any squeeze or fine-tune." },
];

/** Every glossary term this episode names. */
export const ep14GlossaryTerms = [
  { term: "Sampler order", definition: "The order temperature, top-k, top-p, min-p and penalties run in; it changes which tokens survive." },
  { term: "Silent truncation", definition: "Dropping the oldest tokens when a chat outgrows the context window, without telling the user." },
  { term: "Template mismatch", definition: "Wrapping a chat in markers the model was not trained on, so it loses track of whose turn it is." },
  { term: "Over-quantisation", definition: "Squeezing weights into so few bits that answers change; quality falls off a cliff below about 4 bits." },
  { term: "Catastrophic forgetting", definition: "A fine-tune that improves its target but makes unrelated answers worse." },
  { term: "Retrieval miss", definition: "RAG fetching the wrong text, so the model answers faithfully from the wrong source." },
  { term: "Noise in a comparison", definition: "A score difference smaller than about two standard errors, which luck alone could produce." },
  { term: "Probe set", definition: "A fixed set of ordinary prompts run before and after any change to catch regressions." },
];

/** The six the one-page sheet shows. */
export const ep14SheetTerms = ep14GlossaryTerms.filter((t) => ["Sampler order", "Silent truncation", "Template mismatch", "Over-quantisation", "Catastrophic forgetting", "Retrieval miss"].includes(t.term));
