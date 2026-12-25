// The Final Reel board, shared by the TV (games/final-reel.js) and the phones (phone/reel.js) so both use the very same
// spaces, rings and way buttons. The board itself is drawn by lib/reelstage.js.
import { CATS, catIcon } from "../data/reel.js";

export const NSP = 42, STEP = 360 / NSP;

/* The board: 42 spaces round a film reel. Each sixth starts with a big piece space; one roll-again space each. */
export const SPACES = (() => {
  const a = [];
  for (let k = 0; k < 6; k++) {
    a.push({ t: "piece", c: k });
    a.push({ t: "cat", c: (k + 1) % 6 }, { t: "cat", c: (k + 2) % 6 });
    a.push({ t: "roll" });
    a.push({ t: "cat", c: (k + 3) % 6 }, { t: "cat", c: (k + 4) % 6 }, { t: "cat", c: (k + 5) % 6 });
  }
  return a;
})();

export const icon = (id, fg, bg) => `<svg viewBox="-30 -30 60 60" aria-hidden="true">${catIcon(id, fg, bg)}</svg>`;
export function arc(cx, cy, R, r, a0, a1) {
  const pt = (rad, a) => { const t = (a - 90) * Math.PI / 180; return (cx + rad * Math.cos(t)).toFixed(2) + " " + (cy + rad * Math.sin(t)).toFixed(2); };
  const big = a1 - a0 > 180 ? 1 : 0;
  return `M${pt(R, a0)} A${R} ${R} 0 ${big} 1 ${pt(R, a1)} L${pt(r, a1)} A${r} ${r} 0 ${big} 0 ${pt(r, a0)} Z`;
}
export function ringSvg(pieces) {
  let s = '<svg viewBox="0 0 100 100" aria-hidden="true">';
  CATS.forEach((c, i) => { s += `<path d="${arc(50, 50, 48, 22, i * 60 + 2, (i + 1) * 60 - 2)}" fill="${pieces && pieces[c.id] ? c.color : "#2a2a2e"}"/>`; });
  return s + '<circle cx="50" cy="50" r="18" fill="#141416"/></svg>';
}
// an ivory die for the right end of the Roll button (same face as Capitalism's roll button)
export const ivoryDie = (n) => {
  const P = { 1: [[0, 0]], 2: [[-1, -1], [1, 1]], 3: [[-1, -1], [0, 0], [1, 1]], 4: [[-1, -1], [1, -1], [-1, 1], [1, 1]], 5: [[-1, -1], [1, -1], [0, 0], [-1, 1], [1, 1]], 6: [[-1, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [1, 1]] }[n] || [];
  return `<svg viewBox="-50 -50 100 100"><rect x="-46" y="-46" width="92" height="92" rx="18" fill="#f1e9d6"/>${P.map(([x, y]) => `<circle cx="${x * 25}" cy="${y * 25}" r="9.5" fill="#000"/>`).join("")}</svg>`;
};
// Kevin 2026-12-08: no arrows; each way button starts with that space's subject poker chip, or an ivory die on Roll again
export const wayChip = (c, id) => `<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="48" fill="${c}"/><circle cx="50" cy="50" r="48" fill="none" stroke="#fff" stroke-width="9" stroke-dasharray="14.2 11"/><circle cx="50" cy="50" r="33" fill="${c}" stroke="#fff" stroke-width="1.5" stroke-dasharray="3 3" opacity=".95"/><g transform="translate(50 50) scale(.78)">${catIcon(id, "#111", c)}</g></svg>`;
export const spaceLabel = (i) => { const sp = SPACES[i]; return sp.t === "roll" ? "Roll again" : CATS[sp.c].name + (sp.t === "piece" ? " piece" : ""); };
