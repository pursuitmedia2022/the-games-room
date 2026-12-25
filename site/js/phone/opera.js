// Sound Check on the phone. The TV sends { step, n, ... } (games/sound-check.js): your candles and what just happened to them.
// The questions are ordinary asks; haunt() is a ghost choosing whose candle to blow out.
import { h } from "../lib/util.js";
import { chipEl } from "../lib/players.js";
import { feel, runClock } from "./kit.js";
import { felt } from "./table.js";

const candles = (n, was = n, cls = "") => h("div", { class: "oq-candles " + cls, role: "img", "aria-label": `${n} of 3 candles lit` }, [0, 1, 2].map((i) => {
  const f = h("i", { class: "op-flame" + (i >= Math.max(n, was) ? " out" : "") }, h("i"), h("u")); f.style.setProperty("--d", `${-i * .4}s`);
  if (was > n && i >= n && i < was) setTimeout(() => f.classList.add("out"), 700); // it goes out while you watch
  return h("span", {}, h("img", { src: "/brand/sound-check/candle.webp", alt: "" }), f); }));

export function opera(m, ctx) {
  felt(true); document.body.dataset.felt = "lk-opera";
  const it = m.a ? `It was ${m.a}${/[.!?]$/.test(m.a) ? "" : "."}` : "", n = m.n || 0, late = m.late ? "You ran out of time. " : "", s = (k) => (k === 1 ? "One candle left." : `${["No", "One", "Two", "Three"][k]} candles left.`);
  const page = (big, line, was = n, cls = "") => ctx.screen(h("div", { class: "oq-page " + cls }, candles(n, was), h("div", { class: "oq-big" }, big), line ? h("p", { class: "oq-line" }, line) : null));
  if (m.step === "safe") { feel.good(); page(m.relit ? "A candle’s back!" : "Right!", m.relit ? "That’s three in a row." : `${m.pts} points, and your candles are safe.`); }
  else if (m.step === "lost") { feel.bad(); page("Puff!", `${late}${it} ${s(n)}`, n + 1); }
  else if (m.step === "spared") { feel.bad(); page("That was close", `${it} Your candle lit itself again.`); }
  else if (m.step === "out") { feel.bad(); page("Lights out!", m.solo ? `${late}${it}` : `${late}${it} You’re a ghost now. Get a question right and you can blow out somebody else’s candle.`, 1, "dead"); }
  else if (m.step === "fun") { m.ok ? feel.good() : feel.tap(); page(m.ok ? "Right!" : m.none ? "Boo" : "Not quite", m.ok ? "Get ready to haunt somebody." : `${it} Try the next one.`, 0, "dead"); }
  else if (m.step === "haunted") { feel.bad(); page(m.out ? "Lights out!" : `${m.by} got you`, m.out ? `${m.by} blew out your last candle and took your place. Get one right and you can haunt them back.` : `They blew out one of your candles. ${s(n)}`, n + 1, m.out ? "dead" : ""); }
  else if (m.step === "haunts") { feel.good(); page("Got them!", `${m.who} has ${m.left === 1 ? "one candle" : `${m.left} candles`} left.`, 0, "dead"); }
  else if (m.step === "missed") page(m.late ? "Too slow" : "Too late", m.late ? "You didn’t choose anybody." : `Another ghost got ${m.who} first.`, 0, "dead");
  else if (m.step === "back") { feel.good(); page("You’re back!", `That was ${m.who}’s last candle. You have one, so look after it.`); }
  else if (m.step === "won") { feel.good(); page("Take a bow!", `${m.score} points.`, n, "bow"); }
  else if (m.step === "over") page(m.solo ? "The Phantom wins" : "Final curtain", m.solo ? `${m.score} points.` : `${m.who} won. You scored ${m.score}.`, n, n ? "" : "dead");
  else page(m.big || "Sound Check", m.text || "Watch the TV.", n, n ? "" : "dead");
}

/** Whose candle? (phone/party.js picks it for look: "haunt".) */
export function haunt(m, ctx) {
  let done = false; const bar = h("i"), many = m.seats.length > 4;
  const go = (id, el) => { if (done) return; done = true; feel.whoosh(); el.classList.add("hit"); setTimeout(() => ctx.answer(m.id, id), 320); };
  if (m.ms) ctx.clock(runClock(m.ms, (f) => { bar.style.width = f * 100 + "%"; }));
  ctx.screen(h("div", { class: "oq-haunt" }, h("div", { class: "pk-bar" }, bar), h("div", { class: "oq-big" }, "Haunt who?"), h("p", { class: "oq-line" }, "Blow out a last candle and you take their place."),
    h("div", { class: "oq-seats" + (many ? " many" : "") }, m.seats.map((s) => h("button", { type: "button", class: "oq-seat", onclick: (e) => go(s.id, e.currentTarget), "aria-label": `${s.name}, ${s.n} candles` },
      chipEl(s, "oq-chip"), h("b", {}, s.name), h("span", { class: "oq-dots" }, [0, 1, 2].map((i) => { const f = h("i", { class: "op-flame" + (i >= s.n ? " out" : "") }, h("i"), h("u")); f.style.setProperty("--d", `${-i * .3}s`); return f; })))))));
}
