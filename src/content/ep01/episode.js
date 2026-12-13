/**
 * episode.js — episode 1, "The big picture" (The Overlook).
 */

import { ep01Scene1, ep01Scene2 } from "./scene_s01_s02.js";
import { ep01Decision1, ep01Scene3 } from "./scene_d01_s03.js";
import { ep01Scene4, ep01Decision2 } from "./scene_s04_d02.js";
import { ep01Scene5, ep01Scene6 } from "./scene_s05_s06.js";
import { ep01Scene7, ep01Scene8 } from "./scene_s07_s08.js";
import { ep01Scene9, ep01Decision3, ep01Scene10 } from "./scene_s09_s10.js";
import { ep01Q01, ep01Q02, ep01Q03, ep01Q04, ep01Q05 } from "./questions_a.js";
import { ep01Q06, ep01Q07, ep01Q08, ep01Q09, ep01Q10 } from "./questions_b.js";
import { ep01Q11, ep01Q12, ep01Q13, ep01Q14, ep01Q15 } from "./questions_c.js";
import { ep01CheatLines, ep01SheetTerms } from "./sheet.js";

/** The playable episode. */
export const ep01Episode = {
  id: "ep01",
  number: 1,
  title: "The big picture",
  world: "ep01",
  background: "#1B2F6B",
  scenes: [
    ep01Scene1, ep01Scene2, ep01Decision1, ep01Scene3, ep01Scene4, ep01Decision2, ep01Scene5,
    ep01Scene6, ep01Scene7, ep01Scene8, ep01Scene9, ep01Decision3, ep01Scene10,
  ],
  quiz: [
    ep01Q01, ep01Q02, ep01Q03, ep01Q04, ep01Q05, ep01Q06, ep01Q07, ep01Q08,
    ep01Q09, ep01Q10, ep01Q11, ep01Q12, ep01Q13, ep01Q14, ep01Q15,
  ],
  sheet: { lines: ep01CheatLines, terms: ep01SheetTerms },
};
