// Card table phone controls (Casino, Classic and Drinking hubs): chips you drag, cards you hold, flick and squeeze.
// Same shape as party.js: control(m, ctx). The hub's green felt sits behind these screens.
import { SPRITE, THEMES, crop, theme } from "../lib/slotart.js";
import { h } from "../lib/util.js";
import { cardEl, chipEl, RED, SUIT_NAME, cardName } from "../lib/cards.js";
import { feel, drag, ring, runClock, flyOff } from "./kit.js";
import { iconEl } from "../lib/players.js";
import { kcFace, kcBack, chalice } from "../lib/kingscup.js";
import { restSrc } from "../lib/rolldice.js";
import { handName } from "../lib/fivestage.js";
import { C3_LOOKS } from "./classic3.js";
import { RF_LOOKS } from "./rankfile.js";
import { ij } from "./insidejob.js";
import { pn } from "./phony.js";
import { cap } from "./capitalism.js";
import { bp, bppick, bpthrow } from "./ballsdeep.js";

const felt = (on) => { document.body.classList.toggle("on-felt", on); delete document.body.dataset.felt; };
let holdUntil = 0;
export const tableHold = () => Math.max(0, holdUntil - Date.now());

function topBar(m, ctx) {
  if (!m.ms) return null;
  const fill = h("i");
  const el = h("div", { class: "pk-bar" }, fill);
  ctx.clock(runClock(m.ms, (f) => { fill.style.width = f * 100 + "%"; el.classList.toggle("low", f < 0.25); }));
  return el;
}
const title = (t) => (t ? h("p", { class: "question pk-q center" }, t) : null);
const note = (t) => (t ? h("p", { class: "explain center" }, t) : null);
const has = (m, id) => m.buttons.some((b) => b.id === id);
const label = (m, id, def) => (m.buttons.find((b) => b.id === id) || {}).label || def;
/** Labelled buttons kept underneath every gesture, so a tap always works too. */
const backups = (m, ctx, ids, go) => h("div", { class: "pk-backups" }, m.buttons.filter((b) => !ids || ids.includes(b.id)).map((b) =>
  h("button", { type: "button", class: "pk-pill" + (b.style === "alt" ? " alt" : ""), onclick: () => go(b.id) }, b.label)));

/* ---------- Bets: drag a chip into your betting circle ---------- */
function bet(m, ctx) {
  felt(true);
  let done = false;
  const stakes = m.buttons.map((b) => Number(b.id)).filter((v) => v > 0);
  const circle = h("div", { class: "pk-circle" }, h("span", {}, m.q || "Bet"));
  const go = (v, chipNode) => {
    if (done) return; done = true;
    feel.thunk();
    const land = chipEl(v); land.classList.add("pk-landed");
    circle.replaceChildren(land, h("b", { class: "pk-amt" }, v.toLocaleString()));
    circle.classList.add("full");
    tray.classList.add("locked");
    if (chipNode) chipNode.classList.add("used");
    setTimeout(() => ctx.answer(m.id, String(v)), 450);
  };
  const tray = h("div", { class: "pk-chiptray" }, stakes.map((v) => {
    const c = chipEl(v); c.classList.add("pk-chip");
    drag(c, {
      move: (dx, dy, e) => { if (done) return; c.classList.add("lift"); c.style.transform = `translate(${dx}px, ${dy - 30}px) scale(1.25)`; circle.classList.toggle("over", overEl(circle, e)); },
      end: (dx, dy, vx, vy, e, cancel) => {
        c.classList.remove("lift"); circle.classList.remove("over");
        if (!done && !cancel && (overEl(circle, e) || vy < -0.7)) { c.style.transform = ""; go(v, c); return; }
        c.style.transition = "transform .2s"; c.style.transform = ""; setTimeout(() => (c.style.transition = ""), 220);
      },
      tap: () => go(v, c),
    });
    return c;
  }));
  ctx.screen(h("div", { class: "pk-table" }, topBar(m, ctx), note(m.text), h("div", { class: "pk-felt-area" }, circle), tray,
    note("Drag a chip into the circle, or tap one.")));
}
const overEl = (el, e) => { const r = el.getBoundingClientRect(), y = e.clientY - 30; return e.clientX > r.left - 20 && e.clientX < r.right + 20 && y > r.top - 20 && y < r.bottom + 20; };

