// build2.cjs — the enriched LLM cram sheet in the style of the Motor Pricing Cram Sheet template.
// Two passes: build, find each part's page in the PDF, rebuild with the contents page numbers.
const fs = require("fs");
const path = require("path");
const { execFileSync } = require("child_process");
const D = require("docx");
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, ImageRun, WidthType, ShadingType, AlignmentType,
  BorderStyle, LevelFormat, LineRuleType, PageBreak, Header, Footer, PageNumber, VerticalAlign, TableLayoutType } = D;
const PARTS = [...require("./content_a.cjs"), ...require("./content_b.cjs")];
const DEEPER = require("./deeper.cjs");
const F = JSON.parse(fs.readFileSync(path.join(path.join(__dirname, "..", "..", ".."), "design", "bible-figures.json"), "utf8"));
const OUT = path.join(__dirname, "LLM_Cram_Sheet.docx");
// LibreOffice renders the PDF used to find each part's page for the contents.
const SOFFICE = process.env.SOFFICE || "soffice";

const NAVY = "112D4E", BLUE = "2563A0", GOLD = "C49A42", INK = "1E2128", GREY = "6B7280", LIGHT = "EAF0F8", RULE = "C9D6E8", MATHBG = "F3F6FB";
const BOX = {
  key: { fill: "E8F1FB", ink: BLUE, label: "KEY IDEA" }, remember: { fill: "FFF4DE", ink: "C77D10", label: "REMEMBER" },
  worked: { fill: "E7F4EC", ink: "1F7A4D", label: "WORKED EXAMPLE" }, watch: { fill: "FDECEA", ink: "B42318", label: "WATCH OUT" },
  try: { fill: LIGHT, ink: BLUE, label: "TRY IT" },
};
const CW = 11906 - 2 * 864; // 10178
const COL = Math.floor(CW / 2); // 5089
const FONT = "Arial", MATH = "Cambria Math";
const none = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const NB = { top: none, bottom: none, left: none, right: none, insideHorizontal: none, insideVertical: none };
const line = (color, size = 6) => ({ style: BorderStyle.SINGLE, size, color });

// ---------- primitives
function rich(text, o = {}) {
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g).filter(Boolean);
  return parts.map((p) => {
    const bold = p.startsWith("**") && p.endsWith("**");
    return new TextRun({ text: bold ? p.slice(2, -2) : p, bold: bold || o.bold, italics: o.italics, color: o.color || INK, size: o.size || 19, font: o.font || FONT, characterSpacing: o.spacing });
  });
}
const P = (children, o = {}) => new Paragraph({
  children: Array.isArray(children) ? children : [children], alignment: o.align, keepNext: o.keepNext, keepLines: o.keepLines,
  spacing: { before: o.before || 0, after: o.after ?? 80, line: o.line || 252, lineRule: LineRuleType.AUTO },
  numbering: o.bullet ? { reference: "dots", level: 0 } : undefined, border: o.border, shading: o.shade ? { type: ShadingType.CLEAR, fill: o.shade, color: "auto" } : undefined,
  indent: o.indent,
});
const run = (text, o = {}) => new TextRun({ text, bold: o.bold, italics: o.italics, color: o.color || INK, size: o.size || 19, font: o.font || FONT, characterSpacing: o.spacing });
const cell = (children, o = {}) => new TableCell({
  children, width: { size: o.w, type: WidthType.DXA }, columnSpan: o.span, verticalAlign: o.v || VerticalAlign.TOP,
  shading: o.fill ? { type: ShadingType.CLEAR, fill: o.fill, color: "auto" } : undefined,
  margins: { top: o.pt ?? 100, bottom: o.pb ?? 100, left: o.pl ?? 140, right: o.pr ?? 140 },
  borders: o.borders || { top: none, bottom: none, left: none, right: none },
});
const table = (widths, rows, o = {}) => new Table({ width: { size: widths.reduce((a, b) => a + b, 0), type: WidthType.DXA }, columnWidths: widths, rows, borders: o.borders || NB, layout: TableLayoutType.FIXED });
const pageBreak = () => new Paragraph({ children: [new PageBreak()] });
const img = (file, w, h, o = {}) => new Paragraph({ children: [new ImageRun({ type: "png", data: fs.readFileSync(path.join(__dirname, "charts", `${file}.png`)), transformation: { width: w, height: h }, altText: { title: file, description: file, name: file } })], alignment: o.align || AlignmentType.CENTER, spacing: { before: o.before || 40, after: o.after ?? 100 }, keepNext: o.keepNext });
const heading = (text, o = {}) => P(run(text, { bold: true, color: NAVY, size: o.size || 22 }), { before: o.before ?? 140, after: 70, keepNext: o.keepNext ?? true, border: { bottom: line(GOLD, 6) } });

