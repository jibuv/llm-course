/**
 * episode.js — episode 4, "The transformer" (The Tower).
 */

import { ep04Scene1, ep04Scene2, ep04Scene3 } from "./scene_s01_s03.js";
import { ep04Scene4, ep04Decision1 } from "./scene_s04_d01.js";
import { ep04Scene5, ep04Decision2 } from "./scene_s05_d02.js";
import { ep04Scene6, ep04Scene7 } from "./scene_s06_s07.js";
import { ep04Scene8, ep04Decision3, ep04Scene9, ep04Scene10, ep04Scene11 } from "./scene_s08_s11.js";
import { ep04Q01, ep04Q02, ep04Q03, ep04Q04, ep04Q05, ep04Q06, ep04Q07, ep04Q08, ep04Q09, ep04Q10 } from "./questions.js";
import { ep03Q03, ep03Q04 } from "../ep03/questions_a.js";
import { ep03Q09 } from "../ep03/questions_b.js";
import { ep02Q01, ep02Q03 } from "../ep02/questions_a.js";
import { ep04CheatLines, ep04SheetTerms } from "./sheet.js";
import { ep04MoreA } from "./more_a.js";
import { ep04MoreB } from "./more_b.js";

/**
 * Give each beat its "More info" text, keyed by scene id and beat index.
 *
 * @param {Object[]} scenes The episode's scenes.
 * @param {...Object} maps The More info maps.
 * @returns {Object[]} The same scenes.
 */
function ep04WithMore(scenes, ...maps) {
  for (const map of maps) {
    for (const scene of scenes) {
      for (const [beat, more] of Object.entries(map[scene.id] || {})) scene.beats[Number(beat)].more = more;
    }
  }
  return scenes;
}

/** The playable episode. */
export const ep04Episode = {
  id: "ep04",
  number: 4,
  title: "The transformer",
  world: "ep04",
  background: "#0B4656",
  scenes: ep04WithMore([
    ep04Scene1, ep04Scene2, ep04Scene3, ep04Scene4, ep04Decision1, ep04Scene5, ep04Decision2,
    ep04Scene6, ep04Scene7, ep04Scene8, ep04Decision3, ep04Scene9, ep04Scene10, ep04Scene11,
  ], ep04MoreA, ep04MoreB),
  quiz: [
    ep04Q01, ep04Q02, ep03Q03, ep04Q03, ep04Q04, ep02Q01, ep04Q05, ep04Q06,
    ep03Q04, ep04Q07, ep04Q08, ep02Q03, ep04Q09, ep03Q09, ep04Q10,
  ],
  sheet: { lines: ep04CheatLines, terms: ep04SheetTerms },
};
