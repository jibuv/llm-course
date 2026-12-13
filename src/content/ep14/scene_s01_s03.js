/**
 * scene_s01_s03.js — ep14-s1 "The Repair Shop", ep14-d1 "Ticket: sat on the
 * sat", ep14-s2 "Too hot", ep14-d2 "Ticket: sat on to" and ep14-s3 "Samplers
 * fighting".
 */

import { stageAmbient } from "../../interfaces/stage/ambient.js";
import { sceneText, sceneFadeIn } from "../shared/scene_draw.js";
import { ep14F, ep14Hot, ep14Bits, ep14Truncation, ep14Chat, ep14Noise, ep14Pct, ep14Ticket, ep14Settings, ep14Bars, ep14Diagnose } from "./ep14_world.js";

const ep14Order = ep14F.order;
const ep14Pen = ep14F.penalty;
const ep14HotKey = ep14Order.temperature.toFixed(1);
const ep14Sat = (rows) => rows.find((r) => r.token === "sat").prob;
const ep14Four = ep14Bits.find((r) => r.bits === 4);
const ep14Orig = ep14Bits.find((r) => r.bits === "original");
const ep14Dropped = ep14Truncation.find((r) => r.top[0].token !== ep14Truncation[0].top[0].token);
const ep14UserMark = ep14Chat.template.find((t) => t.role === "user").start;
const ep14Compare = ep14Noise.compare;

/** The eight complaints on the board, in the order the episode takes them. */
export const ep14Complaints = [
  "“the cat sat on the sat”",
  "“the cat sat on to .”",
  "“it forgot what I said first”",
  "“smaller file, and now: rug”",
  `“it prints ${ep14UserMark} and goes on”`,
  "“fine-tuned, now worse elsewhere”",
  "“I asked about the dog”",
  `“A beat B, ${Math.round(ep14Compare.a * 100)}% to ${Math.round(ep14Compare.b * 100)}%”`,
];
const ep14s1State = { cards: [] };

/** ep14-s1. */
export const ep14Scene1 = {
  id: "ep14-s1",
  title: "The Repair Shop",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1401 });
    ep14s1State.cards = ep14Complaints.map((text, i) => {
      const g = ep14Ticket(ctx, ctx.root, { x: 80 + (i % 2) * 740, y: 130 + Math.floor(i / 2) * 130, width: 700, height: 90 }, `${i + 1}.\u00a0\u00a0${text}`);
      g.setAttribute("opacity", "0");
      return g;
    });
  },
  beats: [
    { caption: "Welcome to the Repair Shop. Every ticket is a real kind of complaint about a model, and almost none of them is the model's fault.", run: async (ctx) => { for (const c of ep14s1State.cards) await sceneFadeIn(ctx, c, 300); } },
    { caption: "Each one is a trap you have already met somewhere on the journey. Diagnose first; then we measure the cause on Tiny.", run: (ctx) => ctx.wait(900) },
  ],
};

const ep14d1State = { ask: null };

