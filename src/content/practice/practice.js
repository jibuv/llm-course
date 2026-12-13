/**
 * practice.js — The Lab: build-from-scratch exercises that play like episodes
 * (ids `lab1` ...) and guides for labs on the learner's own machine.
 *
 * Exercise: a playable episode plus `kicker` and `blurb` for its card.
 * Guide: `{ id, title, blurb, asOf, blocks: [{ kind: "h"|"p"|"steps"|"code"|"expect"|"note", text?, items? }] }`.
 */

import { lab1Episode } from "./lab1/lab1_episode.js";
import { lab2Episode } from "./lab2/lab2_episode.js";
import { lab3Episode } from "./lab3/lab3_episode.js";
import { lab4Episode } from "./lab4/lab4_episode.js";
import { practiceGuideRun, practiceGuideTemperature } from "./guides/guides_a.js";
import { practiceGuideQuant, practiceGuideContext } from "./guides/guides_b.js";

/** The build-from-scratch exercises, in order. */
export const practiceEpisodes = [lab1Episode, lab2Episode, lab3Episode, lab4Episode];

/** The guides for the learner's own machine, in order. */
export const practiceGuides = [practiceGuideRun, practiceGuideTemperature, practiceGuideQuant, practiceGuideContext];
