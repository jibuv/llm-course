/**
 * more_a.js — episode 4's "More info" texts, scenes 1 to 7 (the Tower up to
 * the score of on): the fuller explanation behind each page, with the page's
 * own numbers worked step by step. Keyed by scene id, then beat index.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneN } from "../shared/scene_draw.js";
import { ep04F, ep04Fw, ep04Tiny } from "./ep04_world.js";

const ep04mW = ep04F.worked_score;
const ep04mH2 = ep04Fw.heads[1];
const ep04mTyp = bibleFigures.ep06.kv.typical;
const ep04mP = (x) => (x < 0 ? `(${sceneN(x, 2)})` : sceneN(x, 2));
const ep04mV = (v) => `[${v.map((x) => sceneN(x, 2)).join(", ")}]`;
const ep04mDeg = ep04Tiny.rope_degrees;
const ep04mQ = ep04mW.q_before_rope;
const ep04mTheta = ep04mW.angle_q;
const ep04mCos = Math.cos((ep04mTheta * Math.PI) / 180);
const ep04mSin = Math.sin((ep04mTheta * Math.PI) / 180);
const ep04mOn = ep04mH2.k[3];
const ep04mP1 = ep04mW.q[0] * ep04mOn[0];
const ep04mP2 = ep04mW.q[1] * ep04mOn[1];
const ep04mGap = ep04mW.score - (ep04mP1 + ep04mP2) / ep04Fw.sqrt_d;

/** More info for scenes 1–7, by scene id and beat index. */
export const ep04MoreA = {
  "ep04-s1": {
    1: {
      title: "What is a floor?",
      text: [
        "A floor, also called a layer, is one round of work on every token. Each token's vector goes in, and a slightly better-informed vector comes out, ready for the floor above.",
        "Every floor does the same two jobs. First attention: each token looks back at the earlier tokens and gathers what it needs from them. Then the MLP from the Training Hall works on each token on its own, mixing what was gathered into its numbers.",
        `Tiny has one floor, so it has one chance to gather clues. A typical 8B model stacks ${ep04mTyp.layers} floors, each building on the one below.`,
      ],
    },
  },
  "ep04-s2": {
    0: {
      title: "Why the two thes look the same",
      text: [
        `Before the Tower, a token is only its embedding: a fixed row of numbers looked up in a table, one row per word. There is one row for the, so every the gets the same numbers, here ${ep04mV(ep04Fw.x[0])}.`,
        "So, on its own, the last the cannot tell whether it comes after \"sat on\" or starts a sentence. Yet the right next word depends entirely on that. It has to find out from the tokens before it.",
      ],
    },
    1: {
      title: "Attention in one picture",
      text: [
        "Picture each token asking the earlier tokens a question and listening to their answers, more closely to some than to others. The proportions come from numbers Tiny learned in training: nobody told it that sat matters.",
        "The steps follow in order: each token makes a query, a key and a value (scene 3); positions are marked with RoPE (scene 4); every pair gets a score (scene 6); softmax turns the scores into proportions (scene 8); and the values are mixed in those proportions (scene 9).",
      ],
    },
  },
  "ep04-s3": {
    0: {
      title: "Three matrices, three small vectors",
      text: [
        "Normalised means rescaled so the numbers have a typical size of 1; page 12.3 shows how.",
        `Each head then has three weight matrices of ${ep04Tiny.d_model} rows and ${ep04Tiny.d_head} columns. A row of ${ep04Tiny.d_model} numbers times such a matrix gives ${ep04Tiny.d_head} numbers. Doing it with the three matrices gives three small vectors: the query, the key and the value. All three matrices were learned in training.`,
      ],
    },
    1: {
      title: "A library search",
      text: [
        "Think of a library. The query is what you type into the search box. Each book's key is the label on its spine. The value is what is inside the book.",
        "You compare your search with every label, and take more from the books whose labels match best. Attention does exactly this with numbers: queries are compared with keys, and values are taken in proportion to how well they match.",
      ],
    },
    2: {
      title: "Multiplying a row by a matrix",
      text: [
        `To multiply a row of ${ep04mW.a_query.length} numbers by a matrix, make each answer from one column: multiply the row's numbers by that column's numbers, pair by pair, and add.`,
        `First column: ${ep04mW.a_query.map((a, i) => `${sceneN(a, 0)} × ${ep04mP(ep04mW.Wq[i][0])}`).join(" + ")} = ${sceneN(ep04mQ[0], 2)}.`,
        `Second column: ${ep04mW.a_query.map((a, i) => `${sceneN(a, 0)} × ${ep04mP(ep04mW.Wq[i][1])}`).join(" + ")} = ${sceneN(ep04mQ[1], 2)}.`,
        "Only the last number of the vector is not zero, so only the matrix's last row survives, doubled. That is the caption's \"twice the last row\".",
      ],
    },
  },
  "ep04-s4": {
    0: {
      title: "Why position has to be added",
      text: [
        "Attention compares vectors. Two identical vectors give identical scores, wherever they stand, so without help Tiny could not tell \"the cat sat\" from \"sat the cat\".",
        `RoPE, short for rotary position embedding, fixes this by turning each query and key by an angle that depends on its position: ${ep04mDeg}° × position. Position counts from 0, so the first token is not turned at all.`,
      ],
    },
    1: {
      title: "Turning a vector, worked",
      text: [
        "Turning a point (x, y) by an angle θ around the centre gives x′ = x cos θ − y sin θ and y′ = x sin θ + y cos θ. That is all the matrix of cos and sin means.",
        `For θ = ${ep04mTheta}°: cos ${ep04mTheta}° = ${sceneN(ep04mCos, 1)} and sin ${ep04mTheta}° ≈ ${sceneN(ep04mSin, 3)}.`,
        `x′ = (${sceneN(ep04mQ[0], 2)})(${sceneN(ep04mCos, 1)}) − (${sceneN(ep04mQ[1], 2)})(${sceneN(ep04mSin, 3)}) = ${sceneN(ep04mQ[0] * ep04mCos, 2)} + ${sceneN(-ep04mQ[1] * ep04mSin, 2)} = ${sceneN(ep04mW.q[0], 2)}`,
        `y′ = (${sceneN(ep04mQ[0], 2)})(${sceneN(ep04mSin, 3)}) + (${sceneN(ep04mQ[1], 2)})(${sceneN(ep04mCos, 1)}) = ${sceneN(ep04mQ[0] * ep04mSin, 2)} + ${sceneN(ep04mQ[1] * ep04mCos, 2)} = ${sceneN(ep04mW.q[1], 2)}`,
        "Turning changes the direction only, never the length.",
      ],
    },
    2: {
      title: "Why only the gap counts",
      text: [
        "A dot product depends on the two vectors' lengths and on the angle between them. Turn the query and the key by the same extra amount and the angle between them does not change, so neither does the score.",
        `With RoPE the query turns ${ep04mDeg}° × its position and the key ${ep04mDeg}° × its position, so the angle between them changes by ${ep04mDeg}° × the gap. In the table, one place apart scores ${sceneN(ep04Fw.rope_example[0].score, 3)} (cos ${ep04mDeg}°) at positions 1 and 0 or 4 and 3; four apart scores ${sceneN(ep04Fw.rope_example[2].score, 3)} (cos ${4 * ep04mDeg}°).`,
        "So attention can tell \"just before me\" from \"far back\", which is what language needs.",
      ],
    },
  },
  "ep04-d1": {
    1: `Position 3 × ${ep04mDeg}° = ${3 * ep04mDeg}°, a quarter turn. Positions count from 0, so the first token, at position 0, is not turned. The usual slips: 3° forgets the ${ep04mDeg}; ${4 * ep04mDeg}° is the turn of the last the, at position 4; ${ep04mDeg}° is position 1.`,
  },
  "ep04-s5": {
    0: {
      title: "What a dot product measures",
      text: [
        "A dot product multiplies two vectors number by number and adds the results. For example [1, 2] · [3, 1] = 1 × 3 + 2 × 1 = 5.",
        "It is large and positive when the two arrows point the same way, near zero when they are at right angles, and negative when they point opposite ways. So a query and a key that point alike score high: a good match.",
      ],
    },
    2: {
      title: "Why divide by √d?",
      text: [
        "A vector of d numbers gives a dot product that adds d products, so scores tend to grow as vectors get longer. Very large scores make softmax extremely sharp: nearly all the attention lands on one token, and training struggles.",
        `Dividing by √d keeps scores in a steady range whatever the size. Tiny's heads have d = ${ep04Tiny.d_head}, so ${sceneN(ep04mW.dot, 2)} ÷ √${ep04Tiny.d_head} = ${sceneN(ep04mW.dot, 2)} ÷ ${sceneN(ep04Fw.sqrt_d, 3)} = ${sceneN(ep04mW.score, 2)}. A typical 8B model uses d = ${ep04mTyp.head_dim}, and √${ep04mTyp.head_dim} ≈ ${sceneN(Math.sqrt(ep04mTyp.head_dim), 1)}.`,
      ],
    },
  },
  "ep04-d2": {
    1: {
      title: "The score of on, worked",
      text: [
        `${sceneN(ep04mW.q[0], 2)} × ${sceneN(ep04mOn[0], 2)} = ${sceneN(ep04mP1, 2)}. (${sceneN(ep04mW.q[1], 2)}) × (${sceneN(ep04mOn[1], 2)}) = ${sceneN(ep04mP2, 2)}: a minus times a minus is a plus.`,
        `Add: ${sceneN(ep04mP1 + ep04mP2, 2)}. Divide by √2 ≈ ${sceneN(ep04Fw.sqrt_d, 3)}: ${sceneN((ep04mP1 + ep04mP2) / ep04Fw.sqrt_d, 2)}.`,
        `On points roughly the same way as the query, but less closely than sat does. In softmax, a gap of ${sceneN(ep04mGap, 2)} in score becomes a factor of e^${sceneN(ep04mGap, 2)} ≈ ${sceneN(Math.exp(ep04mGap), 0)} in weight, which is why on gets so little.`,
      ],
    },
  },
};
