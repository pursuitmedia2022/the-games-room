// BLACKJACK on the phone (Kevin 2026-12-13, concept bj-phone):
//  - Bet: a chip rack; tap chips to pile them on your circle (the number shows above), Clear / Rebet, Deal me in.
//    The gold ring round the circle is the betting clock.
//  - Your go: dealer's up card, your cards and total, Hit / Stand / Double / Split. Real table signals work too:
//    tap the felt twice to hit, swipe sideways to stand. Split hands sit side by side, the lit one is in play.
//  - Result: the big win or loss and your chips.
// The TV sends { t: "bj", step: "bet" | "play" | "wait" | "res" } (games/table/blackjack.js); we answer
// { t: "bjb", id, op: "add" | "clear" | "rebet" | "done", v } and { t: "bja", id, a }.
import { h, countdown } from "../lib/util.js";
import { feel, drag } from "./kit.js";
import { cardEl, chipEl } from "../lib/cards.js";
import { pile } from "../lib/chippile.js";

const CHIPS = [5, 10, 25, 50, 100, 500];
let timer = null, lastTurn = "";
const fmt = (n) => Number(n || 0).toLocaleString();
// Two halves: one above the other, or side by side on a sideways phone.
const L = (...kids) => h("div", { class: "bj-l" }, ...kids), R = (...kids) => h("div", { class: "bj-r" }, ...kids);
const ttl = () => h("div", { class: "bj-ttl" }, "Club 21");

export function blackjack(m, ctx) {
  if (timer) { timer.stop(); timer = null; }
  if (m.step === "bet") return bet(m, ctx);
  if (m.step === "play") { if (m.id !== lastTurn) { feel.good(); lastTurn = m.id; } return turn(m, ctx); }
  if (m.step === "res") return result(m, ctx);
  ctx.screen(h("div", { class: "bj-p" }, ttl(), R(h("div", { class: "bj-sub" }, `Chips ${fmt(m.chips)}`),
    m.dealer && m.dealer.length ? h("div", { class: "bj-sub" }, "Dealer", ...m.dealer.map((c) => cardEl(c))) : null),
    m.hands && m.hands.length ? L(hands(m.hands, -1)) : null,
    R(h("p", { class: "bj-note" }, m.text || "Watch the TV…"))));
}

function clock(ms, ring) {
  if (!ms) return null;
  const fill = h("div");
  const bar = h("div", { class: "timer" }, fill);
  timer = countdown(ms, (l) => {
    fill.style.width = (l / ms) * 100 + "%"; bar.classList.toggle("low", l / ms < 0.25);
    if (ring) { ring.setAttribute("stroke-dasharray", `${((l / 15000) * 339).toFixed(1)} 339`); ring.setAttribute("stroke", l < 3000 ? "#ff6d82" : "#f3dca8"); }
  }, () => {});
  return bar;
}

function bet(m, ctx) {
  const send = (o) => { feel.tick ? feel.tick() : null; ctx.send({ t: "bjb", id: m.id, ...o }); };
  const spot = h("div", { class: "bj-spot" });
  const ns = "http://www.w3.org/2000/svg";
  let ring = null;
  if (m.ms) {
    const svg = document.createElementNS(ns, "svg"); svg.setAttribute("viewBox", "0 0 120 120"); svg.setAttribute("class", "bj-pring");
    svg.innerHTML = `<circle cx="60" cy="60" r="54" fill="none" stroke="rgba(243,220,168,.15)" stroke-width="5"/><circle cx="60" cy="60" r="54" fill="none" stroke="#f3dca8" stroke-width="5" stroke-linecap="round" stroke-dasharray="339 339" transform="rotate(-90 60 60)"/>`;
    ring = svg.lastChild; spot.append(svg);
  }
  const inner = h("div");
  if (m.bet) inner.innerHTML = `<div class="bj-bt"><b>${fmt(m.bet)}</b>${pile(m.bet)}</div>`; else inner.append(h("em", {}, "Tap chips to bet"));
  spot.append(inner);
  const left = (m.chipsAll || 0) - (m.bet || 0);
  ctx.screen(h("div", { class: "bj-p" }, ttl(), L(h("div", { class: "bj-sub" }, "Place your bet"), spot,
    h("div", { class: "bj-prack", role: "group", "aria-label": "Chips" }, CHIPS.map((v) => { const b = h("button", { type: "button", "aria-label": `Add ${v}`, disabled: v > left ? true : null, onclick: () => send({ op: "add", v }) }); b.append(chipEl(v)); return b; })),
    h("p", { class: "bj-note" }, `You have ${fmt(left)} left.`)),
    R(clock(m.ms, ring),
    h("div", { class: "bj-duo" },
      h("button", { type: "button", class: "bj-pbtn", onclick: () => send({ op: "clear" }) }, h("span", {}, "Clear")),
      h("button", { type: "button", class: "bj-pbtn", disabled: !m.last || m.last > m.chipsAll ? true : null, onclick: () => send({ op: "rebet" }) }, h("span", {}, m.last ? `Rebet ${fmt(m.last)}` : "Rebet"))),
    h("button", { type: "button", class: "bj-pbtn on", disabled: m.bet ? null : true, onclick: () => send({ op: "done" }) }, h("span", {}, "Deal me in")),
    h("button", { type: "button", class: "bj-pbtn quiet", onclick: () => { send({ op: "clear" }); setTimeout(() => send({ op: "done" }), 80); } }, "Sit this one out"))));
}

