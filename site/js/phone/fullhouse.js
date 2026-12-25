// Full House on the phone: your bingo card, in the bingo hall. The TV sends { step: "card" | "dab" | "pinch", card, got, head, note, n, ... }
// (games/full-house.js). On "dab" you find the number and tap it, and the phone answers { t: "fh-dab", id }. On "pinch" you have finished
// a row and take a number off somebody else's card: { t: "fh-pinch", id, pick }, pick = which of m.opts. ball: the wrecking ball is swinging.
import { h } from "../lib/util.js";
import { cardEl } from "../lib/fhcard.js";
import { ballEl } from "../lib/ballcage.js";
import { chipEl } from "../lib/players.js";
import { feel, runClock } from "./kit.js";
import { felt } from "./table.js";

let shown = "";
export function fullhouse(m, ctx) {
  felt(true); document.body.dataset.felt = "lk-house";
  const got = new Set(m.got), c = cardEl(m.card, got), note = h("p", { class: "fh-note" }, m.note || "");
  const deal = shown !== m.card.join(); shown = m.card.join(); // the numbers pop in the first time only
  if (m.hl?.length) c.light(m.hl);
  if (m.miss) c.cells[m.card.indexOf(m.n)].classList.add("miss");
  const ball = m.n ? ballEl(m.n) : null, bar = h("i"), timed = m.step === "dab" || m.step === "pinch";
  let take = null;
  if (m.step === "dab") {
    feel.tick();
    ctx.clock(runClock(m.ms, (f) => { bar.style.width = f * 100 + "%"; if (f < 0.5) c.cells[m.card.indexOf(m.n)].classList.contains("got") || c.cells[m.card.indexOf(m.n)].classList.add("hint"); }));
    c.open(m.n, () => { feel.thunk(); note.textContent = "Dabbed!"; note.classList.add("ok"); ctx.send({ t: "fh-dab", id: m.id }); });
  } else if (m.step === "pinch") {
    feel.good();
    ctx.clock(runClock(m.ms, (f) => { bar.style.width = f * 100 + "%"; }));
    take = h("div", { class: "fh-take" }, m.opts.map((o, i) => h("button", { type: "button", "aria-label": `Take ${o.n} from ${o.name}`, onclick: (e) => {
      take.querySelectorAll("button").forEach((b) => (b.disabled = true)); e.currentTarget.classList.add("hit");
      feel.thunk(); note.textContent = `Pinching ${o.n} from ${o.name}…`; ctx.send({ t: "fh-pinch", id: m.id, pick: i });
    } }, chipEl(o, "fh-from"), h("span", {}, o.name), h("b", {}, o.n))));
  } else if (m.ball) feel.buzz(); else if (m.ok === true) feel.good(); else if (m.ok === false) feel.bad();
  ctx.screen(h("div", { class: "fh-phone" + (deal ? " deal" : "") + (take ? " pinch" : "") + (m.ball ? " jolt" : "") },
    h("div", { class: "fh-ptop" }, h("b", {}, m.head || "Your card"), ball),
    c.el, note, take, timed ? h("div", { class: "pk-bar" }, bar) : null));
}
