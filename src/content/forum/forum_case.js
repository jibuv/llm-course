/**
 * forum_case.js — turns one real case into a quiz generator, and a list of
 * cases into a case file. A case quotes a real page verbatim (short quotes
 * only; the rest is our own words), links to it, and its explanation is the
 * model answer, tied to the episode that taught the idea.
 *
 * Case: { id, concept, fromEpisode, source: { label, url }, asOf, quote: string[],
 *   ask, format, answer, explain, options?: [id, text, why][], tolerance?, unit? }
 */

/** When every page in the case bank was read. */
export const forumReadOn = "2026-12-12";

/**
 * The prompt: each quoted fragment in quotation marks, then the question.
 *
 * @param {string[]} quote Verbatim fragments from the page.
 * @param {string} ask The question, in our words.
 * @returns {string} The prompt.
 */
export function forumCasePrompt(quote, ask) {
  return `${quote.map((part) => `“${part}”`).join(" … ")} ${ask}`;
}

/**
 * A generator for one case. Cases are real and fixed; the seed only shuffles
 * the options.
 *
 * @param {Object} spec The case, shaped as in this file's header.
 * @returns {function(Object): Object} `(rng) => Question`.
 */
export function forumCaseMake(spec) {
  const generator = (rng) => {
    const question = {
      id: spec.id, concept: spec.concept, fromEpisode: spec.fromEpisode, format: spec.format,
      prompt: forumCasePrompt(spec.quote, spec.ask), quote: spec.quote,
      source: spec.source, asOf: spec.asOf, answer: spec.answer, explain: spec.explain,
    };
    if (spec.options) question.options = rng.shuffle(spec.options.map(([id, text, why]) => ({ id, text, why })));
    if (spec.format === "numeric") {
      question.tolerance = spec.tolerance;
      question.unit = spec.unit || "";
    }
    return question;
  };
  generator.caseSpec = spec;
  return generator;
}

/**
 * A case file: an episode with no scenes, only its cases as the quiz.
 *
 * @param {Object} file `{ id, number, title, blurb, cases, sheet }`.
 * @returns {Object} The playable case file.
 */
export function forumCaseFile(file) {
  return {
    id: file.id,
    number: file.number,
    kicker: `Case file ${file.number}`,
    title: file.title,
    blurb: `${file.blurb} Real pages, read on ${forumReadOn}; they may have changed since.`,
    quizHeading: "The cases",
    world: "forum",
    background: "#3A2340",
    scenes: [],
    quiz: file.cases.map(forumCaseMake),
    sheet: file.sheet,
  };
}
