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

## `course-kit/`
A subject-neutral starter kit for building another film-style course with the same engine and
method (no LLM content). Two files, made for uploading to a new agent:

- **`course-kit-README-FIRST.md`**: what the kit is and what to tell the agent.
- **`course-kit-unpack.py`**: one self-extracting script (189 files, checksum-verified).
  Run `python3 course-kit-unpack.py my-course`, then read `my-course/README.md`.
