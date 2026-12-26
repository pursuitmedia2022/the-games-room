// Sum of the Gods on the phone. sgpad, sgpick and sgsum are the asks (phone/party.js picks them by look); sumgods() is everything else:
// how you did, and the race against the Hydra, where every message from the TV is the whole picture (heads, time, your last swing).
import { h } from "../lib/util.js";
import { LEVELS } from "../lib/sums.js";
import { sumPad, keyPad } from "../lib/sumpad.js";
import { godEl, godOf, godName, popEl } from "../lib/gods.js";
import { feel, runClock } from "./kit.js";
import { felt } from "./table.js";

const sound = (n) => (n === "no" ? feel.bad() : n === "join" ? feel.thunk() : feel.tap());
const wear = () => { felt(true); document.body.dataset.felt = "lk-olympus"; };
const clock = (m, ctx, late) => { const fill = h("i"), el = h("div", { class: "pk-bar" }, fill); if (m.ms) ctx.clock(runClock(m.ms, (f) => { fill.style.width = f * 100 + "%"; el.classList.toggle("low", f < 0.25); if (late && f * m.ms < 900) late(); })); return el; };
const big = (n) => n.toLocaleString("en-AU");
const page = (ctx, god, title, text, extra = "") => ctx.screen(h("div", { class: "sgp-page" }, godEl(god), h("div", { class: "sgp-big" }, title), text ? h("p", { class: "sgp-line" }, text) : null, extra));

/** Round one: make Zeus's number. What you have is sent by itself just before the time runs out. */
export function sgpad(m, ctx) {
  wear(); let done = false;
  const go = (steps) => { if (done) return; done = true; pad.stop(); feel.thunk(); ctx.answer(m.id, steps); };
  const pad = sumPad({ blocks: m.blocks, sound, onGo: go, go: (v) => (v === null ? "Send" : v === m.target ? `Send ${big(v)}!` : `Send ${big(v)}`) });
  ctx.screen(h("div", { class: "sgp-play" }, clock(m, ctx, () => { if (!done && pad.steps().length) go(pad.steps()); }), h("div", { class: "sgp-top" }, h("div", { class: "sgp-want" }, h("small", {}, "Zeus wants"), h("b", {}, m.target)), pad.work), pad.el));
}
/** Round two: how hard should your sum be? */
export function sgpick(m, ctx) {
  wear(); let done = false;
  const card = (l) => h("button", { type: "button", class: `sg-tab ${l.id}`, onclick: (e) => { if (done) return; done = true; feel.thunk(); e.currentTarget.classList.add("hit"); setTimeout(() => ctx.answer(m.id, l.id), 260); } }, h("div", { class: "sg-tabtop" }, h("b", {}, l.n), h("span", {}, `up ${l.up}`)), h("p", {}, l.about));
  ctx.screen(h("div", { class: "sgp-play" }, clock(m, ctx), h("div", { class: "sgp-head" }, "How brave are you?"), h("div", { class: "sgp-tabs" }, LEVELS.map(card)), h("p", { class: "sgp-line" }, "It’s a secret. Get it wrong and you lose two blocks.")));
}
/** Then the sum itself. */
export function sgsum(m, ctx) {
  wear(); let done = false;
  const go = (v) => { if (done) return; done = true; pad.stop(); feel.thunk(); ctx.answer(m.id, v); }, pad = keyPad({ sound, onGo: go });
  ctx.screen(h("div", { class: "sgp-play" }, clock(m, ctx, () => { if (!done && pad.value() !== null) go(pad.value()); }), h("div", { class: "sgp-top sum" }, h("small", {}, `${m.level}, up ${m.up}`), h("div", { class: "sgp-sum" }, m.sum), pad.out), pad.el));
}

let fight = null; // the Hydra screen that is up: { round, el, heads, note, chops, pad }
function hydra(m, ctx) {
  if (!fight || fight.round !== m.round || !fight.el.isConnected) {
    wear(); const heads = h("div", { class: "sgp-heads" }), note = h("div", { class: "sgp-note", "aria-live": "polite" }), chops = h("b");
    const pad = sumPad({ blocks: m.blocks, hide: true, sound: (n) => { sound(n); note.textContent = ""; }, go: () => "Chop!", hint: "", onGo: (steps) => { feel.whoosh(); ctx.send({ t: "chop", round: m.round, steps }); pad.clear(); } });
    const el = h("div", { class: "sgp-play hydra" }, clock({ ms: m.ms }, ctx), h("div", { class: "sgp-count" }, h("span", {}, "Make a head’s number"), h("span", {}, "Chops ", chops)), heads, h("div", { class: "sgp-say" }, note, pad.work), pad.el);
    fight = { round: m.round, el, heads, note, chops, pad, seen: "" }; note.textContent = "Work it out before you swing."; ctx.screen(el);
  }
  const f = fight, was = new Set([...f.heads.children].map((b) => +b.textContent)); f.chops.textContent = m.chops;
  f.heads.replaceChildren(...m.heads.map((n) => h("b", { class: was.size && !was.has(n) ? "new" : "" }, n)));
  if (m.said) { const s = m.said; s.ok ? feel.good() : feel.bad(); f.note.className = `sgp-note ${s.ok ? "ok" : "no"}`; f.note.textContent = s.late ? `Too late! ${s.late} got ${s.n}.` : s.ok ? `${s.n}! Up ${s.by}.` : `You made ${big(s.n)}. Two more heads!`; }
}

export function sumgods(m, ctx) {
  if (m.step === "hydra") return hydra(m, ctx);
  fight = null; wear(); const god = m.god || godOf(ctx.color());
  if (m.step === "did") { m.ok ? feel.good() : feel.bad(); page(ctx, god, m.big, m.text, h("div", { class: `sgp-by ${m.by < 0 ? "down" : ""}` }, m.by ? `${m.by > 0 ? "Up" : "Down"} ${Math.abs(m.by)}. ` : "", `Your column is ${m.score} high.`)); if (m.by) document.querySelector(".sgp-page .sg-god")?.append(popEl(m.by)); }
  else if (m.step === "end") { m.won ? feel.good() : feel.tap(); page(ctx, god, m.big, m.text); }
  else page(ctx, god, m.big || "Sum of the Gods", m.text || "Watch the TV.", h("div", { class: "sgp-by" }, `You are ${godName(god)}.`));
}
