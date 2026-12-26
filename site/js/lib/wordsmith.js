// Wordsmith rules, shared by the TV and the phones: the board, our own bonus layout and letter values,
// placing tiles, finding the words a move makes, and scoring. The word list itself only loads on the TV.
//
// Board 15x15. Bonus squares are laid out as a big diamond (Kevin 2026-12-06):
//   s 3x word, h 2x word, c 3x letter, d 2x letter. The gold dice in the middle starts the game.
// Our own letter values and tile counts (100 tiles, no blanks).
export const N = 15, CENTER = 7 * N + 7, RACK = 7, FULL_RACK_BONUS = 50;
export const VAL = { A: 1, E: 1, I: 1, O: 1, N: 1, R: 1, S: 1, T: 1, L: 2, U: 2, D: 2, C: 3, M: 3, H: 3, G: 3, P: 3, B: 4, F: 4, Y: 4, W: 5, K: 5, V: 6, X: 8, J: 9, Q: 10, Z: 10 };
export const COUNT = { E: 13, A: 9, I: 9, O: 8, N: 6, R: 6, T: 6, S: 5, L: 4, U: 4, D: 4, G: 3, C: 2, M: 2, H: 2, P: 2, B: 2, F: 2, Y: 2, W: 2, V: 2, K: 1, X: 1, J: 1, Q: 1, Z: 1 };
export const BONUS_LABEL = { s: "3× WORD", h: "2× WORD", c: "3× LETTER", d: "2× LETTER" };
// Short code written on each bonus square (Kevin 2026-12-06), and the legend wording.
export const BONUS_CODE = { s: "3W", h: "2W", c: "3L", d: "2L" };
export const BONUS_NAME = { s: "Triple word", h: "Double word", c: "Triple letter", d: "Double letter" };
export const BONUS_ORDER = ["s", "h", "c", "d"];
// Each bonus square's outline and lettering (Kevin 2026-12-23: outlined squares on a navy board, no more suits).
export const BONUS_TINT = { s: ["#e8c06a", "#ffd98a"], h: ["#c9474a", "#ff9da6"], c: ["#2f8f6a", "#86ecc0"], d: ["#5a93dc", "#a5cdff"] };
/** A bonus square with its code (2W, 3L...) written inside, as an SVG string. */
export const bonusSvg = (b) => `<svg viewBox="0 0 100 100" aria-hidden="true" class="ws-suit"><rect x="5" y="5" width="90" height="90" rx="9" fill="${BONUS_TINT[b][0]}" fill-opacity=".3" stroke="${BONUS_TINT[b][0]}" stroke-width="6"/><text x="50" y="66" text-anchor="middle" font-family="'Open Sans', sans-serif" font-weight="800" font-size="45" fill="${BONUS_TINT[b][1]}">${BONUS_CODE[b]}</text></svg>`;

export function bonusAt(i) {
  const r = Math.floor(i / N), c = i % N, dr = Math.abs(r - 7), dc = Math.abs(c - 7), d = dr + dc;
  if (d === 0) return "star";
  if ((dr === 5 && dc === 5) || (d === 7 && (dr === 0 || dc === 0))) return "s";
  if (d === 7 && dr % 2 === 1 && dr !== 7) return "h";
  if (d === 3 && (dr === 0 || dc === 0)) return "c";
  if ((dr === 6 && dc === 6) || (dr === 2 && dc === 2)) return "c";
  if (d === 11 && dr % 2 === 0 && dr !== 0 && dc !== 0) return "d";
  if (dr === 1 && dc === 1) return "d";
  if (d === 5 && (dr === 1 || dc === 1)) return "h";
  return "";
}
export const BONUS = Array.from({ length: N * N }, (_, i) => bonusAt(i));

export function newBag(rand = Math.random) {
  const bag = [];
  for (const [l, n] of Object.entries(COUNT)) for (let k = 0; k < n; k++) bag.push(l);
  for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
  return bag;
}

/**
 * Checks a move's shape and finds its words. board: array of N*N letters ("" empty). place: [[idx, letter], ...].
 * Returns { ok, error, words: [{ word, cells: [idx], score }], score } (scores without the dictionary check).
 */
