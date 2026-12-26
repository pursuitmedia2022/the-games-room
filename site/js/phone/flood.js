// Last Orders, Beer Flood, on the phone: the pub sign with the question on it, and your own pint. The TV sends { t: "bf", step, ... } (games/table/last-orders.js).
// flood() is the question itself (phone/party.js picks it for look: "flood").
import { h } from "../lib/util.js";
import { answerChip } from "../lib/chips.js";
import { fit } from "../lib/looks.js";
import { tankard } from "../lib/flood.js";
import { feel, runClock } from "./kit.js";
import { felt } from "./table.js";

const dress = () => { felt(true); document.body.dataset.felt = "lk-flood"; };
/** You, up to your middle in the foam, with your pint and your score. */
function bar(ctx, m, was = m.sips) {
  const mug = tankard(h("span", { class: "bf-name" }, "Score"), h("b", {}, (m.score || 0).toLocaleString())); mug.set(was || 0);
  if (was !== m.sips) setTimeout(() => mug.set(m.sips), 600);
  return h("div", { class: "bfp-bar" }, h("div", { class: "bfp-me" }, ctx.chip()), mug.el);
}

export function floodPage(m, ctx) {
  dress();
  const page = (big, line, cls, was) => { ctx.screen(h("div", { class: "bfp " + cls }, bar(ctx, m, was), h("div", { class: "bfp-sign" }, h("div", { class: "bf-big" }, big), h("p", {}, line)))); fit(document.querySelector(".bfp .bf-big"), 46, 26); };
  if (m.step === "ok") { feel.good(); page(`+${m.pts}`, "That’s right! Up goes your stool.", "ok"); }
  else if (m.step === "no") { feel.bad(); page(m.none ? "Too slow! Sip" : "Take a sip", `It was ${m.a}.`, "no", m.sips - 1); }
  else page(m.big || "Get ready", m.text || "Watch the TV.", "");
}

export function flood(m, ctx) {
  dress(); let done = false; const fill = h("i"), time = h("div", { class: "pk-bar" }, fill), q = h("p", { class: "question" }, m.q);
  const rows = h("div", { class: "bfp-answers" }, m.options.map((o, i) => h("button", { type: "button", class: "bfp-answer", onclick: (e) => {
    if (done) return; done = true; feel.thunk(); e.currentTarget.classList.add("on"); rows.classList.add("locked"); setTimeout(() => ctx.answer(m.id, o), 320);
  } }, answerChip(i, "key"), h("span", {}, o))));
  if (m.ms) ctx.clock(runClock(m.ms, (f) => { fill.style.width = f * 100 + "%"; time.classList.toggle("low", f < .25); }));
  ctx.screen(h("div", { class: "bfp ask" }, bar(ctx, m), h("div", { class: "bfp-sign" }, h("small", {}, `Round ${m.round}, ${m.sub}`), q, rows), time));
  fit(q, 25, 16); rows.querySelectorAll(".bfp-answer span:last-child").forEach((s) => fit(s, 19, 13));
}
