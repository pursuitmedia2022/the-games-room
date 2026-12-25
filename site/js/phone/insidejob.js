// Inside Job's phone screens (Kevin 2026-12-06, redesigned 2026-12-25 with the TV: "more interactive"). Everything secret lives here.
// You choose a character, hold your card to see your side, flick your vote up to the TV, drag a card into the candle to burn it, flick
// one up to play it, and when the lights go out your thumb is the torch. Every flick and drag also works as a tap and a button.
// ij(m, ctx) answers an "ask"; ijIdle(m, screen) is the waiting screen between turns (t: "ij"). Looks: end of css/insidejob.css.
import { h } from "../lib/util.js";
import { feel } from "./kit.js";
import { card, voteCard, KIND } from "../lib/ijart.js";
import { CREW, WHO, face } from "../data/ijcrew.js";

const felt = () => { document.body.classList.add("on-felt"); document.body.dataset.felt = "lk-mansion"; };
const pic = (id, look = "idle") => h("img", { class: "f", alt: "", src: face(id, look), draggable: "false" });
const go = (label, onclick, cls = "") => h("button", { type: "button", class: "go " + cls, onclick }, label);
const score = (m) => h("div", { class: "sc" }, h("span", {}, `Business ${m.b || 0} of 5`), h("span", { class: "e" }, `Evidence ${m.e || 0} of 6`));
const SIDE = { F: "You’re Family", R: "You’re a Rat", I: "You’re the Inside Man" };
const JOB = { F: "Keep the Evidence off the wall and find the Rats.", R: "Get Evidence played, or get the Inside Man made Right Hand after three.", I: "You’re an undercover cop. Get made Right Hand after three Evidence cards, or get six played." };
const team = (m) => (m.team?.length ? h("div", { class: "mnp-team" }, m.team.map((t) => h("div", {}, pic(t.who, t.role === "F" ? "idle" : "rat"), t.name, h("small", {}, { F: "Family", R: "Rat", I: "Inside Man" }[t.role])))) : null);

/** Your own character on a card. Hold it down to see whose side you're on; let go and it hides again. */
function peek(m, onSeen) {
  const box = h("div", { class: "mnp-peek", role: "button", tabindex: "0", "aria-label": "Hold to see your side" });
  const hide = () => { box.className = "mnp-peek"; box.replaceChildren(pic(m.who), h("b", {}, "Hold to see your side")); };
  const show = (e) => { e.preventDefault?.(); feel.tick(); box.className = `mnp-peek open ${m.role}`; box.replaceChildren(pic(m.who, m.role === "F" ? "talk" : "rat"), h("b", {}, SIDE[m.role])); onSeen?.(); };
  box.addEventListener("pointerdown", show); for (const e of ["pointerup", "pointerleave", "pointercancel", "blur"]) box.addEventListener(e, hide);
  box.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && !e.repeat) show(e); }); box.addEventListener("keyup", hide);
  box.addEventListener("contextmenu", (e) => e.preventDefault());
  hide();
  return box;
}

/** Cards you can pick up. drop(i, x, y) -> true when it was let go somewhere that counts; over(x, y) while it moves; tap(i) on a tap. */
function handle(els, { drop, over, tap }) {
  els.forEach((el, i) => {
    let s = null;
    el.addEventListener("pointerdown", (e) => { s = { x: e.clientX, y: e.clientY, t: e.timeStamp }; el.setPointerCapture?.(e.pointerId); el.classList.add("held"); });
    el.addEventListener("pointermove", (e) => { if (!s) return; const dx = e.clientX - s.x, dy = e.clientY - s.y; el.style.transform = `translate(${dx}px, ${dy}px) rotate(${dx * .04}deg)`; over?.(e.clientX, e.clientY); });
    const up = (e) => { if (!s) return; const dx = e.clientX - s.x, dy = e.clientY - s.y, fast = -dy / Math.max(1, e.timeStamp - s.t); s = null; el.classList.remove("held"); over?.(-1, -1); if (e.type === "pointerup" && Math.hypot(dx, dy) > 12 && drop(i, { x: e.clientX, y: e.clientY, dy, fast })) return; el.style.transform = ""; };
    el.addEventListener("pointerup", up); el.addEventListener("pointercancel", up);
    el.addEventListener("click", () => tap(i)); el.addEventListener("dragstart", (e) => e.preventDefault());
  });
}

