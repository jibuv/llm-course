# Handover: the LLM course

Written 2026-12-12 for the agent taking this course over. Start here.

This folder is self-contained. Everything you need is in it; do not rely on anything outside
it. Where something is still to be delivered into the folder, this file says so.

## The assignment

Build a visual, film-style, self-study course on how LLMs work, to the syllabus in
`SYLLABUS.md` (14 modules plus practice, case bank, capstone and glossary). Every concept is
explained by a proper animation, and the maths is shown wherever a topic needs it.

**Status: the course itself is not designed or built yet.** The syllabus, the owner's decisions and a working engine with a small demo exist.

## What is in this folder

| File | What it is |
|---|---|
| `SYLLABUS.md` | The agreed syllabus. Topics were added one by one at the owner's request; do not drop any. |
| `COURSE-DESIGN.md` | Every decision the owner has made about this course. Read it before anything else. |
| `AGENTS.md` | The owner's working rules: plan first, approval before code, file size, learning log. |
| `design/` | Empty. Your course bible, visual design plan, engineering brief and module designs go here. |
| `reference/worked-examples/` | Six examples of the method from an earlier course on another subject. See its own `README.md`. |
| `tools/browser_check.mjs` | Opens a built page in real headless Chrome, takes screenshots, runs a probe and prints console errors. |
| `src/`, `build/`, `tests/` | The course engine, delivered into this folder. See `ENGINE.md`. |

## The engine

The engine is in this folder: `src/`, `build/`, `tests/`, `tools/probes/` and `package.json`.
`ENGINE.md` says how to build, test and view it, and how to write scenes, widgets, quiz
questions and cheat sheets. It has:

- a build script that joins plain ES modules into one offline HTML file;
- an episode player with film controls, captions and a decision-point look;
- widgets: drag to slot, slider, dial, marker, choice;
- a quiz engine with seven question formats and figures regenerated on each attempt;
- a cheat sheet screen and progress saved in the browser, with export and import;
- unit tests and a browser check.

It ships with a demonstration episode and placeholder spines, so the course's own content can be
written against a working player.

What the engine does not have, and this course needs:

- **Formula rendering.** The engine has only drawn simple arithmetic as text. This course
  needs matrices, sums, softmax, gradients and the like, built up term by term. That is a
  decision for the owner: draw the maths in SVG with your own small layout code, or bundle a
  formula library into the offline file (a new dependency, which needs approval, and which
  brings its own fonts).
- **A home screen and story frame of its own.** The shelf is a placeholder with neutral copy.
- **Possibly new widgets** (for example a matrix whose cells can be edited, or a token strip).

## The method

1. **Course bible first.** One document as the single source of truth: the story, every
   canonical figure, and a spine saying which module introduces each concept and which reuse
   it. For this course the heart of the bible is the toy model: its vocabulary, embeddings,
   weights and worked numbers, fixed once and reused in every module. Calculate those numbers
   with scripts so they reconcile; do not type them by hand.
2. **Module designs,** one per module, drafted from a written brief, reviewed in writing,
   revised, then corrected and signed off.
3. **A visual design plan** and **an engineering brief.**
4. **A pilot module** to settle the look, with a checkpoint where the owner sees the home
   screen and one scene before the rest is built.
5. **Scene scripts** with exact captions and figures, written before the scenes are built,
   and every built scene reviewed in a real browser.

## Lessons from the earlier course

- **A module may use only terms introduced in it or earlier.** Check this mechanically.
- **Never invent a figure while drafting.** Flag a missing figure; the bible supplies it.
- **Figures shown together must agree.** A scene was caught showing a loss of 20 beside
  labels that added up to a profit of 60.
- **Review in a real browser, by looking.** Passing tests said nothing about overlapping
  labels, half-empty frames or widgets that never appeared. Capture frames at each beat.
- **Check the page with `tools/browser_check.mjs`** as you build, and limit the number of
  check rounds spent on any one scene.
- **If you run several agents side by side,** give each a separate set of files and its own
  build output, and split shared files beforehand.
- **Decision points must not be guessing games,** and nothing early may spoil a later reveal.
- **A checkpoint with the owner on the look, early,** saved rework.

## Privacy

Do not send the owner's name, email or other personal details to any outside service.

## Rules that apply here

- `AGENTS.md` in this folder: a `TODO.md` plan approved by the owner before any code, one clear
  purpose per file, about 200 lines per file, a `LEARNINGS.md` entry at the end of each
  session, and a `CHANGELOG.md` on completion. Keep all three files in this folder.
- Machine facts: Python 3.13 (the standard library is enough for the build), Node v20.19.4
  (its built-in test runner; the browser tool needs `--experimental-websocket`), Google Chrome
  and ffmpeg installed. The folder is not a git repository.
- The `frontend-design` plugin is installed; use it for the visual design plan.

## Open questions for the owner

1. **The story.** "Follow one prompt through the model" was proposed but never worked out.
   Confirm it, or propose a better frame, before designing modules.
2. **Formula rendering:** hand-built in SVG, or a bundled library (needs approval).
3. **The real model for the labs:** which model and which runner the learner is expected to
   have, and whether the labs run inside the course or on the learner's own machine.
4. **How current to be.** The field changes monthly; decide how the glossary and the model
   examples are kept up to date after release.
5. **The case bank** needs real posts, model cards and benchmark tables: who supplies them,
   and whether quoting them is acceptable.

## Suggested first steps

1. Read `COURSE-DESIGN.md`, `SYLLABUS.md`, `AGENTS.md` and the worked examples.
2. Put the open questions to the owner.
3. Write the course bible, including the toy model and its worked numbers.
4. Write this folder's `TODO.md` and get it approved.
