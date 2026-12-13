/**
 * sheet.js — episode 8's cheat sheet and glossary terms.
 */

/** One line per fact. */
export const ep08CheatLines = [
  { parts: [{ text: "scale = largest |w| ÷ qmax", tone: "teal" }], note: "qmax = 7 at 4 bits, 127 at 8 bits. Integer = round(w ÷ scale)." },
  { parts: [{ text: "restored = integer × scale", tone: "amber" }], note: "Error at most half a step: scale ÷ 2." },
  { parts: [{ text: "bits per weight = bits + 16 ÷ block", tone: "amber" }], note: "The shared 16-bit scale spread over the block." },
  { parts: [{ text: "GB ≈ billions of parameters × bits per weight ÷ 8", tone: "lime" }], note: "8B: fp16 16 GB, Q8_0 8.5 GB, Q4_K_M 4.85 GB." },
  { parts: [{ text: "PTQ · QAT · QAD", tone: "plum" }], note: "Round once · train with rounding on · train to copy the original. Test your own prompts." },
  { parts: [{ text: "GGUF · safetensors · EXL2 · MLX", tone: "teal" }], note: "Run locally · share 16-bit · NVIDIA card · Apple silicon." },
];

/** Every glossary term introduced in episode 8. */
export const ep08GlossaryTerms = [
  { term: "Precision", definition: "How many bits each number is stored in, and so how finely it can be written." },
  { term: "fp16", definition: "16-bit floating-point numbers; a common precision for sharing models." },
  { term: "bf16", definition: "A 16-bit format with fp32's range and less precision; common in training." },
  { term: "Quantisation", definition: "Storing weights in fewer bits by rounding them to a grid of integers times a scale." },
  { term: "Bits per weight", definition: "The average storage per weight, including shared scales." },
  { term: "Q4, Q6, Q8", definition: "GGUF quantisation levels of about 4, 6 and 8 bits per weight." },
  { term: "K-quant", definition: "GGUF's family of block quantisations with scales inside scales, such as Q4_K_M." },
  { term: "Q4_K_M", definition: "A 4-bit K-quant, about 4.85 bits per weight; a common default." },
  { term: "imatrix", definition: "Importance matrix: measures which inputs are used most, so rounding keeps them most accurate." },
  { term: "PTQ", definition: "Post-training quantisation: rounding a finished model once." },
  { term: "QAT", definition: "Quantisation-aware training: training with rounding switched on." },
  { term: "QAD", definition: "Quantisation-aware distillation: training the rounded model to copy the original." },
  { term: "Fake quantisation", definition: "Running on rounded copies of weights while keeping full-precision ones to train." },
  { term: "Straight-through estimator", definition: "Treating rounding as slope 1 on the backward pass so gradients get through." },
  { term: "GGUF", definition: "A single-file format with weights, tokenizer and settings, usually quantised; runs on ordinary computers." },
  { term: "safetensors", definition: "A plain, safe file of weights, usually 16-bit; the usual way models are shared." },
  { term: "EXL2", definition: "A quantised format for NVIDIA graphics cards that allows any average bits per weight." },
  { term: "MLX", definition: "Apple's machine-learning framework and model format for Apple silicon." },
];

/** The six the one-page sheet shows. */
export const ep08SheetTerms = ep08GlossaryTerms.filter((t) => ["Quantisation", "Bits per weight", "Q4_K_M", "imatrix", "QAT", "GGUF"].includes(t.term));
