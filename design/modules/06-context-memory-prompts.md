# Episode 6: Context, memory and prompt design (The Scroll) — showpiece

> Status: version 1, 2026-12-12. Captions live in the scene files, built from `bibleFigures.ep06`
> (and ep04's keys and values for Tiny's cache). Real-model figures are labelled Illustration.

## Purpose

The reply is written back onto the scroll, and the scroll has an end. The context window and what
falls off it; the KV cache (Tiny's own keys and values, kept); why attention's cost grows with the
square of the length; how big a real cache is and how grouped-query attention shrinks it; fast
prompt processing against slow generation; chat templates, system prompts, base and instruct
models; and what that means for deciding what to put in a context.

## Learning outcomes

1. Explain the context window and what truncation does, with Tiny's example.
2. Explain what the KV cache stores and why it is safe to keep (the causal mask).
3. Compute attention scores for n tokens, n(n+1)/2, and what doubling the context does.
4. Compute a KV cache's size: 2 × layers × KV heads × head size × bytes × tokens; explain GQA.
5. Compute time to first token and generation time from the two speeds.
6. Explain chat templates, special tokens, system prompts, base and instruct models, and the cost of every token put into a context.

## Draws on

2: tokens, BPE. 4: keys, values, causal mask, heads. 5: one token at a time.

## Colour world

Wine `#4C1D2E`. Prompt light; cache sun; cost coral; window edge cyan.

## Scenes

| Id | Title | Content | Action |
|---|---|---|---|
| s1 | The Scroll | The reply is written onto the scroll; Tiny's window holds 6 tokens and is now full. | – |
| s2 | The context window | A model attends only within its window, counted in tokens; real windows 4,096 to 131,072 (Illustration). | – |
| s3 | Running out of room | Drop the oldest tokens: mat 65.1%, 65.3%, 64.9%, then with only "on the" left, dog 71.8%. | – |
| d1 | What can it see? | A window of 6 and a text of 8: the last 6 tokens. | choice |
| s4 | The KV cache | Tiny's keys and values for the five tokens, 8 numbers a token, 40 in all; the new token adds only its own. | – |
| s5 | The cost of attention | Scores: n(n+1)/2: 5 → 15; 1,000 → 500,500; 2,000 → 2,001,000; 4,000 → 8,002,000. | – |
| d2 | Double the prompt | 2,000 → 4,000 tokens: about 4 times the attention work. | choice |
| s6 | How big is the cache? | 2 × 32 × 8 × 128 × 2 bytes = 131,072 bytes = 128 KiB a token; 8,192 tokens 1 GiB; 131,072 tokens 16 GiB; without GQA, 4 times as much. | – |
| s7 | Reading fast, writing slow | 2,000 tokens/s reading, 50 tokens/s writing: an 8,000-token prompt takes 4.0 s; a 500-token reply 10.0 s. | – |
| s8 | Chat templates | Markers for system, user and assistant turn a conversation into one text; the model writes after the assistant marker. | – |
| s9 | Base and instruct | A base model continues text; an instruct model answers in its template. | – |
| d3 | Missing markers | An instruct model fed plain text without its template: replies go odd. | choice |
| s10 | Designing the context | Every token costs memory and time and competes for attention: include what is needed, put instructions first and the question last. | – |

## Finale quiz (15; 5 from earlier)

KV bytes per token, cache size in GiB, attention scores, doubling, time to first token, generation
time, truncation, GQA, base or instruct, chat template; from earlier: attention score (4), causal
mask (4), temperature (5), sampling band (5), vocabulary size (2).

## Hands on to later episodes

- Instruction tuning makes instruct models (7). The cache's memory joins the VRAM sum (9).
- Wrong chat template and silent truncation are traps (14).
