# Visual design plan

Version 1, 2026-12-12. Applies to the whole course. Read with `00-course-bible.md` (story,
figures) and `engineering-brief.md` (code). The `frontend-design` plugin named in the README
is not available in this environment; this plan follows its method by hand: brief, concept,
system, check against the brief.

## The brief

The owner: "modern, new age, highly visual, proper animations, colourful, people shouldnt feel
they are training, it should be like they are watching a movie, interspersed with quizzes and
learning. dont follow the traditional style of layouts, go out of the box." For this course:
proper animations explaining each concept, covering the maths wherever it is required.
Fonts: whatever is available on most PCs; nothing downloaded or embedded.

Subject: the inside of a language model, which nobody can see. The film's job is to make it
visible: numbers as light, vectors as coloured bars, attention as beams, probability as
weight. Audience: curious, technical, wants to become fluent on r/LocalLLaMA.

## Concept: "the inside, lit up"

The model is a dark place made of light. Every scene is a deep, saturated colour field (never
white, never near-black) in which numbers glow. Things that are data are luminous; things that
are structure (lines, grids, matrix brackets) are thin and quiet. The camera is always
somewhere: above the map, inside the tower, at the wheel.

## Layout: a screen, not a page

- **The stage** is one SVG of 1600 × 900 units filling the window, letterboxed in ink.
  No header, sidebar, card grid or "next" button.
- **Captions** sit in the lower band (y 720–900), left-aligned, two lines at most.
- **Artwork** stays above y = 680. Interactive artwork stays above y = 680 too.
- **Safe margins:** 80 units left and right, 60 at the top.
- **Controls** are the engine's film controls: they fade in on pointer movement.
- **Decision points are freeze frames:** the picture cools, a bright frame line is drawn and
  the question is asked on the picture. The learner acts on the drawing.
- **Formulas** are part of the picture: built term by term in the formula font, with each
  term in the colour of the thing it stands for, placed beside the drawing it describes
  (never in a separate "maths panel").

## The home screen: the journey map

A transit map drawn in light on deep night blue (`#101A3D`). Five lines, each a 10-unit
stroke in its own colour, with rounded corners at 45° bends, as in the bible section 2:

| Line | Colour | Stations |
|---|---|---|
| Main line | warm white `#FFF4D6` | Overlook 1, Splitter 2, Tower 4, Wheel 5, Scroll 6 |
| Engine line | amber `#FFB547` | Press 8, Engine Room 9, Label Shop 10 |
| Outer line | sea green `#3DDBB5` | Harbour 11 |
| Factory line | coral `#FF7A59` | Training Hall 3, Workshop 7 |
| Critics' line | violet `#B79CFF` | Arena 12, Reading Room 13 |
| Repair line | steel `#8FB3C9` | Repair Shop 14 |

- A **station** is a ring (radius 22) with its episode number inside and its name beside it
  (label font, 26). Not started: hollow ring. Studied: ring filled with the line colour and a
  soft glow. Quiz passed: a small seal (a star) sits on the ring.
- **The prompt token** (a warm-white pill reading "the cat sat on the") rests at the last
  station opened and glides along the lines to the next one chosen.
- Choosing a station: the map zooms into it and dissolves into that episode's colour world.
- Off the map: The Lab, The Forum and The Index sit as three small signs in the lower right;
  "Export progress" and "Import progress" as quiet text below them.
- Title, top left, in the caption font: "How LLMs work", and beneath it in the label font:
  "Follow five words through a language model."

## Colour

Course frame (unchanged from the engine): ink `#14232B`, paper `#FBF1DC`, signal white
`#FFFDF7`.

**Course-wide constants** (the same meaning in every episode, so they are learned once):

| Name | Hex | Meaning |
|---|---|---|
| Animal | `#FF7A59` coral | embedding dimension 1 |
| Place | `#3DDBB5` sea green | embedding dimension 2 |
| Action | `#FFC23D` sun | embedding dimension 3 |
| Grammar | `#B79CFF` violet | embedding dimension 4 |
| Prompt light | `#FFF4D6` | the prompt's tokens, wherever they are |
| Right | `#C8F25A` lime | a right answer, a kept token |
| Wrong | `#FF4F6D` signal red | a wrong answer, a removed token, an error |

**Episode colour worlds.** Each has a background and three or four colours whose meaning is
fixed within the episode (the module design assigns the meanings).

