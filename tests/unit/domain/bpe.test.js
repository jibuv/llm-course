import { test } from "node:test";
import assert from "node:assert/strict";
import { bpeStrips, bpePairCounts, bpeBestPair, bpeMerge, bpeTokenise } from "../../../src/domain/bpe.js";
import { bibleFigures } from "../../../src/content/bible/figures.js";

const corpus = bibleFigures.tiny.corpus;
const bpe = bibleFigures.ep02.bpe;

test("replaying the merges reproduces the bible's merge list and counts", () => {
  let strips = bpeStrips(corpus);
  for (const step of bpe.merges) {
    const best = bpeBestPair(bpePairCounts(strips));
    assert.deepEqual(best.pair, step.pair);
    assert.equal(best.count, step.count);
    strips = bpeMerge(strips, best.pair);
  }
});

test("the prompt tokenises as the bible says", () => {
  const merges = bpe.merges.map((step) => step.pair);
  const pieces = bibleFigures.tiny.prompt.split(" ").flatMap((word) => bpeTokenise(word, merges));
  assert.deepEqual(pieces, bpe.prompt_tokens);
});

test("strips count each distinct word once, with its frequency", () => {
  const strips = bpeStrips(["the cat", "the dog"]);
  assert.deepEqual(strips.map((s) => [s.symbols.join(""), s.count]), [["_the", 2], ["_cat", 1], ["_dog", 1]]);
});
