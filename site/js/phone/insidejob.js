// Inside Job phone screens (Kevin 2026-12-06). Everything secret lives here: your role (hold to peek), the vote,
// the Boss burning one of three cards, the Right Hand playing one of two, and the Boss's powers.
// ij(m, ctx) answers an "ask"; ijIdle(m, screen) is the waiting screen between turns (t: "ij").
import { h } from "../lib/util.js";
import { feel } from "./kit.js";
import { iconEl } from "../lib/players.js";
import { icon, card, back, roleCard, ROLE, KIND } from "../lib/ijart.js";

const felt = () => { document.body.classList.add("on-felt"); document.body.dataset.felt = "mob"; };
const title = (t, cls = "") => (t ? h("h2", { class: "c3p-title " + cls }, t) : null);
const note = (t) => (t ? h("p", { class: "explain center c3p-note" }, t) : null);
const btn = (label, onclick, cls = "gold big") => h("button", { type: "button", class: "c3p-btn " + cls, onclick }, label);
const tag = (t) => h("span", { class: "ij-ptag" }, t);
const cap = (p, extra = null, on = false) => h("span", { class: "ij-pcap" + (on ? " on" : ""), style: { "--c": `var(${p.color})` } }, h("span", { class: "ij-pchip" }, iconEl(p.icon)), h("b", {}, p.name), extra);
const teamLine = (m) => (m.team && m.team.length ? h("div", { class: "ij-pteam" }, h("div", { class: "c3p-lbl" }, m.role === "F" ? "YOU KNOW" : "ON YOUR SIDE"), h("div", { class: "ij-prow" }, m.team.map((t) => h("span", { class: "ij-pname" }, t.name, h("small", {}, ROLE[t.role].short))))) : null);
const blurb = (r) => (r === "F" ? "You're Family. Keep the Evidence off the table and find the Rats." : r === "I" ? "You're an undercover cop. Get made Right Hand once three Evidence cards are down, or get six on the table." : "You're a Rat. Get Evidence on the table, or get the Inside Man made Right Hand after three.");
const score = (m) => h("div", { class: "ij-pscore" }, h("span", { class: "b" }, `BUSINESS ${m.b || 0}/5`), h("span", { class: "e" }, `EVIDENCE ${m.e || 0}/6`));

/** A card back you hold down to see your role; let go and it hides again. */
function peek(m) {
  const box = h("div", { class: "ij-ppeek" });
  const hide = () => { box.replaceChildren(back(150), h("p", { class: "explain center" }, "Hold to see your role")); };
  const showIt = (e) => { e.preventDefault(); feel.tick(); box.replaceChildren(roleCard(m.role, 150), teamLine(m)); };
  box.addEventListener("pointerdown", showIt); box.addEventListener("pointerup", hide); box.addEventListener("pointerleave", hide); box.addEventListener("pointercancel", hide);
  box.addEventListener("contextmenu", (e) => e.preventDefault());
  hide();
  return box;
}

export function ijIdle(m, screen) {
  felt();
  screen(h("div", { class: "c3p ij-p" }, h("div", { class: "c3p-lbl center" }, "INSIDE JOB"), score(m),
    m.alive === false ? title("You've been taken for a ride", "small") : null,
    m.text ? h("p", { class: "wait-text center" }, m.text) : h("p", { class: "wait-text center" }, "Eyes on the TV."), peek(m)));
}