// ---------- blocks
function box(b, width) {
  const s = BOX[b.type];
  let title = b.title || "";
  if (title.toLowerCase() === s.label.toLowerCase() || title.toLowerCase().replace("try it", "") === "") title = "";
  const label = title === "Exam-style question" ? "EXAM-STYLE QUESTION" : s.label;
  if (title === "Exam-style question") title = "";
  if (title.includes(":")) title = title.split(":").slice(1).join(":").trim();
  if (title) title = title[0].toUpperCase() + title.slice(1);
  const kids = [P(run(label, { bold: true, color: s.ink, size: 15, spacing: 30 }), { after: 30 })];
  if (title) kids.push(P(run(title, { bold: true, color: INK, size: 18 }), { after: 30 }));
  for (const l of b.lines || []) kids.push(P(rich(l, { size: 18 }), { after: 40, line: 240 }));
  for (const f of b.f || []) kids.push(P(run(f, { font: MATH, size: 18 }), { after: 30 }));
  return [table([width], [new TableRow({ cantSplit: true, children: [cell(kids, { w: width, fill: s.fill, pl: 160, pt: 90, pb: 70, borders: { top: none, bottom: none, right: none, left: line(s.ink, 24) } })] })]), P(run(""), { after: 60, line: 120 })];
}
function blocks(list, width) {
  const out = [];
  for (const b of list) {
    if (b.h) out.push(heading(b.h, { before: out.length ? 140 : 0, keepNext: false }));
    else if (b.p) out.push(P(rich(b.p), { after: 80 }));
    else if (b.ul) b.ul.forEach((x) => out.push(P(rich(x), { bullet: true, after: 40 })));
    else if (b.f) b.f.forEach((x, i) => out.push(P(run(x, { font: MATH, size: 19 }), { shade: MATHBG, after: i === b.f.length - 1 ? 100 : 0, indent: { left: 60 }, border: { left: line(BLUE, 12) } })));
    else if (b.box) out.push(...box(b.box, width));
    else if (b.chart) out.push(img(b.chart.file, 318, 208, { after: 80 }));
  }
  return out;
}

