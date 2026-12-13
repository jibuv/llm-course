import { test } from "node:test";
import assert from "node:assert/strict";
import { vectorDot, vectorLength, vectorCosine, vectorNearest, vectorSnap } from "../../../src/domain/vector_math.js";
import { bibleFigures } from "../../../src/content/bible/figures.js";

const vectors = bibleFigures.ep02.embeddings.vectors;

test("the dot product of cat and dog matches the bible", () => {
  assert.equal(Number(vectorDot(vectors.cat, vectors.dog).toFixed(3)), 0.82);
});

test("lengths and cosines match the bible", () => {
  assert.equal(Number(vectorLength(vectors.cat).toFixed(3)), bibleFigures.ep02.embeddings.lengths.cat);
  for (const row of bibleFigures.ep02.embeddings.similarities) {
    assert.equal(Number(vectorCosine(vectors[row.a], vectors[row.b]).toFixed(3)), row.cosine);
  }
});

test("a zero vector has no cosine", () => {
  assert.equal(vectorCosine([0, 0, 0, 0], vectors.cat), null);
});

test("the nearest word to pure animal is cat, as the bible says", () => {
  const nearest = vectorNearest([1, 0, 0, 0], vectors);
  assert.equal(nearest[0].word, bibleFigures.ep02.embeddings.axis_nearest.animal.words[0]);
});

test("snapping keeps values on the step and inside the range", () => {
  assert.equal(vectorSnap(0.349, -1, 1, 0.1), 0.3);
  assert.equal(vectorSnap(7, -1, 1, 0.1), 1);
  assert.equal(Object.is(vectorSnap(-0.04, -1, 1, 0.1), 0), true);
});
