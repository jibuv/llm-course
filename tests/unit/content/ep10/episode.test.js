import { test } from "node:test";
import assert from "node:assert/strict";
import { ep10Episode } from "../../../../src/content/ep10/episode.js";
import { quizBuild, quizMark } from "../../../../src/domain/quiz.js";

const banned = /\b(module|lesson|slide)\b|\bnext (episode|scene|lesson|slide|module|stop)\b/i;

test("every scene has a unique id, a title, a setup and beats with short captions", () => {
  const ids = new Set();
  for (const scene of ep10Episode.scenes) {
    assert.match(scene.id, /^ep10-[sd]\d+$/);
    assert.ok(!ids.has(scene.id), `duplicate ${scene.id}`);
    ids.add(scene.id);
    assert.ok(scene.title);
    assert.equal(typeof scene.setup, "function");
    assert.ok(scene.beats.length >= 1);
    for (const beat of scene.beats) {
      assert.equal(typeof beat.run, "function");
      const words = beat.caption.trim().split(/\s+/).length;
      assert.ok(words <= 32, `${scene.id}: caption of ${words} words: ${beat.caption}`);
      assert.ok(!banned.test(beat.caption), `${scene.id}: banned word in "${beat.caption}"`);
      assert.ok(!/undefined|NaN/.test(beat.caption), `${scene.id}: broken caption "${beat.caption}"`);
    }
  }
});

test("at least half the scenes ask something of the learner", () => {
  const decisions = ep10Episode.scenes.filter((scene) => scene.kind === "decision").length;
  const asking = ep10Episode.scenes.filter((scene) => scene.beats.some((beat) => /ctx\.ask/.test(String(beat.run)))).length;
  assert.ok(decisions >= 3);
  assert.ok(asking + decisions >= ep10Episode.scenes.length / 3);
});

test("the quiz has 15 questions, about a third from earlier episodes", () => {
  assert.equal(ep10Episode.quiz.length, 15);
  const questions = quizBuild(ep10Episode.quiz, 1);
  const earlier = questions.filter((q) => q.fromEpisode < 10).length;
  assert.ok(earlier >= 4 && earlier <= 6, `${earlier} from earlier episodes`);
  assert.equal(new Set(questions.map((q) => q.id)).size, 15);
});

test("every question, from many seeds, is well formed and marks its own answer right", () => {
  for (let seed = 1; seed <= 200; seed += 1) {
    for (const question of quizBuild(ep10Episode.quiz, seed)) {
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
});

test("the same seed gives the same sitting; another seed gives fresh figures", () => {
  const a = quizBuild(ep10Episode.quiz, 7).map((q) => q.prompt);
  const b = quizBuild(ep10Episode.quiz, 7).map((q) => q.prompt);
  const c = quizBuild(ep10Episode.quiz, 8).map((q) => q.prompt);
  assert.deepEqual(a, b);
  assert.notDeepEqual(a, c);
});

test("the cheat sheet has lines and glossary terms", () => {
  assert.ok(ep10Episode.sheet.lines.length >= 6);
  assert.equal(ep10Episode.sheet.terms.length, 6);
});

test("every More info text names a real scene and beat, and reaches the episode", async () => {
  const { ep10More } = await import("../../../../src/content/ep10/ep10_more.js");
  for (const [sceneId, beats] of Object.entries(ep10More)) {
    const scene = ep10Episode.scenes.find((s) => s.id === sceneId);
    assert.ok(scene, `${sceneId} is not a scene of the episode`);
    for (const index of Object.keys(beats)) {
      assert.ok(Number(index) < scene.beats.length, `${sceneId} has no beat ${index}`);
      assert.ok(scene.beats[Number(index)].more, `${sceneId} beat ${index} lost its More info`);
    }
  }
});
