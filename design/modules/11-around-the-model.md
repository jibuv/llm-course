# Episode 11: Around the model (The Harbour) — showpiece

> Status: version 1, 2026-12-12. Captions live in the scene files, built from `bibleFigures.ep11`
> (figures_around.py and the plug-in figures_ep11.py). Every product and sum on screen is
> computed from the rounded numbers shown beside it.

## Purpose

The model's weights are frozen at training. This episode is about everything built around a
model: retrieval that hands it documents (RAG), tools it can ask a program to run, agents and
MCP, grammars that force a format, and speculative decoding that makes it faster. Everything
runs on Tiny's own sentences, embeddings and logits.

## Learning outcomes

1. Turn a query and a chunk into vectors (averaging content words) and rank chunks by cosine.
2. Diagnose a retrieval miss and fix it with more candidates plus a second check.
3. Explain how chunk size changes what can be found, and why chunks should keep meaning whole.
4. Follow a tool call (structured request → program → result in the context); tell model from program; say what an agent and MCP are.
5. Apply a grammar mask and renormalise; compute speculative decoding's acceptances and tokens per check.

## Draws on

1: the trigram table (the draft). 2: embeddings, cosine similarity. 3: softmax. 5: temperature.
6: context window (Tiny holds 6 tokens). 9: every pass reads all the weights. 10: reranker.

## Colour world

Ocean `#0D4B6E`. Document warm white (`--tone-doc`); query sun (`--tone-query`); tool rose
(`--tone-tool`); draft cyan (`--tone-draft`). Tiny's vectors keep the course's four bar colours.

## Scenes

| Id | Title | Content | Action |
|---|---|---|---|
| s1 | The Harbour | "the dog sat on the": Tiny says mat 65.5%, rug 34.2%; today's note says rug. Weights cannot read notes. | – |
| s2 | Questions into vectors | "dog rug" → average of dog and rug = [0.5, 0.45, 0.1, 0.1]; chunks the same way, 'the' and '.' left out. | – |
| s3 | Nearest neighbour | Eight chunks ranked by cosine: cat-rug 0.892 first, dog-rug 0.870 second. Vector database. | – |
| d1 | Who got it wrong? | The search handed over the cat sentence; the model only sees what it is given. | choice |
| s4 | Why it missed | cos = dot ÷ (|q| × |v|): 0.3788 ÷ (0.6874 × 0.6175) = 0.892 against 0.3725 ÷ (0.6874 × 0.623) = 0.870; dog carries 0.2 of action. | – |
| d2 | Fix the search | Fetch the top 3 and check them again: keyword hits 1, 2, 0 put the dog sentence first. | choice |
| s5 | Chunking | 56 tokens cut into 3, 4 or 7: the 4-token piece "rug . the dog" scores 1.000, half of two sentences. | slider |
| s6 | Retrieval-augmented generation | Question → vector → database → chunks pasted into the prompt → answer. Tiny's 6-token window cannot hold even one 7-token chunk. | – |
| s7 | Tool calling | 17 × 23: the model writes {"tool": "calculator", "input": "17 * 23"}, a program returns 391, the model answers. | – |
| d3 | Model or program? | Sort five jobs between the model and the program. | drag |
| s8 | Agents and MCP | A model in a loop choosing tools; MCP as one standard plug between apps and tool servers. | – |
| s9 | Grammar | At temperature 2: mat 0.547, rug 0.399, sat 0.029 …; the grammar allows only a place: 0.547 ÷ 0.946 = 0.578. | – |
| d4 | After the mask | rug's new probability: 0.399 ÷ 0.946 = 0.422. | choice |
| s10 | Speculative decoding | The trigram table drafts "on the mat"; Tiny checks all three in one pass. | – |
| s11 | Checking the draft | accept = min(1, p ÷ q): 0.734, 0.959, 0.976; all three 0.687; 1 + 0.734 + 0.704 + 0.687 = 3.125 tokens per check. MTP. | – |

## Finale quiz (15; 5 from earlier)

Cosine from parts, query vector, where to fix a miss, number of chunks, model or program,
MCP, grammar renormalising, acceptance, tokens per check, which technique; from earlier:
cosine similarity (2), softmax (3), temperature (5), truncation (6), file size (8).

## Hands on to later episodes

- Blaming the model for a retrieval miss is a trap (14). Tools and agents get judged (12).
