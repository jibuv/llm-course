/**
 * stations.js — the journey map: where each episode's station sits, its name
 * in the story, which line it is on, and how the lines run. Data only, in
 * stage units (1600 × 900). See design/00-course-bible.md section 2.
 */

/** The lines, each a polyline through stage points, in drawing order. */
export const mapLines = [
  { id: "factory", name: "The factory line", tone: "factory", points: [[300, 500], [440, 500], [680, 500], [680, 270]] },
  { id: "critics", name: "The critics' line", tone: "critics", points: [[920, 270], [920, 600], [1100, 600]] },
  { id: "repair", name: "The repair line", tone: "repair", points: [[1100, 600], [1100, 740], [1200, 740], [1250, 690]] },
  { id: "outer", name: "The outer line", tone: "outer", points: [[1160, 270], [1350, 270], [1440, 180], [1440, 130]] },
  { id: "engine", name: "The engine line", tone: "engine", points: [[1160, 270], [1250, 360], [1250, 690]] },
  { id: "main", name: "The main line", tone: "main", points: [[200, 270], [1160, 270]] },
];

/**
 * Stations by episode number: x, y, the place's name, its line, and which side
 * its label goes ("above", "below", "left", "right").
 */
export const mapStations = {
  1: { x: 200, y: 270, name: "The Overlook", line: "main", side: "above" },
  2: { x: 440, y: 270, name: "The Splitter", line: "main", side: "above" },
  3: { x: 440, y: 500, name: "The Training Hall", line: "factory", side: "below" },
  4: { x: 680, y: 270, name: "The Tower", line: "main", side: "above" },
  5: { x: 920, y: 270, name: "The Wheel", line: "main", side: "above" },
  6: { x: 1160, y: 270, name: "The Scroll", line: "main", side: "above" },
  7: { x: 680, y: 500, name: "The Workshop", line: "factory", side: "below" },
  8: { x: 1250, y: 430, name: "The Press", line: "engine", side: "right" },
  9: { x: 1250, y: 560, name: "The Engine Room", line: "engine", side: "right" },
  10: { x: 1250, y: 690, name: "The Label Shop", line: "engine", side: "right" },
  11: { x: 1440, y: 130, name: "The Harbour", line: "outer", side: "left" },
  12: { x: 920, y: 600, name: "The Arena", line: "critics", side: "below" },
  13: { x: 1100, y: 600, name: "The Reading Room", line: "critics", side: "above" },
  14: { x: 1100, y: 740, name: "The Repair Shop", line: "repair", side: "left" },
};
