/**
 * more.js — episode 6's "More info" texts (the Scroll): the context window,
 * truncation, the KV cache, the cost of attention, cache sizes, prompt
 * processing against generation, chat templates and base against instruct
 * models, worked with the page's own numbers. Keyed by scene id, then beat index.
 */

import { bibleFigures } from "../bible/figures.js";
import { formatThousands } from "../../domain/format.js";
import { sceneN, scenePct } from "../shared/scene_draw.js";
import { ep06F, ep06Tiny, ep06Window } from "./ep06_world.js";

const ep06mLongest = Math.max(...ep06Tiny.corpus.map((c) => c.split(" ").length));
const ep06mBpe = bibleFigures.ep02.bpe.prompt_tokens.length;
const ep06mWords = ep06Tiny.prompt.split(" ").length;
const ep06mTrunc = ep06F.truncation;
const ep06mKV = ep06F.kv;
const ep06mTyp = ep06mKV.typical;
const ep06mCost = ep06F.attention_cost.rows;
const ep06mA = ep06mCost[3];
const ep06mB = ep06mCost[4];
const ep06mSp = ep06F.speed;
const ep06mBytes = 2 * ep06mTyp.layers * ep06mTyp.kv_heads * ep06mTyp.head_dim * ep06mTyp.kv_bytes;
const ep06mN = (n) => formatThousands(n);

