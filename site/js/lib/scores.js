// High score boards: one online board per game for everyone who plays.
// When the server isn't there (plain static hosting), boards fall back to this device.
import { h, getPref, setPref } from "./util.js";
import { serverAvailable } from "./party.js";

const LOCAL = "gamesroom:board:";
const store = () => { try { return window.localStorage; } catch { return null; } };
const localBoard = (game) => { try { return JSON.parse(store()?.getItem(LOCAL + game) || "[]"); } catch { return []; } };

export async function getBoard(game) {
  if (await serverAvailable()) {
    try {
      const r = await fetch(`/api/scores/${game}`).then((x) => x.json());
      if (r.ok) return { online: true, scores: r.scores };
    } catch { /* fall through */ }
  }
  return { online: false, scores: localBoard(game) };
}

/** The board as the vault shows it: { top: [{ name, score, rank, move }], players, me: the same for this name or null, next: the score to beat for the place above (or to get into the ten), below: the one behind, scores: [[score, when]] of this name }. */
export async function getStanding(game, me = "") {
  if (await serverAvailable()) {
    try { const r = await fetch(`/api/scores/${game}?vault=1&me=${encodeURIComponent(me)}`).then((x) => x.json()); if (r.ok) return r; } catch { /* fall through */ }
  }
  const key = me.trim().toLowerCase(), list = localBoard(game), all = [];
  for (const r of list) if (!all.some((x) => x.name.toLowerCase() === r.name.toLowerCase())) all.push({ name: r.name, score: r.score, rank: all.length + 1, move: null });
  const mine = (key && all.find((r) => r.name.toLowerCase() === key)) || null;
  return { ok: true, top: all.slice(0, 10), players: all.length, me: mine, next: (mine ? all[mine.rank - 2] : all[Math.min(9, all.length - 1)])?.score ?? null, below: (mine && all[mine.rank]?.score) ?? null, scores: list.filter((r) => key && r.name.toLowerCase() === key).slice(0, 10).map((r) => [r.score, r.at]) };
}

/** Adds a score. Returns { online, rank, scores }. */
export async function submitScore(game, name, score, mode = "solo") {
  if (await serverAvailable()) {
    try {
      const r = await fetch(`/api/scores/${game}`, { method: "POST", headers: { "content-type": "application/json" },
        body: JSON.stringify({ name, score, mode }) }).then((x) => x.json());
      if (r.ok) return { online: true, rank: r.rank, scores: r.scores };
    } catch { /* fall through */ }
  }
  const at = Date.now();
  const list = localBoard(game).concat({ name, score, mode, at }).sort((a, b) => b.score - a.score || a.at - b.at).slice(0, 20);
  try { store()?.setItem(LOCAL + game, JSON.stringify(list)); } catch { /* ignore */ }
  const rank = list.findIndex((x) => x.at === at) + 1;
  return { online: false, rank: rank || 21, scores: list };
}

/** Would this score make the board's top 20? */
export function qualifies(board, score) {
  return score > 0 && (board.scores.length < 20 || score > board.scores[board.scores.length - 1].score);
}

/** Renders a board. highlight = { name, score, at? } to mark the row just added. */
export function boardTable(board, { limit = 10, highlight } = {}) {
  const rows = board.scores.slice(0, limit);
  if (!rows.length) return h("p", { class: "explain" }, "No scores yet. Be the first on the board!");
  let marked = false;
  return h("table", { class: "scoreboard hiscores" },
    rows.map((r, i) => {
      const me = !marked && highlight && r.name === highlight.name && r.score === highlight.score;
      if (me) marked = true;
      return h("tr", { class: me ? "me" : "" },
        h("td", { class: "rank" }, i + 1),
        h("td", {}, r.name, r.mode === "party" ? h("span", { class: "mode", title: "Scored in a party game" }, " 🎉") : null),
        h("td", {}, r.score.toLocaleString()));
    }));
}

export const lastName = () => getPref("name", "");
export const rememberName = (n) => setPref("name", n);
