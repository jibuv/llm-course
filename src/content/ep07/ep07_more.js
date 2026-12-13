/**
 * ep07_more.js — episode 7's "More info" texts: the fuller explanation behind
 * each teaching page, keyed by scene id and page (beat) number from 1. Every
 * Tiny figure comes from the bible; `ep07MoreAttach` puts them on the beats.
 */

import { formatThousands } from "../../domain/format.js";
import { sceneN, scenePct } from "../shared/scene_draw.js";
import { ep07F, ep07Tiny, ep07Steps } from "./ep07_world.js";

const ep07MP = ep07Tiny.prompt;
const ep07MStart = ep07Steps[0].probes[ep07MP];
const ep07MLast = ep07Steps[100];
const ep07MRs = ep07F.lora.real_scale;
const ep07MD = ep07F.distillation;
const ep07MB1 = Math.round(ep07MLast.B[0] * 100) / 100;
const ep07MA1 = Math.round(ep07MLast.A[0] * 100) / 100;
const ep07MKl = ep07MD.kl_terms;

/** Scene id → { page number: More info }. */
export const ep07More = {
  "ep07-s1": {
    2: `Everything Tiny "knows" is stored in its parameters: the numbers in its matrices. Its answer to "${ep07MP}" comes out of those numbers by the same arithmetic every time, so the only way to change the answer is to change the numbers.

Changing numbers so that an answer becomes more likely is exactly what training does. So every method in this episode is some kind of training; they differ in what text Tiny learns from and what it is marked against.`,
  },
  "ep07-s2": {
    1: `A useful way to sort every training method is to ask two questions.

Who writes the text the model learns from? It might be the whole internet, people writing model answers, a bigger model, or the model itself.

What is each token marked against? It might be the next token of a real text, a person's written answer, or a score from another model.

Keep these two questions in mind: every method in the table is just a different pair of answers.`,
    3: `In RLHF (reinforcement learning from human feedback) nobody writes the perfect answer. Instead the model writes several answers, people say which they prefer, and a separate model, the reward model, learns to predict those preferences as a score.

The main model is then trained to write answers that get a high score. It is like a student who never sees a model answer but gets a mark for every essay.`,
  },
  "ep07-s3": {
    1: `SFT (supervised fine-tuning) uses pairs: a prompt and the answer we want. Here there is just one pair: "${ep07MP}" → ${ep07F.lora.target[1]}.

The loss is the same cross-entropy as in the Training Hall: minus the natural log of the probability Tiny gives the right answer. Today rug has ${sceneN(ep07MStart.rug, 3)}, so the loss is −ln(${sceneN(ep07MStart.rug, 3)}) = ${sceneN(-Math.log(ep07MStart.rug), 3)}.

If rug reached probability 1, the loss would be −ln(1) = 0. Training pushes the loss down, which pushes rug up.`,
    2: `In full fine-tuning every trained number gets its own gradient and its own update. For Tiny that is ${ep07Tiny.params.trained} numbers: no problem.

For a 70B model it is 70 billion gradients, and the training method also keeps extra running averages for every one of them. All of that must sit in memory at once, several times the size of the model itself. That is why people look for a way to train far fewer numbers.`,
  },
  "ep07-s4": {
    1: `LoRA (low-rank adaptation) keeps the original matrix W frozen: it is never changed. Beside it, LoRA learns a correction BA and uses W′ = W + BA.

B is tall and thin (many rows, few columns) and A is short and wide (few rows, many columns). Multiplying them gives a full-size matrix, so the correction can touch every entry of W, yet only the numbers in B and A are trained.`,
    2: `Multiplying a column by a row gives a whole table: entry (row i, column j) is B's i-th number times A's j-th number.

Top-left entry: ${sceneN(ep07MB1, 2)} × ${sceneN(ep07MA1, 2)} = ${sceneN(ep07MB1 * ep07MA1, 4)}, shown rounded as ${sceneN(ep07MLast.B[0] * ep07MLast.A[0], 2)}.

So 4 + 4 = ${ep07F.lora.lora_params} trained numbers produce all 4 × 4 = ${ep07F.lora.full_params} entries of the change. The inner size, here 1, is the rank: the number of columns in B and rows in A.`,
    3: `For a ${formatThousands(ep07MRs.matrix)} × ${formatThousands(ep07MRs.matrix)} matrix with rank ${ep07MRs.rank}:

B is ${formatThousands(ep07MRs.matrix)} × ${ep07MRs.rank} and A is ${ep07MRs.rank} × ${formatThousands(ep07MRs.matrix)}, so LoRA trains 2 × ${formatThousands(ep07MRs.matrix)} × ${ep07MRs.rank} = ${formatThousands(ep07MRs.lora)} numbers.

The full matrix has ${formatThousands(ep07MRs.matrix)} × ${formatThousands(ep07MRs.matrix)} = ${formatThousands(ep07MRs.full)} numbers.

${formatThousands(ep07MRs.lora)} ÷ ${formatThousands(ep07MRs.full)} = ${sceneN(ep07MRs.lora / ep07MRs.full, 4)}, which is ${sceneN((100 * ep07MRs.lora) / ep07MRs.full, 2)}%. QLoRA goes further: it stores the frozen W in 4-bit numbers, so the base model takes about a quarter of its 16-bit memory.`,
  },
  "ep07-s5": {
    1: `Training works exactly as before: forward pass, loss, gradients, small step downhill. The only difference is which numbers are allowed to move: just the ${ep07F.lora.lora_params} numbers in B and A.

At step 0, B is all zeros, so BA is a matrix of zeros and Tiny behaves exactly like the original. Each step nudges B and A so that rug becomes a little more likely: ${ep07Steps[0].probes[ep07MP].rug} → ${ep07Steps[5].probes[ep07MP].rug} → ${ep07Steps[20].probes[ep07MP].rug} → ${ep07MLast.probes[ep07MP].rug}.`,
  },
  "ep07-d1": {
    2: `The matrix LoRA changed is used for every prompt, not only for "${ep07MP}". So the change that made rug more likely there can also shift Tiny's answers to prompts we never trained on.

A fine-tune is only a success if the target improved and everything else stayed about the same. That is why you always test on prompts outside the training data.`,
  },
  "ep07-s6": {
    2: `Overfitting means learning the training examples so closely that everything else gets worse. Tiny saw one example a hundred times, so it bent its shared weights towards rug, and other answers moved with them: "the cat" now says ran ${scenePct(ep07MLast.probes["the cat"].ran)} instead of sat. Losing old skills like this is called forgetting.

Fixes: train on more varied data, train for fewer steps, or use SDFT, which first lets the model rewrite the answers in its own words so the training text is closer to what it already says.`,
  },
  "ep07-s7": {
    1: `KL divergence measures how different two probability lists are. Take the original list p and the new list q. For each token, multiply p by ln(p ÷ q), then add all the results:

KL(p ‖ q) = Σ p × ln(p ÷ q)

If the two lists are identical, every p ÷ q is 1 and ln(1) = 0, so KL = 0. The more the new model moves probability around, the larger KL becomes. It is never negative overall.`,
    2: `Term by term, with p from the original and q from step 20:

mat: ${ep07MKl[0].p} × ln(${ep07MKl[0].p} ÷ ${ep07MKl[0].q}) = ${sceneN(ep07MKl[0].term, 3)}
rug: ${ep07MKl[1].p} × ln(${ep07MKl[1].p} ÷ ${ep07MKl[1].q}) = ${sceneN(ep07MKl[1].term, 3)}
sat: a tiny p and an even tinier q give ${sceneN(ep07MKl[2].term, 3)}

A term is negative when q is bigger than p (rug grew), but the sum is never negative: ${sceneN(ep07MKl[0].term, 3)} − ${sceneN(-ep07MKl[1].term, 3)} + ${sceneN(ep07MKl[2].term, 3)} = ${sceneN(ep07MD.kl_teacher_student, 3)}.`,
    3: `A soft label is the teacher's whole probability list used as the target, instead of one right token. The loss is then −Σ p × ln q: the cross-entropy against the whole list.

That loss splits neatly into two parts. The entropy, −Σ p × ln p = ${sceneN(ep07MD.teacher_entropy, 3)}, measures how spread out the teacher's own list is; the student cannot do better than that. The KL, ${sceneN(ep07MD.kl_teacher_student, 3)}, is how far the student still is from the teacher.

${sceneN(ep07MD.teacher_entropy, 3)} + ${sceneN(ep07MD.kl_teacher_student, 3)} = ${sceneN(ep07MD.soft_label_loss, 3)}. Training lowers the KL part.`,
  },
  "ep07-s8": {
    1: `In distillation a big, good model (the teacher) trains a smaller one (the student). The student can copy the teacher's text, or better, the teacher's whole probability list for every token.

The list carries more information than one word. If the teacher gives mat ${scenePct(ep07MD.teacher.mat)} and rug ${scenePct(ep07MD.teacher.rug)}, the student also learns that rug was a fine second choice, something a single right answer never tells it.`,
    3: `In ordinary distillation the student copies text the teacher wrote. But when the student writes on its own it makes its own small mistakes, and it never practised recovering from them.

On-policy distillation fixes that: the student writes, and the teacher marks every token the student actually produced. "On-policy" means learning from your own attempts. In OPSD the same model plays both roles, judging its own drafts in a more careful setting.`,
  },
  "ep07-s9": {
    2: `RLHF in three steps:

1. The model writes two answers to the same prompt and a person picks the better one, thousands of times over.
2. A reward model is trained to give the preferred answer the higher score.
3. The main model is trained to write answers the reward model scores highly.

There is a catch: a model can learn to please the scorer in odd ways. So training also adds a penalty for the KL divergence from the original model, a leash that stops it drifting too far.`,
  },
  "ep07-s10": {
    1: `A merge needs no training at all: it does arithmetic on the weights. For every weight:

merged = original + ${ep07F.merge.weight} × (fine-tuned − original)

If a weight was 1.0 in the original and 1.4 after fine-tuning, the merge uses 1.0 + ${ep07F.merge.weight} × 0.4 = ${sceneN(1 + ep07F.merge.weight * 0.4, 1)}: it goes ${ep07F.merge.weight === 0.5 ? "half" : "part"} of the way. Real merges mix several fine-tunes of the same base model in this way, hoping to keep the strengths of each.`,
  },
  "ep07-s11": {
    1: `Think of the numbers a layer writes as an arrow in a space with one direction per dimension. One particular direction separates mat from rug: pushing along it favours one, pushing back favours the other.

Abliteration removes that direction: for every arrow it subtracts the part pointing along it, like flattening a shadow onto a wall. Afterwards nothing can push along that direction, so Tiny cannot prefer mat over rug at all. Real abliteration does the same with the direction that makes a model refuse.`,
  },
};

/**
 * Put the texts on the beats they explain.
 *
 * @param {Object[]} scenes The episode's scenes.
 * @returns {void}
 */
export function ep07MoreAttach(scenes) {
  for (const scene of scenes) {
    for (const [page, more] of Object.entries(ep07More[scene.id] || {})) {
      const beat = scene.beats[Number(page) - 1];
      // One paragraph per line: the panel joins lines inside a paragraph.
      if (beat) beat.more = more.split(/\n+/).join("\n\n");
    }
  }
}
