// Behind the Wisteria on the phone (games/behind-the-wisteria.js). The TV asks { t: "bw", step }: "map" to pick a place, "puzzle" to solve it, "door" for the last riddle;
// "got", "skip" and "end" are only to look at. The puzzles are the same ones the TV plays (lib/wistpuzzles.js).
import { h } from "../lib/util.js";
import { ART, PETALS, placeOf } from "../data/wisteria.js";
import { castPic, flower, petalEl, placeGrid, riddleBox } from "../lib/wistparts.js";
import { mount } from "../lib/wistpuzzles.js";
import { feel, runClock } from "./kit.js";
import { felt } from "./table.js";

let live = null;
export function wisteria(m, ctx) {
  live?.stop(); live = null; felt(true); document.body.dataset.felt = "lk-wisteria";
  const i = h("i"), bar = h("div", { class: "wisp-bar" }, i), clock = () => { if (m.ms) ctx.clock(runClock(m.ms, (f) => (i.style.width = f * 100 + "%"))); return bar; };
  let sent = false; const send = (v) => { if (sent) return; sent = true; ctx.answer(m.id, v); };
  if (m.step === "map") { feel.buzz(); return ctx.screen(h("div", { class: "wisp" }, h("div", { class: "wisp-head" }, castPic(m.cast), h("div", {}, h("b", {}, "Where will you go?"), h("span", {}, "Nobody can see your choice.")), flower(m.have)), clock(), placeGrid(m.petals, m.have, (id, b) => { if (sent) return; feel.thunk(); b.classList.add("sel"); send(id); }))); }
  if (m.step === "puzzle") {
    feel.buzz(); const host = h("div", { class: "bw-host" }); ctx.screen(h("div", { class: "wisp wisp-play" }, h("div", { class: "wisp-top" }, h("b", {}, placeOf(m.place).name), m.cat ? h("span", {}, h("img", { src: ART + "i-cat.webp", alt: "" }), "Biscuit is helping") : null), clock(), host));
    live = mount(host, m.kind, m.d, { me: `c-${m.cast}`, feel: { tap: feel.tap, good: feel.good, bad: feel.bad }, done: (ok) => send({ ok }) }); return;
  }
  if (m.step === "door") { feel.buzz(); return ctx.screen(h("div", { class: "wisp wisp-mid" }, clock(), riddleBox(m.q, m.opts, (v) => { feel.thunk(); send(v); }, "You have all six. The door is listening."))); }
  if (m.step === "got") { const p = PETALS.find((x) => x.id === m.petal); p ? feel.good() : feel.thunk(); return ctx.screen(h("div", { class: "wisp wisp-mid" }, p ? h("div", { class: "wisp-petal" }, petalEl(p)) : castPic(m.cast, "big"), h("div", { class: "wisp-big" }, p ? `The ${p.name} petal!` : m.ok ? "So close!" : "No petal this time"), h("p", {}, p ? `That’s ${m.have.length} of 6.` : m.ok ? "Somebody was quicker. Your next puzzle will be easier." : "On to the next place."), h("div", { class: "wisp-win" }, flower(m.have)))); }
  if (m.step === "skip") return ctx.screen(h("div", { class: "wisp wisp-mid" }, h("div", { class: "wisp-big" }, "Behind the Wisteria"), h("p", {}, m.text), h("button", { type: "button", class: "bw-btn", onclick: () => { feel.tap(); ctx.send({ t: "bw", do: "skip" }); } }, m.label)));
  if (m.step === "end") { m.won ? feel.good() : feel.thunk(); return ctx.screen(h("div", { class: "wisp wisp-mid wisp-end", style: { backgroundImage: `linear-gradient(rgba(14,10,34,.1), rgba(14,10,34,.8)), url(${ART}land-${m.land}.webp)` } }, m.won ? h("img", { class: "wisp-papa", src: ART + "papa-wink.webp", alt: "Papa" }) : null, h("div", { class: "wisp-big" }, m.won ? m.name : `${m.who} opened the door!`), h("p", {}, m.won ? `“${m.papa}”` : `Behind it: ${m.name}.`))); }
}
/** Stops the puzzle when the TV moves on. */
export const wisteriaOff = () => { live?.stop(); live = null; };
