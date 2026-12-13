// build.cjs — the cram guide as a Word document (A4), from content.cjs and the rendered charts.
const fs = require("fs");
const path = require("path");
const D = require("docx");
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, ImageRun, WidthType, ShadingType, AlignmentType,
  BorderStyle, LevelFormat, LineRuleType, PageBreak, Footer, Header, PageNumber, VerticalAlign, TableLayoutType } = D;
const EP = require("./content.cjs");
const CW = 9746; // A4 width 11906 − 2 × 1080 margins
const BODY = "Calibri", HEAD = "Arial", MATH = "Cambria Math";
const tint = (hex, k) => { const n = parseInt(hex, 16); const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (255 - v) * k)); return c.map((v) => v.toString(16).padStart(2, "0")).join("").toUpperCase(); };
const none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const noBorders = { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none };
const run = (text, o = {}) => new TextRun({ text, font: o.font || BODY, size: o.size || 20, bold: o.bold, italics: o.italics, color: o.color || "1F1F1F", shading: o.shade ? { type: ShadingType.CLEAR, fill: o.shade, color: "auto" } : undefined });
const para = (children, o = {}) => new Paragraph({ children: Array.isArray(children) ? children : [children], spacing: { before: o.before || 0, after: o.after ?? 80, line: o.line || 264, lineRule: LineRuleType.AUTO }, alignment: o.align, numbering: o.bullet ? { reference: "dots", level: 0 } : undefined, keepNext: o.keepNext, border: o.border, shading: o.shading, indent: o.indent });
const cell = (children, o = {}) => new TableCell({ children, width: { size: o.w, type: WidthType.DXA }, shading: o.fill ? { type: ShadingType.CLEAR, fill: o.fill, color: "auto" } : undefined, margins: { top: o.pad ?? 120, bottom: o.pad ?? 120, left: o.padX ?? 180, right: o.padX ?? 180 }, verticalAlign: o.vAlign || VerticalAlign.TOP, borders: o.borders || { top: none, bottom: none, left: none, right: none }, columnSpan: o.span });
const table = (widths, rows) => new Table({ width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths, rows, borders: noBorders, layout: TableLayoutType.FIXED });
const heading = (text, colour, size = 22) => para(run(text, { font: HEAD, size, bold: true, color: colour }), { after: 60, keepNext: true });
const spacer = (after = 120) => para(run(""), { after });

