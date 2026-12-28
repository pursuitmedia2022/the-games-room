// Bums on Seats on the phone (games/table/bums-on-seats.js). The TV sends { t: "bums", step, id, side, title, L, R, ... }: "board" (pick a square), "buzz" (the button, asleep for the first
// `wait` ms), "type" (one answer), "pick" (one of a list) and "watch". We answer { t: "bumsa", id, v }.
import { h } from "../lib/util.js";
import { feel, runClock } from "./kit.js";

const SIDE = { L: "Stage Left", R: "Stage Right" };
let clock = null, wake = 0;

export function bums(m, ctx) {
  clock?.stop?.(); clock = null; clearTimeout(wake); const bar = h("div", { class: "bmp-bar" }, h("i")); let sent = false;
  const page = (c, ...kids) => { ctx.screen(h("div", { class: `bmp ${m.side} ${c}` }, ...kids)); if (m.ms) clock = runClock(m.ms, (f) => { bar.firstChild.style.transform = `scaleX(${f})`; bar.classList.toggle("low", f < .25); }); };
  const head = (t) => h("h3", { class: "bmp-round" }, t), ask = (t) => h("p", { class: "bmp-q" }, t);
  const once = (v, text) => { if (sent) return; sent = true; feel.thunk(); ctx.send({ t: "bumsa", id: m.id, v }); clock?.stop?.(); m.ms = 0; page("", head(m.title), h("p", { class: "bmp-big" }, text), h("p", { class: "bmp-line" }, "Eyes on the TV")); };

  if (m.step === "board") {
    feel.buzz(); return page("board", bar, head("Pick a square"), h("div", { class: "bmp-cats" }, m.cats.map((name, c) => (m.left[c].some(Boolean) ? h("div", { class: "bmp-cat" }, h("b", {}, name), h("div", {}, m.pay.map((n, r) => h("button", { type: "button", class: "bmp-tile", disabled: !m.left[c][r], "aria-label": `${name}, ${n} seats`, onclick: () => once([c, r], `${name}, for ${n}`) }, n)))) : null))));
  }
  if (m.step === "buzz") {
    const b = h("button", { type: "button", class: "bmp-buzz off", disabled: true, onclick: () => once(1, "Buzzed!") }, "Wait for it…"); page("buzz", bar, ask(m.q), b);
    wake = setTimeout(() => { b.disabled = false; b.classList.remove("off"); b.textContent = "Buzz!"; feel.tick(); }, m.wait || 0); return;
  }
  if (m.step === "type") {
    feel.buzz(); const input = h("input", { class: "bmp-in", maxlength: 40, autocomplete: "off", autocapitalize: "sentences", autocorrect: "on", enterkeyhint: "send", placeholder: "Type your answer", "aria-label": "Your answer" });
    page("type", bar, head(m.title), ask(m.q), h("form", { class: "bmp-form", onsubmit: (e) => { e.preventDefault(); const v = input.value.trim(); if (!v) return; input.blur(); once(v, `“${v}”`); } }, input, h("button", { type: "submit", class: "bmp-go" }, "That’s my answer")), h("p", { class: "bmp-line" }, m.note)); input.focus({ preventScroll: true }); return;
  }
  if (m.step === "pick") { feel.buzz(); return page("", bar, head(m.title), ask(m.head), h("div", { class: "bmp-list" }, m.list.map(([v, t]) => h("button", { type: "button", class: "bmp-btn", onclick: () => once(v, t) }, t)))); }
  if (m.good === true) feel.good(); else if (m.good === false) feel.bad();
  page("", m.title ? head(m.title) : null, h("p", { class: "bmp-big" }, m.big), m.text ? h("p", { class: "bmp-line" }, m.text) : null, h("p", { class: "bmp-side" }, "You’re on ", h("b", {}, SIDE[m.side])), h("p", { class: "bmp-tot" }, h("span", { class: "L" }, h("b", {}, m.L), "Stage Left"), h("span", { class: "R" }, h("b", {}, m.R), "Stage Right")));
}
