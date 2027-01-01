// Final Reel on the phones: they match the TV (Kevin 2026-12-23). The TV sends what's on its screen as { t: "fr" } messages and
// this draws the very same board, chips, die, buttons and question, sized for a phone (css/reel-ny.css). On your turn the
// buttons are live; the rest of the time the board follows along. m = { me, turn, need, die, pl: [{ n, c, k, pos, pc }], step, id }:
//   roll (your throw), way (ways: [left, right] spaces), q (question), res (right or wrong + Next),
//   see (watching: text, or roll: 1-6 / ways / mv: { dir, n } / cat, jewel + sub while something is moving on the TV)
import { h } from "../lib/util.js";
import { CATS } from "../data/reel.js";
import { NSP, spacePic, diePic, catPic, miniJewels, spaceLabel } from "../lib/reelboard.js";
import { stageHtml, stageBoard, loadStage, answerHtml, pillHtml, archHtml, TICK, CROSS } from "../lib/reelstage.js";
import { mural, MURALS } from "../lib/reelmural.js";
import { playerChipSvg } from "../lib/chips.js";
import { feel, drag, runClock, shakeToRoll } from "./kit.js";

const has = (p, id) => p.pc.includes(id);
let V = null;            // the board on screen: { el, key, st (lib/reelstage.js), toks, ctrl, eye, msg, box, throwIt }
let mover = null, stopShake = null;

export function reel(m, ctx) {
  if (stopShake) { stopShake(); stopShake = null; }
  if (mover) { clearInterval(mover); mover = null; }
  const send = (value) => { if (stopShake) { stopShake(); stopShake = null; } ctx.send({ t: "answer", id: m.id, value }); };
  if (m.step === "q") { V = null; question(m, ctx, send); return; }
  if (m.step === "res") { V = null; result(m, ctx, send); return; }
  board(m, ctx, send);
}

/* ---------- you, in your arch, with your jewels ---------- */
const arch = (p, on) => h("div", { class: "ny-arch" + (on ? " in" : ""), html: archHtml(playerChipSvg(p.c, p.k)) });
function badge(m) {
  const p = m.pl[m.me], mine = m.turn === m.me;
  return h("div", { class: "rp-who" }, arch(p, mine),
    h("div", { class: "ny-title" }, h("span", {}, mine ? "Your go" : `${m.pl[m.turn].n}\u2019s go`), h("b", {}, p.n)),
    h("span", { class: "ny-js", "aria-label": `${p.pc.length} of ${m.need} jewels`, html: miniJewels((id) => has(p, id)) }));
}

/* ---------- the board ---------- */
function build(m, ctx) {
  loadStage();
  const holder = h("div", { class: "rp-board", html: stageHtml(m.pl.map((p) => playerChipSvg(p.c, p.k)), m.die) });
  const top = h("div", { class: "rp-top" }), ctrl = h("div", { class: "rp-ctrl" });
  const el = h("div", { class: "rp-play" }, top, holder, ctrl);
  const st = stageBoard(holder);
  V = { el, key: keyOf(m), st, sq: st.sq, toks: [...holder.querySelectorAll(".ny-tok")], top, ctrl, box: st.box };
  ctx.screen(el);
}
const keyOf = (m) => m.pl.map((p) => p.n + p.c + p.k).join("|");
function board(m, ctx, send) {
  if (!V || !V.el.isConnected || V.key !== keyOf(m)) build(m, ctx);
  const p = m.pl[m.turn], mine = m.turn === m.me;
  V.top.replaceChildren(badge(m));
  V.st.fill((id) => has(p, id));
  const place = (pos, hop) => V.st.place(V.toks.map((el, i) => ({ el, pos: i === m.turn ? pos : m.pl[i].pos })), m.turn, hop);
  place(p.pos);
  if (!m.jewel) V.st.drop(false);
  V.st.light();
  V.sq.onclick = null;
  if (m.roll) {
    feel.whoosh(); V.st.throw(m.roll, m.pat);
    setTimeout(() => feel.thunk(), 1250);
    V.ctrl.replaceChildren();
    return;
  }
  V.st.face(m.die);
  V.st.light(...(m.ways || []));

  if (m.mv) {                       // the piece hops round one space at a time, in step with the TV
    let pos = p.pos, n = 0;
    V.ctrl.replaceChildren();
    mover = setInterval(() => {
      pos = (pos + m.mv.dir + NSP) % NSP; place(pos, true); feel.tick();
      if (++n >= m.mv.n) { clearInterval(mover); mover = null; }
    }, 230);
    return;
  }
  if (m.step === "roll") {
    let done = false;
    const go = () => { if (done) return; done = true; V.box.style.transform = ""; btn.disabled = true; send("roll"); };
    const btn = h("button", { type: "button", class: "ny-pill big rp-roll", "aria-label": "Roll the die", html: pillHtml(diePic(), "Roll"), onclick: () => { feel.tap(); go(); } });
    // The die itself can be thrown too: flick it, tap it or shake the phone.
    if (!V.box.dataset.drag) {
      V.box.dataset.drag = "1";
      drag(V.box, {
        move: (dx, dy) => { if (V.throwIt) V.box.style.transform = `translate(${dx}px, ${dy}px)`; },
        end: (dx, dy, vx, vy, e, cancel) => { V.box.style.transform = ""; if (V.throwIt && !cancel && (Math.hypot(dx, dy) > 45 || Math.hypot(vx, vy) > 0.5)) V.throwIt(); },
        tap: () => V.throwIt && V.throwIt(),
      });
    }
    V.throwIt = () => { V.throwIt = null; go(); };
    stopShake = shakeToRoll(go);
    V.ctrl.replaceChildren(btn, h("p", { class: "rp-hint" }, "Or flick the die, or shake your phone"));
    return;
  }
  V.throwIt = null;
  if (m.step === "way") {
    let done = false;
    const go = (i) => { if (done) return; done = true; feel.thunk(); V.ctrl.querySelectorAll("button").forEach((b) => (b.disabled = true)); send(i); };
    V.ctrl.replaceChildren(...m.ways.map((i) => h("button", { type: "button", class: "ny-pill way rp-way", "data-i": i, html: pillHtml(spacePic(i), spaceLabel(i)), onclick: () => go(i) })));
    // Tapping the lit space on the board works too, as it does on the TV.
    V.sq.onclick = (e) => { const s = e.target.closest(".sp.hl"); if (s) go(+s.dataset.i); };
    return;
  }
  const k = CATS.findIndex((c) => c.id === m.cat);
  if (m.jewel && k >= 0) V.st.jewel(k); // the jewel fills the middle, as it does on the TV
  const full = p.pc.length >= m.need && !m.cat ? "Land on any jewel for the final question" : "";
  V.ctrl.replaceChildren(...[k >= 0 ? h("div", { class: "rp-cat", html: catPic(m.cat, m.jewel) }, CATS[k].short) : null,
    m.sub || m.text ? h("p", { class: "rp-say" }, m.sub || m.text) : null, full ? h("p", { class: "rp-hint" }, full) : null].filter(Boolean));
}

