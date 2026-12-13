# The course engine

A film-style course engine in plain HTML, CSS and JavaScript (ES modules). No packages, no
network. It builds into one offline file, `dist/index.html`, that opens from disk. The content
that ships with it is a small demonstration (one playable episode, two sealed spines) to be
replaced by the course's own.

## Build, test, view

- Build: `python3 build/build.py` (Python 3, standard library); writes `dist/index.html`, which opens in any browser.
- Test: `npm test`, which runs `node --test` with no argument: it finds every `*.test.js`
  (Node 20 and 22; on Node 22 a folder argument such as `tests/` fails).
- Check in headless Chrome (drop `--experimental-websocket` on Node 22): `node --experimental-websocket tools/browser_check.mjs "<hash>" tools/probes/state.js <ms>`.
  It saves screenshots to `tools/.check/`; the probe prints the hash, screen and caption.

## Folder layout

```
build/             build.py joins the modules; js_rules.py enforces the module rules
src/schemas/       types.js: JSDoc typedefs only
src/domain/        pure logic (runs under Node): quiz, progress, routes, rng, timing
src/application/   player, episode player, quiz session, scene context
src/infrastructure/ browser storage for progress: save, export, import
src/interfaces/    entry point (main*.js), screens, stage, widgets, quiz formats, styles
src/content/course/ the catalogue of playable episodes and the shelf's spines (replace)
src/content/demo/  the demonstration episode: scenes, decision point, quiz, cheat sheet
tests/             node:test files mirroring src/ (tests/unit/domain/x.test.js tests src/domain/x.js)
tools/             browser_check.mjs and tools/probes/
dist/              generated; never edit by hand
```

## Routes (the URL hash)

- `#shelf` (or no hash): the shelf of episode spines.
- `#play=<episode>`: the episode, resuming at the saved scene or its first scene.
- `#play=<episode>-<scene>`: one scene, e.g. `#play=demo-s2`.
- `#quiz=<episode>`: the finale. `#sheet=<episode>`: the cheat sheet.
- `#widgets`: the widget bench.
- `&auto=1` answers every interaction for the learner, e.g. `#play=demo&auto=1`.
  `&auto=wrong` answers every interaction wrongly.

- Off the map: `#glossary` (optionally `&q=term`), `#lab`, `#guide=<id>`, `#forum`, `#results`, `#review`.

Keys: left and right step one **page** back or on (a page is one beat: scene.beat, shown as
"Page 5.2" in the bar); space pauses autoplay; R replays the scene; I opens "More info";
Escape closes that panel, or else returns to the shelf.

**Step mode** (on by default, toggled in the bar, saved in `settings.stepMode`): every page
waits for → instead of the reading time. Stepping back rebuilds the earlier page by replaying
the beats before it in fast mode (no waits, no movement, interactions answered at once), so
the picture is exactly as it was. Automated runs (`&auto=1`) always play on.

## The scene contract

A scene is a plain object (see `src/content/demo/scene_square.js`):

```js
export const demoScene1 = {
  id: "demo-s1",           // unique: the episode id, a hyphen, a letter and a number
  title: "A square",
  kind: "film",            // or "decision": freezes the picture and lets the learner act
  setup(ctx) { /* draw the starting picture into ctx.root; safe to call again */ },
  beats: [
    { caption: "Two lines at most.", run: async (ctx) => { /* animate; may await ctx.ask */ },
      more: "Optional. A fuller explanation for the More info panel.\n\nBlank lines split paragraphs." },
  ],
  more: { title: "Optional", text: ["Used for any beat without its own more."] },
};
```

Each beat's caption shows, its `run` is awaited, then the film holds for the reading time,
`max(2.5 s, 0.4 s per word)`, or in step mode waits for →. Stepping back clears `ctx.root`,
calls `setup` again and replays the earlier beats fast, so a beat's `run` must rebuild its
picture from what earlier beats drew (it does, as long as it draws only through `ctx`).
`more` (on a beat, else the scene): a string or `{ title, text }`, 15–260 words, checked by
`tests/unit/content/more_info.test.js`. Figures in it come from `bibleFigures`, as in captions.

