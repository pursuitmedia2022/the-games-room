// Hold'em engine (Casino hub, Kevin 2026-12-13): hand ranking, side pots and the characters' brains.
// Used by the TV (games/table/holdem.js) and the phones (phone/holdem.js, for the "your best hand" line).
// Cards are { r: 1..13, s: "♠" } like the rest of the table games (lib/cards.js); an ace ranks high (14) here.

const HI = (c) => (c.r === 1 ? 14 : c.r);
const NAME = { 14: "Aces", 13: "Kings", 12: "Queens", 11: "Jacks", 10: "10s", 9: "9s", 8: "8s", 7: "7s", 6: "6s", 5: "5s", 4: "4s", 3: "3s", 2: "2s" };
const ONE = { 14: "Ace", 13: "King", 12: "Queen", 11: "Jack" };
const one = (r) => ONE[r] || String(r);
export const CATS = ["High card", "Pair", "Two pair", "Three of a kind", "Straight", "Flush", "Full house", "Four of a kind", "Straight flush", "Royal flush"];

/** The top card of a straight in these ranks (desc, unique), or 0. Ace can play low (A-2-3-4-5). */
function straightTop(ranks) {
  const set = new Set(ranks);
  if (set.has(14)) set.add(1);
  for (let top = 14; top >= 5; top--) {
    let ok = true;
    for (let k = 0; k < 5; k++) if (!set.has(top - k)) { ok = false; break; }
    if (ok) return top;
  }
  return 0;
}
const pack = (cat, ks) => { let s = cat; for (let i = 0; i < 5; i++) s = s * 15 + (ks[i] || 0); return s; };

/**
 * Best five-card hand from 5 to 7 cards. Returns { score, cat, name }: a higher score always wins,
 * equal scores split the pot. name reads like "Three 9s" or "Flush, King high".
 */
export function evaluate(cards) {
  const rs = cards.map(HI).sort((a, b) => b - a);
  const count = new Map();
  for (const r of rs) count.set(r, (count.get(r) || 0) + 1);
  const bySuit = {};
  for (const c of cards) (bySuit[c.s] ||= []).push(HI(c));
  const flushSuit = Object.keys(bySuit).find((s) => bySuit[s].length >= 5);
  if (flushSuit) {
    const fr = bySuit[flushSuit].sort((a, b) => b - a);
    const sf = straightTop(fr);
    if (sf) return { score: pack(sf === 14 ? 9 : 8, [sf]), cat: sf === 14 ? 9 : 8, name: sf === 14 ? "Royal flush" : `Straight flush, ${one(sf)} high` };
  }
  const groups = [...count.entries()].sort((a, b) => b[1] - a[1] || b[0] - a[0]);
  const uniq = [...count.keys()].sort((a, b) => b - a);
  const kick = (skip, n) => uniq.filter((r) => !skip.includes(r)).slice(0, n);
  if (groups[0][1] === 4) { const q = groups[0][0]; return { score: pack(7, [q, ...kick([q], 1)]), cat: 7, name: `Four ${NAME[q]}` }; }
  if (groups[0][1] === 3 && groups[1] && groups[1][1] >= 2) {
    const t = groups[0][0], p = groups.slice(1).filter((g) => g[1] >= 2).map((g) => g[0]).sort((a, b) => b - a)[0];
    return { score: pack(6, [t, p]), cat: 6, name: `Full house, ${NAME[t]} full of ${NAME[p]}` };
  }
  if (flushSuit) { const fr = bySuit[flushSuit].sort((a, b) => b - a).slice(0, 5); return { score: pack(5, fr), cat: 5, name: `Flush, ${one(fr[0])} high` }; }
  const st = straightTop(uniq);
  if (st) return { score: pack(4, [st]), cat: 4, name: `Straight, ${one(st)} high` };
  if (groups[0][1] === 3) { const t = groups[0][0]; return { score: pack(3, [t, ...kick([t], 2)]), cat: 3, name: `Three ${NAME[t]}` }; }
  if (groups[0][1] === 2 && groups[1] && groups[1][1] === 2) {
    const a = groups[0][0], b = groups[1][0];
    return { score: pack(2, [a, b, ...kick([a, b], 1)]), cat: 2, name: `Two pair, ${NAME[a]} and ${NAME[b]}` };
  }
  if (groups[0][1] === 2) { const p = groups[0][0]; return { score: pack(1, [p, ...kick([p], 3)]), cat: 1, name: `Pair of ${NAME[p]}` }; }
  return { score: pack(0, uniq.slice(0, 5)), cat: 0, name: `${one(uniq[0])} high` };
}

/** A short name for your hand so far (two cards before the flop: "Pocket 9s", "Ace King"). */
export function handName(hole, board) {
  if (!hole || hole.length < 2) return "";
  if (!board || board.length < 3) {
    const [a, b] = hole.map(HI).sort((x, y) => y - x);
    if (a === b) return `Pocket ${NAME[a]}`;
    return `${one(a)} ${one(b)}${hole[0].s === hole[1].s ? " suited" : ""}`;
  }
  return evaluate([...hole, ...board]).name;
}

/** Everything not in `used`, as a fresh array. */
function rest(used) {
  const key = new Set(used.map((c) => c.r + c.s));
  const out = [];
  for (const s of ["♠", "♥", "♦", "♣"]) for (let r = 1; r <= 13; r++) if (!key.has(r + s)) out.push({ r, s });
  return out;
}

/**
 * How often `hole` wins against `opps` unknown hands with this board (0..1, ties count as part wins). Monte Carlo.
 * known: other players' hole cards when they're face up (the all-in moment), in which case opps is ignored.
 */
