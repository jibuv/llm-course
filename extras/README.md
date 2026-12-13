# Extras

## `cram-guide/`
**`LLM-cram-guide.docx`**: a 16-page Word study guide to the course, one page per episode
(big idea, key points, formula box, a chart drawn from the course's real figures, traps and
terms), plus the Lab, Forum, capstone and a master formula sheet.

To rebuild it after the course changes (needs Node with the `docx` package and Playwright with
Chromium, for rendering the charts):

```sh
cd extras/cram-guide/source
node charts.cjs     # draws the 14 charts from design/bible-figures.json into charts/
node build.cjs      # writes LLM-cram-guide.docx here
```

The text is in `content.cjs`; every figure in it matches the course bible.

## `cram-sheet/`
**`LLM_Cram_Sheet.docx`**: the enriched 37-page cram sheet, in the style of the Motor Pricing
Cram Sheet template. Nine parts covering the 14 episodes, each with two columns of ideas,
worked examples, Try-it exercises, two charts, key terms, a quiz, a "Going deeper" panel and
an exam-style question with a worked answer; then Tiny at a glance, the Lab, Forum and capstone,
a 46-row formula sheet, the full glossary and a notes page.

To rebuild it (needs Node with `docx`, Playwright with Chromium, and LibreOffice for the
contents page numbers; set `SOFFICE` if `soffice` is not on the path):

```sh
cd extras/cram-sheet/source
node charts_big.cjs && node charts2.cjs && node journey.cjs   # 29 charts into charts/
node build2.cjs     # two passes: builds, finds each part's page, rebuilds with the contents
```

The text is in `content_a.cjs`, `content_b.cjs` and `deeper.cjs`; every figure matches the course bible.

## `course-kit/`
A subject-neutral starter kit for building another film-style course with the same engine and
method (no LLM content). Two files, made for uploading to a new agent:

- **`course-kit-README-FIRST.md`**: what the kit is and what to tell the agent.
- **`course-kit-unpack.py`**: one self-extracting script (189 files, checksum-verified).
  Run `python3 course-kit-unpack.py my-course`, then read `my-course/README.md`.
