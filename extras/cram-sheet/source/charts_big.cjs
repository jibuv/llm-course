// charts.cjs — draws the study guide's charts as SVG from the course's real figures, renders PNG at 2x.
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");
const F = JSON.parse(fs.readFileSync(path.join(path.join(__dirname, "..", "..", ".."), "design", "bible-figures.json"), "utf8"));
const OUT = path.join(__dirname, "charts");
const C = { blue: "#2563A0", orange: "#E07A3F", aqua: "#2A9D8F", yellow: "#C49A42", magenta: "#ee7fac", green: "#1F7A4D", violet: "#7E5BB5", red: "#B42318" };
const INK = "#191919", INK2 = "#666666", GRID = "#e6e6e6";
const W = 960, H = 400;
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
const t = (x, y, s, o = {}) => `<text x="${x}" y="${y}" font-size="${o.size || 15}" fill="${o.fill || INK}" text-anchor="${o.anchor || "start"}" font-weight="${o.weight || 400}" font-family="Arial, Helvetica, sans-serif">${esc(s)}</text>`;
const roundTop = (x, y, w, h, fill) => { // bar with 4px rounded data end, square at the baseline
  if (h <= 0) return "";
  const r = Math.min(4, h, w / 2);
  return `<path d="M${x},${y + h} V${y + r} Q${x},${y} ${x + r},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h} Z" fill="${fill}"/>`;
};
const roundRight = (x, y, w, h, fill) => {
  if (w <= 0) return "";
  const r = Math.min(4, w, h / 2);
  return `<path d="M${x},${y} H${x + w - r} Q${x + w},${y} ${x + w},${y + r} V${y + h - r} Q${x + w},${y + h} ${x + w - r},${y + h} H${x} Z" fill="${fill}"/>`;
};
// Entries are spaced by their label length, so long labels never run into the next entry.
const legend = (items, x, y) => {
  let at = x;
  return items.map(([label, colour]) => {
    const piece = `<rect x="${at}" y="${y - 11}" width="14" height="14" rx="3" fill="${colour}"/>${t(at + 20, y + 1, label, { size: 14, fill: INK2 })}`;
    at += 20 + label.length * 8.2 + 36;
    return piece;
  }).join("");
};
const svg = (body, w = W, h = H) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" fill="#fff"/>${body}</svg>`;

/** Vertical grouped bars. groups: [{label, values:[...]}], series: [[name, colour]] */
function bars({ groups, series, max, fmt, yLabel, note, x0 = 80, x1 = W - 30, y0 = 92, y1 = H - 60, highlight }) {
  let b = "";
  const ticks = 4;
  for (let i = 0; i <= ticks; i++) {
    const v = (max * i) / ticks, y = y1 - ((y1 - y0) * i) / ticks;
    b += `<line x1="${x0}" x2="${x1}" y1="${y}" y2="${y}" stroke="${GRID}" stroke-width="1"/>` + t(x0 - 8, y + 5, fmt(v, true), { size: 13, fill: INK2, anchor: "end" });
  }
  const gw = (x1 - x0) / groups.length, n = series.length, bw = Math.min(56, (gw * 0.7) / n);
  groups.forEach((g, gi) => {
    const cx = x0 + gw * gi + gw / 2;
    g.values.forEach((v, si) => {
      const x = cx - (n * bw + (n - 1) * 2) / 2 + si * (bw + 2), h = ((y1 - y0) * Math.min(v, max)) / max;
      const fill = highlight && highlight(gi, si) ? C.orange : series[si][1];
      b += roundTop(x, y1 - h, bw, h, fill);
      if (n <= 3 || si === 0) b += t(x + bw / 2, y1 - h - 7, fmt(v), { size: 13, anchor: "middle", fill: INK });
    });
    b += t(cx, y1 + 22, g.label, { size: 14, anchor: "middle", fill: INK });
    if (g.sub) b += t(cx, y1 + 40, g.sub, { size: 12, anchor: "middle", fill: INK2 });
  });
  b += `<line x1="${x0}" x2="${x1}" y1="${y1}" y2="${y1}" stroke="#999" stroke-width="1"/>`;
  // Title on its own row, legend on the row below it, plot below both: nothing collides.
  if (yLabel) b += t(x0 - 60 < 10 ? 10 : x0 - 60, 24, yLabel, { size: 14, fill: INK2 });
  if (series.length > 1) b += legend(series, x0 - 60 < 10 ? 10 : x0 - 60, 56);
  if (note) b += t(x1, H - 8, note, { size: 12, fill: INK2, anchor: "end" });
  return b;
}

