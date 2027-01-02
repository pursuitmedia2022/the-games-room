// Dinner with the Enemy's phone screens. Everything secret lives here: you choose who you are, hold your card to see your side, raise or smash your
// glass, burn an envelope as the Host, serve one as the Waiter, read somebody's papers. Every screen is the same colour whichever side you're on, so nobody
// can tell from the glow. dinner(m, ctx) answers an "ask"; dinnerIdle(m, screen) is the waiting screen between turns (t: "dn"). Looks: css/dinner.css.
import { h } from "../lib/util.js";
import { feel } from "./kit.js";
import { DISH, ROLE, dish, glass, pic as art } from "../lib/dinnerart.js";
import { CAST, face, signature } from "../data/dinnercast.js";

const felt = () => { document.body.classList.add("on-felt"); document.body.dataset.felt = "lk-banquet"; };
const pic = (id, look = "") => h("img", { class: "f", alt: "", src: face(id, look), draggable: "false" });
const go = (label, onclick, cls = "") => h("button", { type: "button", class: "go " + cls, onclick }, label);
const score = (m) => h("div", { class: "sc" }, h("span", {}, art("plan"), `${m.b || 0} of 5`), h("span", {}, art("order"), `${m.e || 0} of 6`), m.fails ? h("span", {}, art("smash"), `${m.fails} of 3`) : null);
const SIDE = { A: "You’re an Ally", E: "You’re the enemy", L: "You’re the Field Marshal" };
const lookOf = (role) => (role === "A" ? "" : "sly");
const team = (m) => (m.team?.length ? h("div", { class: "dnp-team" }, m.team.map((t) => h("div", {}, pic(t.who, lookOf(t.role)), t.name, h("small", {}, ROLE[t.role].short)))) : null);

/** Your own character. Hold it down to see whose side you're on; let go and it hides again. */
function peek(m, onSeen) {
  const box = h("div", { class: "dnp-peek", role: "button", tabindex: "0", "aria-label": "Hold to see your side" });
  const hide = () => { box.classList.remove("open"); box.replaceChildren(pic(m.who), h("b", {}, "Hold to see your side")); };
  const show = (e) => { e.preventDefault?.(); feel.tick(); box.classList.add("open"); box.replaceChildren(m.role === "L" ? pic("marshal") : pic(m.who, lookOf(m.role)), h("b", {}, SIDE[m.role])); onSeen?.(); };
  box.addEventListener("pointerdown", show); for (const e of ["pointerup", "pointerleave", "pointercancel", "blur"]) box.addEventListener(e, hide);
  box.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) show(e); }); box.addEventListener("keyup", hide);
  box.addEventListener("contextmenu", (e) => e.preventDefault());
  hide(); return box;
}

/** Things you can flick up to the TV, or tap. throwIt(i) on a flick, tap(i) on a tap. */
function flick(els, throwIt, tap) {
  els.forEach((el, i) => {
    let s = null;
    el.addEventListener("pointerdown", (e) => { s = { x: e.clientX, y: e.clientY, t: e.timeStamp }; el.setPointerCapture?.(e.pointerId); el.classList.add("held"); });
    el.addEventListener("pointermove", (e) => { if (s) el.style.transform = `translate(${e.clientX - s.x}px, ${e.clientY - s.y}px)`; });
    const up = (e) => { if (!s) return; const dy = e.clientY - s.y, fast = -dy / Math.max(1, e.timeStamp - s.t); s = null; el.classList.remove("held"); el.style.transform = ""; if (e.type === "pointerup" && dy < -12 && (dy < -80 || fast > .7)) throwIt(i); };
    el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
    el.addEventListener("click", () => tap(i)); el.addEventListener("dragstart", (e) => e.preventDefault());
  });
}

export function dinnerIdle(m, screen) {
  felt();
  screen(h("div", { class: "dnp idle" }, score(m), m.alive === false ? h("h2", {}, "You’re out in the snow") : null, h("p", {}, m.alive === false ? "No talking! Your teeth are chattering anyway. Watch the TV." : m.text || "Eyes on the TV."), m.who ? peek(m) : null));
}

