/**
 * questions.js — episode 4 finale, questions 1 to 10: attention score,
 * attention weight, weighted sum, RoPE angle, causal mask, Q/K/V roles,
 * residual, why √d, head size and the order of a block.
 */

import { formatFixed } from "../../domain/format.js";

const ep04QV = (rng) => [rng.int(-20, 20) / 10, rng.int(-20, 20) / 10];
const ep04QS = (v) => `[${v.map((x) => formatFixed(x, 1)).join(", ")}]`;

/** Question 1. An attention score. */
export function ep04Q01(rng) {
  const q = ep04QV(rng);
  const k = ep04QV(rng);
  const dot = q[0] * k[0] + q[1] * k[1];
  const s = dot / Math.SQRT2;
  return {
    id: "ep04-q01", concept: "An attention score", fromEpisode: 4, format: "numeric",
    prompt: `In a head with 2 numbers per query, q = ${ep04QS(q)} and k = ${ep04QS(k)}. What is the attention score q · k ÷ √d, to two decimals?`,
    answer: Number(s.toFixed(2)), tolerance: 0.011, unit: "",
    picture: { kind: "table", title: "One head, d = 2", header: ["", "1st", "2nd"], rows: [["q", ...q.map((v) => formatFixed(v, 1))], ["k", ...k.map((v) => formatFixed(v, 1))]] },
    explain: `q · k = ${formatFixed(q[0], 1)} × ${formatFixed(k[0], 1)} + ${formatFixed(q[1], 1)} × ${formatFixed(k[1], 1)} = ${formatFixed(dot, 2)}; ÷ √2 = ${formatFixed(s, 3)}.`,
  };
}

/** Question 2. An attention weight from scores. */
export function ep04Q02(rng) {
  const s = [0, 1, 2].map(() => rng.int(-20, 30) / 10);
  const e = s.map(Math.exp);
  const t = e.reduce((a, b) => a + b, 0);
  const k = rng.int(0, 2);
  return {
    id: "ep04-q02", concept: "Attention weights", fromEpisode: 4, format: "numeric",
    prompt: `A token's scores against three earlier tokens are ${s.map((x) => formatFixed(x, 1)).join(", ")}. What attention weight goes to token ${k + 1}, to two decimals?`,
    answer: Number((e[k] / t).toFixed(2)), tolerance: 0.011, unit: "",
    picture: { kind: "vector", title: "Scores", values: s, places: 1, labels: ["token 1", "token 2", "token 3"] },
    explain: `Softmax: e^score = ${e.map((x) => formatFixed(x, 3)).join(", ")}; ${formatFixed(e[k], 3)} ÷ ${formatFixed(t, 3)} = ${formatFixed(e[k] / t, 3)}.`,
  };
}

/** Question 3. The weighted sum of values. */
export function ep04Q03(rng) {
  const w = rng.int(10, 90) / 100;
  const v1 = ep04QV(rng);
  const v2 = ep04QV(rng);
  const c = rng.int(0, 1);
  const z = w * v1[c] + (1 - w) * v2[c];
  return {
    id: "ep04-q03", concept: "Gathering values", fromEpisode: 4, format: "numeric",
    prompt: `A head gives weight ${formatFixed(w, 2)} to a token with value ${ep04QS(v1)} and ${formatFixed(1 - w, 2)} to one with value ${ep04QS(v2)}. What is number ${c + 1} of its output, to two decimals?`,
    answer: Number(z.toFixed(2)), tolerance: 0.011, unit: "",
    explain: `${formatFixed(w, 2)} × ${formatFixed(v1[c], 1)} + ${formatFixed(1 - w, 2)} × ${formatFixed(v2[c], 1)} = ${formatFixed(z, 3)}.`,
  };
}

/** Question 4. The RoPE angle for a position. */
export function ep04Q04(rng) {
  const step = rng.pick([10, 15, 30, 45]);
  const pos = rng.int(2, 9);
  return {
    id: "ep04-q04", concept: "RoPE", fromEpisode: 4, format: "numeric",
    prompt: `RoPE turns a pair by ${step}° per position, counting the first token as position 0. By how many degrees is the key of the token at position ${pos} turned?`,
    answer: step * pos, tolerance: 0, unit: "°",
    explain: `${step}° × ${pos} = ${step * pos}°.`,
  };
}

