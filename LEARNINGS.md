# Learnings (append-only)

## 2026-12-12 — Handover, plan and baseline

### What Worked
- Rebuilding the folder from the three bundles: the uploads had random prefixes, so they were
  copied under the names `unpack.py` expects. 127 files written, matching the 5 + 7 + 115 file
  markers in the bundles.
- Putting the README's open questions to the owner as one round of five, each with a
  recommendation; the owner accepted all of them in one reply.
- Looking at the browser-check screenshots, not only the console output.

### What Didn't
- `node --test tests/` (as documented in `ENGINE.md` and `package.json`) fails on this
  machine's Node 22: a folder argument is read as a file. The glob form passes all 137 tests.
- The machine facts in the README (Node v20.19.4) do not match this machine (v22.23.5).

### User Preferences Surfaced
- "go with your recommendations": the owner is happy to delegate decisions when each comes
  with a clear recommendation.
- Tutor attitude: explain in plain, high-school terms, without skipping steps.

### Decisions & Rationale
- Story: one prompt's journey, with a map home screen; "the factory" and "the critics" for
  the episodes off the journey.
- Formulas drawn in SVG by our own code: no dependency and no embedded fonts.
- Labs run on the learner's machine; dated data files for anything that goes out of date.
- `TODO.md` before the course bible, because `AGENTS.md` forbids files before an approved plan.

### Tags
#handover #planning #environment #user-preference

## 2026-12-12 — Course bible, engine additions and pilot episode 2

### What Worked
- Training Tiny for real (scalar autograd, 400 Adam steps, seed 7) and rounding its weights:
  every figure reconciles, and the model's behaviour gave teaching moments for free (head 2
  attends to "sat"; switching it off gives "dog"; 2-bit quantisation flips the answer to rug;
  "dog rug" retrieves the cat sentence).
- Captions as template strings built from `bibleFigures`: no figure typed by hand anywhere.
- The term-order checker caught real slips ("matrix" in episode 2, "Q4" in code comments).
- Looking at every frame: found tiny fonts (CSS beats SVG presentation attributes), labels on
  lines, overflowing sheets, tokens spilling off stage, swapped-looking labels.
- A probe that clicks and awaits (`awaitPromise`) checks navigation, not just rendering.

### What Didn't
- `font-size` as an SVG attribute is overridden by the engine's CSS: set sizes in `style`.
- Animating CSS `transform` on an SVG node replaces its `transform` attribute: wrap or fade.
- The dial in release mode resolves on every arrow key: unusable for "set it to a target" by
  keyboard. Use a choice of computed answers instead.
- A scene with `kind: "decision"` is frozen for all its beats: split film and decision.
- Ten glossary terms overflow the one-page cheat sheet: six fit.

### User Preferences Surfaced
- "you have complete freedom to continue working, take appropriate decisions and keep building
  the modules one after the other. update me the status in between."

### Decisions & Rationale
- The pilot module design doubles as the scene script (exact captions) to save a round.
- Tiny is word-level; BPE is shown on the same corpus as a separate illustration.
- Home screen: a transit map (journey line, factory, critics, engine, outer, repair lines).

### Tags
#bible #formula #pilot #browser-review #user-preference

## 2026-12-12 — Episodes 1 and 3; figures made reproducible on screen

### What Worked
- Shared scene helpers (`content/shared/scene_draw.js`) made episodes 1 and 3 quicker than the pilot.
- Wrong options computed from real mistakes (wrong denominator, forgot the bias, 1 − p, log base 10)
  make decisions that teach, not guess.
- The bible consistency test caught a real disagreement: softmax of logits shown to 2 decimals gave
  65.3% where the bible said 65.1%.

### What Didn't
- Probabilities computed from unrounded logits cannot be recomputed from the logits on screen. Fix:
  Tiny reports its logits to 2 decimals, and every probability is computed from those (training
  is unaffected). The same rule for the MLP: compute the shown layer from its shown inputs.
- A hand-typed figures table in the bible drifted at once; it is now generated (`bible_table.py`).
- The "no next" rule was too broad for an episode about next-token prediction: it now bans only
  navigation phrases ("next episode", "next scene").
