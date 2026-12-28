// What wins the trophies that need remembering from game to game. Shared by the server (worker/trophies.js, one record per login) and the page
// (lib/trophies.js, for a screen without logins). A record is { won: { id: when }, n: { streak, trivia, robots }, marks: { family, rat },
// games: { id: { p, w, l: played, won and lost by the person this vault belongs to, s: their winning streak, b: their best one, t: wins by anybody in the room, which is what the trophies count,
// hi: [[score, when], ..] their ten best, last: [score, when], n and sum: how many scores and what they come to } } }.
import { TROPHIES } from "./trophies.js";

export const GAMES = [...new Set(TROPHIES.filter((t) => t.game).map((t) => t.game))];
const IDS = new Set(TROPHIES.map((t) => t.id)), TRIVIA = new Set(TROPHIES.filter((t) => t.sec === "party" && t.game).map((t) => t.game));
/** The brain cups: how much of a trivia game somebody got right. */
export const BRAINS = [[70, "brain1"], [80, "brain2"], [90, "brain3"], [100, "brain4"]];
// These are only ever handed out from the counting below, never on a page's say-so.
const COUNTED = new Set([...TROPHIES.filter((t) => t.wins || t.score || t.row || t.plays).map((t) => t.id), "hunter", "owl", "spaghetti", "brain1", "brain2", "brain3", "brain4", "globe", "campfire", "robot", "cup"]);
export const blank = () => ({ won: {}, n: { streak: 0, trivia: 0, robots: 0 }, games: {}, marks: {} });

const TOP = 10;
const HUNT = 50; // Trophy Hunter: this many trophies
const fresh0 = () => ({ p: 0, w: 0, l: 0, s: 0, b: 0, t: 0 });

/** One finished game. r = { game, won, single: one person against somebody (computers, or other homes), online, pct: share right in a trivia game, score: the best one here,
 *  you: whether the person this vault belongs to won (true, false, "draw", or null when they weren't playing), mine: their own score, or null,
 *  got: [trophy ids won inside the game], marks: [things to remember] }. Changes the record and returns the ids that are new. */
export function gameDone(rec, r, now) {
  if (!GAMES.includes(r.game)) return [];
  const { won, n, games, marks } = rec, fresh = [];
  const give = (id) => { if (!won[id]) { won[id] = now; fresh.push(id); } };
  for (const g of Object.keys(games)) if (games[g] === 1) games[g] = { ...fresh0(), t: 1 }; // the vault's first day only kept that a game had been won
  const me = (games[r.game] ||= fresh0());
  if (r.won) me.t++;
  if (r.you !== null && r.you !== undefined) {
    me.p++;
    const mine = Math.round(Number(r.mine));
    if (r.mine !== null && r.mine !== undefined && Number.isFinite(mine)) { // their own scores, for High scores in the vault: the ten best, the last one, and enough to work out the average
      me.hi = [...(me.hi || []), [mine, now]].sort((a, b) => b[0] - a[0] || a[1] - b[1]).slice(0, TOP); me.last = [mine, now]; me.n = (me.n || 0) + 1; me.sum = (me.sum || 0) + mine;
    }
    if (r.you === true) { me.w++; me.s++; me.b = Math.max(me.b, me.s); } else { me.s = 0; if (r.you === false) me.l++; }
  }
  for (const t of TROPHIES) if (t.game === r.game && ((t.wins && me.t >= t.wins) || (t.score && r.score >= t.score) || (t.row && me.b >= t.row) || (t.plays && me.p >= t.plays))) give(t.id);
  for (const id of r.got || []) if (IDS.has(id) && !COUNTED.has(id) && TROPHIES.find((t) => t.id === id).game === r.game) give(id);
  for (const m of r.marks || []) if (m === "family" || m === "rat") marks[m] = 1;
  if (marks.family && marks.rat) give("spaghetti");
  if (TRIVIA.has(r.game)) for (const [pct, id] of BRAINS) if (r.pct >= pct) give(id);
  if (r.won && r.online) give("globe");
  if (r.single) { // with a roomful of people somebody always wins, so runs only count for one person playing against somebody
    n.streak = r.won ? n.streak + 1 : 0;
    if (TRIVIA.has(r.game)) n.trivia = r.won ? n.trivia + 1 : 0;
    if (r.won && !r.online) n.robots++;
    if (n.streak >= 5) give("campfire");
    if (n.trivia >= 5) give("owl");
    if (n.robots >= 10) give("robot");
  }
  if (GAMES.every((g) => games[g]?.t)) give("cup");
  if (Object.keys(won).length >= HUNT) give("hunter");
  return fresh;
}
