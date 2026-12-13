// charts2.cjs — the cram sheet's small column charts (s01–s14), drawn from the course bible.
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const F = JSON.parse(fs.readFileSync(path.join(path.join(__dirname, "..", "..", ".."), "design", "bible-figures.json"), "utf8"));
const W = 520, H = 340;
const NAVY = "#112D4E", BLUE = "#2563A0", GOLD = "#C49A42", RED = "#B42318", GREEN = "#1F7A4D", ORANGE = "#E07A3F";
const INK = "#1E2128", INK2 = "#6B7280", GRID = "#E5E7EB";
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const t = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 17}" fill="${o.fill || INK}" text-anchor="${o.anchor || "start"}" font-weight="${o.weight || 400}" font-family="Arial, Helvetica, sans-serif">${esc(s)}</text>`;
const svg = (title, body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><rect width="${W}" height="${H}" fill="#fff"/>${t(14, 28, title, { size: 18, weight: 700, fill: NAVY })}${body}</svg>`;
const barTop = (x, y, w, h, fill) => { if (h <= 0.5) return `<rect x="${x}" y="${y + h - 2}" width="${w}" height="2" fill="${fill}"/>`; const r = Math.min(4, h); return `<path d="M${x},${y + h} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h} Z" fill="${fill}"/>`; };
const legend = (items, x, y) => { let at = x; return items.map(([l, c]) => { const s = `<rect x="${at}" y="${y - 12}" width="14" height="14" rx="3" fill="${c}"/>${t(at + 20, y, l, { size: 15, fill: INK2 })}`; at += 34 + l.length * 8.6; return s; }).join(""); };

/** Vertical bars, one or more series. */
function vbars(title, groups, series, max, fmt, opts = {}) {
  const x0 = 60, x1 = W - 16, y0 = series.length > 1 ? 82 : 62, y1 = H - (opts.sub ? 58 : 44);
  let b = "";
  for (let i = 0; i <= 4; i++) { const v = (max * i) / 4, y = y1 - ((y1 - y0) * i) / 4; b += `<line x1="${x0}" x2="${x1}" y1="${y}" y2="${y}" stroke="${GRID}"/>` + t(x0 - 8, y + 5, fmt(v, true), { size: 14, fill: INK2, anchor: "end" }); }
  const gw = (x1 - x0) / groups.length, n = series.length, bw = Math.min(64, (gw * 0.72) / n);
  groups.forEach((g, gi) => {
    const cx = x0 + gw * gi + gw / 2;
    g.v.forEach((v, si) => {
      const x = cx - (n * bw + (n - 1) * 3) / 2 + si * (bw + 3), h = ((y1 - y0) * Math.min(v, max)) / max;
      b += barTop(x, y1 - h, bw, h, (g.c && g.c[si]) || series[si][1]);
      b += t(x + bw / 2, y1 - h - 6, fmt(v), { size: 14, anchor: "middle", weight: 600 });
    });
    b += t(cx, y1 + 20, g.l, { size: 15, anchor: "middle" });
    if (g.s) b += t(cx, y1 + 38, g.s, { size: 13, anchor: "middle", fill: INK2 });
  });
  b += `<line x1="${x0}" x2="${x1}" y1="${y1}" y2="${y1}" stroke="#9CA3AF"/>`;
  if (series.length > 1) b += legend(series, 14, 58);
  if (opts.extra) b += opts.extra({ x0, x1, y0, y1, max });
  return svg(title, b);
}
/** Line chart through points. */
function line(title, pts, xmin, xmax, ymin, ymax, xt, yt, xf, yf, colour, labels, xLabel) {
  const x0 = 62, x1 = W - 22, y0 = 56, y1 = H - 52;
  const X = (v) => x0 + ((x1 - x0) * (v - xmin)) / (xmax - xmin), Y = (v) => y1 - ((y1 - y0) * (v - ymin)) / (ymax - ymin);
  let b = "";
  for (const v of yt) b += `<line x1="${x0}" x2="${x1}" y1="${Y(v)}" y2="${Y(v)}" stroke="${GRID}"/>` + t(x0 - 8, Y(v) + 5, yf(v), { size: 14, fill: INK2, anchor: "end" });
  for (const v of xt) b += t(X(v), y1 + 20, xf(v), { size: 14, fill: INK2, anchor: "middle" });
  b += `<polyline fill="none" stroke="${colour}" stroke-width="3" points="${pts.map(([x, y]) => `${X(x)},${Y(y)}`).join(" ")}"/>`;
  for (const [x, y] of pts) b += `<circle cx="${X(x)}" cy="${Y(y)}" r="5" fill="${colour}" stroke="#fff" stroke-width="2"/>`;
  for (const l of labels || []) b += t(X(l.x) + (l.dx ?? 8), Y(l.y) + (l.dy ?? -8), l.s, { size: 14, weight: 600, anchor: l.a || "start" });
  if (xLabel) b += t((x0 + x1) / 2, H - 12, xLabel, { size: 14, fill: INK2, anchor: "middle" });
  return svg(title, b);
}
const pct = (v, axis) => (axis ? `${Math.round(v * 100)}%` : `${(v * 100).toFixed(1)}%`);
const C = {};
const the = F.ep01.ngrams["2:the"].probs;
C.s01 = vbars(`After "the" (seen 20 times): counting`, ["cat", "dog", "mat", "rug"].map((w) => ({ l: w, v: [the[w]] })), [["P", BLUE]], 0.4, (v, a) => (a ? v.toFixed(1) : v.toFixed(2)));
const m = F.ep02.bpe.merges.slice(0, 6);
C.s02 = vbars("BPE: the first six merges", m.map((x) => ({ l: `"${x.new}"`, v: [x.count] })), [["count", GOLD]], 24, (v, a) => (a ? v.toFixed(0) : String(v)), {});
const sm = F.ep03.softmax.rows.slice(0, 4);
C.s03 = vbars(`e^logit: two tokens dominate (sum ${F.ep03.softmax.sum})`, sm.map((r) => ({ l: r.token, s: `z = ${r.logit}`, v: [r.exp] })), [["e^z", BLUE]], 4000, (v, a) => (a ? v.toFixed(0) : v.toFixed(1)), { sub: true });
C.s04 = line("RoPE: score depends only on the gap", [0, 1, 2, 3, 4, 5, 6].map((g) => [g, Math.cos((g * 30 * Math.PI) / 180)]), 0, 6, -1, 1, [0, 1, 2, 3, 4, 5, 6], [-1, -0.5, 0, 0.5, 1], (v) => String(v), (v) => v.toFixed(1), BLUE,
  [{ x: 1, y: 0.866, s: "0.866" }, { x: 4, y: -0.5, s: "−0.5", dy: 22 }], "gap between positions (30° per step)");
const bands = F.ep05.draws.bands;
C.s05 = vbars(`Top-p on "the dog ran to the": cumulative`, bands.map((b, i) => ({ l: `+ ${b.token}`, v: [b.to] })), [["cumulative", BLUE]], 1, pct, {
  extra: ({ x0, x1, y0, y1, max }) => [0.5, 0.75, 0.9].map((p) => { const y = y1 - ((y1 - y0) * p) / max; return `<line x1="${x0}" x2="${x1}" y1="${y}" y2="${y}" stroke="${GOLD}" stroke-dasharray="6 5" stroke-width="2"/>` + t(x1 - 4, y - 5, `p = ${p}`, { size: 13, fill: GOLD, anchor: "end", weight: 700 }); }).join(""),
});
const tr = F.ep06.truncation;
C.s06 = vbars("Top token as words drop off the front", tr.map((r) => ({ l: `${r.dropped} dropped`, s: r.top[0].token, v: [r.top[0].prob], c: [r.top[0].token === "mat" ? BLUE : ORANGE] })), [["top", BLUE]], 1, pct, { sub: true });
const h0 = F.ep07.lora.history[0].probes, h1 = F.ep07.lora.history[F.ep07.lora.history.length - 1].probes;
C.s07 = vbars("LoRA: target learned, others forgotten", [
  { l: "target: rug", s: "the cat sat on the", v: [h0["the cat sat on the"].rug, h1["the cat sat on the"].rug] },
  { l: "rug", s: "the dog ran to the", v: [h0["the dog ran to the"].rug, h1["the dog ran to the"].rug] },
  { l: "sat", s: "the cat", v: [h0["the cat"].sat, h1["the cat"].sat] },
], [["before", "#9CA3AF"], ["after 100 steps", GREEN]], 1, pct, { sub: true });
const q = F.ep08.qat;
C.s08 = vbars(`Tiny at ${q.bits} bits: loss by method`, [{ l: "PTQ", v: [q.ptq.loss] }, { l: "QAT", v: [q.qat.loss] }, { l: "QAD", v: [q.qad.loss] }], [["loss", BLUE]], 3.2, (v, a) => (a ? v.toFixed(1) : v.toFixed(3)), {
  extra: ({ x0, x1, y0, y1, max }) => { const y = y1 - ((y1 - y0) * q.loss_full) / max; return `<line x1="${x0}" x2="${x1}" y1="${y}" y2="${y}" stroke="${GREEN}" stroke-dasharray="6 5" stroke-width="2"/>` + `<line x1="${x1 - 190}" x2="${x1 - 160}" y1="50" y2="50" stroke="${GREEN}" stroke-dasharray="6 5" stroke-width="2"/>` + t(x1 - 152, 55, `original ${q.loss_full}`, { size: 14, fill: GREEN, weight: 700 }); },
});
const off = F.ep09.offload.rows;
C.s09 = line(`Offloading an ${F.ep09.offload.model_gb} GB model`, off.map((r) => [r.layers_on_gpu, r.tokens_per_s]), 0, 32, 0, 125, [0, 8, 16, 24, 32], [0, 25, 50, 75, 100, 125], (v) => String(v), (v) => String(v), BLUE,
  off.map((r, i) => ({ x: r.layers_on_gpu, y: r.tokens_per_s, s: String(r.tokens_per_s), a: i >= off.length - 2 ? "end" : "start", dx: i >= off.length - 2 ? -10 : 8 })), "layers on the GPU (tokens/s)");
const th = F.ep10.thinking;
C.s10 = vbars(`Reasoning: time to finish at ${th.tokens_per_s} tokens/s`, [{ l: "answer only", s: `${th.answer} tokens`, v: [th.seconds_answer_only] }, { l: "with thinking", s: `${th.thinking + th.answer} tokens`, v: [th.seconds_with_thinking], c: [GOLD] }], [["seconds", BLUE]], 80, (v, a) => (a ? v.toFixed(0) : `${v.toFixed(1)} s`), { sub: true });
const sp = F.ep11.speculative;
C.s11 = vbars(`Speculative decoding after "${sp.prompt}"`, [...sp.draft.map((d) => ({ l: `"${d.token}"`, v: [d.accept] })), { l: "all three", v: [F.ep11.expected ? F.ep11.expected.all_three || 0.687 : 0.687], c: [GOLD] }], [["accept", BLUE]], 1, pct);
const g = F.ep12.gaming;
{
  const x0 = 60, x1 = W - 16, y0 = 60, y1 = H - 44, Y = (v) => y1 - ((y1 - y0) * (v - 0.6)) / 0.2;
  let b = "";
  for (const v of [0.6, 0.65, 0.7, 0.75, 0.8]) b += `<line x1="${x0}" x2="${x1}" y1="${Y(v)}" y2="${Y(v)}" stroke="${GRID}"/>` + t(x0 - 8, Y(v) + 5, pct(v, true), { size: 14, fill: INK2, anchor: "end" });
  b += `<line x1="${x0}" x2="${x1}" y1="${Y(g.true)}" y2="${Y(g.true)}" stroke="${GREEN}" stroke-dasharray="6 5" stroke-width="2"/>` + t(x1 - 4, Y(g.true) + 18, `true score ${pct(g.true, true)}`, { size: 13, fill: GREEN, anchor: "end", weight: 700 });
  g.scores.forEach((s, i) => { const x = x0 + 26 + i * ((x1 - x0 - 52) / 9); b += `<circle cx="${x}" cy="${Y(s)}" r="7" fill="${s === g.best ? RED : BLUE}" stroke="#fff" stroke-width="2"/>`; b += t(x, y1 + 20, String(i + 1), { size: 13, fill: INK2, anchor: "middle" }); });
  b += t(x0 + 40, Y(g.best) + 5, `best ${pct(g.best, true)}`, { size: 14, weight: 700, fill: RED });
  C.s12 = svg(`Gaming: ${g.tries} prompt formats, ${g.questions} questions`, b);
}
const sr = F.ep13.single_runs.counts;
C.s13 = vbars("Same prompt, 20 seeds", [{ l: "mat", v: [sr.mat] }, { l: "rug", v: [sr.rug], c: [ORANGE] }], [["count", BLUE]], 20, (v, a) => String(Math.round(v)));
const o = F.ep14.order;
const pick = (side, tok) => (o[side].top.find((x) => x.token === tok) || { prob: o[side][tok] || 0 }).prob;
C.s14 = vbars(`T = ${o.temperature}, min-p ${o.min_p}: the order matters`, ["mat", "rug", "sat"].map((tok) => ({ l: tok, v: [pick("temperature_first", tok), tok === "sat" ? o.min_p_first.sat : pick("min_p_first", tok)] })), [["temperature first", ORANGE], ["min-p first", BLUE]], 0.6, pct);

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  for (const [name, s] of Object.entries(C)) { await page.setContent(`<html><body style="margin:0">${s}</body></html>`); await page.locator("svg").screenshot({ path: path.join(__dirname, "charts", `${name}.png`) }); }
  await browser.close();
  console.log("small charts:", Object.keys(C).length);
})();
