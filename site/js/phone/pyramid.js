// Mine's Bigger on the phone (games/table/mines-bigger.js). The TV sends { t: "mb", step: "pick" | "wait" | "hit" | "won" | "over", size, full, n (your stones), ... }.
// Your pick: tap a die. A cat or a crocodile asks who it is for. We answer { t: "mbp", id, die, at }.
import { h, countdown } from "../lib/util.js";
import { feel } from "./kit.js";
import { chipEl } from "../lib/players.js";
import { dieEl } from "../lib/cards.js";

const SRC = "/brand/pyramid/";
let timer = null, buzzed = "";
const mine = (m) => h("img", { class: "bp-pyr", src: `${SRC}${m.size}-${Math.min(m.full, m.n)}.webp`, alt: "" });
const count = (m) => h("div", { class: "bp-n" }, String(m.n), h("small", {}, m.n === 1 ? " stone" : " stones"));
const beast = (what) => h("img", { class: "bp-beast", src: `${SRC}${what}.webp`, alt: "" });
const big = (t) => h("div", { class: "bp-big" }, t), line = (t) => (t ? h("p", { class: "bp-line" }, t) : null);
const some = (n) => (n === 1 ? "a stone" : `${n} stones`);

export function pyramid(m, ctx) {
  if (timer) { timer.stop(); timer = null; }
  const page = (...kids) => ctx.screen(h("div", { class: "bp" }, ...kids));
  if (m.step === "pick") return pick(m, ctx);
  if (m.step === "hit") { feel.bad(); return page(beast(m.what), big(m.what === "cat" ? "You’ve been robbed!" : "Crunch!"), line(m.what === "cat" ? `${m.by}’s cat took ${some(m.lose)}. You have ${m.n}.` : `${m.by}’s crocodile ate ${some(m.lose)}. You have ${m.n}.`)); }
  if (m.step === "won") { feel.good(); return page(mine(m), big("Yours is biggest!"), line(`${some(m.n)}. The Pharaoh is moving in.`)); }
  if (m.step === "over") return page(mine(m), big(`${m.who} wins`), line(`Theirs had ${some(m.big)}. Yours had ${m.n}.`));
  page(mine(m), count(m), line(m.start ? "Biggest pyramid wins. Watch the TV." : m.mine ? "Watch the TV." : m.who ? `${m.who} is picking.` : m.last ? "Last round!" : m.n >= m.full ? "All the way to the top!" : `${m.full - m.n} to go.`));
}

function pick(m, ctx) {
  if (buzzed !== m.id) { buzzed = m.id; feel.buzz(); }
  const fill = h("i"), clock = h("div", { class: "bp-time" }, fill), ms = m.ms || 25000, box = h("div", { class: "bp" });
  timer = countdown(ms, (l) => { fill.style.width = (l / ms) * 100 + "%"; clock.classList.toggle("low", l / ms < .3); }, () => {});
  const send = (die, at) => { feel.thunk(); if (timer) { timer.stop(); timer = null; } ctx.send({ t: "mbp", id: m.id, die, at }); box.replaceChildren(mine(m), count(m), line("Watch the TV.")); };
  const can = m.board.filter((b) => b.n > 0);
  const dice = () => box.replaceChildren(clock, big("Take a die"), h("div", { class: "bp-dice" }, m.dice.map((d, i) => h("button", { type: "button", class: "bp-die", disabled: d.gone || null, "aria-label": d.n > 2 ? `${d.n}: lay ${d.n} stones` : d.n === 2 ? "2: the cat steals two stones" : "1: the crocodile eats four stones",
    onclick: () => { if (d.n > 2 || !can.length) return send(i, null); if (can.length === 1) return send(i, can[0].id); feel.tap(); who(i, d.n); } },
    dieEl(d.n), h("span", { class: "bp-do" }, d.n > 2 ? `+${d.n}` : h("img", { src: `${SRC}${d.n === 1 ? "croc" : "cat"}.webp`, alt: "" }))))), line(`You have ${some(m.n)}.`));
  const who = (i, n) => box.replaceChildren(clock, big(n === 1 ? "Who gets eaten?" : "Who gets robbed?"), h("div", { class: "bp-who" }, can.slice().sort((a, b) => b.n - a.n).map((b) => h("button", { type: "button", class: "bp-row", onclick: () => send(i, b.id) }, chipEl(b), h("span", {}, b.name), h("b", {}, String(b.n))))),
    h("button", { type: "button", class: "bp-back", onclick: () => { feel.tap(); dice(); } }, "Back"));
  dice(); ctx.screen(box);
}