/* ---------- Baccarat: put your chip on Player, Banker or Tie ---------- */
function layout(m, ctx) {
  felt(true);
  let done = false;
  const pays = { player: "1 to 1", banker: "0.95 to 1", tie: "8 to 1" };
  const boxes = ["tie", "banker", "player"].filter((id) => has(m, id)).map((id) =>
    h("button", { type: "button", class: "pk-box " + id, "data-id": id, onclick: () => go(id) }, h("b", {}, id.toUpperCase()), h("small", {}, pays[id])));
  const token = h("div", { class: "pk-token pk-mychip" }, ctx.icon());
  function go(id) {
    if (done) return; done = true;
    feel.thunk();
    const box = boxes.find((b) => b.dataset.id === id);
    box.classList.add("picked"); box.append(h("span", { class: "pk-on" }, ctx.icon()));
    token.style.visibility = "hidden";
    setTimeout(() => ctx.answer(m.id, id), 420);
  }
  drag(token, {
    move: (dx, dy, e) => { if (!done) { token.style.transform = `translate(${dx}px, ${dy}px) scale(1.1)`; boxes.forEach((b) => b.classList.toggle("over", overEl(b, { clientX: e.clientX, clientY: e.clientY + 30 }))); } },
    end: (dx, dy, vx, vy, e) => {
      boxes.forEach((b) => b.classList.remove("over"));
      const hit = boxes.find((b) => overEl(b, { clientX: e.clientX, clientY: e.clientY + 30 }));
      token.style.transform = "";
      if (hit) go(hit.dataset.id);
    },
  });
  ctx.screen(h("div", { class: "pk-table" }, topBar(m, ctx), title(m.q), h("div", { class: "pk-boxes" }, boxes), h("div", { class: "pk-token-home" }, token),
    note("Drag your chip onto the side you're backing, or tap it.")));
}

/* ---------- Blackjack: table signals ---------- */
function blackjack(m, ctx) {
  felt(true);
  let done = false;
  const go = (id) => { if (done || !has(m, id)) return; done = true; feel.thunk(); area.classList.add("sig-" + id); setTimeout(() => ctx.answer(m.id, id), 380); };
  const hand = h("div", { class: "pk-hand big" }, (m.cards || []).map((c) => cardEl(c, { size: "lg" })));
  const area = h("div", { class: "pk-bjfelt", "aria-label": "Tap twice to hit, swipe sideways to stand" },
    h("div", { class: "pk-dealer" }, h("small", {}, "Dealer shows"), h("div", { class: "pk-hand" }, (m.dealer || []).map((c) => cardEl(c, { size: "sm" })), cardEl(null, { down: true, size: "sm" }))),
    hand, m.total ? h("div", { class: "pk-total" }, String(m.total)) : null,
    h("div", { class: "pk-signals" }, h("span", {}, "Tap twice: Hit"), h("span", {}, "Swipe: Stand")));
  let lastTap = 0;
  drag(area, {
    slop: 14,
    end: (dx, dy, vx) => { if (Math.abs(dx) > 60 || Math.abs(vx) > 0.6) go("stand"); },
    tap: () => { const now = Date.now(); if (now - lastTap < 380) go("hit"); else feel.tick(); lastTap = now; },
  });
  ctx.screen(h("div", { class: "pk-table" }, topBar(m, ctx), area, backups(m, ctx, null, go)));
}

/* ---------- Three Card Poker: squeeze your cards, then play or fold ---------- */
function peek(m, ctx) {
  felt(true);
  let done = false, seen = 0;
  const cards = (m.cards || []).map((c) => {
    const wrap = h("div", { class: "pk-squeeze" }, cardEl(c, { size: "lg" }));
    const back = cardEl(null, { down: true, size: "lg" }); back.classList.add("pk-cover");
    wrap.append(back);
    let open = false;
    const reveal = () => { if (open) return; open = true; seen++; feel.tick(); back.classList.add("off"); if (seen === cards.length) hint.textContent = m.text || ""; };
    drag(back, { move: (dx, dy) => { back.style.transform = `translateY(${Math.min(0, dy)}px) rotate(${Math.min(0, dy) / 14}deg)`; }, end: (dx, dy) => { if (dy < -50) reveal(); else back.style.transform = ""; }, tap: reveal });
    return wrap;
  });
  const hint = h("p", { class: "explain center" }, "Drag each card up to peek (or tap it).");
  const row = h("div", { class: "pk-hand" }, cards);
  const go = (id) => {
    if (done) return; done = true; feel.thunk();
    if (id === "fold") flyOff(row, 0, 1, () => ctx.answer(m.id, id));
    else { playSpot.classList.add("full"); setTimeout(() => ctx.answer(m.id, id), 380); }
  };
  drag(row, { slop: 20, end: (dx, dy, vx, vy) => { if (seen && (dy > 80 || vy > 0.8)) go("fold"); } });
  const playSpot = h("button", { type: "button", class: "pk-circle small", onclick: () => go("play") }, h("span", {}, label(m, "play", "Play")));
  ctx.screen(h("div", { class: "pk-table" }, topBar(m, ctx), h("div", { class: "pk-felt-area" }, row), hint,
    h("div", { class: "pk-spots" }, playSpot, h("button", { type: "button", class: "pk-pill alt", onclick: () => go("fold") }, "Fold")),
    note("Tap Play to push in your bet, or flick your cards down to fold.")));
}

