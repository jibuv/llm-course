# Course design: How LLMs work

The owner's decisions for this course, as at 2026-12-12. This file is complete in itself.
If anything here is unclear, ask the owner.

## What the owner wants

**Goal:** a group of LLM gurus, not people who merely pass quizzes. The course covers what an
LLM is, how it works, every term seen on r/LocalLLaMA, and the maths, properly explained.

**In the owner's words, on the look:** "modern, new age, highly visual, proper animations,
colourful, people shouldnt feel they are training, it should be like they are watching a movie,
interpersed with quizes and learning. dont follow the traditional style of layouts, go out of
the box."

**For this course specifically (owner, 2026-12-12):** proper animations explaining each
concept, covering the maths wherever it is required.

## Decided by the owner

- **Self-study.** No trainer view, no logins, no shared score tracking.
- **As visual as possible.** The animation is the explanation, not decoration beside text.
- **Quiz-based, with application-level questions.** The aim is to confirm understanding, not
  recall of definitions.
- **Free navigation.** Any module can be opened at any time. No pre-test, no locked modules.
- **Completion tracking** of what the learner has finished.
- **A comprehensive, hard quiz after each module.** "Level" means "module".
- **Modules build on each other,** and each quiz also covers concepts from earlier modules.
- **No role split.** Everyone learns everything.
- **One depth only, the deeper one.** Every module includes the derivations and edge cases.
  Modules are as long as the content needs.
- **No voice for now.** Captions only, written so a voice could be added later.
- **Fonts:** any that are available on most PCs. Nothing downloaded or embedded.

## Confirmed defaults

- About 15 questions per module quiz, roughly a third drawn from earlier modules.
- Pass mark 80% (12 of 15); unlimited retries; figures randomised on each attempt.
- Three states per module: not started, studied, quiz passed.
- Each wrong answer shows why it is wrong and names the module it came from.
- Progress stored in the browser, with export and import.

## Teaching methods

- **Predict before reveal:** the learner commits to an answer before the visual plays.
- **Visuals that can be manipulated** (sliders, dials, editable numbers); some questions are
  answered by using the visual.
- **Varied question formats:** numeric entry, spot the error, rank or order, fill in a table,
  read a chart, short scenarios. Multiple choice is the minority.
- **Judgement questions with incomplete information** ("what else would you need to know?",
  "which explanation fits best?"), answered by selecting or ranking. The learner never types
  free text: self-marked written answers were dropped.
- **One running case:** a tiny toy model that can be calculated by hand, plus one real model
  run locally.
- **The maths is animated.** Formulas build on screen term by term, tied to the moving
  picture, with real numbers flowing through them.
- **Each module ends with a one-page cheat sheet.**
- **A traps and failures module** (module 14): classic mistakes as cases to diagnose.

## Beyond the modules

- **Build from scratch:** hand-calculated attention, a tiny trained model, a LoRA, a small RAG.
- **Short labs:** run a model, change temperature, compare Q4 against Q8.
- **A graded case bank** of 15 to 20 real cases with model answers.
- **A capstone:** decode a real r/LocalLLaMA post, then choose a model, quant and settings for
  a given machine.
- **Spaced review:** missed questions resurface after a week and again after a month.
- **A searchable glossary** alongside all modules, with every Reddit term linked to its module.
- **A results page** showing weak topics.

## The film concept

- **Full-screen scenes, no course chrome.** No sidebar, no slide frame, no "next" button. Each
  module is an episode of animated scenes that play on their own with captions. The learner
  can pause, replay and step between scenes.
- **A story for the course.** The working idea is to follow one prompt on its journey through
  the model, from typed text to generated reply, then out to the machine it runs on. This idea
  was proposed, not confirmed in detail; the director of this course should develop it and
  check it with the owner.
- **Quizzes are part of the film.** The scene stops at a decision point, the learner acts on
  the picture itself, and the consequence plays out.
- **The end-of-module quiz is the episode's finale,** staged on the same screen.
- **The home screen is not a menu** or a list of lessons. It is a place that belongs to the
  course's story, from which any episode can be opened.
- **Each episode has its own colour world.** Colour means the same thing throughout an episode.
- **Quality floor:** captions always on screen, full keyboard control, a reduced-motion setting.

## Dropped (do not bring back without asking)

- Role-specific question tracks.
- A diagnostic pre-test.
- Gates that lock later modules.
- Explain-it-back written answers.
- Two depths per module.
- A limit on module length.
- The Visualize skill (it needs a newer Node than this machine has, and its monochrome look
  conflicts with the brief).