const head = (m, small, large, end) => h("div", { class: "ny-qhead" }, h("div", { class: "ny-qh" }, arch(m.pl[m.me], true), h("div", { class: "ny-title" }, h("span", {}, small), h("b", { class: large.length > 8 ? "long" : "" }, large))), end);

/* ---------- the question: the same top, question and four answers as the TV ---------- */
function question(m, ctx, send) {
  let done = false;
  const list = h("div", { class: "ny-answers rp-answers" }, m.options.map((o, i) => { const b = h("button", { type: "button", class: "ny-ans rp-ans" + (o.length > 30 ? " long" : ""), html: answerHtml(i, ""), onclick: (e) => {
    if (done) return; done = true; feel.tap();
    e.currentTarget.classList.add("on"); list.classList.add("locked"); send(o);
  } }); b.querySelector(".t").textContent = o; return b; }));
  let clock = null;
  if (m.ms) {
    clock = h("div", { class: "ny-clock", html: '<svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle class="t" cx="60" cy="60" r="52" pathLength="1"/></svg><b></b>' });
    const ring = clock.querySelector(".t"), num = clock.querySelector("b");
    ctx.clock(runClock(m.ms, (f) => { ring.style.strokeDashoffset = 1 - f; const s = Math.ceil((f * m.ms) / 1000); if (num.textContent !== String(s)) { num.textContent = s; clock.classList.toggle("low", s <= 5); if (s <= 5 && s > 0 && !done) feel.tick(); } }));
  }
  const top = m.jewel ? h("div", { class: "rp-pic" }) : null; // the same picture as on the TV
  ctx.screen(h("div", { class: "rp-play rp-q" }, top, head(m, m.small, (CATS.find((c) => c.id === m.cat) || CATS[0]).short, clock), h("p", { class: "ny-qt" + (m.q.length > 95 ? " long" : "") }, m.q), list));
  if (top) mural(top, MURALS[m.pic || 0], Math.max(0, CATS.findIndex((c) => c.id === m.cat)));
}

/* ---------- the reveal ---------- */
function result(m, ctx, send) {
  m.ok ? feel.good() : feel.bad();
  const next = h("button", { type: "button", class: "ny-pill next rp-next", html: pillHtml(m.ok ? diePic() : playerChipSvg(...((p) => [p.c, p.k])(m.pl[(m.turn + 1) % m.pl.length])), "") , onclick: () => { feel.tap(); next.disabled = true; send("next"); } });
  next.querySelector(".l").textContent = m.next;
  ctx.screen(h("div", { class: "rp-play rp-q rp-res" }, head(m, (m.ok ? "Well done, " : m.said.startsWith("Time") ? "Too slow, " : "Bad luck, ") + m.pl[m.me].n, m.ok ? "Correct" : "Not quite", h("div", { class: "ny-mark " + (m.ok ? "ok" : "bad"), html: m.ok ? TICK : CROSS })),
    h("p", { class: "ny-qt" + (m.q.length > 95 ? " long" : "") }, m.q), h("div", { class: "ny-ans ok" }, h("span", { class: "t", style: { "padding-left": ".6em" } }, m.ans), h("span", { class: "r", html: TICK })),
    m.title ? h("p", { class: "ny-full" }, m.title + (m.sub ? " " + m.sub : "")) : null, next));
}
