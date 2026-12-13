/**
 * sheet.js — episode 10's cheat sheet and glossary terms.
 */

/** One line per fact. */
export const ep10CheatLines = [
  { parts: [{ text: "family · size · active · tuning · date · quant · format", tone: "lime" }], note: "Instruct chats; Base only continues text. A3B: 3B active per token." },
  { parts: [{ text: "GB ≈ total billions × bits per weight ÷ 8", tone: "amber" }], note: "An MoE must load every expert: memory follows the total." },
  { parts: [{ text: "tokens/s ≤ bandwidth ÷ (active billions × bits ÷ 8)", tone: "teal" }], note: "Speed follows the active parameters." },
  { parts: [{ text: "router: softmax over the top experts' scores", tone: "teal" }], note: "Only the chosen experts run for that token." },
  { parts: [{ text: "time = (thinking + answer tokens) ÷ tokens per second", tone: "plum" }], note: "Reasoning models are slower to finish; better on hard problems." },
  { parts: [{ text: "embedding · reranker · vision + mmproj", tone: "lime" }], note: "Vector of a text · score of a pair · image tokens; a vision GGUF needs its mmproj." },
];

/** Every glossary term introduced in episode 10. */
export const ep10GlossaryTerms = [
  { term: "Hugging Face", definition: "A website that hosts models, their files and their model cards." },
  { term: "Model card", definition: "A model's page of facts: size, context length, licence, chat template, training, intended use." },
  { term: "Mixture of experts", definition: "A model whose MLP is split into many experts, only a few of which run for each token." },
  { term: "MoE", definition: "Short for mixture of experts." },
  { term: "Router", definition: "The small layer in an MoE that scores the experts and picks which run for a token." },
  { term: "Active parameters", definition: "The parameters that actually work on each token; in an MoE far fewer than the total." },
  { term: "Reasoning model", definition: "A model trained to write thinking tokens before its answer." },
  { term: "Thinking tokens", definition: "The worked-through scratch pad a reasoning model writes before answering; they cost time." },
  { term: "Embedding model", definition: "A model that turns a whole text into one vector standing for its meaning." },
  { term: "Reranker", definition: "A model that reads a question and a passage together and returns one relevance score." },
  { term: "Vision model", definition: "A model that can also read images, as tokens made from patches." },
  { term: "Projector", definition: "The part that reshapes image vectors to the size of the model's token vectors." },
  { term: "mmproj", definition: "Multimodal projector: the separate GGUF file holding a vision model's encoder and projector." },
  { term: "Multimodal", definition: "Taking more than one kind of input, such as text and images." },
];

/** The six the one-page sheet shows. */
export const ep10SheetTerms = ep10GlossaryTerms.filter((t) => ["Model card", "Mixture of experts", "Active parameters", "Reasoning model", "Embedding model", "mmproj"].includes(t.term));
