/**
 * ep08_more.js — episode 8's "More info" texts, keyed by scene id and page
 * (beat) number from 1. Every Tiny figure comes from the bible;
 * `ep08MoreAttach` puts them on the beats.
 */

import { formatThousands } from "../../domain/format.js";
import { sceneN, scenePct } from "../shared/scene_draw.js";
import { ep08F, ep08Block, ep08Vram } from "./ep08_world.js";

const ep08MB = ep08Block;
const ep08MBig = Math.max(...ep08MB.values.map(Math.abs));
// The same weight the decision on page 4 asks about: the positive one farthest from a tick.
const ep08MI = ep08MB.values.indexOf(Math.max(...ep08MB.values.filter((v) => v > 0 && Math.abs(v / ep08MB.scale - Math.round(v / ep08MB.scale)) > 0.3)));
const ep08MW = ep08MB.values[ep08MI];
const ep08MGroup = ep08MB.values.length;
const ep08MAt = (bits) => ep08F.by_bits.find((row) => row.bits === bits);
const ep08MOrig = ep08F.by_bits.find((row) => row.bits === "original");
const ep08MRow = (quant) => ep08Vram.rows.find((row) => row.quant === quant);
const ep08MQ = ep08F.qat;
const ep08MIm = ep08F.imatrix;
const ep08MS = ep08F.ste;
const ep08MBillions = ep08Vram.params / 1e9;