export function equity(hole, board, opps, sims = 300, known = null) {
  const pool0 = rest([...hole, ...board, ...(known ? known.flat() : [])]);
  let win = 0;
  for (let n = 0; n < sims; n++) {
    const pool = pool0.slice();
    const take = () => pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
    const others = known ? known : Array.from({ length: Math.max(1, opps) }, () => [take(), take()]);
    const b = board.slice();
    while (b.length < 5) b.push(take());
    const me = evaluate([...hole, ...b]).score;
    let best = 0, ties = 0;
    for (const o of others) { const s = evaluate([...o, ...b]).score; if (s > best) { best = s; ties = 0; } if (s === best) ties++; }
    if (me > best) win++;
    else if (me === best) win += 1 / (ties + 1);
  }
  return win / sims;
}

/** Each player's chance of winning when all hands are face up: hands = [[c, c], ...] -> [0..1, ...] (ties shared). */
export function odds(hands, board, sims = 500) {
  const pool0 = rest([...hands.flat(), ...board]);
  const wins = hands.map(() => 0);
  const full = board.length === 5;
  const n = full ? 1 : sims;
  for (let k = 0; k < n; k++) {
    const pool = pool0.slice();
    const b = board.slice();
    while (b.length < 5) b.push(pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
    const sc = hands.map((h) => evaluate([...h, ...b]).score);
    const top = Math.max(...sc), who = sc.map((s, i) => (s === top ? i : -1)).filter((i) => i >= 0);
    for (const i of who) wins[i] += 1 / who.length;
  }
  return wins.map((w) => w / n);
}

/**
 * Split the chips everyone put in this hand into the main pot and side pots.
 * seats: [{ total, folded }] -> [{ amount, who: [seat indexes that can win it] }]
 */
export function pots(seats) {
  const levels = [...new Set(seats.filter((s) => s.total > 0 && !s.folded).map((s) => s.total))].sort((a, b) => a - b);
  const out = [];
  let prev = 0;
  for (const lv of levels) {
    let amount = 0;
    for (const s of seats) amount += Math.max(0, Math.min(s.total, lv) - Math.min(s.total, prev));
    const who = seats.map((s, i) => (!s.folded && s.total >= lv ? i : -1)).filter((i) => i >= 0);
    if (amount > 0) out.push({ amount, who });
    prev = lv;
  }
  // chips from folded players above the top live level still go to the last pot
  const extra = seats.reduce((t, s) => t + Math.max(0, s.total - prev), 0);
  if (extra && out.length) out[out.length - 1].amount += extra;
  return out;
}

/**
 * The characters' play styles. eqAdj nudges how good they think their hand is, bluff = chance of betting with nothing,
 * shove = chance of going all in when they do raise, sticky = how happily they call.
 */
export const STYLES = {
  shark: { tight: 0.04, aggro: 0.85, bluff: 0.12, shove: 0.08, sticky: 0.9, size: 0.9 },
  lou: { tight: -0.1, aggro: 0.35, bluff: 0.05, shove: 0.06, sticky: 1.35, size: 0.6 },
  tex: { tight: 0.02, aggro: 0.55, bluff: 0.07, shove: 0.35, sticky: 1, size: 1.2 },
  house: { tight: 0, aggro: 0.5, bluff: 0.05, shove: 0.05, sticky: 1, size: 0.75 },
};

/**
 * A character's move. v = { hole, board, opps, toCall, pot, chips, bet, minTo, maxTo, bb }
 * Returns { a: "fold" | "check" | "call" | "raise", to } (to = the total bet this street when raising).
 */
export function brain(style, v) {
  const S = STYLES[style] || STYLES.house;
  const eq = equity(v.hole, v.board, v.opps, 260) - S.tight;
  const fair = 1 / (v.opps + 1); // a random hand's share
  const strength = eq / fair; // 1 = average, 2 = twice the average share
  const odds = v.toCall > 0 ? v.toCall / (v.pot + v.toCall) : 0;
  const r = Math.random();
  const canRaise = v.maxTo > v.bet + v.toCall && v.maxTo >= v.minTo;
  const raiseTo = (mult) => {
    const want = v.bet + v.toCall + Math.round((v.pot + v.toCall) * mult * S.size / v.bb) * v.bb;
    if (r < S.shove * (strength > 1.6 ? 1 : 0.3)) return v.maxTo;
    return Math.min(v.maxTo, Math.max(v.minTo, want, v.board.length ? 0 : v.bb * 3));
  };
  // big hands raise, sometimes slow-play
  if (canRaise && strength > 1.9 - S.aggro * 0.4 && r < 0.4 + S.aggro * 0.5) return { a: "raise", to: raiseTo(strength > 2.4 ? 1 : 0.6) };
  if (canRaise && v.toCall === 0 && r < S.bluff) return { a: "raise", to: raiseTo(0.5) };
  if (v.toCall === 0) return { a: "check" };
  // calling: needs the hand to beat the price, looser players call lighter
  const need = odds / S.sticky;
  if (eq >= need || (v.toCall <= v.bb && strength > 0.7 * (2 - S.sticky))) {
    if (v.toCall >= v.chips) return eq > need * 1.15 || strength > 1.5 ? { a: "call" } : { a: "fold" };
    return { a: "call" };
  }
  if (canRaise && r < S.bluff * 0.5 && v.toCall < v.pot * 0.4) return { a: "raise", to: raiseTo(0.7) };
  return { a: "fold" };
}