/** Question 5. What the causal mask does. */
export function ep04Q05(rng) {
  return {
    id: "ep04-q05", concept: "The causal mask", fromEpisode: 4, format: "choice",
    prompt: "In a decoder-only model, what does the causal mask do?", answer: "back",
    options: rng.shuffle([
      { id: "back", text: "It lets each token attend only to itself and earlier tokens.", why: "Right: no token may see what comes after it." },
      { id: "rare", text: "It hides rare tokens from attention.", why: "Wrong: it is about position, not frequency." },
      { id: "pad", text: "It removes the full stops.", why: "Wrong: every earlier token, punctuation included, can be seen." },
      { id: "first", text: "It makes every token attend to the first token.", why: "Wrong: weights come from scores, not a rule." },
    ]),
    explain: "Predicting the next token would be trivial if the model could see it; the mask hides every later position.",
  };
}

/** Question 6. Two true statements about queries, keys and values. */
export function ep04Q06(rng) {
  const right = rng.shuffle([["qk", "A score compares one token's query with another token's key."], ["v", "What a token passes on is its value, weighted by attention."], ["mm", "Queries, keys and values are made by multiplying a token's vector by weight matrices."]]).slice(0, 2);
  const wrong = rng.shuffle([["vv", "Scores compare two values.", "Scores compare a query with a key."], ["fixed", "Every head uses the same query matrix.", "Each head has its own matrices."], ["sum", "The weights of one token's attention add up to the number of tokens.", "They add up to 1."]]);
  return {
    id: "ep04-q06", concept: "Queries, keys and values", fromEpisode: 4, format: "multiSelect",
    prompt: "Select the two true statements.", answer: right.map(([id]) => id),
    options: rng.shuffle([...right.map(([id, text]) => ({ id, text, why: "True." })), ...wrong.map(([id, text, why]) => ({ id, text, why: `False: ${why}` }))]),
    explain: right.map(([, t]) => t).join(" "),
  };
}

/** Question 7. The residual connection. */
export function ep04Q07(rng) {
  const x = rng.int(-20, 20) / 10;
  const a = rng.int(-20, 20) / 10;
  return {
    id: "ep04-q07", concept: "The residual stream", fromEpisode: 4, format: "numeric",
    prompt: `A number in a token's vector is ${formatFixed(x, 1)}; attention's output for that number is ${formatFixed(a, 1)}. What is it after the residual connection?`,
    answer: Number((x + a).toFixed(1)), tolerance: 0.001, unit: "",
    explain: `The output is added, not swapped in: ${formatFixed(x, 1)} + ${formatFixed(a, 1)} = ${formatFixed(x + a, 1)}.`,
  };
}

/** Question 8. Why divide by √d. */
export function ep04Q08(rng) {
  return {
    id: "ep04-q08", concept: "Scaling scores", fromEpisode: 4, format: "choice",
    prompt: "Why are attention scores divided by √d?", answer: "size",
    options: rng.shuffle([
      { id: "size", text: "Dot products grow with the number of dimensions; dividing keeps scores in a range softmax handles well.", why: "Right: without it, long vectors give huge scores and attention turns all-or-nothing." },
      { id: "prob", text: "To turn the scores into probabilities.", why: "Wrong: that is softmax's job." },
      { id: "neg", text: "To remove negative scores.", why: "Wrong: dividing by a positive number keeps every sign." },
      { id: "pos", text: "To tell the model where each token stands.", why: "Wrong: that is RoPE." },
    ]),
    explain: "The scale keeps scores comparable whatever the vector size, so softmax does not saturate.",
  };
}

/** Question 9. Numbers per head. */
export function ep04Q09(rng) {
  const [dm, h] = rng.pick([[4096, 32], [5120, 40], [2048, 16], [8192, 64], [4, 2]]);
  return {
    id: "ep04-q09", concept: "Multi-head attention", fromEpisode: 4, format: "numeric",
    prompt: `A model's vectors have ${dm} numbers, split evenly across ${h} attention heads. How many numbers does each head's query have?`,
    answer: dm / h, tolerance: 0, unit: "",
    explain: `${dm} ÷ ${h} = ${dm / h}.`,
  };
}

/** Question 10. The order of one block. */
export function ep04Q10(rng) {
  const items = [
    { id: "n1", text: "RMSNorm" }, { id: "att", text: "Attention" }, { id: "add1", text: "Add to the residual stream" },
    { id: "n2", text: "RMSNorm again" }, { id: "mlp", text: "MLP" }, { id: "add2", text: "Add to the residual stream again" },
  ];
  return {
    id: "ep04-q10", concept: "One transformer block", fromEpisode: 4, format: "order",
    prompt: "Put the steps of one transformer block in order.", items: rng.shuffle(items), answer: items.map((i) => i.id),
    explain: "Normalise, attend, add; normalise, MLP, add.",
  };
}
