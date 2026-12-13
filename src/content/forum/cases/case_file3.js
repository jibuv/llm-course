/**
 * case_file3.js — Case file 3, "Settings and behaviour": real sampler and
 * context advice from model cards, read with episodes 5 and 6.
 */

import { forumCaseFile, forumReadOn } from "../forum_case.js";

const case3Qwen30 = { label: "Qwen3-30B-A3B model card", url: "https://huggingface.co/Qwen/Qwen3-30B-A3B" };
const case3QwenGguf = { label: "Qwen3-30B-A3B-GGUF card", url: "https://huggingface.co/Qwen/Qwen3-30B-A3B-GGUF" };
const case3R1 = { label: "DeepSeek-R1 model card", url: "https://huggingface.co/deepseek-ai/DeepSeek-R1" };

const caseFile3Window = 40960;
const caseFile3Doc = 12000;
const caseFile3Answer = 32768;

const caseFile3Cases = [
  {
    id: "case3-q01", concept: "Greedy decoding", fromEpisode: 5, source: case3Qwen30, asOf: forumReadOn, format: "choice",
    quote: ["DO NOT use greedy decoding, as it can lead to performance degradation and endless repetitions."],
    ask: "What does greedy decoding do, and why can it repeat forever?",
    answer: "top",
    options: [
      ["top", "It always takes the most likely token; once a loop is the likeliest path, nothing breaks it", "Right: with no randomness, the same context gives the same next token every time."],
      ["random", "It picks tokens at random, so it wanders", "No: that is a high temperature, the opposite."],
      ["short", "It cuts the context short, so the model forgets", "No: greedy is about choosing tokens, not the window."],
      ["slow", "It is too slow to finish", "No: greedy is the fastest way to choose."],
    ],
    explain: "Episode 5: greedy means temperature 0, always the top token. Reasoning models in particular fall into loops; a little temperature (the card says 0.6) lets them escape.",
  },
  {
    id: "case3-q02", concept: "Presence penalty", fromEpisode: 5, source: case3QwenGguf, asOf: forumReadOn, format: "choice",
    quote: ["We recommend setting presence_penalty to 1.5 for quantized models to suppress repetitive outputs.", "A higher value may occasionally lead to language mixing"],
    ask: "What does a presence penalty do to the next-token scores?",
    answer: "lower",
    options: [
      ["lower", "It lowers the score of every token already in the text", "Right: repeats become less likely; push it too far and even needed words get avoided."],
      ["raise", "It raises the score of tokens already used", "No: that would make repetition worse."],
      ["cut", "It removes all but the top 20 tokens", "No: that is top-k."],
      ["temp", "It divides every score by the temperature", "No: that is temperature."],
    ],
    explain: "Episode 5 and the repair shop in Episode 14: a penalty pushes down tokens already used. Too strong, and the model reaches for unusual words, even other languages, as the card warns.",
  },
  {
    id: "case3-q03", concept: "The context budget", fromEpisode: 6, source: case3Qwen30, asOf: forumReadOn, format: "numeric",
    quote: ["set to 40,960. This allocation includes reserving 32,768 tokens for outputs and 8,192 tokens for typical prompts"],
    ask: `A user pastes a ${caseFile3Doc.toLocaleString("en-GB")}-token document and still wants room for a ${caseFile3Answer.toLocaleString("en-GB")}-token answer. By how many tokens does that overflow the ${caseFile3Window.toLocaleString("en-GB")}-token window?`,
    answer: caseFile3Doc + caseFile3Answer - caseFile3Window, tolerance: 0, unit: "tokens",
    explain: `${caseFile3Doc.toLocaleString("en-GB")} + ${caseFile3Answer.toLocaleString("en-GB")} = ${(caseFile3Doc + caseFile3Answer).toLocaleString("en-GB")}, which is ${(caseFile3Doc + caseFile3Answer - caseFile3Window).toLocaleString("en-GB")} over. Episode 6: prompt and reply share one window. Shorten the document, lower the answer limit, or stretch the window.`,
  },
  {
    id: "case3-q04", concept: "Following the card's setup", fromEpisode: 6, source: case3R1, asOf: forumReadOn, format: "choice",
    quote: ["Set the temperature within the range of 0.5-0.7 (0.6 is recommended)", "Avoid adding a system prompt; all instructions should be contained within the user prompt."],
    ask: "Which setup follows this card?",
    answer: "user",
    options: [
      ["user", "No system message; instructions in the user message; temperature 0.6", "Right: both pieces of advice followed."],
      ["system", "A system message with the instructions; temperature 0.6", "No: the card asks for no system prompt."],
      ["greedy", "Instructions in the user message; temperature 0", "No: 0 is below the range the card gives, and invites repetition."],
      ["hot", "Instructions in the user message; temperature 1.2", "No: above the range; answers may turn incoherent."],
    ],
    explain: "Episode 6: the chat template places system and user messages differently, and this model was trained without a system part. Episode 5: temperature sets how adventurous the sampling is.",
  },
];

/** Case file 3. */
export const caseFile3 = forumCaseFile({
  id: "case3", number: 3, title: "Settings and behaviour",
  blurb: "Four questions on the sampler and context advice real cards give.",
  cases: caseFile3Cases,
  sheet: {
    lines: [
      { parts: [{ text: "greedy = temperature 0 = loops", tone: "ember" }], note: "Reasoning models need a little randomness." },
      { parts: [{ text: "penalty lowers used tokens", tone: "amber" }], note: "Too strong: odd words, other languages." },
      { parts: [{ text: "prompt + reply ≤ window", tone: "teal" }], note: "They share it." },
      { parts: [{ text: "follow the card's template advice", tone: "plum" }], note: "System prompt or not, as trained." },
      { parts: [{ text: "top-k → top-p → min-p", tone: "teal" }], note: "Each cuts the list; 0 or 1 switches one off." },
      { parts: [{ text: "settings differ by mode", tone: "lime" }], note: "Thinking and non-thinking are tuned separately." },
    ],
    terms: [
      { term: "Greedy decoding", definition: "Always taking the most likely token; temperature 0." },
      { term: "Presence penalty", definition: "Lowers the score of tokens already in the text." },
      { term: "Context window", definition: "The tokens the model can see at once, prompt and reply together." },
      { term: "System prompt", definition: "Instructions placed before the conversation by the chat template." },
      { term: "Top-p", definition: "Keep the smallest set of tokens whose probabilities reach p." },
      { term: "Thinking mode", definition: "The model writes its reasoning before its answer." },
    ],
  },
});