/** Who are you tonight? Swipe through the twelve; somebody else may get there first. */
function cast(m, ctx) {
  let taken = m.taken || {}, done = false, slide = 0, x0 = null; const free = (id) => !taken[id], open = CAST.map((c, i) => i).filter((i) => free(CAST[i].id));
  let cur = m.beaten ? CAST.findIndex((c) => c.id === m.beaten) : open[Math.floor(Math.random() * open.length)];
  const cards = CAST.map((c, i) => h("div", { class: "dnp-card", style: { "--col": c.col }, onclick: () => to(i) }, pic(c.id), h("i", {})));
  const track = h("div", { class: "dnp-track" }, cards), dots = h("div", { class: "dnp-dots", "aria-hidden": "true" }, CAST.map(() => h("i"))), hello = h("p", { class: "dnp-hello" }), sig = h("img", { class: "dnp-sig", alt: "" });
  const btn = go("", () => { const c = CAST[cur]; if (done || !free(c.id)) return; done = true; feel.good(); off(); ctx.answer(m.id, c.id); });
  const paint = () => { const c = CAST[cur]; cards.forEach((el, i) => { const id = CAST[i].id, d = i - cur; el.className = "dnp-card" + (free(id) ? "" : " gone"); el.style.transform = `translateX(${d * 106}%) scale(${d ? .86 : 1})`; el.style.opacity = Math.abs(d) > 1 ? 0 : 1; el.children[1].textContent = free(id) ? "" : `${taken[id]} got there first`; }); [...dots.children].forEach((d, i) => { d.className = i === cur ? "on" : ""; }); hello.textContent = c.about; sig.src = signature(c.id); sig.alt = c.name; btn.textContent = free(c.id) ? `Be ${c.short}` : "Taken"; btn.disabled = !free(c.id); };
  const to = (i) => { i = Math.max(0, Math.min(CAST.length - 1, i)); if (i === cur || done) return; cur = i; feel.tick(); paint(); clearTimeout(slide); if (!free(CAST[cur].id)) slide = setTimeout(away, 1600); };
  track.addEventListener("pointerdown", (e) => { x0 = e.clientX; }); const up = (e) => { if (x0 == null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 30) to(cur + (d < 0 ? 1 : -1)); };
  const away = () => { const near = CAST.map((_, i) => i).filter((i) => free(CAST[i].id)).sort((a, b) => Math.abs(a - cur) - Math.abs(b - cur))[0]; if (!free(CAST[cur].id) && near != null) to(near); };
  const news = (e) => { taken = e.detail || taken; paint(); clearTimeout(slide); if (!free(CAST[cur].id)) slide = setTimeout(away, 1600); }, key = (e) => { if (e.key === "ArrowLeft") to(cur - 1); if (e.key === "ArrowRight") to(cur + 1); };
  const off = () => { removeEventListener("pointerup", up); removeEventListener("dncast", news); removeEventListener("keydown", key); }; addEventListener("pointerup", up); addEventListener("dncast", news); addEventListener("keydown", key);
  paint(); if (m.beaten) slide = setTimeout(away, 1600);
  ctx.screen(h("div", { class: "dnp" }, h("h2", {}, "Who will you be?"), track, sig, hello, btn, dots));
}

const VERB = { waiter: (n) => `Ask ${n} to serve`, papers: (n) => `Check ${n}’s papers`, snow: (n) => `Throw ${n} out`, bell: (n) => `Pass the bell to ${n}` };

