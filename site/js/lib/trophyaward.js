// The moment somebody wins a trophy (Kevin 2026-12-28 picked "D4"): over the scores page, a big gold-edged plaque with the trophy on it, which then
// shrinks into a badge above the "new high score" one and stays there. OK, Enter or a tap sends it on its way early. Looks in css/vault.css.
import { h } from "./util.js";
import { play } from "./fx.js";
import { TROPHIES } from "../data/trophies.js";
import { GAMES } from "../games/index.js";

const HOLD = 3600, SHOW = 3, nap = (ms) => new Promise((r) => setTimeout(r, ms));
const art = (t) => h("img", { src: `/brand/trophies/${t.id}.webp?v=4`, alt: "", draggable: "false" });
const GEMS = ["#3c9dff", "#ffd977", "#d63bd0", "#35c56a", "#ff5a4a", "#fff3c4"];

/** ids = the new trophies. A better brain cup says it all, so the lesser ones go on the wall without a plaque. */
export async function award(ids) {
  const brains = ids.filter((id) => id.startsWith("brain")), list = TROPHIES.filter((t) => ids.includes(t.id) && (!t.id.startsWith("brain") || t.id === brains.at(-1))).slice(0, SHOW);
  const side = document.querySelector(".es-side, .cs-side"); if (!side || !list.length) return;
  let left = false; const leave = () => { left = true; }; addEventListener("gamesroom:leave", leave, { once: true });
  const badges = h("div", { class: "ta-badges" }); side.prepend(badges);
  await Promise.all([nap(1500), ...list.map((t) => art(t).decode().catch(() => {}))]);
  for (const t of list) { if (left || !side.isConnected) break; await one(t, badges, () => left || !side.isConnected); }
  removeEventListener("gamesroom:leave", leave);
}

const how = (t) => (t.game ? `${GAMES.find((g) => g.id === t.game)?.name || ""}: ${t.how[0].toLowerCase()}${t.how.slice(1)}` : t.how);
async function one(t, badges, gone) {
  const badge = h("div", { class: "ta-badge" }, art(t), h("div", {}, h("b", {}, t.name), h("span", {}, t.how)));
  badges.append(badge);
  const card = h("div", { class: "ta-card" }, h("i", { class: "ta-shine" }), art(t), h("i", { class: "tv-block" }), h("small", {}, "New trophy"), h("b", {}, t.name), h("p", {}, how(t)));
  const bits = h("div", { class: "ta-bits", "aria-hidden": "true" }, Array.from({ length: 34 }, (_, i) => { const a = i * 2.399, r = 32 + ((i * 37) % 30); return h("i", { style: { "--x": `${Math.round(Math.cos(a) * r)}vw`, "--y": `${Math.round(Math.sin(a) * r * .7)}vh`, "--c": GEMS[i % GEMS.length], "--r": `${(i * 97) % 360}deg` } }); }));
  const el = h("div", { class: "ta", role: "status" }, h("div", { class: "ta-rays" }), bits, card);
  let go; const early = new Promise((r) => (go = r));
  const key = (e) => { if (["Enter", " ", "Escape"].includes(e.key)) { e.preventDefault(); e.stopPropagation(); go(); } }; // not through to "Play again" underneath
  addEventListener("keydown", key, true); addEventListener("gamesroom:leave", go); el.addEventListener("click", go);
  document.body.append(el); play("lockin", { delay: .15 }); play("right", { delay: .5 });
  await Promise.race([nap(HOLD), early]);
  removeEventListener("keydown", key, true); removeEventListener("gamesroom:leave", go);
  if (!gone()) { // into its badge
    const a = card.getBoundingClientRect(), b = badge.getBoundingClientRect(), s = Math.max(.05, b.height / a.height);
    el.classList.add("off"); play("slide", { vol: .6 });
    const fly = card.animate([{ transform: "none", opacity: 1 }, { opacity: 1, offset: .8 }, { transform: `translate(${b.left + b.width / 2 - a.left - a.width / 2}px, ${b.top + b.height / 2 - a.top - a.height / 2}px) scale(${s})`, opacity: 0 }], { duration: 520, easing: "cubic-bezier(.5,0,.3,1)", fill: "forwards" });
    setTimeout(() => badge.classList.add("in"), 420);
    await Promise.race([fly.finished, nap(700)]);
  }
  el.remove();
}
