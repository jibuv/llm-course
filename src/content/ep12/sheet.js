/**
 * sheet.js — episode 12's cheat sheet and glossary terms.
 */

/** One line per fact. */
export const ep12CheatLines = [
  { parts: [{ text: "score = right ÷ questions", tone: "amber" }], note: "Compare it with chance first: 25% with 4 options." },
  { parts: [{ text: "SE = √(p(1 − p) ÷ n)", tone: "teal" }], note: "70% on 200 questions: 3.2 points. The truth is within ±2 SE about 95% of the time." },
  { parts: [{ text: "gap ÷ √(a(1 − a) ÷ n + b(1 − b) ÷ n)", tone: "teal" }], note: "Under 2 standard errors: too close to call. 72% vs 68% on 200 is 0.87." },
  { parts: [{ text: "4× the questions halves the error", tone: "lime" }], note: "n sits under a square root." },
  { parts: [{ text: "contamination · gaming · hallucination", tone: "ember" }], note: "Seen tests flatter; best-of-many is luck; confident is not correct." },
  { parts: [{ text: "judge: swap the order", tone: "plum" }], note: "Count a win only if it survives. Best of all: your own fresh prompts." },
];

/** Every glossary term introduced in episode 12. */
export const ep12GlossaryTerms = [
  { term: "Benchmark", definition: "A fixed set of questions with known answers, used to score models." },
  { term: "Leaderboard", definition: "A ranking of models by their benchmark scores; ranks close together are often within noise." },
  { term: "AIME", definition: "A maths competition whose 15-question papers, with whole-number answers, are used as a benchmark." },
  { term: "GPQA", definition: "A benchmark of hard science multiple-choice questions; GPQA Diamond has 198, with 4 options each." },
  { term: "Standard error", definition: "√(p(1 − p) ÷ n): how much a score would wobble on another sample of n questions." },
  { term: "Contamination", definition: "Test questions leaking into training data, so the model repeats answers it has seen." },
  { term: "Benchmark gaming", definition: "Raising a score without raising skill, e.g. reporting the best of many runs or training on the test." },
  { term: "Hallucination", definition: "A fluent, confident answer that is not true." },
  { term: "LLM-as-judge", definition: "Using a model to grade other models' answers; check it with the swap test." },
];

/** The six the one-page sheet shows. */
export const ep12SheetTerms = ep12GlossaryTerms.filter((t) => ["Benchmark", "Standard error", "Contamination", "Benchmark gaming", "Hallucination", "LLM-as-judge"].includes(t.term));
