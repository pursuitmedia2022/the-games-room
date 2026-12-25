// Take Your Pick's festival (Kevin 2026-12-25, "Oh the tower looks fun"): the field at sunset, the lighting tower everybody climbs, and the
// storm that rolls in for the last four picks. Everything is in stage units, 1600 x 900 (games/take-your-pick.js scales it to the screen).
// The pictures come from tools/fest-climb/ (worlds.py + pack.py).
import { h } from "./util.js";
import { chipEl } from "./players.js";
import { answerChip } from "./chips.js";
import { tpSfx } from "./typ.js";

// The middle of each platform's front edge, from the bottom of the tower up (worlds.py writes these out with the picture).
export const RUNGS = [[1359, 719], [987, 655], [1363, 591], [988, 526], [1367, 461], [990, 395], [1372, 329], [991, 262]];
export const SLOTS = ["Opening at noon", "Seventh", "Sixth", "Fifth", "Fourth", "Third", "Second", "Headliner"];
const LADDER = 1171, TOP = 7, SMALL = "scale(.72)";
const DIR = "/brand/take-your-pick/";
const img = (n, cls) => h("img", { src: `${DIR}${n}.webp`, class: cls, alt: "" });

/** The field behind everything: sunset, with the storm waiting underneath. */
export function field() {
  const el = h("div", { class: "tp-field", "aria-hidden": "true" }, img("field", "day"), img("field-storm", "storm"));
  return { el, storm: () => el.classList.add("on") };
}
export const rain = () => h("div", { class: "tp-rain", "aria-hidden": "true" }, h("i"), h("i", { class: "far" }));
/** Soggy Sue, the stage manager. She only turns up when there is bad news about the weather. */
export const sue = () => img("sue", "tp-sue");

/** The tower. levels: Map(player id -> rung, 0 to 7). slots: write each empty rung's name on it (a solo climb). */
export function climbTower(players, { slots = false } = {}) {
  const at = new Map(), spot = new Map();
  const bolts = h("div", { class: "tp-bolts", "aria-hidden": "true" }), people = h("div", { class: "tp-people" });
  const names = slots ? SLOTS.map((t, i) => h("span", { class: "tp-slot", style: { left: `${RUNGS[i][0] - 104}px`, top: `${RUNGS[i][1] - 34}px` } }, t)) : [];
  const el = h("div", { class: "tp-tower" }, h("i", { class: "tp-shade" }), img("tower", "day"), img("tower-storm", "storm"), names, people);
  for (const p of players) {
    const say = h("span", { class: "tp-say" }), name = h("b", {}, p.name), body = h("div", { class: "tp-body" }, chipEl(p, "tp-me"));
    const box = h("div", { class: "tp-man", "data-pid": String(p.id) }, body, h("div", { class: "tp-name" }, name, say));
    people.append(box); spot.set(p.id, { box, body, name, say });
  }
  const xy = (l) => [RUNGS[l][0] - 62, RUNGS[l][1]];
  const seat = (id, l) => {
    const s = spot.get(id), [x, y] = xy(l);
    at.set(id, l); s.box.style.left = `${x}px`; s.box.style.top = `${y}px`; s.box.classList.toggle("top", l === TOP); s.box.dataset.level = l;
    s.name.style.fontSize = `${20 + l * 1.7}px`; // the higher you are, the bigger your name
    names.forEach((n, i) => (n.hidden = [...at.values()].includes(i)));
  };
  /** Everyone to their rung. Those who move go along to the ladder, up or down it, and out onto the new platform. */
  function place(levels, animate = true) {
    let moved = 0;
    for (const [id, l] of levels) {
      const from = at.get(id); if (from === l) continue;
      seat(id, l); moved++;
      if (!animate || from === undefined) continue;
      const [x0, y0] = xy(from), [x1, y1] = xy(l), s = spot.get(id), t = (x, y) => `translate(${x - x1}px, ${y - y1}px)`, far = 700 + Math.abs(l - from) * 110;
      s.box.classList.add("moving");
      s.box.animate([{ transform: t(x0, y0) }, { transform: t(LADDER, y0), offset: .24 }, { transform: t(LADDER, y1), offset: .76 }, { transform: "none" }], { duration: far, easing: "ease-in-out" }).finished.catch(() => {}).then(() => s.box.classList.remove("moving"));
    }
    return moved;
  }
  /** The line under a name. cls: "good" | "bad" | "gold"; letter: 0 to 3 puts that answer's chip in front. */
  function note(id, text, cls = "", letter = -1) { const s = spot.get(id).say; s.className = `tp-say ${cls}`; s.replaceChildren(...(letter >= 0 ? [answerChip(letter, "tp-let")] : []), text); }

  /** One bolt from the clouds to x, y. */
  function bolt(x, y, thin = false) {
    let px = x + (Math.random() - .5) * 260, py = -190; const pts = [[px, py]], n = 9;
    for (let i = 1; i < n; i++) { const f = i / n; pts.push([px + (x - px) * f + (Math.random() - .5) * 90 * (1 - f * .6), py + (y - py) * f]); }
    pts.push([x, y]);
    const line = (l) => l.map((q, i) => `${i ? "L" : "M"}${q[0].toFixed(0)} ${q[1].toFixed(0)}`).join(""), b = pts[4], fork = [b, [b[0] + 60, b[1] + 50], [b[0] + 74, b[1] + 110], [b[0] + 128, b[1] + 170]];
    const g = h("div", { class: "tp-bolt" + (thin ? " thin" : ""), html: `<svg viewBox="0 0 1600 900" aria-hidden="true"><path d="${line(pts)}"/><path class="f" d="${line(fork)}"/></svg>` });
    bolts.append(g); setTimeout(() => g.remove(), 900);
  }
  /** Lightning gets one of them, and down they go. Resolves when they have landed. */
  async function zap(id, to, hold) {
    const s = spot.get(id), from = at.get(id), [x0, y0] = xy(from), [x1, y1] = xy(to);
    bolt(x0, y0 - 92); tpSfx("zap"); s.box.classList.add("zapped");
    s.body.animate([0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ transform: `translateX(${i % 2 ? 7 : -7}px) rotate(${i % 2 ? 7 : -7}deg)` })), { duration: 620 });
    await hold(760);
    seat(id, to); tpSfx("fall");
    s.box.animate([{ transform: `translate(${x0 - x1}px, ${y0 - y1}px)` }, { transform: `translate(${(x0 - x1) * .75}px, ${y0 - y1 - 60}px)`, offset: .25, easing: "ease-in" }, { transform: "none" }], { duration: 950, easing: "ease-out" });
    s.body.animate([{ transform: "none" }, { transform: "rotate(-720deg)" }], { duration: 950 });
    await hold(1000); s.box.classList.remove("zapped");
  }
  const small = (on, ms = 620) => { const [a, b] = on ? ["none", SMALL] : [SMALL, "none"]; el.classList.toggle("small", on); el.animate([{ transform: a }, { transform: b }], { duration: ms, easing: "cubic-bezier(.4,0,.2,1)", fill: "both" }); };
  return { el, bolts, at, place, note, bolt, zap, small, storm: () => el.classList.add("on"), win: (ids) => ids.forEach((id) => spot.get(id).box.classList.add("win")) };
}