| Ep | World | Background | Colours |
|---|---|---|---|
| 1 | dusk | `#1B2F6B` twilight blue | prompt light, sky `#7FC8FF`, rose `#FF8FB1`, sun `#FFC23D` |
| 2 | indigo | `#26206A` deep indigo | the four dimension colours, prompt light, blade `#7FE7FF` |
| 3 | forest | `#0F4A3C` forest | loss `#FF7A59`, gradient `#7FE7FF`, weight `#FFC23D`, right lime |
| 4 | tower | `#0B4656` deep teal | query `#FFC23D`, key `#7FE7FF`, value `#FF8FB1`, attention beam `#FFF4D6` |
| 5 | wheel | `#5A1748` plum | logit `#7FE7FF`, probability `#FFC23D`, removed red, kept lime |
| 6 | scroll | `#4C1D2E` wine | prompt light, cache `#FFC23D`, cost `#FF7A59`, window edge `#7FE7FF` |
| 7 | workshop | `#5A3413` bronze | base model `#FFF4D6`, change `#FF8FB1`, teacher `#7FE7FF`, student `#FFC23D` |
| 8 | press | `#1F3F66` steel blue | full precision `#FFF4D6`, rounded `#FFC23D`, error `#FF4F6D`, scale `#7FE7FF` |
| 9 | engine | `#3D2A5C` dusk violet | memory `#3DDBB5`, weights `#FFC23D`, cache `#FF8FB1`, time `#7FE7FF` |
| 10 | label | `#3E4A14` olive | name parts in four colours: `#FFC23D`, `#7FE7FF`, `#FF8FB1`, `#C8F25A` |
| 11 | harbour | `#0D4B6E` ocean | document `#FFF4D6`, query `#FFC23D`, tool `#FF8FB1`, draft `#7FE7FF` |
| 12 | arena | `#3B1C6B` royal purple | score `#FFC23D`, noise `#7FE7FF`, model A `#FF8FB1`, model B `#3DDBB5` |
| 13 | reading | `#4B3621` sepia | claim `#FFC23D`, evidence `#3DDBB5`, missing `#FF4F6D` |
| 14 | repair | `#21404A` slate teal | symptom `#FF4F6D`, cause `#FFC23D`, fix `#C8F25A` |

Every coloured element also carries a text label: nothing depends on colour alone.

## Type

System fonts only.

- **Captions and titles:** `Georgia, "Times New Roman", serif` (the narrator's voice).
- **Labels, figures, controls:** `"Segoe UI", system-ui, -apple-system, "Helvetica Neue",
  Arial, sans-serif`, tabular numerals.
- **Formulas:** `"Cambria Math", Cambria, "STIX Two Math", "Times New Roman", serif`; letters
  that stand for quantities are italic; numbers and operators upright.
- **Tokens:** shown as pills in `Consolas, "SF Mono", Menlo, "Courier New", monospace`, so that
  a token's spaces and pieces are visible (`_the`, `_s`, `at`).
- Scale: caption 40, label 26, small label 22 (never smaller), figure 72, formula 44, episode
  title 96. Sentence case throughout.

## Motion

- **The picture is the explanation.** A number moves from where it comes from to where it is
  used: an embedding's bars fly into the matrix, products drop into a sum, a sum flows into
  softmax and comes out as a bar.
- **Maths builds term by term,** each term appearing as the picture does the same thing.
- **One movement at a time,** tied to the caption on screen. Durations: small moves 400–600 ms,
  big moves 900–1,400 ms, counts 800–1,200 ms. Easing: ease-in-out for moves, ease-out for
  arrivals.
- **Never still for long:** a slow ambient drift (particles of light, a slight glow pulse) runs
  under every scene.
- **Scenes cut or dissolve** like film; no slide-in panels.
- **Reduced motion:** movements become cuts, counts show final values, ambient drift stops.

## What makes it unlike a course

1. It opens on a transit map, not a list.
2. Nothing on screen says "module", "lesson", "slide" or "next".
3. The learner acts on the picture: drags tokens into the splitter, turns the temperature dial
   on the wheel, rotates a query with RoPE, pulls a weight through the press.
4. Wrong answers play their consequence before the film asks again.

## Check against the brief

- Colourful: fourteen saturated colour worlds plus four constant data colours.
- Film-like: full-screen stage, subtitles, freeze frames, hidden controls, a map that zooms.
- Not a traditional layout: no cards, sidebars, top progress bars or numbered lists.
- Maths: every formula is built on screen, coloured by meaning, with Tiny's real numbers.
- Risk accepted: with system fonts the type cannot carry the identity; light, colour and
  motion do. Formula glyphs vary slightly between Windows (Cambria Math) and Mac (STIX).
