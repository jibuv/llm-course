/**
 * sheet.js — episode 7's cheat sheet and glossary terms.
 */

/** One line per fact. */
export const ep07CheatLines = [
  { parts: [{ text: "who writes the text · what it is graded against", tone: "amber" }], note: "Pre-training: the world · next token. SFT: people · their answer. RLHF: model · reward model. OPD: student · teacher per token." },
  { parts: [{ text: "LoRA: W′ = W + BA", tone: "plum" }], note: "Rank r: 2 × d × r numbers instead of d × d. QLoRA: the same on a 4-bit base." },
  { parts: [{ text: "KL(p ‖ q) = Σ pᵢ ln(pᵢ ÷ qᵢ)", tone: "teal" }], note: "Zero only when the lists match; measures drift." },
  { parts: [{ text: "soft-label loss = entropy + KL", tone: "teal" }], note: "Distillation on the teacher's whole probability list." },
  { parts: [{ text: "overfitting: training data fine, everything else worse", tone: "ember" }], note: "Check prompts you did not train on. SDFT reduces forgetting." },
  { parts: [{ text: "merge: mix weights · abliteration: delete a direction", tone: "lime" }], note: "No training needed; side effects likely." },
];

/** Every glossary term introduced in episode 7. */
export const ep07GlossaryTerms = [
  { term: "Pre-training", definition: "Training a model from scratch on vast amounts of text to predict the next token." },
  { term: "Fine-tuning", definition: "Further training of a trained model on chosen data." },
  { term: "SFT", definition: "Supervised fine-tuning: training on prompts with written answers." },
  { term: "SDFT", definition: "Self-distillation fine-tuning: the model rewrites the answers in its own words first, to forget less." },
  { term: "Distillation", definition: "Training a student model to copy a teacher model." },
  { term: "OPD", definition: "On-policy distillation: the student writes, the teacher grades each token." },
  { term: "OPSD", definition: "On-policy self-distillation: on-policy distillation with the model as its own teacher." },
  { term: "LoRA", definition: "Low-rank adaptation: learning a small change B × A beside frozen weights." },
  { term: "QLoRA", definition: "LoRA on a base model stored in 4-bit numbers." },
  { term: "Instruction tuning", definition: "SFT on instructions and answers in a chat template; makes an instruct model." },
  { term: "RLHF", definition: "Reinforcement learning from human feedback: train to please a reward model built from people's rankings." },
  { term: "Model merge", definition: "Combining models by mixing their weights directly." },
  { term: "Abliteration", definition: "Removing a direction, usually refusal, from a model's weights." },
  { term: "Overfitting", definition: "Learning the training data so closely that other inputs get worse." },
  { term: "KL divergence", definition: "Σ p ln(p ÷ q): how far one probability list is from another." },
];

/** The six the one-page sheet shows. */
export const ep07SheetTerms = ep07GlossaryTerms.filter((t) => ["SFT", "LoRA", "OPD", "RLHF", "Abliteration", "KL divergence"].includes(t.term));