export function dinner(m, ctx) {
  felt();
  if (m.step === "cast") return cast(m, ctx);
  let done = false, sel = null, body;
  const send = (v, wait = 0) => { if (done) return; done = true; feel.thunk(); setTimeout(() => ctx.answer(m.id, v), wait); };
  const mark = (els, i) => { sel = i; feel.tick(); els.forEach((x, k) => x.classList.toggle("sel", k === i)); };
  if (m.step === "role") {
    const ok = go("Got it", () => send("ok")); ok.disabled = true;
    const about = h("div", { class: "dnp", style: { visibility: "hidden" } }, h("p", {}, ROLE[m.role].job), team(m) || (m.role === "L" ? h("p", {}, "The rest of the enemy know it’s you. You don’t know who they are.") : null));
    body = [h("h2", {}, "Whose side are you on?"), peek(m, () => { about.style.visibility = ""; ok.disabled = false; }), about, ok];
  } else if (m.step === "pick") {
    const btn = go("Choose somebody", () => sel && send(sel)); btn.disabled = true;
    const tiles = m.people.map((p, k) => h("button", { type: "button", class: "dnp-who", onclick: () => { sel = p.id; feel.tick(); tiles.forEach((t, i) => { t.classList.toggle("on", i === k); t.firstChild.setAttribute("src", face(m.people[i].who, i === k ? "shock" : "")); }); btn.disabled = false; btn.textContent = VERB[m.act](p.name); } }, pic(p.who), h("span", {}, p.name)));
    body = [h("h2", {}, m.q), m.sub ? h("p", {}, m.sub) : null, h("div", { class: "dnp-grid" + (tiles.length < 5 ? " few" : tiles.length > 6 ? " many" : "") }, tiles), btn];
  } else if (m.step === "vote") {
    const btn = go("Raise it or smash it?", () => sel != null && throwIt(sel)); btn.disabled = true;
    const els = [glass(true, () => {}), glass(false, () => {})], throwIt = (i) => { if (done) return; els[i].classList.add("sent"); els[1 - i].classList.add("lost"); send(i ? "no" : "yes", 380); };
    flick(els, throwIt, (i) => { if (done) return; mark(els, i); btn.disabled = false; btn.textContent = i ? "Smash it: no" : "Raise it: yes"; });
    body = [h("h2", {}, m.waiter.who === m.who ? "Will they have you as Waiter?" : `${m.waiter.name} as Waiter?`), h("div", { class: "dnp-pair" }, h("div", {}, h("small", {}, "Host"), pic(m.host.who), m.host.name), h("div", {}, h("small", {}, "Waiter"), pic(m.waiter.who, "shock"), m.waiter.name)), h("div", { class: "dnp-two" }, els), btn];
  } else if (m.step === "burn") {
    const btn = go("Pick one to burn", () => { if (sel == null || done) return; els[sel].classList.remove("sel"); els[sel].classList.add("tossed"); send("c" + sel, 600); }); btn.disabled = true;
    const els = m.cards.map((c, i) => dish(c, () => { if (done) return; mark(els, i); btn.disabled = false; btn.textContent = `Burn the ${DISH[c].one}`; }));
    body = [h("h2", {}, "Three from the kitchen"), h("p", {}, `Burn one. The other two go to ${m.to}, who serves one. Only you can see them.`), h("div", { class: "dnp-list" }, els), btn];
  } else if (m.step === "serve") {
    const btn = go("Pick one to serve", () => sel != null && throwIt(sel)); btn.disabled = true;
    const els = m.cards.map((c) => dish(c, () => {})), throwIt = (i) => { if (done) return; els[i].classList.add("sent"); els[1 - i].classList.add("lost"); send("c" + i, 380); };
    flick(els, throwIt, (i) => { if (done) return; mark(els, i); btn.disabled = false; btn.textContent = `Serve the ${DISH[m.cards[i]].one}`; });
    body = [h("h2", {}, "You’re the Waiter. Serve one"), h("p", {}, `${m.from} passed you these. The other one goes in the fire.`), h("div", { class: "dnp-two" }, els), btn, m.back ? go("Send both back to the kitchen", () => send("back"), "line") : null];
  } else if (m.step === "agree") body = [h("h2", {}, `${m.waiter} wants to send both back`), h("p", {}, "Agree and both go in the fire. It counts as a failed vote."), go("Agree, send them back", () => send("yes")), go("No, serve one", () => send("no"), "line")];
  else if (m.step === "look") body = [h("h2", {}, "A look in the kitchen"), h("p", {}, "What comes out next, top one first. Tell the table, or don’t. Or lie."), h("div", { class: "dnp-list" }, m.cards.map((c) => dish(c))), go("Got it", () => send("ok"))];
  else if (m.step === "read") { feel.good(); const ally = m.side === "A", p = pic(m.whom.who, ally ? "" : "sly"); p.style.width = "170px"; body = [h("h2", {}, `${m.whom.name}’s papers`), p, h("p", {}, ally ? `All in order. ${m.whom.name} is an Ally.` : `Signed by the Field Marshal. ${m.whom.name} is with the enemy.`), h("p", {}, "Only you know. Tell the truth, or don’t."), go("Hand them back", () => send("ok"))]; }
  else body = [h("h2", {}, m.q), ...(m.buttons || []).map((b) => go(b.label, () => send(b.id), "line"))];
  ctx.screen(h("div", { class: "dnp" }, m.step === "role" ? null : score(m), ...body.filter(Boolean)));
}