/** Horizontal bars: rows [{label, value}] */
function hbars({ rows, max, fmt, colour = C.blue, highlight, x0 = 330, x1 = W - 90, y0 = 40, note, title }) {
  let b = title ? t(20, 24, title, { size: 14, fill: INK2 }) : "";
  const rh = Math.min(46, (H - y0 - 30) / rows.length);
  rows.forEach((r, i) => {
    const y = y0 + i * rh, w = ((x1 - x0) * Math.min(r.value, max)) / max;
    b += t(x0 - 12, y + rh / 2 + 5, r.label, { size: 14, anchor: "end" });
    b += `<rect x="${x0}" y="${y + 6}" width="${x1 - x0}" height="${rh - 14}" rx="4" fill="#f2f2f2"/>`;
    b += roundRight(x0, y + 6, Math.max(w, 2), rh - 14, highlight && highlight(i) ? C.orange : colour);
    b += t(x0 + Math.max(w, 2) + 8, y + rh / 2 + 5, fmt(r.value), { size: 14, weight: 600 });
  });
  if (note) b += t(W - 20, H - 8, note, { size: 12, fill: INK2, anchor: "end" });
  return b;
}

/** Line chart: series [{name, colour, points:[[x,y]]}] with linear or given x positions */
function lines({ series, xmin, xmax, ymin, ymax, xfmt, yfmt, xticks, yticks, x0 = 80, x1 = W - 40, y0 = 50, y1 = H - 60, xLabel, yLabel, dots = true, labels }) {
  let b = "";
  const X = (v) => x0 + ((x1 - x0) * (v - xmin)) / (xmax - xmin), Y = (v) => y1 - ((y1 - y0) * (v - ymin)) / (ymax - ymin);
  for (const v of yticks) b += `<line x1="${x0}" x2="${x1}" y1="${Y(v)}" y2="${Y(v)}" stroke="${GRID}"/>` + t(x0 - 8, Y(v) + 5, yfmt(v), { size: 13, fill: INK2, anchor: "end" });
  for (const v of xticks) b += t(X(v), y1 + 22, xfmt(v), { size: 13, fill: INK2, anchor: "middle" });
  b += `<line x1="${x0}" x2="${x1}" y1="${y1}" y2="${y1}" stroke="#999"/>`;
  for (const s of series) {
    b += `<polyline fill="none" stroke="${s.colour}" stroke-width="2.5" stroke-linejoin="round" points="${s.points.map(([x, y]) => `${X(x)},${Y(y)}`).join(" ")}"/>`;
    if (dots) for (const [x, y] of s.points) b += `<circle cx="${X(x)}" cy="${Y(y)}" r="4.5" fill="${s.colour}" stroke="#fff" stroke-width="2"/>`;
  }
  if (labels) for (const l of labels) b += t(X(l.x) + (l.dx || 8), Y(l.y) + (l.dy || -8), l.text, { size: 13, fill: INK, weight: 600, anchor: l.anchor || "start" });
  if (xLabel) b += t((x0 + x1) / 2, H - 12, xLabel, { size: 13, fill: INK2, anchor: "middle" });
  if (yLabel) b += t(x0, y0 - 20, yLabel, { size: 13, fill: INK2 });
  if (series.length > 1) b += legend(series.map((s) => [s.name, s.colour]), x1 - series.length * 190 + 10, y0 - 20);
  return b;
}
const pct = (v, axis) => (axis ? `${Math.round(v * 100)}%` : `${(v * 100).toFixed(1)}%`);

