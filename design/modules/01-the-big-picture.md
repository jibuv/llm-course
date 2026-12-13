# Episode 1: The big picture (The Overlook)

> Status: version 1, 2026-12-12, written after the pilot. Following the pilot's practice, the
> exact captions live in the scene files (built from `bibleFigures`, so no figure is typed);
> this design fixes the content, the figures and the learner's actions.

## Purpose

From the Overlook the learner sees the whole journey once: what a language model does (one
job: give every token a probability of coming next), how a reply is built from that one job,
the old way of doing it (counting word sequences) and why it breaks, what the "7B" in a name
counts, the difference between training and inference, and between open weights and an API.

## Learning outcomes

1. Describe a language model as a next-token predictor and explain how a reply is built by
   repeating one step.
2. Calculate a next-word probability from counts: P(w | context) = count(context w) ÷ count(context).
3. Explain why longer contexts predict better and why count tables cannot scale (V^n contexts,
   zero counts).
4. Say what a parameter is and read "7B", "70B".
5. Distinguish training from inference, and open-weights models from API models, and choose
   between them in a scenario.

## Draws on

Nothing: first episode. Terms introduced: see the spine (episode 1).

## Colour world

Dusk blue `#1B2F6B`. Prompt light for the prompt and reply; sky `#7FC8FF` for counts and the
old way; sun `#FFC23D` for probabilities; rose `#FF8FB1` for the model's own numbers
(parameters); lime right, signal red wrong.

## Scenes (figures from `bibleFigures.ep01` and `.tiny`)

| Id | Title | Content | Learner action |
|---|---|---|---|
| s1 | Five words | The prompt is typed letter by letter; the camera pulls back to the journey map's main line. | – |
| s2 | One job | Tiny's probabilities for the next token: mat 65.1%, rug 34.7%, the other eight share 0.2%. | – |
| d1 | Before Tiny answers | The ten training sentences on screen; which word is most likely after the prompt? Right: mat (count it). | choice |
| s3 | A reply, one token at a time | mat (65.1%) joins the text; Tiny runs again; "." (100.0%). The loop. | – |
| s4 | The old way: counting | "on the" occurs 6 times: mat 4, rug 2. P(mat \| on the) = 4 ÷ 6 = 0.667, built term by term. | – |
| d2 | After "to the" | P(cat \| to the)? Options computed from the counts: 1 ÷ 4 (right), 6 ÷ 20 (ignores "to"), 1 ÷ 10 (per sentence), 1 ÷ 20 (every "the"). | choice |
| s5 | Longer context, sharper guess | After "the": cat 30%, dog 30%, mat 25%, rug 15%; after "on the": mat 66.7%, rug 33.3%. Contexts to count: 10, 100, 1,000 for Tiny; 128,000² for a real vocabulary. | – |
| s6 | The zero problem | "on the dog" counted 0 times, so probability 0. Tiny gives dog about 0.0000005: tiny, never zero. After "to the" the counts say 25% each; Tiny says rug 54.6%: it shares what it learned from "on the". | – |
| s7 | Parameters | Tiny's 184 parameters as dots; "7B" = 7,000,000,000, about 38 million Tinies. | – |
| s8 | Training and inference | Training: Tiny's error falls from 2.64 to about 0.42 in 400 steps (the real curve). Inference: the numbers stay fixed; the prompt goes in, probabilities come out. | – |
| s9 | Two ways to get a model | Open weights: a file of parameters you run yourself. API model: a service you send text to. | – |
| d3 | Which kind fits? | Scenario: notes that may not leave the building. Right: open weights run locally; consequences shown for the API choice. | choice |
| s10 | The road ahead | The prompt heads along the main line to the Splitter. | – |

## Finale quiz blueprint (15, all from episode 1: there is no earlier episode)

Counts to probability (numeric), contexts to count V^n (numeric), steps of generation (order),
training or inference (choice), parameter ratio (numeric), open weights vs API (multiSelect),
the zero problem (choice), counts table (table), wrong denominator (spotError), runs per reply
(numeric), longer context (choice), remaining probability (numeric), scenario (choice), most
likely token (choice), what training changes (choice).

## Cheat sheet

Next-token prediction; P(w | context) = count(context w) ÷ count(context); probabilities over
the vocabulary add to 1; contexts = Vⁿ; zero counts; 7B = 7 × 10⁹ parameters; training changes
parameters, inference does not; open weights vs API.

## Hands on to later episodes

- Tiny's numbers come from embeddings (2) and a transformer (4); probabilities from logits (3, 5).
- The loop of s3 returns as the context window and the KV cache (6).
- Training is taken apart in episode 3; parameters' memory cost in episode 9.
