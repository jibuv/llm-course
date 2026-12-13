/**
 * capstone_data.js — the real page the capstone decodes, dated. Real names live
 * only here (bible rule 4). The command is copied verbatim from the model's
 * official GGUF card; the model facts are from its model card and config.
 */

import { forumReadOn } from "../forum_case.js";

/** The page, the line on it, and the model it runs. */
export const capstoneData = Object.freeze({
  asOf: forumReadOn,
  source: { label: "Qwen3-30B-A3B-GGUF card", url: "https://huggingface.co/Qwen/Qwen3-30B-A3B-GGUF" },
  // One piece per flag, in the card's order.
  command: [
    "./llama-cli", "-hf Qwen/Qwen3-30B-A3B:Q8_0", "--jinja", "--color", "-ngl 99", "-fa", "-sm row",
    "--temp 0.6", "--top-k 20", "--top-p 0.95", "--min-p 0", "--presence-penalty 1.5",
    "-c 40960", "-n 32768", "--no-context-shift",
  ],
  repo: "Qwen/Qwen3-30B-A3B",
  model: {
    name: "Qwen3-30B-A3B", totalB: 30.5, activeB: 3.3, experts: 128, activeExperts: 8,
    layers: 48, kvHeads: 4, headDim: 128, nativeContext: 32768,
  },
  thinking: { temp: 0.6, topK: 20, topP: 0.95, minP: 0, presence: 1.5 },
  nonThinking: { temp: 0.7, topK: 20, topP: 0.8, minP: 0, presence: 1.5 },
});
