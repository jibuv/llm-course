/**
 * episode.js — episode 10, "Reading a model name" (The Label Shop).
 */

import { ep10Scene1, ep10Scene2, ep10Decision1 } from "./scene_s01_d01.js";
import { ep10Scene3, ep10Scene4, ep10Scene5 } from "./scene_s03_s05.js";
import { ep10Decision2, ep10Scene6, ep10Scene7, ep10Scene8 } from "./scene_d02_s08.js";
import { ep10Scene9, ep10Scene10, ep10Decision3 } from "./scene_s09_d03.js";
import { ep10Q01, ep10Q02, ep10Q03, ep10Q04, ep10Q05, ep10Q06, ep10Q07, ep10Q08, ep10Q09, ep10Q10 } from "./questions.js";
import { ep09Q02 } from "../ep09/questions.js";
import { ep07Q05 } from "../ep07/questions.js";
import { ep06Q05 } from "../ep06/questions.js";
import { ep05Q01 } from "../ep05/questions.js";
import { ep02Q03 } from "../ep02/questions_a.js";
import { ep10CheatLines, ep10SheetTerms } from "./sheet.js";
import { ep10MoreAttach } from "./ep10_more.js";

/** The playable episode. */
export const ep10Episode = {
  id: "ep10",
  number: 10,
  title: "Reading a model name",
  world: "ep10",
  background: "#3E4A14",
  scenes: [
    ep10Scene1, ep10Scene2, ep10Decision1, ep10Scene3, ep10Scene4, ep10Scene5, ep10Decision2,
    ep10Scene6, ep10Scene7, ep10Scene8, ep10Scene9, ep10Scene10, ep10Decision3,
  ].map(ep10MoreAttach),
  quiz: [
    ep10Q01, ep10Q07, ep09Q02, ep10Q02, ep10Q03, ep06Q05, ep10Q04, ep10Q05,
    ep05Q01, ep10Q06, ep10Q08, ep07Q05, ep10Q09, ep02Q03, ep10Q10,
  ],
  sheet: { lines: ep10CheatLines, terms: ep10SheetTerms },
};
