/**
 * ep10_more.js — episode 10's "More info" texts, keyed by scene id and beat
 * index (from 0). Every figure comes from bibleFigures; arithmetic is shown
 * with the page's own numbers.
 */

import { bibleFigures } from "../bible/figures.js";
import { sceneN } from "../shared/scene_draw.js";

const ep10mF = bibleFigures.ep10;
const ep10mMoe = ep10mF.moe;
const ep10mCard = ep10mF.card;
const ep10mLaptop = ep10mMoe.rows.find((r) => r.machine === "laptop with unified memory");
const ep10mRouter = ep10mF.router;
const ep10mTop = [...ep10mRouter.scores].sort((a, b) => b - a).slice(0, 2);
const ep10mExp = ep10mTop.map((s) => Math.exp(s));
const ep10mThink = ep10mF.thinking;
const ep10mSent = ep10mF.sentences;
const ep10mVision = ep10mF.vision;

/** Scene id → beat index → More info. */
export const ep10More = {
  "ep10-s2": {
    0: {
      title: "What B means",
      text: [
        `B stands for billion. ${ep10mMoe.total_b}B means about ${ep10mMoe.total_b} billion parameters: the numbers learned in training, the weights you met in the Training Hall.`,
        `A3B adds a second size: only about ${ep10mMoe.active_b} billion of those parameters are used for each token. The other ${ep10mMoe.total_b - ep10mMoe.active_b} billion sit in memory, waiting for tokens that need them. A name with only one size, like 8B, means every parameter works on every token.`,
      ],
    },
    1: {
      title: "Instruct, base and the date",
      text: [
        "A base model has only been pre-trained: give it text and it continues the text. Ask it a question and it may answer with three more questions, because that is how text often goes on.",
        "An instruct model has also been instruction tuned on conversations in a chat template, so it answers. For chatting you almost always want Instruct (some families write -Chat or -it instead).",
        "The four digits are a version, here year 25 and month 07. A newer date usually means a retrained or improved release of the same family.",
      ],
    },
    2: {
      title: "How big is the file?",
      text: [
        `Q4_K_M stores about ${sceneN(ep10mMoe.bits_per_weight, 2)} bits per weight. Bytes = parameters × bits ÷ 8, because a byte is 8 bits.`,
        `${ep10mMoe.total_b} billion × ${sceneN(ep10mMoe.bits_per_weight, 2)} ÷ 8 = ${sceneN(ep10mMoe.total_gb, 2)} billion bytes, about ${sceneN(ep10mMoe.total_gb, 2)} GB. So before you download, the name alone tells you the file needs about ${Math.round(ep10mMoe.total_gb)} GB of disk and memory.`,
      ],
    },
  },
  "ep10-s3": {
    1: {
      title: "Reading the card's numbers",
      text: [
        `The name rounds: ${ep10mCard.total_params} total becomes 30B, and ${ep10mCard.active_params} active becomes A3B. For memory sums, use the card's figures.`,
        `${ep10mCard.experts} experts with ${ep10mCard.experts_per_token} used per token: each token goes through only ${ep10mCard.experts_per_token} ÷ ${ep10mCard.experts} = ${sceneN(ep10mCard.experts_per_token / ep10mCard.experts, 4)} of the expert weights, which is why so few parameters are active.`,
        `The context length, ${ep10mCard.context.toLocaleString("en")} tokens, is the most the model was built to read at once. Your own runner may use far less, because every token of context needs KV cache memory.`,
      ],
    },
    2: {
      title: "Licence and chat template",
      text: [
        "The licence says what you may do with the model: use it at work, change it, share it. Some licences forbid commercial use or set conditions, so check before you build on a model.",
        "The chat template is the exact text format the model was trained on: the special tokens that mark system, user and assistant turns. Runners usually read it from the file, but a wrong template makes a good model answer badly.",
      ],
    },
  },
  "ep10-s4": {
    0: {
      title: "What the router does",
      text: [
        "The router is a small layer of its own. For each token it multiplies the token's vector by one weight vector per expert, a dot product, giving one score per expert. A high score means this expert has learned to handle tokens like this one.",
        "The router is trained along with the experts, so experts end up specialising, though rarely in ways a person would name.",
      ],
    },
    2: {
      title: "The softmax, step by step",
      text: [
        `The two winning scores are ${ep10mTop[0]} and ${ep10mTop[1]}. Softmax turns scores into shares that add up to 1: raise e to each score, then divide by the total.`,
        `e^${ep10mTop[0]} ≈ ${sceneN(ep10mExp[0], 2)} and e^${ep10mTop[1]} ≈ ${sceneN(ep10mExp[1], 2)}. Total: ${sceneN(ep10mExp[0] + ep10mExp[1], 2)}.`,
        `${sceneN(ep10mExp[0], 2)} ÷ ${sceneN(ep10mExp[0] + ep10mExp[1], 2)} = ${sceneN(ep10mRouter.weights[0], 3)} and ${sceneN(ep10mExp[1], 2)} ÷ ${sceneN(ep10mExp[0] + ep10mExp[1], 2)} = ${sceneN(ep10mRouter.weights[1], 3)}. Each expert's output vector is multiplied by its share and the two are added.`,
      ],
    },
  },
  "ep10-s5": {
    0: {
      title: "Memory follows the total",
      text: [
        `Every expert must be in memory, because the next token may need any of them. So memory is set by all ${ep10mMoe.total_b} billion parameters: ${ep10mMoe.total_b} × ${sceneN(ep10mMoe.bits_per_weight, 2)} ÷ 8 = ${sceneN(ep10mMoe.total_gb, 2)} GB.`,
        `But a token reads only the active weights: ${ep10mMoe.active_b} × ${sceneN(ep10mMoe.bits_per_weight, 2)} ÷ 8 = ${sceneN(ep10mMoe.active_gb, 2)} GB. Ten times fewer billions, ten times fewer bytes.`,
      ],
    },
    1: {
      title: "Why bandwidth sets the speed",
      text: [
        "Writing one token means reading every weight it uses from memory once. Memory bandwidth is how many GB the machine can read per second.",
        `So tokens per second is at most bandwidth ÷ GB read per token. On the laptop: ${ep10mLaptop.gb_per_s} ÷ ${sceneN(ep10mMoe.active_gb, 2)} = ${sceneN(ep10mLaptop.moe_tokens_per_s, 1)} for the mixture of experts, but ${ep10mLaptop.gb_per_s} ÷ ${sceneN(ep10mMoe.total_gb, 2)} = ${sceneN(ep10mLaptop.dense30_tokens_per_s, 1)} for a dense ${ep10mMoe.total_b}B, which reads all its weights for every token.`,
      ],
    },
  },
  "ep10-d2": {
    1: {
      title: "Checking each choice",
      text: [
        `Fits first: the laptop has 24 GB. The dense ${ep10mMoe.dense70_b}B needs ${sceneN(ep10mMoe.dense70_gb, 2)} GB, so it is out. The others fit.`,
        `Then speed, bandwidth ÷ GB read per token: dense ${ep10mMoe.total_b}B reads ${sceneN(ep10mMoe.total_gb, 2)} GB, ${sceneN(ep10mLaptop.dense30_tokens_per_s, 1)} tokens/s. Dense ${ep10mMoe.dense8_b}B reads ${sceneN(ep10mMoe.dense8_gb, 2)} GB, ${sceneN(ep10mLaptop.dense8_tokens_per_s, 1)} tokens/s. The mixture of experts reads only ${sceneN(ep10mMoe.active_gb, 2)} GB, ${sceneN(ep10mLaptop.moe_tokens_per_s, 1)} tokens/s: the fastest that fits.`,
      ],
    },
  },
  "ep10-s6": {
    0: {
      title: "What thinking tokens are",
      text: [
        "A reasoning model is trained to write out its working before the answer, much as you would on scrap paper. Each step it writes becomes part of the context, so later steps can build on earlier ones.",
        "Runners often hide the thinking or show it folded away, but the model still generates every one of those tokens.",
      ],
    },
    1: {
      title: "The time, worked out",
      text: [
        `At ${sceneN(ep10mThink.tokens_per_s, 1)} tokens per second, time = tokens ÷ speed.`,
        `Answer only: ${ep10mThink.answer} ÷ ${sceneN(ep10mThink.tokens_per_s, 1)} = ${sceneN(ep10mThink.seconds_answer_only, 1)} s.`,
        `With thinking: (${ep10mThink.thinking.toLocaleString("en")} + ${ep10mThink.answer}) ÷ ${sceneN(ep10mThink.tokens_per_s, 1)} = ${(ep10mThink.thinking + ep10mThink.answer).toLocaleString("en")} ÷ ${sceneN(ep10mThink.tokens_per_s, 1)} = ${sceneN(ep10mThink.seconds_with_thinking, 1)} s, about ${Math.round(ep10mThink.seconds_with_thinking / ep10mThink.seconds_answer_only)} times as long.`,
      ],
    },
  },
  "ep10-s7": {
    1: {
      title: "Averaging the word vectors",
      text: [
        `Take "${ep10mSent.sentences[0]}". Leave out "the" and ".", keep cat, sat, on, mat, and average their four-number embeddings one position at a time: add the four first numbers and divide by 4, then the second numbers, and so on.`,
        `That gives [${ep10mSent.vectors[0].map((v) => sceneN(v, 3)).join(", ")}]. A real embedding model is a trained network, not an average, but the output is the same kind of thing: one vector per text.`,
      ],
    },
    2: {
      title: "Cosine, briefly",
      text: [
        "Cosine similarity compares the directions of two vectors: the dot product divided by both lengths. It is 1 when they point the same way and smaller as they turn apart.",
        `The two sitting sentences share sat, on, and an animal and a place, so their vectors nearly line up: ${sceneN(ep10mSent.cosine_01, 3)}. The running sentence has two animals and no place, so it points elsewhere: ${sceneN(ep10mSent.cosine_02, 3)}.`,
      ],
    },
  },
  "ep10-s8": {
    2: {
      title: "Why use both",
      text: [
        "Embedding vectors can be made once, stored, and compared with a new question in a moment: one cosine per text is cheap, even for a million texts.",
        "A reranker has to read the question and each passage together, a full model run every time. For a million passages that is a million runs. So the cheap comparison picks, say, the best 50, and the reranker carefully orders those 50.",
      ],
    },
  },
  "ep10-s9": {
    0: {
      title: "Counting the patches",
      text: [
        `The image is ${ep10mVision.image_side} × ${ep10mVision.image_side} pixels and each patch is ${ep10mVision.patch_side} × ${ep10mVision.patch_side}.`,
        `Along one side: ${ep10mVision.image_side} ÷ ${ep10mVision.patch_side} = ${ep10mVision.per_side} patches. The image is a square grid, so ${ep10mVision.per_side} × ${ep10mVision.per_side} = ${ep10mVision.patches.toLocaleString("en")} patches.`,
      ],
    },
    1: {
      title: "Why merge",
      text: [
        `${ep10mVision.patches.toLocaleString("en")} image tokens would fill the context quickly. So neighbouring patches are combined, ${ep10mVision.merge} into 1: ${ep10mVision.patches.toLocaleString("en")} ÷ ${ep10mVision.merge} = ${ep10mVision.tokens}.`,
        "Each merged vector still describes its corner of the picture, just more coarsely, like looking at a photo from further away.",
      ],
    },
    2: {
      title: "What the projector does",
      text: [
        "The vision encoder's vectors have their own length, and the language model's token vectors have another. The projector is a small learned layer, matrix multiplications, that turns each image vector into a vector of the right length.",
        `After that, the language model treats the ${ep10mVision.tokens} image vectors like ${ep10mVision.tokens} extra tokens in its context, and attention lets the words look at them.`,
      ],
    },
  },
  "ep10-s10": {
    1: {
      title: "Why f16 here",
      text: [
        "f16 means the file stores 16-bit numbers. The vision part is small compared with the language model, so squeezing it to 4 bits would save little memory and could blur what the model sees.",
        "So the language model is often quantised, for example to Q4_K_M, while its mmproj file stays at 16 bits. Both files must come from the same model family and version.",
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
export function ep10MoreAttach(scene) {
  const texts = ep10More[scene.id];
  if (!texts) return scene;
  return { ...scene, beats: scene.beats.map((beat, index) => (texts[index] ? { ...beat, more: texts[index] } : beat)) };
}
