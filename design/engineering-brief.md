# Engineering brief: the LLM course

Version 1, 2026-12-12. Every build task refers to this file. Read with `ENGINE.md` (the
engine as delivered), `visual-design-plan.md` (look) and `00-course-bible.md` (figures).

## 1. Hard rules

1. Plain HTML, CSS and JavaScript; one offline file; no packages, CDN, network requests, or
   fonts and images from outside.
2. ES modules as the build enforces them (`build/js_rules.py`): named exports only; no
   `export default`, `export { … }`, `import * as` or `as`; relative imports ending in `.js`;
   every top-level declaration at column 0 and **every top-level name unique across the whole
   project**. Prefix names by episode and scene: `ep02s3Draw…`, `ep02Q07`.
3. One purpose per file, about 200 lines at most. Generated files (`src/content/bible/figures.js`)
   are exempt.
4. `src/domain/` is pure and runs under Node: no DOM, timers or unseeded randomness.
5. `src/content/` is data and scene scripts, with no engine logic.
6. **Every figure comes from `bibleFigures`** (`src/content/bible/figures.js`), generated from
   the bible scripts. A scene never types a number that the bible holds. Arithmetic a scene
   shows (a sum of products, a division) is computed in code from bible figures and rounded
   with `src/domain/format.js`.
7. British English on screen. Nothing on screen says "module", "lesson", "slide" or "next".
   No personal names or pronouns for people in the story; the learner is "you".
8. Terms follow the spine: `python3 tools/checks/term_order.py` must pass.
9. Tests: `npm test` (Node's runner, `*.test.js` mirroring `src/`) and
   `tools/run_python_tests.sh` (bible and checks). Both must pass before a task is done.

## 2. Layout of the course code

```
src/content/bible/figures.js        generated; import { bibleFigures }
src/content/epNN/                    one folder per episode: episode.js, scene_*.js,
                                     questions_*.js, sheet.js, styles in src/interfaces/styles/epNN*.css
src/content/course/catalogue.js      playable episodes
src/content/course/stations.js       the journey map's stations and lines (data)
src/content/glossary/                glossary entries (dated)
src/domain/formula/                  formula layout: pure, measured boxes
src/interfaces/formula/              draws laid-out formulas into SVG and builds them term by term
src/interfaces/widgets/              existing widgets plus token strip and editable vector
src/interfaces/screens/map*.js       the journey map (replaces the shelf as home)
```

## 3. The scene contract

As in `ENGINE.md`: `{ id, title, kind, setup(ctx), beats: [{ caption, run }] }`, ids
`epNN-sK` for film scenes and `epNN-dK` for decision points. Each scene must restart
cleanly from `setup`, stop cleanly when aborted, honour reduced motion, play through under
`&auto=1` and `&auto=wrong`, keep artwork above y = 680 and inside the 1600 × 900 stage, and
never leave the frame still for more than about two seconds (ambient drift is enough).

Captions are at most 30 words and two lines. A beat's caption describes what the picture
does during that beat.

## 4. Formulas

A formula is a tree of plain objects built with helpers from `src/domain/formula/`:

```js
fRow([fVar("s"), fOp("="), fFrac(fRow([fVar("q"), fOp("·"), fVar("k")]), fSqrt(fNum("2")))])
```

Node kinds: `num`, `var` (italic), `op`, `text`, `row`, `frac`, `sup`, `sub`, `sqrt`,
`paren`, `matrix` (rows of cells, with brackets), `sum` (Σ with limits). Each node may carry
`id` (to animate it) and `tone` (a colour token name). Layout is pure: `formulaLayout(node,
metrics)` returns boxes with x, y, width, ascent and descent, using a character-width table
for the formula font so it runs under Node and is tested there. Drawing
(`formulaDraw(ctx, layout, x, y)`) creates SVG text and lines and returns a map of id → SVG
group, so a scene can reveal, colour or move a term. `formulaBuild(ctx, groups, ids, ms)`
reveals terms one after another.

## 5. New widgets

- **Token strip** (`type: "tokens"`): a row of token pills. Modes: `split` (the learner
  clicks the gaps between characters to cut a word into pieces; resolves with the cuts) and
  `pick` (choose one or more tokens).
- **Vector** (`type: "vector"`): four bars in the dimension colours with editable values
  (drag a bar or type a number; keyboard arrows step by 0.1). `onChange` reports the values,
  `until` ends the ask.

Both have a keyboard path, a visible focus ring and an automatic answer for `&auto=1`.

## 6. Quiz

As in `ENGINE.md`: generators `(rng) => Question`, about 15 per episode, about a third drawn
from earlier episodes (their `fromEpisode` says which). Figures come from `bibleFigures` or
are generated with the seeded rng from formulas the bible defines (for example a fresh logit
list run through softmax). Judgement questions are `choice`, `multiSelect` or `order`.
Every option has a `why`.

## 7. How each task is checked

- `npm test`, `tools/run_python_tests.sh` and `python3 tools/checks/term_order.py` pass.
- `python3 build/build.py` succeeds.
- `tools/browser_check.mjs` on every new scene with `&auto=1`: no console errors, the last
  caption reached, nothing outside the stage, and the frames at each beat looked at.
