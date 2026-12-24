// Full House on the phone: your bingo card. The TV sends { step: "card" | "dab", card, got, head, note, n, ... } (games/full-house.js);
// on "dab" you find the number and tap it, and the phone answers { t: "fh-dab", id }.
import { h } from "../lib/util.js";
import { cardEl } from "../lib/fhcard.js";
import { ballEl } from "../lib/ballcage.js";
import { feel, runClock } from "./kit.js";
import { felt } from "./table.js";

let shown = "";
export function fullhouse(m, ctx) {
  felt(true); document.body.dataset.felt = "lk-house";
  const got = new Set(m.got), c = cardEl(m.card, got), note = h("p", { class: "fh-note" }, m.note || "");
  const deal = shown !== m.card.join(); shown = m.card.join(); // the numbers pop in the first time only
  if (m.hl?.length) c.light(m.hl);
  if (m.miss) c.cells[m.card.indexOf(m.n)].classList.add("miss");
  const ball = m.n ? ballEl(m.n) : null, bar = h("i");
  if (m.step === "dab") {
    feel.tick();
    ctx.clock(runClock(m.ms, (f) => { bar.style.width = f * 100 + "%"; if (f < 0.5) c.cells[m.card.indexOf(m.n)].classList.contains("got") || c.cells[m.card.indexOf(m.n)].classList.add("hint"); }));
    c.open(m.n, () => { feel.thunk(); note.textContent = "Dabbed!"; note.classList.add("ok"); ctx.send({ t: "fh-dab", id: m.id }); });
  } else if (m.ok === true) feel.good(); else if (m.ok === false) feel.bad();
  ctx.screen(h("div", { class: "fh-phone" + (deal ? " deal" : "") },
    h("div", { class: "fh-ptop" }, h("div", {}, h("small", {}, m.n ? "Next number" : "Full House"), h("b", {}, m.head || "Your card")), ball),
    c.el, note, m.step === "dab" ? h("div", { class: "pk-bar" }, bar) : null));
}
