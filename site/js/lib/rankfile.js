// Outrank rules engine (no DOM): setups, legal moves, battles and the computer general.
// Board: array of COLS*ROWS cells, each null or { s: side 0 Sun (bottom) / 1 Moon (top), u: unit id, k: known to both
// sides (it has fought), mv: it has moved (so it can't be a Trap or the Banner) }.
import { COLS, ROWS, SETUP_ROWS, UNITS, BY, ARMY, TOWERS, fight } from "./rankart.js";

export const N = COLS * ROWS;
const rc = (i) => [Math.floor(i / COLS), i % COLS];
export const cellName = (i) => "ABCDEFGH"[Math.floor(i / COLS)] + ((i % COLS) + 1);
/** Board index for setup slot k (0-9 back row, 10-19 middle, 20-29 front, left to right as that player sees it). */
export function slotCell(side, k) {
  const row = Math.floor(k / COLS), c = k % COLS;
  return side === 0 ? (ROWS - 1 - row) * COLS + c : row * COLS + (COLS - 1 - c);
}
export function validSetup(setup) {
  if (!Array.isArray(setup) || setup.length !== ARMY.length) return false;
  const a = [...setup].sort(), b = [...ARMY].sort();
  return a.every((x, i) => x === b[i]);
}
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
/** A sensible random setup: Banner on the back row with Traps round it, strong pieces mostly not in the front line. */
export function randomSetup() {
  const out = Array(30).fill(null);
  const bc = Math.floor(Math.random() * COLS);
  out[bc] = "banner";
  const around = shuffle([bc + 10, bc - 1, bc + 1].filter((k, j) => (j === 0 ? true : k >= 0 && k < 10 && Math.floor(k / 10) === 0)));
  let traps = 4;
  for (const k of around) if (traps > 1 || Math.random() < .5) { out[k] = "trap"; traps--; }
  while (traps) { const k = 10 + Math.floor(Math.random() * 20); if (!out[k] && Math.random() < (k >= 20 ? .35 : 1)) { out[k] = "trap"; traps--; } }
  const rest = shuffle(ARMY.filter((u) => u !== "banner" && u !== "trap").slice());
  // place the big ones away from the front row when we can
  const order = rest.sort((a, b) => BY[b].rank - BY[a].rank + (Math.random() - .5) * 5);
  const freeBack = shuffle([...Array(20).keys()].filter((k) => !out[k]));
  const freeFront = shuffle([...Array(10).keys()].map((k) => k + 20).filter((k) => !out[k]));
  for (const u of order) {
    const front = BY[u].rank <= 5 && freeFront.length && (Math.random() < .55 || !freeBack.length);
    const k = front ? freeFront.pop() : freeBack.length ? freeBack.pop() : freeFront.pop();
    out[k] = u;
  }
  return out;
}
export function boardFrom(setups) {
  const b = Array(N).fill(null);
  setups.forEach((st, s) => st.forEach((u, k) => { b[slotCell(s, k)] = { s, u, k: false, mv: false }; }));
  return b;
}
const STEPS = [[-1, 0], [1, 0], [0, -1], [0, 1]];
/** Legal moves for a side: [{ from, to, attack }]. hist: that side's last moves, to stop endless back-and-forth. */
export function legalMoves(b, side, hist = []) {
  const out = [];
  for (let i = 0; i < N; i++) {
    const p = b[i]; if (!p || p.s !== side || BY[p.u].still) continue;
    const [r, c] = rc(i);
    for (const [dr, dc] of STEPS) {
      for (let d = 1; ; d++) {
        const rr = r + dr * d, cc = c + dc * d; if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS) break;
        const j = rr * COLS + cc; if (TOWERS.has(j)) break;
        const q = b[j];
        if (q && q.s === side) break;
        if (!bouncing(hist, i, j)) out.push({ from: i, to: j, attack: !!q });
        if (q || p.u !== "rider") break;
      }
    }
  }
  return out;
}
// the same piece may not go back and forth between the same two squares more than three times running
function bouncing(hist, from, to) {
  const n = hist.length; if (n < 3) return false;
  const [a, b2, c] = [hist[n - 1], hist[n - 2], hist[n - 3]];
  return a[0] === to && a[1] === from && b2[0] === from && b2[1] === to && c[0] === to && c[1] === from;
}
/** Apply a move. Returns { result: "move" | "a" | "d" | "both", att, def, banner }. */
export function applyMove(b, { from, to }) {
  const p = b[from], q = b[to];
  p.mv = true;
  if (!q) { b[to] = p; b[from] = null; if (Math.abs(to - from) > 1 && Math.abs(to - from) !== COLS) p.k = true; /* a long gallop gives a Rider away */ return { result: "move" }; }
  const r = fight(p.u, q.u), att = { ...p }, def = { ...q };
  if (r === "a") { b[to] = p; b[from] = null; p.k = true; }
  else if (r === "d") { b[from] = null; q.k = true; }
  else { b[from] = null; b[to] = null; }
  return { result: r, att, def, banner: q.u === "banner" && r === "a" };
}
export const movable = (b, side) => b.some((p) => p && p.s === side && !BY[p.u].still);

