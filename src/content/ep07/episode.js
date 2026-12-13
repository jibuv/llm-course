/**
 * episode.js — episode 7, "How models are made" (The Workshop).
 */

import { ep07Scene1, ep07Scene2, ep07Scene3 } from "./scene_s01_s03.js";
import { ep07Scene4, ep07Scene5, ep07Decision1, ep07Scene6 } from "./scene_s04_s06.js";
import { ep07Scene7, ep07Scene8, ep07Decision2, ep07Scene9, ep07Scene10, ep07Scene11, ep07Decision3 } from "./scene_s07_d03.js";
import { ep07Q01, ep07Q02, ep07Q03, ep07Q04, ep07Q05, ep07Q06, ep07Q07, ep07Q08, ep07Q09, ep07Q10 } from "./questions.js";
import { ep03Q04, ep03Q05 } from "../ep03/questions_a.js";
import { ep06Q09, ep06Q10 } from "../ep06/questions.js";
import { ep01Q04 } from "../ep01/questions_a.js";
import { ep07CheatLines, ep07SheetTerms } from "./sheet.js";
import { ep07MoreAttach } from "./ep07_more.js";

/** The playable episode. */
export const ep07Episode = {
  id: "ep07",
  number: 7,
  title: "How models are made",
  world: "ep07",
  background: "#5A3413",
  scenes: [
    ep07Scene1, ep07Scene2, ep07Scene3, ep07Scene4, ep07Scene5, ep07Decision1, ep07Scene6,
    ep07Scene7, ep07Scene8, ep07Decision2, ep07Scene9, ep07Scene10, ep07Scene11, ep07Decision3,
  ],
  quiz: [
    ep07Q01, ep07Q02, ep03Q04, ep07Q03, ep07Q04, ep06Q10, ep07Q05, ep07Q06,
    ep03Q05, ep07Q07, ep07Q08, ep06Q09, ep07Q09, ep01Q04, ep07Q10,
  ],
  sheet: { lines: ep07CheatLines, terms: ep07SheetTerms },
};

ep07MoreAttach(ep07Episode.scenes);