export function readMove(board, place) {
  if (!place.length) return { ok: false, error: "Place some tiles first." };
  const idx = place.map(([i]) => i);
  if (new Set(idx).size !== idx.length || idx.some((i) => i < 0 || i >= N * N || board[i])) return { ok: false, error: "Those squares are taken." };
  const rows = new Set(idx.map((i) => Math.floor(i / N))), cols = new Set(idx.map((i) => i % N));
  if (rows.size > 1 && cols.size > 1) return { ok: false, error: "Tiles must be in one line." };
  const b = board.slice(); for (const [i, l] of place) b[i] = l;
  const fresh = new Set(idx);
  const across = rows.size === 1 && (cols.size > 1 || hasNeighbour(b, idx[0], 1));
  const step = across ? 1 : N;
  // the main line must be unbroken from the first to the last new tile
  const lo = Math.min(...idx), hi = Math.max(...idx);
  for (let i = lo; i <= hi; i += step) if (!b[i]) return { ok: false, error: "Leave no gaps between your tiles." };
  const first = board.every((x) => !x);
  if (first && !fresh.has(CENTER)) return { ok: false, error: "The first word must cover the gold dice in the middle." };
  if (first && place.length < 2) return { ok: false, error: "The first word needs at least two letters." };
  const words = [];
  const main = wordThrough(b, idx[0], step);
  if (main.cells.length > 1) words.push(main);
  for (const i of idx) { const w = wordThrough(b, i, step === 1 ? N : 1); if (w.cells.length > 1) words.push(w); }
  if (!words.length) return { ok: false, error: "Make a word of two letters or more." };
  if (!first && !words.some((w) => w.cells.some((c) => !fresh.has(c)))) return { ok: false, error: "Join your word onto the tiles already down." };
  let score = 0;
  for (const w of words) {
    let s = 0, mult = 1;
    for (const c of w.cells) {
      let v = VAL[b[c]] || 0;
      if (fresh.has(c)) { const k = BONUS[c]; if (k === "d") v *= 2; if (k === "c") v *= 3; if (k === "h") mult *= 2; if (k === "s") mult *= 3; }
      s += v;
    }
    w.score = s * mult; score += w.score;
  }
  if (place.length === RACK) score += FULL_RACK_BONUS;
  return { ok: true, words, score, full: place.length === RACK, triple: idx.some((i) => BONUS[i] === "s") };
}
function hasNeighbour(b, i, step) { const ok = (j) => j >= 0 && j < N * N && (step === N || Math.floor(j / N) === Math.floor(i / N)); return (ok(i - step) && b[i - step]) || (ok(i + step) && b[i + step]); }
function wordThrough(b, i, step) {
  const same = (a, c) => step === N || Math.floor(a / N) === Math.floor(c / N);
  let s = i; while (s - step >= 0 && same(s - step, i) && b[s - step]) s -= step;
  const cells = []; for (let j = s; j < N * N && same(j, i) && b[j]; j += step) cells.push(j);
  return { word: cells.map((c) => b[c]).join(""), cells };
}

/** What colour a tile is: the more it is worth, the bolder. The pictures are brand/wordsmith/film/tile-<colour>.webp. */
export const skinOf = (l) => { const v = VAL[l] || 1; return v < 2 ? "cream" : v < 4 ? "blue" : v < 6 ? "olive" : "red"; };
/** The letters of the winners' names, ready for tiles: capitals without accents. A very long name is cut to the first name, and a crowd of winners to their first letters. */
export function spelling(names) {
  const clean = (n) => String(n).normalize("NFD").replace(/\p{M}/gu, "").toUpperCase().replace(/[^\p{L}\p{N} ]/gu, "").trim().replace(/ +/g, " "), short = (n, most) => (n.length > most ? n.split(" ")[0].slice(0, most) : n);
  let l = names.map(clean).filter(Boolean); if (!l.length) return "WINNER"; if (l.length === 1 && l[0] === "YOU") return "YOU WIN";
  l = l.map((n) => short(n, 14)); const all = l.join("&"); return l.length > 1 && [...all].length > 18 ? l.map((n) => [...n][0]).join("&") : all;
}
