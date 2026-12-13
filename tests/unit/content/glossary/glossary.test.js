import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { glossaryEntries, glossaryAsOf, glossaryMerge } from "../../../../src/content/glossary/glossary.js";
import { glossaryScreenMatch } from "../../../../src/interfaces/screens/glossary_screen.js";

const names = (entry) => [entry.term, ...(entry.aliases || [])];
const known = new Set(glossaryEntries.flatMap(names).map((name) => name.toLowerCase()));

/** Every spine row, read from the term checker's own source. */
const spine = [...readFileSync(new URL("../../../../tools/checks/spine.py", import.meta.url), "utf8")
  .matchAll(/\("([^"]+)",\s*(\d+),\s*(True|False),\s*(True|False)\)/g)]
  .map((match) => ({ term: match[1], episode: Number(match[2]) }));

const syllabus = ("GGUF, Q4, Q6, Q4_K_M, imatrix, PTQ, QAT, QAD, SFT, SDFT, OPD, OPSD, LoRA, QLoRA, RLHF, abliterated, " +
  "MTP, n-gram tables, speculative decoding, KV cache, RoPE, mmproj, MoE, RAG, MCP, AIME, GPQA, perplexity, " +
  "temperature, top-k, top-p, min-p").split(", ");

test("the glossary is dated and sorted by term", () => {
  assert.match(glossaryAsOf, /^\d{4}-\d\d$/);
  const terms = glossaryEntries.map((entry) => entry.term);
  const sorted = [...terms].sort((a, b) => a.localeCompare(b, "en", { sensitivity: "base" }));
  assert.deepEqual(terms, sorted);
  assert.ok(glossaryEntries.length > 200, `${glossaryEntries.length} entries`);
});

test("no term or alias appears twice", () => {
  const seen = new Map();
  for (const entry of glossaryEntries) {
    for (const name of names(entry)) {
      const key = name.toLowerCase();
      assert.ok(!seen.has(key), `"${name}" is in both "${seen.get(key)}" and "${entry.term}"`);
      seen.set(key, entry.term);
    }
  }
});

test("every definition is short and plain, and every episode is real", () => {
  for (const entry of glossaryEntries) {
    assert.ok(entry.definition && entry.definition.trim(), entry.term);
    assert.ok(entry.definition.length <= 260, `${entry.term}: ${entry.definition.length} characters`);
    assert.ok(!/undefined|NaN/.test(entry.definition), entry.term);
    assert.ok(entry.episode === null || (Number.isInteger(entry.episode) && entry.episode >= 1 && entry.episode <= 14), entry.term);
  }
});

test("every spine term is in the glossary, filed no later than its episode", () => {
  assert.ok(spine.length > 150, `read ${spine.length} spine rows`);
  for (const { term, episode } of spine) {
    assert.ok(known.has(term.toLowerCase()), `spine term "${term}" (episode ${episode}) is missing`);
    const entry = glossaryEntries.find((candidate) => names(candidate).some((name) => name.toLowerCase() === term.toLowerCase()));
    if (entry.episode !== null) assert.ok(entry.episode <= episode, `"${term}" filed under ${entry.episode}, introduced in ${episode}`);
  }
});

test("every term the syllabus names is in the glossary", () => {
  for (const term of syllabus) assert.ok(known.has(term.toLowerCase()), `syllabus term "${term}" is missing`);
});

test("merging keeps the earlier episode and joins the aliases", () => {
  const merged = glossaryMerge([
    { term: "Thing", definition: "first", episode: 2, aliases: ["a"] },
    { term: "thing", definition: "second", episode: 5, aliases: ["b"] },
  ]);
  assert.equal(merged.length, 1);
  assert.equal(merged[0].episode, 2);
  assert.deepEqual(merged[0].aliases, ["a", "b"]);
});

test("search finds a term by name or alias, and by a word in its definition", () => {
  const kv = glossaryEntries.find((entry) => entry.term === "KV cache");
  assert.equal(glossaryScreenMatch(kv, "kv cache"), 2);
  const vram = glossaryEntries.find((entry) => entry.term === "VRAM");
  const word = vram.definition.toLowerCase().match(/[a-z]{5,}/)[0];
  assert.equal(glossaryScreenMatch(vram, word), 1);
  const loss = glossaryEntries.find((entry) => entry.term === "Loss");
  assert.equal(glossaryScreenMatch(loss, "cross-entropy"), 2);
  assert.equal(glossaryScreenMatch(loss, "zzzz"), 0);
});
