// Wordsmith rules, shared by the TV and the phones: the board, our own bonus layout and letter values,
// placing tiles, finding the words a move makes, and scoring. The word list itself only loads on the TV.
//
// Board 15x15. Bonus squares are card suits laid out as a big diamond (Kevin 2026-12-06):
//   ♠ 3x word, ♥ 2x word, ♣ 3x letter, ♦ 2x letter. The gold dice in the middle starts the game.
// Our own letter values and tile counts (100 tiles, no blanks).
export const N = 15, CENTER = 7 * N + 7, RACK = 7, FULL_RACK_BONUS = 50;
export const VAL = { A: 1, E: 1, I: 1, O: 1, N: 1, R: 1, S: 1, T: 1, L: 2, U: 2, D: 2, C: 3, M: 3, H: 3, G: 3, P: 3, B: 4, F: 4, Y: 4, W: 5, K: 5, V: 6, X: 8, J: 9, Q: 10, Z: 10 };
export const COUNT = { E: 13, A: 9, I: 9, O: 8, N: 6, R: 6, T: 6, S: 5, L: 4, U: 4, D: 4, G: 3, C: 2, M: 2, H: 2, P: 2, B: 2, F: 2, Y: 2, W: 2, V: 2, K: 1, X: 1, J: 1, Q: 1, Z: 1 };
export const SUIT = { s: "♠", h: "♥", c: "♣", d: "♦" };
export const BONUS_LABEL = { s: "3× WORD", h: "2× WORD", c: "3× LETTER", d: "2× LETTER" };
// Short code written inside each suit on the board (Kevin 2026-12-06), and the legend wording.
export const BONUS_CODE = { s: "3W", h: "2W", c: "3L", d: "2L" };
export const BONUS_NAME = { s: "Triple word", h: "Double word", c: "Triple letter", d: "Double letter" };
export const BONUS_ORDER = ["s", "h", "c", "d"];
const SUIT_PATH = {
  h: "M50,94 C8,64 2,38 18,22 C32,9 46,15 50,28 C54,15 68,9 82,22 C98,38 92,64 50,94Z",
  d: "M50,3 Q67,32 94,50 Q67,68 50,97 Q33,68 6,50 Q33,32 50,3Z",
  s: "M50,4 C88,36 98,58 82,72 C70,82 58,77 54,71 L61,96 H39 L46,71 C42,77 30,82 18,72 C2,58 12,36 50,4Z",
  c: "M50,5 a21,21 0 1,1 -0.1,0Z M24,40 a21,21 0 1,1 -0.1,0Z M76,40 a21,21 0 1,1 -0.1,0Z M50,36 a17,17 0 1,1 -0.1,0Z M45,66 L38,96 H62 L55,66Z",
};
// Three soft shades per suit (Kevin 2026-12-06): light square, mid icon (no border), dark code.
export const SUIT_TINT = { s: { bg: "#d9d8dc", ic: "#8a8a94", tx: "#2b2b33" }, h: { bg: "#f3d3d5", ic: "#de8790", tx: "#7c2430" }, c: { bg: "#d2e6d7", ic: "#7fb38e", tx: "#24553a" }, d: { bg: "#d3dff0", ic: "#7f9fd0", tx: "#24406f" } };
const CODE_Y = { s: 62, h: 58, c: 65, d: 61 };
/** A bonus square's suit with its code (2W, 3L...) written inside, as an SVG string. */
export const bonusSvg = (b) => `<svg viewBox="0 0 100 100" aria-hidden="true" class="ws-suit"><path d="${SUIT_PATH[b]}" fill="${SUIT_TINT[b].ic}" fill-opacity=".65"/><text x="51" y="${CODE_Y[b]}" text-anchor="middle" font-family="'Open Sans', sans-serif" font-weight="800" font-size="31" letter-spacing="1.5" fill="${SUIT_TINT[b].tx}">${BONUS_CODE[b]}</text></svg>`;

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