/* ---------- Crazy Eights: fanned hand, flick a card onto the pile ---------- */
function eights(m, ctx) {
  felt(true);
  let done = false;
  const ok = new Set(m.pick || []);
  const pile = h("div", { class: "pk-pile" }, m.top ? cardEl(m.top, { size: "lg" }) : null, m.suit && m.top && m.suit !== m.top.s ? h("span", { class: "pk-suitnow " + (RED(m.suit) ? "red" : "") }, m.suit) : null);
  const deckEl = h("button", { type: "button", class: "pk-deck", disabled: !has(m, "draw"), "aria-label": "Draw a card", onclick: () => go("draw") }, cardEl(null, { down: true, size: "lg" }), has(m, "draw") ? h("small", {}, "Tap to draw") : null);
  function go(id, el) {
    if (done) return; done = true;
    feel[id === "draw" ? "tap" : "whoosh"]();
    if (el) {
      const a = el.getBoundingClientRect(), b = pile.getBoundingClientRect();
      el.style.transition = "transform .3s cubic-bezier(.3,.7,.4,1)";
      el.style.transform = `translate(${b.left + b.width / 2 - (a.left + a.width / 2)}px, ${b.top - a.top}px) rotate(0deg)`;
      el.style.zIndex = 9;
    }
    setTimeout(() => ctx.answer(m.id, id), el ? 330 : 150);
  }
  const n = (m.cards || []).length;
  const spread = Math.min(9, 56 / Math.max(1, n));
  const fan = h("div", { class: "pk-fan" + (n > 8 ? " tight" : "") }, (m.cards || []).map((c, i) => {
    const can = ok.has(i);
    const el = cardEl(c, { size: "lg", dim: !can });
    const rot = (i - (n - 1) / 2) * spread;
    const slot = h("div", { class: "pk-fan-card" + (can ? " can" : ""), style: { "--rot": rot + "deg", "--i": i, "--n": n } }, el);
    if (can) drag(slot, {
      move: (dx, dy) => { if (!done) slot.style.transform = `rotate(${rot}deg) translate(${dx}px, ${dy}px)`; },
      end: (dx, dy, vx, vy) => { if (dy < -70 || vy < -0.6) go("c" + i, slot); else { slot.style.transform = ""; } },
      tap: () => { if (slot.classList.contains("up")) go("c" + i, slot); else { fan.querySelectorAll(".up").forEach((x) => x.classList.remove("up")); slot.classList.add("up"); feel.tick(); } },
    });
    return slot;
  }));
  const extra = m.buttons.filter((b) => b.id === "pass");
  ctx.screen(h("div", { class: "pk-table" }, topBar(m, ctx), h("div", { class: "pk-c8-top" }, deckEl, pile), note(m.text || m.q),
    fan, extra.length ? backups(m, ctx, ["pass"], (id) => go(id)) : null));
}

/* ---------- Crazy Eights: pick the new suit ---------- */
function suits(m, ctx) {
  felt(true);
  let done = false;
  const go = (s, el) => { if (done) return; done = true; feel.thunk(); el.classList.add("picked"); setTimeout(() => ctx.answer(m.id, s), 380); };
  ctx.screen(h("div", { class: "pk-table" }, topBar(m, ctx), title(m.q || "Pick the new suit"),
    h("div", { class: "pk-suitwheel" }, ["♠", "♥", "♦", "♣"].filter((s) => has(m, s)).map((s) =>
      h("button", { type: "button", class: "pk-suit " + (RED(s) ? "red" : ""), "aria-label": SUIT_NAME[s], onclick: (e) => go(s, e.currentTarget) }, h("span", {}, s)))),
    note("Tap the suit everyone has to follow.")));
}

