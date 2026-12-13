# Changelog

## 1.1.0 · 2026-12-13

- **Step mode** (default): every page waits for →; ← goes back a page, rebuilding it exactly.
  A page number (scene.beat, e.g. "Page 5.2") and the scene title sit in the bottom bar.
- **More info** (ⓘ / I): 306 fuller explanations (on 306 of 572 pages) across the 14 episodes, the Lab and the
  capstone, with the arithmetic shown step by step.
- **Fixes:** no titles over the picture (the top-left overlap); clicking an answer no longer traps
  the keyboard; about 20 overlapping or crowded labels; captions and pictures that disagreed
  with their numbers; slider bubbles fit their text.
- **Episode 1** introduces Tiny on its own page before using it.

## 1.0.0 · 2026-12-12

The full self-study course "How LLMs work", built on the engine in this folder, as one offline
file: `dist/index.html` (`python3 build/build.py`).

### The film
- 14 episodes on a journey-map home screen, following five words ("the cat sat on the") through a
  toy model, Tiny, whose every figure is computed by `tools/bible/` and never typed by hand.
- 186 scenes with captions, animated formulas drawn in SVG, decisions and interactive widgets
  (choice, drag, slider, dial, marker, vector).
- Each episode ends with a 15-question finale (fresh figures every sitting, about a third from
  earlier episodes, pictures on selected questions) and a one-page cheat sheet.

### Off the map
- **The Index:** a searchable glossary of 203 terms, each linked to the episode that explains it.
- **The Lab:** four build-from-scratch exercises on Tiny (attention by hand, training, a LoRA, a
  small RAG) and four guides for running a real model on your own machine (as of 2026-12).
- **The Forum:** 19 real cases in four case files, each quoting a real model card, README or paper
  with a link and a model answer; a 12-scene capstone that decodes a real command line and sizes a
  model, quant and settings for a given machine.
- **Results:** best scores, weakest topics, and spaced review: missed questions return after a week
  and again after a month, with fresh figures.

### Checks
- Unit tests for the engine, every episode, the practice, the forum, the glossary and spaced review;
  Python tests that recompute every figure from the numbers shown; a term-order check so no episode
  uses a term before it is taught; a browser sweep of every scene.

### Known gaps
- No r/LocalLLaMA thread is quoted yet (the site refused automated reading); see `TODO.md`.
- Dated data (glossary extras, real-world figures, guides, cases) needs a quarterly update pass.
