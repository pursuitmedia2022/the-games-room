// Spectrum phone screens (Kevin 2026-12-12; "Paint Tins" look 2026-12-25): the clue giver picks a tin of paint and types
// clues; everyone else slides their chip over the board. Held upright the board stands on its end so the tins are twice the
// size. spectrum(m, ctx) handles every { t: "sp", step }.
import { h, countdown } from "../lib/util.js";
import { feel } from "./kit.js";
import { board, clueProblem, css, label, COLS, ROWS } from "../lib/spectrum.js";
import { pic, loadPaint, paint, fitWords } from "../lib/sppaint.js";

function clockBar(ms, ctx) {
  if (!ms) return null;
  const fill = h("div");
  const bar = h("div", { class: "timer" }, fill);
  ctx.clock(countdown(ms, (l) => { fill.style.width = (l / ms) * 100 + "%"; bar.classList.toggle("low", l / ms < 0.25); }, () => {}));
  return bar;
}
/** A tin of paint in a colour, with the square's name on its label. */
function tin(hex, name, cls = "") {
  const cv = h("canvas", { "aria-hidden": "true" });
  loadPaint(["tin"]).then(() => { const p = paint("tin", hex); if (p) { cv.width = p.width; cv.height = p.height; cv.getContext("2d").drawImage(p, 0, 0); } });
  return h("div", { class: "sp-tin " + cls, style: { "--c": hex } }, h("i", { class: "sp-tin-c" }), h("img", { src: "/brand/spectrum/film/tin-b.webp", alt: "" }), cv, name ? h("b", {}, name) : null);
}
/** A clue on a swipe of white paint, as on the TV. */
function swipe(text) {
  const el = h("div", { class: "sp-swipe" }, text);
  requestAnimationFrame(() => fitWords(el, text, 32, 11, 44));
  return el;
}
const kicker = (t) => h("div", { class: "sp-plbl" }, t);
let sizer = null;

export function spectrum(m, ctx) {
  document.body.classList.add("on-felt");
  document.body.dataset.felt = "lk-paint";
  document.body.classList.toggle("sp-placing", m.step === "place");
  if (sizer) { window.removeEventListener("resize", sizer); sizer = null; }
  if (m.step === "pick") return pick(m, ctx);
  if (m.step === "clue") return clue(m, ctx);
  if (m.step === "place") return place(m, ctx);
  if (m.step === "res") return result(m, ctx);
  // while everyone waits, the board and its tins can load
  pic("tall"); pic("tins");
  waiting(ctx, m.text || "Watch the TV.", m.hex, m.lbl);
}

function waiting(ctx, text, hex, name) {
  ctx.screen(h("div", { class: "wait sp-w" }, hex ? tin(hex, name) : h("span", { class: "sp-me" }, ctx.icon()), h("p", { class: "wait-text" }, text)));
}

function result(m, ctx) {
  if (m.pts) feel.good(); else feel.bad();
  const cv = h("canvas", { class: "sp-burst", "aria-hidden": "true" });
  loadPaint(["splat1-5"]).then(() => { const p = paint("splat1-5", m.hex); if (p) { cv.width = p.width; cv.height = p.height; cv.getContext("2d").drawImage(p, 0, 0); } });
  ctx.screen(h("div", { class: "sp-p sp-res" }, kicker("THE COLOUR WAS"), h("div", { class: "sp-sq" }, m.square),
    h("div", { class: "sp-hit" }, cv, h("b", {}, m.pts ? `+${m.pts}` : "0")),
    m.what ? h("p", { class: "sp-what" }, m.what) : null,
    h("div", { class: "sp-tag" }, `Score ${Number(m.score || 0).toLocaleString()}`)));
}

function pick(m, ctx) {
  feel.good();
  let done = false;
  ctx.screen(h("div", { class: "sp-p" }, clockBar(m.ms, ctx), kicker("YOUR CLUE"),
    h("p", { class: "sp-note" }, "Pick a tin. Only you can see these."),
    h("div", { class: "sp-picks" }, m.opts.map((o, i) => h("button", { type: "button", class: "sp-pick", "aria-label": o.lbl, onclick: () => {
      if (done) return; done = true; feel.thunk(); ctx.send({ t: "spk", id: m.id, i });
      waiting(ctx, "Nice. Now think of a clue…", o.hex, o.lbl);
    } }, tin(o.hex, o.lbl))))));
}

function clue(m, ctx) {
  feel.good();
  const input = h("input", { class: "name-input sp-in", maxlength: 40, autocomplete: "off", autocapitalize: "words", placeholder: m.words === 1 ? "One word" : "Up to three words", "aria-label": "Your clue" });
  const err = h("p", { class: "sp-err", "aria-live": "polite" });
  let sent = false;
  const go = (text) => {
    if (sent) return;
    if (text) { const why = clueProblem(text, m.words); if (why) { err.textContent = why; feel.bad(); input.focus(); return; } }
    sent = true; feel.thunk();
    ctx.send({ t: "spc", id: m.id, text });
    waiting(ctx, text ? `Clue sent: ${text}` : "No second clue. Everyone keeps their chip.", m.hex, m.lbl);
  };
  ctx.screen(h("form", { class: "sp-p sp-give", onsubmit: (e) => { e.preventDefault(); go(input.value.trim()); } }, clockBar(m.ms, ctx),
    kicker(m.second ? "SECOND CLUE" : "YOUR CLUE"),
    tin(m.hex, m.lbl, "mid"),
    m.second ? h("p", { class: "sp-note" }, "You said ", h("b", {}, m.first), ". Look where the chips are, then help them out.") : null,
    input, err,
    h("div", { class: "sp-pbtns" }, h("button", { class: "c3p-btn gold", type: "submit" }, "Give clue"),
      m.second ? h("button", { class: "c3p-btn line", type: "button", onclick: () => go("") }, "No second clue") : null),
    m.second ? null : h("p", { class: "sp-note small" }, "No plain colour names, nothing in the room, no letters or numbers.")));
  setTimeout(() => input.focus(), 60);
}