function episodeBlock(e, first) {
  const out = [];
  if (!first) out.push(new Paragraph({ children: [new PageBreak()] }));
  // Banner in the episode's colour world
  out.push(table([CW], [new TableRow({ children: [cell([
    para([run(`EPISODE ${e.n}`, { font: HEAD, size: 18, bold: true, color: e.accent }), run(`   ·   ${e.station.toUpperCase()}`, { font: HEAD, size: 18, bold: true, color: tint(e.colour, 0.6) })], { after: 40 }),
    para(run(e.title, { font: HEAD, size: 40, bold: true, color: "FFFFFF" }), { before: 60, after: 60, line: 320 }),
    para(run(e.idea, { size: 21, italics: true, color: "F2F2F2" }), { after: 0 }),
  ], { w: CW, fill: e.colour, pad: 200, padX: 260 })] })]));
  out.push(spacer(140));
  // Key points | Formula box
  const left = [heading("KEY POINTS", e.colour, 18), ...e.points.map((p) => para(run(p, { size: 19 }), { bullet: true, after: 50, line: 252 }))];
  const right = [heading("FORMULA BOX", e.colour, 18), ...e.formulas.map((f) => para(run(f, { font: MATH, size: 19, color: "111111" }), { after: 90, line: 252 }))];
  out.push(table([6100, 3646], [new TableRow({ children: [
    cell(left, { w: 6100, padX: 60, pad: 40 }),
    cell(right, { w: 3646, fill: tint(e.colour, 0.9), pad: 140, padX: 200, borders: { top: none, bottom: none, right: none, left: { style: BorderStyle.SINGLE, size: 24, color: e.accent } } }),
  ] })]));
  out.push(spacer(100));
  // Chart + takeaway
  const img = fs.readFileSync(path.join(__dirname, "charts", `${e.chart}.png`));
  out.push(new Paragraph({ children: [new ImageRun({ type: "png", data: img, transformation: { width: 630, height: 262 }, altText: { title: `Episode ${e.n} chart`, description: e.take, name: e.chart } })], alignment: AlignmentType.CENTER, spacing: { after: 60 }, keepNext: true }));
  out.push(para([run("Takeaway  ", { bold: true, size: 19, color: e.colour }), run(e.take, { size: 19 })], { after: 140, shading: { type: ShadingType.CLEAR, fill: tint(e.accent, 0.82), color: "auto" }, border: { left: { style: BorderStyle.SINGLE, size: 24, color: e.colour, space: 6 } }, indent: { left: 120 } }));
  // Watch out | Terms
  const traps = [heading("⚠  WATCH OUT", "B3261E", 18), ...e.traps.map((tx) => para(run(tx, { size: 19 }), { bullet: true, after: 40, line: 252 }))];
  const chips = [];
  e.terms.forEach((term, i) => { chips.push(run(` ${term.replace(/ /g, "\u00a0").replace(/-/g, "\u2011")} `, { size: 18, bold: true, color: "FFFFFF", shade: e.colour })); if (i < e.terms.length - 1) chips.push(run("  ", { size: 18 })); });
  const terms = [heading("KEY TERMS", e.colour, 18), para(chips, { line: 340, after: 0 })];
  out.push(table([4873, 4873], [new TableRow({ children: [
    cell(traps, { w: 4873, fill: "FDECEA", pad: 120, padX: 180 }),
    cell(terms, { w: 4873, fill: tint(e.colour, 0.92), pad: 120, padX: 180 }),
  ] })]));
  return out;
}

function cover() {
  const out = [];
  out.push(table([CW], [new TableRow({ children: [cell([
    para(run("HOW LLMs WORK", { font: HEAD, size: 22, bold: true, color: "7FE7FF" }), { after: 60 }),
    para(run("The Cram Guide", { font: HEAD, size: 64, bold: true, color: "FFFFFF" }), { before: 120, after: 100, line: 360 }),
    para(run("Fourteen episodes on one page each: the ideas, the maths, the numbers, the traps.", { size: 24, color: "E8EEFF" }), { after: 40 }),
    para(run("Every figure comes from the course's toy model, Tiny (10 words, 10 sentences, 184 numbers); real-world figures are illustrations as of 2026-12.", { size: 19, italics: true, color: "C9D3F0" }), { after: 0 }),
  ], { w: CW, fill: "101A3A", pad: 420, padX: 400 })] })]));
  out.push(spacer(220));
  out.push(heading("THE JOURNEY", "101A3A", 20));
  const rows = [EP.slice(0, 7), EP.slice(7)].map((group) => new TableRow({ children: group.map((e) => cell([
    para(run(String(e.n), { font: HEAD, size: 36, bold: true, color: e.accent }), { after: 20, align: AlignmentType.CENTER }),
    para(run(e.title, { font: HEAD, size: 15, bold: true, color: "FFFFFF" }), { after: 0, align: AlignmentType.CENTER, line: 228 }),
  ], { w: Math.floor(CW / 7), fill: e.colour, pad: 120, padX: 70, borders: { top: { style: BorderStyle.SINGLE, size: 12, color: "FFFFFF" }, bottom: { style: BorderStyle.SINGLE, size: 12, color: "FFFFFF" }, left: { style: BorderStyle.SINGLE, size: 12, color: "FFFFFF" }, right: { style: BorderStyle.SINGLE, size: 12, color: "FFFFFF" } } })) }));
  out.push(table(Array(7).fill(Math.floor(CW / 7)), rows));
  out.push(spacer(220));
  out.push(heading("HOW TO USE THIS GUIDE", "101A3A", 20));
  for (const tx of [
    "Read the coloured banner first: the episode's one big idea.",
    "Key points are the facts to know cold; the formula box holds the maths to be able to reproduce.",
    "The chart is drawn from the course's real numbers; its takeaway is the line to remember.",
    "Watch out lists the classic mistakes. The master formula sheet at the end collects every formula.",
  ]) out.push(para(run(tx, { size: 21 }), { bullet: true, after: 70 }));
  out.push(spacer(160));
  out.push(heading("THE PIPELINE IN ONE LINE", "101A3A", 20));
  const steps = [["Text", "1B2F6B"], ["Tokens", "26206A"], ["Embeddings", "26206A"], ["Attention + MLP ×N", "0B4656"], ["Logits", "0F4A3C"], ["Sampler", "5A1748"], ["Next token", "4C1D2E"]];
  const w = Math.floor(CW / steps.length);
  out.push(table(Array(steps.length).fill(w), [new TableRow({ children: steps.map(([s, c], i) => cell([para(run(s + (i < steps.length - 1 ? "  ›" : "  ↺"), { font: HEAD, size: 17, bold: true, color: "FFFFFF" }), { align: AlignmentType.CENTER, after: 0 })], { w, fill: c, pad: 140, padX: 60, vAlign: VerticalAlign.CENTER, borders: { left: { style: BorderStyle.SINGLE, size: 12, color: "FFFFFF" }, right: { style: BorderStyle.SINGLE, size: 12, color: "FFFFFF" }, top: none, bottom: none } })) })]));
  out.push(para(run("…then append the token and run again: one pass per generated token (Episode 1).", { size: 18, italics: true, color: "555555" }), { before: 80 }));
  return out;
}