| `ctx` member | Purpose |
|---|---|
| `root` | The scene's own SVG group, cleared when the scene ends or restarts |
| `el(tag, attrs, parent?)` | Create an SVG element; `parent` defaults to `root` |
| `animate(node, keyframes, options)` | Web Animations; resolves when done; instant under reduced motion |
| `wait(ms)` | Pause; shortened under reduced motion; holds while the film is paused |
| `countTo(node, from, to, ms, format?)` | Count a number in a text node |
| `ask(interaction)` | Hand control to the learner; resolves with the result |
| `hint(text, ms)` | Show a line in the caption area for a few seconds |
| `signal`, `reducedMotion` | Abort signal (every helper rejects when the scene is left); reduced-motion flag |

A decision point loops on a wrong answer: clear the widget's `root`, `hint`, wait, ask again
(see `src/content/demo/scene_choice.js`).

## Widgets

Pass one of these to `ctx.ask`. Each resolves with the learner's result; under `&auto=1` each
answers for the learner.

- `choice`: `{ type, root, options: [{id, label, x, y, width, height}], answer }`.
- `drag`: `{ type, root, items: [{id, label, x, y, width, height}], targets: [{id, label, colour, x, y, width, height}], pairs, answer, multi? }`. `pairs` maps item ids to target ids; `multi` lets several items share a target.
- `slider`: `{ type, root, x1, x2, y, min, max, step, value, format?, onChange?, until? }`. `until()` decides when the ask ends.
- `dial`: `{ type, root, cx, cy, r, min, max, step, value, format?, onChange?, until?, target?, tolerance? }`. A 270-degree dial.
- `marker`: `{ type, root, y, stops: [{id, x, label}], value, answer }`. Resolves with the stop id.

Positions are stage units; keep interactive artwork above y = 680.

## Quiz

A question generator is a pure function `(rng) => Question`; `rng` is seeded, so tests repeat.
A question has `id`, `concept`, `fromEpisode`, `format`, `prompt`, `answer`, `explain` and its
format's fields (`numeric`, `choice`, `multiSelect`, `order`, `table`, `chart`, `spotError`).
See `src/schemas/types.js`.

A sitting asks the episode's generators in order. The pass mark is 80%. The opening card states
it; the result card gives the score out of the questions asked.

## Cheat sheet

`episode.sheet` is `{ lines, terms }`. A line is `{ parts, note }`; `parts` is a list of
`{ text, tone? }` with `tone` one of `teal`, `ember`, `plum`, `lime`, `amber`. A term is
`{ term, definition }`.

## Adding an episode, a question or a sheet

1. Create `src/content/<name>/` with the scene files and an `episode.js` exporting
   `{ id, number, title, world, background, scenes, quiz, sheet }`. Use a short lower-case id
   such as `episode2`; scene ids are `<id>-s1`, `<id>-d1` and so on.
2. Add a `[data-world="<world>"]` colour rule in `src/interfaces/styles/tokens.css`.
3. List the episode in `coursePlayableEpisodes` (`src/content/course/catalogue.js`) and give it a
   spine in `src/content/course/episodes.js` with `available: true`.
4. A new question is an exported generator added to `episode.quiz`. A new sheet is `episode.sheet`.
5. Add tests under `tests/unit/content/<name>/`.

## Known limits

- No formula rendering. Simple arithmetic can be drawn as text; matrices, sums and similar
  notation have to be built from SVG pieces inside the scene.
- Captions occupy the bottom of the frame: keep artwork above y = 680 of 900.
- Fix shared layout rules (margins, caption zone, widget sizes) before building scenes.
- The shelf, its copy and its spines are placeholders; the home screen is expected to be replaced.
- Designed for 1280 x 720 and above; smaller sizes have not been checked.
