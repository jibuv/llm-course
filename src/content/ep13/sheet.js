/**
 * sheet.js — episode 13's cheat sheet and glossary terms.
 */

/** One line per fact. */
export const ep13CheatLines = [
  { parts: [{ text: "abstract → figures → method → ablations → limitations", tone: "amber" }], note: "The order to read a paper in." },
  { parts: [{ text: "ablation: switch one part off, change nothing else", tone: "teal" }], note: "Compare every row with the full model, the baseline." },
  { parts: [{ text: "a number needs a baseline", tone: "ember" }], note: "Share of the gap closed = (plain − new) ÷ (plain − original)." },
  { parts: [{ text: "what changed · on what · against what · how many runs", tone: "amber" }], note: "Four questions for any release note." },
  { parts: [{ text: "standard error = √(p(1 − p) ÷ n)", tone: "teal" }], note: "Trust a gap of more than about two standard errors." },
  { parts: [{ text: "one prompt, one run: an anecdote", tone: "ember" }], note: "Cherry-picked charts can be true and still mislead." },
];

/** Every glossary term introduced in episode 13. */
export const ep13GlossaryTerms = [
  { term: "Abstract", definition: "The one-paragraph summary at the top of a paper: what was built and what it claims." },
  { term: "Ablation", definition: "An experiment that switches off one part at a time to measure what it contributes." },
  { term: "Release notes", definition: "A short document listing what changed in a new version, often with numbers to check." },
  { term: "Baseline", definition: "The result a new number is compared against, such as the unchanged model." },
  { term: "Limitations", definition: "The section of a paper that says where its claims stop holding." },
  { term: "Cherry-picking", definition: "Showing only the cases that support a claim, while each number shown is true." },
];

/** The six the one-page sheet shows. */
export const ep13SheetTerms = ep13GlossaryTerms;
