/**
 * ep09_more.js — episode 9's "More info" texts, keyed by scene id and page
 * (beat) number from 1. Every figure comes from the bible (dated where it is
 * about real machines); `ep09MoreAttach` puts them on the beats.
 */

import { formatThousands } from "../../domain/format.js";
import { sceneN } from "../shared/scene_draw.js";
import { ep09F, ep09Kv, ep09Row, ep09KvGb } from "./ep09_world.js";

const ep09MQ4 = ep09Row("Q4_K_M");
const ep09MSp = ep09F.speed;
const ep09MDesk = ep09MSp.rows[0];
const ep09MGpu = ep09MSp.rows[ep09MSp.rows.length - 1];
const ep09MFit = ep09F.fit;
const ep09MFitRow = (quant) => ep09MFit.rows.find((row) => row.quant === quant);
const ep09MOff = ep09F.offload;
const ep09MOff24 = ep09MOff.rows.find((row) => row.layers_on_gpu === 24) || ep09MOff.rows[3];
const ep09MBig = ep09F.big;
const ep09MCost = ep09F.cost;
const ep09MT = ep09Kv.typical;
const ep09MCtx = ep09Kv.by_context.find((row) => row.tokens === 8192);
const ep09MBq = ep09F.by_quant;
const ep09MBqRow = (quant) => ep09MBq.rows.find((row) => row.quant === quant);
const ep09MHalf = ep09MBig.gb / 2;
const ep09MHalfMs = (ep09MHalf / ep09MBig.gaming_gb_per_s) * 1000;

