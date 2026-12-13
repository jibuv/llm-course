/**
 * episode.js — episode 13, "Reading papers and release notes" (The Reading Room).
 */

import { ep13Scene1, ep13Scene2, ep13Scene3, ep13Decision1 } from "./scene_s01_d01.js";
import { ep13Scene4, ep13Decision2, ep13Decision3 } from "./scene_s04_d03.js";
import { ep13Scene5, ep13Scene6, ep13Scene7 } from "./scene_s05_s07.js";
import { ep13Scene8, ep13Decision4, ep13Scene9 } from "./scene_s08_s09.js";
import { ep13Q01, ep13Q02, ep13Q03, ep13Q04, ep13Q05, ep13Q06, ep13Q07, ep13Q08, ep13Q09, ep13Q10 } from "./questions.js";
import { ep12Q07 } from "../ep12/questions.js";
import { ep07Q06 } from "../ep07/questions.js";
import { ep04Q09 } from "../ep04/questions.js";
import { ep03Q04 } from "../ep03/questions_a.js";
import { ep01Q05 } from "../ep01/questions_a.js";
import { ep13CheatLines, ep13SheetTerms } from "./sheet.js";

/** The playable episode. */
export const ep13Episode = {
  id: "ep13",
  number: 13,
  title: "Reading papers and release notes",
  world: "ep13",
  background: "#4B3621",
  scenes: [
    ep13Scene1, ep13Scene2, ep13Scene3, ep13Decision1, ep13Scene4, ep13Decision2, ep13Decision3,
    ep13Scene5, ep13Scene6, ep13Scene7, ep13Scene8, ep13Decision4, ep13Scene9,
  ],
  quiz: [
    ep13Q01, ep13Q02, ep12Q07, ep13Q03, ep13Q04, ep07Q06, ep13Q05, ep13Q06,
    ep04Q09, ep13Q07, ep13Q08, ep03Q04, ep13Q09, ep01Q05, ep13Q10,
  ],
  sheet: { lines: ep13CheatLines, terms: ep13SheetTerms },
};
