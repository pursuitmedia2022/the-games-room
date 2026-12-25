// The rules of Outrank: The Empty Throne (Kevin 2026-12-25), and the computer players. No screens in here, so the tests can play it.
// A round board: four rings of 32, 24, 16 and 8 tiles, and the throne in the middle. Everybody has a court of five courtiers whose
// ranks are secret. Each time the bell strikes, everybody moves one courtier at once: in through their own door, or up to two tiles.
// Courtiers who meet show their ranks. The highest stays and the rest go to the dungeon, but a Maid gets rid of any King.
// Whoever is on the throne when the twelfth bell stops rules for life.

export const RINGS = [32, 24, 16, 8], THRONE = 80, HAND = -1, BELLS = 12, LAST_BELL = 15;
const START = [0, 32, 56, 72];
export const RANKS = [1, 4, 6, 8, 9], TITLE = { 1: "Maid", 4: "Cook", 6: "Knight", 8: "Duke", 9: "King" };
export const PTS = { throne: 20, dungeon: 10, midnight: 500 };

export const ringOf = (t) => (t === THRONE ? 4 : t >= 72 ? 3 : t >= 56 ? 2 : t >= 32 ? 1 : 0);
/** Where a tile is: its ring, and its middle as an angle in turns (0 = right, .25 = nearest the players). */
export const spotOf = (t) => { const r = ringOf(t); return r === 4 ? { r, a: 0 } : { r, a: (t - START[r] + .5) / RINGS[r] }; };
/** The four outer tiles a door (0 to 7) opens onto. */
export const doorTiles = (door) => [0, 1, 2, 3].map((k) => door * 4 + k);
/** Which doors are used, so the players are spread evenly round the board and the front of the room is always taken. */
export const doorsFor = (n) => ({ 2: [2, 6], 3: [1, 4, 6], 4: [1, 3, 5, 7], 5: [1, 2, 4, 5, 7], 6: [0, 1, 3, 4, 5, 7], 7: [0, 1, 2, 3, 4, 5, 7] })[n] || [0, 1, 2, 3, 4, 5, 6, 7];

/** The tiles beside each tile: left and right in its own ring, and every tile it touches in the rings in and out. */
export const NEAR = (() => {
  const near = Array.from({ length: 81 }, () => new Set()), join = (a, b) => { near[a].add(b); near[b].add(a); };
  RINGS.forEach((n, r) => {
    for (let i = 0; i < n; i++) {
      join(START[r] + i, START[r] + (i + 1) % n);
      if (r === 3) { join(START[r] + i, THRONE); continue; }
      const m = RINGS[r + 1]; // touching = the two arcs overlap by more than a sliver
      for (let j = 0; j < m; j++) if (Math.min((i + 1) / n, (j + 1) / m) - Math.max(i / n, j / m) > .2 / n) join(START[r] + i, START[r + 1] + j);
    }
  });
  return near.map((s) => [...s]);
})();
/** How many steps from every tile to the throne. */
export const FAR = Array.from({ length: 81 }, (_, t) => 4 - ringOf(t));

/** A new game. seats: how many players. pieces: { id, s (whose), n (rank), at (tile, HAND or null when in the dungeon), k (everybody has seen it) } */
export function newCourt(seats) {
  const doors = doorsFor(seats);
  return { bell: 0, seats, doors, pts: Array(seats).fill(0), sat: Array(seats).fill(0), sent: Array(seats).fill(0),
    pieces: Array.from({ length: seats }, (_, s) => RANKS.map((n) => ({ id: s * 10 + n, s, n, at: HAND, k: false }))).flat() };
}
export const onTile = (g, t) => g.pieces.find((p) => p.at === t) || null;
export const alive = (g, s) => g.pieces.filter((p) => p.s === s && p.at !== null);
export const sitter = (g) => onTile(g, THRONE);

/** Where one courtier may go this bell. Courtiers can't walk through anybody, but may walk into a rival to pick a fight. */
export function reach(g, p) {
  if (p.at === null) return [];
  const own = (t) => g.pieces.some((q) => q.s === p.s && q.at === t);
  if (p.at === HAND) return doorTiles(g.doors[p.s]).filter((t) => !own(t));
  const out = new Set();
  for (const a of NEAR[p.at]) {
    if (own(a)) continue;
    out.add(a);
    if (!onTile(g, a)) for (const b of NEAR[a]) if (b !== p.at && !own(b)) out.add(b);
  }
  return [...out];
}
export const legal = (g, m) => { const p = m && g.pieces.find((x) => x.id === m.id); return !!p && reach(g, p).includes(m.to); };

/** Who is left standing when these courtiers meet: Maids get rid of Kings, then the highest rank stays. Equal ranks knock each other out,
 *  and the next one down is left standing. */
export function meet(list) {
  let l = list.some((p) => p.n === 1) ? list.filter((p) => p.n !== 9) : list.slice();
  while (l.length) { const top = Math.max(...l.map((p) => p.n)), best = l.filter((p) => p.n === top); if (best.length === 1) return best[0]; l = l.filter((p) => p.n !== top); }
  return null;
}

