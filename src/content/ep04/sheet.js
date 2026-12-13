/**
 * sheet.js — episode 4's cheat sheet and glossary terms.
 */

/** One line per fact. */
export const ep04CheatLines = [
  { parts: [{ text: "q = a Wq, k = a Wk, v = a Wv", tone: "amber" }], note: "Query: what I look for. Key: what I contain. Value: what I pass on." },
  { parts: [{ text: "RoPE: turn q and k by θ × position", tone: "teal" }], note: "Scores then depend only on the distance between tokens." },
  { parts: [{ text: "score = q · k ÷ √d", tone: "plum" }], note: "√d keeps scores in range as vectors grow." },
  { parts: [{ text: "attention = softmax(QKᵀ ÷ √d) V", tone: "ember" }], note: "Weights add up to 1; the output is a weighted sum of values." },
  { parts: [{ text: "causal mask: look back, never ahead", tone: "lime" }], note: "Decoder-only models predict the next token from what came before." },
  { parts: [{ text: "multi-head: each head its own matrices, outputs joined × Wo", tone: "amber" }], note: "Heads learn different jobs." },
  { parts: [{ text: "x ← x + attention(norm(x)); x ← x + MLP(norm(x))", tone: "teal" }], note: "The residual stream: add, don't replace." },
];

/** Every glossary term introduced in episode 4. */
export const ep04GlossaryTerms = [
  { term: "Transformer", definition: "A stack of blocks, each attention then an MLP, joined by a residual stream." },
  { term: "Attention / self-attention", definition: "Each token takes in a weighted mix of earlier tokens' values." },
  { term: "Query, key, value", definition: "Three vectors per token: what it looks for, what it contains, what it passes on." },
  { term: "Attention head", definition: "One set of query, key and value matrices with its own pattern of attention." },
  { term: "Multi-head attention", definition: "Several heads side by side; their outputs are joined and mixed." },
  { term: "Causal mask", definition: "Stops a token attending to anything after it." },
  { term: "RoPE", definition: "Rotary position embedding: turning queries and keys by an angle per position." },
  { term: "Residual connection", definition: "Adding a block's output to its input instead of replacing it." },
  { term: "RMSNorm / layer norm", definition: "Rescaling a vector so its typical size is 1, before each step." },
  { term: "Decoder-only", definition: "A transformer whose tokens look only back; the design of most LLMs." },
];

/** The six the one-page sheet shows. */
export const ep04SheetTerms = ep04GlossaryTerms.filter((t) => ["Query, key, value", "Attention head", "Causal mask", "RoPE", "Residual connection", "Decoder-only"].includes(t.term));
