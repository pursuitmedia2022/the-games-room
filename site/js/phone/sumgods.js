// Sum of the Gods on the phone. sgpad, sgpick, sgsum and sglift are the asks (phone/party.js picks them by look); sumgods() is everything else:
// how you did, and the two races of the gods' challenges (the flood and the hearts), where every message from the TV is the whole picture.
// sglift is Hercules' bar, sgask everything newer than that; Athena's riddles use sgsum.
import { h } from "../lib/util.js";
import { LEVELS, PLATES, work } from "../lib/sums.js";
import { sumPad, keyPad, platePad, heartPad, askPad } from "../lib/sumpad.js";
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
  const card = (l) => h("button", { type: "button", class: `sg-tab ${l.id}`, onclick: (e) => { if (done) return; done = true; feel.thunk(); e.currentTarget.classList.add("hit"); setTimeout(() => ctx.answer(m.id, l.id), 260); } }, h("div", { class: "sg-tabtop" }, h("b", {}, l.n), h("span", {}, `+${l.up}`)), h("p", {}, l.about));
  ctx.screen(h("div", { class: "sgp-play" }, clock(m, ctx), h("div", { class: "sgp-head" }, "How brave are you?"), h("div", { class: "sgp-tabs" }, LEVELS.map(card)), h("p", { class: "sgp-line" }, "It’s a secret. Get it wrong and you lose 200.")));
}
/** Then the sum itself. */
export function sgsum(m, ctx) {
  wear(); let done = false;
  const go = (v) => { if (done) return; done = true; pad.stop(); feel.thunk(); ctx.answer(m.id, v); }, pad = keyPad({ sound, onGo: go });
  ctx.screen(h("div", { class: "sgp-play" }, clock(m, ctx, () => { if (!done && pad.value() !== null) go(pad.value()); }), h("div", { class: `sgp-top sum ${m.long ? "long" : ""}` }, h("small", {}, m.head || `${m.level}, for ${m.up} points`), h("div", { class: "sgp-sum" }, m.sum), pad.out), pad.el));
}

/** Hercules' Gym: the plates that make his weight. */
export function sglift(m, ctx) {
  wear(); let done = false; const list = h("p", { class: "sgp-onbar" }, "Nothing on the bar yet");
  const go = (on) => { if (done) return; done = true; pad.stop(); feel.thunk(); ctx.answer(m.id, on); }, pad = platePad({ sound, onGo: go, onChange: (l) => { list.textContent = l.map((i) => PLATES[i]).join(" + ") || "Nothing on the bar yet"; } });
  ctx.screen(h("div", { class: "sgp-play" }, clock(m, ctx, () => { if (!done && pad.on().length) go(pad.on()); }), h("div", { class: "sgp-top" }, h("div", { class: "sgp-want" }, h("small", {}, "Load exactly"), h("b", {}, m.target)), list), pad.el));
}

/** Everything else that is asked once: m.spec is what lib/sumpad.js askPad draws. head: the words, sum: the sum in big letters, list: the lines of a bill. */
export function sgask(m, ctx) {
  wear(); let done = false; const { spec } = m, line = h("div", { class: "sgp-prog", "aria-live": "polite" }), blank = { many: "Tap as many as you like.", three: "Tap three. The same one twice is fine.", signs: "Tap a sign for each gap.", coins: "Tap the coins.", choice: "", key: "" }[spec.kind];
  const go = (v) => { if (done) return; done = true; pad.stop(); feel.thunk(); setTimeout(() => ctx.answer(m.id, v), spec.kind === "choice" ? 260 : 0); };
  const pad = askPad(spec, { sound, onGo: go, label: m.label, onChange: (t) => { line.textContent = t || blank; } });
  ctx.screen(h("div", { class: `sgp-play ask-${spec.kind}` }, clock(m, ctx, () => { const v = pad.value(); if (!done && v !== null) go(v); }), h("div", { class: `sgp-top sum ${m.head?.length > 34 ? "wordy" : ""}` }, m.head ? h("small", {}, m.head) : null, m.list ? h("div", { class: "sgp-bill" }, m.list.map((t) => h("div", {}, t))) : null, m.sum ? h("div", { class: "sgp-sum" }, m.sum) : null, pad.out || (blank ? line : null)), pad.el));
}

