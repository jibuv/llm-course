# How LLMs work: a film-style course

A visual, self-study course on how large language models work, from tokens and attention to
quantisation, local hardware, RAG, benchmarks and failure modes. Fourteen animated episodes
follow five words ("the cat sat on the") through a toy model, **Tiny**, whose every figure is
computed by script, so every number on screen can be checked by hand.

## Open the course

Open **`dist/index.html`** in any modern browser. It is one offline file: no install, no network.

- **→ / ←** move one page; the page number (e.g. "Page 5.2") is shown at the bottom left.
- **I** opens *More info*, a fuller explanation of the page; **R** replays the scene; **Esc** leaves.
- Step mode (the default) waits on every page; switch it off in the bar to let it play.

## What is inside

- **14 episodes** with decisions, a 15-question finale and a cheat sheet each.
- **The Lab:** four build-from-scratch exercises and four hands-on guides.
- **The Forum:** 19 real, sourced cases and a capstone.
- **The Index:** a searchable glossary of 203 terms. **Results:** weak topics and spaced review.
- **Extras** (`extras/`): two Word study aids (a 16-page cram guide and an enriched 37-page cram
  sheet), and a subject-neutral course kit for building another course with the same engine.

## Build and test

```sh
python3 build/build.py          # joins src/ into dist/index.html (standard library only)
npm test                        # JavaScript tests (Node 20 or 22, built-in test runner)
sh tools/run_python_tests.sh    # Python tests: every figure recomputes from the numbers shown
python3 tools/checks/term_order.py   # no episode uses a term before it is taught
```

No packages to install. Figures are regenerated with `python3 tools/bible/make_figures.py`.

## Documents

| File | What it is |
|---|---|
| `ENGINE.md` | The engine: scenes, widgets, quiz, pages, step mode, More info |
| `COURSE-DESIGN.md`, `SYLLABUS.md` | The owner's design decisions and the syllabus |
| `design/` | Course bible, visual design plan, engineering brief, module designs |
| `TODO.md`, `CHANGELOG.md`, `LEARNINGS.md` | Plan, release history, lessons learned |
| `HANDOVER.md` | The original handover brief the course was built from |
| `extras/` | The cram guide and cram sheet (Word) and the reusable course kit; see `extras/README.md` |
