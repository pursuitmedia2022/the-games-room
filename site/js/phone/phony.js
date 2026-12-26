// Phony phone screens in the Masquerade look (Kevin 2026-12-25). Your secret card lies under a mask: hold to lift it, let
// go and it hides again. Everyone's card looks, feels and buzzes the same, so nobody can spot the Phony's phone.
// pn(m, ctx) answers an "ask"; pnIdle(m, screen) is the waiting screen between turns (t: "pn").
import { h } from "../lib/util.js";
import { feel } from "./kit.js";
import { iconEl } from "../lib/players.js";
import { maskImg } from "../lib/pnstage.js";

const felt = () => { document.body.classList.add("on-felt"); document.body.dataset.felt = "lk-masque"; };
const title = (t) => h("h2", { class: "pn-ttl" }, t);
const note = (t, cls = "") => (t ? h("p", { class: "pn-note " + cls }, t) : null);
const btn = (label, onclick, cls = "gold big") => h("button", { type: "button", class: "c3p-btn " + cls, onclick }, label);
const head = (m) => h("div", { class: "pn-lbl" }, m.round ? `ROUND ${m.round} OF ${m.rounds}` : "PHONY");
const pic = (p) => iconEl(p.icon, "pico", p.color);
const maskOn = (m) => { const i = maskImg(m.me ? m.me.mask : 4); i.className = "pn-pmask"; return i; };
/** Long words get smaller letters, so "Playground" stays on one line. */
const isLong = (w) => w.length > 11 || /\S{9,}/.test(w);

const shut = () => h("div", { class: "pn-card shut" }, h("small", {}, "YOUR CARD"), h("span", {}, "Hold to see it"));
const face = (m) => h("div", { class: "pn-card" }, h("small", {}, m.phony ? "YOU'RE THE" : "THE WORD"), h("b", { class: !m.phony && isLong(m.word) ? "long" : "" }, m.phony ? "Phony" : m.word),
  h("span", {}, m.topic ? `Topic: ${m.topic}` : "No topic. Good luck!"));

/** The card with your mask over it. Hold to look. */
function peek(m, onLook) {
  let card = shut();
  const box = h("div", { class: "pn-ppeek", role: "button", tabindex: "0", "aria-label": "Hold to see your card" }, card, maskOn(m));
  const put = (next, open) => { card.replaceWith(next); card = next; box.classList.toggle("open", open); };
  const hide = () => { if (box.classList.contains("open")) put(shut(), false); };
  const look = (e) => { e.preventDefault(); if (box.classList.contains("open")) return; feel.tick(); put(face(m), true); onLook?.(); };
  box.addEventListener("pointerdown", look);
  for (const e of ["pointerup", "pointerleave", "pointercancel", "blur"]) box.addEventListener(e, hide);
  box.addEventListener("keydown", (e) => (e.key === " " || e.key === "Enter") && look(e)); box.addEventListener("keyup", hide);
  box.addEventListener("contextmenu", (e) => e.preventDefault());
  return box;
}
const page = (m, ...kids) => { const list = kids.filter(Boolean); return h("div", { class: "pn-p" + (list.some((k) => k.classList?.contains("pn-ppeek")) ? " has-peek" : "") }, head(m), ...list); };

export function pnIdle(m, screen) {
  felt();
  screen(page(m, note(m.text || "Eyes on the TV.", "big"), m.topic != null ? peek(m) : null));
}

export function pn(m, ctx) {
  felt();
  let done = false;
  const send = (v) => { if (done) return; done = true; feel.thunk(); ctx.answer(m.id, v); };
  let body;
  if (m.step === "card") {
    feel.good();
    const tip = note("Keep it to yourself.");
    body = [title("Your secret card"), peek(m, () => { tip.textContent = m.phony ? "Blend in. Nobody can know." : "Don't say it. One of you is faking."; }), tip, btn("Got it", () => send("ok"))];
  } else if (m.step === "turn") {
    feel.good();
    body = [title("All eyes on you"), h("div", { class: "pn-pme" }, m.me ? pic(m.me) : null, m.me ? maskImg(m.me.mask) : null), note("Say ONE word about it, out loud."), peek(m), btn("Done", () => send("done"))];
  } else if (m.step === "ready") {
    body = [title("Talk it over"), note("Who's the Phony? Tap when you're ready to vote."), peek(m), btn("Ready to vote", () => send("ready"))];
  } else if (m.step === "vote") {
    let sel = null;
    const go = btn("Pick someone", () => sel && send(sel)); go.disabled = true;
    const list = h("div", { class: "ij-plist" }, m.people.map((p) => { const b = h("button", { type: "button", class: "ij-pick", onclick: () => { sel = p.id; feel.tick(); list.querySelectorAll(".ij-pick").forEach((x) => x.classList.toggle("on", x === b)); go.disabled = false; go.textContent = `Accuse ${p.name}`; } }, pic(p), h("b", {}, p.name)); return b; }));
    body = [title("Who's the Phony?"), list, go];
  } else if (m.step === "guess") {
    body = [title("You were caught!"), note("Guess the word and steal 200."), h("div", { class: "pn-pgrid" }, m.options.map((w) => h("button", { type: "button", class: "pn-pword", onclick: () => send(w) }, w))), note(`Topic: ${m.topic}`)];
  } else {
    body = [title(m.q), h("div", { class: "pad-stack" }, (m.buttons || []).map((b) => btn(b.label, () => send(b.id), "line")))];
  }
  ctx.screen(page(m, ...body));
}
