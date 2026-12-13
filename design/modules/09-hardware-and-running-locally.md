# Episode 9: Hardware and running it locally (The Engine Room)

> Status: version 1, 2026-12-12. Captions live in the scene files, built from `bibleFigures.ep09`
> (vram, speed and cost from figures_machine.py; fit, by_quant, offload and big from
> tools/bible/figures_ep09.py). Every machine is a round illustration, as of 2026-12.

## Purpose

The prompt arrives at the machine. A 4.85 GB file and a stopwatch: what must fit in memory, why
generation speed is set by how fast memory can be read, what offloading and unified memory do,
what a second GPU buys, which runner to use, and what a million tokens costs at home.

## Learning outcomes

1. Add up what must fit: weights + KV cache + working buffers, and check it against VRAM.
2. Bound generation speed: tokens per second ≤ memory bandwidth ÷ model size, and explain why.
3. Compute the speed of an offloaded model from its two parts, and see that the slow part wins.
4. Explain unified memory and multi-GPU: more room, not more speed for one user.
5. Tell llama.cpp, Ollama, LM Studio and vLLM apart, and price a million tokens locally.

## Draws on

1: parameters. 6: KV cache, time to first token, generation speed. 8: bits per weight, file
size, GGUF, Q4_K_M.

## Colour world

Deep violet `#3D2A5C`; accent mint `#3DDBB5`. Memory (what fits) mint; the stopwatch (speed)
sun; the slow part of a split red; the GPU cyan.

## Scenes

| Id | Title | Content | Action |
|---|---|---|---|
| s1 | The Engine Room | A 4.85 GB file and a stopwatch. Every token reads every weight once. | – |
| s2 | What has to fit | 8B at Q4_K_M: 4.85 GB weights + 1.07 GB KV cache (8k context) = 5.92 GB, + 0.5–1 GB buffers. VRAM, GPU. | – |
| d1 | Will it fit? | An 8 GB card: fp16 18.07, Q8_0 10.57, Q6_K 8.63 worst case; Q4_K_M 6.92 fits. | choice |
| s3 | The speed limit | tokens/s ≤ bandwidth ÷ size: 80 ÷ 4.85 = 16.5. Memory bandwidth, tokens per second. | – |
| s4 | Four machines | 80 → 16.5; 120 → 24.7; 800 → 165; 1000 → 206 tokens/s. | slider |
| d2 | A bigger file | The laptop (120 GB/s) with Q8_0, 8.5 GB: 14.1 tokens/s. | choice |
| s5 | Unified memory | A 70B at Q4_K_M is 42.44 GB: too big for a 24 GB card; fits in 128 GB of unified memory: 800 ÷ 42.44 = 18.9. | – |
| s6 | Offloading | Q8_0 split by layers between GPU (1000 GB/s) and system memory (80 GB/s): 0 → 9.4, 16 → 17.4, 24 → 30.4, 32 → 117.6 tokens/s. | slider |
| s7 | Two cards | Two 24 GB cards hold the 42.44 GB model; each reads its half in turn: 23.6 tokens/s, the same as one card that could hold it. Multi-GPU buys room. | – |
| s8 | The runners | llama.cpp, Ollama, LM Studio, vLLM. | – |
| d3 | Which runner? | Fifty colleagues sharing one GPU server: vLLM. | choice |
| s9 | The bill | 50 tokens/s: a million tokens take 5.56 h; × 350 W = 1.94 kWh; × 0.30 = 0.58 against 0.50 for an API (illustration). | – |

## Finale quiz (15; 5 from earlier)

Memory needed, speed bound, bandwidth needed, offloaded speed, does it fit, electricity cost,
runner, multi-GPU, unified memory, a smaller file's speed; from earlier: file size (8), KV cache
for a context (6), time to first token (6), parameter counts (1), a layer's parameters (3).

## Hands on to later episodes

- Active parameters make an MoE fast but not small (10). Speculative decoding uses spare
  compute while memory is read (11). Offloading too much and running out of memory are traps (14).
