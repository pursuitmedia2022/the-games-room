// CRAPS on the phone, Let Him Sleep (Kevin's pick 2026-12-26):
//  - Betting: the six stones and the three bets on the volcano. Pick a chip, tap where it goes. Done locks you in.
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
  ctx.screen(h("div", { class: "cr-p" }, purse(m), layout(m, null),
    h("p", { class: "cr-note" }, m.me ? "Your bets are down. Get ready to throw!" : `${m.shooter} has the dice. Watch the TV.`)));
}
const onTable = (b) => Object.values(b || {}).reduce((t, v) => t + (v || 0), 0);

function clock(ms) {
  if (!ms) return null;
  const fill = h("div");
  const bar = h("div", { class: "timer" }, fill);
  timer = countdown(ms, (l) => { fill.style.width = (l / ms) * 100 + "%"; bar.classList.toggle("low", l / ms < 0.25); }, () => {});
  return bar;
}

const purse = (m) => h("div", { class: "cr-purse" }, h("span", {}, h("small", {}, "Chips"), h("b", {}, fmt(m.stack))), h("span", {}, h("small", {}, "On the island"), h("b", {}, fmt(onTable(m.bets)))));
/** The island's bets: the stones (the point glows), his snores (Field), Blows his top (Don't Pass), Stays asleep (Pass Line), and your chips.
 *  add(spot) puts a chip down; null = just looking. */
function layout(m, add) {
  const line = !!m.point; // line bets are locked once there's a point
  const chips = (spot) => { const v = (m.bets || {})[spot]; return v ? h("i", { class: "cr-pch" }, chipEl([...CHIPS].reverse().find((c) => c <= v) || CHIPS[0]), h("em", {}, fmt(v))) : null; };
  const row = (spot, name, sub, cls) => h("button", { type: "button", class: "cr-row " + cls, disabled: !add || (cls !== "f" && line) ? true : null, onclick: () => add(spot) }, h("span", {}, h("b", {}, name), sub ? h("small", {}, sub) : null), chips(spot));
  return h("div", { class: "cr-ptbl" + (add ? "" : " look") },
    h("div", { class: "cr-numsp" }, NUMS.map((n) => h("button", { type: "button", "aria-label": `Stone ${n}${m.point === n ? ", glowing" : ""}`, class: m.point === n ? "lit" : "", disabled: add ? null : true, onclick: () => add(String(n)) }, h("b", {}, String(n)), chips(n)))),
    row("field", "He snores", "2 3 4 9 10 11 12 on the next roll", "f"),
    row("dp", "Blows his top", line ? `A 7 before another ${m.point}` : "2 or 3 now, or a 7 later", "d"),
    row("pass", "Stays asleep", line ? `Another ${m.point} before a 7` : "7 or 11 now, or a number twice", "p"));
}

function betting(m, ctx) {
  const send = (o) => { feel.tap ? feel.tap() : null; ctx.send({ t: "crb", id: m.id, ...o }); };
  const rack = h("div", { class: "cr-prack", role: "group", "aria-label": "Chip" });
  const paintRack = () => rack.replaceChildren(...CHIPS.map((v) => { const b = h("button", { type: "button", class: v === chip ? "sel" : "", "aria-label": `${v} chip`, "aria-pressed": String(v === chip), onclick: () => { chip = v; paintRack(); } }); b.append(chipEl(v)); return b; }));
  paintRack();
  ctx.screen(clock(m.ms), h("div", { class: "cr-p" }, purse(m), layout(m, (spot) => send({ op: "add", spot, v: chip })),
    rack,
    h("div", { class: "cr-pbtns" }, h("button", { type: "button", class: "cr-pbtn", onclick: () => send({ op: "clear" }) }, "Clear"),
      h("button", { type: "button", class: "cr-pbtn on", onclick: () => send({ op: "done" }) }, "Done"))));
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
  ctx.screen(clock(m.ms), h("div", { class: "cr-p" }, h("div", { class: "cr-sub" }, "You've got the dice"),
    h("div", { class: "cr-ptbl dice" }, h("div", { class: "cr-flick", "aria-hidden": "true" }, "↑"), dice, h("div", { class: "cr-big" }, m.point ? `Get another ${m.point}` : "First roll")),
    h("p", { class: "cr-note" }, m.point ? "Flick the dice up to throw. Not a 7!" : "Flick the dice up to throw. Shh, he's asleep."),
    h("button", { type: "button", class: "cr-pbtn on", onclick: () => go(0.7) }, "Throw")));
}

function result(m, ctx) {
  if (m.net > 0) feel.good(); else if (m.net < 0) feel.thunk();
  ctx.screen(h("div", { class: "cr-p" + (m.out ? " awake" : "") }, h("div", { class: "cr-ptbl dice" }, h("div", { class: "cr-pdice" }, (m.dice || []).map((n) => dieEl(n))), h("div", { class: "cr-big" }, m.word || "")),
    ...(m.lines || []).map((l) => h("div", { class: "cr-line" }, h("span", {}, h("b", {}, `${l.name} ${l.amt > 0 ? "+" + fmt(l.amt) : l.amt < 0 ? "−" + fmt(-l.amt) : "back"}`), h("small", {}, l.why)))),
    m.lines && m.lines.length ? h("div", { class: "cr-big" }, m.net > 0 ? `+${fmt(m.net)}` : m.net < 0 ? `−${fmt(-m.net)}` : "±0") : null,
    h("p", { class: "cr-note" }, m.text || ""),
    h("div", { class: "cr-sub" }, `Chips ${fmt(m.stack)}`)));
}
