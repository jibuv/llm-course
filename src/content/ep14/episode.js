/**
 * episode.js — episode 14, "Traps and failures" (The Repair Shop), the finale.
 */

import { ep14Scene1, ep14Decision1, ep14Scene2, ep14Decision2, ep14Scene3 } from "./scene_s01_s03.js";
import { ep14Scene4, ep14Decision3, ep14Scene5, ep14Scene6 } from "./scene_s04_s06.js";
import { ep14Decision4, ep14Scene7, ep14Scene8, ep14Scene9, ep14Scene10 } from "./scene_s07_s10.js";
import { ep14Q01, ep14Q02, ep14Q03, ep14Q04, ep14Q05, ep14Q06, ep14Q07, ep14Q08, ep14Q09, ep14Q10 } from "./questions.js";
import { ep05Q04 } from "../ep05/questions.js";
import { ep06Q07, ep06Q10 } from "../ep06/questions.js";
import { ep07Q06 } from "../ep07/questions.js";
import { ep13Q08 } from "../ep13/questions.js";
import { ep14CheatLines, ep14SheetTerms } from "./sheet.js";

/** The playable episode. */
export const ep14Episode = {
  id: "ep14",
  number: 14,
  title: "Traps and failures",
  world: "ep14",
  background: "#21404A",
  scenes: [
    ep14Scene1, ep14Decision1, ep14Scene2, ep14Decision2, ep14Scene3, ep14Scene4, ep14Decision3,
    ep14Scene5, ep14Scene6, ep14Decision4, ep14Scene7, ep14Scene8, ep14Scene9, ep14Scene10,
  ],
  quiz: [
    ep14Q01, ep14Q02, ep05Q04, ep14Q03, ep14Q04, ep06Q07, ep14Q05, ep14Q06,
    ep06Q10, ep14Q07, ep14Q08, ep07Q06, ep14Q09, ep13Q08, ep14Q10,
  ],
  sheet: { lines: ep14CheatLines, terms: ep14SheetTerms },
};
