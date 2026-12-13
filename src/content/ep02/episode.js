/**
 * episode.js — episode 2, "Text into numbers" (The Splitter). Scenes in play
 * order, the finale quiz and the cheat sheet.
 */

import { ep02Scene1 } from "./scene_s01_cold_open.js";
import { ep02Scene2 } from "./scene_s02_cut.js";
import { ep02Scene3, ep02Decision1 } from "./scene_s03_bpe.js";
import { ep02Scene4 } from "./scene_s04_tokeniser.js";
import { ep02Scene5 } from "./scene_s05_ids.js";
import { ep02Scene6 } from "./scene_s06_table.js";
import { ep02Decision2 } from "./scene_d02_build.js";
import { ep02Scene7 } from "./scene_s07_direction.js";
import { ep02Scene8 } from "./scene_s08_dot.js";
import { ep02Decision3 } from "./scene_d03_sat_ran.js";
import { ep02Scene9 } from "./scene_s09_length.js";
import { ep02Scene10 } from "./scene_s10_cosine.js";
import { ep02Decision4 } from "./scene_d04_rank.js";
import { ep02Scene11 } from "./scene_s11_close.js";
import { ep02Q01, ep02Q02, ep02Q03, ep02Q04, ep02Q05 } from "./questions_a.js";
import { ep02Q06, ep02Q07, ep02Q08, ep02Q09, ep02Q10 } from "./questions_b.js";
import { ep02Q11, ep02Q12, ep02Q13, ep02Q14, ep02Q15 } from "./questions_c.js";
import { ep02CheatLines, ep02SheetTerms } from "./sheet.js";

/** The playable episode. */
export const ep02Episode = {
  id: "ep02",
  number: 2,
  title: "Text into numbers",
  world: "ep02",
  background: "#26206A",
  scenes: [
    ep02Scene1, ep02Scene2, ep02Scene3, ep02Decision1, ep02Scene4, ep02Scene5, ep02Scene6, ep02Decision2,
    ep02Scene7, ep02Scene8, ep02Decision3, ep02Scene9, ep02Scene10, ep02Decision4, ep02Scene11,
  ],
  quiz: [
    ep02Q01, ep02Q02, ep02Q03, ep02Q04, ep02Q05, ep02Q06, ep02Q07, ep02Q08,
    ep02Q09, ep02Q10, ep02Q11, ep02Q12, ep02Q13, ep02Q14, ep02Q15,
  ],
  sheet: { lines: ep02CheatLines, terms: ep02SheetTerms },
};
