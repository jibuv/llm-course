# Episode 14: Traps and failures (The Repair Shop) — finale

> Status: version 1, 2026-12-12. Captions live in the scene files, built from `bibleFigures`
> (ep05, ep06, ep07, ep08, ep11, ep12 and ep14). Two new figures were computed on Tiny for this
> episode in `tools/bible/figures_ep14.py`: a repetition penalty on "the", and the order of
> temperature and min-p.

## Purpose

The course ends in a repair shop. Broken set-ups come in as tickets, each with one symptom. The
learner diagnoses the symptom first and then sees the cause on Tiny, with real figures: every
trap is one the course planted earlier and can now be measured. It ends with a checklist of what
to check, in order.

## Learning outcomes

1. Tell apart the usual causes of bad output: sampler settings, silent truncation, the wrong chat
   template, over-aggressive quantisation, a fine-tune that forgot, a retrieval miss, and a
   difference that is only noise.
2. Show each cause with a number: a probability, a loss, a cosine or a standard error.
3. Explain why the order of samplers matters (temperature before min-p lets "sat" in).
4. Work out whether a benchmark gap is bigger than its noise.
5. Follow a fixed checklist before blaming the model.

## Draws on

5: temperature, min-p, repetition penalty. 6: context window, truncation, chat template.
7: LoRA, overfitting, catastrophic forgetting. 8: quantisation. 11: RAG, retrieval.
12: benchmark, standard error.

## Colour world

Workshop teal `#21404A`. Healthy output in prompt light; the symptom in red (`--tone-wrong`); the
cause in amber; the fix in lime.

## Scenes

| Id | Title | Content | Action |
|---|---|---|---|
| s1 | The Repair Shop | Seven tickets, each a symptom. Diagnose before you blame the model. | – |
| d1 | Ticket: "sat on the sat" | Settings card: temperature 5, min-p 0.1 applied after temperature. Diagnose. | choice |
| s2 | Too hot | At T = 5, sat 10.3% (T = 1: 0.2%). Temperature first, then min-p: sat keeps 11.1%; min-p first: only mat and rug survive, sat 0. | – |
| d2 | Ticket: "sat on to" | Repetition penalty 2.0 in the settings. Diagnose. | choice |
| s3 | Samplers fighting | Slider over penalty 1, 1.3, 2, 3: "the" after "the cat sat on" 95.9% → 49.9% → 2.4% → 0.2%. | slider |
| s4 | Silent truncation | The window drops the oldest tokens: with 3 dropped, "on the" → dog 71.8%. | – |
| s5 | Squeezed too far | 2 bits: rug 66.7%, loss 5.94; 4 bits: loss 0.477. | – |
| d3 | Ticket: "rug, everywhere" | Switched to a much smaller file; answers changed. Diagnose. | choice |
| s6 | The wrong template | Markers the model never saw: it keeps writing the user's turn or prints the markers (Illustration). | – |
| s7 | The fine-tune that forgot | LoRA towards rug, 100 steps: target rug 34.7% → 74.3%; "the cat" sat 79.5% → 46.5%, ran wins; "the dog ran to the" now says cat. | – |
| d4 | Ticket: "better at one thing, worse at others" | Diagnose. | choice |
| s8 | Blame the retrieval | "dog rug" retrieves the cat sentence (0.892 over 0.870); the model answered faithfully. | – |
| s9 | A difference that is noise | 72% vs 68% on 200: gap 4.0 points, SE of the gap 4.6, 0.87 SEs. | – |
| s10 | The checklist | Template, context, samplers, quantisation, retrieval, fine-tune, enough test prompts. | – |

## Finale quiz (15; 5 from earlier)

New: temperature ratio, penalty ratio, sampler order, symptom to cause, tokens dropped,
standard error, gap in standard errors, catching forgetting, template symptom, retrieval blame.
From earlier: min-p (5), truncation and chat templates (6), overfitting (7), file size (8).
