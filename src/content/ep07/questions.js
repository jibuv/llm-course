/**
 * questions.js — episode 7 finale, questions 1 to 10: LoRA size, KL, soft
 * loss, who writes and who grades, overfitting, merges, QLoRA, OPD, abliteration.
 */

import { formatFixed, formatThousands } from "../../domain/format.js";

/** Question 1. LoRA's trainable numbers for one matrix. */
export function ep07Q01(rng) {
  const d = rng.pick([1024, 2048, 4096, 5120]);
  const r = rng.pick([4, 8, 16, 32, 64]);
  return {
    id: "ep07-q01", concept: "LoRA's size", fromEpisode: 7, format: "numeric",
    prompt: `A LoRA of rank ${r} is added to a ${formatThousands(d)} × ${formatThousands(d)} matrix. How many numbers does it train (B and A together)?`,
    answer: 2 * d * r, tolerance: 0, unit: "numbers",
    explain: `B is ${formatThousands(d)} × ${r} and A is ${r} × ${formatThousands(d)}: 2 × ${formatThousands(d)} × ${r} = ${formatThousands(2 * d * r)}, against ${formatThousands(d * d)} for the full matrix.`,
  };
}

/** Question 2. LoRA as a share of the full matrix. */
export function ep07Q02(rng) {
  const d = rng.pick([2048, 4096, 8192]);
  const r = rng.pick([8, 16, 32]);
  const pct = (100 * 2 * d * r) / (d * d);
  return {
    id: "ep07-q02", concept: "LoRA's share", fromEpisode: 7, format: "numeric",
    prompt: `What percentage of a ${formatThousands(d)} × ${formatThousands(d)} matrix's numbers does a rank-${r} LoRA train? Give two decimals.`,
    answer: Number(pct.toFixed(2)), tolerance: 0.006, unit: "%",
    explain: `2 × ${formatThousands(d)} × ${r} ÷ (${formatThousands(d)} × ${formatThousands(d)}) = 2 × ${r} ÷ ${formatThousands(d)} = ${formatFixed(pct, 3)}%.`,
  };
}

/** Question 3. One term of a KL divergence. */
export function ep07Q03(rng) {
  const p = rng.int(20, 80) / 100;
  const q = rng.int(10, 90) / 100;
  const t = p * Math.log(p / q);
  return {
    id: "ep07-q03", concept: "KL divergence", fromEpisode: 7, format: "numeric",
    prompt: `The original model gives a token ${formatFixed(p, 2)}; the fine-tuned one gives it ${formatFixed(q, 2)}. What is this token's term p ln(p ÷ q) in KL(original ‖ fine-tuned), to three decimals?`,
    answer: Number(t.toFixed(3)), tolerance: 0.0015, unit: "",
    picture: { kind: "bars", title: "One token's probability", max: 1, rows: [{ label: "original p", value: p, text: formatFixed(p, 2) }, { label: "fine-tuned q", value: q, text: formatFixed(q, 2), tone: "sky" }] },
    explain: `${formatFixed(p, 2)} × ln(${formatFixed(p, 2)} ÷ ${formatFixed(q, 2)}) = ${formatFixed(p, 2)} × ${formatFixed(Math.log(p / q), 4)} = ${formatFixed(t, 4)}.`,
  };
}

/** Question 4. Soft-label loss from entropy and KL. */
export function ep07Q04(rng) {
  const h = rng.int(20, 150) / 100;
  const kl = rng.int(1, 60) / 100;
  return {
    id: "ep07-q04", concept: "Soft labels", fromEpisode: 7, format: "numeric",
    prompt: `A teacher's probability list has entropy ${formatFixed(h, 2)}. A student's KL divergence from it is ${formatFixed(kl, 2)}. What is the student's soft-label loss?`,
    answer: Number((h + kl).toFixed(2)), tolerance: 0.006, unit: "",
    explain: `Soft-label loss = entropy + KL = ${formatFixed(h, 2)} + ${formatFixed(kl, 2)} = ${formatFixed(h + kl, 2)}.`,
  };
}

const ep07Q05Rows = [
  ["SFT", "People write the answers; the model is graded on those answers."],
  ["OPD", "The student writes; a teacher grades every token it wrote."],
  ["distill", "A teacher writes (or gives probabilities); the student copies it."],
  ["rlhf", "The model writes; a reward model built from people's rankings grades it."],
  ["pre", "The world's text; graded on its next token."],
];

/** Question 5. Who writes, who grades. */
export function ep07Q05(rng) {
  const [id, text] = rng.pick(ep07Q05Rows);
  const names = { SFT: "SFT", OPD: "On-policy distillation (OPD)", distill: "Distillation", rlhf: "RLHF", pre: "Pre-training" };
  return {
    id: "ep07-q05", concept: "Who writes, who grades", fromEpisode: 7, format: "choice",
    prompt: `${text} Which method is this?`, answer: id,
    options: rng.shuffle(Object.keys(names).map((k) => ({ id: k, text: names[k], why: k === id ? "Right." : `No: ${ep07Q05Rows.find((r) => r[0] === k)[1]}` }))),
    explain: `${names[id]}: ${text}`,
  };
}