/** ep14-d1. */
export const ep14Decision1 = {
  id: "ep14-d1",
  title: "Ticket: sat on the sat",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1402 });
    ep14Ticket(ctx, ctx.root, { x: 100, y: 100, width: 640, height: 90 }, ep14Complaints[0]);
    ep14Settings(ctx, ctx.root, { x: 820, y: 100, width: 640 }, [`temperature ${ep14Order.temperature}`, `min-p ${ep14Order.min_p}, after temperature`, "repetition penalty off", "4-bit file"]);
    ep14d1State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: "Ticket one: the cat sat on the sat. Read the settings card. What is the most likely cause?",
      run: (ctx) => ep14Diagnose(ctx, ep14d1State.ask, [
        { id: "hot", label: "temperature too high", hint: "" },
        { id: "quant", label: "file squeezed too far", hint: `At 4 bits Tiny gives sat only ${ep14Pct(ep14Four.top.sat)}. Squeezed far too much, Tiny says rug, not sat.` },
        { id: "trunc", label: "context cut short", hint: `When the window drops early words, Tiny says ${ep14Dropped.top[0].token}, not sat. And this prompt is short.` },
        { id: "broken", label: "the model is broken", hint: `At temperature 1 the same model gives sat only ${ep14Pct(ep14Sat(ep14Hot["1.0"]))}.` },
      ], { x: 100, y: 370, width: 640, height: 100, columns: 2, rightAt: 2 }),
    },
    { more: { title: "How temperature flattens the list", text: [
  `Temperature divides every logit before softmax. At ${ep14Order.temperature}, mat's logit ${ep14Hot[ep14HotKey][0].logit.toFixed(2)} becomes ${ep14Hot[ep14HotKey][0].logit.toFixed(2)} ÷ ${ep14Order.temperature} = ${(ep14Hot[ep14HotKey][0].logit / ep14Order.temperature).toFixed(2)}, and sat's ${ep14Hot[ep14HotKey][2].logit.toFixed(2)} becomes ${(ep14Hot[ep14HotKey][2].logit / ep14Order.temperature).toFixed(2)}.`,
  `The gap between them shrinks from ${(ep14Hot[ep14HotKey][0].logit - ep14Hot[ep14HotKey][2].logit).toFixed(2)} to ${((ep14Hot[ep14HotKey][0].logit - ep14Hot[ep14HotKey][2].logit) / ep14Order.temperature).toFixed(2)}. Softmax turns a gap g into a ratio of e^g, so mat now beats sat only about e^${((ep14Hot[ep14HotKey][0].logit - ep14Hot[ep14HotKey][2].logit) / ep14Order.temperature).toFixed(2)} ≈ ${Math.exp((ep14Hot[ep14HotKey][0].logit - ep14Hot[ep14HotKey][2].logit) / ep14Order.temperature).toFixed(1)} times. That is why sat climbs to ${ep14Pct(ep14Sat(ep14Hot[ep14HotKey]))}.`,
  "The other suspects do not fit: the file is 4-bit, which keeps Tiny's answers, and nothing was cut from the context.",
] },
      caption: `Temperature ${ep14Order.temperature} flattens the probabilities: sat rises from ${ep14Pct(ep14Sat(ep14Hot["1.0"]))} to ${ep14Pct(ep14Sat(ep14Hot[ep14HotKey]))}. About one draw in ten picks it.`, run: (ctx) => ctx.wait(600) },
  ],
};

const ep14s2State = { left: null, right: null };

function ep14Panel(ctx, x, title, half, tone) {
  const g = ctx.el("g", { opacity: 0 });
  sceneText(ctx, g, title, x, 150, { cls: "scene-label", tone });
  sceneText(ctx, g, `cut below ${ep14Pct(half.cut)} · kept: ${half.kept.join(" ")}`, x, 200, { cls: "scene-small", tone: "muted" });
  const bars = ep14Bars(ctx, g, { x: x + 90, y: 280, width: 420, rows: 4, step: 62, tone });
  bars.set(half.top.filter((t) => t.prob > 0));
  sceneText(ctx, g, `sat: ${ep14Pct(half.sat)}`, x, 560, { cls: "scene-big", tone, size: 54 });
  return g;
}

