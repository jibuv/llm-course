/**
 * bpe.js — byte-pair encoding, step by step, for scenes and questions.
 * Words start as letters with "_" marking the space before them; each merge
 * joins one pair of neighbouring symbols everywhere it occurs. Pure.
 */

/**
 * Count each word of a text, as letter strips.
 *
 * @param {string[]} sentences Text, split on spaces into words.
 * @returns {{symbols: string[], count: number}[]} One strip per distinct word, in first-seen order.
 */
export function bpeStrips(sentences) {
  const counts = new Map();
  for (const sentence of sentences) {
    for (const word of sentence.split(" ")) counts.set(word, (counts.get(word) || 0) + 1);
  }
  return [...counts].map(([word, count]) => ({ symbols: ["_", ...word], count }));
}

/**
 * Count every pair of neighbouring symbols, weighted by word count.
 *
 * @param {{symbols: string[], count: number}[]} strips The words.
 * @returns {Map<string, number>} "a|t" → count.
 */
export function bpePairCounts(strips) {
  const pairs = new Map();
  for (const strip of strips) {
    for (let i = 0; i + 1 < strip.symbols.length; i += 1) {
      const key = `${strip.symbols[i]}|${strip.symbols[i + 1]}`;
      pairs.set(key, (pairs.get(key) || 0) + strip.count);
    }
  }
  return pairs;
}

/**
 * The most frequent pair; ties go to the pair that sorts first (first symbol,
 * then second, by code point: the same rule as the bible's Python).
 *
 * @param {Map<string, number>} pairs From bpePairCounts.
 * @returns {{pair: string[], count: number}|null} The winner.
 */
export function bpeBestPair(pairs) {
  let best = null;
  const byPair = (x, y) => {
    const [a1, b1] = x.split("|");
    const [a2, b2] = y.split("|");
    if (a1 !== a2) return a1 < a2 ? -1 : 1;
    return b1 < b2 ? -1 : b1 > b2 ? 1 : 0;
  };
  for (const key of [...pairs.keys()].sort(byPair)) {
    const count = pairs.get(key);
    if (!best || count > best.count) best = { pair: key.split("|"), count };
  }
  return best;
}

/**
 * Apply one merge to every strip.
 *
 * @param {{symbols: string[], count: number}[]} strips The words.
 * @param {string[]} pair The two symbols to join.
 * @returns {{symbols: string[], count: number}[]} New strips.
 */
export function bpeMerge(strips, pair) {
  return strips.map((strip) => {
    const out = [];
    for (let i = 0; i < strip.symbols.length; i += 1) {
      if (i + 1 < strip.symbols.length && strip.symbols[i] === pair[0] && strip.symbols[i + 1] === pair[1]) {
        out.push(pair[0] + pair[1]);
        i += 1;
      } else {
        out.push(strip.symbols[i]);
      }
    }
    return { symbols: out, count: strip.count };
  });
}

/**
 * Cut a word with a list of merges, applied in order.
 *
 * @param {string} word e.g. "sat".
 * @param {string[][]} merges Pairs in the order they were learned.
 * @returns {string[]} The word's tokens, e.g. ["_s", "at"].
 */
export function bpeTokenise(word, merges) {
  let strips = [{ symbols: ["_", ...word], count: 1 }];
  for (const pair of merges) strips = bpeMerge(strips, pair);
  return strips[0].symbols;
}
