// Double Bill's jungle race on the phone (games/double-bill.js). The TV sends { t: "db", step, n (your stone), home, place, of, mask, ... }:
// "roll" = your turn, tap or flick the dice; "curse" = the skull, choose who goes back; "rolled", "hit", "wait", "won" and "over" are pages.
// We answer { t: "dbr", id, at? }.
import { h, countdown } from "../lib/util.js";
import { feel, drag } from "./kit.js";
import { chipEl } from "../lib/players.js";
import { restSrc } from "../lib/rolldice.js";
import { felt } from "./table.js";

const DIR = "/brand/double-bill/board/", PICS = { skull: "skull", mask: "mask", idol: "idol", boulder: "boulder" };
let timer = null;
const big = (t) => h("div", { class: "dp-big" }, t), line = (t) => (t ? h("p", { class: "dp-line" }, t) : null);
const img = (n) => h("img", { class: "dp-pic", src: `${DIR}${n}.webp`, alt: "" });
const dice = (a, b, cls = "") => h("div", { class: "dp-dice " + cls }, h("img", { src: restSrc(a, 0), alt: "" }), h("img", { src: restSrc(b, 1), alt: "" }));
const nth = (n) => n + (n % 10 === 1 && n !== 11 ? "st" : n % 10 === 2 && n !== 12 ? "nd" : n % 10 === 3 && n !== 13 ? "rd" : "th");
const where = (m) => [h("div", { class: "dp-n" }, String(m.n), h("small", {}, m.n ? `${m.home - m.n} to the temple` : "Still at the tent")), h("div", { class: "dp-way" }, h("i", { style: { width: Math.max(4, m.n / m.home * 100) + "%" } }))];
const safe = (m) => (m.mask ? h("div", { class: "dp-safe" }, h("img", { src: `${DIR}mask.webp`, alt: "" }), "The mask is keeping you safe") : null);

export function doublebill(m, ctx) {
  if (timer) { timer.stop(); timer = null; }
  felt(true); document.body.dataset.felt = "lk-gorge";
  const page = (cls, ...kids) => ctx.screen(h("div", { class: "dp " + cls }, ...kids));
  const clock = () => { const fill = h("i"), bar = h("div", { class: "dp-time" }, fill); timer = countdown(m.ms, (l) => { fill.style.width = (l / m.ms) * 100 + "%"; bar.classList.toggle("low", l / m.ms < .3); }, () => {}); return bar; };
  const send = (at) => { feel.thunk(); if (timer) { timer.stop(); timer = null; } ctx.send({ t: "dbr", id: m.id, at }); page("", big("Watch the TV")); };
  if (m.step === "roll") {
    feel.buzz(); let sent = false; const go = () => { if (!sent) { sent = true; send(); } };
    const b = h("button", { type: "button", class: "dp-roll", "aria-label": "Roll the dice" }, dice(5, 6), "Roll"); b.addEventListener("click", (e) => { if (!e.detail) go(); }); drag(b, { tap: go, end: (dx, dy, vx, vy) => { if (Math.hypot(dx, dy) > 24) go(); void vx; void vy; } });
    return page("", big(m.again ? "A double! Go again" : "Your turn"), b, clock(), line(m.n ? `You’re on ${m.n}, in ${nth(m.place)} place` : "You’re at the tent"), safe(m));
  }
  if (m.step === "curse") { feel.buzz(); return page("", clock(), big("Curse who?"), h("div", { class: "dp-who" }, m.list.map((p) => h("button", { type: "button", class: "dp-row", onclick: () => send(p.id) }, chipEl(p), h("span", {}, p.name), h("b", {}, String(p.n))))), line(`They go back ${m.back} stones.`)); }
  if (m.step === "rolled") { feel.tap(); return page("", dice(m.a, m.b, "big"), big(m.a === m.b ? "Double!" : `You rolled ${m.a + m.b}`)); }
  if (m.step === "hit") { m.good ? feel.good() : feel.bad(); return page(m.good ? "good" : "bad", PICS[m.what] ? img(PICS[m.what]) : null, big(m.big), line(m.text), ...where(m)); }
  if (m.step === "won") { feel.good(); return page("good", img("idol"), big("The gold is yours!"), line("You were first to the temple.")); }
  if (m.step === "over") return page("", big(`${m.who} got there first`), line(`You made it to stone ${m.n}.`));
  if (m.start) return page("", big("Race to the temple"), line("Watch the TV. The dice come to your phone when it’s your turn."));
  page("", m.rumble ? big("The jungle is moving!") : null, m.rolling ? big("Here they go…") : null, ...where(m), line(m.rolling || m.rumble ? "Watch the TV." : m.who && !m.mine ? `${m.who}’s turn` : `${nth(m.place)} of ${m.of}`), safe(m));
}