export function ijIdle(m, screen) {
  felt();
  screen(h("div", { class: "mnp idle" }, score(m), m.alive === false ? h("h2", {}, "You’ve been taken for a ride") : null, h("p", {}, m.alive === false ? "You’re out, so no talking! Watch the TV." : m.text || "Eyes on the TV."), m.who ? peek(m) : null));
}

/** Who are you tonight? Swipe through the eight; somebody else may get there first. */
function crew(m, ctx) {
  let taken = m.taken || {}, done = false, slide = 0, x0 = null; const free = (id) => !taken[id], open = CREW.map((c, i) => i).filter((i) => free(CREW[i].id));
  let cur = m.beaten ? CREW.findIndex((c) => c.id === m.beaten) : open[Math.floor(Math.random() * open.length)];
  const cards = CREW.map((c, i) => h("div", { class: "mnp-card", style: { "--col": c.col }, onclick: () => to(i) }, pic(c.id), h("i", {}), h("b", {}, c.name)));
  const track = h("div", { class: "mnp-track" }, cards), dots = h("div", { class: "mnp-dots", "aria-hidden": "true" }, CREW.map(() => h("i"))), hello = h("p", { class: "mnp-hello" });
  const btn = go("", () => { const c = CREW[cur]; if (done || !free(c.id)) return; done = true; feel.good(); off(); ctx.answer(m.id, c.id); });
  const paint = () => { const c = CREW[cur]; cards.forEach((el, i) => { const id = CREW[i].id, d = i - cur; el.className = `mnp-card w-${id}${free(id) ? "" : " gone"}`; el.style.transform = `translateX(${d * 106}%) scale(${d ? .86 : 1})`; el.style.opacity = Math.abs(d) > 1 ? 0 : 1; el.children[1].textContent = free(id) ? "" : `${taken[id]} got there first`; el.firstChild.src = face(id, d ? "idle" : "talk"); }); [...dots.children].forEach((d, i) => { d.className = i === cur ? "on" : ""; }); hello.className = `mnp-hello w-${c.id}`; hello.textContent = c.hello; btn.textContent = free(c.id) ? `Be ${c.short}` : "Taken"; btn.disabled = !free(c.id); };
  const to = (i) => { i = Math.max(0, Math.min(7, i)); if (i === cur || done) return; cur = i; feel.tick(); paint(); clearTimeout(slide); if (!free(CREW[cur].id)) slide = setTimeout(away, 1600); };
  track.addEventListener("pointerdown", (e) => { x0 = e.clientX; }); const up = (e) => { if (x0 == null) return; const d = e.clientX - x0; x0 = null; if (Math.abs(d) > 30) to(cur + (d < 0 ? 1 : -1)); };
  const away = () => { const near = CREW.map((_, i) => i).filter((i) => free(CREW[i].id)).sort((a, b) => Math.abs(a - cur) - Math.abs(b - cur))[0]; if (!free(CREW[cur].id) && near != null) to(near); };
  const news = (e) => { taken = e.detail || taken; paint(); clearTimeout(slide); if (!free(CREW[cur].id)) slide = setTimeout(away, 1600); }, key = (e) => { if (e.key === "ArrowLeft") to(cur - 1); if (e.key === "ArrowRight") to(cur + 1); };
  const off = () => { removeEventListener("pointerup", up); removeEventListener("ijcrew", news); removeEventListener("keydown", key); }; addEventListener("pointerup", up); addEventListener("ijcrew", news); addEventListener("keydown", key);
  paint(); if (m.beaten) slide = setTimeout(away, 1600);
  ctx.screen(h("div", { class: "mnp" }, h("h2", {}, "Who are you tonight?"), track, hello, btn, dots));
}

