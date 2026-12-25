// Motive on the phone: pick a room, question a suspect, your secret notebook, a theory or an accusation, and the torch.
// The TV (games/table/motive.js) sends { step, ... } either as an ask (m.id is set, answered with ctx.answer) or as { t: "mo" }.
import { h } from "../lib/util.js";
import { BY, ROOMS, QUESTIONS, person, tile, tilePic, caseBoard, src } from "../lib/motivecast.js";
import { feel, runClock } from "./kit.js";

const wear = () => { document.body.classList.add("on-felt"); document.body.dataset.felt = "wine"; };
const btn = (text, on, cls = "") => h("button", { type: "button", class: "mp-btn " + cls, onclick: on }, text);
const big = (t, cls = "") => h("h2", { class: "mp-big " + cls }, t), note = (t) => h("p", { class: "mp-note" }, t);
function bar(m, ctx) { if (!m.ms) return null; const f = h("i"), e = h("div", { class: "mp-bar" }, f); ctx.clock(runClock(m.ms, (k) => { f.style.transform = `scaleX(${k})`; e.classList.toggle("low", k < .25); })); return e; }
let torch = null; // the torch screen, while it is up

export function motive(m, ctx) {
  wear();
  if (m.step === "found") { torch?.found(m); return; }
  if (m.step === "torch") { if (torch?.el.isConnected) return torch.set(m); torch = beam(ctx); ctx.screen(torch.el); return torch.set(m); }
  torch?.off(); torch = null;
  let done = false; const send = (v) => { if (done) return; done = true; feel.thunk(); ctx.answer(m.id, v); };
  const page = (...k) => ctx.screen(h("div", { class: `mp st-${m.step}` }, bar(m, ctx), ...k));
  const book = (fresh) => h("div", { class: "mp-book" }, h("div", { class: "mp-lbl" }, "Your notebook"), caseBoard({ known: m.nb, fresh, cls: "small" }));

  if (m.step === "move") {
    let step = 0; const rooms = new Map(m.rooms.map((r) => [r.id, r.sus]));
    const grid = h("div", { class: "mp-hotel" }, ROOMS.map((r) => { const open = rooms.has(r.id); return h("button", { type: "button", class: "mp-room" + (open ? "" : " dark"), disabled: !open || null, "aria-label": r.name + (open ? "" : ", dark"), onclick: () => send(r.id) }, h("img", { class: "bg", src: src("t-" + r.id), alt: "" }), h("span", { class: "in" }, (rooms.get(r.id) || []).map((s) => tilePic(s))), h("b", {}, r.name)); }));
    const draw = () => page(big("Where to?"), note("Go alone and you learn two things."), grid, h("div", { class: "mp-two" }, btn(step ? "Close notebook" : "Notebook", () => { step = step ? 0 : 1; feel.tick(); draw(); }), btn("I know who did it", () => { feel.tap(); trio(m, ctx, "Who did it?", "Accuse", (v) => send({ acc: v }), draw); }, "gold")), step ? book() : null);
    feel.buzz(); return draw();
  }
  if (m.step === "theory") { feel.buzz(); return trio(m, ctx, "Your theory", "Act it out", send); }
  if (m.step === "accuse") { feel.buzz(); return trio(m, ctx, "Dawn. Who did it?", "Accuse", send); }
  if (m.step === "ask") {
    feel.buzz(); let who = m.sus[0];
    const search = btn("Search the room", () => send({ search: true }), m.sus.length ? "" : "gold"), hint = m.crowd ? note(`${m.crowd} other${m.crowd > 1 ? "s" : ""} here, so you’ll learn one thing.`) : null;
    if (!m.sus.length) return page(big(BY[m.room].name), note("Nobody’s home."), h("div", { class: "mp-scene" }, h("img", { src: src("r-" + m.room), alt: "" })), search);
    const cast = h("div", { class: "mp-cast" + (m.sus.length > 1 ? " many" : "") }), name = h("div", { class: "mp-name" });
    const draw = () => { name.textContent = BY[who].name; cast.replaceChildren(h("img", { class: "bg", src: src("r-" + m.room), alt: "" }), person(who, 0, "mp-man")); faces.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.id === who))); };
    const faces = h("div", { class: "mp-faces" }, m.sus.length > 1 ? m.sus.map((s) => h("button", { type: "button", "data-id": s, "aria-label": BY[s].name, onclick: () => { who = s; feel.tick(); draw(); } }, tilePic(s))) : []);
    draw(); return page(m.sus.length > 1 ? faces : null, cast, name, hint, h("div", { class: "mp-btns" }, QUESTIONS.map(([q, t]) => btn(t, () => send({ who, q }))), search));
  }
  if (m.step === "fact") {
    m.ruled?.length ? feel.good() : feel.tap(); const man = m.who ? person(m.who, 0, "mp-man talk") : null; if (man) setTimeout(() => man.classList.remove("talk"), 2200);
    return page(big(m.line, "say"), m.who ? h("div", { class: "mp-name" }, BY[m.who].name) : null, man ? h("div", { class: "mp-cast short" }, man) : null,
      m.here ? h("div", { class: "mp-hit" }, h("img", { src: src("t-" + m.room), alt: "" }), h("b", {}, "It happened here!")) : null,
      m.ruled?.length ? h("div", { class: "mp-ruled" }, h("div", { class: "mp-lbl" }, m.old ? "You knew that already" : "Ruled out"), h("div", {}, m.ruled.map((id) => tile(id, { out: true, fresh: true })))) : null, book(m.ruled));
  }
  // waiting: the notebook is always there to study
  if (m.good) feel.good(); else if (m.bad) feel.bad();
  page(big(m.text, m.text.length > 46 ? "say" : ""), book());
}

