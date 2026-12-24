// Spectrum phone screens (Kevin 2026-12-12): the clue giver picks a colour and types clues; everyone else drags
// their chip onto the board (turn the phone sideways for bigger squares). spectrum(m, ctx) handles every { t: "sp", step }.
import { h, countdown } from "../lib/util.js";
import { feel } from "./kit.js";
import { board, clueProblem, css, label, COLS, ROWS } from "../lib/spectrum.js";

function clockBar(ms, ctx) {
  if (!ms) return null;
  const fill = h("div");
  const bar = h("div", { class: "timer" }, fill);
  ctx.clock(countdown(ms, (l) => { fill.style.width = (l / ms) * 100 + "%"; bar.classList.toggle("low", l / ms < 0.25); }, () => {}));
  return bar;
}
const swatch = (hex, lbl, cls = "") => h("div", { class: "sp-pswatch " + cls, style: { background: hex } }, lbl ? h("b", {}, lbl) : null);
let sizer = null;

export function spectrum(m, ctx) {
  document.body.classList.remove("on-felt");
  document.body.classList.toggle("sp-placing", m.step === "place");
  if (sizer) { window.removeEventListener("resize", sizer); sizer = null; }
  if (m.step === "pick") return pick(m, ctx);
  if (m.step === "clue") return clue(m, ctx);
  if (m.step === "place") return place(m, ctx);
  if (m.step === "res") {
    if (m.pts) feel.good(); else feel.bad();
    return ctx.screen(h("div", { class: "pk-result " + (m.pts ? "ok" : "no") }, h("div", { class: "sp-plbl" }, "THE COLOUR WAS"),
      swatch(m.hex, m.square, "big"), h("div", { class: "pk-res-big" }, m.pts ? `+${m.pts}` : "0"),
      h("div", { class: "pk-res-score" }, `Score ${Number(m.score || 0).toLocaleString()}`)));
  }
  ctx.screen(h("div", { class: "wait" }, h("div", { class: "sp-plbl" }, "SPECTRUM"), m.hex ? swatch(m.hex, m.lbl, "mine") : null, h("p", { class: "wait-text" }, m.text || "Watch the TV.")));
}

function pick(m, ctx) {
  feel.good();
  let done = false;
  ctx.screen(h("div", { class: "sp-p" }, clockBar(m.ms, ctx), h("div", { class: "sp-plbl" }, "YOUR CLUE"),
    h("p", { class: "explain center" }, "Pick one colour. Only you can see these."),
    h("div", { class: "sp-picks" }, m.opts.map((o, i) => h("button", { type: "button", class: "sp-pick", style: { background: o.hex }, "aria-label": o.lbl, onclick: () => {
      if (done) return; done = true; feel.thunk(); ctx.send({ t: "spk", id: m.id, i });
      ctx.screen(h("div", { class: "wait" }, swatch(o.hex, o.lbl, "mine"), h("p", { class: "wait-text" }, "Nice. Now think of a clue…")));
    } }, h("b", {}, o.lbl))))));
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
    ctx.screen(h("div", { class: "wait" }, swatch(m.hex, m.lbl, "mine"), h("p", { class: "wait-text" }, text ? `Clue sent: ${text}` : "No second clue. Everyone keeps their chip.")));
  };
  ctx.screen(h("form", { class: "sp-p", onsubmit: (e) => { e.preventDefault(); go(input.value.trim()); } }, clockBar(m.ms, ctx),
    h("div", { class: "sp-plbl" }, m.second ? "SECOND CLUE" : "YOUR CLUE"),
    swatch(m.hex, m.lbl, "mine"),
    m.second ? h("p", { class: "explain center" }, `Your first clue was "${m.first}". Look at the chips on the TV, then help them in up to three words.`) : null,
    input, err,
    h("p", { class: "explain small" }, "No plain colour names (red, blue…), nothing in the room, no letters or numbers."),
    h("div", { class: "sp-pbtns" }, h("button", { class: "c3p-btn gold big", type: "submit" }, "Give clue"),
      m.second ? h("button", { class: "c3p-btn line", type: "button", onclick: () => go("") }, "No second clue") : null)));
  setTimeout(() => input.focus(), 60);
}