/** Everybody else in the dark: slide your thumb to move the torch. */
function torch(m, send) {
  let sel = null; const btn = go("Find the rat", () => sel && send(sel)); btn.disabled = true;
  const tiles = m.people.map((p) => h("button", { type: "button", class: "mnp-who", onclick: () => aim(p) }, pic(p.who, "wow"), h("span", {}, p.name))), box = h("div", { class: "mnp-dark" }, h("div", { class: "mnp-grid" + (tiles.length > 6 ? " many" : "") }, tiles));
  const light = (x, y) => { box.style.setProperty("--x", x + "px"); box.style.setProperty("--y", y + "px"); };
  const aim = (p, move = true) => { const i = m.people.indexOf(p), t = tiles[i]; if (move) light(t.offsetLeft + t.offsetWidth / 2, t.offsetTop + t.offsetHeight * .5); if (sel !== p.id) { sel = p.id; feel.tick(); tiles.forEach((x, k) => x.firstChild.setAttribute("src", face(m.people[k].who, k === i ? "talk" : "wow"))); btn.disabled = false; btn.textContent = `Shine it on ${p.name}`; } };
  const follow = (e) => { if (e.type === "pointermove" && !e.buttons && e.pointerType === "mouse") return; const r = box.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; light(x, y); let best = null, bd = 1e9; tiles.forEach((t, i) => { const d = Math.hypot(t.offsetLeft + t.offsetWidth / 2 - x, t.offsetTop + t.offsetHeight / 2 - y); if (d < bd) { bd = d; best = m.people[i]; } }); if (bd < 90) aim(best, false); };
  box.addEventListener("pointerdown", follow); box.addEventListener("pointermove", follow);
  return [h("h2", {}, "Lights out! Find the rat"), h("p", {}, "Slide your thumb to move your torch."), box, btn];
}

