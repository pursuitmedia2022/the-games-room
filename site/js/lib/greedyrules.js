// The rules of Greedy Guts (Kevin 2026-12-28), without anything on the screen, so tests can play thousands of games. Everybody has a pile of cards to get
// rid of, with only the top one showing. Four treasure piles in the middle each go from 1 up to 12. A card is a number, or 0, which can be any number.
// On your turn you play cards from your hand, the top of your own pile or the top of your four saved piles; saving a card from your hand ends the turn.
// Whoever plays a 12 topples that pile, wakes the dragon and gets a prank. The first to empty their own pile wins.
import { shuffle } from "./util.js";

export const TOP = 12, HAND = 5, ANY = 0;
export const START = [0, 0, 4, 8]; // the dragon has been collecting already, so the first pile falls early on
export const LENGTHS = [[8, "Quick"], [12, "Normal"], [18, "Long"]];
export const PRANKS = { give: { name: "Hold this!", line: "Give 2 of your cards to somebody" }, swap: { name: "Swapsies", line: "Swap top cards with somebody" }, draw: { name: "Finders keepers", line: "Draw 3 more cards" } };

/** More players get a bigger deck, so that it doesn't run out. */
export function newDeck(n) {
  const out = []; for (let k = 0; k < (n > 4 ? 20 : 12); k++) for (let v = 1; v <= TOP; v++) out.push(v);
  for (let k = 0; k < (n > 4 ? 30 : 18); k++) out.push(ANY);
  return shuffle(out);
}
/** ids: who is playing. piles: how high each of the four treasure piles is. used: played cards, shuffled back in when the deck runs out. */
export function newGame(ids, length) {
  const g = { deck: newDeck(ids.length), used: [], under: [[], [], [], []], piles: shuffle(START), who: ids.map((id) => ({ id, pile: [], hand: [], saved: [[], [], [], []] })), turn: 0, prank: false, winner: null, length };
  for (const p of g.who) p.pile = g.deck.splice(0, length);
  return g;
}
export const last = (a) => a[a.length - 1];
export const now = (g) => g.who[g.turn];
export function draw(g, p, n) {
  const got = [];
  while (got.length < n) { if (!g.deck.length) { g.deck = shuffle(g.used.splice(0)); if (!g.deck.length) g.deck = newDeck(1); } got.push(g.deck.pop()); }
  p.hand.push(...got); return got;
}
/** The start of a turn: back up to five cards. */
export const startTurn = (g) => { const p = now(g); return draw(g, p, Math.max(0, HAND - p.hand.length)); };

// Where a card comes from: { from: "pile" } | { from: "hand", i } | { from: "saved", i }
export const cardAt = (p, m) => (m.from === "pile" ? last(p.pile) : m.from === "hand" ? p.hand[m.i] : m.from === "saved" ? last(p.saved[m.i] || []) : undefined);
export const fits = (g, card, to) => card !== undefined && to >= 0 && to < 4 && (card === ANY || card === g.piles[to] + 1);
/** The treasure piles a card can go on. */
export const spots = (g, card) => [0, 1, 2, 3].filter((to) => fits(g, card, to));
/** Every card that can be played now. */
export function moves(g, p = now(g)) {
  const from = [{ from: "pile" }, ...p.saved.map((_, i) => ({ from: "saved", i })), ...p.hand.map((_, i) => ({ from: "hand", i }))];
  return from.flatMap((m) => spots(g, cardAt(p, m)).map((to) => ({ ...m, to })));
}
/** Plays a card on a treasure pile. Returns { card, value, full, more } or null when it isn't allowed. full = that was the 12; more = the five new cards for using up a hand. */
export function playCard(g, m) {
  const p = now(g), card = cardAt(p, m); if (g.prank || g.winner || !fits(g, card, m.to)) return null;
  if (m.from === "pile") p.pile.pop(); else if (m.from === "hand") p.hand.splice(m.i, 1); else p.saved[m.i].pop();
  g.under[m.to].push(card); const value = ++g.piles[m.to], full = value === TOP;
  if (full) { g.used.push(...g.under[m.to].splice(0)); g.piles[m.to] = 0; }
  if (!p.pile.length) g.winner = p.id; else if (full) g.prank = true;
  const more = !g.winner && !p.hand.length ? draw(g, p, HAND) : null;
  return { card, value, full, more };
}
/** Saves a card from the hand, and the turn goes to the next player. */
export function saveCard(g, i, to) {
  const p = now(g); if (g.prank || g.winner || p.hand[i] === undefined || !p.saved[to]) return false;
  p.saved[to].push(...p.hand.splice(i, 1)); g.turn = (g.turn + 1) % g.who.length; return true;
}
/** Giving never empties your own pile: the last card has to be played. */
export const givable = (p) => Math.min(2, p.pile.length - 1);
export const pranks = (g) => Object.keys(PRANKS).filter((k) => k === "draw" || (g.who.length > 1 && (k === "swap" || givable(now(g)) > 0)));
/** what: give, swap or draw. at: the id of the player it's done to. Returns { n, cards } or null. */
export function doPrank(g, what, at) {
  const p = now(g), q = g.who.find((x) => x.id === at && x !== p); if (!g.prank || !pranks(g).includes(what) || (what !== "draw" && !q)) return null;
  g.prank = false;
  if (what === "draw") return { n: 3, cards: draw(g, p, 3) };
  if (what === "give") { const n = givable(p), cards = p.pile.splice(-n); q.pile.unshift(...cards); return { n, cards }; } // off the top of yours, to the bottom of theirs
  const a = p.pile.pop(), b = q.pile.pop(); p.pile.push(b); q.pile.push(a); return { n: 1, cards: [a, b] };
}

