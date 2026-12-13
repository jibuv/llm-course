// journey.cjs — the cover's journey line: 14 stations, coloured by part, names alternating above and below.
const path = require("path");
const { chromium } = require("playwright");
const PARTC = { 1: "#112D4E", 2: "#2563A0", 3: "#C49A42", 4: "#E07A3F", 5: "#C0392B", 6: "#7E5BB5", 7: "#2A9D8F", 8: "#1F6FB2", 9: "#6B7280" };
const S = [[1, "The Overlook", 1], [2, "The Splitter", 1], [3, "The Training Hall", 2], [4, "The Tower", 3], [5, "The Wheel", 4], [6, "The Scroll", 4], [7, "The Workshop", 5], [8, "The Press", 5], [9, "The Engine Room", 6], [10, "The Label Shop", 6], [11, "The Harbour", 7], [12, "The Arena", 8], [13, "The Reading Room", 8], [14, "The Repair Shop", 9]];
const W = 1400, H = 190, x0 = 100, x1 = W - 100, y = 95;
let b = `<rect width="${W}" height="${H}" fill="#fff"/><line x1="${x0}" x2="${x1}" y1="${y}" y2="${y}" stroke="#C9D6E8" stroke-width="6" stroke-linecap="round"/>`;
S.forEach(([n, name, part], i) => {
  const x = x0 + (i * (x1 - x0)) / (S.length - 1);
  b += `<circle cx="${x}" cy="${y}" r="24" fill="${PARTC[part]}" stroke="#fff" stroke-width="4"/>`;
  b += `<text x="${x}" y="${y + 8}" font-size="22" font-weight="700" fill="#fff" text-anchor="middle" font-family="Arial">${n}</text>`;
  const above = i % 2 === 0;
  b += `<text x="${x}" y="${above ? y - 40 : y + 56}" font-size="19" fill="#1E2128" text-anchor="middle" font-family="Arial">${name}</text>`;
});
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  await page.setContent(`<html><body style="margin:0"><svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">${b}</svg></body></html>`);
  await page.locator("svg").screenshot({ path: path.join(__dirname, "charts", "journey.png") });
  await browser.close();
  console.log("journey ok");
})();
