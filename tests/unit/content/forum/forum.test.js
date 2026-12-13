import { test } from "node:test";
import assert from "node:assert/strict";
import { forumCaseFiles, forumCapstone } from "../../../../src/content/forum/forum.js";
import { quizBuild, quizMark } from "../../../../src/domain/quiz.js";

const banned = /\b(module|lesson|slide)\b|\bnext (episode|scene|lesson|slide|module|stop)\b/i;

function forumCheck(question) {
  assert.ok(question.prompt && question.explain && question.concept, question.id);
  assert.ok(!/undefined|NaN/.test(question.prompt + question.explain), `${question.id}: ${question.prompt}`);
  assert.ok(!banned.test(question.prompt), `${question.id} uses a banned word`);
  if (question.options) {
    for (const option of question.options) assert.ok(option.why, `${question.id}: option without why`);
    assert.equal(new Set(question.options.map((o) => o.id)).size, question.options.length, `${question.id}: duplicate options`);
  }
  assert.equal(quizMark(question, question.answer).correct, true, `${question.id} marks its own answer wrong`);
}

test("there are four case files holding 15 to 20 cases, with unique ids", () => {
  assert.equal(forumCaseFiles.length, 4);
  const ids = forumCaseFiles.flatMap((file) => quizBuild(file.quiz, 1).map((q) => q.id));
  assert.ok(ids.length >= 15 && ids.length <= 20, `${ids.length} cases`);
  assert.equal(new Set(ids).size, ids.length);
  forumCaseFiles.forEach((file, i) => {
    assert.equal(file.id, `case${i + 1}`);
    assert.equal(file.kicker, `Case file ${i + 1}`);
    assert.ok(file.title && file.blurb && file.quizHeading && file.background);
    assert.ok(/may have changed/.test(file.blurb), `${file.id}: blurb must say pages change`);
    assert.equal(file.sheet.lines.length, 6);
    assert.equal(file.sheet.terms.length, 6);
  });
});

test("every case quotes a real page: an https source, a label, a date, short quotes", () => {
  for (const file of forumCaseFiles) {
    for (const question of quizBuild(file.quiz, 3)) {
      assert.match(question.source.url, /^https:\/\/\S+$/, question.id);
      assert.ok(question.source.label.length > 3 && question.source.label.length <= 40, `${question.id}: label`);
      assert.match(question.asOf, /^\d{4}-\d\d-\d\d$/);
      assert.ok(question.quote.length >= 1);
      const words = question.quote.join(" ").split(/\s+/).length;
      assert.ok(words <= 45, `${question.id}: ${words} quoted words`);
      for (const part of question.quote) assert.ok(question.prompt.includes(`“${part}”`), `${question.id}: quote not in prompt`);
      assert.ok(question.prompt.length <= 420, `${question.id}: prompt of ${question.prompt.length} characters may not fit`);
      assert.match(question.explain, /Episode/, `${question.id}: the model answer should cite an episode`);
    }
  }
});

test("every case, from many seeds, is well formed and marks its own answer right", () => {
  for (const file of forumCaseFiles) {
    for (let seed = 1; seed <= 200; seed += 1) for (const question of quizBuild(file.quiz, seed)) forumCheck(question);
  }
});

test("the capstone's scenes follow the episode rules", () => {
  assert.equal(forumCapstone.id, "capstone");
  assert.ok(forumCapstone.scenes.length >= 8 && forumCapstone.scenes.length <= 12);
  const ids = new Set();
  for (const scene of forumCapstone.scenes) {
    assert.match(scene.id, /^capstone-[sd]\d+$/);
    assert.ok(!ids.has(scene.id), `duplicate ${scene.id}`);
    ids.add(scene.id);
    assert.equal(typeof scene.setup, "function");
    for (const beat of scene.beats) {
      const words = beat.caption.trim().split(/\s+/).length;
      assert.ok(words <= 32, `${scene.id}: caption of ${words} words: ${beat.caption}`);
      assert.ok(!banned.test(beat.caption), `${scene.id}: banned word in "${beat.caption}"`);
      assert.ok(!/undefined|NaN/.test(beat.caption), `${scene.id}: broken caption "${beat.caption}"`);
    }
  }
  const decisions = forumCapstone.scenes.filter((scene) => scene.kind === "decision").length;
  assert.ok(decisions > forumCapstone.scenes.length / 2, "mostly decisions");
});

test("the capstone's final check has 8 to 10 questions, well formed from many seeds", () => {
  assert.ok(forumCapstone.quiz.length >= 8 && forumCapstone.quiz.length <= 10);
  for (let seed = 1; seed <= 200; seed += 1) for (const question of quizBuild(forumCapstone.quiz, seed)) forumCheck(question);
});