/** Strike the bell. moves: one { id, to } or null for each seat, all at the same moment. Changes g, and says what happened:
 *  { moves: [{ p, from, to }], fights: [{ at, who, won, out }], sat: the piece on the throne, over, champ: seat or null } */
export function strike(g, moves) {
  g.bell++;
  const done = [], fights = [];
  moves.forEach((m, s) => { if (!legal(g, m)) return; const p = g.pieces.find((x) => x.id === m.id); if (p.s === s) done.push({ p, from: p.at, to: m.to }); });
  done.forEach((d) => { d.p.at = d.to; });
  for (const t of new Set(done.map((d) => d.to))) {
    const who = g.pieces.filter((p) => p.at === t);
    if (who.length < 2) continue;
    const won = meet(who), out = who.filter((p) => p !== won);
    who.forEach((p) => { p.k = true; }); out.forEach((p) => { p.at = null; });
    if (won) { g.pts[won.s] += PTS.dungeon * out.length; g.sent[won.s] += out.length; }
    fights.push({ at: t, who, won, out });
  }
  fights.sort((a, b) => (a.at === THRONE) - (b.at === THRONE) || a.at - b.at); // the throne is always settled last
  const sat = sitter(g);
  if (sat) { sat.k = true; g.pts[sat.s] += PTS.throne; g.sat[sat.s]++; }
  // a court with nobody left: the Maid has a key to the dungeon
  const back = [];
  for (let s = 0; s < g.seats; s++) if (!alive(g, s).length) { const maid = g.pieces.find((p) => p.s === s && p.n === 1); maid.at = HAND; maid.k = false; back.push(maid); }
  let over = g.bell >= BELLS && (!!sat || g.bell >= LAST_BELL), champ = null;
  if (over) {
    champ = sat ? sat.s : g.pts.indexOf(Math.max(...g.pts));
    g.pts[champ] += PTS.midnight;
  }
  return { moves: done, fights, sat, back, over, champ };
}

/* ---------- the computer's courtiers ---------- */
/** Ranks a rival's courtier could still be, as far as anybody can tell. */
const maybe = (g, p) => (p.k ? [p.n] : g.pieces.filter((q) => q.s === p.s && q.at !== null && !q.k).map((q) => q.n));
const chance = (g, me, foe) => { const l = maybe(g, foe); return l.filter((n) => meet([{ n: me }, { n, foe: 1 }])?.foe !== 1 && n !== me).length / l.length; };

/** Pick a move for seat s. Only uses what that player could know. nerve: 0 careful to 1 reckless. */
export function think(g, s, nerve = .5, rnd = Math.random) {
  const mine = alive(g, s), king = sitter(g), left = BELLS - g.bell, best = [];
  const worth = { 1: 2, 4: 2, 6: 4, 8: 7, 9: 8 };
  /** How likely is a courtier of rank n to be walked into by somebody stronger here? */
  const danger = (t, n) => { let safe = 1; for (const q of g.pieces) if (q.s !== s && q.at !== null && q.at !== HAND && (NEAR[t].includes(q.at) || (t === THRONE && FAR[q.at] <= 2))) { const lose = 1 - chance(g, n, q); safe *= 1 - lose * (t === THRONE ? .3 : .1); } return 1 - safe; };
  const holding = king && king.s === s;
  for (const p of mine) for (const to of reach(g, p)) {
    const foe = g.pieces.find((q) => q.at === to && q.s !== s), near0 = p.at === HAND ? 5 : FAR[p.at], near1 = FAR[to];
    let v = (near0 - near1) * (left < 4 ? 2.4 : 1.6);
    const win = foe ? chance(g, p.n, foe) : 1;
    if (foe) v += win * (6 + (foe.k && foe.n === 9 ? 5 : 0)) - (1 - win) * worth[p.n] * (1.5 - nerve);
    if (to === THRONE) { const last = left <= 1; v += win * (last ? 40 : 9 + (12 - left) * .6) * (1 - danger(to, p.n) * (last ? .6 : 1)); if (p.n === 1 && !foe && !last) v -= 5; }
    else v -= danger(to, p.n) * worth[p.n];
    if (p.at === THRONE) v -= left <= 1 ? 60 : 14; // don't get up without a very good reason
    if (p.at === HAND) v += [3, 2, 1, 0][Math.min(3, mine.filter((q) => q.at >= 0).length)] - (p.n === 9 && g.bell < 3 ? 1.5 : 0);
    if (king && !holding && !(near1 === 0) && near1 <= 2) v += meet([{ n: p.n, me: 1 }, { n: king.n }])?.me ? 5 : -1; // send whoever can deal with the one on the throne
    if (left <= 3 && near1 > left) v -= 3; // too far away to matter now
    best.push({ id: p.id, to, v: v + rnd() * (2.5 + nerve * 2.5) });
  }
  const m = best.sort((a, b) => b.v - a.v)[0];
  return m && m.v > 0 ? { id: m.id, to: m.to } : null;
}
