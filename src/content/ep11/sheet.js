/**
 * sheet.js — episode 11's cheat sheet and glossary terms.
 */

/** One line per fact. */
export const ep11CheatLines = [
  { parts: [{ text: "cos = dot ÷ (|q| × |v|)", tone: "amber" }], note: "Rank chunks by cosine with the query; the top ones are its nearest neighbours." },
  { parts: [{ text: "RAG: search → paste chunks → answer", tone: "teal" }], note: "The weights never change. Check what was retrieved before blaming the model." },
  { parts: [{ text: "chunk along meaning", tone: "plum" }], note: "Pieces cut across sentences can match well and mean nothing." },
  { parts: [{ text: "tool calling: the model writes, a program runs", tone: "plum" }], note: "Agent: a model calling tools in a loop. MCP: one standard plug for tools." },
  { parts: [{ text: "grammar: others → 0, survivors ÷ their sum", tone: "lime" }], note: "Structured output: replies a program can always read." },
  { parts: [{ text: "accept = min(1, p ÷ q)", tone: "teal" }], note: "Speculative decoding: tokens per check = 1 + chance first kept + chance first two kept + …" },
];

/** Every glossary term introduced in episode 11. */
export const ep11GlossaryTerms = [
  { term: "RAG", definition: "Retrieval-augmented generation: finding relevant text and pasting it into the prompt before the model answers." },
  { term: "Retrieval", definition: "Finding the stored pieces of text most relevant to a question." },
  { term: "Chunking", definition: "Cutting documents into pieces before storing them for retrieval." },
  { term: "Vector database", definition: "A store of vectors that quickly finds those nearest to a query vector." },
  { term: "Nearest neighbour", definition: "The stored vector closest to a query, usually by cosine similarity." },
  { term: "Tool calling", definition: "The model writes a structured request; a program runs the tool and returns the result as text." },
  { term: "Agent", definition: "A model that calls tools in a loop, choosing each step from the last result." },
  { term: "MCP", definition: "Model Context Protocol: a standard way for apps to connect models to tool servers." },
  { term: "Structured output", definition: "Output forced to match a format, such as valid JSON." },
  { term: "Grammar", definition: "Rules that list which tokens may come next; the rest get probability 0." },
  { term: "Speculative decoding", definition: "A cheap draft model guesses several tokens; the big model checks them all in one pass." },
  { term: "Draft model", definition: "The small, fast model that proposes tokens in speculative decoding." },
  { term: "MTP", definition: "Multi-token prediction: extra heads that guess tokens further ahead, so a model can draft for itself." },
];

/** The six the one-page sheet shows. */
export const ep11SheetTerms = ep11GlossaryTerms.filter((t) => ["RAG", "Chunking", "Vector database", "Tool calling", "Structured output", "Speculative decoding"].includes(t.term));