- The drag widget's type is large: labels longer than about 20 characters overflow.

### User Preferences Surfaced
- "Continue": the owner accepted the look of the pilot without changes.

### Decisions & Rationale
- Episode 3's quiz reuses five generators from episodes 1 and 2 for spaced practice.

### Tags
#figures #consistency #episodes #quiz

## 2026-12-12 — Episode 4, the transformer

### What Worked
- Extending "shown numbers reproduce" into the model: in figure mode Tiny rounds its normalised
  inputs, queries, keys (before and after RoPE), values and scores to 2 decimals and continues
  from them. Every worked step on screen now recomputes exactly; a test checks the softmax.
- The attention beams (thickness = weight) and the masked grid make attention visible at a glance.

### What Didn't
- Short top-level names (`W`, `H2`, `ep04Layers`) collided across files: the build's uniqueness
  rule caught it. Prefix every top-level name with the episode and scene (`ep04s5W`).
- A bible key named `ablation` tripped the term checker (an episode-13 term): rename data keys too.
- Rotating an SVG group with CSS left the label upside down; draw a static ghost instead.

### Decisions & Rationale
- Mat's probability moved 65.1% → 65.3% → 65.1% as rounding rules were tightened; scenes read the
  bible, so nothing had to be retyped.

### Tags
#transformer #figures #naming

## 2026-12-12 — Episode 5, generating text

### What Worked
- Seeded draws in the bible make "the seed" concrete: seed 42 gives rug 6, mat 3, cat 1; seed 7
  gives rug 9, mat 1.
- A slider that recomputes softmax(z ÷ T) live from the bible's 2-decimal logits matches the
  bible's temperature table exactly at every mark.

### What Didn't
- A min-p ratio whose cut-off equalled a probability at the shown rounding (0.029 vs 0.029) would
  have been unreadable: choose example parameters with clear margins.
- Rotating the wheel turned its labels upside down: spin a needle instead.
- "Slide" in a caption tripped the banned-word test (meant for presentation slides).

### Tags
#sampling #figures #widgets

## 2026-12-12 — Episode 6, context and memory

### What Worked
- Running Tiny on its own prompt with the oldest tokens dropped gave a real truncation story:
  mat ~65% while "sat" is in view, then dog 71.8% from "on the" alone.
- Showing Tiny's actual keys and values (from episode 4) as the KV cache tied two episodes together.

### What Didn't
- SVG drops leading spaces in text: use non-breaking spaces ( ) inside formula text pieces.
- Screenshot times estimated from caption length often land in the next scene: capture earlier.
- "fine-tune" slipped past the term checker (the spine has "fine-tuning"): word forms matter.

### Tags
#context #kv-cache #svg

## 2026-12-12 — Episode 7, how models are made

### What Worked
- A real LoRA on Tiny gives an honest overfitting story: rug wins at step 100 (74.3%) while
  "the cat" and "the dog ran to the" change their answers.
- The syllabus's framing (who writes the text, what it is graded against) as one table across two
  scenes keeps eight methods apart.

### What Didn't
- Captions crept past 32 words twice; the test caught both. "lesson" in a caption tripped the
  banned-word rule.

### Tags
#fine-tuning #lora #kl

## 2026-12-12 · Episode 8, Quantisation and file formats

### What happened
- Built The Press: 9 film scenes, 3 decisions, 10 new questions plus 5 from earlier episodes.
  Every figure comes from bibleFigures, including real QAT and QAD runs on Tiny (qat.json).
- The number line draws the 4-bit grid as multiples of the scale; weights snap onto it.

### What I learned
- Two true figures can still contradict each other on screen. Plain 3-bit rounding gives a loss
  of 2.889 when every matrix is squeezed, but 0.526 when only W1 is (the imatrix demo). The
  scene has to say which one it is.
- `-1 % 2` is -1 in JavaScript, so "odd" tests need Math.abs.
- One-letter module constants (S, Q, I, B) clash across the joined bundle; prefix every name.
- "GPU" is an episode 9 term: ep08 says "graphics card".
- sceneN(4.85, 1) shows 4.8 (4.85 is not exact in binary); show 4.85 instead of a rounded value.