/** Scene id → { page number: More info }. */
export const ep08More = {
  "ep08-s1": {
    1: `A weight is normally stored as a 16-bit number, which can hold values like ${sceneN(ep08MBig, 2)} very precisely. Quantisation stores it instead as a small whole number, here ${ep08MB.ints[ep08MB.values.indexOf(ep08MBig)]}, which needs only ${ep08MB.bits} bits.

To get back to something close to the original, the whole number is multiplied by a scale that is saved alongside it. Fewer bits per weight means a smaller file, but the stored value is now only approximately right. The rest of this episode is about how big that "approximately" is.`,
  },
  "ep08-s2": {
    2: `Every bit is a 0 or a 1, and 8 bits make one byte. So the size of the weights is:

parameters × bits per weight ÷ 8 = bytes

${formatThousands(ep08Vram.params)} × ${ep08MRow("fp16").bits_per_weight} ÷ 8 = ${formatThousands((ep08Vram.params * 16) / 8)} bytes, and a billion bytes is a gigabyte (GB), so ${sceneN(ep08MRow("fp16").weights_gb, 1)} GB.

Halve the bits and you halve the size. That is the whole appeal of quantisation.`,
  },
  "ep08-s3": {
    1: `With ${ep08MB.bits} bits you can write 2 × 2 × 2 × 2 = 16 different patterns. The format uses them for the whole numbers −${ep08MB.qmax} to ${ep08MB.qmax}: that is ${2 * ep08MB.qmax + 1} values, symmetric around 0 (one pattern is left unused).

But weights are not whole numbers: they are values like ${sceneN(ep08MB.values[0], 2)} or ${sceneN(ep08MB.values[1], 2)}. So each block of ${ep08MGroup} weights shares one scale, and every weight is stored as "how many scales" it is: a whole number between −${ep08MB.qmax} and ${ep08MB.qmax}.`,
    2: `The scale is chosen so that the biggest weight in the block lands exactly on the largest whole number:

scale = largest |w| ÷ ${ep08MB.qmax} = ${sceneN(ep08MBig, 2)} ÷ ${ep08MB.qmax} = ${sceneN(ep08MB.scale, 2)}

The bars | | mean "ignoring the sign", so −3 counts as 3. Now every weight in the block fits between −${ep08MB.qmax} × ${sceneN(ep08MB.scale, 2)} and +${ep08MB.qmax} × ${sceneN(ep08MB.scale, 2)}, and the ticks on the line, 0, ±${sceneN(ep08MB.scale, 2)}, ±${sceneN(2 * ep08MB.scale, 2)} and so on, are the only values that can be stored.`,
    3: `To store a weight: divide by the scale, then round to the nearest whole number. To use it: multiply back.

${sceneN(ep08MW, 2)} ÷ ${sceneN(ep08MB.scale, 2)} = ${sceneN(ep08MW / ep08MB.scale, 2)} → rounds to ${ep08MB.ints[ep08MI]} → ${ep08MB.ints[ep08MI]} × ${sceneN(ep08MB.scale, 2)} = ${sceneN(ep08MB.restored[ep08MI], 2)}

The error is ${sceneN(ep08MB.restored[ep08MI], 2)} − ${sceneN(ep08MW, 2)} = ${sceneN(ep08MB.restored[ep08MI] - ep08MW, 2)}. Since rounding goes to the nearest tick, no weight is ever more than half a tick away: ${sceneN(ep08MB.scale, 2)} ÷ 2 = ${sceneN(ep08MB.half_step, 3)}. In this block the worst is ${sceneN(ep08MB.max_error, 2)}.`,
  },
  "ep08-s4": {
    1: `The scale costs storage too. It is one 16-bit number for the whole block of ${ep08MGroup} weights, so each weight carries 16 ÷ ${ep08MGroup} = ${16 / ep08MGroup} bits of it.

bits per weight = ${ep08MB.bits} + ${16 / ep08MGroup} = ${ep08MB.bits + 16 / ep08MGroup}

Bigger blocks share the scale among more weights: with blocks of 32 it would be ${ep08MB.bits} + 16 ÷ 32 = ${ep08MB.bits + 0.5}. The price is that one large weight then sets the scale for more of its neighbours.`,
    2: `K-quants such as Q4_K_M add two tricks. Blocks are grouped into larger super-blocks, and the small scales are themselves stored in few bits with one shared 16-bit scale on top. And the "M" (medium) mix keeps some of the most sensitive matrices at higher precision.

That is why the average is ${sceneN(ep08F.bits_per_weight.Q4_K_M, 2)} bits a weight rather than exactly 4. File size follows the same rule as before: ${ep08MBillions} billion × ${sceneN(ep08F.bits_per_weight.Q4_K_M, 2)} ÷ 8 = ${sceneN(ep08MRow("Q4_K_M").weights_gb, 2)} GB.`,
  },
  "ep08-s5": {
    2: `Two different checks are on screen. The bars are Tiny's answer to one prompt. The loss is the average cross-entropy over all of Tiny's training sentences: one number for how well it predicts everything it learned.

At 3 bits the prompt still says mat ${scenePct(ep08MAt(3).top.mat)}, very close to the original ${scenePct(ep08MOrig.top.mat)}, yet the loss went from ${sceneN(ep08MOrig.loss, 3)} to ${sceneN(ep08MAt(3).loss, 3)}. Other sentences broke even though this one survived. One good answer proves very little.`,
    3: `With b bits the whole numbers run from −(2^(b−1) − 1) to 2^(b−1) − 1.

8 bits: −127 to 127, plenty of steps.
4 bits: −7 to 7, fifteen steps.
3 bits: −3 to 3, seven steps.
2 bits: −1 to 1: every weight becomes −scale, 0 or +scale.

Each bit you remove halves the number of steps, so the rounding error roughly doubles. Errors also add up through every layer. That is why quality holds for a while and then suddenly collapses: rug ${scenePct(ep08MAt(2).top.rug)} at 2 bits.`,
  },
  "ep08-s6": {
    1: `Some inputs to a matrix are large most of the time; others are usually near zero. A rounding error in a weight only matters when the input it multiplies is large, since the error gets multiplied by that input.

So we run sample text through the model and record, for each input dimension, the average of its square. For W1: animal ${sceneN(ep08MIm.importance[0], 3)}, place ${sceneN(ep08MIm.importance[1], 3)}, action ${sceneN(ep08MIm.importance[2], 3)}, grammar ${sceneN(ep08MIm.importance[3], 3)}. That record is the importance matrix.`,
    3: `Plain rounding picks the scale from the largest weight. With an imatrix, the rounding instead tries scales a little bigger or smaller and keeps the one whose errors, weighted by importance, add up to the least. Errors on busy inputs (place, grammar) count more than errors on quiet ones.

Same bits, same file size, smarter choice: squeezing only W1 to ${ep08MIm.bits} bits gives a loss of ${sceneN(ep08MIm.loss_plain, 3)} plainly and ${sceneN(ep08MIm.loss_imatrix, 3)} with the imatrix, against ${sceneN(ep08MIm.loss_original, 3)} for the original.`,
  },
  "ep08-s7": {
    1: `PTQ (post-training quantisation) is what you have seen so far: take the finished model and round every weight once. It is quick and needs no training data, which is why most downloadable files are made this way.

Its weakness: the model never learned to cope with rounded weights, so at very few bits the errors pile up. At ${ep08MQ.bits} bits Tiny's loss went from ${sceneN(ep08MQ.loss_full, 3)} to ${sceneN(ep08MQ.ptq.loss, 3)}.`,
    2: `QAT (quantisation-aware training) carries on training while the model always runs on rounded weights. The loss it sees already includes the rounding damage, so gradient descent moves the weights to places where rounding hurts less.

After ${ep08MQ.steps} steps at ${ep08MQ.bits} bits, Tiny's loss is ${sceneN(ep08MQ.qat.loss, 3)} instead of ${sceneN(ep08MQ.ptq.loss, 3)}: the same number of bits, far less damage.`,
    3: `QAD (quantisation-aware distillation) also trains with rounding switched on, but its target is different: instead of the training sentences, it copies the original model's whole probability list, and the loss is the KL divergence from the original.

That makes it the best at staying close on average: KL ${sceneN(ep08MQ.qad.kl, 3)}, against ${sceneN(ep08MQ.qat.kl, 3)} for QAT and ${sceneN(ep08MQ.ptq.kl, 3)} for PTQ.`,
  },
  "ep08-s8": {
    1: `Plot the rounded value against the original weight and you get a staircase: flat steps with sudden jumps. On a flat step, moving the weight a little does not change the rounded value at all.

The gradient is that slope: how much the output changes for a small change in the weight. Flat means slope ${ep08MS.true_derivative_of_rounding}, and the chain rule multiplies everything by it, so every gradient flowing back through the rounding becomes ${ep08MS.true_derivative_of_rounding}. Training would stop dead.`,
    3: `The straight-through estimator is a deliberate white lie. Going forward, the model uses the rounded value (${sceneN(ep08MS.weight, 2)} becomes ${sceneN(ep08MS.forward_value, 2)}), so the loss is honest. Going backward, it pretends rounding was the straight line "output = input", whose slope is ${ep08MS.ste_derivative}.

So the gradient passes through unchanged and nudges the hidden full-precision weight. After enough nudges it crosses a step and its rounded value changes. That is how QAT learns.`,
  },
  "ep08-s9": {
    2: `A GGUF file holds everything needed to run the model in one place: the quantised weights, the tokenizer's vocabulary and the chat template, so one download is enough.

safetensors files usually hold plain 16-bit weights for training and conversion. EXL2 and MLX are each tuned for one kind of hardware.

Size check: ${ep08MBillions} billion weights × ${sceneN(ep08F.bits_per_weight.Q4_K_M, 2)} bits ÷ 8 = ${sceneN(ep08MRow("Q4_K_M").weights_gb, 2)} GB.`,
  },
  "ep08-d3": {
    2: `Work through the options. The 16-bit file is ${sceneN(ep08MRow("fp16").weights_gb, 0)} GB: twice the laptop's memory. The Q8_0 file is ${sceneN(ep08MRow("Q8_0").weights_gb, 1)} GB: bigger than 8 GB once the system and the KV cache need room too. EXL2 would fit, but it needs a graphics card this laptop lacks.

Q4_K_M at ${sceneN(ep08MRow("Q4_K_M").weights_gb, 2)} GB leaves about ${sceneN(8 - ep08MRow("Q4_K_M").weights_gb, 1)} GB of the 8 for everything else, and the episode showed 4-bit rounding costs little quality. It is the sensible choice.`,
  },
};

/**
 * Put the texts on the beats they explain.
 *
 * @param {Object[]} scenes The episode's scenes.
 * @returns {void}
 */
export function ep08MoreAttach(scenes) {
  for (const scene of scenes) {
    for (const [page, more] of Object.entries(ep08More[scene.id] || {})) {
      const beat = scene.beats[Number(page) - 1];
      // One paragraph per line: the panel joins lines inside a paragraph.
      if (beat) beat.more = more.split(/\n+/).join("\n\n");
    }
  }
}
