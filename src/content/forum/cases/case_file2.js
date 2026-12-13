/**
 * case_file2.js — Case file 2, "Files and sizes": real GGUF file lists and the
 * llama.cpp quantize documentation, read with episodes 8 and 9.
 */

import { forumCaseFile, forumReadOn } from "../forum_case.js";

const case2Bart = { label: "bartowski Qwen3-8B GGUF card", url: "https://huggingface.co/bartowski/Qwen_Qwen3-8B-GGUF" };
const case2Quant = { label: "llama.cpp quantize README", url: "https://github.com/ggml-org/llama.cpp/blob/master/tools/quantize/README.md" };

/** Bits per weight of the 5.03 GB Q4_K_M file of an 8.2B model (Qwen's own card gives 8.2B). */
const caseFile2Bpw = (5.03e9 * 8) / 8.2e9;
/** The quantize README's original size from its Q4_K_M ratio. */
const caseFile2OriginalBpw = (4.8944 * 32.1) / 4.9;

const caseFile2Cases = [
  {
    id: "case2-q01", concept: "Bits per weight", fromEpisode: 8, source: case2Bart, asOf: forumReadOn, format: "numeric",
    quote: ["Q4_K_M | 5.03GB", "Good quality, default size for most use cases"],
    ask: "Qwen's own card gives this model 8.2B parameters. How many bits per weight does the file use on average? Two decimals.",
    answer: Number(caseFile2Bpw.toFixed(2)), tolerance: 0.015, unit: "bits",
    explain: `5.03 billion bytes × 8 bits ÷ 8.2 billion weights = ${caseFile2Bpw.toFixed(3)} bits each. Episode 8: a little over 4, because the scales are stored too and some matrices are kept at higher precision.`,
  },
  {
    id: "case2-q02", concept: "Will it fit?", fromEpisode: 9, source: case2Bart, asOf: forumReadOn, format: "choice",
    quote: ["Aim for a quant with a file size 1-2GB smaller than your GPU's total VRAM."],
    ask: "Your graphics card has 8 GB. From this card's list, which is the largest file that follows the advice?",
    answer: "q6k",
    options: [
      ["q6k", "Q6_K, 6.73GB", "Right: 1.27 GB under 8 GB, and the largest that is."],
      ["q8", "Q8_0, 8.71GB", "No: it is bigger than the whole card."],
      ["q6kl", "Q6_K_L, 7.03GB", "No: only 0.97 GB under 8 GB, less than the advice's 1 GB."],
      ["q4km", "Q4_K_M, 5.03GB", "It follows the advice, but a larger, better file also does."],
    ],
    explain: "Episode 9: the weights are not all the memory. The KV cache (Episode 6) and working buffers need the 1 to 2 GB left over.",
  },
  {
    id: "case2-q03", concept: "What “original” means", fromEpisode: 8, source: case2Quant, asOf: forumReadOn, format: "numeric",
    quote: ["Model | Original size | Quantized size (Q4_K_M)", "8B | 32.1 GB | 4.9 GB"],
    ask: "The same page lists Q4_K_M at 4.8944 bits per weight. About how many bits per weight does the original file use?",
    answer: 32, tolerance: 1, unit: "bits",
    explain: `4.8944 × 32.1 ÷ 4.9 ≈ ${caseFile2OriginalBpw.toFixed(1)}: 32-bit floats, 4 bytes a weight. Episode 8: the file you download to run is usually 16-bit or smaller; 32-bit is a working copy.`,
  },
  {
    id: "case2-q04", concept: "Why smaller is faster", fromEpisode: 9, source: case2Quant, asOf: forumReadOn, format: "choice",
    quote: ["F16 | 16.0005 | 14.96 | 923.49 ±0.53 | 29.17 ±0.04", "Q4_K_M | 4.8944 | 4.58 | 821.81 ±21.44 | 71.93 ±1.52"],
    ask: "Columns: bits per weight, GiB, prompt tokens/s, generated tokens/s. Generation is about 2.5 times faster at Q4_K_M, yet prompt speed barely moves. Why?",
    answer: "bandwidth",
    options: [
      ["bandwidth", "Each generated token reads every weight; prompt tokens are handled together, limited by calculation", "Right: generation is limited by memory bandwidth, the prompt by arithmetic."],
      ["quality", "Q4_K_M writes shorter answers", "No: both rows generate the same 128 tokens."],
      ["noise", "The difference is measurement noise", "No: the ± values are tiny next to 29 against 72."],
      ["cpu", "Quantised files switch the work to the processor", "No: both rows ran the same way."],
    ],
    explain: "Episode 9: tokens per second ≤ bandwidth ÷ bytes read per token. A 3.3 times smaller file is read faster; the prompt is a big batch of arithmetic, which shrinking barely helps.",
  },
  {
    id: "case2-q05", concept: "Measuring the loss", fromEpisode: 8, source: case2Quant, asOf: forumReadOn, format: "multiSelect",
    quote: ["accuracy loss which is usually measured in Perplexity (ppl) and/or Kullback–Leibler Divergence (kld). This can be minimized by using a suitable imatrix file."],
    ask: "Select the two that measure how much quality was lost.",
    answer: ["ppl", "kld"],
    options: [
      ["ppl", "Perplexity", "Yes: Episode 5, how surprised the model is by real text."],
      ["kld", "KL divergence", "Yes: Episode 7, how far the new probabilities drift from the original's."],
      ["imatrix", "The imatrix", "No: it reduces the loss; it does not measure it (Episode 8)."],
      ["bpw", "Bits per weight", "No: that measures size, not quality."],
    ],
    explain: "Perplexity (Episode 5) measures surprise on real text; KL divergence (Episode 7) compares the quantised model's probabilities with the original's, token by token. The imatrix (Episode 8) is how you lose less.",
  },
];

/** Case file 2. */
export const caseFile2 = forumCaseFile({
  id: "case2", number: 2, title: "Files and sizes",
  blurb: "Five questions on real GGUF file lists and the quantisation tool's own tables.",
  cases: caseFile2Cases,
  sheet: {
    lines: [
      { parts: [{ text: "bits per weight = bytes × 8 ÷ parameters", tone: "amber" }], note: "Use the card's parameter count." },
      { parts: [{ text: "file ≤ memory − 1 to 2 GB", tone: "teal" }], note: "Leave room for the KV cache and buffers." },
      { parts: [{ text: "smaller file → faster generation", tone: "teal" }], note: "Bandwidth limits generation; arithmetic limits the prompt." },
      { parts: [{ text: "GB is 10⁹ bytes; GiB is 2³⁰", tone: "plum" }], note: "Tables mix them; GiB is about 7% bigger." },
      { parts: [{ text: "loss: perplexity, KL divergence", tone: "ember" }], note: "The imatrix lowers the loss." },
      { parts: [{ text: "read the ± column", tone: "lime" }], note: "Is the difference bigger than the noise?" },
    ],
    terms: [
      { term: "Bits per weight", definition: "The average storage per weight, including shared scales." },
      { term: "Q4_K_M", definition: "A 4-bit K-quant, just under 5 bits a weight; the common default." },
      { term: "Memory bandwidth", definition: "How many GB per second the memory can deliver." },
      { term: "GiB", definition: "2³⁰ bytes, about 1.074 GB." },
      { term: "Perplexity", definition: "How surprised a model is by real text; lower is better." },
      { term: "KL divergence", definition: "How far one probability list is from another." },
    ],
  },
});
