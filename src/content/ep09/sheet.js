/**
 * sheet.js — episode 9's cheat sheet and glossary terms.
 */

/** One line per fact. */
export const ep09CheatLines = [
  { parts: [{ text: "VRAM ≥ weights + KV cache + buffers", tone: "teal" }], note: "8B at Q4_K_M, 8k context: 4.85 + 1.07 + up to 1 GB." },
  { parts: [{ text: "tokens/s ≤ bandwidth ÷ model size", tone: "amber" }], note: "Each token reads every weight once. Smaller file, faster tokens." },
  { parts: [{ text: "offloading: the times add", tone: "ember" }], note: "GPU part ÷ GPU bandwidth + rest ÷ system bandwidth. The slow part dominates." },
  { parts: [{ text: "unified memory and multi-GPU buy room", tone: "teal" }], note: "A layer split across two cards is no faster for one user." },
  { parts: [{ text: "cost = hours × kW × price", tone: "lime" }], note: "Hours for a million tokens = 1,000,000 ÷ tokens/s ÷ 3600." },
  { parts: [{ text: "llama.cpp · Ollama · LM Studio · vLLM", tone: "plum" }], note: "Engine · one command · desktop app · server for many users (as of 2026-12)." },
];

/** Every glossary term introduced in episode 9. */
export const ep09GlossaryTerms = [
  { term: "GPU", definition: "Graphics processing unit: a chip with many small cores and fast memory, used to run models." },
  { term: "VRAM", definition: "The graphics card's own memory; the model, its KV cache and buffers must fit in it." },
  { term: "Memory bandwidth", definition: "How many gigabytes a second a chip can read from its memory." },
  { term: "Tokens per second", definition: "Generation speed; at most memory bandwidth ÷ model size." },
  { term: "Offloading", definition: "Keeping some layers in system memory when the model does not fit in VRAM; slower." },
  { term: "Unified memory", definition: "One memory pool shared by processor and GPU on the same chip." },
  { term: "Multi-GPU", definition: "Splitting a model across several graphics cards to get more memory." },
  { term: "llama.cpp", definition: "An open-source engine that runs GGUF models on CPUs and GPUs (as of 2026-12)." },
  { term: "Ollama", definition: "A tool built on llama.cpp that downloads and runs models with one command (as of 2026-12)." },
  { term: "LM Studio", definition: "A desktop app to find, download and chat with local models (as of 2026-12)." },
  { term: "vLLM", definition: "A GPU server that handles many users' requests together (as of 2026-12)." },
];

/** The six the one-page sheet shows. */
export const ep09SheetTerms = ep09GlossaryTerms.filter((t) => ["VRAM", "Memory bandwidth", "Tokens per second", "Offloading", "Unified memory", "Multi-GPU"].includes(t.term));
