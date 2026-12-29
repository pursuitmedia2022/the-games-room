// The trophies this login has won, and the games telling us about them. Nothing here shows anything: lib/vaultroom.js is the vault, and
// finish() in lib/ui.js hands over the new ones. The server keeps the record (worker/trophies.js); without logins this screen does.
//  - In a game: earn("shark", player) the moment the feat is done, tally(player, right) for each trivia answer, mark("family", player).
//    Give the player who did it: computer players and other homes' players are left out when the game ends.
//  - A game that is walked out of wins nothing.
import { profile } from "./profile.js";
import { blank, gameDone, GAMES } from "../data/trophyrules.js";

const KEY = "gr.trophies", LEAST = 8; // a trivia game needs this many answers before its share right means anything
let feats = [], marks = [], score = new Map(), won = {}, games = {};
const clear = () => { feats = []; marks = []; score = new Map(); };
addEventListener("gamesroom:leave", clear);

const idOf = (p) => p?.id;
export const earn = (id, p) => { feats.push([id, idOf(p)]); };
export const mark = (m, p) => { marks.push([m, idOf(p)]); };
/** of: how many answers this was (Timeline puts four in order at once). */
export const tally = (p, right, of = 1) => { const s = score.get(idOf(p)) || [0, 0]; score.set(idOf(p), [s[0] + Number(right), s[1] + of]); };

const local = () => { try { return { ...blank(), ...JSON.parse(localStorage.getItem(KEY)) }; } catch { return blank(); } };
async function ask(body) {
  const r = await fetch("/api/trophies", { credentials: "same-origin", headers: { accept: "application/json", ...(body ? { "content-type": "application/json" } : {}) }, ...(body ? { method: "POST", keepalive: true, body: JSON.stringify(body) } : {}) });
  return r.json();
}
const keep = (s) => { won = s.won; games = s.games || {}; dispatchEvent(new CustomEvent("gamesroom:trophies", { detail: Object.keys(won).length })); };
/** What this login has won: { won: Set of ids, games: { id: { p, w, l, s, b } } } (data/trophyrules.js). */
export async function loadTrophies() {
  const s = await ask().catch(() => null);
  if (s?.ok) keep(s); else if (s?.nologin) keep(local());
  return { won: new Set(Object.keys(won)), games };
}
/** A game is over. players = everybody in it, winners = who won, me = this home's player in an online game. Gives back the ids that are new. */
export async function gameOver({ game, players, winners, against, draw = false, me = null }) {
  if (!GAMES.includes(game)) { clear(); return []; } // the drinking games have no trophies
  const here = me ? [me] : players.filter((p) => !p.cpu), others = !!me && players.some((p) => p !== me && !p.cpu), // an online table can be all computers
     ids = new Set(here.map(idOf)), mine = ([, id]) => ids.has(id);
  const pct = Math.max(0, ...here.map((p) => score.get(p.id)).filter((s) => s && s[1] >= LEAST).map(([a, b]) => Math.floor((100 * a) / b)));
  // whose record it is: the only person here, or in a roomful the one with this login's name
  const name = (profile().name || "").trim().toLowerCase(), you = here.length === 1 ? here[0] : name && here.find((p) => (p.name || "").trim().toLowerCase() === name);
  const r = { game, mine: you ? Math.max(0, Math.round(you.score || 0)) : null, you: !you ? null : draw ? "draw" : winners.includes(you), score: Math.max(0, ...here.map((p) => p.score || 0)), won: here.some((p) => winners.includes(p)), single: !!me || (here.length === 1 && against), online: others, pct, got: [...new Set(feats.filter(mine).map(([id]) => id))], marks: [...new Set(marks.filter(mine).map(([m]) => m))] };
  clear();
  if (!here.length) return [];
  const s = await ask(r).catch(() => null);
  if (s?.ok) { keep(s); return s.fresh; }
  if (!s?.nologin) return [];
  const rec = local(), fresh = gameDone(rec, r, Date.now());
  try { localStorage.setItem(KEY, JSON.stringify(rec)); } catch { /* private window */ }
  keep(rec);
  return fresh;
}
