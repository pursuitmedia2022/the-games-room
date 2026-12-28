// Mine's Bigger on the phone (games/table/mines-bigger.js). The TV sends { t: "mb", step, ... }: "roll" (the next stone and how fast it swings), "drop" (it is swinging: tap!), "landed" (how it went),
// "out" (your tower fell down), "won" and "over". Eyes stay on the TV, so the whole screen is the button. We answer { t: "mbd", id, at } the moment the finger comes down;
// at = how long after "drop" arrived that was, so the TV can take off the time the messages spend travelling.
import { h } from "../lib/util.js";
import { feel } from "./kit.js";

const big = (t) => h("div", { class: "bp-big" }, t), line = (t) => (t ? h("p", { class: "bp-line" }, t) : null), m1 = (n) => `${n} m`;
const count = (n) => h("div", { class: "bp-n" }, String(n), h("small", {}, n === 1 ? "metre high" : "metres high"));
/** A stone the way the TV draws it: s = { pic, of: how many patterns, k: which one, w: width, tall: metres }. */
const slab = (s) => h("i", { class: "bp-slab", style: { "--p": `url(/brand/pyramid/drop/s-${s.pic}.webp)`, "--of": s.of, "--at": s.of > 1 ? s.k / (s.of - 1) : 0, "--r": s.w * 4 / s.tall } });
let next = { pic: "scarab", of: 1, k: 0, w: 1.16, tall: 3 };

export function pyramid(m, ctx) {
  const page = (...kids) => ctx.screen(h("div", { class: "bp" }, ...kids));
  if (m.step === "roll") { next = m; return page(big(m.name), slab(m), line(`${m1(m.tall)} tall. ${m.swing}.`), count(m.n)); }
  if (m.step === "drop") return drop(m, ctx);
  if (m.step === "landed") {
    if (m.what === "miss") { feel.bad(); return page(big("Missed!"), line("Only that stone is gone. Try again."), count(m.n)); }
    if (m.what === "perfect") { feel.good(); return page(big("Perfect!"), line("That’s worth extra."), count(m.n)); }
    return page(big(m.lean ? "It’s leaning!" : "Nicely down"), line(m.lean ? `Drop the next one more to the ${m.lean > 0 ? "left" : "right"}.` : ""), count(m.n));
  }
  if (m.step === "out") return page(big("Timber!"), count(m.best), line("Your tower fell down. That height still counts."));
  if (m.step === "won") { feel.good(); return page(big("Yours is biggest!"), count(m.n), line("The Pharaoh is moving in.")); }
  if (m.step === "over") return page(big(`${m.who} wins`), line(`Theirs reached ${m1(m.big)}. Yours reached ${m1(m.n)}.`));
  page(slab(next), big("The tallest tower wins"), line(m.text || "Watch the TV."));
}

function drop(m, ctx) {
  const came = performance.now(); feel.tick(); let sent = false;
  const b = h("button", { type: "button", class: "bp-drop", "aria-label": "Drop the stone" }, slab(next), h("b", {}, "Drop it!"), h("span", { class: "bp-hint" }, "Watch the TV and tap anywhere"));
  const go = () => { if (sent) return; sent = true; ctx.send({ t: "mbd", id: m.id, at: Math.round(performance.now() - came) }); feel.thunk(); b.classList.add("gone"); };
  b.addEventListener("pointerdown", go); b.addEventListener("click", go);
  ctx.screen(b);
}