/** One suspect, one weapon, one room. */
function trio(m, ctx, title, go, done, back = null) {
  const sel = {}, b = btn(go, () => done({ ...sel }), "gold"); b.disabled = true;
  ctx.screen(h("div", { class: "mp st-trio" }, bar(m, ctx), big(title), caseBoard({ known: m.nb, sel, cls: "small", pick: () => { feel.tick(); b.disabled = !(sel.s && sel.w && sel.r); } }), h("div", { class: back ? "mp-two" : "mp-btns" }, back ? btn("Not yet", back) : null, b)));
}

/** The torch: tilt the phone, or drag the light about. Sends { k: "beam", x, y } (0 to 1 across the TV). */
function beam(ctx) {
  let x = .5, y = .6, go = false, zero = null, raw = null, tilt = false, dead = false, sent = "", drag = null;
  const spot = h("i", { class: "mp-spot" }), pad = h("div", { class: "mp-pad" }, spot), top = h("div", { class: "mp-tt" }), got = h("div", { class: "mp-got" });
  const D = window.DeviceOrientationEvent, needs = D && typeof D.requestPermission === "function", ask = h("div", { class: "mp-btns" });
  const wrap = (d) => ((d + 540) % 360) - 180;
  const turn = (e) => { if (dead) return stop(); if (e.alpha == null || e.beta == null) return; raw = [e.alpha, e.beta]; if (!tilt) { tilt = true; buttons(); } if (!zero) zero = [...raw, x, y]; if (drag) return; x = Math.max(0, Math.min(1, zero[2] - wrap(raw[0] - zero[0]) / 46)); y = Math.max(0, Math.min(1, zero[3] - wrap(raw[1] - zero[1]) / 34)); paint(); };
  const stop = () => { dead = true; clearInterval(t); window.removeEventListener("deviceorientation", turn); };
  const paint = () => { spot.style.transform = `translate(${(x - .5) * pad.clientWidth * .74}px, ${(y - .5) * pad.clientHeight * .74}px)`; };
  const listen = () => window.addEventListener("deviceorientation", turn);
  const buttons = () => ask.replaceChildren(...(tilt ? [btn("Point at the middle of the TV, then tap", () => { x = .5; y = .5; zero = raw && [...raw, .5, .5]; feel.tap(); paint(); })] : needs ? [btn("Aim by tilting", () => D.requestPermission().then((s) => s === "granted" && listen()).catch(() => {}), "gold")] : []));
  const t = setInterval(() => { if (!el.isConnected && sent) return stop(); const k = `${x.toFixed(3)},${y.toFixed(3)}`; if (go && k !== sent) { sent = k; ctx.send({ t: "mo", k: "beam", x: +x.toFixed(3), y: +y.toFixed(3) }); } }, 60);
  pad.addEventListener("pointerdown", (e) => { drag = [e.clientX, e.clientY, x, y]; pad.setPointerCapture(e.pointerId); feel.tick(); });
  pad.addEventListener("pointermove", (e) => { if (!drag) return; x = Math.max(0, Math.min(1, drag[2] + (e.clientX - drag[0]) / pad.clientWidth * 1.25)); y = Math.max(0, Math.min(1, drag[3] + (e.clientY - drag[1]) / pad.clientHeight * 1.25)); paint(); });
  const up = () => { drag = null; if (raw) zero = [...raw, x, y]; }; pad.addEventListener("pointerup", up); pad.addEventListener("pointercancel", up);
  if (D && !needs) listen(); buttons();
  const el = h("div", { class: "mp mp-torch" }, top, pad, got, ask);
  return { el, off: stop,
    set(m) { go = !!m.go; el.classList.toggle("on", go); if (go) { feel.buzz(); sent = ""; } got.replaceChildren(); top.replaceChildren(big(m.wait || (m.face ? "Keep it on their face" : "Find the clues"), m.wait ? "say" : ""), note(m.wait ? "Hold it up and aim it at the TV." : m.face ? `Everybody together, until ${BY[m.face].name} cracks.` : "Hold the light still on whatever you find.")); },
    found(m) { feel.good(); got.replaceChildren(h("div", { class: "mp-ruled" }, h("div", { class: "mp-lbl" }, m.ruled.length ? "You found something. Ruled out" : "You found something, but you knew it all"), h("div", {}, m.ruled.map((id) => tile(id, { out: true, fresh: true }))))); } };
}
