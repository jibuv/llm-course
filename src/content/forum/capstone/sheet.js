/**
 * sheet.js — the capstone's one-page sheet: the whole decision on one page.
 */

/** One line per step. */
export const capstoneCheatLines = [
  { parts: [{ text: "weights GB = total params × bits ÷ 8", tone: "amber" }], note: "Total, not active, for memory." },
  { parts: [{ text: "KV per token = 2 × layers × KV heads × head size × 2 B", tone: "teal" }], note: "Times the window for the cache." },
  { parts: [{ text: "weights + KV + 1 GB ≤ card", tone: "lime" }], note: "Else a smaller file or a shorter window." },
  { parts: [{ text: "tokens/s ≤ bandwidth ÷ active GB", tone: "teal" }], note: "An upper limit; real runs are slower." },
  { parts: [{ text: "samplers: the card's, per mode", tone: "plum" }], note: "Never greedy for reasoning models." },
  { parts: [{ text: "--jinja · -ngl · -c · --no-context-shift", tone: "ember" }], note: "Template, offloading, window, no silent truncation." },
];

/** The terms the capstone leans on. */
export const capstoneSheetTerms = [
  { term: "Active parameters", definition: "The parameters each token uses in a mixture of experts; they set the speed." },
  { term: "KV cache", definition: "Stored keys and values of earlier tokens; grows with the window." },
  { term: "Offloading", definition: "Putting some or all layers on the graphics card." },
  { term: "Chat template", definition: "The exact layout of roles and markers the model was trained on." },
  { term: "Context shift", definition: "Silently dropping the oldest tokens when the window is full." },
  { term: "Presence penalty", definition: "Lowers the score of tokens already in the text, against loops." },
];
