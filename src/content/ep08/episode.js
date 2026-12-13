/**
 * episode.js — episode 8, "Quantisation and file formats" (The Press).
 */

import { ep08Scene1, ep08Scene2, ep08Scene3, ep08Decision1 } from "./scene_s01_d01.js";
import { ep08Scene4, ep08Scene5, ep08Decision2, ep08Scene6 } from "./scene_s04_s06.js";
import { ep08Scene7, ep08Scene8, ep08Scene9, ep08Decision3 } from "./scene_s07_d03.js";
import { ep08Q01, ep08Q02, ep08Q03, ep08Q04, ep08Q05, ep08Q06, ep08Q07, ep08Q08, ep08Q09, ep08Q10 } from "./questions.js";
import { ep07Q02 } from "../ep07/questions.js";
import { ep06Q01 } from "../ep06/questions.js";
import { ep05Q07 } from "../ep05/questions.js";
import { ep03Q05 } from "../ep03/questions_a.js";
import { ep01Q14 } from "../ep01/questions_c.js";
import { ep08CheatLines, ep08SheetTerms } from "./sheet.js";
import { ep08MoreAttach } from "./ep08_more.js";

/** The playable episode. */
export const ep08Episode = {
  id: "ep08",
  number: 8,
  title: "Quantisation and file formats",
  world: "ep08",
  background: "#1F3F66",
  scenes: [
    ep08Scene1, ep08Scene2, ep08Scene3, ep08Decision1, ep08Scene4, ep08Scene5, ep08Decision2,
    ep08Scene6, ep08Scene7, ep08Scene8, ep08Scene9, ep08Decision3,
  ],
  quiz: [
    ep08Q01, ep08Q02, ep07Q02, ep08Q03, ep08Q04, ep06Q01, ep08Q05, ep08Q06,
    ep05Q07, ep08Q07, ep08Q08, ep03Q05, ep08Q09, ep01Q14, ep08Q10,
  ],
  sheet: { lines: ep08CheatLines, terms: ep08SheetTerms },
};

ep08MoreAttach(ep08Episode.scenes);
