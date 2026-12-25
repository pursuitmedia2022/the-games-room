// The Last Million on the phone. The TV sends { step, ... } (games/last-million.js): how you did, or what you walked away with.
// The question is an ordinary ask; vault() is the secret choice after it: walk with your share, or stay in.
import { h } from "../lib/util.js";
import { money } from "../lib/vault.js";
import { feel, runClock } from "./kit.js";
import { felt } from "./table.js";

export function lastmillion(m, ctx) {
  felt(true); document.body.dataset.felt = "lk-vault";
  const it = m.a ? `It was ${m.a}${/[.!?]$/.test(m.a) ? "" : "."}` : "";
  const page = (big, line, cls = "") => ctx.screen(h("div", { class: "lp-page " + cls }, h("div", { class: "lp-big" }, big), line ? h("p", { class: "lp-line" }, line) : null));
  if (m.step === "safe") { feel.good(); page("Right!", `You’re still in. There’s ${money(m.pot)} in the tank.`); }
  else if (m.step === "out") { feel.bad(); page("You’re out!", `${m.late ? "You ran out of time. " : ""}${it} Answer along for fun if you like.`, "fell"); }
  else if (m.step === "fun") { m.ok ? feel.good() : feel.tap(); page(m.ok ? "Right!" : m.none ? "Watch the TV" : "Not quite", `${m.ok ? "" : it + " "}${m.won ? `Your ${money(m.won)} is safe.` : m.ok ? "Shame you’re out." : ""}`); }
  else if (m.step === "walked") { feel.good(); page(money(m.won), "It’s yours. Now see if the others make you sorry.", "cash"); }
  else if (m.step === "won") { feel.good(); page(money(m.won), "The biggest haul. You win!", "cash"); }
  else if (m.step === "over") page(m.won ? money(m.won) : "Nothing", `${m.who} won with ${money(m.top)}.`, m.won ? "cash" : "");
  else page(m.big || "The Last Million", m.text || "Watch the TV.");
}

/** Walk or stay (phone/party.js picks it for look: "vault"). */
export function vault(m, ctx) {
  let done = false; const bar = h("i");
  const go = (id, el) => { if (done) return; done = true; id === "walk" ? feel.good() : feel.whoosh(); el.classList.add("hit"); setTimeout(() => ctx.answer(m.id, id), 260); };
  const card = (id, small, n) => h("button", { type: "button", class: `lm-btn ${id}`, onclick: (e) => go(id, e.currentTarget) }, h("small", {}, small), h("b", {}, money(n)));
  if (m.ms) ctx.clock(runClock(m.ms, (f) => { bar.style.width = f * 100 + "%"; }));
  ctx.screen(h("div", { class: "lp-choose" }, h("div", { class: "pk-bar" }, bar), h("div", { class: "lp-top" }, h("div", { class: "lp-big" }, m.alone ? "Take the lot?" : "Walk or stay?"), h("p", { class: "lp-line" }, m.alone ? "You’re the last one left. One wrong answer and it’s gone." : `${m.left} of you left. It’s a secret.`)),
    h("div", { class: "lp-tank", "aria-hidden": "true" }), h("div", { class: "lp-btns" }, card("walk", m.alone ? "Take it and go" : "Walk with", m.share), card("stay", m.alone ? "Play on for" : "Stay, with this in the tank", m.stay))));
}