### Tags
#quantisation #gguf #qat

## 2026-12-12 · Episodes 9–14, built in parallel

### What happened
- Six forked helpers built episodes 9–14 at once, one each, then I integrated: 81 new scenes,
  90 questions. Full suite: 240 JS tests, 30 Python tests, term check over 142 files, build of
  208 files, and every new scene played in the combined build with no page errors.
- To make parallel work safe: make_figures.py now merges optional plug-ins figures_ep09.py …
  figures_ep14.py (a failing plug-in is reported and skipped; outputs are written atomically),
  and each helper viewed its scenes from a private copy of src with --src/--out.

### What I learned
- Isolation rules made the parallel build work: own folders only, prefixed names, shared files
  (catalogue, TODO, LEARNINGS, shared Python) left to the integrator.
- A reported "slider never finishes" was the test, not the widget: the player holds each caption
  for its reading time, so browser checks must wait about 14 s after the last move.
- Products shown on screen must be computed from the rounded figures beside them
  (speculative decoding: 0.734 × 0.959 × 0.976 = 0.687, not the unrounded 0.688).
- Facts about Tiny belong to Tiny's figures (tiny.window), not hard-coded in one episode.
- Bible rule 4: no vendor names in scenes; formats are terms, makers are not. Episode 8 fixed.
- Each world needs --colour-deep-water in its CSS, or the stage is black.
- Name clashes also happen inside one episode; prefix with the scene (ep12s7Seen).

### Tags
#parallel #integration #rounding

## 2026-12-12 · Off the map: Index, Lab, Forum, Results; polish

### What happened
- I built the shared plumbing first: routes (#glossary, #results, #review, #lab, #forum, #guide=id),
  an HTML page layer for reading screens, hub/guide/glossary/results screens, map signs, and data
  stubs as contracts. Then four forked helpers filled the glossary (203 terms), the Lab (4 exercises,
  4 guides), the Forum (19 sourced cases, a capstone) and a polish pass (quiz pictures, ep02 helpers,
  quiz recall), while I built spaced review (domain/review.js) and the results page.
- Final check: 278 JS tests, Python tests, term check, build of 260 files, and a browser sweep of
  all 229 scenes with no page errors.

### What I learned
- Writing the contracts (stub files with documented shapes) before forking made parallel work
  conflict-free: every helper filled its own file and none needed a shared change mid-way.
- An HTML overlay suits reading screens (scrolling, real text boxes, links); keep the SVG stage
  for the film. Update the hash with history.replaceState while typing, or the router redraws.
- Spaced review needs every answer, not only the misses: the quiz summary now carries `asked`.
- A stub RNG that always returns the same value hangs any generator that loops until it gets a
  suitable number; tests should use the real seeded RNG.
- Verify anything a learner will paste into a shell (install scripts) against the official page,
  even when a helper reports it checked: `curl … | sh` from a wrong address would be dangerous.
- Real sources only: when Reddit refused, the right move was another real source, not a made-up post.

### Tags
#spaced-review #glossary #case-bank #parallel

## 2026-12-13 · Owner feedback: step mode, pages, More info, page-by-page review

### What happened
- Owner reported: top-left overlap, autoplay too fast, a click trapping the keyboard, Tiny not
  introduced, thin concepts. Engine: pages (scene.beat), step mode by default, ← rebuilds a page by
  replaying earlier beats in fast mode, a More info panel, titles moved to the bottom bar, widgets
  release focus when done. Then five helpers reviewed every page (572) and added 306
  More info notes. Also packaged a subject-neutral kit for the owner's next course.

### What I learned
- Reproduce a reported bug before fixing: the "click outside to continue" bug was not a pause at
  all, but focus left on a dead button (keys swallowed) and a stale "in use" flag that kept the
  title pinned over the picture, which was also the top-left overlap.
- Going back a page in an animation needs a rebuild, not an undo: replaying earlier beats with
  zero-time waits and animations, and interactions auto-answered, gives the exact picture.
- A page-by-page screenshot tool (step mode makes it deterministic) is what made a full review possible.
- A shared panel over the picture will cover something on some page: give it a "move to the other side".

### Tags
#step-mode #more-info #review #user-feedback