// ---------- sections
function partOpener(p) {
  const out = [table([1300, CW - 1300], [new TableRow({ children: [
    cell([P(run("PART", { bold: true, color: "FFFFFF", size: 16, spacing: 30 }), { after: 0, align: AlignmentType.CENTER }), P(run(String(p.part), { bold: true, color: "FFFFFF", size: 56 }), { after: 0, align: AlignmentType.CENTER, line: 280 })], { w: 1300, fill: BLUE, v: VerticalAlign.CENTER, pt: 140, pb: 140 }),
    cell([P(run(p.title, { bold: true, color: "FFFFFF", size: 36 }), { after: 40, line: 280 }), P(run(p.sub, { italics: true, color: RULE, size: 19 }), { after: 0 })], { w: CW - 1300, fill: NAVY, v: VerticalAlign.CENTER, pl: 240, pt: 160, pb: 160 }),
  ] })])];
  const w = Math.floor((CW - 1300) / 3);
  out.push(table([1300, w, w, CW - 1300 - 2 * w], [new TableRow({ children: [
    cell([P(run("IN THIS CHAPTER", { bold: true, color: "FFFFFF", size: 15, spacing: 20 }), { after: 0 })], { w: 1300, fill: NAVY, v: VerticalAlign.CENTER }),
    ...p.chapter.map((c, i) => cell([P([run("✓ ", { color: BLUE, bold: true, size: 17 }), run(c, { size: 17, color: NAVY })], { after: 0 })], { w: i < 2 ? w : CW - 1300 - 2 * w, fill: LIGHT, v: VerticalAlign.CENTER })),
  ] })]));
  out.push(P(run(""), { after: 100 }));
  return out;
}
function episodeHeader(e) {
  return [table([CW], [new TableRow({ cantSplit: true, children: [cell([
    P([run(`EPISODE ${e.n}`, { bold: true, color: GOLD, size: 16, spacing: 30 }), run(`   ·   ${e.station.toUpperCase()}`, { bold: true, color: BLUE, size: 16, spacing: 30 })], { after: 30 }),
    P(run(e.title, { bold: true, color: NAVY, size: 30 }), { after: 40, line: 260 }),
    P(rich(e.idea, { italics: true, size: 19 }), { after: 0 }),
  ], { w: CW, fill: LIGHT, pl: 220, pt: 130, pb: 130, borders: { top: none, bottom: none, right: none, left: line(GOLD, 36) } })] })]), P(run(""), { after: 80 })];
}
function keyTerms(terms) {
  const rows = [new TableRow({ children: [cell([P([run("KEY TERMS", { bold: true, color: "FFFFFF", size: 16, spacing: 20 }), run("   word-for-word from the course", { color: RULE, size: 15 })], { after: 0 })], { w: CW, span: 2, fill: NAVY, pt: 70, pb: 70 })] })];
  for (let i = 0; i < terms.length; i += 2) {
    rows.push(new TableRow({ cantSplit: true, children: [0, 1].map((k) => { const t = terms[i + k]; return cell(t ? [P([run(t[0], { bold: true, size: 17 }), run(`  ${t[1]}`, { size: 17 })], { after: 0 })] : [P(run(""))], { w: COL, fill: (i / 2) % 2 ? "FFFFFF" : "F7F9FC", pt: 60, pb: 60, borders: { top: none, left: none, right: none, bottom: line(RULE, 4) } }); }) }));
  }
  return [table([COL, CW - COL], rows), P(run(""), { after: 80 })];
}
function checkYourself(qs) {
  const w = Math.floor(CW / 3);
  const widths = [w, w, CW - 2 * w];
  const rows = [new TableRow({ children: [cell([P(run("CHECK YOURSELF", { bold: true, color: "FFFFFF", size: 16, spacing: 20 }), { after: 0 })], { w: CW, span: 3, fill: BLUE, pt: 70, pb: 70 })] })];
  rows.push(new TableRow({ cantSplit: true, children: qs.map((q, i) => cell([
    P(run(`${i + 1}. ${q.q}`, { bold: true, size: 17 }), { after: 50 }),
    P(run(q.a.map((a, k) => `${"abc"[k]}) ${a}`).join("   "), { size: 16, color: GREY }), { after: 0 }),
  ], { w: widths[i], fill: LIGHT, pt: 90, pb: 90 })) }));
  rows.push(new TableRow({ children: [cell([P(run(`Answers: ${qs.map((q, i) => `${i + 1} ${q.ans} (${q.why})`).join(",  ")}.`, { size: 15, color: GREY }), { after: 0 })], { w: CW, span: 3, pt: 60, pb: 60 })] }));
  return [table(widths, rows), P(run(""), { after: 60 })];
}
function deeperBlock(n) {
  const d = DEEPER[n];
  if (!d) return [];
  const half = Math.ceil(d.deeper.length / 2);
  const col = (items) => items.map((x) => P(rich(x, { size: 18 }), { bullet: true, after: 50 }));
  const panel = table([CW], [new TableRow({ cantSplit: true, children: [cell([
    P(run("GOING DEEPER", { bold: true, color: GOLD, size: 16, spacing: 30 }), { after: 60 }),
    table([COL - 200, CW - COL - 160], [new TableRow({ children: [cell(col(d.deeper.slice(0, half)), { w: COL - 200, pl: 0, pr: 160, pt: 0, pb: 0 }), cell(col(d.deeper.slice(half)), { w: CW - COL - 160, pl: 160, pr: 0, pt: 0, pb: 0 })] })]),
  ], { w: CW, fill: "FFFBF2", pl: 200, pr: 160, pt: 110, pb: 80, borders: { top: none, bottom: none, right: none, left: line(GOLD, 24) } })] })]);
  return [P(run(""), { after: 40 }), panel, P(run(""), { after: 80 }),
    ...box({ type: "try", title: "Exam-style question", lines: [`**Question.** ${d.exam.q}`, ...d.exam.a.map((x, i) => (i === 0 ? `**Worked answer.** ${x}` : x))] }, CW)];
}
function episode(e, firstInPart) {
  const out = [];
  if (!firstInPart) out.push(pageBreak());
  out.push(...episodeHeader(e));
  out.push(table([COL, CW - COL], [new TableRow({ children: [
    cell(blocks(e.left, COL - 260), { w: COL, pl: 0, pr: 260, pt: 0 }),
    cell(blocks(e.right, CW - COL - 260), { w: CW - COL, pl: 260, pr: 0, pt: 0 }),
  ] })]));
  out.push(img(e.chart, 676, 282, { before: 80, after: 120, keepNext: true }));
  out.push(...keyTerms(e.terms));
  out.push(...checkYourself(e.check));
  out.push(...deeperBlock(e.n));
  return out;
}
function titleBar(title, sub) {
  return [table([CW], [new TableRow({ children: [cell([P(run(title, { bold: true, color: "FFFFFF", size: 32 }), { after: 30, line: 280 }), P(run(sub, { italics: true, color: RULE, size: 19 }), { after: 0 })], { w: CW, fill: NAVY, pl: 240, pt: 160, pb: 160 })] })]), P(run(""), { after: 120 })];
}

