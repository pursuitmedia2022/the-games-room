// Final Reel on the phones (Kevin 2026-12-23: match the TV). The TV sends what's on its screen as { t: "fr" } messages and this
// draws the very same board, chips, die, buttons and question, sized for a phone. On your turn the buttons are live; the rest
// of the time the board follows along. m = { me, turn, need, die, pl: [{ n, c, k, pos, pc }], step, id, ... }:
//   roll (your throw), way (ways: [left, right] spaces), q (question), res (right or wrong + Next),
//   see (watching: text, or roll: 1-6 / ways / mv: { dir, n } / cat + sub while something is moving on the TV)
import { h } from "../lib/util.js";
import { CATS } from "../data/reel.js";
import { SPACES, NSP, boardSvg, dieHtml, FACE_ROT, ivoryDie, wayChip, ringSvg, spaceLabel, placeChips, fillReel } from "../lib/reelboard.js";
import { playerChipSvg, answerChipSvg } from "../lib/chips.js";
import { feel, drag, runClock, shakeToRoll } from "./kit.js";

const cssCol = (c) => (c.startsWith("--") ? `var(${c})` : c);
const has = (p, id) => p.pc.includes(id);
let V = null;            // the board on screen: { el, key, toks, ctrl, eye, msg, box, die, spin, shown, throwIt }
let mover = null, stopShake = null;

export function reel(m, ctx) {
  if (stopShake) { stopShake(); stopShake = null; }
  if (mover) { clearInterval(mover); mover = null; }
  const send = (value) => { if (stopShake) { stopShake(); stopShake = null; } ctx.send({ t: "answer", id: m.id, value }); };
  if (m.step === "q") { V = null; question(m, ctx, send); return; }
  if (m.step === "res") { V = null; result(m, ctx, send); return; }
  board(m, ctx, send);
}

/* ---------- the badge: the same capsule as beside the TV's board ---------- */
function badge(m) {
  const p = m.pl[m.me], mine = m.turn === m.me, n = p.pc.length;
  return h("div", { class: "who rp-who" + (mine ? " in" : "") }, h("span", { class: "pchip", "aria-hidden": "true", html: playerChipSvg(p.c, p.k) }),
    h("span", { class: "rp-wtx" }, h("span", { class: "nm" }, p.n), h("span", { class: "rp-pts" }, n >= m.need ? "Final question" : (mine ? "Your turn · " : "") + `${n} of ${m.need}`)),
    h("span", { class: "rp-ring", html: ringSvg(Object.fromEntries(p.pc.map((id) => [id, 1]))) }));
}

/* ---------- the board ---------- */
function build(m, ctx) {
  const sq = h("div", { class: "fr-bsq", html: boardSvg() + '<div class="fr-btoks"></div>' + `<div class="rp-hub"><div class="rp-eye"></div>${dieHtml(m.die)}<div class="rp-msg"></div></div>` });
  const toks = m.pl.map((p) => h("div", { class: "fr-btok", html: playerChipSvg(p.c, p.k) }));
  sq.querySelector(".fr-btoks").append(...toks);
  const top = h("div", { class: "rp-top" }), ctrl = h("div", { class: "rp-ctrl" });
  const el = h("div", { class: "rp-play" }, top, h("div", { class: "rp-board" }, sq), ctrl);
  V = { el, key: keyOf(m), sq, toks, top, ctrl, eye: sq.querySelector(".rp-eye"), msg: sq.querySelector(".rp-msg"), box: sq.querySelector(".fr-dicebox"), die: sq.querySelector(".fr-die"), spin: 0, shown: m.die };
  ctx.screen(el);
}
const keyOf = (m) => m.pl.map((p) => p.n + p.c + p.k).join("|");
/** Turn the die to a face; throwing it tumbles and hops exactly like the TV's (same length, so both land together). */
function face(v, thrown) {
  if (!thrown && v === V.shown) return;
  const r = FACE_ROT[v];
  if (thrown) { V.spin += 3; V.box.className = "fr-dicebox"; void V.box.offsetWidth; V.box.className = "fr-dicebox go"; }
  V.die.style.transform = `rotateX(${r[0] - 18 + 360 * V.spin}deg) rotateY(${r[1] + 24 + 360 * (thrown ? V.spin - 1 : V.spin)}deg)`;
  V.shown = v;
}

