/**
 * episodes.js — the course's fourteen episodes, in order: number, id, title,
 * the colour of its world, and whether it can be opened yet. The journey map
 * places them (stations.js); the catalogue holds the playable ones.
 */

/**
 * @typedef {Object} Episode
 * @property {number} number Counted from 1.
 * @property {string} id e.g. `"ep02"`.
 * @property {string} title The episode's title.
 * @property {string} colour Its colour world's background.
 * @property {string} accent A bright detail colour in that world.
 * @property {string} text Text colour on its background.
 * @property {boolean} available False until the episode is built.
 * @property {number} height Kept for the old shelf (unused by the map).
 */

const courseEpisodeRows = [
  [1, "The big picture", "#1B2F6B", "#7FC8FF"],
  [2, "Text into numbers", "#26206A", "#7FE7FF"],
  [3, "Neural network basics", "#0F4A3C", "#FF7A59"],
  [4, "The transformer", "#0B4656", "#FFC23D"],
  [5, "Generating text", "#5A1748", "#FFC23D"],
  [6, "Context, memory and prompts", "#4C1D2E", "#FFC23D"],
  [7, "How models are made", "#5A3413", "#FF8FB1"],
  [8, "Quantisation and file formats", "#1F3F66", "#FFC23D"],
  [9, "Hardware and running it locally", "#3D2A5C", "#3DDBB5"],
  [10, "Reading a model name", "#3E4A14", "#C8F25A"],
  [11, "Around the model", "#0D4B6E", "#FFC23D"],
  [12, "Judging models", "#3B1C6B", "#FFC23D"],
  [13, "Reading papers and release notes", "#4B3621", "#3DDBB5"],
  [14, "Traps and failures", "#21404A", "#FF4F6D"],
];

/** Episodes that have been built and can be played. */
export const courseBuiltIds = ["ep01", "ep02", "ep03", "ep04", "ep05", "ep06", "ep07", "ep08", "ep09", "ep10", "ep11", "ep12", "ep13", "ep14"];

/** @type {Episode[]} */
export const courseEpisodes = courseEpisodeRows.map(([number, title, colour, accent]) => {
  const id = `ep${String(number).padStart(2, "0")}`;
  return { number, id, title, colour, accent, text: "#FBF1DC", available: courseBuiltIds.includes(id), height: 460 };
});