/* ---------- the computer general ---------- */
const VAL = { warlord: 100, champion: 70, knight: 45, lancer: 30, swordsman: 18, guard: 12, sapper: 16, rider: 6, assassin: 40, trap: 8, banner: 2000 };
/** What the computer believes an enemy piece could be: { unit: probability }. */
function belief(b, side, j, lost) {
  const q = b[j];
  if (q.k) return { [q.u]: 1 };
  const left = {};
  for (const u of UNITS) left[u.id] = u.n - (lost[u.id] || 0);
  for (const p of b) if (p && p.s !== side && p.k) left[p.u]--;
  if (q.mv) { left.trap = 0; left.banner = 0; }
  // a piece that has never moved on the back row is more likely to be the Banner or a Trap
  const backRow = side === 0 ? Math.floor(j / COLS) === 0 : Math.floor(j / COLS) === ROWS - 1;
  const w = {}; let tot = 0;
  for (const [u, n] of Object.entries(left)) { if (n <= 0) continue; const k = n * (!q.mv && backRow && (u === "banner" || u === "trap") ? 2.2 : 1); w[u] = k; tot += k; }
  for (const u in w) w[u] /= tot;
  return w;
}
function attackValue(att, probs) {
  let v = 0;
  for (const [u, pr] of Object.entries(probs)) {
    const r = fight(att, u);
    v += pr * (r === "a" ? VAL[u] + (u === "banner" ? 0 : 2) : r === "d" ? -VAL[att] : VAL[u] - VAL[att]);
  }
  return v;
}
/** Pick the computer's move. lost: the human side's pieces already lost (unit -> count). */
export function cpuMove(b, side, hist, lost = {}) {
  const ms = legalMoves(b, side, hist);
  if (!ms.length) return null;
  const fwd = side === 0 ? -1 : 1;
  const tcache = {};
  const targets = (u) => tcache[u] || (tcache[u] = b.map((q, j) => (q && q.s !== side && (q.k ? fight(u, q.u) === "a" : BY[u].rank >= 5 || u === "sapper") ? j : -1)).filter((j) => j >= 0));
  const near = (i, list) => { const [r, c] = rc(i); return Math.min(...list.map((j) => { const [r2, c2] = rc(j); return Math.abs(r - r2) + Math.abs(c - c2); })); };
  let best = null, bestV = -Infinity;
  for (const m of ms) {
    const p = b[m.from];
    let v = Math.random() * 3;
    if (m.attack) {
      const probs = belief(b, side, m.to, lost);
      v += attackValue(p.u, probs);
      if (p.u === "rider" && !b[m.to].k) v += 9; // scouting is worth a Rider
    } else {
      const dr = (Math.floor(m.to / COLS) - Math.floor(m.from / COLS)) * fwd;
      v += dr * (p.u === "rider" ? 1 : 2.5) + (dr > 0 && Math.floor(m.to / COLS) === (side === 0 ? 0 : ROWS - 1) ? 4 : 0);
      if (p.u === "warlord" || p.u === "champion") v -= 2; // keep the big guns back a little
      if (Math.abs(m.to - m.from) > 1 && Math.abs(m.to - m.from) !== COLS) v -= 3; // long gallops give the Rider away
      // head for the nearest enemy this piece expects to beat (known weaker pieces, or unknown ones that haven't moved)
      const goal = targets(p.u);
      if (goal.length) v += (near(m.from, goal) - near(m.to, goal)) * (p.u === "rider" ? 0.8 : 2);
    }
    // danger and threats at the new square
    const [r, c] = rc(m.to);
    let danger = 0, threat = 0;
    for (const [dr, dc] of STEPS) {
      const rr = r + dr, cc = c + dc; if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS) continue;
      const j = rr * COLS + cc, q = b[j]; if (!q || q.s === side || j === m.to) continue;
      if (q.k) { const rr2 = fight(q.u, p.u); if (rr2 === "a") danger = Math.max(danger, VAL[p.u]); else if (rr2 === "d") threat = Math.max(threat, VAL[q.u] * .4); }
      else if (q.mv && (p.u === "warlord" || p.u === "champion" || p.u === "knight")) danger = Math.max(danger, VAL[p.u] * .12);
    }
    // staying put next to a known stronger enemy is worse than leaving
    let fromDanger = 0;
    const [r0, c0] = rc(m.from);
    for (const [dr, dc] of STEPS) {
      const rr = r0 + dr, cc = c0 + dc; if (rr < 0 || rr >= ROWS || cc < 0 || cc >= COLS) continue;
      const q = b[rr * COLS + cc]; if (q && q.s !== side && q.k && fight(q.u, p.u) === "a") fromDanger = Math.max(fromDanger, VAL[p.u]);
    }
    if (!(m.attack && attackValue(p.u, belief(b, side, m.to, lost)) > 0)) v -= danger * .8;
    v += threat + fromDanger * .7;
    if (v > bestV) { bestV = v; best = m; }
  }
  return best;
}
export { BY, UNITS };
