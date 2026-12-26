// Mine's Bigger on the phone (games/table/mines-bigger.js). The TV sends { t: "mb", step, ... }: "roll" (what the next stone is like), "drop" (it is swinging: tap!), "landed" (how it went),
// "out" (your tower tipped over), "won" and "over". Eyes stay on the TV, so the whole screen is the button. We answer { t: "mbd", id, at } the moment the finger comes down;
// at = how long after "drop" arrived that was, so the TV can take off the time the messages spend travelling.
import { h } from "../lib/util.js";
import { feel } from "./kit.js";

const big = (t) => h("div", { class: "bp-big" }, t), line = (t) => (t ? h("p", { class: "bp-line" }, t) : null), some = (n) => (n === 1 ? "1 stone" : `${n} stones`);
const count = (n) => h("div", { class: "bp-n" }, String(n), h("small", {}, n === 1 ? "stone high" : "stones high"));
const slab = (k, w = 1) => h("i", { class: "bp-slab", style: { "--k": k, "--w": w } });
let next = { die: "", w: 1, k: 1 };

export function pyramid(m, ctx) {
  const page = (...kids) => ctx.screen(h("div", { class: "bp" }, ...kids));
  if (m.step === "roll") { next = { die: m.die, w: m.w, k: 1 + Math.floor(Math.random() * 8) }; return page(big(m.die), slab(next.k, m.w), line("Get ready"), count(m.n)); }
  if (m.step === "drop") return drop(m, ctx);
  if (m.step === "landed") {
    if (m.what === "miss") { feel.bad(); return page(big("Missed!"), line("Only that stone is gone. Try again."), count(m.n)); }
    if (m.what === "tip") { feel.bad(); return page(big("Uh oh!"), line("It’s going over!")); }
    if (m.what === "perfect") { feel.good(); return page(big("Perfect!"), line(m.add === 1 ? "And a bonus stone" : `And ${m.add} bonus stones`), count(m.n)); }
    return page(big(m.what === "lean" ? "It’s leaning!" : "Nicely down"), line(m.what === "lean" ? "Go the other way next time." : ""), count(m.n));
  }
  if (m.step === "out") return page(big("Timber!"), count(m.best), line("Your tower tipped over. That height still counts."));
  if (m.step === "won") { feel.good(); return page(big("Yours is biggest!"), count(m.n), line("The Pharaoh is moving in.")); }
  if (m.step === "over") return page(big(`${m.who} wins`), line(`Theirs reached ${some(m.big)}. Yours reached ${m.n}.`));
  page(slab(9), big("The tallest tower wins"), line(m.text || "Watch the TV."));
}

function drop(m, ctx) {
  const came = performance.now(); feel.tick(); let sent = false;
  const b = h("button", { type: "button", class: "bp-drop", "aria-label": "Drop the stone" }, slab(next.k, next.w), h("b", {}, "Drop it!"), h("span", { class: "bp-hint" }, "Watch the TV and tap anywhere"));
  const go = () => { if (sent) return; sent = true; ctx.send({ t: "mbd", id: m.id, at: Math.round(performance.now() - came) }); feel.thunk(); b.classList.add("gone"); };
  b.addEventListener("pointerdown", go); b.addEventListener("click", go);
  ctx.screen(b);
}