// ---------- cover and welcome
function cover() {
  const out = [table([CW], [new TableRow({ children: [cell([
    P(run("HOW LLMs WORK  |  SELF-STUDY", { bold: true, color: GOLD, size: 16, spacing: 20 }), { after: 300 }),
    P(run("How LLMs Work", { bold: true, color: "FFFFFF", size: 76 }), { after: 0, line: 276 }),
    P(run("Cram Sheet", { bold: true, color: "FFFFFF", size: 76 }), { after: 200, line: 276 }),
    P(run(""), { after: 160, border: { bottom: line(GOLD, 8) } }),
    P(run("Five words through a model", { bold: true, color: GOLD, size: 30 }), { after: 60 }),
    P(run("Companion to the 14-episode film-style course", { color: "FFFFFF", size: 19 }), { after: 120 }),
    P(run("Every formula, worked number and trap from the course, with Tiny's own figures, for revision before an exam, an interview or a model choice.", { italics: true, color: RULE, size: 19 }), { after: 0 }),
  ], { w: CW, fill: NAVY, pl: 520, pr: 520, pt: 600, pb: 600 })] })])];
  out.push(P(run(""), { after: 160 }));
  out.push(P(run("NINE PARTS AND THE EXTRAS", { bold: true, color: NAVY, size: 16, spacing: 20 }), { after: 80 }));
  const cards = PARTS.map((p) => [`PART ${p.part}`, p.title, `Episode${p.episodes.length > 1 ? "s" : ""} ${p.episodes.map((e) => e.n).join("–")}`]);
  cards.push(["EXTRAS", "Reference", "Tiny, formulas, glossary"]);
  const w = Math.floor(CW / 5), ws = [w, w, w, w, CW - 4 * w];
  const white = line("FFFFFF", 16);
  out.push(table(ws, [0, 1].map((r) => new TableRow({ children: cards.slice(r * 5, r * 5 + 5).map((c, i) => cell([
    P(run(c[0], { bold: true, color: GOLD, size: 14 }), { after: 30 }),
    P(run(c[1], { bold: true, color: "FFFFFF", size: 19 }), { after: 30, line: 240 }),
    P(run(c[2], { color: RULE, size: 14 }), { after: 0 }),
  ], { w: ws[i], fill: BLUE, pt: 120, pb: 120, borders: { top: white, bottom: white, left: white, right: white } })) }))));
  out.push(img("journey", 680, 92, { before: 200, after: 200 }));
  out.push(P(run("[Your name]", { color: GREY, size: 22 }), { after: 40, border: { bottom: line(INK, 6) } }));
  out.push(P(run("Write your name above. Keep this sheet with your course notes.", { color: GREY, size: 15 }), { after: 0 }));
  return out;
}
function welcome(pages) {
  const out = [pageBreak(), ...titleBar("Welcome and contents", "Fourteen episodes of how LLMs work, condensed for quick revision")];
  out.push(...box({ type: "key", title: "How to use this cram sheet", lines: [
    "Read one episode at a time, then cover the **Try it** answers and work them out yourself.",
    "Each episode has ideas in two columns, a chart, **Key terms** and a short **Check yourself** quiz. Some episodes run to two pages.",
    "Every number is the course's own: **Tiny** (10 words, 10 sentences, 184 numbers), worked by hand. Real-world figures are illustrations as of 2026-12.",
    "The extras: **Tiny at a glance**, the **Lab, Forum and capstone**, a **formula sheet**, the full **glossary** and space for notes.",
  ] }, CW));
  out.push(heading("Your learning journey"));
  out.push(img("journey", 680, 92, { after: 80 }));
  out.push(P(rich("You start with **what a language model does** and how text becomes numbers (Part 1), see **how networks learn** (Part 2), climb **the transformer** (Part 3), learn how models **generate and remember** (Part 4), how they are **made and shrunk** (Part 5), and how to **run** them on real hardware (Part 6). Then come the **systems around the model** (Part 7), how to **judge** models and read claims (Part 8), and the classic **traps** (Part 9)."), { after: 120 }));
  out.push(heading("Contents"));
  const ws = [1200, 2700, 5378, 900];
  const hdr = new TableRow({ children: ["Part", "Chapter", "What you will revise", "Page"].map((h, i) => cell([P(run(h, { bold: true, color: "FFFFFF", size: 17 }), { after: 0 })], { w: ws[i], fill: NAVY, pt: 70, pb: 70 })) });
  const rows = PARTS.map((p, r) => new TableRow({ children: [
    [`PART ${p.part}`, true], [`${p.title} (${p.episodes.map((e) => e.n).join("–")})`], [p.chapter.join("; ")], [String(pages[`part${p.part}`] || "")],
  ].map(([v, b], i) => cell([P(run(v, { bold: b, size: 17 }), { after: 0 })], { w: ws[i], fill: r % 2 ? "FFFFFF" : "F7F9FC", pt: 60, pb: 60, borders: { top: none, left: none, right: none, bottom: line(RULE, 4) } })) }));
  const extras = [["EXTRAS", "Tiny at a glance", "Vocabulary, sentences, architecture, headline numbers", "tiny"], ["", "Lab, Forum, capstone", "Practice, real cases, using the course", "lab"], ["", "Formula sheet", "Every formula with a worked example", "formulas"], ["", "Glossary", "All 203 terms with their episode", "glossary"]];
  extras.forEach((x, r) => rows.push(new TableRow({ children: [x[0], x[1], x[2], String(pages[x[3]] || "")].map((v, i) => cell([P(run(v, { bold: i === 0, size: 17 }), { after: 0 })], { w: ws[i], fill: (PARTS.length + r) % 2 ? "FFFFFF" : "F7F9FC", pt: 60, pb: 60, borders: { top: none, left: none, right: none, bottom: line(RULE, 4) } })) })));
  out.push(table(ws, [hdr, ...rows]));
  out.push(heading("How to read the boxes"));
  const lw = Math.floor(CW / 5), lws = [lw, lw, lw, lw, CW - 4 * lw];
  const desc = { key: "The big point", remember: "Worth learning by heart", worked: "Real numbers from the course", watch: "A classic mistake", try: "Self-check, answer below" };
  out.push(table(lws, [new TableRow({ children: Object.keys(BOX).map((k, i) => cell([P(run(BOX[k].label, { bold: true, color: BOX[k].ink, size: 15 }), { after: 30 }), P(run(desc[k], { size: 16 }), { after: 0 })], { w: lws[i], fill: BOX[k].fill, borders: { top: none, bottom: none, right: line("FFFFFF", 12), left: line(BOX[k].ink, 24) } })) })]));
  return out;
}

