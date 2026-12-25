// Spectrum (Kevin 2026-12-12): the colour board, distances, scoring and the board element shared by the TV and phones.
// 28 columns (hue round the colour wheel) x 14 rows (A pale to N deep) = 392 squares. Squares are named like "K-22".
import { h } from "./util.js";

export const COLS = 28, ROWS = 14, ROWL = "ABCDEFGHIJKLMN";
const hsl = (r, c) => [Math.round((c / COLS) * 360), r < 2 ? 66 : 74, 90 - r * 5]; // the 3D paint tins are rendered in these colours too
export const css = (r, c) => { const [H, S, L] = hsl(r, c); return `hsl(${H} ${S}% ${L}%)`; };
function rgb(r, c) {
  const [H, S0, L0] = hsl(r, c), S = S0 / 100, L = L0 / 100;
  const k = (n) => (n + H / 30) % 12, a = S * Math.min(L, 1 - L);
  const f = (n) => L - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0) * 255, f(8) * 255, f(4) * 255];
}
export const label = (r, c) => `${ROWL[r]}-${c + 1}`;
export const dist = (a, b) => Math.max(Math.abs(a[0] - b[0]), Math.abs(a[1] - b[1]));
/** Bullseye 5, touching 3, two away 1. Keeping your first-clue chip doubles it. */
export const POINTS = [5, 3, 1];
export const score = (d, kept) => (POINTS[d] || 0) * (kept ? 2 : 1);

/** The board square nearest a colour like "#b9d89a". */
export function nearest(hex) {
  const t = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  let best = [0, 0], bd = Infinity;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const v = rgb(r, c), dr = v[0] - t[0], dg = v[1] - t[1], db = v[2] - t[2], rm = (v[0] + t[0]) / 2;
    const d = (2 + rm / 256) * dr * dr + 4 * dg * dg + (2 + (255 - rm) / 256) * db * db;
    if (d < bd) { bd = d; best = [r, c]; }
  }
  return best;
}
/** n squares spread round the wheel and up and down the board, for the clue giver to pick from. */
export function choices(n = 4) {
  const out = [], off = Math.random() * COLS;
  for (let i = 0; i < n; i++) {
    const c = Math.floor((off + (i * COLS) / n + Math.random() * (COLS / n - 1)) % COLS);
    const r = 1 + Math.floor(Math.random() * (ROWS - 3));
    out.push([r, c]);
  }
  return out.sort(() => Math.random() - 0.5);
}

// Plain colour words a clue can't use (the phone checks too).
const BANNED = new Set(["red", "orange", "yellow", "green", "blue", "purple", "pink", "brown", "black", "white", "grey", "gray", "colour", "color", "light", "dark", "pale"]);
/** "" if fine, otherwise why not. words = how many words are allowed. */
export function clueProblem(text, words) {
  const t = String(text || "").trim();
  if (!t) return "Type a clue first.";
  const parts = t.split(/\s+/);
  if (parts.length > words) return words === 1 ? "Just one word." : `Up to ${words} words.`;
  if (/[0-9]/.test(t)) return "No numbers.";
  for (const p of parts) if (BANNED.has(p.toLowerCase().replace(/[^a-z]/g, ""))) return `No plain colour names like "${p}".`;
  return "";
}
export const tidyClue = (t, words) => String(t || "").trim().split(/\s+/).slice(0, words).join(" ").slice(0, 40);

/**
 * The board: 392 paint tins. Returns { el, cell(r,c), chip(key, r, c, node), clearChips(), frame([r,c]|null), cursor([r,c]|null), at(x,y) }.
 * labels: letters and numbers round the edge (the TV). tall: turned on its side for an upright phone, pale to deep from
 * left to right and round the wheel from top to bottom.
 * The tins are one picture behind the squares; until it has loaded (or if it can't) the squares are plain colours.
 */
export function board({ labels = true, cls = "", tall = false } = {}) {
  const grid = h("div", { class: "sp-grid" });
  const cells = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    cells.push(h("div", { class: "sp-cell", style: { background: css(r, c), gridArea: tall ? `${c + 1} / ${r + 1}` : `${r + 1} / ${c + 1}` }, "data-r": r, "data-c": c }));
  }
  grid.append(...cells);
  const tins = h("img", { class: "sp-tins", alt: "", draggable: "false" });
  const top = labels ? h("div", { class: "sp-cols", "aria-hidden": "true" }, [...Array(COLS)].map((_, c) => h("span", {}, String(c + 1)))) : null;
  const side = labels ? h("div", { class: "sp-rows", "aria-hidden": "true" }, [...ROWL].map((l) => h("span", {}, l))) : null;
  const under = h("div", { class: "sp-under" }, tins); // the reveal puts the lids on in here
  const el = h("div", { class: "sp-board " + cls + (tall ? " tall" : "") }, under, top, side, grid);
  tins.addEventListener("load", () => el.classList.add("art"));
  tins.src = `/brand/spectrum/${tall ? "tall" : "tins"}.webp`;
  const chips = new Map();
  let cur = null, frameEls = [];
  const cell = (r, c) => cells[r * COLS + c];
  return {
    el, grid, cell, under,
    chip(key, r, c, node) {
      chips.get(key)?.remove();
      node.classList.add("sp-chip");
      cell(r, c).append(node); chips.set(key, node);
      // more than one chip on a square: fan them out a little
      const here = [...cell(r, c).querySelectorAll(".sp-chip")];
      here.forEach((n, i) => (n.style.translate = here.length > 1 ? `${(i - (here.length - 1) / 2) * 34}% ${(i % 2 ? -1 : 1) * 12}%` : ""));
    },
    chipAt: (key) => chips.get(key),
    unchip(key) { chips.get(key)?.remove(); chips.delete(key); },
    clearChips() { chips.forEach((n) => n.remove()); chips.clear(); },
    frame(t) {
      frameEls.forEach((n) => n.classList.remove("f0", "f1", "f2")); frameEls = [];
      el.classList.toggle("framed", !!t);
      if (!t) return;
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        const d = dist([r, c], t);
        if (d <= 2) { const n = cell(r, c); n.classList.add("f" + d); frameEls.push(n); }
      }
    },
    cursor(rc) {
      if (cur) cur.classList.remove("cur");
      cur = rc ? cell(rc[0], rc[1]) : null;
      if (cur) cur.classList.add("cur");
    },
    /** The square under a screen point, clamped to the board. */
    at(x, y) {
      const b = grid.getBoundingClientRect(), u = (x - b.left) / b.width, v = (y - b.top) / b.height, clamp = (n, k) => Math.max(0, Math.min(n - 1, Math.floor(k * n)));
      return tall ? [clamp(ROWS, u), clamp(COLS, v)] : [clamp(ROWS, v), clamp(COLS, u)];
    },
  };
}