function place(m, ctx) {
  feel.good();
  const b = board({ labels: false, cls: "ph" });
  const prev = m.prev;
  let cur = prev ? prev.slice() : null, sent = false;
  const me = h("span", { class: "sp-mychip" }, ctx.icon());
  const ghost = prev ? h("span", { class: "sp-mychip ghost" }) : null;
  if (prev) b.chip("ghost", prev[0], prev[1], ghost);
  const loupe = h("div", { class: "sp-loupe", hidden: true });
  const lockBtn = h("button", { type: "button", class: "c3p-btn gold sp-lock", disabled: !cur, onclick: () => send(false) }, prev ? "Move here" : "Lock in");
  const keepBtn = prev ? h("button", { type: "button", class: "c3p-btn line sp-lock", onclick: () => send(true) }, "Keep it · ×2") : null;
  const where = h("div", { class: "sp-where" }, cur ? label(...cur) : "Tap a square");
  const show = (rc) => {
    cur = rc; b.chip("me", rc[0], rc[1], me);
    where.textContent = label(...rc); where.style.setProperty("--sw", css(...rc));
    lockBtn.disabled = false;
    if (prev) { const same = rc[0] === prev[0] && rc[1] === prev[1]; lockBtn.disabled = same; keepBtn.classList.toggle("gold", same); keepBtn.classList.toggle("line", !same); }
  };
  if (cur) show(cur);
  const touch = (e) => {
    const rc = b.at(e.clientX, e.clientY);
    show(rc);
    loupe.hidden = false;
    loupe.style.background = css(...rc);
    loupe.textContent = label(...rc);
    const wr = b.el.getBoundingClientRect();
    loupe.style.left = Math.max(6, Math.min(innerWidth - 96, e.clientX - 45)) + "px";
    loupe.style.top = Math.max(4, e.clientY - 110 - 0 * wr.top) + "px";
  };
  let down = false, last = "";
  b.grid.style.touchAction = "none";
  b.grid.addEventListener("pointerdown", (e) => { if (sent) return; down = true; b.grid.setPointerCapture(e.pointerId); touch(e); feel.tick(); });
  b.grid.addEventListener("pointermove", (e) => { if (!down || sent) return; touch(e); const k = cur.join(); if (k !== last) { last = k; feel.tick(); } });
  const up = () => { down = false; loupe.hidden = true; };
  b.grid.addEventListener("pointerup", up); b.grid.addEventListener("pointercancel", up);
  function send(keep) {
    if (sent || (!cur && !keep)) return;
    sent = true; feel.thunk();
    const rc = keep ? prev : cur;
    ctx.send({ t: "spl", id: m.id, r: rc[0], c: rc[1], keep: !!keep || !!(prev && rc[0] === prev[0] && rc[1] === prev[1]) });
    ctx.screen(h("div", { class: "wait" }, swatch(css(...rc), label(...rc), "mine"), h("p", { class: "wait-text" }, keep ? "Kept. Double or nothing!" : "Locked in. Eyes on the TV.")));
  }
  const fit = () => {
    // fit the board between its own top and the lock button row, and inside the screen's width (1px gaps)
    const top = b.el.getBoundingClientRect().top;
    const w = Math.min(innerWidth, document.documentElement.clientWidth) - (innerHeight > innerWidth ? 52 : 28), hh = innerHeight - top - 84;
    const cs = Math.max(8, Math.floor(Math.min((w - (COLS - 1)) / COLS, (hh - (ROWS - 1)) / ROWS)));
    b.el.style.setProperty("--cs", cs + "px");
  };
  sizer = fit; window.addEventListener("resize", fit);
  ctx.screen(h("div", { class: "sp-p sp-place" }, clockBar(m.ms, ctx),
    h("div", { class: "sp-phead" }, h("span", { class: "sp-plbl" }, "THE CLUE"), h("b", { class: "sp-pclue" }, m.clue), m.clue2 ? h("span", { class: "sp-pclue2" }, "then: " + m.clue2) : null),
    b.el, loupe,
    h("div", { class: "sp-pfoot" }, where, keepBtn, lockBtn),
    innerHeight > innerWidth ? h("p", { class: "explain small center sp-turn" }, "Turn your phone sideways for bigger squares.") : null));
  fit(); requestAnimationFrame(fit);
}
