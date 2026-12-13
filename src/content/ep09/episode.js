/**
 * episode.js — episode 9, "Hardware and running it locally" (The Engine Room).
 */

import { ep09Scene1, ep09Scene2, ep09Decision1 } from "./scene_s01_d01.js";
import { ep09Scene3, ep09Scene4, ep09Decision2 } from "./scene_s03_d02.js";
import { ep09Scene5, ep09Scene6, ep09Scene7 } from "./scene_s05_s07.js";
import { ep09Scene8, ep09Decision3, ep09Scene9 } from "./scene_s08_s09.js";
import { ep09Q01, ep09Q02, ep09Q03, ep09Q04, ep09Q05, ep09Q06, ep09Q07, ep09Q08, ep09Q09, ep09Q10 } from "./questions.js";
import { ep08Q06 } from "../ep08/questions.js";
import { ep06Q02, ep06Q04 } from "../ep06/questions.js";
import { ep01Q05 } from "../ep01/questions_a.js";
import { ep03Q09 } from "../ep03/questions_b.js";
import { ep09CheatLines, ep09SheetTerms } from "./sheet.js";
import { ep09MoreAttach } from "./ep09_more.js";

/** The playable episode. */
export const ep09Episode = {
  id: "ep09",
  number: 9,
  title: "Hardware and running it locally",
  world: "ep09",
  background: "#3D2A5C",
  scenes: [
    ep09Scene1, ep09Scene2, ep09Decision1, ep09Scene3, ep09Scene4, ep09Decision2,
    ep09Scene5, ep09Scene6, ep09Scene7, ep09Scene8, ep09Decision3, ep09Scene9,
  ],
  quiz: [
    ep09Q01, ep09Q02, ep08Q06, ep09Q03, ep09Q04, ep06Q02, ep09Q05, ep09Q06,
    ep06Q04, ep09Q07, ep09Q08, ep01Q05, ep09Q09, ep03Q09, ep09Q10,
  ],
  sheet: { lines: ep09CheatLines, terms: ep09SheetTerms },
};

ep09MoreAttach(ep09Episode.scenes);
