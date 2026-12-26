// Doodle Duel phone screens (Kevin 2026-12-06): pick a word, draw it (strokes go to the TV as you draw), or guess.
// doodle(m, ctx) handles every { t: "dd", step } message from the TV.
import { h, countdown } from "../lib/util.js";
import { feel } from "./kit.js";
import { fitCanvas, drawStroke, drawTail, redraw, INKS, SIZES, PAPER, BOX_W, BOX_H, crayonEl, spiralEl, ringTimer, waxMask } from "../lib/doodle.js";

const LVL = { e: "Easy", m: "Medium", h: "Hard" };
let guessUi = null; // the live guess screen, so feedback can land in it

// Sketch pad look (Kevin 2026-12-13): pad page with a spiral, Kalam handwriting, sticky notes, V1's felt crayon box.
function ring(ms, ctx) {
  const r = ringTimer();
  if (ms) ctx.clock(countdown(ms, (l) => r.set(l / ms, l), () => {})); else r.el.style.visibility = "hidden";
  r.set(1, ms || 0);
  return r.el;
}
const page = (...kids) => h("div", { class: "dd-ppage" }, spiralEl(), ...kids);

function clockBar(ms, ctx) {
  if (!ms) return null;
  const fill = h("div");
  const bar = h("div", { class: "timer" }, fill);
  ctx.clock(countdown(ms, (l) => { fill.style.width = (l / ms) * 100 + "%"; bar.classList.toggle("low", l / ms < 0.25); }, () => {}));
  return bar;
}

export function doodle(m, ctx) {
  document.body.classList.remove("on-felt");
  if (m.step === "fb") { if (guessUi && document.contains(document.querySelector(".dd-p"))) guessUi.fb(m); else if (m.text) feel.good(); return; }
  if (m.step === "guess" && guessUi && guessUi.mask && guessUi.mask.isConnected) { guessUi.mask.textContent = m.mask; return; }
  guessUi = null;
  document.body.classList.toggle("dd-drawing", m.step === "draw");
  if (m.step === "pick") return pick(m, ctx);
  if (m.step === "draw") return draw(m, ctx);
  if (m.step === "guess") return guess(m, ctx);
  if (m.step === "got") {
    feel.good();
    return ctx.screen(h("div", { class: "pk-result ok" }, h("div", { class: "pk-res-mark" }, "✓"), h("div", { class: "pk-res-big" }, `+${m.pts}`),
      h("p", { class: "wait-text center" }, `You got it: ${m.word}`), h("div", { class: "pk-res-score" }, `Score ${Number(m.score || 0).toLocaleString()}`),
      h("p", { class: "explain center" }, "Watch everyone else try.")));
  }
  ctx.screen(h("div", { class: "wait" }, h("div", { class: "dd-plbl" }, "DOODLE DUEL"), h("p", { class: "wait-text" }, m.text || "Watch the TV.")));
}

function pick(m, ctx) {
  feel.good();
  let done = false;
  ctx.screen(h("div", { class: "dd-p" }, clockBar(m.ms, ctx), h("div", { class: "dd-plbl" }, "YOUR TURN TO DRAW"), h("h2", { class: "dd-ptitle" }, "Pick a word"),
    h("p", { class: "explain center" }, "Only you can see these. Harder words score more."),
    h("div", { class: "dd-words" }, m.words.map((w, i) => h("button", { type: "button", class: "dd-word " + w.k, onclick: () => {
      if (done) return; done = true; feel.thunk(); ctx.send({ t: "ddpick", id: m.id, i });
      ctx.screen(h("div", { class: "wait" }, h("p", { class: "wait-text" }, `Get ready to draw: ${w.w}`)));
    } }, h("b", {}, w.w), h("small", {}, `${LVL[w.k]} · ${w.pts}`))))));
}

