/**
 * episode.js — episode 6, "Context, memory and prompts" (The Scroll).
 */

import { ep06Scene1, ep06Scene2, ep06Scene3, ep06Decision1 } from "./scene_s01_d01.js";
import { ep06Scene4, ep06Scene5, ep06Decision2, ep06Scene6, ep06Scene7 } from "./scene_s04_s07.js";
import { ep06Scene8, ep06Scene9, ep06Decision3, ep06Scene10 } from "./scene_s08_s10.js";
import { ep06Q01, ep06Q02, ep06Q03, ep06Q04, ep06Q05, ep06Q06, ep06Q07, ep06Q08, ep06Q09, ep06Q10 } from "./questions.js";
import { ep04Q01, ep04Q05 } from "../ep04/questions.js";
import { ep05Q01, ep05Q09 } from "../ep05/questions.js";
import { ep02Q06 } from "../ep02/questions_b.js";
import { ep06CheatLines, ep06SheetTerms } from "./sheet.js";
import { ep06More } from "./more.js";

/**
 * Give each beat its "More info" text, keyed by scene id and beat index.
 *
 * @param {Object[]} scenes The episode's scenes.
 * @param {Object} map The More info map.
 * @returns {Object[]} The same scenes.
 */
function ep06WithMore(scenes, map) {
  for (const scene of scenes) {
    for (const [beat, more] of Object.entries(map[scene.id] || {})) scene.beats[Number(beat)].more = more;
  }
  return scenes;
}

/** The playable episode. */
export const ep06Episode = {
  id: "ep06",
  number: 6,
  title: "Context, memory and prompts",
  world: "ep06",
  background: "#4C1D2E",
  scenes: ep06WithMore([
    ep06Scene1, ep06Scene2, ep06Scene3, ep06Decision1, ep06Scene4, ep06Scene5, ep06Decision2,
    ep06Scene6, ep06Scene7, ep06Scene8, ep06Scene9, ep06Decision3, ep06Scene10,
  ], ep06More),
  quiz: [
    ep06Q01, ep06Q02, ep04Q01, ep06Q03, ep06Q04, ep05Q01, ep06Q05, ep06Q06,
    ep04Q05, ep06Q07, ep06Q08, ep05Q09, ep06Q09, ep02Q06, ep06Q10,
  ],
  sheet: { lines: ep06CheatLines, terms: ep06SheetTerms },
};