function place(m, ctx) {
  feel.good();
  const prev = m.prev, upright = () => innerHeight > innerWidth;
  let cur = prev ? prev.slice() : null, sent = false, b = null, tall = null;
  const spot = h("div", { class: "sp-spot" });
  const loupe = h("div", { class: "sp-loupe", hidden: true });
  const lockBtn = h("button", { type: "button", class: "c3p-btn gold sp-lock", disabled: true, onclick: () => send(false) });
  const keepBtn = prev ? h("button", { type: "button", class: "c3p-btn line sp-lock", onclick: () => send(true) }, "Keep it ×2") : null;
  const paintBtns = () => {
    const same = !!(prev && cur && cur[0] === prev[0] && cur[1] === prev[1]);
    lockBtn.disabled = !cur || same;
    lockBtn.textContent = prev ? "Move here" : cur ? "Lock in" : "Find your tin";
    keepBtn?.classList.toggle("gold", same); keepBtn?.classList.toggle("line", !same);
    lockBtn.classList.toggle("gold", !same); lockBtn.classList.toggle("line", same);
  };
  const show = (rc) => { cur = rc; b.chip("me", rc[0], rc[1], h("span", { class: "sp-mychip" }, ctx.icon())); paintBtns(); };
  const touch = (e) => {
    const rc = b.at(e.clientX, e.clientY), box = b.el.getBoundingClientRect(), R = 52;
    show(rc);
    loupe.hidden = false;
    loupe.style.background = css(...rc);
    loupe.textContent = label(...rc);
    // above the finger, or beside it near the top of the board, so it never covers the clue
    const over = e.clientY - 2 * R - 34 >= box.top - 4, x = over ? e.clientX : e.clientX + (e.clientX > innerWidth / 2 ? -1 : 1) * (R + 44);
    loupe.classList.toggle("side", !over);
    loupe.style.left = Math.max(6, Math.min(innerWidth - 2 * R - 6, x - R)) + "px";
    loupe.style.top = Math.max(box.top - 4, over ? e.clientY - 2 * R - 34 : e.clientY - R) + "px";
  };
  /** The board, on its end for an upright phone. Turning the phone lays it out again. */
  const build = () => {
    tall = upright();
    b = board({ labels: false, cls: "ph", tall });
    if (prev) b.chip("ghost", prev[0], prev[1], h("span", { class: "sp-mychip ghost" }));
    if (cur) show(cur);
    let down = false, last = "";
    b.grid.addEventListener("pointerdown", (e) => { if (sent) return; down = true; b.grid.setPointerCapture(e.pointerId); touch(e); feel.tick(); });
    b.grid.addEventListener("pointermove", (e) => { if (!down || sent) return; touch(e); const k = cur.join(); if (k !== last) { last = k; feel.tick(); } });
    const up = () => { down = false; loupe.hidden = true; };
    b.grid.addEventListener("pointerup", up); b.grid.addEventListener("pointercancel", up);
    spot.replaceChildren(b.el);
  };
  function send(keep) {
    if (sent || (!cur && !keep)) return;
    sent = true; feel.thunk();
    const rc = keep ? prev : cur;
    ctx.send({ t: "spl", id: m.id, r: rc[0], c: rc[1], keep: !!keep || !!(prev && rc[0] === prev[0] && rc[1] === prev[1]) });
    waiting(ctx, keep ? "Kept. Double or nothing!" : "Locked in. Eyes on the TV.", css(...rc), label(...rc));
  }
  const foot = h("div", { class: "sp-pfoot" }, lockBtn, keepBtn);
  const fit = () => {
    if (tall !== upright()) build();
    const [across, down] = tall ? [ROWS, COLS] : [COLS, ROWS];
    // sideways the clue and the buttons sit beside the board; upright they are above and below it
    const side = tall ? 0 : 230, w = document.documentElement.clientWidth - 2 * (tall ? 22 : 16) - side;
    const room = tall ? innerHeight - spot.getBoundingClientRect().top - foot.offsetHeight - 40 : innerHeight - 36;
    b.el.style.setProperty("--cs", Math.max(9, Math.floor(Math.min(w / (across + .4), room / (down + .4)) * 2) / 2) + "px");
  };
  sizer = fit; window.addEventListener("resize", fit);
  build(); paintBtns();
  ctx.screen(h("div", { class: "sp-p sp-place" }, clockBar(m.ms, ctx),
    h("div", { class: "sp-phead" }, swipe(m.clue), m.clue2 ? h("div", { class: "sp-tag" }, "then: " + m.clue2) : null),
    spot, loupe, foot));
  fit(); requestAnimationFrame(fit);
}
