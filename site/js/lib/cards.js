// Shared table engine for the Classic, Casino and Drinking games: playing cards, dice and chips.
// Used on the TV and on the phones (play.js), so it only needs util.js.
import { h, shuffle } from "./util.js";

export const SUITS = ["♠", "♥", "♦", "♣"];
export const RED = (s) => s === "♥" || s === "♦";
export const SUIT_NAME = { "♠": "Spades", "♥": "Hearts", "♦": "Diamonds", "♣": "Clubs" };
const RANK_TXT = { 1: "A", 11: "J", 12: "Q", 13: "K", 14: "A" };
export const rankText = (r) => RANK_TXT[r] || String(r);
export const RANK_NAME = { 1: "Ace", 11: "Jack", 12: "Queen", 13: "King", 14: "Ace" };
export const cardName = (c) => `${RANK_NAME[c.r] || c.r} of ${SUIT_NAME[c.s]}`;

/** A fresh shuffled deck (or several). Cards are { r: 1..13, s: "♠" }; Ace is 1. */
export function deck(n = 1) {
  const d = [];
  for (let k = 0; k < n; k++) for (const s of SUITS) for (let r = 1; r <= 13; r++) d.push({ r, s });
  return shuffle(d);
}

/** A shoe that reshuffles itself when it runs low. */
export function shoe(decks = 1, low = 12) {
  let cards = deck(decks);
  return {
    draw() { if (cards.length < low) cards = deck(decks); return cards.pop(); },
    get left() { return cards.length; },
  };
}

/**
 * A playing card. Black face with gold edging to match the hub cards, suits in cream or red.
 * opts: down (show the back), small, big, deal (slide in), pick (button that calls onPick), dim, lit.
 */
export function cardEl(c, { down = false, size = "", deal = false, onPick = null, dim = false, lit = false, label } = {}) {
  const tag = onPick ? "button" : "div";
  const el = h(tag, { class: `pc ${size}${down ? " down" : ""}${deal ? " dealt" : ""}${dim ? " dim" : ""}${lit ? " lit" : ""}${c && RED(c.s) ? " red" : ""}`,
    "aria-label": label || (down || !c ? "Face-down card" : cardName(c)), type: onPick ? "button" : null });
  if (onPick) el.addEventListener("click", () => onPick(c));
  if (down || !c) { el.append(h("span", { class: "pc-back", "aria-hidden": "true" })); return el; }
  const t = rankText(c.r);
  el.append(
    h("span", { class: "pc-ix tl", "aria-hidden": "true" }, h("b", {}, t), h("i", {}, c.s)),
    h("span", { class: "pc-mid", "aria-hidden": "true" }, c.r > 10 && c.r < 14 ? h("span", { class: "pc-face" }, t, h("i", {}, c.s)) : c.s),
    h("span", { class: "pc-ix br", "aria-hidden": "true" }, h("b", {}, t), h("i", {}, c.s)));
  return el;
}

/** Flip a face-down card element over to show c. */
export function flip(el, c) {
  const fresh = cardEl(c, { size: [...el.classList].find((x) => x === "sm" || x === "lg" || x === "xl") || "" });
  fresh.classList.add("flipin");
  el.replaceWith(fresh);
  return fresh;
}

/** A row of cards. */
export const handEl = (cards, opts = {}, cls = "") => h("div", { class: "hand " + cls }, cards.map((c, i) => cardEl(c, typeof opts === "function" ? opts(c, i) : opts)));

/* ---------------- dice ---------------- */
const PIPS = { 1: [[50, 50]], 2: [[28, 28], [72, 72]], 3: [[26, 26], [50, 50], [74, 74]], 4: [[28, 28], [72, 28], [28, 72], [72, 72]],
  5: [[27, 27], [73, 27], [50, 50], [27, 73], [73, 73]], 6: [[28, 24], [72, 24], [28, 50], [72, 50], [28, 76], [72, 76]] };
export const DIE_FACE = ["", "⚀", "⚁", "⚂", "⚃", "⚄", "⚅"];
/** A die face. opts.held marks it, opts.onPick makes it a button, opts.roll spins it in. */
export function dieEl(n, { held = false, onPick = null, roll = false, label } = {}) {
  const el = h(onPick ? "button" : "div", { class: `die${held ? " held" : ""}${roll ? " rolling" : ""}`, type: onPick ? "button" : null,
    "aria-label": label || `Die showing ${n}${held ? ", held" : ""}`, "aria-pressed": onPick ? String(held) : null });
  el.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="4" y="4" width="92" height="92" rx="20"/>${(PIPS[n] || []).map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9"/>`).join("")}</svg>`;
  if (held) el.append(h("span", { class: "held-tag" }, "Held"));
  if (onPick) el.addEventListener("click", onPick);
  return el;
}
export const roll = () => 1 + Math.floor(Math.random() * 6);

/* ---------------- chips ---------------- */
const CHIP_COL = [[500, "#6b2fa0"], [100, "#111"], [50, "#1d5fbf"], [25, "#2a8a4a"], [10, "#c8102e"], [5, "#d4b07a"], [1, "#f4f1ea"]];
export const chipColor = (v) => (CHIP_COL.find(([n]) => v >= n) || CHIP_COL[CHIP_COL.length - 1])[1];
/** One poker chip with a value on it. */
export function chipEl(v, { onPick = null, sel = false } = {}) {
  const c = chipColor(v), edge = c === "#d4b07a" || c === "#f4f1ea" ? "#111" : "#fff";
  const el = h(onPick ? "button" : "span", { class: "chip-v" + (sel ? " sel" : ""), type: onPick ? "button" : null, "aria-label": `${v} chips`, "aria-pressed": onPick ? String(sel) : null });
  el.innerHTML = `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="${c}"/><circle cx="50" cy="50" r="48" fill="none" stroke="${edge}" stroke-width="9" stroke-dasharray="14.2 11"/><circle cx="50" cy="50" r="31" fill="${c}" stroke="${edge}" stroke-width="2" stroke-dasharray="3 3"/><text x="50" y="58" text-anchor="middle" font-family="Open Sans, sans-serif" font-weight="800" font-size="${v >= 100 ? 24 : 28}" fill="${edge}">${v}</text></svg>`;
  if (onPick) el.addEventListener("click", onPick);
  return el;
}
/** A small stack of chips showing an amount (biggest chips first). */
export function stackEl(amount) {
  const out = [];
  let left = amount;
  for (const [v] of CHIP_COL) while (left >= v && out.length < 6) { out.push(v); left -= v; }
  return h("span", { class: "stack", "aria-label": `${amount} chips` }, out.map((v, i) => { const e = chipEl(v); e.style.setProperty("--i", i); return e; }), h("b", {}, amount.toLocaleString()));
}