// ---------- extras
function tinyPage() {
  const t = F.tiny;
  const left = [
    { h: "The model" },
    { ul: [`**Vocabulary (${t.vocab.length}):** ${t.vocab.join(", ")}`, `**Embeddings:** ${t.d_model} numbers per token (${t.dimensions.join(", ")}), hand-set and frozen`, `**One transformer block:** RMSNorm; ${t.heads} heads of size ${t.d_head}; RoPE at ${t.rope_degrees}° per position; causal mask; Wo`, `**MLP:** ${t.d_model} → ${t.d_mlp} → ${t.d_model} with ReLU; final gain; logits tied to the embeddings`, `**Parameters:** ${t.params.total} (${t.params.trained} trained + ${t.params.embeddings} in the embedding table)`, `**Context window:** ${t.window} tokens`, `**Training:** Adam, 400 steps, fixed seed 7: loss ${t.training_curve[0].loss.toFixed(2)} → ${t.training_curve[t.training_curve.length - 1].loss.toFixed(2)}`] },
    { h: "The prompt" },
    { p: `"${t.prompt}" → token IDs [0, 1, 3, 5, 0] → **mat 65.1%**, rug 34.7%, sat 0.2%.` },
    { box: { type: "key", title: "Why a toy model?", lines: ["Every number on every page can be recomputed by hand from the numbers shown beside it. Real models do the same arithmetic with billions of parameters; the ideas carry over unchanged."] } },
  ];
  const right = [
    { h: "The ten training sentences" },
    { ul: t.corpus.map((s, i) => `${i + 1}. ${s}`) },
    { h: "Headline numbers to remember" },
    { ul: ["Counting \"on the\": mat **4 ÷ 6 = 0.667**", "cat · dog cosine **0.971**", "Softmax sum **5537.2**; loss at mat **0.429**", "Head-2 score **9.27 ÷ √2 = 6.55**", "Perplexity of a training sentence **1.331**", "4 bits: loss **0.477**; 3 bits **2.889**", "Ablation: MLP off, loss **7.087**"] },
  ];
  return [pageBreak(), ...titleBar("Tiny at a glance", "The toy model behind every worked number in the course"),
    table([COL, CW - COL], [new TableRow({ children: [cell(blocks(left, COL - 260), { w: COL, pl: 0, pr: 260, pt: 0 }), cell(blocks(right, CW - COL - 260), { w: CW - COL, pl: 260, pr: 0, pt: 0 })] })])];
}
function labPage() {
  const card = (title, colour, lines) => cell([P(run(title, { bold: true, color: colour, size: 20 }), { after: 60 }), ...lines.map((l) => P(rich(l, { size: 18 }), { bullet: true, after: 40 }))], { w: COL, fill: "F7F9FC", pt: 140, pb: 120, pl: 200, pr: 200, borders: { top: line(colour, 24), bottom: none, left: line("FFFFFF", 12), right: line("FFFFFF", 12) } });
  const out = [pageBreak(), ...titleBar("The Lab, the Forum and the capstone", "Practice beyond the episodes, and how to use the course")];
  out.push(table([COL, CW - COL], [
    new TableRow({ children: [
      card("THE LAB: BUILD IT", "1F7A4D", ["**Attention by hand:** q·k ÷ √d, softmax, mix the values; Tiny's head output **[−0.49, 1.78]** matches its forward pass.", "**Train a tiny model:** forward, loss, gradient, update w − η·g; watch the curve fall.", "**Fine-tune a LoRA:** shapes, 2dr parameters, B·A added to W.", "**A small RAG:** chunk, embed, rank by cosine, assemble the prompt."]),
      card("THE LAB: RUN IT", BLUE, ["**Run a model** locally with llama.cpp or LM Studio (a small GGUF); measure tokens/s.", "**Change the temperature:** the same prompt at 0, 0.7 and 1.5.", "**Q4 against Q8:** file size, memory, speed, answers.", "**Watch the context fill** and the KV cache grow."]),
    ] }),
    new TableRow({ children: [
      card("THE FORUM: REAL CASES", "7E5BB5", ["**19 real cases** in four case files: model cards, READMEs and papers, each quoted with its link.", "Every answer explains the reasoning like a model answer and names the episode it draws on.", "Skills: decode names, size files, judge claims, spot weak evidence."]),
      card("THE CAPSTONE", "C0392B", ["Decode a **real llama.cpp command line** from an official model card, flag by flag.", "Choose model, quant, context and samplers for a **24 GB, 1,000 GB/s** card.", "Show the arithmetic: weights + KV cache must fit; speed ≤ bandwidth ÷ bytes read per token."]),
    ] }),
  ]));
  out.push(P(run(""), { after: 120 }));
  out.push(...box({ type: "remember", title: "Using the course", lines: ["**→ / ←** move one page (shown as \"Page 5.2\"); step mode waits on every page. **I** opens More info, the fuller explanation of a page. **R** replays the scene. **Esc** leaves.", "Every finished quiz feeds **spaced review**: a missed question returns after 7 days, then after 30. The **Results** page lists your weakest topics; **The Index** holds every term."] }, CW));
  return out;
}
const FORMULAS = [
  ["Next token", "Σ P(token) = 1", "mat 0.651 + rug 0.347 + rest 0.002"], ["n-gram", "P(w | c) = count(c, w) ÷ count(c)", "4 ÷ 6 = 0.667"], ["Contexts", "Vⁿ", "128,000³ ≈ 2.1 × 10¹⁵"],
  ["BPE vocabulary", "start symbols + merges", "15 + 12 = 27"], ["Embedding table", "V × d", "128,000 × 4,096 = 524,288,000"], ["Dot product", "Σ aᵢbᵢ", "cat · dog = 0.82"],
  ["Length", "√(Σ aᵢ²)", "|cat| = √0.83 = 0.911"], ["Cosine", "a · b ÷ (|a| |b|)", "0.82 ÷ (0.911 × 0.927) = 0.971"], ["Neuron", "max(0, x · w + b)", "4.44 − 0.08 = 4.36"],
  ["Layer size", "inputs × outputs + outputs", "4 × 8 + 8 = 40"], ["Softmax", "e^zᵢ ÷ Σ e^zⱼ", "3604.72 ÷ 5537.2 = 0.651"], ["Cross-entropy", "−ln p(right token)", "−ln 0.651 = 0.429"],
  ["Logit gradient", "p − y", "mat: 0.651 − 1 = −0.349"], ["Descent", "w ← w − η · gradient", "8.19 + 0.349 ≈ 8.54"], ["Attention score", "q · k ÷ √d", "9.27 ÷ 1.4142 = 6.55"],
  ["Attention", "softmax(QKᵀ ÷ √d + mask) V", "weights in a row sum to 1"], ["RoPE", "score depends on cos(θ × gap)", "gap 1: 0.866; gap 4: −0.5"], ["Residual", "x ← x + f(Norm(x))", "add, don't replace"],
  ["Temperature", "softmax(z ÷ T)", "T 0.5: mat 77.9%; T 2: 54.7%"], ["Top-p", "smallest set with Σ p ≥ p", "p 0.75 → rug + mat (0.798)"], ["Min-p", "keep p ≥ min-p × top p", "0.1 × 0.585 = 0.058"],
  ["Repetition penalty", "z ÷ r if z > 0;  z × r if z < 0", "1.55 ÷ 1.3 = 1.19"], ["Perplexity", "e^(mean of −ln p)", "e^0.286 = 1.331"], ["Attention cost", "n(n + 1) ÷ 2", "1,000 tokens → 500,500"],
  ["KV cache", "2 × layers × KV heads × head size × bytes", "2 × 32 × 8 × 128 × 2 = 128 KiB"], ["LoRA size", "2dr  vs  d²", "131,072 vs 16,777,216"], ["KL divergence", "Σ pᵢ ln(pᵢ ÷ qᵢ)", "0.150 − 0.115 + … = 0.041"],
  ["Soft-label loss", "entropy + KL", "0.662 + 0.041 = 0.703"], ["Quantisation scale", "max |w| ÷ qmax", "2.59 ÷ 7 = 0.37"], ["Rounding error", "≤ scale ÷ 2", "0.37 ÷ 2 = 0.185"],
  ["Bits per weight", "bits + 16 ÷ block", "4 + 16 ÷ 8 = 6"], ["File size", "B params × bits per weight ÷ 8", "8 × 4.85 ÷ 8 = 4.85 GB"], ["Fit", "weights + KV cache + buffers", "4.85 + 1.07 + ≤ 1 GB"],
  ["Speed ceiling", "bandwidth ÷ bytes read per token", "80 ÷ 4.85 = 16.5 tokens/s"], ["Offloading", "Σ (part ÷ its bandwidth)", "4.25 + 53.1 ms → 17.4 tokens/s"], ["Running cost", "hours × kW × price", "5.56 × 0.35 × 0.30 = 0.58"],
  ["MoE", "memory ∝ total;  speed ∝ active", "18.19 GB; 1.82 GB per token"], ["Router", "softmax over the top experts", "e^0.9 = 2.46 → 0.711 / 0.289"], ["Reasoning time", "(thinking + answer) ÷ tokens/s", "1,800 ÷ 24.7 = 72.9 s"],
  ["Grammar", "survivors ÷ their sum", "0.547 ÷ 0.946 = 0.578"], ["Speculative", "accept = min(1, p ÷ q)", "0.734 × 0.959 × 0.976 = 0.687"], ["Standard error", "√(p(1 − p) ÷ n)", "70% on 200 → 3.2 points"],
  ["Gap test", "gap ÷ √(SEₐ² + SE_b²)", "4.0 ÷ 4.6 = 0.87 (too close)"], ["Gap closed", "(plain − new) ÷ (plain − original)", "0.073 ÷ 0.105 = 70%"], ["Truncation", "chat + reply − window", "9,000 − 8,192 = 808"],
  ["Heat", "odds = e^((a − b) ÷ T)", "higher T, smaller gaps"],
];
function formulaPage() {
  const ws = [2000, 4400, CW - 6400];
  const hdr = new TableRow({ tableHeader: true, children: ["Idea", "Formula or rule", "Example from the course"].map((h, i) => cell([P(run(h, { bold: true, color: "FFFFFF", size: 16 }), { after: 0 })], { w: ws[i], fill: NAVY, pt: 60, pb: 60 })) });
  const rows = FORMULAS.map((r, k) => new TableRow({ cantSplit: true, children: r.map((v, i) => cell([P(run(v, { size: 16, bold: i === 0, font: i === 1 ? MATH : FONT, color: i === 0 ? NAVY : INK }), { after: 0 })], { w: ws[i], fill: k % 2 ? "FFFFFF" : "F7F9FC", pt: 40, pb: 40, borders: { top: none, left: none, right: none, bottom: line(RULE, 4) } })) }));
  return [pageBreak(), ...titleBar("Formula sheet", "Every formula from the course, each with a worked example"), table(ws, [hdr, ...rows])];
}
async function glossaryPage() {
  const { glossaryEntries, glossaryAsOf } = await import(require("url").pathToFileURL(path.join(path.join(__dirname, "..", "..", ".."), "src", "content", "glossary", "glossary.js")).href);
  const half = Math.ceil(glossaryEntries.length / 2);
  const entry = (e) => e ? [P([run(e.term, { bold: true, size: 15, color: NAVY }), run(e.episode ? `  (${e.episode})` : "", { size: 14, color: GOLD, bold: true }), run(`  ${e.definition}`, { size: 15 })], { after: 0, line: 228 })] : [P(run(""))];
  const rows = [];
  for (let i = 0; i < half; i++) rows.push(new TableRow({ cantSplit: true, children: [cell(entry(glossaryEntries[i]), { w: COL, pt: 30, pb: 30, borders: { top: none, left: none, right: none, bottom: line("E5E7EB", 2) } }), cell(entry(glossaryEntries[half + i]), { w: CW - COL, pt: 30, pb: 30, borders: { top: none, left: none, right: none, bottom: line("E5E7EB", 2) } })] }));
  return [pageBreak(), ...titleBar("Glossary", `All ${glossaryEntries.length} terms; the number after each is the episode that explains it (as of ${glossaryAsOf})`), table([COL, CW - COL], rows)];
}
function notesPage() {
  const out = [pageBreak(), ...titleBar("Notes", "Your own summaries, questions and examples")];
  for (let i = 0; i < 26; i++) out.push(P(run(""), { after: 0, line: 480, border: { bottom: line("D1D5DB", 4) } }));
  return out;
}

