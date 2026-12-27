// Take Me to Your Letter on the phone (games/table/take-me-to-your-letter.js). The TV sends { t: "ly", step, head, cells, purse, total, tried, ... }: "watch" (somebody else's go, with
// "I know it!"), "act" (your go: flick the wheel up, buy a vowel or solve it), "letter", "who" (pick a person for a power), "solve" (fill in the gaps), "spinning", "up" (abducted)
// and "solved". We answer { t: "lya", id, v }, or { t: "lyb", round } when somebody shouts out. The message itself is at the top of nearly every page.
import { h } from "../lib/util.js";
import { feel, drag, runClock } from "./kit.js";

const ABC = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ"], VOW = "AEIOU", cash = (n) => "$" + Math.round(n || 0).toLocaleString("en-US");
const big = (t, c = "") => h("div", { class: "lyp-big " + c }, t), line = (t) => (t ? h("p", { class: "lyp-line" }, t) : null);
let clock = null, was = "", buzzed = "";

/** The message, with its gaps. typed: what you have put in them so far. */
function board(m, typed = null) {
  let b = 0; const word = (w) => h("span", { class: "lyp-w" }, [...w].map((c) => { if (c !== "_") return h("i", { class: /[A-Z]/.test(c) ? "y" : "p" }, c); const i = b++; return h("i", { class: typed === null ? "" : i === typed.length ? "me at" : "me" }, typed?.[i] || ""); }));
  return h("div", { class: "lyp-board" }, h("small", {}, m.head), h("div", { class: "lyp-msg" }, m.cells.split(" ").map(word)));
}
const purse = (m) => h("div", { class: "lyp-purse" }, h("span", {}, "This round ", h("b", {}, cash(m.purse))), h("span", {}, "All up ", h("b", {}, cash(m.total))));
const keys = (ok, tap) => h("div", { class: "lyp-keys" }, ABC.map((c) => h("button", { type: "button", class: "lyp-k" + (VOW.includes(c) ? " v" : ""), disabled: !ok(c), onclick: () => tap(c) }, c)));

export function letter(m, ctx) {
  clock?.stop?.(); clock = null; const bar = h("div", { class: "lyp-bar" }, h("i")); let sent = false;
  const page = (c, ...kids) => { ctx.screen(h("div", { class: "lyp " + c }, ...kids)); if (m.ms) clock = runClock(m.ms, (f) => { bar.firstChild.style.transform = `scaleX(${f})`; bar.classList.toggle("low", f < .25); }); };
  const send = (v) => { if (sent) return; sent = true; clock?.stop?.(); ctx.send({ t: "lya", id: m.id, v }); };
  if (m.step !== was && ["act", "solve", "who"].includes(m.step)) feel.buzz(); was = m.step;

  if (m.step === "act") return act(m, page, send, bar);
  if (m.step === "letter") { const ok = (c) => VOW.includes(c) === !!m.vowel && !m.tried.includes(c); return page("", bar, board(m), big(m.vowel ? "Pick a vowel" : "Pick a letter"), keys(ok, (c) => { feel.thunk(); send(c); page("", board(m), big(c), line("Eyes on the TV")); })); }
  if (m.step === "who") return page("", bar, big(m.title), h("div", { class: "lyp-who" }, m.list.map(([i, name, money]) => h("button", { type: "button", class: "lyp-btn", onclick: () => { feel.thunk(); send(i); } }, h("span", {}, name), h("b", {}, money))), m.keep ? h("button", { type: "button", class: "lyp-btn keep", onclick: () => { feel.tap(); send(-1); } }, m.keep) : null));
  if (m.step === "solve") {
    let typed = ""; const N = [...m.cells].filter((c) => c === "_").length;
    const draw = () => { const full = typed.length >= N; ctx.screen(h("div", { class: "lyp solve" }, bar, board(m, typed), keys(() => !full, (c) => { feel.tick(); typed += c; draw(); }),
      h("div", { class: "lyp-row" }, h("button", { type: "button", class: "lyp-btn keep", onclick: () => { feel.tap(); typed = typed.slice(0, -1); draw(); } }, "Rub out"), h("button", { type: "button", class: "lyp-btn go", disabled: !full, onclick: () => { feel.thunk(); send(typed); page("", board({ ...m, cells: m.cells }, typed), line("Eyes on the TV")); } }, "That’s it!")))); };
    draw(); clock = runClock(m.ms, (f) => { bar.firstChild.style.transform = `scaleX(${f})`; bar.classList.toggle("low", f < .25); }); return;
  }
  if (m.step === "spinning") return page("", h("i", { class: "lyp-wheel spin" }), big("Round she goes!"), line("Watch the TV"), purse(m));
  if (m.step === "up") { feel.bad(); return page("up", h("i", { class: "lyp-ship" }), big("You’ve been abducted!", "g"), line(m.lost === "$0" ? "Luckily you had nothing to lose." : `The aliens kept your ${m.lost}.`)); }
  if (m.step === "solved") { m.mine ? feel.good() : feel.tick(); return page("", big(m.mine ? "You got it!" : `${m.who} got it`, "g"), board({ ...m, cells: m.text }), line(m.mine ? `${m.bonus} bonus. Your planet is proud.` : "Never mind. Another message is coming."), purse(m)); }
  // somebody else's go
  const key = `${m.round}:${m.cells}`, know = m.buzz ? h("button", { type: "button", class: "lyp-know", disabled: buzzed === key, onclick: () => { buzzed = key; know.disabled = true; feel.thunk(); ctx.send({ t: "lyb", round: m.round }); } }, h("b", {}, "I know it!"), h("small", {}, "Get it wrong and you miss a go")) : null;
  page("", m.head ? board(m) : big("Message from Earth", "g"), m.mine ? line("Watch the TV") : m.who ? line(`${m.who} is playing`) : line("Watch the TV"), m.ice ? line("You’re frozen. You miss your next go.") : m.hush ? line("No more guesses until your next go.") : null, know, m.head ? purse(m) : null, m.cow ? h("div", { class: "lyp-cow" }, "Super Cow has your back") : null);
}

/** Your go. The wheel is flicked with a finger, any way round; a tap gives it an ordinary push. */
function act(m, page, send, bar) {
  const w = h("i", { class: "lyp-wheel" }), zone = m.can.spin ? h("div", { class: "lyp-flick", role: "button", tabindex: "0", "aria-label": "Spin the saucer" }, w, h("b", {}, "Flick the saucer!")) : null; let gone = false;
  const go = (p) => { if (gone) return; gone = true; feel.whoosh(); w.classList.add("spin"); send({ a: "spin", p }); };
  if (zone) drag(zone, { move: (dx, dy) => { if (!gone) w.style.transform = `rotate(${(dx + dy) * .5}deg)`; }, end: (dx, dy, vx, vy) => go(Math.max(0, Math.min(1, Math.hypot(vx, vy) / 2.4))), tap: () => go(.4) });
  zone?.addEventListener("keydown", (e) => { if (e.key === "Enter") go(.5); });
  const btn = (t, a) => h("button", { type: "button", class: "lyp-btn", onclick: () => { feel.tap(); send({ a }); } }, t);
  page("act", bar, board(m), zone, h("div", { class: "lyp-row" }, m.can.vowel ? btn("Buy a vowel, $250", "vowel") : null, m.can.solve ? btn("Solve it", "solve") : null), purse(m));
}
