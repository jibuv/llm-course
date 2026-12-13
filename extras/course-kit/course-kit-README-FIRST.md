# Course kit: read me first

Two files make up the kit:

- **`course-kit-README-FIRST.md`** (this file)
- **`course-kit-unpack.py`**: one self-extracting script holding the whole kit (189 files)

## What to tell the new agent

Upload both files, then say:

> Run `python3 course-kit-unpack.py my-course`. It creates the project folder. Then read
> `my-course/README.md` and follow its instructions. The course will be about <your subject>.

The script needs only Python 3. It checks every file it writes against a checksum, so a
damaged upload stops with an error instead of producing a broken project.

## What is inside

**The engine** (subject-neutral, tested, builds into one offline HTML file):
- film player with captions, decision points and widgets: choice, drag, slider, dial, marker, editable vector
- **step mode** (on by default): every page waits for →, ← goes back, and a page number (2.1, 2.2, …) is always shown
- **More info** notes (ⓘ button / I key) for pages whose short caption can't cover a concept in depth
- a formula renderer that builds maths term by term
- a quiz engine: seven formats, fresh figures every sitting, pictures, source links
- cheat sheets, a journey-map home screen, The Index (searchable glossary), The Lab (exercises and guides), The Forum (case bank and capstone), Results (weak topics and spaced review)
- progress saved in the browser, with export and import

**The specs and method:**
- `AGENTS.md`: your working rules, unchanged
- `COURSE-DESIGN.md`: your standing design decisions for any course, including step mode, page numbers and More info notes. Part 2 is left to fill in for the new subject.
- `PLAYBOOK.md`: the order of work that built the previous course, including how to run several agents side by side
- `LEARNINGS.md`: lessons carried over
- `ENGINE.md`: the technical reference
- templates for the syllabus, the course bible and module designs
- the six worked examples from the original handover (an insurer's-results course)

**The tools:** a figure generator (every number on screen comes from a script), a term-order check (no term used before it is taught), a page-by-page screenshot tool for reviewing, and 183 tests (179 JavaScript, 4 Python).

**Not included:** everything specific to the LLM course (its 14 episodes, the toy model Tiny, its glossary, Lab exercises, cases and capstone). A one-episode demo shows how content is written.