function board(m, ctx, send) {
  if (!V || !V.el.isConnected || V.key !== keyOf(m)) build(m, ctx);
  const p = m.pl[m.turn], mine = m.turn === m.me;
  V.top.replaceChildren(badge(m));
  V.eye.textContent = mine ? "Your turn" : `${p.n}'s turn`;
  V.eye.style.color = cssCol(p.c);
  // The holes show what's still missing, so the middle only speaks up for the final question.
  V.msg.textContent = p.pc.length >= m.need ? "Reel full! Any big icon space" : "";
  fillReel(V.sq, (id) => has(p, id));
  const place = (pos) => placeChips(V.toks.map((el, i) => ({ el, pos: i === m.turn ? pos : m.pl[i].pos })), m.turn);
  place(p.pos);
  V.sq.querySelectorAll(".sp.hl").forEach((s) => s.classList.remove("hl"));
  V.sq.onclick = null;
  if (m.roll) {
    feel.whoosh(); face(m.roll, true);
    setTimeout(() => feel.thunk(), 1250);
    V.ctrl.replaceChildren();
    return;
  }
  face(m.die);
  (m.ways || []).forEach((i) => V.sq.querySelector(`.sp[data-i="${i}"]`).classList.add("hl"));

  if (m.mv) {                       // the piece hops round one space at a time, in step with the TV
    let pos = p.pos, n = 0;
    V.ctrl.replaceChildren();
    mover = setInterval(() => {
      pos = (pos + m.mv.dir + NSP) % NSP; place(pos); feel.tick();
      if (++n >= m.mv.n) { clearInterval(mover); mover = null; }
    }, 230);
    return;
  }
  if (m.step === "roll") {
    let done = false;
    const go = () => { if (done) return; done = true; V.box.style.transform = ""; btn.disabled = true; send("roll"); };
    const btn = h("button", { type: "button", class: "btn mq rp-roll", onclick: () => { feel.tap(); go(); } }, h("span", {}, "Roll the dice"), h("span", { class: "d", "aria-hidden": "true", html: ivoryDie(5) }));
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
    V.ctrl.replaceChildren(...m.ways.map((i) => {
      const sp = SPACES[i], cat = CATS[sp.c], roll = sp.t === "roll";
      return h("button", { type: "button", class: "rp-way", "data-i": i, style: { "--c": roll ? "#f4f1ea" : cat.color }, onclick: () => go(i) },
        h("span", { class: "i", "aria-hidden": "true", html: roll ? ivoryDie(5) : wayChip(cat.color, cat.id) }), h("span", {}, spaceLabel(i)));
    }));
    // Tapping the lit space on the board works too, as it does on the TV.
    V.sq.onclick = (e) => { const s = e.target.closest(".sp.hl"); if (s) go(+s.dataset.i); };
    return;
  }
  const cat = m.cat && CATS.find((c) => c.id === m.cat);
  V.ctrl.replaceChildren(...[cat ? h("span", { class: "cat-badge rp-cat", style: { "--c": cat.color }, html: wayChip(cat.color, cat.id) }, cat.name) : null,
    m.sub || m.text ? h("p", { class: "rp-say" }, m.sub || m.text) : null].filter(Boolean));
}

/* ---------- the question: gold line, question, the four chip answers, timer line ---------- */
function question(m, ctx, send) {
  let done = false;
  const list = h("div", { class: "rp-answers" }, m.options.map((o, i) => h("button", { type: "button", class: "rp-ans", onclick: (e) => {
    if (done) return; done = true; feel.tap();
    e.currentTarget.classList.add("on"); list.classList.add("locked"); send(o);
  } }, h("span", { class: "k", "aria-label": "ABCD"[i], html: answerChipSvg(i) }), h("span", {}, o))));
  let time = null;
  if (m.ms) {
    const bar = h("i"), num = h("b");
    time = h("div", { class: "rp-time" }, h("span", { class: "bar" }, bar), num);
    ctx.clock(runClock(m.ms, (f) => { bar.style.width = f * 100 + "%"; const s = Math.ceil((f * m.ms) / 1000); if (num.textContent !== String(s)) { num.textContent = s; time.classList.toggle("low", s <= 5); if (s <= 5 && s > 0 && !done) feel.tick(); } }));
  }
  ctx.screen(h("div", { class: "rp-play rp-q" }, h("div", { class: "rp-gold" }, m.eyebrow), h("p", { class: "rp-qt" }, m.q), list, time));
}

/* ---------- the reveal ---------- */
function result(m, ctx, send) {
  m.ok ? feel.good() : feel.bad();
  const next = h("button", { type: "button", class: "btn mq rp-next", onclick: () => { feel.tap(); next.disabled = true; send("next"); } }, m.next);
  ctx.screen(h("div", { class: "rp-play rp-q rp-res" }, h("div", { class: "rp-gold" }, "The answer was"), h("p", { class: "rp-ansis" }, m.ans),
    h("div", { class: "rp-said " + (m.ok ? "ok" : "bad") }, h("i", {}, m.ok ? "✓" : "✕"), h("span", {}, m.said)),
    h("p", { class: "rp-was" }, m.q),
    m.title ? h("p", { class: "rp-title" }, h("b", {}, m.title), m.sub ? " " + m.sub : "") : null, h("div", { class: "rp-line" }), next));
}
