// The rules of Mischief in Colour, with no pictures: a race home (the Ludo and Pachisi family). Two creatures each. You roll two dice and choose which creature
// takes each one. Land on somebody else's creature and it goes back to them; the first player with both creatures in the middle wins.
// A creature is one number: 0 waiting beside its player, 1 to N round the ring, then the lane, then the middle. Few spaces left empty means a lot of catching,
// so the more players there are, the nearer to home everybody starts: about 60 turns in all, whether four play or eight (checked by tests/mischief.mjs).
import { BOARDS } from "../data/mischief.js";

/** Where the players sit in a 1600 x 900 picture: down the two sides, evenly. */
export function seatSpots(n) {
  const left = Math.ceil(n / 2), side = (i, of) => (of > 3 ? 482 : 462) + (i - (of - 1) / 2) * (of > 3 ? 208 : of === 3 ? 258 : 330);
  return Array.from({ length: n }, (_, i) => (i < left ? [132, side(i, left)] : [1468, side(i - left, n - left)]));
}
/** Everybody's own way in: the free one nearest to where they sit. With more than four on a window with four ways in, two share. */
export function dealLanes(kind, n) {
  const B = BOARDS[kind], seats = seatSpots(n), many = B.lanes.length, most = Math.ceil(n / many), used = Array(many).fill(0), out = Array(n).fill(-1);
  const turn = (i) => { const [x, y] = B.ring[B.at[i]]; return Math.atan2(y - 350, x - 640); };
  const want = []; seats.forEach(([x, y], p) => { const a = Math.atan2(y / 1.25 - 350, x / 1.25 - 640); for (let l = 0; l < many; l++) { const d = Math.abs(Math.atan2(Math.sin(a - turn(l)), Math.cos(a - turn(l)))); want.push([d, p, l]); } });
  for (const [, p, l] of want.sort((a, b) => a[0] - b[0])) if (out[p] < 0 && used[l] < most) { out[p] = l; used[l]++; }
  return out;
}

const HEAD = [0, 0, 0, 0, .12, .25, .35, .42, .48];
export function newGame(kind, n) { const B = BOARDS[kind]; return { kind, n, N: B.ring.length, start: Math.round(B.ring.length * HEAD[n]), home: B.ring.length + B.lanes[0].length + 1, lane: dealLanes(kind, n), at: Array.from({ length: n }, () => [0, 0]), sent: Array(n).fill(0), caught: Array(n).fill(0) }; }
/** The space on the ring that creature (p, d) is on, or -1. */
export const space = (G, p, d) => (d >= 1 && d <= G.N ? (BOARDS[G.kind].at[G.lane[p]] + d) % G.N : -1);
/** Where it stands in the painting (1280 x 720). Waiting creatures have no place on the window. */
export function spotOf(G, p, d) {
  const B = BOARDS[G.kind]; if (d <= 0) return null; if (d >= G.home) return [B.c[0], B.c[1]];
  return d <= G.N ? B.ring[space(G, p, d)] : B.lanes[G.lane[p]][d - G.N - 1];
}
/** Somebody else's creature on the space that (p, d) would land on: [player, creature] or null. */
export function rival(G, p, d) { const s = space(G, p, d); if (s < 0) return null; for (let q = 0; q < G.n; q++) if (q !== p) for (let c = 0; c < 2; c++) if (space(G, q, G.at[q][c]) === s) return [q, c]; return null; }
/** What player p can do with this die: [{ c, from, to, home, hit }]. Any number brings a creature out, and a number that is too big still gets it home. */
export function moves(G, p, die) {
  const out = []; G.at[p].forEach((d, c) => { if (d >= G.home) return; const to = Math.min(G.home, (d || G.start) + die), own = G.at[p][1 - c]; if (to < G.home && own === to) return; out.push({ c, from: d, to, home: to === G.home, hit: rival(G, p, to) }); });
  if (out.length === 2 && out[0].from === 0 && out[1].from === 0) out.pop(); // two that wait: it doesn't matter which
  return out;
}
/** Makes the move. Returns who was sent back: [player, creature] or null. */
export function make(G, p, m) { G.at[p][m.c] = m.to; if (m.hit) { G.at[m.hit[0]][m.hit[1]] = 0; G.sent[p]++; G.caught[m.hit[0]]++; } return m.hit; }
export const homeCount = (G, p) => G.at[p].filter((d) => d >= G.home).length;
export const won = (G) => { for (let p = 0; p < G.n; p++) if (homeCount(G, p) === 2) return p; return -1; };
export const progress = (G, p) => G.at[p][0] + G.at[p][1];
/** How many creatures of other players could land on (p, d) with one die. */
const danger = (G, p, d) => { const s = space(G, p, d); if (s < 0) return 0; let n = 0; for (let q = 0; q < G.n; q++) if (q !== p) for (const e0 of G.at[q]) if (e0 < G.N) { const e = e0 || G.start, gap = (s - (BOARDS[G.kind].at[G.lane[q]] + e) % G.N + G.N) % G.N; if (gap >= 1 && gap <= 6 && e + gap <= G.N) n++; } return n; };
/** A player played by the game chooses. skill 0 to 1. */
export function choose(G, p, list, skill = .6, rnd = Math.random) {
  if (list.length < 2) return list[0] || null; if (rnd() > .45 + skill * .55) return list[Math.floor(rnd() * list.length)];
  const worth = (m) => (m.home ? 60 : 0) + (m.hit ? 30 + G.at[m.hit[0]][m.hit[1]] * .8 : 0) + (m.to > G.N && m.from <= G.N ? 22 : 0) + (danger(G, p, m.from) - danger(G, p, m.to)) * (4 + m.from * .35) + (m.from === 0 ? 9 : 0) + m.to * .05 - (m.from > G.N ? 12 : 0) + rnd() * 2;
  return list.map((m) => [worth(m), m]).sort((a, b) => b[0] - a[0])[0][1];
}