export function ij(m, ctx) {
  felt();
  let done = false;
  const send = (v) => { if (done) return; done = true; feel.thunk(); ctx.answer(m.id, v); };
  let body;
  if (m.step === "role") {
    feel.good();
    body = [roleCard(m.role, 210), note(blurb(m.role)), teamLine(m), btn("Got it", () => send("ok"))];
  } else if (m.step === "pick") {
    let sel = null;
    const go = btn("Pick someone", () => sel && send(sel)); go.disabled = true;
    const list = h("div", { class: "ij-plist" }, m.people.map((p) => { const b = h("button", { type: "button", class: "ij-pick", onclick: () => { sel = p.id; feel.tick(); list.querySelectorAll(".ij-pick").forEach((x) => x.classList.toggle("on", x === b)); go.disabled = false; go.textContent = m.ic === "fedora" ? `Pick ${p.name}` : m.ic === "car" ? `Take ${p.name} for a ride` : `Check ${p.name}`; } }, cap(p)); return b; }));
    body = [h("div", { class: "center" }, icon(m.ic || "fedora", 64, 3)), title(m.q), list, go];
  } else if (m.step === "vote") {
    let v = null;
    const go = btn("Trust or No Trust?", () => v && send(v)); go.disabled = true;
    const big = (id, label, col, mark) => { const b = h("button", { type: "button", class: "ij-vbtn", onclick: () => { v = id; feel.tick(); row.querySelectorAll(".ij-vbtn").forEach((x) => x.classList.toggle("on", x === b)); go.disabled = false; go.textContent = `Lock in ${label}`; } }, h("span", { class: "ij-vchip", style: { "--c": col } }, mark), h("b", {}, label.toUpperCase())); return b; };
    const row = h("div", { class: "ij-vrow" }, big("yes", "Trust", "#16a34a", "✓"), big("no", "No Trust", "#d42a2a", "✗"));
    body = [h("div", { class: "center" }, cap(m.boss, tag("BOSS"))), title(`wants ${m.rh.name} as Right Hand`, "small"), h("div", { class: "center" }, cap(m.rh)), row, note("Votes flip over on the TV together."), go];
  } else if (m.step === "burn") {
    let sel = null;
    const go = btn("Tap a card to burn", () => sel != null && send("c" + sel)); go.disabled = true;
    const row = h("div", { class: "ij-pcards" });
    const paint = () => row.replaceChildren(...m.cards.map((c, i) => card(c, { size: 100, tag: sel === i ? "BURN" : "", dim: sel === i, lit: sel != null && sel !== i, onPick: () => { sel = i; feel.tick(); paint(); go.disabled = false; go.textContent = `Pass two to ${m.to}`; } })));
    paint();
    body = [tag("YOU'RE THE BOSS"), title("Burn one card. Pass two to " + m.to + "."), note("Only you see these three."), row, go];
  } else if (m.step === "play") {
    let sel = null;
    const go = btn("Tap a card to play", () => sel != null && send("c" + sel)); go.disabled = true;
    const row = h("div", { class: "ij-pcards" });
    const paint = () => row.replaceChildren(...m.cards.map((c, i) => card(c, { size: 130, lit: sel === i, onPick: () => { sel = i; feel.tick(); paint(); go.disabled = false; go.textContent = `Play ${KIND[c].name}`; } })));
    paint();
    const walk = m.walk ? btn("Walk away from both", () => send("walk"), "line") : null;
    body = [tag("YOU'RE THE RIGHT HAND"), title("Play one card onto the table."), note(`${m.from} passed you these. The other one is burned.`), row, go, walk];
  } else if (m.step === "agree") {
    body = [tag("YOU'RE THE BOSS"), title(`${m.rh} wants to walk away from both cards`), note("Agree and both are binned. It counts as a failed vote."), h("div", { class: "c3p-row" }, btn("Agree", () => send("yes"), "gold"), btn("No, play one", () => send("no"), "line"))];
  } else if (m.step === "peek") {
    body = [icon("binoc", 64, 3), title("Stakeout"), note("The next three cards, top first. Keep it to yourself, or don't."), h("div", { class: "ij-pcards" }, m.cards.map((c) => card(c, { size: 96 }))), btn("Got it", () => send("ok"))];
  } else if (m.step === "checked") {
    feel.good();
    body = [icon("ledger", 64, 3), title("Check the Books"), h("div", { class: "center" }, cap(m.who)), title(m.side === "F" ? "is Family" : "is with the Rats", m.side === "F" ? "b" : "e"), note("Only you know. Tell the truth, or don't."), btn("Got it", () => send("ok"))];
  } else {
    body = [title(m.q), h("div", { class: "pad-stack" }, (m.buttons || []).map((b) => btn(b.label, () => send(b.id), "line")))];
  }
  ctx.screen(h("div", { class: "c3p ij-p" }, score(m), ...body.filter(Boolean)));
}