const charts = {};
// 1 — Tiny vs counting
const ng = F.ep01.ngrams["3:on the"].probs;
charts.ep01 = svg(bars({
  groups: [{ label: "mat", values: [F.ep01.first[0].prob, ng.mat] }, { label: "rug", values: [F.ep01.first[1].prob, ng.rug] }, { label: "everything else", values: [1 - F.ep01.first[0].prob - F.ep01.first[1].prob, 0] }],
  series: [["Tiny (neural)", C.blue], ["Counting \"on the\"", C.orange]], max: 1, fmt: pct, yLabel: "P(next token | \"the cat sat on the\")",
}));
// 2 — cosine pairs
const sims = F.ep02.embeddings.similarities;
charts.ep02 = svg(hbars({ rows: sims.map((s) => ({ label: `${s.a} · ${s.b}`, value: s.cosine })), max: 1, fmt: (v) => v.toFixed(3), title: "Cosine similarity of Tiny's embeddings (1 = same direction)", highlight: (i) => sims[i].cosine < 0.5 }));
// 3 — two panels: -ln p and training curve
{
  const left = lines({ series: [{ name: "loss", colour: C.violet, points: Array.from({ length: 40 }, (_, i) => { const p = 0.02 + (i / 39) * 0.98; return [p, -Math.log(p)]; }) }], xmin: 0, xmax: 1, ymin: 0, ymax: 4, xticks: [0, 0.25, 0.5, 0.75, 1], yticks: [0, 1, 2, 3, 4], xfmt: (v) => v.toFixed(2), yfmt: (v) => v.toFixed(0), x0: 60, x1: 450, xLabel: "p(right token)", yLabel: "cross-entropy  L = −ln p", dots: false,
    labels: F.ep03.loss_examples.filter((e) => [0.651, 0.1].includes(e.prob)).map((e) => ({ x: e.prob, y: e.loss, text: `p ${e.prob} → ${e.loss}` })) });
  const curve = F.tiny.training_curve;
  const right = lines({ series: [{ name: "training loss", colour: C.blue, points: curve.map((r) => [r.step, r.loss]) }], xmin: 0, xmax: curve[curve.length - 1].step, ymin: 0, ymax: 3, xticks: [0, 100, 200, 300, 400], yticks: [0, 1, 2, 3], xfmt: (v) => v, yfmt: (v) => v.toFixed(0), x0: 560, x1: W - 30, xLabel: "", yLabel: "Tiny's training loss by step", dots: false,
    labels: [{ x: curve[0].step, y: curve[0].loss, text: curve[0].loss.toFixed(2), dx: 10, dy: 4 }, { x: curve[curve.length - 1].step, y: curve[curve.length - 1].loss, text: curve[curve.length - 1].loss.toFixed(2), anchor: "end", dx: -6, dy: -10 }] });
  charts.ep03 = svg(left + right + t(745, H - 12, "training step", { size: 13, fill: INK2, anchor: "middle" }));
}
// 4 — attention heatmap head 1 (causal)
{
  const wts = F.ep04.forward.heads[0].weights_all, tok = F.ep04.forward.tokens;
  const ramp = (v) => { const a = [0xeb, 0xf3, 0xfc], z = [0x0d, 0x3b, 0x84]; return `rgb(${a.map((c, i) => Math.round(c + (z[i] - c) * Math.sqrt(v))).join(",")})`; };
  let b = t(20, 26, "Head 1 attention weights: each row reads only itself and earlier tokens (causal mask); rows sum to 1", { size: 14, fill: INK2 });
  const cs = 62, gx = 300, gy = 50;
  tok.forEach((w, i) => {
    b += t(gx - 12, gy + i * cs + cs / 2 + 5, `${i + 1}. ${w}`, { size: 14, anchor: "end" });
    b += t(gx + i * cs + cs / 2, gy + tok.length * cs + 22, w, { size: 14, anchor: "middle", fill: INK2 });
    for (let j = 0; j < tok.length; j++) {
      const v = j <= i ? wts[i][j] : null;
      b += `<rect x="${gx + j * cs + 1}" y="${gy + i * cs + 1}" width="${cs - 2}" height="${cs - 2}" rx="4" fill="${v === null ? "#f4f4f4" : ramp(v)}"/>`;
      if (v !== null) b += t(gx + j * cs + cs / 2, gy + i * cs + cs / 2 + 5, v.toFixed(2), { size: 13, anchor: "middle", fill: v > 0.45 ? "#fff" : INK, weight: 600 });
      else b += t(gx + j * cs + cs / 2, gy + i * cs + cs / 2 + 5, "–", { size: 13, anchor: "middle", fill: "#bbb" });
    }
  });
  b += t(gx + 5 * cs + 40, gy + 40, "query (row) attends to", { size: 13, fill: INK2 }) + t(gx + 5 * cs + 40, gy + 60, "key (column)", { size: 13, fill: INK2 });
  b += t(gx + 5 * cs + 40, gy + 110, `Last "the" puts ${pct(wts[4][4])}`, { size: 14, weight: 600 }) + t(gx + 5 * cs + 40, gy + 130, "of its attention on itself", { size: 14 });
  charts.ep04 = svg(b);
}
// 5 — temperature
{
  const T = F.ep05.temperature, temps = Object.keys(T).sort((a, b) => a - b);
  const toks = ["mat", "rug", "sat"];
  const val = (k, tk) => (T[k].find((r) => r.token === tk) || { prob: 0 }).prob;
  charts.ep05 = svg(bars({ groups: temps.map((k) => ({ label: `T = ${Number(k)}`, values: toks.map((tk) => val(k, tk)) })), series: [["mat", C.blue], ["rug", C.orange], ["sat", C.aqua]], max: 1, fmt: pct, yLabel: "softmax(z ÷ T) for \"the cat sat on the …\"" }));
}
// 6 — KV cache
{
  const rows = F.ep06.kv.by_context;
  charts.ep06 = svg(bars({ groups: rows.map((r) => ({ label: `${r.tokens / 1024}k tokens`, values: [r.gib_without_gqa, r.gib] })), series: [["without GQA (32 KV heads)", C.orange], ["with GQA (8 KV heads)", C.blue]], max: 64, fmt: (v, axis) => (axis ? `${v}` : `${v} GiB`), yLabel: "KV cache, GiB (typical 8B model, illustration as of 2026-12)" }));
}
// 7 — LoRA share by rank
{
  const d = 4096, ranks = [4, 8, 16, 32, 64];
  charts.ep07 = svg(bars({ groups: ranks.map((r) => ({ label: `rank ${r}`, sub: `${(2 * d * r).toLocaleString("en-GB")} numbers`, values: [(2 * d * r) / (d * d)] })), series: [["LoRA", C.green]], max: 0.04, fmt: (v, axis) => (axis ? `${(v * 100).toFixed(0)}%` : `${(v * 100).toFixed(2)}%`), yLabel: "Trainable share of one 4096 × 4096 matrix: 2·d·r ÷ d²" }));
}
// 8 — quant: loss by bits + 8B size by format
{
  const bb = F.ep08.by_bits;
  const left = bars({ groups: bb.map((r) => ({ label: r.bits === "original" ? "original" : `${r.bits}-bit`, values: [r.loss] })), series: [["loss", C.blue]], max: 6, fmt: (v, axis) => (axis ? v.toFixed(0) : v.toFixed(3)), yLabel: "Tiny's loss after rounding every weight", x0: 60, x1: 450, highlight: (gi) => bb[gi].loss > 1 });
  const vr = F.ep09.vram.rows;
  const right = bars({ groups: vr.map((r) => ({ label: r.quant, values: [r.weights_gb] })), series: [["GB", C.violet]], max: 16, fmt: (v, axis) => (axis ? v.toFixed(0) : `${v} GB`), yLabel: "8B model weights (illustration, 2026-12)", x0: 540, x1: W - 20 });
  charts.ep08 = svg(left + right);
}
// 9 — speed by machine
{
  const rows = F.ep09.speed.rows;
  const short = { "desktop with dual-channel DDR5 memory": "Desktop DDR5", "laptop with unified memory": "Laptop, unified", "workstation with high-end unified memory": "Workstation, unified", "high-end gaming GPU": "Gaming GPU" };
  charts.ep09 = svg(bars({ groups: rows.map((r) => ({ label: short[r.machine] || r.machine, sub: `${r.gb_per_s} GB/s`, values: [r.max_tokens_per_s] })), series: [["tokens/s", C.blue]], max: 240, fmt: (v, axis) => (axis ? v.toFixed(0) : v.toFixed(1)), yLabel: `Max tokens/s = bandwidth ÷ ${F.ep09.speed.model_gb} GB (8B at Q4_K_M; illustration, 2026-12)` }));
}
// 10 — MoE vs dense
{
  const m = F.ep10.moe, short = ["Desktop DDR5", "Laptop, unified", "Workstation", "Gaming GPU"];
  charts.ep10 = svg(bars({ groups: m.rows.map((r, i) => ({ label: short[i] || r.machine, sub: `${r.gb_per_s} GB/s`, values: [r.moe_tokens_per_s, r.dense30_tokens_per_s, r.dense8_tokens_per_s] })), series: [[`MoE ${m.total_b}B-A${m.active_b}B`, C.blue], [`Dense ${m.total_b}B`, C.orange], [`Dense ${m.dense8_b}B`, C.aqua]], max: 600, fmt: (v, axis) => (axis ? v.toFixed(0) : v.toFixed(0)), yLabel: `Max tokens/s at Q4_K_M. Memory: MoE ${m.total_gb} GB, dense 30B ${m.total_gb} GB, dense 8B ${m.dense8_gb} GB` }));
}
// 11 — retrieval ranking
{
  const r = F.ep11.retrieval.ranked.slice(0, 6);
  charts.ep11 = svg(hbars({ rows: r.map((x) => ({ label: x.chunk, value: x.cosine })), max: 1, fmt: (v) => v.toFixed(3), title: `Query "${F.ep11.retrieval.query}": chunks ranked by cosine (orange: chunks about a dog on a rug)`, highlight: (i) => /dog/.test(r[i].chunk) && /rug/.test(r[i].chunk), x0: 300 }));
}
// 12 — error bars by n
{
  const rows = F.ep12.noise.rows;
  const X = (i) => 160 + i * 210, Y = (v) => 340 - (v - 0.5) * 700;
  let b = t(20, 26, "A 70% score with its ±2 standard-error range (about 95%), by number of questions", { size: 14, fill: INK2 });
  for (const v of [0.5, 0.6, 0.7, 0.8, 0.9]) b += `<line x1="100" x2="${W - 40}" y1="${Y(v)}" y2="${Y(v)}" stroke="${GRID}"/>` + t(92, Y(v) + 5, `${Math.round(v * 100)}%`, { size: 13, fill: INK2, anchor: "end" });
  rows.forEach((r, i) => {
    const lo = r.score - r.plus_minus_points / 100, hi = r.score + r.plus_minus_points / 100;
    b += `<line x1="${X(i)}" x2="${X(i)}" y1="${Y(hi)}" y2="${Y(lo)}" stroke="${C.blue}" stroke-width="3"/>`;
    b += `<line x1="${X(i) - 14}" x2="${X(i) + 14}" y1="${Y(hi)}" y2="${Y(hi)}" stroke="${C.blue}" stroke-width="3"/><line x1="${X(i) - 14}" x2="${X(i) + 14}" y1="${Y(lo)}" y2="${Y(lo)}" stroke="${C.blue}" stroke-width="3"/>`;
    b += `<circle cx="${X(i)}" cy="${Y(r.score)}" r="7" fill="${C.blue}" stroke="#fff" stroke-width="2"/>`;
    b += t(X(i) + 22, Y(r.score) + 5, `±${r.plus_minus_points} pts`, { size: 14, weight: 600 });
    b += t(X(i), 375, `n = ${r.questions}`, { size: 14, anchor: "middle" });
  });
  charts.ep12 = svg(b);
}
// 13 — ablation
{
  const a = F.ep13.ablation;
  charts.ep13 = svg(bars({ groups: a.map((r) => ({ label: r.name === "full" ? "full model" : r.name, sub: `${r.right} of ${r.n} right`, values: [r.loss] })), series: [["loss", C.blue]], max: 8, fmt: (v, axis) => (axis ? v.toFixed(0) : v.toFixed(3)), yLabel: "Ablation of Tiny: loss on all its sentences with one part switched off", highlight: (gi) => gi === 0 }));
}
// 14 — repetition penalty
{
  const rows = F.ep14.penalty.rows;
  charts.ep14 = svg(lines({ series: [{ name: "P(the)", colour: C.red, points: rows.map((r) => [r.penalty, r.prob_the]) }], xmin: 1, xmax: 3, ymin: 0, ymax: 1, xticks: rows.map((r) => r.penalty), yticks: [0, 0.25, 0.5, 0.75, 1], xfmt: (v) => `${v}`, yfmt: (v) => `${Math.round(v * 100)}%`, xLabel: "repetition penalty (logit ÷ penalty)", yLabel: `P("the") after "${F.ep14.penalty.prompt}": a needed word suppressed`,
    labels: rows.map((r) => ({ x: r.penalty, y: r.prob_the, text: pct(r.prob_the), dx: r.penalty === 3 ? -8 : 10, anchor: r.penalty === 3 ? "end" : "start", dy: -10 })) }));
}

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2 });
  for (const [name, s] of Object.entries(charts)) {
    await page.setContent(`<html><body style="margin:0">${s}</body></html>`);
    await page.locator("svg").screenshot({ path: path.join(OUT, `${name}.png`) });
  }
  await browser.close();
  console.log("charts:", Object.keys(charts).length);
})();