/** ep14-s2. */
export const ep14Scene2 = {
  id: "ep14-s2",
  title: "Too hot",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1403 });
    ctx.el("line", { class: "ep14-divider", x1: 800, y1: 110, x2: 800, y2: 620 });
    ep14s2State.left = ep14Panel(ctx, 90, "temperature first, then min-p", ep14Order.temperature_first, "symptom");
    ep14s2State.right = ep14Panel(ctx, 860, "min-p first, then temperature", ep14Order.min_p_first, "fix");
  },
  beats: [
    { more: { title: "How min-p sets its cut", text: [
  `Min-p keeps every token whose probability is at least min-p times the top token's probability. The cut moves with the list.`,
  `After heating, the top token has ${ep14Pct(ep14Hot[ep14HotKey][0].prob)}, so the cut is ${ep14Order.min_p} × ${ep14Hot[ep14HotKey][0].prob.toFixed(3)} = ${ep14Pct(ep14Order.temperature_first.cut)}. Sat, at ${ep14Pct(ep14Sat(ep14Hot[ep14HotKey]))}, is well above it and survives.`,
  "The two settings were each reasonable on their own. Applied in this order, the temperature first flattened the list, so the min-p cut fell too low to catch anything.",
] },
      caption: `Min-p ${ep14Order.min_p} was set to stop this, but it ran after the temperature. Heated, the top token has only ${ep14Pct(ep14Hot[ep14HotKey][0].prob)}, so the cut is a low ${ep14Pct(ep14Order.temperature_first.cut)}.`, run: (ctx) => sceneFadeIn(ctx, ep14s2State.left, 800) },
    { caption: `Sat, at ${ep14Pct(ep14Sat(ep14Hot[ep14HotKey]))}, clears that cut easily and ends with ${ep14Pct(ep14Order.temperature_first.sat)}. The samplers were fighting each other.`, run: (ctx) => ctx.wait(900) },
    { more: `With min-p first, the cut is set on the cool list. The top token, mat, has ${ep14Pct(ep14Hot["1.0"][0].prob)}, so the cut is ${ep14Order.min_p} × ${ep14Hot["1.0"][0].prob.toFixed(3)} = ${ep14Pct(ep14Order.min_p_first.cut)}. Sat has only ${ep14Pct(ep14Sat(ep14Hot["1.0"]))} and is removed, along with every other token below the cut.

Only ${ep14Order.min_p_first.kept.join(" and ")} are left. The temperature then reshapes the share between those two, but a token already removed cannot come back. Order matters: cut first, then heat.`,
      caption: `Run min-p first, on the cool probabilities: the cut is ${ep14Pct(ep14Order.min_p_first.cut)}, so only ${ep14Order.min_p_first.kept.join(" and ")} survive. No temperature can bring sat back.`, run: (ctx) => sceneFadeIn(ctx, ep14s2State.right, 800) },
  ],
};

const ep14d2State = { ask: null };
const ep14Strong = ep14Pen.rows.find((r) => r.top[0].token !== ep14Pen.token);
const ep14Plain = ep14Pen.rows[0];

/** ep14-d2. */
export const ep14Decision2 = {
  id: "ep14-d2",
  title: "Ticket: sat on to",
  kind: "decision",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1404 });
    ep14Ticket(ctx, ctx.root, { x: 100, y: 100, width: 640, height: 90 }, ep14Complaints[1]);
    ep14Settings(ctx, ctx.root, { x: 820, y: 100, width: 640 }, ["temperature 1", `min-p ${ep14Order.min_p}, applied first`, `repetition penalty ${ep14Strong.penalty}`, "4-bit file"]);
    ep14d2State.ask = ctx.el("g");
  },
  beats: [
    {
      caption: "Ticket two: the cat sat on to. The sentence needed 'the' a second time, and something stopped it. What?",
      run: (ctx) => ep14Diagnose(ctx, ep14d2State.ask, [
        { id: "penalty", label: "repetition penalty too strong", hint: "" },
        { id: "hot", label: "temperature too high", hint: `Temperature 1 leaves Tiny's probabilities as trained: 'the' would get ${ep14Pct(ep14Plain.prob_the)}.` },
        { id: "trunc", label: "context cut short", hint: "Nothing was dropped: the prompt is only four tokens." },
        { id: "quant", label: "file squeezed too far", hint: `At 4 bits Tiny's loss is ${ep14Four.loss.toFixed(3)}, close to the original ${ep14Orig.loss.toFixed(3)}.` },
      ], { x: 100, y: 370, width: 640, height: 100, columns: 2, rightAt: 1 }),
    },
    { more: `A repetition penalty lowers the score of every token that is already in the text. It is meant to stop loops such as "the the the".

But it cannot tell a loop from grammar. "the cat sat on the" needs "the" twice, and the penalty treats the second "the" as a repeat. With the temperature at 1 and min-p applied first, nothing else on the card explains the missing word, so the penalty is the cause.`,
      caption: "A repetition penalty punishes every word already in the text, including 'the', which this sentence needs twice.", run: (ctx) => ctx.wait(600) },
  ],
};

