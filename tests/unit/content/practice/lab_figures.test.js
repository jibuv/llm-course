import { test } from "node:test";
import assert from "node:assert/strict";
import { lab1H, lab1F, lab1W, lab1Last, lab1Out, lab1Exp, lab1ExpSum } from "../../../../src/content/practice/lab1/lab1_world.js";

const r = (v, p) => Math.round(v * 10 ** p) / 10 ** p;

test("lab1: every score recomputes from the q and k shown", () => {
  const q = lab1H.q[lab1Last];
  lab1H.k.forEach((k, i) => assert.equal(r((q[0] * k[0] + q[1] * k[1]) / lab1F.sqrt_d, 2), lab1H.scores_last[i], `key ${i}`));
  assert.equal(r(lab1W.products[0] + lab1W.products[1], 2), lab1W.dot);
});

test("lab1: softmax of the shown scores gives the shown weights", () => {
  lab1Exp.forEach((e, i) => assert.ok(Math.abs(e / lab1ExpSum - lab1H.weights_last[i]) < 0.0006, `weight ${i}`));
});

test("lab1: the hand-mixed output matches Tiny's forward pass to two decimals", () => {
  assert.deepEqual(lab1Out, lab1F.z_last.slice(2, 4).map((x) => r(x, 2)));
});
