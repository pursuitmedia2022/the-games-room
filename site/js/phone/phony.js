// Phony phone screens (Kevin 2026-12-06). Your secret card (hold to peek between turns), your clue turn,
// Ready to vote, the vote, and the Phony's last-chance guess at the word.
// pn(m, ctx) answers an "ask"; pnIdle(m, screen) is the waiting screen between turns (t: "pn").
import { h } from "../lib/util.js";
import { feel } from "./kit.js";
import { iconEl } from "../lib/players.js";
import { wordCard, cardBack } from "../lib/phonyart.js";

const felt = () => { document.body.classList.add("on-felt"); document.body.dataset.felt = "phony"; };
const title = (t, cls = "") => (t ? h("h2", { class: "c3p-title " + cls }, t) : null);
const note = (t) => (t ? h("p", { class: "explain center c3p-note" }, t) : null);
const btn = (label, onclick, cls = "gold big") => h("button", { type: "button", class: "c3p-btn " + cls, onclick }, label);
const head = (m) => h("div", { class: "c3p-lbl center" }, m.round ? `PHONY · ROUND ${m.round} OF ${m.rounds}` : "PHONY");
const cap = (p) => h("span", { class: "ij-pcap", style: { "--c": `var(${p.color})` } }, h("span", { class: "ij-pchip" }, iconEl(p.icon, "pico", p.color)), h("b", {}, p.name));

/** A card back you hold down to see your card; let go and it hides again. */
function peek(m, size = 170) {
  const box = h("div", { class: "pn-ppeek" });
  const hide = () => box.replaceChildren(cardBack(size), h("p", { class: "explain center" }, "Hold to see your card"));
  const showIt = (e) => { e.preventDefault(); feel.tick(); box.replaceChildren(wordCard({ ...m, size })); };
  box.addEventListener("pointerdown", showIt); box.addEventListener("pointerup", hide); box.addEventListener("pointerleave", hide); box.addEventListener("pointercancel", hide);
  box.addEventListener("contextmenu", (e) => e.preventDefault());
  hide();
  return box;
}

export function pnIdle(m, screen) {
  felt();
  screen(h("div", { class: "c3p pn-p" }, head(m), h("p", { class: "wait-text center" }, m.text || "Eyes on the TV."), m.topic != null ? peek(m) : null));
}

export function pn(m, ctx) {
  felt();
  let done = false;
  const send = (v) => { if (done) return; done = true; feel.thunk(); ctx.answer(m.id, v); };
  let body;
  if (m.step === "card") {
    m.phony ? feel.bad?.() : feel.good();
    body = [wordCard({ ...m, size: 230 }), note(m.phony ? "Listen to the clues, work out the word and blend in." : "Don't say the word. Give clues only the real ones will get."), btn("Got it", () => send("ok"))];
  } else if (m.step === "turn") {
    feel.good();
    body = [title("Your turn!"), note("Say ONE word about it, out loud. Then tap Done."), peek(m, 150), btn("Done", () => send("done"))];
  } else if (m.step === "ready") {
    body = [title("Talk it over"), note("Who's the Phony? Tap when you're ready to vote."), peek(m, 150), btn("Ready to vote", () => send("ready"))];
  } else if (m.step === "vote") {
    let sel = null;
    const go = btn("Pick someone", () => sel && send(sel)); go.disabled = true;
    const list = h("div", { class: "ij-plist" }, m.people.map((p) => { const b = h("button", { type: "button", class: "ij-pick", onclick: () => { sel = p.id; feel.tick(); list.querySelectorAll(".ij-pick").forEach((x) => x.classList.toggle("on", x === b)); go.disabled = false; go.textContent = `Accuse ${p.name}`; } }, cap(p)); return b; }));
    body = [title("Who's the Phony?"), list, go];
  } else if (m.step === "guess") {
    body = [h("span", { class: "ij-ptag" }, "YOU WERE CAUGHT"), title("Guess the word"), note(`Topic: ${m.topic}. Get it right and you steal the round.`),
      h("div", { class: "pn-pgrid" }, m.options.map((w) => h("button", { type: "button", class: "pn-pword", onclick: () => send(w) }, w)))];
  } else {
    body = [title(m.q), h("div", { class: "pad-stack" }, (m.buttons || []).map((b) => btn(b.label, () => send(b.id), "line")))];
  }
  ctx.screen(h("div", { class: "c3p pn-p" }, head(m), ...body.filter(Boolean)));
}
