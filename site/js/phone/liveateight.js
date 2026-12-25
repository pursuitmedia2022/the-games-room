// One Take: Live at Eight on the phone. The TV sends { step, ... } (games/one-take.js): waiting on your trapdoor, how you did, or your seat in the
// crowd, where you flick a tomato at somebody ({ t: "lae-tom", to }). The question itself is an ordinary ask; "hit" splats it for a moment.
import { h } from "../lib/util.js";
import { chipEl } from "../lib/players.js";
import { TOMATO, SPLAT } from "../lib/live.js";
import { feel, drag } from "./kit.js";
import { felt } from "./table.js";

const art = (cls, svg) => { const e = h("div", { class: cls, "aria-hidden": "true" }); e.innerHTML = svg; return e; };
let pad = null; // the crowd screen, while it is up

export function liveateight(m, ctx) {
  if (m.step === "hit") return splat(m);
  if (m.step === "threw" || m.step === "miss") { if (pad?.el.isConnected) pad.told(m); return; }
  felt(true); document.body.dataset.felt = "lk-live";
  if (m.step === "crowd") { if (pad?.el.isConnected) return pad.set(m); pad = crowd(ctx); ctx.screen(pad.el); return pad.set(m); }
  pad = null;
  const it = (a) => `It was ${a}${/[.!?]$/.test(a) ? "" : "."}`, score = m.score === undefined ? null : h("p", { class: "la-note" }, `Your score: ${m.score.toLocaleString()}`);
  const page = (big, line, cls = "") => ctx.screen(h("div", { class: "la-page " + cls }, h("div", { class: "la-big" }, big), line ? h("p", { class: "la-line" }, line) : null, score));
  if (m.step === "safe") { feel.good(); page(`+${m.pts.toLocaleString()}`, "Right! Your trapdoor stays shut."); }
  else if (m.step === "out") { feel.bad(); page("Off the air!", `${m.late ? "You ran out of time. " : ""}${it(m.a)}`, "fell"); }
  else if (m.step === "jam") { feel.bad(); page("Lucky!", `Nobody got it, so the doors jammed. ${it(m.a)}`); }
  else if (m.step === "won") { feel.good(); page(`+${m.pts.toLocaleString()}`, "Last one standing. You win the round!"); }
  else if (m.step === "lost") page("Round over", `${m.who} took the round.`);
  else page("Live at Eight", m.text || "Stand by.");
}

/** A tomato on your answers: they blur, then clear. */
function splat(m) {
  const box = document.querySelector(".pk-rapid"), tiles = box?.querySelector(".pk-tiles:not(.locked)"); if (!tiles) return;
  feel.buzz(); tiles.classList.add("la-blur");
  const s = h("div", { class: "la-splat" }, art("", SPLAT), h("b", {}, `${m.by} got you!`)); tiles.after(s);
  setTimeout(() => { tiles.classList.remove("la-blur"); s.remove(); }, m.ms || 3000);
}

function crowd(ctx) {
  const row = h("div", { class: "la-row" }), note = h("p", { class: "la-note" }), tom = art("la-tom", TOMATO), aim = h("i", { class: "la-aim", "aria-hidden": "true" });
  const el = h("div", { class: "la-crowd" }, h("div", { class: "la-top" }, h("div", { class: "la-big" }, "You’re in the crowd"), h("p", { class: "la-line" }, "Flick a tomato at somebody. A hit blurs their answers for three seconds.")), row, h("div", { class: "la-throw" }, aim, tom), note);
  let left = 0, open = false, busy = false, on = [];
  const say = (t) => { note.textContent = t || (!open ? "Wait for the next question." : left ? `${left} ${left === 1 ? "tomato" : "tomatoes"} left` : "No tomatoes. You get one more next question."); };
  const paint = (t) => { el.classList.toggle("off", !open || !left); say(t); };
  function fire(b) {
    if (busy || !open || !left) return;
    busy = true; feel.whoosh();
    const a = tom.getBoundingClientRect(), z = b.querySelector(".la-chip").getBoundingClientRect();
    const at = getComputedStyle(tom).transform;
    tom.animate([{ transform: at === "none" ? "translate(0,0)" : at }, { transform: `translate(${z.x + z.width / 2 - a.x - a.width / 2}px, ${z.y + z.height / 2 - a.y - a.height / 2}px) scale(.45) rotate(-300deg)` }], { duration: 300, easing: "ease-out" }).finished.catch(() => {}).then(() => {
      tom.style.transform = ""; tom.style.opacity = 0; ctx.send({ t: "lae-tom", to: b.dataset.id });
      setTimeout(() => { if (busy) { busy = false; tom.style.opacity = 1; paint(); } }, 1500); // the TV never answered
    });
  }
  drag(tom, { move: (x, y) => { if (!busy) tom.style.transform = `translate(${x}px, ${y}px)`; }, tap: () => say("Flick it up at somebody, or tap a face"),
    end: (dx, dy, vx, vy) => {
      if (busy) return;
      const r = tom.getBoundingClientRect(), x = r.x + r.width / 2, y = r.y + r.height / 2, hard = Math.hypot(vx, vy) > 0.25, ux = hard ? vx : dx, uy = hard ? vy : dy;
      if (uy > -0.05 * Math.abs(ux) || Math.hypot(dx, dy) < 24 || !open || !left) { tom.style.transform = ""; return paint(); }
      const best = [...row.children].map((b) => { const z = b.getBoundingClientRect(), bx = z.x + z.width / 2 - x, by = z.y + z.height / 2 - y; return [Math.abs(Math.atan2(ux, -uy) - Math.atan2(bx, -by)), b]; }).sort((a, b) => a[0] - b[0])[0];
      if (best) fire(best[1]);
    } });
  return { el,
    set(m) {
      left = m.left; open = m.open; busy = false; tom.style.opacity = 1; tom.style.transform = "";
      const key = m.on.map((p) => p.id).join(); if (key !== on.join()) { on = m.on.map((p) => p.id); row.classList.toggle("many", on.length > 3); el.classList.toggle("lots", on.length > 4);
        row.replaceChildren(...m.on.map((p) => { const b = h("button", { type: "button", class: "la-who", "data-id": p.id, "aria-label": `Throw at ${p.name}`, onclick: () => fire(b) }, chipEl(p, "la-chip"), h("span", {}, p.name)); return b; })); }
      paint();
    },
    told(m) {
      left = m.left; busy = false; tom.style.transform = ""; tom.style.opacity = 1;
      if (m.step === "threw") { feel.thunk(); const b = [...row.children].find((x) => x.textContent === m.name); if (b) { const s = art("la-hit", SPLAT); b.append(s); setTimeout(() => s.remove(), 1600); } paint(`Splat! ${left} left`); } else { feel.tap(); paint(m.why); }
    } };
}
