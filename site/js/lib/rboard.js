// The roulette betting layout, drawn the same way on the TV and on the phones.
// Single zero, numbers in three rows of twelve, "2 to 1" column bets, dozens and the even-money boxes.
import { h } from "./util.js";

const REDS = new Set([1, 3, 5, 7, 9, 12, 14, 16, 18, 19, 21, 23, 25, 27, 30, 32, 34, 36]);
export const colour = (n) => (n === 0 ? "green" : REDS.has(n) ? "red" : "black");

/** Every place you can bet: id, label, grid position [col, row, colSpan, rowSpan], payout and whether a number wins it. */
export const SPOTS = [
  { id: "n0", label: "0", at: [1, 1, 1, 3], pays: 35, hit: (n) => n === 0, cls: "green" },
  ...Array.from({ length: 36 }, (_, k) => {
    const n = k + 1;
    return { id: "n" + n, label: String(n), at: [Math.floor((n - 1) / 3) + 2, 3 - ((n - 1) % 3), 1, 1], pays: 35, hit: (x) => x === n, cls: colour(n) };
  }),
  { id: "c3", label: "2 to 1", at: [14, 1, 1, 1], pays: 2, hit: (n) => n > 0 && n % 3 === 0, name: "Top column" },
  { id: "c2", label: "2 to 1", at: [14, 2, 1, 1], pays: 2, hit: (n) => n > 0 && n % 3 === 2, name: "Middle column" },
  { id: "c1", label: "2 to 1", at: [14, 3, 1, 1], pays: 2, hit: (n) => n > 0 && n % 3 === 1, name: "Bottom column" },
  { id: "d1", label: "1st 12", at: [2, 4, 4, 1], pays: 2, hit: (n) => n >= 1 && n <= 12 },
  { id: "d2", label: "2nd 12", at: [6, 4, 4, 1], pays: 2, hit: (n) => n >= 13 && n <= 24 },
  { id: "d3", label: "3rd 12", at: [10, 4, 4, 1], pays: 2, hit: (n) => n >= 25 },
  { id: "low", label: "1 to 18", at: [2, 5, 2, 1], pays: 1, hit: (n) => n >= 1 && n <= 18 },
  { id: "even", label: "Even", at: [4, 5, 2, 1], pays: 1, hit: (n) => n > 0 && n % 2 === 0 },
  { id: "red", label: "Red", at: [6, 5, 2, 1], pays: 1, hit: (n) => colour(n) === "red", cls: "red diamond" },
  { id: "black", label: "Black", at: [8, 5, 2, 1], pays: 1, hit: (n) => colour(n) === "black", cls: "black diamond" },
  { id: "odd", label: "Odd", at: [10, 5, 2, 1], pays: 1, hit: (n) => n % 2 === 1 },
  { id: "high", label: "19 to 36", at: [12, 5, 2, 1], pays: 1, hit: (n) => n >= 19 },
];
export const SPOT = Object.fromEntries(SPOTS.map((s) => [s.id, s]));
export const spotName = (id) => { const s = SPOT[id]; return s.name || (id[0] === "n" ? `Number ${s.label}` : s.label); };

/**
 * The board. chips: Map(spotId -> [{ c: colour css var, amt }]) drawn as little stacks on each spot.
 * onSpot(id): makes the spots buttons. win: a number to light up its winning spots.
 */
export function boardEl({ chips = new Map(), onSpot = null, win = null, vertical = false } = {}) {
  return h("div", { class: "rboard" + (vertical ? " vert" : ""), role: onSpot ? "group" : null, "aria-label": "Roulette table" }, SPOTS.map((s) => {
    let [c, r, cs, rs] = s.at;
    // On a phone the table stands upright: numbers run down the screen, 1 2 3 across.
    if (vertical) [c, r, cs, rs] = [r <= 3 ? 4 - r - rs + 1 : r, c, rs, cs];
    const here = chips.get(s.id) || [];
    const lit = win != null && s.hit(win);
    return h(onSpot ? "button" : "div", {
      class: `rspot ${s.cls || ""}${lit ? " win" : ""}${here.length ? " has" : ""}`, type: onSpot ? "button" : null, "data-id": s.id,
      style: { gridColumn: `${c} / span ${cs}`, gridRow: `${r} / span ${rs}` },
      "aria-label": `${spotName(s.id)}${here.length ? `, ${here.reduce((t, x) => t + x.amt, 0)} on it` : ""}`,
      onclick: onSpot ? () => onSpot(s.id) : null },
      h("span", { class: "rlabel" }, s.cls && s.cls.includes("diamond") ? "◆" : s.label),
      here.length ? h("span", { class: "rchips" }, here.map((x, i) => h("span", { class: "rchip", style: { "--c": x.c, "--i": i } }, x.amt >= 1000 ? Math.round(x.amt / 100) / 10 + "k" : x.amt))) : null);
  }));
}

/** The dealer: a simple gold line figure with a bow tie (Kevin asked for very simple and minimal). */
export const DEALER = `<svg viewBox="0 0 120 120" fill="none" stroke="#e2c07f" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="60" cy="40" r="18"/><path d="M24,104 Q26,72 60,68 Q94,72 96,104"/><path d="M50,76 L60,84 L70,76 L70,90 L60,84 L50,90 Z" fill="#e2c07f"/></svg>`;