/** More info for episode 6, by scene id and beat index. */
export const ep06More = {
  "ep06-s1": {
    1: {
      title: "Why the window is so short",
      text: [
        `Tiny's longest training sentence has ${ep06mLongest} tokens. To learn, it read at most the first ${ep06Window} and predicted the one after, so it has never seen a position beyond ${ep06Window - 1} (counting from 0).`,
        "Positions it has never trained on would give turning angles it has never learned to use, so its answers there would be unreliable. A model's window is the longest text it was trained to handle.",
      ],
    },
  },
  "ep06-s2": {
    1: {
      title: "Counting in tokens",
      text: [
        `A window is measured in tokens, the pieces from the Splitter, not in words. The prompt is ${ep06mWords} words, but cut by BPE it was ${ep06mBpe} tokens.`,
        "Rare words, names, numbers and code split into many tokens, so the same page can take very different numbers of tokens. Everything counts against the window: instructions, earlier messages, pasted documents and the reply being written.",
      ],
    },
  },
  "ep06-s3": {
    1: {
      title: "Why Tiny switches to dog",
      text: [
        `With "${ep06mTrunc[3].text}" left, the text starts in the middle of a sentence. Tiny never saw a sentence begin like that, and its final the now sits near the start, where in training a the was always followed by cat or dog.`,
        `So it answers ${ep06mTrunc[3].top.map((t) => `${t.token} ${scenePct(t.prob)}`).join(", ")}. No error appears: the model simply works with what is left, which is why truncation is dangerous.`,
      ],
    },
  },
  "ep06-d1": {
    1: `The window always keeps the most recent tokens, because the next token follows on from the end of the text. With 8 tokens and room for ${ep06Window}, the first ${8 - ep06Window} are dropped. If an instruction was in those first tokens, the model never sees it.`,
  },
  "ep06-s4": {
    0: {
      title: "Why old keys and values never change",
      text: [
        "Thanks to the causal mask, a token only ever looks back. Adding a new token at the end cannot change what an earlier token saw, so its key and value stay exactly as they were.",
        "So there is no need to work them out again for every new token. They are stored once and reused: that store is the KV cache.",
      ],
    },
    1: {
      title: "Counting Tiny's cache",
      text: [
        `Each of Tiny's ${ep06Tiny.heads} heads keeps a key of ${ep06Tiny.d_head} numbers and a value of ${ep06Tiny.d_head} numbers for every token: ${ep06Tiny.heads} × (${ep06Tiny.d_head} + ${ep06Tiny.d_head}) = ${ep06mKV.tiny_per_token} numbers a token.`,
        `For the ${ep06mWords}-token prompt: ${ep06mWords} × ${ep06mKV.tiny_per_token} = ${ep06mKV.tiny_prompt}. Each new token adds its own ${ep06mKV.tiny_per_token} and reads the rest from the cache.`,
      ],
    },
  },
  "ep06-s5": {
    0: {
      title: "Adding 1 + 2 + … + n quickly",
      text: [
        `Token 1 is scored against 1 key, token 2 against 2, and so on. For ${ep06mCost[0].tokens} tokens: 1 + 2 + 3 + 4 + 5 = ${ep06mCost[0].scores}.`,
        "A quick way to add 1 + 2 + … + n: write the sum forwards and backwards and add the pairs. Every pair makes n + 1, and there are n pairs, so twice the sum is n(n + 1). Halve it: n(n + 1) ÷ 2. For 5: 5 × 6 ÷ 2 = 15.",
      ],
    },
    1: `n(n + 1) ÷ 2 is close to n² ÷ 2 for large n, so the work grows with the square of the length: ${ep06mN(ep06mA.tokens)} tokens need ${ep06mN(ep06mA.scores)} scores. With the KV cache, each new token while writing needs only n scores; it is reading a long prompt that costs n² ÷ 2.`,
  },
  "ep06-d2": {
    1: {
      title: "Double the length, four times the work",
      text: [
        `${ep06mN(ep06mB.tokens)} × ${ep06mN(ep06mB.tokens + 1)} ÷ 2 = ${ep06mN(ep06mB.scores)}, and ${ep06mN(ep06mA.tokens)} × ${ep06mN(ep06mA.tokens + 1)} ÷ 2 = ${ep06mN(ep06mA.scores)}.`,
        `Divide: ${ep06mN(ep06mB.scores)} ÷ ${ep06mN(ep06mA.scores)} ≈ ${sceneN(ep06mB.scores / ep06mA.scores, 2)}. Doubling n multiplies n² by 2 × 2 = 4.`,
      ],
    },
  },
  "ep06-s6": {
    0: {
      title: "Bytes per token, worked",
      text: [
        `Illustration, as of ${ep06F.chat.as_of}, for a typical 8B model. For each token, every one of its ${ep06mTyp.layers} floors stores a key and a value (the 2), for each of its ${ep06mTyp.kv_heads} key-value heads, each ${ep06mTyp.head_dim} numbers long, and each number takes ${ep06mTyp.kv_bytes} bytes.`,
        `2 × ${ep06mTyp.layers} × ${ep06mTyp.kv_heads} × ${ep06mTyp.head_dim} × ${ep06mTyp.kv_bytes} = ${ep06mN(ep06mBytes)} bytes. 1 KiB is 1,024 bytes, so that is ${ep06mN(ep06mBytes / 1024)} KiB a token.`,
      ],
    },
    1: `1 GiB is 1,024 × 1,024 × 1,024 = 1,073,741,824 bytes. ${ep06mN(ep06mKV.by_context[1].tokens)} tokens × ${ep06mN(ep06mBytes)} bytes = ${ep06mN(ep06mKV.by_context[1].tokens * ep06mBytes)} bytes, exactly ${sceneN(ep06mKV.by_context[1].gib, 1)} GiB. ${ep06mN(ep06mKV.by_context[3].tokens)} tokens is ${ep06mKV.by_context[3].tokens / ep06mKV.by_context[1].tokens} times as many, so ${ep06mKV.by_context[3].tokens / ep06mKV.by_context[1].tokens} times as much: ${sceneN(ep06mKV.by_context[3].gib, 1)} GiB. The cache grows in step with the length.`,
    2: {
      title: "Grouped-query attention",
      text: [
        `The model has ${ep06mTyp.query_heads} query heads. If each had its own key and value head, the cache would need ${ep06mTyp.query_heads} of each. With GQA, groups of ${ep06mTyp.query_heads / ep06mTyp.kv_heads} query heads share one key head and one value head, so only ${ep06mTyp.kv_heads} are stored.`,
        `${ep06mTyp.query_heads} ÷ ${ep06mTyp.kv_heads} = ${ep06mTyp.query_heads / ep06mTyp.kv_heads}: a cache four times smaller, with only a small loss in quality.`,
      ],
    },
  },
  "ep06-s7": {
    0: {
      title: "Why reading is fast",
      text: [
        "Every prompt token is already known, so all of them can be pushed through the floors together, in parallel; the causal mask keeps each one from seeing ahead. Computers are very good at doing many identical sums at once.",
        `So ${ep06mN(ep06mSp.prompt_tokens)} tokens ÷ ${ep06mN(ep06mSp.speeds.prompt_tokens_per_s)} tokens a second = ${sceneN(ep06mSp.time_to_first_token_s, 1)} seconds before the first word appears: the time to first token. Illustration, as of ${ep06mSp.as_of}.`,
      ],
    },
    1: "Writing is different: token 2 of the reply cannot be worked out until token 1 is known, because it depends on it. So the reply comes one token at a time, each a full pass through the model. That is why a long reply takes much longer than reading a long prompt.",
  },
  "ep06-s8": {
    0: {
      title: "Special tokens",
      text: [
        "A model only ever continues one long text. To hold a conversation, the program joins the messages into that text and marks where each one starts and ends.",
        "The markers are special tokens: entries in the vocabulary that never appear in ordinary writing, so they cannot be confused with a message's own words. Each model family uses its own markers, and that layout is its chat template.",
      ],
    },
  },
  "ep06-s9": {
    1: "Training on thousands of conversations in its template teaches the model what usually follows the assistant's marker: a helpful reply, then the end marker. So the markers work like a cue. Without them, an instruct model loses its cue and behaves more like a base model.",
  },
  "ep06-s10": {
    1: "The window holds the prompt and the reply together, so a prompt that fills it leaves no room to answer. Putting the rules first and the question last helps the model connect them, and counting in tokens rather than words avoids surprises.",
  },
};
