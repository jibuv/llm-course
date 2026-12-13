/**
 * episode.js — the capstone: decode a real command line from a model's own
 * page, then choose the file, window and samplers for your machine.
 */

import { capstoneScene1, capstoneDecision1, capstoneDecision2, capstoneDecision3 } from "./scene_s01_d03.js";
import { capstoneDecision4, capstoneDecision5, capstoneScene2, capstoneDecision6 } from "./scene_d04_d06.js";
import { capstoneDecision7, capstoneScene3, capstoneDecision8, capstoneScene4 } from "./scene_d07_s04.js";
import { capstoneQ01, capstoneQ02, capstoneQ03, capstoneQ04, capstoneQ05, capstoneQ06, capstoneQ07, capstoneQ08, capstoneQ09 } from "./questions.js";
import { capstoneCheatLines, capstoneSheetTerms } from "./sheet.js";

/** The playable capstone. */
export const capstoneEpisode = {
  id: "capstone",
  number: "Capstone",
  kicker: "Capstone",
  title: "Read the line, write your own",
  blurb: "Decode a real command line from a model's official page, then choose the file, window and samplers for your own machine.",
  quizHeading: "The final check",
  world: "forum",
  background: "#3A2340",
  scenes: [
    capstoneScene1, capstoneDecision1, capstoneDecision2, capstoneDecision3, capstoneDecision4, capstoneDecision5,
    capstoneScene2, capstoneDecision6, capstoneDecision7, capstoneScene3, capstoneDecision8, capstoneScene4,
  ],
  quiz: [capstoneQ01, capstoneQ02, capstoneQ03, capstoneQ04, capstoneQ05, capstoneQ06, capstoneQ07, capstoneQ08, capstoneQ09],
  sheet: { lines: capstoneCheatLines, terms: capstoneSheetTerms },
};
