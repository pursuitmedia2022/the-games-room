// Don't Count Your Chickens on the phone (games/chickens.js). The TV sends { t: "ck", step, ... }: "pick" (keep an egg), "crack" (your turn), "taken" (somebody
// was faster), and what is going on while you wait. hens() is the secret choice: sell your egg to the fox, or sit on it.
import { h } from "../lib/util.js";
import { cash } from "../lib/henhouse.js";
import { feel, runClock } from "./kit.js";
import { felt } from "./table.js";

const EGG = "/brand/chickens/egg.webp";
const egg = (no, cls = "") => h("div", { class: "cp-egg " + cls }, h("img", { src: EGG, alt: "", draggable: "false" }), h("b", {}, no));
const wear = () => { felt(true); document.body.dataset.felt = "lk-hens"; };
const clockBar = (m, ctx) => { if (!m.ms) return null; const i = h("i"); ctx.clock(runClock(m.ms, (f) => { i.style.width = f * 100 + "%"; })); return h("div", { class: "pk-bar" }, i); };

export function chickens(m, ctx) {
  wear();
  if (m.step === "taken") { // the grid stays up, without those eggs
    const grid = document.querySelector(".cp-pick[data-step=pick]"); if (!grid) return;
    m.eggs.forEach((no) => { const b = grid.querySelector(`[data-egg="${no}"]`); if (!b) return; if (b.classList.contains("hit")) { feel.bad(); grid.open?.(); grid.querySelector(".cp-big").textContent = "Too slow! Pick another"; } b.classList.add("taken"); b.classList.remove("hit"); b.disabled = true; });
    return;
  }
  const page = (big, line, ...top) => ctx.screen(h("div", { class: "cp" }, ...top, big && h("div", { class: "cp-big" }, big), line ? h("p", { class: "cp-line" }, line) : null));
  const money = (n, big, line) => ctx.screen(h("div", { class: "cp" }, big && h("div", { class: "cp-big" }, big), h("div", { class: "cp-cash" }, cash(n)), line ? h("p", { class: "cp-line" }, line) : null));
  if (m.step === "pick" || m.step === "crack") {
    m.step === "crack" ? feel.buzz() : feel.tap();
    let done = false;
    const grid = h("div", { class: "cp-grid", style: { "--rows": Math.ceil(m.eggs.length / 4), "--rows2": Math.ceil(m.eggs.length / 8) } }, m.eggs.map((no) => {
      const b = h("button", { type: "button", class: "cp-pickegg", "data-egg": String(no), "aria-label": `Egg ${no}`, onclick: () => { if (done) return; done = true; feel.thunk(); b.classList.add("hit"); ctx.send({ t: "answer", id: m.id, value: no }); } }, h("img", { src: EGG, alt: "", draggable: "false" }), h("b", {}, no));
      return b;
    }));
    const el = h("div", { class: "cp-pick", "data-step": m.step }, clockBar(m, ctx), h("div", { class: "cp-big" }, m.step === "pick" ? "Pick an egg to keep" : "Crack an egg!"),
      h("p", { class: "cp-line" }, m.step === "pick" ? "You won’t know what’s in it. First in gets it." : m.own ? `You’re sitting on egg ${m.own}. Hope for something small.` : "You’ve sold, so go and spoil it for the others."), grid);
    el.open = () => { done = false; };
    ctx.screen(el);
  } else if (m.step === "mine") { feel.good(); page(m.late ? "I picked for you" : "It’s yours", "Sit tight. Nobody knows what’s in it, not even you.", egg(m.egg)); }
  else if (m.step === "sold") { const good = m.won >= m.egg; good ? feel.good() : feel.bad(); money(m.won, "Sold!", `${good ? "Good call." : "Ouch."} Your egg had ${cash(m.egg)} in it.${m.next ? " You choose the next egg to crack." : ""}`); }
  else if (m.step === "opened") { feel.good(); money(m.won, "In your egg", "Eyes on the TV."); }
  else if (m.step === "won") { feel.good(); money(m.won, "You win!", "The fox is very upset."); }
  else if (m.step === "over") money(m.won, "You got", `${m.who} won with ${cash(m.top)}.`);
  else page(m.big || "Watch the TV", m.won ? `${m.text || ""} You have ${cash(m.won)}.`.trim() : m.text, m.egg ? egg(m.egg, "small") : null);
}

/** Sell it or sit on it, or swap for the last egg (phone/party.js picks it for look: "hens"). */
export function hens(m, ctx) {
  let done = false; feel.buzz();
  const btns = m.buttons.map((b) => h("button", { type: "button", class: `cp-btn ${b.id === "sell" || b.id === "swap" ? "sell" : "sit"}`, onclick: (e) => {
    if (done) return; done = true; b.id === "sell" ? feel.good() : feel.thunk(); btns.forEach((x) => x.classList.add(x === e.currentTarget ? "hit" : "dim")); setTimeout(() => ctx.answer(m.id, b.id), 260);
  } }, b.label));
  const bar = clockBar(m, ctx);
  ctx.screen(h("div", { class: "cp" }, bar, egg(m.egg, "small"),
    m.swap ? h("div", { class: "cp-big" }, "Two eggs left") : h("div", { class: "cp-big" }, "The fox will pay"), m.swap ? null : h("div", { class: "cp-cash" }, cash(m.amount)),
    h("p", { class: "cp-line" }, m.swap ? "One of them is worth more than the other." : m.last ? "Last chance. After this you get what’s in your egg." : `The best egg left is ${cash(m.best)}. It’s a secret.`), h("div", { class: "cp-btns" }, btns)));
}
