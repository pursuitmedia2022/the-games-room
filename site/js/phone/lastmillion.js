// The Last Million on the phone. The TV sends { step, ... } (games/last-million.js): what the question did to your pile.
// The question is an ordinary ask; vault() is the secret choice before it: how much to go for.
import { h } from "../lib/util.js";
import { cash, heap } from "../lib/vault.js";
import { subjectChipSvg, subjectName } from "../data/subjects.js";
import { feel, runClock } from "./kit.js";
import { felt } from "./table.js";

const ordinal = (n) => n + (["th", "st", "nd", "rd"][n] || "th"); // eight at the most

export function lastmillion(m, ctx) {
  felt(true); document.body.dataset.felt = "lk-vault";
  const it = m.a ? `It was ${m.a}${/[.!?]$/.test(m.a) ? "" : "."}` : "";
  const page = (big, line, cls = "") => {
    let pile = null; if (m.pile) { const p = heap(null, 84); p.set(m.pile); pile = h("div", { class: "lp-pile" }, p.el); }
    ctx.screen(h("div", { class: "lp-page " + cls }, h("div", { class: "lp-big" }, big), line ? h("p", { class: "lp-line" }, line) : null, pile, m.pile ? h("div", { class: "lp-big lp-sum" }, cash(m.pile)) : null, m.place && m.of > 1 ? h("p", { class: "lp-line" }, `${ordinal(m.place)} of ${m.of}`) : null));
  };
  if (m.step === "up") { feel.good(); page(`+${cash(m.by)}`, "Right!", "cash"); }
  else if (m.step === "down") { feel.bad(); page(`−${cash(m.by)}`, `${m.late ? "You ran out of time. " : ""}${it}`); }
  else if (m.step === "won") { feel.good(); page("You win!", "Biggest pile in the room.", "cash"); }
  else if (m.step === "over") page("All done", `${m.who} won with ${cash(m.top)}.`);
  else page(m.big || "The Last Million", m.text || "Watch the TV.");
}

/** How much to go for (phone/party.js picks it for look: "vault"). */
export function vault(m, ctx) {
  let done = false; const bar = h("i"), icon = h("i", { class: "lm-subject" }); icon.innerHTML = subjectChipSvg(m.subject);
  const go = (id, el) => { if (done) return; done = true; feel.good(); el.classList.add("hit"); setTimeout(() => ctx.answer(m.id, id), 260); };
  if (m.ms) ctx.clock(runClock(m.ms, (f) => { bar.style.width = f * 100 + "%"; }));
  ctx.screen(h("div", { class: "lp-choose" }, h("div", { class: "pk-bar" }, bar),
    h("div", { class: "lp-top" }, h("div", { class: "lm-about" }, icon, h("span", {}, subjectName(m.subject), h("small", {}, m.hard))), h("div", { class: "lp-big" }, "How much will you go for?"), h("p", { class: "lp-line" }, `You have ${cash(m.pile)}.`)),
    h("div", { class: "lp-btns" }, m.buttons.map((b) => h("button", { type: "button", class: "lp-btn " + b.id, onclick: (e) => go(b.id, e.currentTarget) }, h("b", {}, b.label), h("span", {}, `+${cash(b.add)}`)))),
    h("p", { class: "lp-line lp-foot" }, "Get it wrong and you lose half of that.")));
}