function beyond() {
  const out = [new Paragraph({ children: [new PageBreak()] })];
  out.push(table([CW], [new TableRow({ children: [cell([
    para(run("BEYOND THE EPISODES", { font: HEAD, size: 18, bold: true, color: "FFC23D" }), { after: 40 }),
    para(run("Practice, real cases and the capstone", { font: HEAD, size: 36, bold: true, color: "FFFFFF" }), { before: 60, after: 0, line: 320 }),
  ], { w: CW, fill: "2B2B2B", pad: 200, padX: 260 })] })]));
  out.push(spacer(160));
  const card = (title, colour, lines) => cell([heading(title, colour, 20), ...lines.map((l) => para(run(l, { size: 19 }), { bullet: true, after: 50 }))], { w: 4873, fill: tint(colour, 0.9), pad: 100, padX: 180, borders: { top: { style: BorderStyle.SINGLE, size: 24, color: colour }, bottom: none, left: none, right: none } });
  out.push(table([4873, 4873], [
    new TableRow({ children: [
      card("THE LAB: BUILD IT", "00875A", ["Attention by hand on Tiny: q·k ÷ √d, softmax, mix the values.", "Train a tiny model: forward, loss, gradient, update w − η·g.", "Fine-tune a LoRA: shapes, 2dr parameters, B·A added to W.", "A small RAG: chunk, embed, rank by cosine, build the prompt."]),
      card("THE LAB: RUN IT", "257DE0", ["Run a small GGUF model with llama.cpp or LM Studio; measure tokens/s.", "Same prompt at temperature 0, 0.7 and 1.5.", "Q4 against Q8: size, memory, speed, answers.", "Watch the context fill and the KV cache grow."]),
    ] }),
    new TableRow({ children: [
      card("THE FORUM: REAL CASES", "6A4CE2", ["19 real cases in four files: model cards, READMEs, papers.", "Each quotes the real page with its link and gives a model answer.", "Skills: decode names, size files, judge claims, spot weak evidence."]),
      card("THE CAPSTONE", "C2410C", ["Decode a real llama.cpp command line from an official model card.", "Choose model, quant, context and samplers for a 24 GB, 1000 GB/s card.", "Show the arithmetic: weights + KV cache must fit; speed ≤ bandwidth ÷ size."]),
    ] }),
  ]));
  out.push(spacer(120));
  out.push(heading("MASTER FORMULA SHEET", "101A3A", 24));
  const F = [
    ["Probability", "P(w | c) = count(c, w) ÷ count(c)", "n-gram estimate (1)"],
    ["Vectors", "cos θ = a · b ÷ (|a| |b|)", "similarity of meaning (2, 11)"],
    ["Softmax", "pᵢ = e^(zᵢ ÷ T) ÷ Σⱼ e^(zⱼ ÷ T)", "logits → probabilities; T = temperature (3, 5)"],
    ["Loss", "L = −ln p(correct);  ∂L/∂zᵢ = pᵢ − yᵢ", "cross-entropy and its gradient (3)"],
    ["Update", "w ← w − η · ∂L/∂w", "gradient descent (3)"],
    ["Attention", "softmax(QKᵀ ÷ √d + mask) V", "the transformer's core (4)"],
    ["Residual", "x ← x + f(Norm(x))", "add, don't replace (4)"],
    ["Perplexity", "exp(mean(−ln p))", "effective number of choices (5)"],
    ["Attention cost", "n(n + 1) ÷ 2 scores", "quadratic in context (6)"],
    ["KV cache", "2 · layers · KV heads · head dim · bytes per token", "memory per token (6)"],
    ["LoRA", "W′ = W + BA;  2dr vs d² trainable", "cheap fine-tuning (7)"],
    ["KL", "Σ pᵢ ln(pᵢ ÷ qᵢ)", "drift between distributions (7)"],
    ["Quantisation", "scale = max|w| ÷ qmax;  error ≤ scale ÷ 2", "rounding to a grid (8)"],
    ["File size", "GB ≈ B params × bits per weight ÷ 8", "fit check (8, 9, 10)"],
    ["Speed", "tokens/s ≤ bandwidth ÷ bytes read per token", "dense: whole file; MoE: active part (9, 10)"],
    ["Speculative", "accept = min(1, p ÷ q)", "draft-and-verify (11)"],
    ["Noise", "SE = √(p(1 − p) ÷ n);  trust gaps > 2·SE", "benchmarks and claims (12, 13, 14)"],
    ["Truncation", "dropped = chat + reply − window", "silent context loss (6, 14)"],
  ];
  const widths = [1900, 4646, 3200];
  const hdr = new TableRow({ tableHeader: true, children: ["Area", "Formula", "Use (episode)"].map((h, i) => cell([para(run(h, { font: HEAD, size: 18, bold: true, color: "FFFFFF" }), { after: 0 })], { w: widths[i], fill: "101A3A", pad: 80, padX: 140 })) });
  const rows = F.map((r, ri) => new TableRow({ children: r.map((v, i) => cell([para(run(v, { size: 19, font: i === 1 ? MATH : BODY, bold: i === 0, color: i === 0 ? "101A3A" : "1F1F1F" }), { after: 0 })], { w: widths[i], fill: ri % 2 ? "FFFFFF" : "EEF2FB", pad: 36, padX: 140 })) }));
  out.push(table(widths, [hdr, ...rows]));
  return out;
}

const doc = new Document({
  creator: "LLM course",
  title: "How LLMs work: the cram guide",
  styles: { default: { document: { run: { font: BODY, size: 20 } } } },
  numbering: { config: [{ reference: "dots", levels: [{ level: 0, format: LevelFormat.BULLET, text: "▪", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 300, hanging: 220 } }, run: { color: "666666" } } }] }] },
  sections: [{
    properties: { page: { size: { width: 11906, height: 16838 }, margin: { top: 1000, bottom: 900, left: 1080, right: 1080 } } },
    footers: { default: new Footer({ children: [new Paragraph({ alignment: AlignmentType.RIGHT, children: [run("How LLMs work · cram guide   ", { size: 16, color: "888888" }), new TextRun({ children: [PageNumber.CURRENT], size: 16, color: "888888", font: BODY })] })] }) },
    children: [...cover(), ...EP.flatMap((e, i) => episodeBlock(e, false)), ...beyond()],
  }],
});
Packer.toBuffer(doc).then((buf) => { fs.writeFileSync(path.join(__dirname, "LLM-cram-guide.docx"), buf); console.log("written", buf.length); });