/** Scene id → { page number: More info }. */
export const ep09More = {
  "ep09-s1": {
    2: `Each new token comes from a full forward pass: the token's vector is multiplied by every matrix in every layer, from the first to the last. Each multiplication needs every number in that matrix.

So the machine must fetch all ${sceneN(ep09MQ4.weights_gb, 2)} GB of weights from memory for every single token it writes. The arithmetic itself is quick for modern chips; fetching the numbers is the slow part. Keep this in mind: it explains almost everything about speed in this room.`,
  },
  "ep09-s2": {
    1: `A GPU (graphics card) has thousands of small calculators and its own very fast memory, the VRAM. It can read that memory much faster than the processor reads the computer's ordinary memory.

But it can only work at full speed on what is inside its VRAM. If the weights, the KV cache and the working space do not all fit, something has to live in slower memory, or the model does not load at all.`,
    2: `The KV cache stores each token's keys and values for every layer, so earlier tokens are not recomputed. For a typical 8B model, per token:

2 (keys and values) × ${ep09MT.layers} layers × ${ep09MT.kv_heads} key-value heads × ${ep09MT.head_dim} numbers × ${ep09MT.kv_bytes} bytes = ${formatThousands(ep09Kv.typical_bytes_per_token)} bytes, which is ${ep09Kv.typical_kib_per_token} KiB.

${formatThousands(ep09MCtx.tokens)} tokens × ${ep09Kv.typical_kib_per_token} KiB = ${sceneN(ep09MCtx.gib, 1)} GiB. One GiB is 1,073,741,824 bytes, slightly more than a billion, so it is ${sceneN(ep09KvGb, 2)} GB.`,
    3: `Add up everything that must sit in VRAM at once:

weights ${sceneN(ep09MQ4.weights_gb, 2)} GB + KV cache ${sceneN(ep09KvGb, 2)} GB = ${sceneN(ep09MQ4.with_8k_context_gb, 2)} GB, plus working buffers of ${ep09MFit.buffer_gb[0]} to ${ep09MFit.buffer_gb[1]} GB.

Planning for the worst case, ${sceneN(ep09MQ4.with_8k_context_gb, 2)} + ${ep09MFit.buffer_gb[1]} = ${sceneN(ep09MFitRow("Q4_K_M").worst_gb, 2)} GB. A longer context means a bigger KV cache, so the same model needs more memory for longer chats.`,
  },
  "ep09-d1": {
    2: `For each file, add weights + KV cache + 1 GB of buffers and compare with the card's ${ep09MFit.card_gb} GB:

fp16: ${sceneN(ep09MFitRow("fp16").worst_gb, 2)} GB, no.
Q8_0: ${sceneN(ep09MFitRow("Q8_0").worst_gb, 2)} GB, no.
Q6_K: ${sceneN(ep09MFitRow("Q6_K").worst_gb, 2)} GB, just over: no.
Q4_K_M: ${sceneN(ep09MFitRow("Q4_K_M").worst_gb, 2)} GB, yes.

The trap is comparing only the weights with the card: ${sceneN(ep09MFitRow("Q6_K").weights_gb, 2)} GB looks fine until the KV cache and buffers are added.`,
  },
  "ep09-s3": {
    1: `Memory bandwidth is a rate, like litres per minute through a pipe: how many gigabytes the chip can read from its memory each second. It depends on the kind of memory and how many lanes connect it to the chip.

An ordinary desktop with two memory sticks reads about ${ep09MDesk.gb_per_s} GB a second. Graphics cards and some unified-memory chips read ten times that or more.`,
    2: `If every token needs all ${sceneN(ep09MSp.model_gb, 2)} GB read once, and memory delivers ${ep09MDesk.gb_per_s} GB a second, then:

time per token = ${sceneN(ep09MSp.model_gb, 2)} ÷ ${ep09MDesk.gb_per_s} = ${sceneN(ep09MSp.model_gb / ep09MDesk.gb_per_s, 4)} seconds
tokens per second = 1 ÷ that = ${ep09MDesk.gb_per_s} ÷ ${sceneN(ep09MSp.model_gb, 2)} = ${sceneN(ep09MDesk.max_tokens_per_s, 1)}

This is a ceiling. A faster processor cannot beat it, because it would only spend more time waiting for numbers to arrive.`,
    3: `Real speed falls a little short of the ceiling: memory never runs at its full rate all the time, and there is extra work besides reading the weights.

Reading your prompt is different. All the prompt's tokens can share one read of the weights, so prompt processing is limited by arithmetic rather than by memory, and is much faster per token. That is why a long prompt is read in seconds while the reply appears word by word.`,
  },
  "ep09-s4": {
    2: `Same file, same arithmetic, only the bandwidth changes:

desktop: ${ep09MDesk.gb_per_s} ÷ ${sceneN(ep09MSp.model_gb, 2)} = ${sceneN(ep09MDesk.max_tokens_per_s, 1)} tokens/s
GPU: ${ep09MGpu.gb_per_s} ÷ ${sceneN(ep09MSp.model_gb, 2)} = ${sceneN(ep09MGpu.max_tokens_per_s, 1)} tokens/s

${ep09MGpu.gb_per_s} ÷ ${ep09MDesk.gb_per_s} = ${sceneN(ep09MGpu.gb_per_s / ep09MDesk.gb_per_s, 1)}: the speed rises by exactly the same factor as the bandwidth. When comparing machines for running models, bandwidth and memory size matter more than processor speed.`,
  },
  "ep09-d2": {
    2: `Same laptop, ${ep09MBq.gb_per_s} GB/s, two files:

Q8_0: ${ep09MBq.gb_per_s} ÷ ${sceneN(ep09MBqRow("Q8_0").gb, 2)} = ${sceneN(ep09MBqRow("Q8_0").max_tokens_per_s, 1)} tokens/s
Q4_K_M: ${ep09MBq.gb_per_s} ÷ ${sceneN(ep09MBqRow("Q4_K_M").gb, 2)} = ${sceneN(ep09MBqRow("Q4_K_M").max_tokens_per_s, 1)} tokens/s

Fewer bits per weight means fewer gigabytes to read for every token. So quantisation saves memory and also speeds up generation, in direct proportion to the size of the file.`,
  },
  "ep09-s5": {
    3: `Two checks, as always: does it fit, and how fast?

Fit: ${sceneN(ep09MBig.gb, 2)} GB is more than the card's ${ep09MBig.gaming_vram_gb} GB, but less than the ${ep09MBig.workstation_gb} GB pool.
Speed: ${ep09MBig.workstation_gb_per_s} ÷ ${sceneN(ep09MBig.gb, 2)} = ${sceneN(ep09MBig.workstation_tokens_per_s, 1)} tokens a second.

The card's memory is faster, but a model that does not fit cannot use it. Unified memory trades some speed for room, which is why it is popular for running big models at home.`,
  },
  "ep09-s6": {
    3: `Each layer's weights are read from wherever they live, and the times add up because every token goes through all layers in turn. With ${ep09MOff24.layers_on_gpu} of ${ep09MOff.layers} layers on the GPU:

GPU part: ${sceneN(ep09MOff24.gpu_gb, 2)} GB ÷ ${ep09MOff.gpu_gb_per_s} GB/s = ${sceneN(ep09MOff24.gpu_ms, 2)} ms
system part: ${sceneN(ep09MOff24.cpu_gb, 2)} GB ÷ ${ep09MOff.cpu_gb_per_s} GB/s = ${sceneN(ep09MOff24.cpu_ms, 2)} ms
total ${sceneN(ep09MOff24.ms_per_token, 2)} ms, so 1000 ÷ ${sceneN(ep09MOff24.ms_per_token, 2)} = ${sceneN(ep09MOff24.tokens_per_s, 1)} tokens/s

A quarter of the weights in slow memory takes most of the time.`,
  },
  "ep09-s7": {
    2: `A millisecond (ms) is a thousandth of a second. Reading ${sceneN(ep09MHalf, 2)} GB at ${ep09MBig.gaming_gb_per_s} GB a second takes ${sceneN(ep09MHalf, 2)} ÷ ${ep09MBig.gaming_gb_per_s} = ${sceneN(ep09MHalfMs / 1000, 5)} seconds, which is ${sceneN(ep09MHalfMs, 2)} ms.

The cards work one after the other, not at the same time: card two needs card one's result. So the times add: ${sceneN(ep09MHalfMs, 2)} + ${sceneN(ep09MHalfMs, 2)} = ${sceneN(2 * ep09MHalfMs, 2)} ms per token, and 1000 ÷ ${sceneN(2 * ep09MHalfMs, 2)} = ${sceneN(ep09MBig.two_cards_tokens_per_s, 1)} tokens a second.`,
  },
  "ep09-s8": {
    1: `The file only holds numbers. A runner is the program that reads the file, puts the weights in memory, turns your text into tokens, runs the forward passes, samples each next token and shows the reply.

Runners differ in what they make easy: a chat window, a single command, or serving many people at once. They also differ in which file formats and hardware they support. They all do the same arithmetic underneath.`,
  },
  "ep09-s9": {
    1: `Time first. ${formatThousands(1000000)} tokens at ${ep09MCost.tokens_per_s} tokens a second take ${formatThousands(1000000)} ÷ ${ep09MCost.tokens_per_s} = ${formatThousands(1000000 / ep09MCost.tokens_per_s)} seconds.

There are 3,600 seconds in an hour, so ${formatThousands(1000000 / ep09MCost.tokens_per_s)} ÷ 3,600 = ${sceneN(ep09MCost.hours_per_million, 2)} hours.`,
    2: `A watt measures power; a kilowatt (kW) is 1,000 watts. Electricity is billed in kilowatt-hours (kWh): one kilowatt running for one hour.

${ep09MCost.watts} W = ${sceneN(ep09MCost.watts / 1000, 2)} kW, and ${sceneN(ep09MCost.watts / 1000, 2)} kW × ${sceneN(ep09MCost.hours_per_million, 2)} h = ${sceneN(ep09MCost.kwh, 2)} kWh.

At ${sceneN(ep09MCost.price_per_kwh, 2)} a kWh: ${sceneN(ep09MCost.kwh, 2)} × ${sceneN(ep09MCost.price_per_kwh, 2)} = ${sceneN(ep09MCost.electricity_per_million, 2)}. That leaves out the cost of buying the machine.`,
  },
};

/**
 * Put the texts on the beats they explain.
 *
 * @param {Object[]} scenes The episode's scenes.
 * @returns {void}
 */
export function ep09MoreAttach(scenes) {
  for (const scene of scenes) {
    for (const [page, more] of Object.entries(ep09More[scene.id] || {})) {
      const beat = scene.beats[Number(page) - 1];
      // One paragraph per line: the panel joins lines inside a paragraph.
      if (beat) beat.more = more.split(/\n+/).join("\n\n");
    }
  }
}
