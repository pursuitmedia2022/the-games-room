// The Truth Machine (Lie Detector) on the phone. The TV sends { step, ... } (games/lie-detector.js): how you did, with your own tank filling up.
// truthlab() is the question itself: the claim on the machine's screen, your tank, and Truth or Lie.
import { h } from "../lib/util.js";
import { tub, FULL } from "../lib/truthlab.js";
import { feel, runClock } from "./kit.js";
import { felt } from "./table.js";

const dress = () => { felt(true); document.body.dataset.felt = "lk-lab"; };
export function truthmachine(m, ctx) {
  dress();
  const was = m.step === "gunged" ? FULL - 1 : m.step === "no" ? m.wrong - 1 : m.wrong || 0, t = tub(ctx.chip(), was), it = m.truth ? "It was the truth." : "It was a lie.";
  const page = (big, line, cls = "") => ctx.screen(h("div", { class: "tlab-page " + cls }, h("div", { class: "tlab-screen" }, h("div", { class: "tlab-big" }, big), h("p", { class: "tlab-line" }, line)), h("div", { class: "tlab-tub" }, t.el)));
  if (m.step === "ok") { feel.good(); page(`+${m.pts}`, `${it} You have ${m.score.toLocaleString()} points.`); }
  else if (m.step === "no") { feel.bad(); page(m.none ? "Too slow!" : "Wrong!", `${it} ${m.wrong === FULL - 1 ? "One more and you’re wearing it." : "In goes the gunge."}`, "bad"); requestAnimationFrame(() => t.fill(m.wrong)); }
  else if (m.step === "gunged") { feel.bad(); page("Gunged!", m.solo ? `${it} That’s your tank full.` : `${it} You’re down to ${m.score.toLocaleString()} points.`, "bad"); requestAnimationFrame(() => t.gunge()); }
  else page(m.big || "Get ready", m.text || "Watch the TV.");
}

/** Truth or lie (phone/party.js picks it for look: "truthlab"). */
export function truthlab(m, ctx) {
  let done = false; const bar = h("i");
  const go = (v, el) => { if (done) return; done = true; feel.good(); el.classList.add("hit"); el.parentNode.classList.add("locked"); setTimeout(() => ctx.answer(m.id, v), 260); };
  const btn = (v, label) => h("button", { type: "button", class: `tm-btn ${v ? "truth" : "lie"}`, onclick: (e) => go(v, e.currentTarget) }, label);
  if (m.ms) ctx.clock(runClock(m.ms, (f) => { bar.style.width = f * 100 + "%"; }));
  ctx.screen(h("div", { class: "tlab-ask" }, h("div", { class: "pk-bar" }, bar), h("div", { class: "tlab-screen" }, h("p", { class: "question pk-q" }, m.q)), h("div", { class: "tlab-tub" }, tub(ctx.chip(), m.wrong || 0).el), h("div", { class: "tlab-btns" }, btn(true, "Truth"), btn(false, "Lie"))));
}
