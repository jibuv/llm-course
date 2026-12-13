/**
 * forum.js — The Forum: the case bank, in case files of rising difficulty, and
 * the capstone. A case file is an episode with no scenes, only a quiz whose
 * questions quote a real page (`question.source = { label, url }`); the
 * explanation is the model answer. The capstone is a playable episode.
 * Each carries `kicker` and `blurb` for its card.
 */

import { caseFile1 } from "./cases/case_file1.js";
import { caseFile2 } from "./cases/case_file2.js";
import { caseFile3 } from "./cases/case_file3.js";
import { caseFile4 } from "./cases/case_file4.js";
import { capstoneEpisode } from "./capstone/episode.js";

/** The case files, easiest first. */
export const forumCaseFiles = [caseFile1, caseFile2, caseFile3, caseFile4].map((file) => ({
  // Cases quote fixed pages, so their figures do not change between sittings.
  quizLine: "Real pages, quoted. Each answer explains the reasoning. Pass mark: 80%.",
  ...file,
}));

/** The capstone episode. */
export const forumCapstone = capstoneEpisode;