// ---------- document
async function build(pages) {
  const children = [...cover(), ...welcome(pages)];
  for (const p of PARTS) {
    children.push(pageBreak(), ...partOpener(p));
    p.episodes.forEach((e, i) => children.push(...episode(e, i === 0)));
  }
  children.push(...tinyPage(), ...labPage(), ...formulaPage(), ...(await glossaryPage()), ...notesPage());
  const header = new Header({ children: [P([run("Five words through a model", { bold: true, color: NAVY, size: 15 }), run("   ·   How LLMs work   ·   Cram sheet", { color: GREY, size: 15 })], { after: 0, border: { bottom: line(RULE, 6) } })] });
  const footer = new Footer({ children: [P([run("Personal study notes  |  Page ", { color: GREY, size: 15 }), new TextRun({ children: [PageNumber.CURRENT], color: GREY, size: 15, font: FONT, bold: true })], { align: AlignmentType.CENTER, after: 0 })] });
  const doc = new Document({
    creator: "LLM course", title: "How LLMs Work: Cram Sheet",
    styles: { default: { document: { run: { font: FONT, size: 19, color: INK } } } },
    numbering: { config: [{ reference: "dots", levels: [{ level: 0, format: LevelFormat.BULLET, text: "•", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 260, hanging: 200 } }, run: { color: BLUE, bold: true } } }] }] },
    sections: [{
      properties: { titlePage: true, page: { size: { width: 11906, height: 16838 }, margin: { top: 700, right: 864, bottom: 700, left: 864, header: 400, footer: 400 } } },
      headers: { default: header, first: new Header({ children: [P(run(""))] }) },
      footers: { default: footer, first: new Footer({ children: [P(run(""))] }) },
      children,
    }],
  });
  fs.writeFileSync(OUT, await Packer.toBuffer(doc));
}
function findPages() {
  execFileSync(SOFFICE, ["--headless", "--convert-to", "pdf", "--outdir", __dirname, OUT], { stdio: "ignore" });
  const pdf = OUT.replace(/\.docx$/, ".pdf");
  const n = Number(execFileSync("pdfinfo", [pdf]).toString().match(/Pages:\s+(\d+)/)[1]);
  const text = [];
  for (let i = 1; i <= n; i++) text.push(execFileSync("pdftotext", ["-f", String(i), "-l", String(i), "-layout", pdf, "-"]).toString());
  const pages = {};
  PARTS.forEach((p) => { const i = text.findIndex((t, k) => k > 1 && t.includes(p.sub.slice(0, 40))); if (i >= 0) pages[`part${p.part}`] = i + 1; });
  const find = (s) => { const i = text.findIndex((t, k) => k > 1 && t.includes(s)); return i >= 0 ? i + 1 : ""; };
  pages.tiny = find("The toy model behind every worked number");
  pages.lab = find("Practice beyond the episodes");
  pages.formulas = find("Every formula from the course, each with a worked example");
  pages.glossary = find("terms; the number after each is the episode");
  return { pages, n };
}
(async () => {
  await build({});
  const first = findPages();
  await build(first.pages);
  const second = findPages();
  console.log("pages:", second.n, JSON.stringify(second.pages));
  if (JSON.stringify(first.pages) !== JSON.stringify(second.pages)) console.log("WARNING: page numbers moved between passes", JSON.stringify(first.pages));
})();
