/**
 * episode.js — episode 12, "Judging models" (The Arena).
 */

import { ep12Scene1, ep12Scene2, ep12Scene3 } from "./scene_s01_s03.js";
import { ep12Scene4, ep12Scene5, ep12Decision1 } from "./scene_s04_d01.js";
import { ep12Scene6, ep12Scene7, ep12Decision2 } from "./scene_s06_d02.js";
import { ep12Scene8, ep12Scene9, ep12Scene10, ep12Decision3, ep12Scene11 } from "./scene_s08_s11.js";
import { ep12Q01, ep12Q02, ep12Q03, ep12Q04, ep12Q05, ep12Q06, ep12Q07, ep12Q08, ep12Q09, ep12Q10 } from "./questions.js";
import { ep11Q01 } from "../ep11/questions.js";
import { ep07Q03 } from "../ep07/questions.js";
import { ep05Q07 } from "../ep05/questions.js";
import { ep03Q05 } from "../ep03/questions_a.js";
import { ep01Q14 } from "../ep01/questions_c.js";
import { ep12CheatLines, ep12SheetTerms } from "./sheet.js";
import { ep12MoreAttach } from "./ep12_more.js";

/** The playable episode. */
export const ep12Episode = {
  id: "ep12",
  number: 12,
  title: "Judging models",
  world: "ep12",
  background: "#3B1C6B",
  scenes: [
    ep12Scene1, ep12Scene2, ep12Scene3, ep12Scene4, ep12Scene5, ep12Decision1, ep12Scene6,
    ep12Scene7, ep12Decision2, ep12Scene8, ep12Scene9, ep12Scene10, ep12Decision3, ep12Scene11,
  ].map(ep12MoreAttach),
  quiz: [
    ep12Q01, ep12Q02, ep11Q01, ep12Q03, ep12Q04, ep07Q03, ep12Q05, ep12Q06,
    ep05Q07, ep12Q07, ep12Q08, ep03Q05, ep12Q09, ep01Q14, ep12Q10,
  ],
  sheet: { lines: ep12CheatLines, terms: ep12SheetTerms },
};
