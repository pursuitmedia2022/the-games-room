// Bums on Seats on the phone (games/table/bums-on-seats.js). The TV sends { t: "bums", step, id, side, title, L, R, ... }: "type" (keep typing answers; live = the TV says at once how each one
// did, with "fb"), "pick" (back one of your side's answers), "vote" (point at somebody who is playing) and "watch". We answer { t: "bumsa", id, v }.
import { h } from "../lib/util.js";
import { playerChipSvg } from "../lib/chips.js";
import { feel, runClock } from "./kit.js";

const SIDE = { L: "Stage Left", R: "Stage Right" };
let clock = null, open = null; // open: the page you are typing on

export function bums(m, ctx) {
  if (m.step === "fb") { open?.(m); return; }
  clock?.stop?.(); clock = null; open = null; const bar = h("div", { class: "bmp-bar" }, h("i")); let sent = false;
  const page = (c, ...kids) => { ctx.screen(h("div", { class: `bmp ${m.side} ${c}` }, ...kids)); if (m.ms) clock = runClock(m.ms, (f) => { bar.firstChild.style.transform = `scaleX(${f})`; bar.classList.toggle("low", f < .25); }); };
  const send = (v) => ctx.send({ t: "bumsa", id: m.id, v }), head = (t) => h("h3", { class: "bmp-round" }, t), ask = (t) => h("p", { class: "bmp-q" }, t);
  const once = (v, text) => { if (sent) return; sent = true; feel.thunk(); send(v); clock?.stop?.(); m.ms = 0; page("", head(m.title), h("p", { class: "bmp-big" }, text), h("p", { class: "bmp-line" }, "Eyes on the TV")); };

  if (m.step === "type") {
    let left = m.max; feel.buzz(); const got = h("div", { class: "bmp-got" }), input = h("input", { class: "bmp-in", maxlength: 32, autocomplete: "off", autocapitalize: "sentences", autocorrect: "on", enterkeyhint: "send", placeholder: "Type an answer", "aria-label": "Your answer" }), note = h("p", { class: "bmp-line" }, m.note), btn = h("button", { type: "submit", class: "bmp-go" }, m.go);
    const form = h("form", { class: "bmp-form", onsubmit: (e) => {
      e.preventDefault(); const v = input.value.trim(); if (!v || left <= 0) return; feel.thunk(); send(v); input.value = ""; left--; if (!m.live) got.prepend(h("span", {}, v));
      if (left <= 0) { input.disabled = btn.disabled = true; input.placeholder = "That’s your lot!"; note.textContent = "Eyes on the TV"; input.blur(); } else input.focus();
    } }, input, btn);
    open = (r) => { got.prepend(h("span", { class: r.ok ? "yes" : "no" }, r.text)); r.ok ? feel.good() : feel.bad(); };
    page("type", bar, head(m.title), ask(m.q), form, note, got); input.focus({ preventScroll: true }); return;
  }
  if (m.step === "pick") { feel.buzz(); return page("", bar, head(m.title), ask(m.head), h("div", { class: "bmp-list" }, m.list.map(([v, t]) => h("button", { type: "button", class: "bmp-btn", onclick: () => once(v, `“${t}” it is!`) }, t)))); }
  if (m.step === "vote") { feel.buzz(); return page("vote", bar, head(m.title), ask(m.q), h("div", { class: "bmp-who" }, m.list.map(([name, icon, color], i) => h("button", { type: "button", class: "bmp-btn", onclick: () => once(i, `${name}. Harsh, but fair.`) }, h("i", { "aria-hidden": "true", html: playerChipSvg(color, icon) }), h("b", { class: name.length > 9 ? "long" : "" }, name))))); }
  if (m.good === true) feel.good();
  page("", m.title ? head(m.title) : null, h("p", { class: "bmp-big" }, m.big), m.text ? h("p", { class: "bmp-line" }, m.text) : null, h("p", { class: "bmp-side" }, "You’re on ", h("b", {}, SIDE[m.side])), h("p", { class: "bmp-tot" }, h("span", { class: "L" }, h("b", {}, m.L), "Stage Left"), h("span", { class: "R" }, h("b", {}, m.R), "Stage Right")));
}