let live = null; // the race that is on the screen: { round, el, news(m) }
const race = (m, ctx, make) => { if (live?.round !== m.round || !live.el.isConnected) { wear(); live = { round: m.round, ...make() }; ctx.screen(live.el); } live.news(m); };
/** Poseidon's Flood: one quick sum after another. The answer is judged here at once, and again on the TV. */
const flood = (m, ctx) => race(m, ctx, () => {
  let i = m.at, right = m.right, over = false; const q = h("div", { class: "sgp-sum" }), count = h("b"), note = h("div", { class: "sgp-note", "aria-live": "polite" });
  const pad = keyPad({ sound, label: "Go", onGo: (v) => { if (over || !m.sums[i]) return; const s = m.sums[i], ok = v === work(...s); ctx.send({ t: "dive", round: m.round, i, v }); i++; if (ok) right++; ok ? feel.good() : feel.bad(); note.className = `sgp-note ${ok ? "ok" : "no"}`; note.textContent = m.weigh ? (ok ? "A gold bar for your side!" : `One for Zeus. ${s.join(" ")} = ${work(...s)}`) : ok ? (right < m.need ? `Up you go! ${m.need - right} more to stay dry.` : "Dry! Keep climbing.") : `No, ${s.join(" ")} = ${work(...s)}`; next(); } });
  const next = () => { q.textContent = m.sums[i] ? `${m.sums[i].join(" ")} =` : "All done!"; count.textContent = right; pad.clear(); if (!m.sums[i]) pad.stop(); };
  note.textContent = m.weigh ? "Every right answer is a gold bar." : `Get ${m.need} right to stay dry.`; next();
  return { el: h("div", { class: "sgp-play" }, clock({ ms: m.ms }, ctx, () => { over = true; }), h("div", { class: "sgp-count" }, h("span", {}, "Quick sums!"), h("span", {}, m.weigh ? "Gold bars " : "Right ", count)), h("div", { class: "sgp-top sum quick" }, q, pad.out), note, pad.el), news() {} };
});
/** Aphrodite's Matchmaking: the same eight hearts as everybody else. */
const hearts = (m, ctx) => race(m, ctx, () => {
  const count = h("b"), note = h("div", { class: "sgp-note", "aria-live": "polite" }, "Tap two hearts that make 100."), pad = heartPad({ sound, onPair: (a, b) => { feel.whoosh(); ctx.send({ t: "match", round: m.round, a, b }); } });
  return { el: h("div", { class: "sgp-play" }, clock({ ms: m.ms }, ctx), h("div", { class: "sgp-count" }, h("span", {}, "Make 100"), h("span", {}, "Couples ", count)), pad.el, note), news(m) {
    pad.set(m.board); count.textContent = m.n; const s = m.said; if (!s) return; s.ok ? feel.good() : feel.bad(); if (s.ok === false) pad.sulk(2000); note.className = `sgp-note ${s.ok ? "ok" : "no"}`;
    note.textContent = s.late ? `Too late! ${s.late} got ${s.n}.` : s.ok ? `${s.a} and ${s.b}! 50 points.` : `${s.a} and ${s.b} make ${s.a + s.b}. Have a think.`; } };
});

export function sumgods(m, ctx) {
  if (m.step === "flood") return flood(m, ctx);
  if (m.step === "hearts") return hearts(m, ctx);
  live = null; wear(); const god = m.god || godOf(ctx.color());
  if (m.step === "did") { m.ok ? feel.good() : feel.bad(); page(ctx, god, m.big, m.text, h("div", { class: `sgp-by ${m.by < 0 ? "down" : ""}` }, `${big(m.score)} points`, m.place ? `. You’re ${m.place}.` : ".")); if (m.by) document.querySelector(".sgp-page .sg-god")?.append(popEl(m.by)); }
  else if (m.step === "end") { m.won ? feel.good() : feel.tap(); page(ctx, god, m.big, m.text); }
  else page(ctx, m.face || god, m.big || "Sum of the Gods", m.text || "Watch the TV.", h("div", { class: "sgp-by" }, `You are ${godName(god)}.`));
}