const ep14s3State = { ask: null, bars: null, sum: null };

function ep14s3Show(v) {
  const row = ep14Pen.rows.find((r) => Math.abs(r.penalty - v) < 1e-6);
  if (!row) return;
  ep14s3State.bars.set(row.top);
  ep14s3State.sum.textContent = `penalty ${row.penalty}: logit of 'the' ${ep14Plain.logit.toFixed(2)} ÷ ${row.penalty} = ${row.logit.toFixed(2)}`;
}

/** ep14-s3. */
export const ep14Scene3 = {
  id: "ep14-s3",
  title: "Samplers fighting",
  kind: "film",
  setup: (ctx) => {
    stageAmbient(ctx, { seed: 1405 });
    sceneText(ctx, ctx.root, `${ep14Pen.prompt} …`, 160, 130, { cls: "scene-label", size: 40, tone: "prompt" });
    ep14s3State.sum = sceneText(ctx, ctx.root, "", 160, 200, { cls: "scene-label", tone: "cause" });
    ep14s3State.bars = ep14Bars(ctx, ctx.root, { x: 300, y: 290, width: 800, tone: "cause" });
    ep14s3State.ask = ctx.el("g");
    ep14s3Show(1);
  },
  beats: [
    {
      caption: `After '${ep14Pen.prompt}', Tiny gives 'the' a logit of ${ep14Plain.logit.toFixed(2)}. Drag the repetition penalty through all four settings and watch 'the'.`,
      run: async (ctx) => {
        const stops = ep14Pen.rows.map((r) => r.penalty);
        await ctx.ask({
          type: "slider", root: ep14s3State.ask, x1: 300, x2: 1100, y: 580, min: stops[0], max: stops[stops.length - 1], step: 0.1, value: stops[0],
          stops: stops.map((v) => ({ value: v, label: String(v) })), answer: stops[stops.length - 1],
          format: (v) => `penalty ${v}`,
          onChange: (v) => ep14s3Show(v),
          until: (v, visited) => stops.every((s) => visited.has(s)),
        });
      },
    },
    { more: { title: "Dividing a logit", text: [
  `A logit is the raw score before softmax. The penalty divides it: ${ep14Plain.logit.toFixed(2)} ÷ ${ep14Strong.penalty} = ${ep14Strong.logit.toFixed(2)}. The other tokens keep their logits, because they are not repeats.`,
  `Softmax shares the probability by e^logit, so a drop of ${(ep14Plain.logit - ep14Strong.logit).toFixed(2)} in the logit divides 'the's weight by about e^${(ep14Plain.logit - ep14Strong.logit).toFixed(2)}, roughly ${Math.round(Math.exp(ep14Plain.logit - ep14Strong.logit))} times. That is how ${ep14Pct(ep14Plain.prob_the)} collapses to ${ep14Pct(ep14Strong.prob_the)} and '${ep14Strong.top[0].token}' takes over.`,
  "Real programs differ in detail: some divide positive logits and multiply negative ones, some subtract a fixed amount. Each one hits a needed word just as hard.",
] },
      caption: `Each penalty divides the logit: ${ep14Plain.logit.toFixed(2)} ÷ ${ep14Strong.penalty} = ${ep14Strong.logit.toFixed(2)}. 'The' falls from ${ep14Pct(ep14Plain.prob_the)} to ${ep14Pct(ep14Strong.prob_the)}, and '${ep14Strong.top[0].token}' wins with ${ep14Pct(ep14Strong.top[0].prob)}.`, run: (ctx) => { ep14s3State.ask.replaceChildren(); ep14s3Show(ep14Strong.penalty); return ctx.wait(900); } },
    { caption: "Penalties are meant to break loops, not grammar. Keep them gentle, or off, and change one sampler setting at a time.", run: (ctx) => ctx.wait(900) },
  ],
};