export function ij(m, ctx) {
  felt();
  if (m.step === "crew") return crew(m, ctx);
  let done = false, body;
  const send = (v, wait = 0) => { if (done) return; done = true; feel.thunk(); setTimeout(() => ctx.answer(m.id, v), wait); };
  if (m.step === "role") {
    const ok = go("Got it", () => send("ok")); ok.disabled = true;
    const about = h("div", { class: "mnp", style: { visibility: "hidden" } }, h("p", {}, JOB[m.role]), team(m));
    body = [h("h2", {}, "Whose side are you on?"), peek(m, () => { about.style.visibility = ""; ok.disabled = false; }), about, ok];
  } else if (m.step === "pick") {
    let sel = null;
    const verb = (n) => (m.ic === "fedora" ? `Pick ${n}` : m.ic === "car" ? `Take ${n} for a ride` : `Check ${n}`), btn = go("Choose somebody", () => sel && send(sel)); btn.disabled = true;
    const tiles = m.people.map((p) => h("button", { type: "button", class: "mnp-who", onclick: () => { sel = p.id; feel.tick(); tiles.forEach((t, i) => { const on = m.people[i] === p; t.classList.toggle("on", on); t.firstChild.setAttribute("src", face(m.people[i].who, on ? "wow" : "idle")); }); btn.disabled = false; btn.textContent = verb(p.name); } }, pic(p.who), h("span", {}, p.name)));
    body = [h("h2", {}, m.q), h("div", { class: "mnp-grid" + (tiles.length < 5 ? " few" : tiles.length > 6 ? " many" : "") }, tiles), btn];
  } else if (m.step === "torch") body = torch(m, send);
  else if (m.step === "vote") {
    let v = null; const btn = go("Flick a card up", () => v != null && throwIt(v)); btn.disabled = true;
    const els = [voteCard(true, { size: 132, onPick: () => {} }), voteCard(false, { size: 132, onPick: () => {} })];
    const throwIt = (i) => { if (done) return; els[i].style.transform = ""; els[i].classList.remove("sel"); els[i].classList.add("sent"); els[1 - i].classList.add("lost"); send(i ? "no" : "yes", 380); };
    handle(els, { drop: (i, d) => { if (d.dy > -80 && d.fast < .7) return false; throwIt(i); return true; }, tap: (i) => { if (done) return; v = i; feel.tick(); els.forEach((x, k) => x.classList.toggle("sel", k === i)); btn.disabled = false; btn.textContent = i ? "Vote No Trust" : "Vote Trust"; } });
    body = [h("div", { class: "mnp-pair" }, h("div", {}, h("small", {}, "Boss"), pic(m.boss.who), m.boss.name), h("p", {}, "wants"), h("div", {}, h("small", {}, "Right Hand"), pic(m.rh.who, "wow"), m.rh.name)), h("h2", {}, m.rh.who === m.who ? "Do they trust you?" : `Trust ${m.rh.name}?`), h("div", { class: "mnp-up", "aria-hidden": "true" }, "⌃"), h("div", { class: "mnp-cards" }, els), btn];
  } else if (m.step === "burn") {
    let sel = null; const btn = go("Drag one into the flame", () => sel != null && ash(sel)), fire = h("div", { class: "mnp-candle", "aria-hidden": "true" }, h("i", {})); btn.disabled = true;
    const els = m.cards.map((c) => card(c, { size: 98, onPick: () => {} })), near = (x, y) => { const r = fire.getBoundingClientRect(); return x > r.left - 45 && x < r.right + 45 && y > r.top - 40 && y < r.bottom + 30; };
    const ash = (i) => { if (done) return; feel.good(); els[i].classList.remove("sel"); els[i].classList.add("ash"); fire.classList.add("hot"); send("c" + i, 800); };
    handle(els, { over: (x, y) => fire.classList.toggle("hot", near(x, y)), drop: (i, d) => { if (!near(d.x, d.y)) return false; ash(i); return true; }, tap: (i) => { if (done) return; sel = i; feel.tick(); els.forEach((x, k) => x.classList.toggle("sel", k === i)); btn.disabled = false; btn.textContent = `Burn this ${KIND[m.cards[i]].name}`; } });
    body = [h("h2", {}, "You’re the Boss. Burn one"), h("p", {}, `The other two go to ${m.to}. Only you can see them.`), fire, h("div", { class: "mnp-cards" }, els), btn];
  } else if (m.step === "play") {
    let sel = null; const btn = go("Flick one up to play it", () => sel != null && throwIt(sel)); btn.disabled = true;
    const els = m.cards.map((c) => card(c, { size: 132, onPick: () => {} }));
    const throwIt = (i) => { if (done) return; els[i].style.transform = ""; els[i].classList.remove("sel"); els[i].classList.add("sent"); send("c" + i, 380); };
    handle(els, { drop: (i, d) => { if (d.dy > -80 && d.fast < .7) return false; throwIt(i); return true; }, tap: (i) => { if (done) return; sel = i; feel.tick(); els.forEach((x, k) => x.classList.toggle("sel", k === i)); btn.disabled = false; btn.textContent = `Play ${KIND[m.cards[i]].name}`; } });
    body = [h("h2", {}, "You’re the Right Hand. Play one"), h("p", {}, `${m.from} passed you these. The other one is burned.`), h("div", { class: "mnp-up", "aria-hidden": "true" }, "⌃"), h("div", { class: "mnp-cards" }, els), btn, m.walk ? go("Walk away from both", () => send("walk"), "line") : null];
  } else if (m.step === "agree") body = [h("h2", {}, `${m.rh} wants to walk away from both cards`), h("p", {}, "Agree and both are burned. It counts as a failed vote."), go("Agree, burn both", () => send("yes")), go("No, play one", () => send("no"), "line")];
  else if (m.step === "peek") body = [h("h2", {}, "Stakeout"), h("p", {}, "The next three cards, top one first. Keep it to yourself, or don’t."), h("div", { class: "mnp-cards" }, m.cards.map((c) => card(c, { size: 98 }))), go("Got it", () => send("ok"))];
  else if (m.step === "checked") { feel.good(); const p = pic(m.whom.who, m.side === "F" ? "talk" : "rat"); p.style.width = "210px"; body = [p, h("h2", {}, `${m.whom.name} is ${m.side === "F" ? "Family" : "with the Rats"}`), h("p", {}, "Only you know. Tell the truth, or don’t."), go("Got it", () => send("ok"))]; }
  else body = [h("h2", {}, m.q), ...(m.buttons || []).map((b) => go(b.label, () => send(b.id), "line"))];
  ctx.screen(h("div", { class: "mnp" }, m.step === "role" ? null : score(m), ...body.filter(Boolean)));
}
