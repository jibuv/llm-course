/**
 * episode.js — episode 3, "Neural network basics" (The Training Hall).
 */

import { ep03Scene1, ep03Scene2, ep03Scene3 } from "./scene_s01_s03.js";
import { ep03Scene4, ep03Decision1, ep03Scene5 } from "./scene_s04_s05.js";
import { ep03Scene6, ep03Scene7, ep03Decision2 } from "./scene_s06_s07.js";
import { ep03Scene8, ep03Scene9, ep03Scene10, ep03Decision3, ep03Scene11 } from "./scene_s08_s11.js";
import { ep03Q01, ep03Q02, ep03Q03, ep03Q04, ep03Q05 } from "./questions_a.js";
import { ep03Q06, ep03Q07, ep03Q08, ep03Q09, ep03Q10 } from "./questions_b.js";
import { ep01Q01, ep01Q04 } from "../ep01/questions_a.js";
import { ep02Q01, ep02Q03 } from "../ep02/questions_a.js";
import { ep02Q09 } from "../ep02/questions_b.js";
import { ep03CheatLines, ep03SheetTerms } from "./sheet.js";

/** The playable episode. */
export const ep03Episode = {
  id: "ep03",
  number: 3,
  title: "Neural network basics",
  world: "ep03",
  background: "#0F4A3C",
  scenes: [
    ep03Scene1, ep03Scene2, ep03Scene3, ep03Scene4, ep03Decision1, ep03Scene5, ep03Scene6,
    ep03Scene7, ep03Decision2, ep03Scene8, ep03Scene9, ep03Scene10, ep03Decision3, ep03Scene11,
  ],
  quiz: [
    ep03Q01, ep03Q02, ep03Q03, ep02Q01, ep03Q04, ep03Q05, ep01Q01, ep03Q06,
    ep03Q07, ep02Q03, ep03Q08, ep03Q09, ep01Q04, ep03Q10, ep02Q09,
  ],
  sheet: { lines: ep03CheatLines, terms: ep03SheetTerms },
};