/** Question 6. Signs of overfitting. */
export function ep07Q06(rng) {
  return {
    id: "ep07-q06", concept: "Overfitting", fromEpisode: 7, format: "choice",
    prompt: "After a long fine-tune on a few examples, the training loss is very low. Which sign best shows the model has overfitted?", answer: "others",
    options: rng.shuffle([
      { id: "others", text: "It now answers unrelated prompts worse than before.", why: "Right: it learned the examples at the cost of what it knew." },
      { id: "loss", text: "The training loss is low.", why: "Wrong: low training loss is expected either way." },
      { id: "fast", text: "Training finished quickly.", why: "Wrong: speed says nothing about what was learned." },
      { id: "size", text: "The file got bigger.", why: "Wrong: a fine-tune does not change the model's size." },
    ]),
    explain: "Overfitting shows on data the model was not trained on; check prompts outside the training set.",
  };
}

/** Question 7. A linear merge. */
export function ep07Q07(rng) {
  const a = rng.int(-20, 20) / 10;
  const b = rng.int(-20, 20) / 10;
  const w = rng.pick([0.25, 0.5, 0.75]);
  const m = (1 - w) * a + w * b;
  return {
    id: "ep07-q07", concept: "Model merges", fromEpisode: 7, format: "numeric",
    prompt: `A weight is ${formatFixed(a, 1)} in model A and ${formatFixed(b, 1)} in model B. A linear merge takes ${1 - w} of A and ${w} of B. What is the merged weight, to two decimals?`,
    answer: Number(m.toFixed(2)), tolerance: 0.006, unit: "",
    picture: { kind: "line", title: "The weight in each model", min: -2, max: 2, ticks: [-2, -1, 0, 1, 2], places: 0, marks: [{ value: a, label: `A ${formatFixed(a, 1)}` }, { value: b, label: `B ${formatFixed(b, 1)}`, tone: "sky" }] },
    explain: `${1 - w} × ${formatFixed(a, 1)} + ${w} × ${formatFixed(b, 1)} = ${formatFixed(m, 3)}.`,
  };
}

/** Question 8. What QLoRA saves. */
export function ep07Q08(rng) {
  return {
    id: "ep07-q08", concept: "QLoRA", fromEpisode: 7, format: "choice",
    prompt: "What does QLoRA change compared with LoRA?", answer: "base",
    options: rng.shuffle([
      { id: "base", text: "The frozen base model is stored in 4-bit numbers, so fine-tuning needs much less memory.", why: "Right." },
      { id: "rank", text: "It always uses a higher rank.", why: "Wrong: rank is chosen separately." },
      { id: "all", text: "It trains every weight of the model.", why: "Wrong: like LoRA, only the small matrices train." },
      { id: "nodata", text: "It needs no training data.", why: "Wrong: it is still fine-tuning on data." },
    ]),
    explain: "QLoRA is LoRA on top of a base model held in 4-bit numbers.",
  };
}

/** Question 9. Distillation against OPD. */
export function ep07Q09(rng) {
  return {
    id: "ep07-q09", concept: "On-policy distillation", fromEpisode: 7, format: "choice",
    prompt: "What is the main difference between ordinary distillation and on-policy distillation?", answer: "who",
    options: rng.shuffle([
      { id: "who", text: "In on-policy distillation the student writes the text, and the teacher grades it token by token.", why: "Right: the student learns on its own mistakes." },
      { id: "size", text: "On-policy distillation needs a bigger student.", why: "Wrong: model sizes are a separate choice." },
      { id: "people", text: "On-policy distillation uses people to grade.", why: "Wrong: that is closer to RLHF." },
      { id: "none", text: "There is no difference.", why: "Wrong: who writes the text differs." },
    ]),
    explain: "Ordinary distillation trains on the teacher's text; on-policy distillation trains on the student's own text, graded by the teacher.",
  };
}

/** Question 10. What abliteration does. */
export function ep07Q10(rng) {
  return {
    id: "ep07-q10", concept: "Abliteration", fromEpisode: 7, format: "choice",
    prompt: "How is an abliterated model made?", answer: "edit",
    options: rng.shuffle([
      { id: "edit", text: "By editing the weights to remove the direction linked to refusing.", why: "Right: no training is needed." },
      { id: "train", text: "By fine-tuning on examples of refusals.", why: "Wrong: that would teach refusing." },
      { id: "prompt", text: "By adding a system prompt that forbids refusing.", why: "Wrong: the weights themselves are changed." },
      { id: "merge", text: "By merging two models.", why: "Wrong: that is a merge." },
    ]),
    explain: "Abliteration removes one direction from what the layers can write, here the refusal direction; it can cost a little elsewhere.",
  };
}