function hands(list, hi) {
  return h("div", { class: "bj-hands" }, list.map((x, i) => h("div", { class: i === hi ? "on" : "" },
    h("small", {}, list.length > 1 ? `Hand ${i + 1} · ${fmt(x.bet)}` : `Bet ${fmt(x.bet)}`), h("div", { class: "bj-row" }, x.cards.map((c) => cardEl(c))), h("b", {}, x.res ? `${x.total} · ${{ bj: "Blackjack!", win: "Win", push: "Push", lose: x.total > 21 ? "Out!" : "Lose" }[x.res]}` : String(x.total)))));
}

function turn(m, ctx) {
  let sent = false;
  const go = (a) => {
    if (sent) return;
    if (a === "double" && !m.can.double) return; if (a === "split" && !m.can.split) return;
    sent = true; feel.thunk(); felt.classList.add("sig");
    setTimeout(() => ctx.send({ t: "bja", id: m.id, a }), 200);
  };
  const hd = m.hands[m.hi] || m.hands[0];
  const felt = h("div", { class: "bj-felt", "aria-label": "Tap twice to hit, swipe sideways to stand" },
    m.hands.length > 1 ? hands(m.hands, m.hi) : h("div", { class: "bj-cards" }, hd.cards.map((c) => cardEl(c))),
    m.hands.length > 1 ? null : h("div", { class: "bj-big" }, String(hd.total)),
    h("div", { class: "bj-gest" }, h("span", {}, "Tap twice = HIT"), h("span", {}, "Swipe = STAND")));
  let lastTap = 0;
  drag(felt, { slop: 14, end: (dx, dy, vx) => { if (Math.abs(dx) > 60 || Math.abs(vx) > 0.6) go("stand"); },
    tap: () => { const now = Date.now(); if (now - lastTap < 380) go("hit"); else feel.tick && feel.tick(); lastTap = now; } });
  const b = (id, label, ok = true, on = false) => h("button", { type: "button", class: "bj-pbtn" + (on ? " on" : ""), disabled: ok ? null : true, onclick: () => go(id) }, h("span", {}, label));
  ctx.screen(h("div", { class: "bj-p" }, ttl(), L(
    h("div", { class: "bj-sub" }, "Dealer shows", ...(m.dealer || []).map((c) => cardEl(c))),
    m.hands.length > 1 ? h("div", { class: "bj-sub" }, `Playing hand ${m.hi + 1} of ${m.hands.length}`) : null,
    felt), R(clock(m.ms),
    h("div", { class: "bj-grid" }, b("hit", "Hit", true, true), b("stand", "Stand"), b("double", "Double", m.can.double), b("split", "Split", m.can.split)))));
}

function result(m, ctx) {
  if (m.net > 0) feel.good(); else feel.thunk();
  ctx.screen(h("div", { class: "bj-p" }, ttl(), L(
    h("div", { class: "bj-sub" }, m.text || ""),
    hands(m.hands || [], -1)), R(
    h("div", { class: "bj-big " + (m.net > 0 ? "win" : m.net < 0 ? "lose" : "") }, m.net > 0 ? `+${fmt(m.net)}` : m.net < 0 ? `−${fmt(-m.net)}` : "Push"),
    h("p", { class: "bj-note" }, `Your chips ${fmt(m.chips)}`))));
}