/* ---------- the computer players ---------- */
/** The shortest run of cards that ends with the top of their own pile, or null. */
function runTo(g, p, most = 1500) {
  const goal = last(p.pile), seen = new Set(); let q = [{ piles: g.piles, hand: p.hand.map((c, i) => [c, i]), saved: p.saved.map((s) => s.length), run: [] }], looked = 0;
  while (q.length && looked < most) {
    const next = [];
    for (const s of q) {
      if (++looked > most) return null;
      const pile = [0, 1, 2, 3].filter((to) => goal === ANY || goal === s.piles[to] + 1); if (pile.length) return [...s.run, { card: goal, from: "pile", to: pile.sort((a, b) => s.piles[b] - s.piles[a])[0] }];
      const tops = [...s.hand.map(([c], k) => ({ card: c, from: "hand", k })), ...p.saved.map((x, i) => ({ card: s.saved[i] ? x[s.saved[i] - 1] : undefined, from: "saved", i }))];
      for (const t of tops) for (let to = 0; to < 4; to++) {
        if (t.card === undefined || (t.card !== ANY && t.card !== s.piles[to] + 1)) continue;
        const piles = s.piles.map((v, k) => (k === to ? (v + 1) % TOP : v)), hand = t.from === "hand" ? s.hand.filter((_, k) => k !== t.k) : s.hand, saved = t.from === "saved" ? s.saved.map((v, k) => (k === t.i ? v - 1 : v)) : s.saved;
        const key = `${[...piles].sort((a, b) => a - b)}|${hand.map((x) => x[0]).sort((a, b) => a - b)}|${saved}`; if (seen.has(key)) continue; seen.add(key);
        next.push({ piles, hand, saved, run: [...s.run, { card: t.card, from: t.from, i: t.i, to }] });
      }
    }
    q = next;
  }
  return null;
}
const others = (g, p) => g.who.filter((x) => x !== p);
/**
 * What a player of this skill (0 to 1) does next: { do: "play", from, i, to } or { do: "save", i, to }.
 * They always see a card that goes straight on; a weak player often misses a longer run, and helps the next player without noticing.
 */
export function choose(g, skill = .5) {
  const p = now(g), all = moves(g, p), own = all.filter((m) => m.from === "pile");
  if (own.length) return { do: "play", ...own.sort((a, b) => g.piles[b.to] - g.piles[a.to])[0] };
  const run = runTo(g, p); if (run && (run.length < 3 || Math.random() < .35 + skill * .65)) {
    const m = run[0]; return { do: "play", from: m.from, i: m.from === "hand" ? p.hand.indexOf(m.card) : m.i, to: m.to };
  }
  const next = g.who[(g.turn + 1) % g.who.length], helps = (m) => last(next.pile) === g.piles[m.to] + 2 && Math.random() < skill;
  // cards that aren't wild and don't set up the next player: from the hand first when that could use it up, and a 12 always, for the prank
  const free = all.filter((m) => cardAt(p, m) !== ANY && !helps(m)), full = free.find((m) => g.piles[m.to] === TOP - 1); if (full) return { do: "play", ...full };
  const hand = free.filter((m) => m.from === "hand"); if (hand.length && (p.hand.length < 4 || Math.random() < .5)) return { do: "play", ...hand[0] };
  return { do: "save", ...bestSave(p) };
}
/** Which card to save, and where: on the same number, on one higher, in an empty spot, or on the pile that is worth least. Never a wild card if there's another. */
export function bestSave(p) {
  let best = null;
  p.hand.forEach((c, i) => p.saved.forEach((s, to) => {
    const top = last(s), v = (c === ANY ? -100 : c) + (top === undefined ? 14 : top === c ? 30 : top === c + 1 ? 26 : top === ANY ? -40 : top > c ? 6 : -s.length); if (!best || v > best.v) best = { i, to, v };
  }));
  return { i: best.i, to: best.to };
}
export function choosePrank(g, skill = .5) {
  const p = now(g), can = pranks(g), rest = others(g, p), lead = rest.slice().sort((a, b) => a.pile.length - b.pile.length)[0]; if (!lead) return { what: "draw" };
  const mine = last(p.pile), swap = rest.filter((q) => spots(g, last(q.pile)).length && !spots(g, mine).length)[0];
  if (can.includes("swap") && swap && (Math.random() < skill || p.pile.length < 3)) return { what: "swap", at: swap.id };
  if (can.includes("give")) return { what: "give", at: Math.random() < .3 + skill * .6 ? lead.id : rest[Math.floor(Math.random() * rest.length)].id };
  return { what: "draw" };
}
/** One full turn or prank step, for tests: false when the game is over. */
export function step(g, skill) {
  if (g.winner) return false; if (g.prank) { const c = choosePrank(g, skill); doPrank(g, c.what, c.at); return true; }
  const c = choose(g, skill); if (c.do === "save") { saveCard(g, c.i, c.to); startTurn(g); } else playCard(g, c); return true;
}
/** Points: ten for each card you got rid of, and fifty for winning. */
export const scoreOf = (g, p) => Math.max(0, g.length - p.pile.length) * 10 + (g.winner === p.id ? 50 : 0);
