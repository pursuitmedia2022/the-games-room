// CRAPS on the phone (Kevin 2026-12-13, concepts craps-phone):
//  - Betting: pick a chip, tap a bet row (Pass, Don't Pass, Field) or a number to place it. Done locks you in.
//  - Shooter: flick the dice up off the top of the phone (or tap Throw). Faster flick, harder throw.
//  - Result: what each of your bets did, with a buzz on a win. The TV does the big moment.
// The TV sends { t: "cr", step: "bet" | "throw" | "wait" | "res" } (games/table/craps.js); we answer
// { t: "crb", id, op: "add" | "clear" | "done", spot, v } and { t: "crt", id, power }.
import { h, countdown } from "../lib/util.js";
import { feel } from "./kit.js";
import { chipEl, dieEl } from "../lib/cards.js";

const CHIPS = [10, 25, 50, 100];
const NUMS = [4, 5, 6, 8, 9, 10];
let chip = 25, timer = null, lastThrow = "";
const fmt = (n) => Number(n || 0).toLocaleString();

export function craps(m, ctx) {
  if (timer) { timer.stop(); timer = null; }
  if (m.step === "res") return result(m, ctx);
  if (m.step === "throw") return shooter(m, ctx);
  if (m.step === "bet") return betting(m, ctx);
  ctx.screen(h("div", { class: "cr-p" }, h("div", { class: "cr-ttl" }, "CRAPS"), h("div", { class: "cr-sub" }, `Chips ${fmt(m.stack)} · on table ${fmt(onTable(m.bets))}`),
    h("p", { class: "cr-note" }, m.me ? "Bets are closing. Get ready to throw!" : `${m.shooter} has the dice. Watch the TV.`)));
}
const onTable = (b) => Object.values(b || {}).reduce((t, v) => t + (v || 0), 0);

function clock(ms) {
  if (!ms) return null;
  const fill = h("div");
  const bar = h("div", { class: "timer" }, fill);
  timer = countdown(ms, (l) => { fill.style.width = (l / ms) * 100 + "%"; bar.classList.toggle("low", l / ms < 0.25); }, () => {});
  return bar;
}

function betting(m, ctx) {
  const line = !!m.point; // line bets are locked once there's a point
  const send = (o) => { feel.tap ? feel.tap() : null; ctx.send({ t: "crb", id: m.id, ...o }); };
  const row = (spot, name, sub) => {
    const v = (m.bets || {})[spot] || 0;
    return h("button", { type: "button", class: "cr-row", disabled: (spot === "pass" || spot === "dp") && line ? true : null, onclick: () => send({ op: "add", spot, v: chip }) },
      h("span", {}, h("b", {}, name), h("small", {}, sub)), v ? h("span", { class: "amt" }, fmt(v)) : null);
  };
  const rack = h("div", { class: "cr-prack", role: "group", "aria-label": "Chip" });
  const paintRack = () => rack.replaceChildren(...CHIPS.map((v) => { const b = h("button", { type: "button", class: v === chip ? "sel" : "", "aria-label": `${v} chip`, "aria-pressed": String(v === chip), onclick: () => { chip = v; paintRack(); } }); b.append(chipEl(v)); return b; }));
  paintRack();
  ctx.screen(h("div", { class: "cr-p" }, h("div", { class: "cr-ttl" }, "CRAPS"),
    h("div", { class: "cr-sub" }, `Chips ${fmt(m.stack)} · on table ${fmt(onTable(m.bets))}`),
    h("div", { class: "cr-sub" }, m.point ? `Point is ${m.point}` : "Coming out"),
    clock(m.ms),
    row("pass", "PASS", line ? "Locked in until the point or a 7" : "Shooter wins"),
    row("dp", "DON'T PASS", line ? "Locked in until the point or a 7" : "Shooter loses"),
    row("field", "FIELD", "One roll · 2 3 4 9 10 11 12"),
    h("div", { class: "cr-sub" }, "Place a number"),
    h("div", { class: "cr-numsp" }, NUMS.map((n) => { const v = (m.bets || {})[n] || 0; return h("button", { type: "button", "aria-label": `Place ${n}`, onclick: () => send({ op: "add", spot: String(n), v: chip }) }, String(n), v ? h("i", {}, fmt(v)) : null); })),
    rack,
    h("button", { type: "button", class: "cr-pbtn", onclick: () => send({ op: "clear" }) }, "Clear"),
    h("button", { type: "button", class: "cr-pbtn on", onclick: () => send({ op: "done" }) }, "Done")));
}

function shooter(m, ctx) {
  if (m.id !== lastThrow) { feel.good(); lastThrow = m.id; }
  let sent = false;
  const go = (power) => { if (sent) return; sent = true; feel.thunk(); ctx.send({ t: "crt", id: m.id, power }); dice.style.transition = "transform .35s ease-in, opacity .35s"; dice.style.transform = "translateY(-120vh) rotate(200deg)"; dice.style.opacity = "0"; };
  const dice = h("div", { class: "cr-pdice", "aria-label": "Flick the dice up to throw" }, dieEl(5), dieEl(2));
  // a flick: how far and how fast the finger moved up
  let y0 = 0, t0 = 0;
  dice.addEventListener("pointerdown", (e) => { y0 = e.clientY; t0 = performance.now(); dice.setPointerCapture && dice.setPointerCapture(e.pointerId); });
  dice.addEventListener("pointerup", (e) => {
    const dy = y0 - e.clientY, dt = Math.max(16, performance.now() - t0);
    if (dy > 40) go(Math.max(0.3, Math.min(1, dy / dt / 2)));
  });
  ctx.screen(h("div", { class: "cr-p" }, h("div", { class: "cr-ttl" }, "CRAPS"), h("div", { class: "cr-sub" }, "You're the shooter"),
    h("div", { class: "cr-big" }, m.point ? `Point is ${m.point}` : "Coming out"),
    dice, h("div", { class: "cr-flick", "aria-hidden": "true" }, "↑"),
    h("p", { class: "cr-note" }, "Flick the dice up to throw. Faster flick, harder throw."),
    clock(m.ms),
    h("button", { type: "button", class: "cr-pbtn on", onclick: () => go(0.7) }, "Throw")));
}

function result(m, ctx) {
  if (m.net > 0) feel.good(); else if (m.net < 0) feel.thunk();
  ctx.screen(h("div", { class: "cr-p" }, h("div", { class: "cr-ttl" }, "CRAPS"),
    h("div", { class: "cr-pdice" }, (m.dice || []).map((n) => dieEl(n))),
    h("div", { class: "cr-big" }, m.word || ""),
    ...(m.lines || []).map((l) => h("div", { class: "cr-row" }, h("span", {}, h("b", {}, `${l.name.toUpperCase()} ${l.amt > 0 ? "+" + fmt(l.amt) : l.amt < 0 ? "−" + fmt(-l.amt) : "push"}`), h("small", {}, l.why)))),
    m.lines && m.lines.length ? h("div", { class: "cr-big" }, m.net > 0 ? `+${fmt(m.net)}` : m.net < 0 ? `−${fmt(-m.net)}` : "±0") : null,
    h("p", { class: "cr-note" }, m.text || ""),
    h("div", { class: "cr-sub" }, `Chips ${fmt(m.stack)}`)));
}
