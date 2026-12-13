/**
 * episode.js — episode 5, "Generating text" (The Wheel).
 */

import { ep05Scene1, ep05Scene2, ep05Scene3, ep05Decision1 } from "./scene_s01_d01.js";
import { ep05Scene4, ep05Decision2, ep05Scene5, ep05Scene6, ep05Scene7, ep05Decision3 } from "./scene_s04_d03.js";
import { ep05Scene8, ep05Scene9, ep05Scene10 } from "./scene_s08_s10.js";
import { ep05Q01, ep05Q02, ep05Q03, ep05Q04, ep05Q05, ep05Q06, ep05Q07, ep05Q08, ep05Q09, ep05Q10 } from "./questions.js";
import { ep03Q03, ep03Q04 } from "../ep03/questions_a.js";
import { ep04Q02 } from "../ep04/questions.js";
import { ep01Q12 } from "../ep01/questions_c.js";
import { ep02Q11 } from "../ep02/questions_c.js";
import { ep05CheatLines, ep05SheetTerms } from "./sheet.js";
import { ep05More } from "./more.js";

/**
 * Give each beat its "More info" text, keyed by scene id and beat index.
 *
 * @param {Object[]} scenes The episode's scenes.
 * @param {Object} map The More info map.
 * @returns {Object[]} The same scenes.
 */
function ep05WithMore(scenes, map) {
  for (const scene of scenes) {
    for (const [beat, more] of Object.entries(map[scene.id] || {})) scene.beats[Number(beat)].more = more;
  }
  return scenes;
}

/** The playable episode. */
export const ep05Episode = {
  id: "ep05",
  number: 5,
  title: "Generating text",
  world: "ep05",
  background: "#5A1748",
  scenes: ep05WithMore([
    ep05Scene1, ep05Scene2, ep05Scene3, ep05Decision1, ep05Scene4, ep05Decision2, ep05Scene5,
    ep05Scene6, ep05Scene7, ep05Decision3, ep05Scene8, ep05Scene9, ep05Scene10,
  ], ep05More),
  quiz: [
    ep05Q01, ep05Q02, ep03Q03, ep05Q03, ep05Q04, ep04Q02, ep05Q05, ep05Q06,
    ep03Q04, ep05Q07, ep05Q08, ep01Q12, ep05Q09, ep02Q11, ep05Q10,
  ],
  sheet: { lines: ep05CheatLines, terms: ep05SheetTerms },
};
