/**
 * guides_b.js — The Lab's guides for the learner's own machine, part 2:
 * Q4 against Q8, and watching the context fill. File sizes are the example
 * model's own files on Hugging Face, as of 2026-12.
 */

import { practiceGuideModel } from "./guides_a.js";

/** The example model's two files, in GB, as listed on Hugging Face in 2026-12. */
export const practiceGuideFiles = { Q4_K_M: 3.03, Q8_0: 4.48 };
const practiceGuideRatio = (practiceGuideFiles.Q8_0 / practiceGuideFiles.Q4_K_M).toFixed(2);

/** Guide 3. */
export const practiceGuideQuant = {
  id: "guide3",
  title: "Q4 against Q8",
  blurb: "Run the same model at two quantisations and check episode 8's and episode 9's maths: size, speed and answers.",
  asOf: "2026-12",
  blocks: [
    { kind: "p", text: `The example model is published in both: Q4_K_M is ${practiceGuideFiles.Q4_K_M} GB and Q8_0 is ${practiceGuideFiles.Q8_0} GB. Make a prediction before you measure.` },
    { kind: "h", text: "1. Predict" },
    { kind: "steps", items: [
      `Size: the Q8_0 file is ${practiceGuideFiles.Q8_0} ÷ ${practiceGuideFiles.Q4_K_M} = ${practiceGuideRatio} times larger.`,
      `Speed: generation reads every weight once per token, so if memory bandwidth is the limit, Q4_K_M should be about ${practiceGuideRatio} times faster.`,
      "Quality: from episode 8, 8 bits barely change the answers and 4 bits change them a little.",
    ] },
    { kind: "h", text: "2. Measure the speed" },
    { kind: "code", text: `llama-bench -hf ${practiceGuideModel}:Q4_K_M\nllama-bench -hf ${practiceGuideModel}:Q8_0` },
    { kind: "expect", text: `Two tables. Divide the Q4_K_M tg128 figure by the Q8_0 one. On most machines it lands near ${practiceGuideRatio}. If it is much lower, something other than memory is the limit, often a slow processor.` },
    { kind: "h", text: "3. Compare the answers" },
    { kind: "p", text: "Ask both the same five questions at temperature 0, so randomness cannot hide the difference. For example:" },
    { kind: "code", text: `llama cli -hf ${practiceGuideModel}:Q4_K_M --no-mmproj -rea off -st --temp 0 \\\n  -p "What is 17 × 23? Answer with the number only."\n\nllama cli -hf ${practiceGuideModel}:Q8_0 --no-mmproj -rea off -st --temp 0 \\\n  -p "What is 17 × 23? Answer with the number only."` },
    { kind: "steps", items: [
      "Use five questions of your own: a sum, a fact, a short summary, a translation and a piece of code.",
      "Write down for each whether the two answers are the same, slightly different, or different in meaning.",
    ] },
    { kind: "expect", text: "Most answers match or differ only in wording. Now and then one changes in meaning, the way Tiny's answer flipped to 'rug' in episode 8. Five questions are not a benchmark: episode 12's standard error applies." },
    { kind: "note", text: "Memory: the Q8_0 file needs about 1.5 GB more. On a machine with 8 GB, that difference can decide whether the model runs comfortably at all." },
  ],
};

/** Guide 4. */
export const practiceGuideContext = {
  id: "guide4",
  title: "Watch the context fill",
  blurb: "See the KV cache from episode 6 take memory and slow generation as the context grows.",
  asOf: "2026-12",
  blocks: [
    { kind: "p", text: "Every token in the context keeps its keys and values in the KV cache. A longer context means more memory, and each new token has more to attend to." },
    { kind: "h", text: "1. Memory" },
    { kind: "code", text: `llama cli -hf ${practiceGuideModel}:Q4_K_M --no-mmproj -c 4096\nllama cli -hf ${practiceGuideModel}:Q4_K_M --no-mmproj -c 32768` },
    { kind: "steps", items: [
      "Start each one and leave it at its prompt.",
      "Look in the loading messages for the line about the KV cache and its size in MiB.",
      "Or watch the program's memory in your system's activity monitor or task manager.",
    ] },
    { kind: "expect", text: "The KV cache for 32,768 tokens is about 8 times the one for 4,096: it grows in proportion to the context length, like the formula in episode 6. Some newer models keep part of their memory a fixed size, so the total may grow less; trust what your log prints." },
    { kind: "h", text: "2. Speed" },
    { kind: "code", text: `llama-bench -hf ${practiceGuideModel}:Q4_K_M -p 0 -n 128 -d 0,4096,16384` },
    { kind: "p", text: "-d sets how many tokens are already in the context before the test starts. -p 0 skips the prompt test; -n 128 generates 128 tokens." },
    { kind: "expect", text: "Three rows. Generation gets slower as the context gets deeper, because each new token attends to every earlier one and reads their keys and values." },
    { kind: "note", text: "To save memory, the KV cache can be stored in 8 bits with -ctk q8_0 -ctv q8_0, the same idea as quantising weights. Check your version's --help for the exact options." },
  ],
};
