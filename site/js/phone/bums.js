// The quiz board on the phone (games/table/rich-pickings.js). The TV sends { t: "bums", step, id, title, cash, ... }: "board" (pick a square), "buzz" (the button, asleep for the first `wait` ms),
// "type" (one answer), "pick" (one of a list), "tour" (Dickie is showing everybody round; buzz = try the button) and "watch". We answer { t: "bumsa", id, v }.
import { h } from "../lib/util.js";
import { feel, runClock } from "./kit.js";
import { money } from "../lib/bumsrules.js";

let clock = null, wake = 0;

export function bums(m, ctx) {
  clock?.stop?.(); clock = null; clearTimeout(wake); const bar = h("div", { class: "bmp-bar" }, h("i")); let sent = false;
  const page = (c, ...kids) => { ctx.screen(h("div", { class: `bmp ${c}` }, ...kids)); if (m.ms) clock = runClock(m.ms, (f) => { bar.firstChild.style.transform = `scaleX(${f})`; bar.classList.toggle("low", f < .25); }); };
  const head = (t) => h("h3", { class: "bmp-round" }, t), ask = (t) => h("p", { class: "bmp-q" }, t);
  const once = (v, text) => { if (sent) return; sent = true; feel.thunk(); ctx.send({ t: "bumsa", id: m.id, v }); clock?.stop?.(); m.ms = 0; page("", head(m.title), h("p", { class: "bmp-big" }, text), h("p", { class: "bmp-line" }, "Eyes on the TV")); };

  if (m.step === "board") {
    feel.buzz(); return page("board", bar, head("Pick a square"), h("div", { class: "bmp-cats" }, m.cats.map((name, c) => (m.left[c].some(Boolean) ? h("div", { class: "bmp-cat" }, h("b", {}, name), h("div", {}, m.pay.map((n, r) => h("button", { type: "button", class: "bmp-tile", disabled: !m.left[c][r], "aria-label": `${name}, ${money(n)}`, onclick: () => once([c, r], `${name}, for ${money(n)}`) }, money(n))))) : null))));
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
  if (m.step === "tour") {
    m.ms = 0; const skip = h("button", { type: "button", class: "bmp-btn bmp-skip", onclick: () => ctx.send({ t: "bumsa", id: m.id, v: "skip" }) }, "Skip");
    return page("buzz", h("p", { class: "bmp-big" }, m.text), m.buzz ? h("button", { type: "button", class: "bmp-buzz", onclick: () => { feel.thunk(); ctx.send({ t: "bumsa", id: m.id, v: 1 }); } }, "Buzz!") : h("p", { class: "bmp-line" }, "Dickie is showing you round on the TV"), skip);
  }
  if (m.good === true) feel.good(); else if (m.good === false) feel.bad();
  page("", m.title ? head(m.title) : null, h("p", { class: "bmp-big" }, m.big), m.text ? h("p", { class: "bmp-line" }, m.text) : null, h("p", { class: "bmp-cash" }, "You have", h("b", { class: m.cash < 0 ? "minus" : "" }, money(m.cash))));
}
