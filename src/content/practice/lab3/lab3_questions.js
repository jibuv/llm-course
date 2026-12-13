/**
 * lab3_questions.js — Exercise 3's check: LoRA sizes, one entry of B × A,
 * merging, why B starts at zero, overfitting and QLoRA.
 */

import { formatFixed, formatThousands } from "../../../domain/format.js";

/** Question 1. LoRA size. */
export function lab3Q01(rng) {
  const d = rng.pick([1024, 2048, 3072, 4096, 5120]);
  const r = rng.pick([4, 8, 16, 32, 64]);
  return {
    id: "lab3-q01", concept: "LoRA's size", fromEpisode: 7, format: "numeric",
    prompt: `A rank-${r} LoRA on a ${formatThousands(d)} × ${formatThousands(d)} matrix. How many numbers do B and A hold together?`,
    answer: 2 * d * r, tolerance: 0, unit: "numbers",
    explain: `B: ${formatThousands(d)} × ${r}; A: ${r} × ${formatThousands(d)}. Together 2 × ${formatThousands(d)} × ${r} = ${formatThousands(2 * d * r)}.`,
  };
}

/** Question 2. LoRA's share of the matrix. */
export function lab3Q02(rng) {
  const d = rng.pick([1024, 2048, 4096]);
  const r = rng.pick([8, 16, 32]);
  const pct = (100 * 2 * r) / d;
  return {
    id: "lab3-q02", concept: "LoRA's share", fromEpisode: 7, format: "numeric",
    prompt: `What percentage of a ${formatThousands(d)} × ${formatThousands(d)} matrix's numbers does a rank-${r} LoRA train? Two decimals.`,
    answer: Number(pct.toFixed(2)), tolerance: 0.006, unit: "%",
    explain: `2 × ${formatThousands(d)} × ${r} ÷ (${formatThousands(d)} × ${formatThousands(d)}) = 2 × ${r} ÷ ${formatThousands(d)} = ${formatFixed(pct, 3)}%.`,
  };
}

/** Question 3. One entry of B × A. */
export function lab3Q03(rng) {
  const b = rng.int(-150, 150) / 100;
  const a = rng.int(-150, 150) / 100;
  return {
    id: "lab3-q03", concept: "B × A", fromEpisode: 7, format: "numeric",
    prompt: `In a rank-1 LoRA, B₂ = ${formatFixed(b, 2)} and A₃ = ${formatFixed(a, 2)}. What is entry (2, 3) of B × A, to four decimals?`,
    answer: Number((a * b).toFixed(4)), tolerance: 0.00006, unit: "",
    explain: `Each entry of B × A is one product: B₂ × A₃ = ${formatFixed(b, 2)} × ${formatFixed(a, 2)} = ${formatFixed(a * b, 4)}.`,
  };
}

/** Question 4. A merged weight. */
export function lab3Q04(rng) {
  const w = rng.int(-200, 200) / 100;
  const b = rng.int(-100, 100) / 100;
  const a = rng.int(-100, 100) / 100;
  const merged = w + b * a;
  return {
    id: "lab3-q04", concept: "Merging a LoRA", fromEpisode: 7, format: "numeric",
    prompt: `A frozen weight is ${formatFixed(w, 2)}. The rank-1 LoRA's B number for its row is ${formatFixed(b, 2)} and A number for its column is ${formatFixed(a, 2)}. What is the merged weight, to four decimals?`,
    answer: Number(merged.toFixed(4)), tolerance: 0.00006, unit: "",
    explain: `W′ = W + B × A = ${formatFixed(w, 2)} + ${formatFixed(b, 2)} × ${formatFixed(a, 2)} = ${formatFixed(merged, 4)}.`,
  };
}

/** Question 5. Why B starts at zero. */
export function lab3Q05(rng) {
  return {
    id: "lab3-q05", concept: "LoRA's start", fromEpisode: 7, format: "choice",
    prompt: "Why is B set to zeros when a LoRA starts training?", answer: "same",
    options: rng.shuffle([
      { id: "same", text: "So B × A is zero and the model starts exactly as it was.", why: "Right: training grows the change from nothing." },
      { id: "fast", text: "Zeros make training faster.", why: "Wrong: they set the starting point, not the speed." },
      { id: "memory", text: "Zeros take less memory.", why: "Wrong: a zero takes as much room as any number." },
      { id: "both", text: "Both B and A must start at zero.", why: "Wrong: if both were zero, neither would get a gradient; A starts random." },
    ]),
    explain: "With B = 0, B × A = 0 and W′ = W. A starts random so that B gets a useful gradient from the first step.",
  };
}

/** Question 6. Overfitting. */
export function lab3Q06(rng) {
  return {
    id: "lab3-q06", concept: "Overfitting", fromEpisode: 7, format: "choice",
    prompt: "A LoRA trained hard on 20 examples aces those 20, but other prompts now get odd answers. What is the best fix?", answer: "mix",
    options: rng.shuffle([
      { id: "mix", text: "Train for fewer steps on more varied data, and test on prompts kept out of training.", why: "Right: that is how overfitting is caught and avoided." },
      { id: "more", text: "Train longer on the same 20.", why: "Wrong: that fits them even more tightly." },
      { id: "rank", text: "Raise the rank so it can learn more.", why: "Wrong: more capacity makes it easier to memorise." },
      { id: "merge", text: "Merge it into the model.", why: "Wrong: merging keeps the same behaviour." },
    ]),
    explain: "Overfitting shows on data the model did not see. Fewer steps, more varied data and a held-out test set guard against it.",
  };
}

/** Question 7. QLoRA. */
export function lab3Q07(rng) {
  return {
    id: "lab3-q07", concept: "QLoRA", fromEpisode: 7, format: "choice",
    prompt: "How does QLoRA differ from a plain LoRA?", answer: "base",
    options: rng.shuffle([
      { id: "base", text: "The frozen base model is stored in 4-bit numbers; B and A train as usual.", why: "Right: it saves memory on the part that does not train." },
      { id: "ab", text: "B and A are stored in 4 bits.", why: "Wrong: the small trained matrices stay in higher precision." },
      { id: "rank", text: "It always uses rank 4.", why: "Wrong: the rank is chosen as for any LoRA." },
      { id: "nobase", text: "It needs no base model.", why: "Wrong: a LoRA is always added to a base model." },
    ]),
    explain: "QLoRA quantises the frozen base to 4 bits to save memory, and trains the LoRA beside it in higher precision.",
  };
}
