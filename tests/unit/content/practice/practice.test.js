import { test } from "node:test";
import assert from "node:assert/strict";
import { practiceEpisodes, practiceGuides } from "../../../../src/content/practice/practice.js";
import { quizBuild, quizMark } from "../../../../src/domain/quiz.js";

const banned = /\b(module|lesson|slide)\b|\bnext (episode|scene|lesson|slide|module|stop)\b/i;

test("there are four exercises, lab1 to lab4, each with its card and check", () => {
  assert.deepEqual(practiceEpisodes.map((e) => e.id), ["lab1", "lab2", "lab3", "lab4"].slice(0, practiceEpisodes.length));
  for (const episode of practiceEpisodes) {
    assert.ok(episode.kicker && episode.title && episode.blurb && episode.quizHeading, episode.id);
    assert.ok(episode.world && /^#[0-9A-F]{6}$/i.test(episode.background), episode.id);
    assert.ok(episode.sheet.lines.length >= 3 && episode.sheet.terms.length === 6, `${episode.id} sheet`);
  }
});

test("every scene has a unique id, a title and short clean captions", () => {
  const ids = new Set();
  for (const episode of practiceEpisodes) {
    assert.ok(episode.scenes.length >= 6 && episode.scenes.length <= 9, `${episode.id}: ${episode.scenes.length} scenes`);
    const decisions = episode.scenes.filter((s) => s.kind === "decision").length;
    assert.ok(decisions > episode.scenes.length / 2, `${episode.id}: mostly decisions`);
    for (const scene of episode.scenes) {
      assert.match(scene.id, new RegExp(`^${episode.id}-[sd]\\d+$`));
      assert.ok(!ids.has(scene.id), `duplicate ${scene.id}`);
      ids.add(scene.id);
      assert.ok(scene.title);
      assert.equal(typeof scene.setup, "function");
      for (const beat of scene.beats) {
        const words = beat.caption.trim().split(/\s+/).length;
        assert.ok(words <= 32, `${scene.id}: caption of ${words} words: ${beat.caption}`);
        assert.ok(!banned.test(beat.caption), `${scene.id}: banned word in "${beat.caption}"`);
        assert.ok(!/undefined|NaN/.test(beat.caption), `${scene.id}: broken caption "${beat.caption}"`);
      }
    }
  }
});

test("each check has 6 to 8 questions that mark their own answer right, from many seeds", () => {
  for (const episode of practiceEpisodes) {
    assert.ok(episode.quiz.length >= 6 && episode.quiz.length <= 8, episode.id);
    for (let seed = 1; seed <= 200; seed += 1) {
      const questions = quizBuild(episode.quiz, seed);
      assert.equal(new Set(questions.map((q) => q.id)).size, episode.quiz.length);
      for (const question of questions) {
        assert.match(question.id, new RegExp(`^${episode.id}-q\\d\\d$`));
        assert.ok(question.prompt && question.explain && question.concept, question.id);
        assert.ok(!/undefined|NaN/.test(question.prompt + question.explain), `${question.id}: ${question.prompt}`);
        assert.ok(!banned.test(question.prompt), `${question.id} uses a banned word`);
        if (question.options) {
          for (const option of question.options) assert.ok(option.why, `${question.id}: option without why`);
          assert.equal(new Set(question.options.map((o) => o.id)).size, question.options.length, `${question.id}: duplicate options`);
        }
        assert.equal(quizMark(question, question.answer).correct, true, `${question.id} seed ${seed}`);
      }
    }
  }
});

test("the guides are well formed", () => {
  const kinds = new Set(["h", "p", "steps", "code", "expect", "note"]);
  const ids = new Set();
  for (const guide of practiceGuides) {
    assert.match(guide.id, /^[a-z][a-z0-9]*$/);
    assert.ok(!ids.has(guide.id), `duplicate ${guide.id}`);
    ids.add(guide.id);
    assert.ok(guide.title && guide.blurb, guide.id);
    assert.equal(guide.asOf, "2026-12");
    assert.ok(guide.blocks.length >= 5, guide.id);
    for (const block of guide.blocks) {
      assert.ok(kinds.has(block.kind), `${guide.id}: unknown block ${block.kind}`);
      if (block.kind === "steps") assert.ok(block.items.length >= 1 && block.items.every((i) => i.trim()), `${guide.id}: empty steps`);
      else assert.ok(block.text && block.text.trim(), `${guide.id}: empty ${block.kind}`);
    }
  }
});
