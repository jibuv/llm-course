/**
 * episode.js — episode 11, "Around the model" (The Harbour).
 */

import { ep11Scene1, ep11Scene2, ep11Scene3, ep11Decision1 } from "./scene_s01_d01.js";
import { ep11Scene4, ep11Decision2, ep11Scene5, ep11Scene6 } from "./scene_s04_s06.js";
import { ep11Scene7, ep11Decision3, ep11Scene8 } from "./scene_s07_s08.js";
import { ep11Scene9, ep11Decision4, ep11Scene10, ep11Scene11 } from "./scene_s09_s11.js";
import { ep11Q01, ep11Q02, ep11Q03, ep11Q04, ep11Q05, ep11Q06, ep11Q07, ep11Q08, ep11Q09, ep11Q10 } from "./questions.js";
import { ep02Q03 } from "../ep02/questions_a.js";
import { ep03Q03 } from "../ep03/questions_a.js";
import { ep05Q01 } from "../ep05/questions.js";
import { ep06Q07 } from "../ep06/questions.js";
import { ep10Q08 } from "../ep10/questions.js";
import { ep11CheatLines, ep11SheetTerms } from "./sheet.js";
import { ep11MoreAttach } from "./ep11_more.js";

/** The playable episode. */
export const ep11Episode = {
  id: "ep11",
  number: 11,
  title: "Around the model",
  world: "ep11",
  background: "#0D4B6E",
  scenes: [
    ep11Scene1, ep11Scene2, ep11Scene3, ep11Decision1, ep11Scene4, ep11Decision2, ep11Scene5, ep11Scene6,
    ep11Scene7, ep11Decision3, ep11Scene8, ep11Scene9, ep11Decision4, ep11Scene10, ep11Scene11,
  ].map(ep11MoreAttach),
  quiz: [
    ep11Q01, ep11Q02, ep02Q03, ep11Q03, ep11Q04, ep06Q07, ep11Q05, ep11Q06,
    ep03Q03, ep11Q07, ep11Q08, ep05Q01, ep11Q09, ep10Q08, ep11Q10,
  ],
  sheet: { lines: ep11CheatLines, terms: ep11SheetTerms },
};