function draw(m, ctx) {
  feel.good();
  const cv = h("canvas", { class: "dd-pcanvas", "aria-label": "Draw here" });
  const strokes = [];
  let ink = INKS[0], size = SIZES[1], erasing = false;
  let g = null;
  waxMask(cv);
  const pad = h("div", { class: "dd-ppaper", style: { background: PAPER } }, cv);
  const fb = h("div", { class: "dd-pfb", "aria-live": "polite" });
  const inks = h("div", { class: "dd-inks" });
  const sizes = h("div", { class: "dd-sizes" });
  const paintTools = () => {
    [...inks.children].forEach((b, i) => b.classList.toggle("on", !erasing && INKS[i] === ink));
    sizes.replaceChildren(...SIZES.map((s, i) => h("button", { type: "button", class: "dd-size" + (s === size ? " on" : ""), "aria-label": `Pen size ${s}`, onclick: () => { size = s; feel.tick(); paintTools(); } }, h("i", { style: { width: s / 2.4 + 4 + "px", height: s / 2.4 + 4 + "px" } }))),
      h("button", { type: "button", class: "dd-tool" + (erasing ? " on" : ""), onclick: () => { erasing = !erasing; feel.tick(); paintTools(); } }, "rub"),
      h("button", { type: "button", class: "dd-tool", onclick: () => { if (!strokes.length) return; strokes.pop(); redraw(g, strokes); ctx.send({ t: "ddd", k: "u" }); feel.tick(); } }, "undo"),
      h("button", { type: "button", class: "dd-tool", onclick: () => { strokes.length = 0; redraw(g, strokes); ctx.send({ t: "ddd", k: "x" }); feel.thunk(); } }, "clear"));
  };
  // the crayon box: one crayon per ink, the chosen one pops up
  inks.append(...INKS.map((c) => { const b = h("button", { type: "button", class: "dd-ink", style: { "--ink": c }, "aria-label": "Colour", onclick: () => { ink = c; erasing = false; feel.tick(); paintTools(); } }); b.append(crayonEl(c, 110, 26, { up: true })); return b; }));
  const box = h("div", { class: "dd-cbox" }, inks, h("div", { class: "dd-cfront" }, h("b", {}, "DOODLE DUEL"), h("small", {}, " · 9 CRAYONS")));
  paintTools();
  ctx.screen(h("div", { class: "dd-p dd-pdraw" }, page(
    h("div", { class: "dd-ptop" }, h("div", { class: "dd-pword" }, h("small", {}, "Draw this:"), h("b", {}, m.word)), ring(m.ms, ctx)), pad, fb, box, sizes)));
  g = fitCanvas(cv);
  const ro = new ResizeObserver(() => { g = fitCanvas(cv); redraw(g, strokes); });
  ro.observe(cv);

  // stream points in small batches so the TV keeps up with the finger
  let cur = null, sent = 0, flushT = 0;
  const flush = () => {
    flushT = 0;
    if (!cur || sent >= cur.p.length) return;
    ctx.send({ t: "ddd", k: "m", p: cur.p.slice(sent) });
    sent = cur.p.length;
  };
  const at = (e) => { const r = cv.getBoundingClientRect(); return [Math.round(((e.clientX - r.left) / r.width) * BOX_W), Math.round(((e.clientY - r.top) / r.height) * BOX_H)]; };
  cv.addEventListener("pointerdown", (e) => {
    e.preventDefault();
    cv.setPointerCapture(e.pointerId);
    const [x, y] = at(e);
    cur = { c: erasing ? PAPER : ink, w: erasing ? Math.max(size, 30) : size, p: [x, y] };
    strokes.push(cur);
    drawStroke(g, cur);
    ctx.send({ t: "ddd", k: "s", c: cur.c, w: cur.w, p: [x, y] });
    sent = 2;
  });
  cv.addEventListener("pointermove", (e) => {
    if (!cur) return;
    e.preventDefault();
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    const from = cur.p.length;
    for (const ev of evs) { const [x, y] = at(ev); const n = cur.p.length; if (Math.abs(x - cur.p[n - 2]) + Math.abs(y - cur.p[n - 1]) >= 3) cur.p.push(x, y); }
    if (cur.p.length > from) drawTail(g, cur, from);
    if (!flushT) flushT = setTimeout(flush, 45);
  });
  const up = () => { if (!cur) return; clearTimeout(flushT); flushT = 0; flush(); if (cur.p.length === 2) cur.p.push(cur.p[0] + 1, cur.p[1]); cur = null; };
  cv.addEventListener("pointerup", up);
  cv.addEventListener("pointercancel", up);
  // a phone that reconnects mid-round sends the whole drawing again
  ctx.send({ t: "ddd", k: "all", s: [] });
  guessUi = { fb: (x) => { feel.good(); fb.textContent = x.text; fb.classList.remove("pop"); void fb.offsetWidth; fb.classList.add("pop"); } };
}

function guess(m, ctx) {
  feel.tick();
  const input = h("input", { class: "dd-gin", maxlength: 40, autocomplete: "off", autocapitalize: "off", spellcheck: "false", placeholder: "write it here…", "aria-label": "Your guess" });
  const fb = h("p", { class: "dd-gfb", "aria-live": "polite" });
  const mine = h("div", { class: "dd-mine" });
  const maskEl = h("div", { class: "dd-pmask" }, m.mask);
  const note = h("div", { class: "dd-pnote" }, h("div", { class: "dd-pnwho" }, "Your guess"), input);
  const form = h("form", { class: "dd-gform", onsubmit: (e) => {
    e.preventDefault();
    const v = input.value.trim();
    if (!v) return;
    ctx.send({ t: "ddg", text: v });
    feel.thunk();
    input.value = "";
    input.focus();
  } }, note, h("button", { class: "c3p-btn gold big", type: "submit" }, "Stick it"));
  ctx.screen(h("div", { class: "dd-p dd-pguess" }, clockBar(m.ms, ctx), h("div", { class: "dd-plbl" }, `${String(m.artist || "").toUpperCase()} IS DRAWING`),
    maskEl, form, fb, mine, h("p", { class: "explain center small" }, "Watch the TV and guess as often as you like.")));
  input.focus();
  guessUi = { mask: maskEl, fb: (x) => {
    if (x.close) { feel.good(); fb.textContent = `"${x.text}" is close!`; fb.className = "dd-gfb close"; }
    else { feel.bad(); fb.textContent = `Not "${x.text}"`; fb.className = "dd-gfb"; }
    mine.prepend(h("span", { class: x.close ? "close" : "" }, x.text));
    while (mine.children.length > 8) mine.lastChild.remove();
  } };
}
