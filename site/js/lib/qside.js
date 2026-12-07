// Three-column quiz screen (Kevin 2026-12-08): picture 30% | question + answers 50% | leaderboard 20%, no boxes or lines,
// the leaderboard pushed out to the right edge. quizSide() marks a question area (.has-art) as .q3 and adds the right column.
//  - Solo: "Leaderboard" = this game's high scores with you slotted in at your live score.
//  - Party: the live players' ladder (lib/party.js) already runs up the right side, so no extra column.
//  - A game can hand in its own right column instead (The Ladder's rungs).
import { h } from "./util.js";
import { chipEl } from "./players.js";
import { getBoard } from "./scores.js";
import { isParty } from "./party.js";

const boards = new Map(); // game -> { at, scores }
async function board(game) {
  const b = boards.get(game);
  if (b && Date.now() - b.at < 60_000) return b.scores;
  try { const r = await getBoard(game); boards.set(game, { at: Date.now(), scores: r.scores || [] }); return r.scores || []; }
  catch { return []; }
}

export function quizSide(container, players, { el, label } = {}) {
  if (!container || !players) return;
  container.classList.add("q3");
  if (container.querySelector(":scope > .q-side")) return;
  if (!el && isParty(players)) return;
  const list = el || h("ol", { class: "q-lb" });
  const side = h("aside", { class: "q-side" + (el ? " q-own" : "") }, h("div", { class: "q-side-l" }, label || "Leaderboard"), list);
  container.append(side);
  if (el) return;
  const me = players[0];
  const game = location.hash.replace(/^#\/?/, "").split("/")[0];
  let scores = [];
  const paint = () => {
    const mine = me.score || 0;
    const rows = scores.slice(0, 20).map((s) => ({ name: s.name, score: s.score }));
    let at = rows.findIndex((r) => mine > r.score);
    if (at < 0) at = rows.length;
    rows.splice(at, 0, { name: me.name || "You", score: mine, me: true });
    // Top five, plus your row if you're further down.
    let show = rows.slice(0, 5).map((r, i) => ({ ...r, rank: i + 1 }));
    if (at >= 5) show = show.slice(0, 4).concat([{ gap: true }, { ...rows[at], rank: at + 1 }]);
    list.replaceChildren(...show.map((r) => r.gap ? h("li", { class: "gap" }, "…")
      : h("li", { class: r.me ? "me" : "" }, h("span", { class: "rk" }, r.rank),
        r.me ? chipEl(me) : h("span", { class: "dot" }), h("span", { class: "nm" }, r.me ? "You" : r.name), h("span", { class: "pts" }, (r.score || 0).toLocaleString()))));
  };
  side._refresh = paint;
  paint();
  board(game).then((s) => { scores = s; if (side.isConnected) paint(); });
}

/** Repaints a question area's leaderboard (after the score changes). */
export function refreshSide(container) {
  container?.querySelector?.(":scope > .q-side")?._refresh?.();
}
