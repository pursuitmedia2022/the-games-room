// HOLD'EM on the phone (Kevin 2026-12-13, concepts holdem-phone): your two secret cards.
//  - Waiting: cards face down, press and hold the gold ring to peek (so nobody on the sofa sees).
//  - Your go: the phone buzzes, cards face up, "80 to call", Fold / Call (Check) / Raise, and a clock.
//  - Raise: drag the chip along the slider or tap Min / ½ Pot / Pot, All In has its own button.
// The TV sends { t: "he", step: "hand" | "res" } (games/table/holdem.js); we answer { t: "hea", id, a, to }.
import { h, countdown } from "../lib/util.js";
import { feel } from "./kit.js";
import { cardEl } from "../lib/cards.js";

let lastTurn = "", timer = null;
const fmt = (n) => Number(n || 0).toLocaleString();

export function holdem(m, ctx) {
  if (timer) { timer.stop(); timer = null; }
  if (m.step === "res") {
    if (m.won) feel.good(); else feel.thunk();
    return ctx.screen(h("div", { class: "he-p" }, h("div", { class: "he-ttl" }, "Doghouse Poker"),
      h("div", { class: "he-big" }, m.won ? `+${fmt(m.won)}` : m.net < 0 ? `−${fmt(-m.net)}` : "0"),
      h("p", { class: "he-note" }, m.text || ""),
      h("div", { class: "he-chips" }, `Your chips ${fmt(m.chips)}`)));
  }
  if (m.step !== "hand") return ctx.screen(h("div", { class: "wait" }, h("p", { class: "wait-text" }, m.text || "Watch the TV.")));
  if (m.turn) { if (m.id !== lastTurn) { feel.good(); lastTurn = m.id; } return turn(m, ctx); }
  idle(m, ctx);
}

const board = (m) => (m.board && m.board.length ? h("div", { class: "he-boardp", "aria-label": "Cards in the middle" }, m.board.map((c) => cardEl(c, { size: "mini" }))) : null);

function idle(m, ctx) {
  const hole = h("div", { class: "he-hole" });
  const show = (up) => hole.replaceChildren(...(m.cards || []).map((c) => cardEl(c, { down: !up })));
  show(false);
  const peek = h("button", { type: "button", class: "he-peek", "aria-label": "Hold to see your cards" }, "HOLD");
  const on = (e) => { e.preventDefault(); peek.classList.add("on"); show(true); };
  const off = () => { peek.classList.remove("on"); show(false); };
  peek.addEventListener("pointerdown", on);
  ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => peek.addEventListener(ev, off));
  const status = m.out ? "You're in the doghouse. Watch the TV." : m.folded ? "You folded. Wait for the next hand." : m.who ? `${m.who}'s go` : "Watch the TV.";
  ctx.screen(h("div", { class: "he-p" }, h("div", { class: "he-ttl" }, "Doghouse Poker"), h("div", { class: "he-chips" }, `Your chips ${fmt(m.chips)}`),
    (m.cards || []).length ? hole : null, board(m),
    (m.cards || []).length && !m.folded ? peek : null,
    (m.cards || []).length && !m.folded ? h("p", { class: "he-note" }, "Hold here to peek") : null,
    h("p", { class: "he-note" }, status)));
}

function clock(ms) {
  if (!ms) return null;
  const fill = h("div");
  const bar = h("div", { class: "timer" }, fill);
  timer = countdown(ms, (l) => { fill.style.width = (l / ms) * 100 + "%"; bar.classList.toggle("low", l / ms < 0.25); }, () => {});
  return bar;
}

function turn(m, ctx) {
  let sent = false;
  const send = (a, to = 0) => { if (sent) return; sent = true; feel.thunk(); ctx.send({ t: "hea", id: m.id, a, to }); ctx.screen(h("div", { class: "wait" }, h("p", { class: "wait-text" }, "Watch the TV."))); };
  const bar = clock(m.ms);
  const canRaise = m.maxTo >= m.minTo && m.maxTo > m.bet + m.toCall;
  const main = () => ctx.screen(h("div", { class: "he-p" }, h("div", { class: "he-ttl" }, "Doghouse Poker"), h("div", { class: "he-chips" }, `Your chips ${fmt(m.chips)}`),
    h("div", { class: "he-hole" }, (m.cards || []).map((c) => cardEl(c))), m.name ? h("div", { class: "he-hname" }, m.name) : null, board(m),
    h("div", { class: "he-call" }, m.toCall ? `${fmt(m.toCall)} to call` : "Your go"),
    bar,
    h("div", { class: "he-two" }, h("button", { type: "button", class: "he-pbtn red", onclick: () => send("fold") }, "Fold"),
    h("button", { type: "button", class: "he-pbtn on", onclick: () => send(m.toCall ? "call" : "check") }, m.toCall ? (m.toCall >= m.chips ? "Call all in" : `Call ${fmt(m.toCall)}`) : "Check")),
    canRaise ? h("button", { type: "button", class: "he-pbtn", onclick: raise }, m.toCall ? "Raise" : "Bet")
      : m.chips > m.toCall ? h("button", { type: "button", class: "he-pbtn", onclick: () => send("raise", m.maxTo) }, `All in · ${fmt(m.chips + m.bet)}`) : null));
  function raise() {
    const step = Math.max(1, (m.bb || 20) / 2);
    const big = h("div", { class: "he-big" }, fmt(m.minTo));
    const sl = h("input", { type: "range", class: "he-sl", min: String(m.minTo), max: String(m.maxTo), step: String(step), value: String(m.minTo), "aria-label": "Raise to" });
    const set = (v) => { v = Math.max(m.minTo, Math.min(m.maxTo, Math.round(v / step) * step)); sl.value = String(v); paint(); };
    const paint = () => { big.textContent = fmt(sl.value); sl.style.setProperty("--f", ((sl.value - m.minTo) / Math.max(1, m.maxTo - m.minTo)) * 100 + "%"); };
    sl.addEventListener("input", paint); paint();
    const pot = m.pot || 0;
    ctx.screen(h("div", { class: "he-p" }, h("div", { class: "he-ttl" }, "Doghouse Poker"), h("div", { class: "he-chips" }, m.toCall ? "Raise to" : "Bet"), big, sl,
      h("div", { class: "he-quick" },
        h("button", { type: "button", class: "he-pbtn", onclick: () => set(m.minTo) }, "Min"),
        h("button", { type: "button", class: "he-pbtn", onclick: () => set(m.bet + m.toCall + (pot + m.toCall) / 2) }, "½ Pot"),
        h("button", { type: "button", class: "he-pbtn", onclick: () => set(m.bet + m.toCall + pot + m.toCall) }, "Pot")),
      h("button", { type: "button", class: "he-pbtn red", onclick: () => send("raise", m.maxTo) }, `All in · ${fmt(m.maxTo)}`),
      bar,
      h("button", { type: "button", class: "he-pbtn on", onclick: () => send("raise", +sl.value) }, m.toCall ? "Raise" : "Bet"),
      h("button", { type: "button", class: "he-back", onclick: main }, "Back")));
  }
  main();
}
