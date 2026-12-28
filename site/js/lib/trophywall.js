// The vault's one long wall of trophies (Kevin 2026-12-28: "Can they all sort of be on one long wall... and left and right just moves it to the next section?").
// Every section of the games stands side by side under its own logo, and the whole wall slides along. Laid out on a 1920 x 1080 page; --u scales it (css/vault.css).
import { h } from "./util.js";
import { TROPHIES } from "../data/trophies.js";
import { HUBS } from "../games/hubs.js";

const SLOT = 196, GAP = 24, APART = 190; // a slot's width, the space between two, and between two sections
const ALL = [["party", "Trivia Games", "/brand/hubs/trivia-games.svg", 256], ["classic", "Board Games", "/brand/hubs/board-games.svg", 300], ["casino", "Card & Dice", "/brand/hubs/card-games.svg", 262], ["top", "Top Prizes", "", 256]]; // the last number is how tall the logo is, because some have more room round them;
const u = (n) => `calc(var(--u) * ${n})`;

/** won = the ids of the trophies this login has. Returns the wall and how to move it: go(section), pick(id). */
export function trophyWall(won) {
  let x = 0;
  const secs = ALL.map(([id, name, logo, tall]) => {
    const mine = TROPHIES.filter((t) => t.sec === id), cols = Math.ceil(mine.length / 2), w = cols * SLOT + (cols - 1) * GAP;
    const slots = mine.map((t) => h("button", { type: "button", class: "tv-slot" + (won.has(t.id) ? " won" : ""), "data-id": t.id, "aria-label": `${t.name}. ${t.how}. ${won.has(t.id) ? "Won" : "Not won yet"}` }, h("img", { src: `/brand/trophies/${t.id}.webp`, alt: "", draggable: "false" })));
    const el = h("section", { class: "tv-sec", "data-sec": id, "aria-label": name, style: { left: u(x), width: u(w), "--cols": cols } },
      logo ? h("img", { class: "tv-logo", src: logo, alt: name, style: { height: u(tall) } }) : h("div", { class: "tv-logo tv-word" }, name), h("div", { class: "tv-grid" }, slots));
    const s = { id, name, el, slots, cols, mid: x + w / 2, ids: mine.map((t) => t.id) };
    x += w + APART;
    return s;
  });
  const strip = h("div", { class: "tv-strip" }, h("i", { class: "tv-shelf", style: { width: u(x + 3840) } }), h("i", { class: "tv-shelf two", style: { width: u(x + 3840) } }), secs.map((s) => s.el));
  const name = h("div", { class: "tv-name", "aria-live": "polite" }), el = h("div", { class: "tv-wall" }, strip, name);
  const at = (s) => { strip.style.transform = `translateX(${u(960 - s)})`; };
  let here = secs[0];
  const go = (s) => { here = s; at(s.mid); secs.forEach((q) => q.el.classList.toggle("here", q === s)); };
  const pick = (id) => {
    const t = TROPHIES.find((q) => q.id === id);
    el.querySelectorAll(".tv-slot.sel").forEach((q) => q.classList.remove("sel"));
    if (!t) { name.replaceChildren(); return; }
    el.querySelector(`.tv-slot[data-id="${id}"]`).classList.add("sel");
    name.replaceChildren(h("b", {}, t.name), h("p", {}, t.how));
  };
  go(here);
  return { el, secs, go, pick, at, get here() { return here; } };
}
export const HUB_OF = (sec) => HUBS.find((x) => x.id === sec);
