/**
 * glossary.js — every term the course teaches, linked to the episode that
 * introduces it, plus the extra terms a reader meets online. Dated: real
 * names and current practice are as of `glossaryAsOf`.
 *
 * Entry: `{ term, definition, episode: number|null, aliases?: string[] }`.
 * Course terms come from the episodes' sheets (glossary_course.js); a term
 * that two sheets define keeps the earlier episode and gains the other's aliases.
 */

import { glossaryCourseEntries } from "./glossary_course.js";
import { glossaryExtraEntries } from "./glossary_extra.js";

/** When the glossary was last brought up to date. */
export const glossaryAsOf = "2026-12";

/**
 * Merge entries that share a term (case ignored), keeping the first.
 *
 * @param {Object[]} entries In episode order.
 * @returns {Object[]} One entry per term, sorted by term.
 */
export function glossaryMerge(entries) {
  const byTerm = new Map();
  for (const entry of entries) {
    const key = entry.term.toLowerCase();
    const kept = byTerm.get(key);
    if (!kept) {
      byTerm.set(key, { ...entry, ...(entry.aliases ? { aliases: [...entry.aliases] } : {}) });
      continue;
    }
    const aliases = new Set([...(kept.aliases || []), ...(entry.aliases || [])]);
    if (aliases.size) kept.aliases = [...aliases];
  }
  return [...byTerm.values()].sort((a, b) => a.term.localeCompare(b.term, "en", { sensitivity: "base" }));
}

/** Every entry, sorted by term. */
export const glossaryEntries = glossaryMerge([...glossaryCourseEntries, ...glossaryExtraEntries]);
