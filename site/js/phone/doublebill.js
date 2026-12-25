// Double Bill on the phone. gorgePad() is the question: swipe or tap to run left or right, as often as you like until the TV calls time, with everybody
// else's choice showing above each answer. The TV sends { t: "db", step, ... } (games/double-bill.js): "who" and "hold" change the pad that is up; the rest are pages.
import { h } from "../lib/util.js";
import { chipEl } from "../lib/players.js";
import { answerChip } from "../lib/chips.js";
import { feel, drag, runClock } from "./kit.js";
import { felt } from "./table.js";

let pad = null; // the bridges, while they are up
const P = "/brand/double-bill/";

export function gorgePad(m, ctx) {
  let mine = null, held = false, clock = null; const fill = h("i"), hint = h("p", { class: "db-hint" }, "Swipe or tap to run. Everyone can see which way you went.");
  const side = (s, i) => { const crowd = h("div", { class: "db-crowd" }), worth = h("div", { class: "db-worth" });
    const el = h("button", { type: "button", class: "db-side " + s, "aria-pressed": "false" }, crowd, h("div", { class: "db-plank" + (m[s].length > 26 ? " long" : "") }, answerChip(i, "k"), h("span", {}, m[s])), worth); return { el, crowd, worth }; };
  const S = { l: side("l", 0), r: side("r", 1) };
  const mark = () => ["l", "r"].forEach((s) => { S[s].el.classList.toggle("on", mine === s); S[s].el.setAttribute("aria-pressed", String(mine === s)); });
  function go(s) { if (held || mine === s) return; mine === null ? feel.thunk() : feel.whoosh(); mine = s; mark(); ctx.send({ t: "db-run", id: m.id, to: s }); }
  const time = (ms) => { clock?.stop(); if (ms) { clock = runClock(ms, (f) => { fill.style.width = f * 100 + "%"; }); ctx.clock(clock); } };
  const el = h("div", { class: "db-pad" }, h("div", { class: "pk-bar" }, fill), h("div", { class: "db-k" }, m.meta), h("p", { class: "question pk-q" }, m.q), h("div", { class: "db-gap" }), h("div", { class: "db-two" }, S.l.el, S.r.el), hint);
  for (const s of ["l", "r"]) S[s].el.addEventListener("click", (e) => { if (!e.detail) go(s); }); // a keyboard or a screen reader; fingers are handled below
  drag(el, { end: (dx, dy, vx) => { if (Math.abs(dx) > 30 && Math.abs(dx) > Math.abs(dy)) go((Math.abs(vx) > .2 ? vx : dx) < 0 ? "l" : "r"); },
    tap: (e) => { const hit = document.elementsFromPoint(e.clientX, e.clientY).map((x) => x.closest(".db-side")).find(Boolean); if (hit) go(hit === S.l.el ? "l" : "r"); } });
  pad = { el, id: m.id,
    who(w) {
      if (w.id !== m.id) return;
      for (const s of ["l", "r"]) { const old = new Map([...S[s].crowd.children].map((c) => [c.dataset.id, c]));
        S[s].crowd.replaceChildren(...w[s].map((p) => { let c = old.get(String(p.id)); if (!c) { c = chipEl(p, "db-mini" + (p.id === ctx.me() ? " me" : "")); c.dataset.id = String(p.id); } return c; }));
        const n = w[s].length; S[s].worth.textContent = `${w.pay[s]}${n > 1 ? " each" : ""} if it holds`; if (w[s].some((p) => p.id === ctx.me()) && mine === null) { mine = s; mark(); } }
      if (w.rush) { feel.buzz(); time(w.rush); hint.textContent = "Everyone has run. Last chance to switch!"; }
    },
    hold() { held = true; el.classList.add("held"); clock?.stop(); fill.style.width = "0"; feel.buzz(); hint.textContent = mine ? "Hold on tight…" : "The bank is crumbling!"; } };
  time(m.ms); ctx.screen(el);
}

export function doublebill(m, ctx) {
  if (m.step === "who") { if (pad?.el.isConnected) pad.who(m); return; }
  if (m.step === "hold") { if (pad?.el.isConnected) pad.hold(); return; }
  pad = null; felt(true); document.body.dataset.felt = "lk-gorge";
  const img = (n, c = "") => h("img", { src: `${P}${n}.webp`, alt: "", class: c }), sum = m.score === undefined ? null : h("p", { class: "db-sum" }, `You have ${m.score.toLocaleString()} popcorn`);
  const page = (pic, big, line, cls = "", foot = sum) => ctx.screen(h("div", { class: "db-page " + cls }, pic, h("div", { class: "db-big" }, big), line ? h("p", {}, line) : null, foot));
  if (m.step === "safe") { feel.good(); page(img("bucket", "pop"), `+${m.pts}`, m.trick ? "Both bridges held!" : m.alone ? "All alone on the right bridge, so it’s all yours." : "Your bridge held!", "cash"); }
  else if (m.step === "fell") { feel.bad(); page(img("geraldopen"), "Splash!", `${m.idle ? "You never ran, and the bank gave way. " : ""}${m.a ? `It was ${m.a}${/[.!?]$/.test(m.a) ? "" : "."} ` : ""}${m.lost ? `Gerald ate ${m.lost} of your popcorn.` : "Luckily you had no popcorn to lose."}`); }
  else if (m.step === "won") { feel.good(); page(img("bucket", "pop"), "It’s yours!", "You won the Golden Popcorn."); }
  else if (m.step === "over") page(img("gerald"), "So close", `${m.who} won with ${m.top.toLocaleString()}.`);
  else page(null, m.big || "Double Bill", m.text || "Watch the TV.", "", null);
}
