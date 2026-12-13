/**
 * ep11_more.js — episode 11's "More info" texts, keyed by scene id and beat
 * index (from 0). Every figure comes from bibleFigures; arithmetic is shown
 * with the page's own numbers.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneN, scenePct } from "../shared/scene_draw.js";

const ep11mF = bibleFigures.ep11;
const ep11mQ = ep11mF.cosine_worked.query;
const ep11mCat = ep11mF.cosine_worked.rows[0];
const ep11mDog = ep11mF.cosine_worked.rows[1];
const ep11mWords = bibleFigures.ep02.embeddings.vectors;
const ep11mDims = ["animal", "place", "action", "grammar"];
const ep11mProducts = ep11mQ.map((q, i) => q * ep11mCat.vector[i]);
const ep11mChunk4 = ep11mF.chunking.rows.find((r) => r.size === 4);
const ep11mGram = ep11mF.grammar;
const ep11mMat = ep11mGram.rows.find((r) => r.token === "mat");
const ep11mRug = ep11mGram.rows.find((r) => r.token === "rug");
const ep11mSpec = ep11mF.speculative;
const ep11mExp = ep11mF.expected;
const ep11mWin = ep11mF.window;
const ep11mF2 = (x) => sceneN(x, 2);
const ep11mF3 = (x) => sceneN(x, 3);
const ep11mVec = (v) => `[${v.map(ep11mF2).join(", ")}]`;

/** Scene id → beat index → More info. */
export const ep11More = {
  "ep11-s1": {
    1: {
      title: "Why Tiny cannot learn the note",
      text: [
        "Everything a model knows is stored in its weights, and the weights are only changed by training. Answering a question never changes them: each answer is just a forward pass through fixed numbers.",
        "So a model cannot know anything that happened after its training data was collected, or anything in your private files. To use new facts, they must be put into the context, the text the model reads. That is what this episode is about.",
      ],
    },
  },
  "ep11-s2": {
    1: {
      title: "The query vector, all four numbers",
      text: [
        `dog is ${ep11mVec(ep11mWords.dog)} and rug is ${ep11mVec(ep11mWords.rug)}, in the order ${ep11mDims.join(", ")}.`,
        ...ep11mDims.map((d, i) => `${d}: (${ep11mF2(ep11mWords.dog[i])} + ${ep11mF2(ep11mWords.rug[i])}) ÷ 2 = ${ep11mF2(ep11mQ[i])}`),
        `So the question "dog rug" becomes ${ep11mVec(ep11mQ)}: a lot of animal, a lot of place.`,
      ],
    },
    2: {
      title: "Why leave out the and the full stop",
      text: [
        "Every one of Tiny's sentences contains 'the' twice and ends with '.'. A word that appears everywhere cannot tell sentences apart, so including it would only pull every sentence vector towards the same point.",
        "Real search systems do something similar: very common words carry little weight. Real embedding models learn this for themselves.",
      ],
    },
  },
  "ep11-s3": {
    0: {
      title: "Nearest neighbours",
      text: [
        "Each chunk vector is a point in a space with one direction per number. Cosine similarity measures how closely two points line up as seen from the origin: 1 means exactly the same direction.",
        "Ranking every chunk by its cosine with the query and keeping the top few is a nearest neighbour search: the chunks whose meaning sits closest to the question.",
      ],
    },
    1: {
      title: "What a vector database adds",
      text: [
        "Comparing the query with every stored vector one by one is fine for eight sentences, but slow for millions. A vector database stores the vectors with an index, a clever arrangement that finds the closest ones without checking them all.",
        "The answer may very occasionally miss the true nearest one; the trade is a tiny loss of accuracy for a huge gain in speed.",
      ],
    },
  },
  "ep11-s4": {
    1: {
      title: "The cosine, worked out",
      text: [
        `Dot product: multiply the query and the cat sentence number by number, then add. ${ep11mQ.map((q, i) => `${ep11mF2(q)} × ${sceneN(ep11mCat.vector[i], 3)}`).join(" + ")} = ${ep11mProducts.map((x) => sceneN(x, 4)).join(" + ")} = ${sceneN(ep11mCat.dot, 4)}.`,
        `Length of a vector: square each number, add, take the square root. Query: √(${ep11mQ.map((q) => `${ep11mF2(q)}²`).join(" + ")}) = ${sceneN(ep11mCat.len_query, 4)}. Cat sentence: ${sceneN(ep11mCat.len_chunk, 4)}.`,
        `Cosine = ${sceneN(ep11mCat.dot, 4)} ÷ (${sceneN(ep11mCat.len_query, 4)} × ${sceneN(ep11mCat.len_chunk, 4)}) = ${ep11mF3(ep11mCat.cosine)}.`,
      ],
    },
    2: {
      title: "Why such a small gap matters",
      text: [
        `The dog sentence: dot ${sceneN(ep11mDog.dot, 4)}, lengths ${sceneN(ep11mDog.len_query, 4)} and ${sceneN(ep11mDog.len_chunk, 4)}, cosine ${ep11mF3(ep11mDog.cosine)}.`,
        `The two sentences differ in one word, cat against dog. Cat adds a little place, which the query wants; dog adds action, which it hardly wants. That is enough for ${ep11mF3(ep11mCat.cosine)} to beat ${ep11mF3(ep11mDog.cosine)}. If only the top chunk is handed over, the model never sees the right sentence.`,
      ],
    },
  },
  "ep11-d2": {
    1: {
      title: "Two ways to fix the order",
      text: [
        "Fetch more than you need, say the top 3, then check those few more carefully. A plain word check counts how many of the question's words each chunk contains: only the dog sentence has both dog and rug.",
        "A reranker does the careful check with a model: it reads the question and each chunk together and scores how well the chunk answers it. Both are cheap because they look at a handful of chunks, not millions.",
      ],
    },
  },
  "ep11-s5": {
    1: {
      title: "Why a broken chunk scores 1.000",
      text: [
        `Cutting the text every 4 tokens gives ${ep11mChunk4.pieces} pieces. One of them is "${ep11mChunk4.best}": the end of one sentence and the start of the next.`,
        "Leave out 'the' and '.', and only rug and dog remain. Their average is exactly the query vector, because the query was made the same way from the same two words. Same vector, same direction: cosine 1.",
        "A perfect score, yet the chunk says nothing about where the dog sat. Cosine measures closeness of words, not whether a passage answers the question.",
      ],
    },
  },
  "ep11-s6": {
    1: {
      title: "What the prompt looks like",
      text: [
        "The program builds a prompt from parts: an instruction such as 'Answer using only these notes', then the retrieved chunks, then the question. The model reads it like any other text.",
        "Nothing is learned and no weight changes. Ask again tomorrow with different notes in the store and the same model gives an answer based on those.",
      ],
    },
    2: {
      title: "The window catch, in numbers",
      text: [
        `Tiny's window is ${ep11mWin.tokens} tokens and one stored sentence is ${ep11mWin.chunk_tokens} tokens, so a single chunk does not even fit, let alone a chunk plus a question.`,
        "Real models read thousands of tokens, so several chunks and the question fit together. But the window is still a budget: more chunks mean more to read, more time and more KV cache memory.",
      ],
    },
  },
  "ep11-s7": {
    0: {
      title: "Why exact sums are hard for a model",
      text: [
        "A model writes a number one token at a time, each the most likely continuation. It has no column of digits and no carrying; it has only seen many sums in its training text.",
        "For common small sums that works. For an unusual product like 17 × 23 the likeliest-looking digits can be wrong. A calculator is never wrong, so let a program do the sum.",
      ],
    },
    1: {
      title: "The request format",
      text: [
        "The request is plain text in a strict format, here JSON: the tool's name and its input. The model learned the format in fine-tuning, from many examples of tool requests.",
        "The program watching the output recognises the format, stops the model, and runs the named tool. If the text is not valid, the program cannot read it, which is why structured formats matter.",
      ],
    },
  },
  "ep11-d3": {
    1: {
      title: "Who does what",
      text: [
        "The model's only power is choosing the next token. Picking a tool, writing the request and writing the final answer are all just text the model produces.",
        "Running the calculation and pasting the result back are actions in the world, done by ordinary code around the model. That division is worth remembering: the model proposes, the program acts.",
      ],
    },
  },
  "ep11-s8": {
    0: {
      title: "The agent loop",
      text: [
        "An agent is the tool call repeated: the model reads the task and the results so far, writes the next tool request, the program runs it and pastes the result back, and the model decides again.",
        "It stops when the model writes a final answer instead of a request, or when the program's step limit is reached. Each step adds text to the context, so long jobs fill the window.",
      ],
    },
    1: {
      title: "What MCP standardises",
      text: [
        "Without a standard, every app had to write its own connection to every tool: chat app to files, editor to files, chat app to calendar, and so on.",
        "With MCP a tool is offered once by an MCP server that describes what it can do, and any app that speaks MCP can use it. It is like a standard plug: make the socket once, and every appliance fits.",
      ],
    },
  },
  "ep11-s9": {
    0: {
      title: "What temperature 2 does",
      text: [
        `Temperature divides every logit before the softmax. Mat's logit is ${ep11mF2(ep11mMat.logit)} and rug's ${ep11mF2(ep11mRug.logit)}; at temperature ${ep11mGram.temperature} they become ${ep11mF2(ep11mMat.logit / ep11mGram.temperature)} and ${ep11mF2(ep11mRug.logit / ep11mGram.temperature)}.`,
        `Dividing by 2 squeezes the logits closer together, so the softmax spreads probability more evenly: mat ${scenePct(ep11mMat.p)} and rug ${scenePct(ep11mRug.p)}, and unlikely tokens such as sat get a real chance.`,
      ],
    },
    2: {
      title: "Rescaling, step by step",
      text: [
        `The grammar allows only ${ep11mGram.allowed.join(" and ")}. Their probabilities before the mask add up to ${ep11mF3(ep11mMat.p)} + ${ep11mF3(ep11mRug.p)} = ${ep11mF3(ep11mGram.kept)}.`,
        `Divide each by that total so they add up to 1 again: ${ep11mF3(ep11mMat.p)} ÷ ${ep11mF3(ep11mGram.kept)} = ${ep11mF3(ep11mMat.after)} and ${ep11mF3(ep11mRug.p)} ÷ ${ep11mF3(ep11mGram.kept)} = ${ep11mF3(ep11mRug.after)}. Every other token is 0, so it can never be chosen.`,
      ],
    },
    3: {
      title: "Why structured output matters",
      text: [
        "A program that reads a model's reply needs it in an exact shape, for example JSON with certain fields. Asking politely in the prompt usually works; a grammar makes it certain, because invalid tokens get probability 0 at every step.",
        "The model still chooses among the valid tokens by its own probabilities, so the content is its own; only the shape is forced.",
      ],
    },
  },
  "ep11-s10": {
    0: {
      title: "Why guessing ahead saves time",
      text: [
        "Generating is limited by memory bandwidth: for every token, all the weights are read from memory. Reading the weights once and scoring several positions in that same pass costs about the same as scoring one.",
        "So if a cheap model can guess the next few tokens, the big model can check them all in one pass. Every correct guess is a token gained without an extra read of the weights.",
      ],
    },
    1: {
      title: "Where the draft's q comes from",
      text: [
        `The draft is the trigram count table: it looks at the last two words and counts what came next in Tiny's training sentences. Its probability q is that count divided by the total.`,
        `After "cat sat" the next word was always "on", and after "sat on" always "the", so both get q = 1. After "on the", mat came 4 times in 6 and rug 2 times: q = 4 ÷ 6 = ${ep11mF3(ep11mSpec.draft[2].q)}.`,
      ],
    },
  },
  "ep11-s11": {
    0: {
      title: "The acceptance rule",
      text: [
        "If Tiny likes the guess at least as much as the draft did (p ≥ q), the guess is always kept: min(1, p ÷ q) = 1.",
        `If Tiny likes it less, it is kept with probability p ÷ q. For "on": ${ep11mF3(ep11mSpec.draft[0].p)} ÷ ${ep11mF3(ep11mSpec.draft[0].q)} = ${ep11mF3(ep11mSpec.draft[0].accept)}. For mat: ${ep11mF3(ep11mSpec.draft[2].p)} ÷ ${ep11mF3(ep11mSpec.draft[2].q)} = ${ep11mF3(ep11mSpec.draft[2].accept)}.`,
        "This rule, with a fix-up when a guess is rejected, makes the final text follow Tiny's own probabilities exactly.",
      ],
    },
    1: {
      title: "All three kept",
      text: [
        `The guesses are checked in order, and a later one only counts if every earlier one was kept. So multiply: ${ep11mExp.accept.map(ep11mF3).join(" × ")} = ${ep11mF3(ep11mSpec.all_accepted)}.`,
        "At the first rejection Tiny draws its own token at that position from its corrected probabilities, and the guesses after it are discarded.",
      ],
    },
    2: {
      title: "Tokens per check",
      text: [
        `Each check always gives at least 1 token: Tiny's own token at the end or at the first rejection. Each guess adds 1 more if it and all before it survive.`,
        `First guess: ${ep11mF3(ep11mExp.prefix_probabilities[0])}. First two: ${ep11mF3(ep11mExp.accept[0])} × ${ep11mF3(ep11mExp.accept[1])} = ${ep11mF3(ep11mExp.prefix_probabilities[1])}. All three: ${ep11mF3(ep11mExp.prefix_probabilities[2])}.`,
        `On average: 1 + ${ep11mExp.prefix_probabilities.map(ep11mF3).join(" + ")} = ${ep11mF3(ep11mExp.per_check)} tokens for one pass of the big model.`,
      ],
    },
  },
};

/**
 * Attach the texts to a scene's beats.
 *
 * @param {Object} scene A scene.
 * @returns {Object} The same scene with `more` on the beats that have one.
 */
export function ep11MoreAttach(scene) {
  const texts = ep11More[scene.id];
  if (!texts) return scene;
  return { ...scene, beats: scene.beats.map((beat, index) => (texts[index] ? { ...beat, more: texts[index] } : beat)) };
}