/* ---------- Ride the Bus: drag the face-down card into an answer ---------- */
function bus(m, ctx) {
  felt(true);
  let done = false;
  const prev = m.cards || [];
  const z = (id, cls = "") => h("button", { type: "button", class: "pk-zone " + cls, "data-id": id, onclick: () => go(id) }, label(m, id, id));
  let zones, field;
  const s = m.step || 0;
  if (s === 0) { zones = [z("red", "red"), z("black", "black")]; field = h("div", { class: "pk-bus lr" }, zones[0], h("div", { class: "pk-home" }), zones[1]); }
  else if (s === 1) { zones = [z("hi", "up"), z("lo", "down")]; field = h("div", { class: "pk-bus ud" }, zones[0], h("div", { class: "pk-home" }, kcFace(prev[0])), zones[1]); }
  else if (s === 2) {
    const lo = kcFace(prev[0]), hi = kcFace(prev[1]);
    zones = [z("out", "out"), z("in", "in")];
    field = h("div", { class: "pk-bus io" }, h("div", { class: "pk-inrow" }, lo, zones[1], hi), zones[0], h("div", { class: "pk-home" }));
  } else { zones = ["♠", "♥", "♦", "♣"].map((x) => z(x, "suit " + (RED(x) ? "red" : ""))); field = h("div", { class: "pk-bus st" }, h("div", { class: "pk-suits" }, zones), h("div", { class: "pk-home" })); }
  const mine = kcBack();
  const card = h("div", { class: "pk-buscard" }, mine);
  field.querySelector(".pk-home").append(card);
  function go(id) {
    if (done) return; done = true;
    feel.thunk();
    const zEl = zones.find((x) => x.dataset.id === id);
    zEl && zEl.classList.add("picked");
    card.classList.add("gone");
    setTimeout(() => ctx.answer(m.id, id), 380);
  }
  const zoneAt = (x, y) => zones.find((el) => { const r = el.getBoundingClientRect(); return x > r.left && x < r.right && y > r.top && y < r.bottom; });
  drag(card, {
    move: (dx, dy, e) => { if (done) return; card.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx / 14}deg)`; const t = zoneAt(e.clientX, e.clientY); zones.forEach((el) => el.classList.toggle("over", el === t)); },
    end: (dx, dy, vx, vy, e) => {
      zones.forEach((el) => el.classList.remove("over"));
      let t = zoneAt(e.clientX, e.clientY);
      // A clean swipe counts too: sideways for red/black, up/down for higher/lower.
      if (!t && s === 0 && Math.abs(dx) > 60) t = zones[dx < 0 ? 0 : 1];
      if (!t && s === 1 && Math.abs(dy) > 60) t = zones[dy < 0 ? 0 : 1];
      card.style.transform = "";
      if (t) go(t.dataset.id);
    },
  });
  const tips = ["Swipe the card left for red or right for black.", "Swipe up for higher, down for lower.", "Drag the card between your two cards, or out past them.", "Drop the card on a suit."];
  ctx.screen(h("div", { class: "pk-table dk-phone" }, topBar(m, ctx), title(m.q), field, note(tips[s])));
}

/* ---------- Kings Cup: pull a card from the ring ---------- */
function kingsRing(m, ctx) {
  felt(true); document.body.dataset.felt = "lk-kings";
  let done = false;
  const n = Math.max(6, Math.min(18, m.left || 16));
  const ringEl = h("div", { class: "pk-kring" }, chalice(m.kings || 0));
  for (let i = 0; i < n; i++) {
    const c = h("div", { class: "pk-kcard", style: { "--a": (i / n) * 360 + "deg" } }, kcBack());
    drag(c, {
      move: (dx, dy) => { if (!done) c.style.translate = `${dx}px ${dy}px`; },
      end: (dx, dy) => { if (Math.hypot(dx, dy) > 50) pull(c); else c.style.translate = ""; },
      tap: () => pull(c),
    });
    ringEl.append(c);
  }
  function pull(c) { if (done) return; done = true; feel.whoosh(); c.classList.add("pulled"); setTimeout(() => ctx.answer(m.id, "draw"), 380); }
  ctx.screen(h("div", { class: "pk-table pk-kings" }, h("h2", { class: "pk-rule-name" }, "Your turn"), ringEl, note("Drag a card out of the ring, or tap one.")));
}
/** Kings Cup: the card you drew flips over on your phone with its rule. */
export function reveal(m, ctx) {
  felt(true);
  const kings = m.look === "kings";
  if (kings) document.body.dataset.felt = "lk-kings";
  holdUntil = Date.now() + 4000;
  feel.good();
  const c = kings ? kcFace(m.card) : cardEl(m.card, { size: "xl" }); c.classList.add("flipin");
  ctx.screen(h("div", { class: "pk-table pk-reveal" + (kings ? " pk-kings" : "") }, c, h("h2", { class: "pk-rule-name" }, m.title || cardName(m.card)), m.text ? h("p", { class: "explain center" }, m.text) : null));
}


/* ---------- Checkers: drag your piece on the board ---------- */
const CROWN = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 28 l-3 -16 l9 7 l5 -11 l5 11 l9 -7 l-3 16 z" fill="none" stroke="#f6dc9c" stroke-width="2.6" stroke-linejoin="round"/></svg>'; // as on the TV
function checkers(m, ctx) {
  felt(true);
  const files = "abcdefgh";
  const order = Array.from({ length: 64 }, (_, k) => (m.flip ? 63 - k : k));
  const board = h("div", { class: "ck-board ch-phone pk-ck", role: "grid", "aria-label": "Checkers board" });
  let from = null, drag0 = null, done = false;
  const movesFrom = (i) => m.moves.map((mv, k) => [mv, k]).filter(([mv]) => mv[0] === i);
  const go = (a, b) => { const k = m.moves.findIndex((mv) => mv[0] === a && mv[1] === b); if (k < 0 || done) return false; done = true; feel.thunk(); ctx.answer(m.id, String(k)); return true; };
  const sqAt = (x, y) => document.elementFromPoint(x, y)?.closest?.(".pk-ck .ck-sq");
  const paint = () => {
    const dests = from != null ? movesFrom(from).map(([mv]) => mv[1]) : [];
    const hops = from != null ? movesFrom(from).flatMap(([mv]) => mv.slice(2, -1)) : [];
    board.replaceChildren(...order.map((i, k) => {
      const p = m.b[i], dark = ((i >> 3) + (i & 7)) % 2 === 1, can = movesFrom(i).length > 0;
      return h("div", { class: `ck-sq${dark ? " dark" : ""}${from === i ? " from" : ""}${dests.includes(i) ? " dest" : ""}${hops.includes(i) ? " hop" : ""}${can ? " can" : ""}${m.last && m.last.includes(i) ? " last" : ""}`,
        "data-i": i, role: "gridcell", "aria-label": files[i & 7] + (8 - (i >> 3)) },
        k % 8 === 0 ? h("span", { class: "ck-coord" }, String(8 - (i >> 3))) : null,
        k >= 56 ? h("span", { class: "ck-coord file" }, files[i & 7]) : null,
        p ? h("span", { class: `ck-pc ${p.toLowerCase()}`, html: p === "R" || p === "B" ? CROWN : null }) : null);
    }));
  };
  board.addEventListener("pointerdown", (e) => {
    const sq = e.target.closest(".ck-sq"); if (!sq || done) return;
    const i = Number(sq.dataset.i);
    if (from != null && from !== i && sq.classList.contains("dest")) { go(from, i); return; }
    if (!movesFrom(i).length) { if (from != null) { from = null; paint(); } return; }
    from = i; feel.tick(); paint();
    const pc = board.querySelector(`.ck-sq[data-i="${i}"] .ck-pc`);
    drag0 = { i, x0: e.clientX, y0: e.clientY, moved: false, pc, size: sq.getBoundingClientRect().width };
    board.setPointerCapture(e.pointerId);
  });
  board.addEventListener("pointermove", (e) => {
    if (!drag0) return;
    if (!drag0.moved && Math.hypot(e.clientX - drag0.x0, e.clientY - drag0.y0) < 6) return;
    drag0.moved = true;
    if (drag0.pc) { drag0.pc.classList.add("lifted"); drag0.pc.style.transform = `translate(${e.clientX - drag0.x0}px, ${e.clientY - drag0.y0 - drag0.size * 0.4}px) scale(1.25)`; }
    board.querySelectorAll(".ck-sq.over").forEach((x) => x.classList.remove("over"));
    const t = sqAt(e.clientX, e.clientY - drag0.size * 0.4);
    if (t && t.classList.contains("dest")) t.classList.add("over");
  });
  const end = (e, ok) => {
    if (!drag0) return;
    const d = drag0; drag0 = null;
    if (ok && d.moved) { const t = sqAt(e.clientX, e.clientY - d.size * 0.4); if (t && go(d.i, Number(t.dataset.i))) return; feel.bad(); }
    if (d.moved) { from = null; paint(); }
  };
  board.addEventListener("pointerup", (e) => end(e, true));
  board.addEventListener("pointercancel", (e) => end(e, false));
  paint();
  const plate = h("div", { class: "ck-plate" }, h("span", { class: "ck-me" }, ctx.chip()), h("i", { class: "kd-mini " + (m.flip ? "b" : "r") }), h("b", {}, m.q));
  ctx.screen(topBar(m, ctx), h("div", { class: "ck-phone" }, plate, board, note("Drag a piece to a glowing square, or tap it and then the square.")));
}

/* ---------- Five Dice: shake the cup, keep dice, score on the sheet ---------- */
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const face = (n, cls = "") => h("div", { class: "pk-die " + cls }, Array.from({ length: 9 }, (_, i) => h(PIPS[n] && PIPS[n].includes(i) ? "b" : "span")));
function dice5(m, ctx) {
  let done = false;
  const go = (id, delay = 0) => { if (done) return; done = true; setTimeout(() => ctx.answer(m.id, id), delay); };
  const pic = (n, i) => h("img", { src: restSrc(n, i), alt: "" });
  if (m.sheet) {
    const best = Math.max(...m.sheet.map((r) => r.pts));
    // one circle: the best box, with Chance as the last resort when several tie (as on the TV)
    const ties = best ? m.sheet.filter((r) => r.pts === best) : [], crown = ties.filter((r) => r.id !== "ch").pop() || ties[0];
    ctx.screen(h("div", { class: "pk-table" }, h("div", { class: "p5-row" }, m.dice.map(pic)), h("div", { class: "p5-say" }, h("b", {}, "Pick a box to score")),
      h("div", { class: "p5-sheet" }, m.sheet.map((r) => h("button", { type: "button", class: "pk-line-row" + (r === crown ? " best" : "") + (r.pts ? "" : " zero"),
        onclick: (e) => { feel.thunk(); e.currentTarget.classList.add("picked"); go(r.id, 260); } }, h("span", {}, r.name), h("b", {}, String(r.pts || 0)))))));
    return;
  }
  const canRoll = has(m, "roll"), rolled = (m.rolls || 0) > 0, left = 3 - (m.rolls || 0);
  const kept = (i) => rolled && m.held && m.held[i];
  const dice = h("div", { class: "p5-dice" }, (m.dice || []).map((n, i) => h("button", { type: "button", class: "p5-die" + (kept(i) ? " kept" : "") + (rolled ? "" : " dim"), "aria-label": rolled ? `${n}${kept(i) ? ", kept" : ""}` : "Not rolled yet",
    onclick: () => { if (m.tapDice) { feel.tick(); go("d" + i, 60); } } }, pic(rolled ? n : 1 + (i % 6), i), kept(i) ? h("b", {}, "Keep") : null)));
  const roll = () => { if (done || !canRoll) return; feel.whoosh(); dice.classList.add("shaking"); setTimeout(() => feel.thunk(), 450); go("roll", 520); };
  if (canRoll) {
    // swipe across the dice to throw them; a tap still keeps one
    let from = null;
    dice.addEventListener("pointerdown", (e) => { from = [e.clientX, e.clientY]; });
    dice.addEventListener("pointerup", (e) => { if (from && Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 60) roll(); from = null; });
    shake(roll);
  }
  const btns = m.buttons.map((b) => h("button", { type: "button", class: "pk-pill" + (b.style === "alt" ? " alt" : ""), onclick: () => (b.id === "roll" ? roll() : go(b.id)) }, b.label));
  ctx.screen(h("div", { class: "pk-table" }, h("div", { class: "p5-say" }, h("b", {}, rolled ? handName(m.dice) : "Your roll"), h("span", {}, !canRoll ? m.text : rolled ? `Tap the dice to keep. ${left === 1 ? "One roll" : "Two rolls"} left` : "Shake your phone, swipe or tap Roll")), dice, h("div", { class: "p5-btns" }, btns)));
}
let shakeOff = null;
function shake(fn) {
  if (shakeOff) shakeOff();
  let armed = true;
  const on = (e) => { const a = e.accelerationIncludingGravity || e.acceleration; if (!a || !armed) return; if (Math.hypot(a.x || 0, a.y || 0, a.z || 0) > 24) { armed = false; off(); fn(); } };
  const off = () => { window.removeEventListener("devicemotion", on); shakeOff = null; };
  const D = window.DeviceMotionEvent;
  if (D && typeof D.requestPermission === "function") document.addEventListener("pointerdown", () => D.requestPermission().then((r) => r === "granted" && window.addEventListener("devicemotion", on)).catch(() => {}), { once: true });
  else window.addEventListener("devicemotion", on);
  shakeOff = off; setTimeout(off, 60_000);
}

/* ---------- Slots: the very cabinet that is on the TV, with your stake under it and a lever to pull ---------- */
function slots(m, ctx) {
  felt(true);
  const stakes = m.buttons.map((b) => Number(b.id)).filter((v) => v > 0);
  let at = Math.min(1, stakes.length - 1), done = false;
  const t = theme(m.theme) || THEMES[0], classic = t.shape === "classic";
  if (!document.getElementById("sl-sprite")) document.body.insertAdjacentHTML("beforeend", SPRITE.replace("<svg ", '<svg id="sl-sprite" '));
  const cab = h("div", { class: "pk-cab" });
  const paint = (spin) => {
    const s = crop(t, { id: "ph", grid: m.grid, credit: m.credit, bet: stakes[at].toLocaleString(), won: "0", jpv: m.jpv, spin: spin ? [0, 1, 2, 3, 4] : null }, classic ? 0 : 232, classic ? 600 : 736);
    cab.innerHTML = classic ? s.replace(/viewBox="0 0 470 /, 'viewBox="26 0 368 ') : s; // Old Silver's own lever is swapped for the one you can pull
    stakeEl.textContent = stakes[at].toLocaleString();
    less.disabled = at === 0; more.disabled = at === stakes.length - 1;
  };
  const step = (d) => { const n = Math.max(0, Math.min(stakes.length - 1, at + d)); if (done || n === at) return; at = n; feel.tick(); paint(); };
  const stakeEl = h("b", {});
  const less = h("button", { type: "button", "aria-label": "Smaller stake", onclick: () => step(-1) }, "−"), more = h("button", { type: "button", "aria-label": "Bigger stake", onclick: () => step(1) }, "+");
  const knob = h("div", { class: "pk-knob-ball", role: "button", tabindex: 0, "aria-label": "Pull the lever" });
  const lever = h("div", { class: "pk-lever" }, h("i", { class: "base" }), h("i", { class: "rod" }), knob);
  const pull = () => {
    if (done) return; done = true;
    feel.thunk(); paint(true); cab.classList.add("spin");
    knob.style.transition = "transform .45s cubic-bezier(.3,1.6,.5,1)"; knob.style.transform = "";
    setTimeout(() => ctx.answer(m.id, String(stakes[at])), 600);
  };
  let travel = 0;
  drag(knob, {
    slop: 2,
    move: (dx, dy) => { if (done) return; travel = Math.max(0, Math.min(170, dy)); knob.style.transition = "none"; knob.style.transform = `translateY(${travel}px)`; lever.querySelector(".rod").style.transform = `scaleY(${1 - travel / 260})`; if (travel > 150) feel.tick(); },
    end: () => { lever.querySelector(".rod").style.transform = ""; if (travel > 110) pull(); else { knob.style.transition = "transform .3s"; knob.style.transform = ""; } travel = 0; },
    tap: () => { knob.style.transform = "translateY(150px)"; setTimeout(pull, 180); },
  });
  knob.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") pull(); });
  paint();
  ctx.screen(topBar(m, ctx), h("div", { class: "pk-slots", style: { "--a": t.accent } }, h("div", { class: "pk-kicker" }, t.name),
    h("div", { class: "pk-machine-row" }, cab, lever),
    h("div", { class: "pk-bet" }, less, h("span", {}, h("small", {}, "Bet"), stakeEl), more),
    note("Pull the red ball all the way down and let go.")));
}

/* ---------- Never Have I Ever: raise your glass or keep it down ---------- */
function glass(m, ctx) {
  let done = false;
  const d = m.drink || "rocks";
  const g = h("div", { class: "dk-glass" }, h("img", { class: "low", src: `/brand/drinks/${d}-low.webp`, alt: "" }), h("img", { class: "full", src: `/brand/drinks/${d}-full.webp`, alt: "" }));
  const go = (id) => { if (done) return; done = true; feel[id === "have" ? "good" : "tap"](); g.classList.add(id === "have" ? "up" : "down"); setTimeout(() => ctx.answer(m.id, id), 520); };
  drag(g, {
    move: (dx, dy) => { if (!done) g.style.transform = `translateY(${Math.max(-60, Math.min(50, dy))}px)`; },
    end: (dx, dy, vx, vy) => { g.style.transform = ""; if (dy < -50 || vy < -0.6) go("have"); else if (dy > 40 || vy > 0.6) go("never"); },
  });
  ctx.screen(h("div", { class: "pk-table dk-phone" }, topBar(m, ctx), title(m.q), h("div", { class: "dk-field" }, g),
    h("div", { class: "dk-two" }, h("button", { type: "button", class: "dk-btn hot", onclick: () => go("have") }, "I have"), h("button", { type: "button", class: "dk-btn", onclick: () => go("never") }, "Never")),
    typeof m.count === "number" ? note(`You've had ${m.count} so far`) : null));
}

/* ---------- Most Likely To: point at someone ---------- */
function point(m, ctx) {
  let done = false;
  const people = m.people || m.buttons.map((b) => ({ id: b.id, name: b.label }));
  const n = people.length;
  const arrow = h("div", { class: "pk-pointer" }, h("i"));
  let angle = 0, at = -1;
  const faces = people.map((p, i) => {
    const a = (i / n) * 360 - 90;
    const el = h("button", { type: "button", class: "pk-face", style: { "--a": a + "deg", "--c": p.color ? `var(${p.color})` : "var(--accent)" }, onclick: () => pick(i) },
      h("span", { class: "ic" }, iconEl(p.icon || "", "pico", p.color)), h("small", {}, p.name));
    return el;
  });
  const wheel = h("div", { class: "pk-wheel" }, faces, arrow);
  const aim = (deg) => { angle = deg; arrow.style.transform = `rotate(${deg}deg)`; const k = ((Math.round(((deg + 90) / 360) * n) % n) + n) % n; if (k !== at) { at = k; feel.tick(); faces.forEach((f, j) => f.classList.toggle("aim", j === k)); } };
  function pick(i) { if (done) return; done = true; aim((i / n) * 360 - 90); feel.thunk(); faces[i].classList.add("picked"); setTimeout(() => ctx.answer(m.id, people[i].id), 450); }
  drag(wheel, {
    slop: 4,
    move: (dx, dy, e) => { if (done) return; const r = wheel.getBoundingClientRect(); aim((Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180) / Math.PI); },
    end: () => { if (!done && at >= 0) pick(at); },
    // the wheel holds the pointer while it is down, so look under the finger for the face
    tap: (e) => { const k = faces.indexOf(document.elementFromPoint(e.clientX, e.clientY)?.closest(".pk-face")); if (k >= 0) pick(k); },
  });
  aim(-90 + 360 / n / 2 * 0);
  faces.forEach((f) => f.classList.remove("aim")); at = -1;
  ctx.screen(h("div", { class: "pk-table" }, topBar(m, ctx), title(m.q), wheel, note("Tap a face to vote. Nobody sees who you picked.")));
}

/* ---------- Truth or Sip ---------- */
function tos(m, ctx) {
  let done = false;
  const ask = h("div", { class: "dk-truth" }, h("small", {}, "You're in the hot seat"), h("p", {}, m.q));
  const cup = h("div", { class: "dk-glass" }, h("img", { class: "low", src: "/brand/drinks/rocks-low.webp", alt: "" }), h("img", { class: "full", src: "/brand/drinks/rocks-full.webp", alt: "" }));
  const go = (id) => { if (done) return; done = true; feel[id === "truth" ? "good" : "tap"](); if (id === "truth") ask.classList.add("chosen"); else cup.classList.add("up"); setTimeout(() => ctx.answer(m.id, id), 520); };
  drag(cup, { move: (dx) => { if (!done) cup.style.transform = `rotate(${Math.max(-40, Math.min(0, -Math.abs(dx) / 2))}deg)`; }, end: (dx) => { cup.style.transform = ""; if (Math.abs(dx) > 50) go("sip"); } });
  ctx.screen(h("div", { class: "pk-table dk-phone dk-truthy" }, ask, h("div", { class: "dk-field" }, cup),
    h("div", { class: "dk-two" }, h("button", { type: "button", class: "dk-btn", onclick: () => go("truth") }, "Truth"), h("button", { type: "button", class: "dk-btn hot", onclick: () => go("sip") }, "Sip")),
    note("Say it out loud for 10 points, or drink instead.")));
}

export const TABLE_LOOKS = { bet, layout, bj: blackjack, peek, c8: eights, suits, bus, ring: kingsRing, checkers, dice5, slots, glass, point, tos, ...C3_LOOKS, ...RF_LOOKS, ij, cap, pn, bp, bppick, bpthrow };
const FELTS = { dice5: "lk-dice", bus: "lk-bus", glass: "lk-never", point: "lk-likely", tos: "lk-truth" }; // the drinking games' own colours (css/looks.css)
export function tableControl(m) { const f = m.look && TABLE_LOOKS[m.look]; return f ? (mm, ctx) => { felt(true); f(mm, ctx); if (FELTS[m.look]) document.body.dataset.felt = FELTS[m.look]; } : null; }
export { felt };
