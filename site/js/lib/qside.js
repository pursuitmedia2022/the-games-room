// Three-column quiz screen (Kevin 2026-12-08): picture 30% | question + answers 50% | leaderboard 20%, no boxes or lines,
// the leaderboard pushed out to the right edge. quizSide() marks a question area (.has-art) as .q3 and adds the right column.
//  - Solo: no leaderboard (Kevin 2026-12-08); picture and question centred with 20% empty either side (.q-solo).
//  - Party: the live players' ladder (lib/party.js) already runs up the right side, so no extra column.
//  - A game can hand in its own right column instead (The Ladder's rungs).
import { h } from "./util.js";
import { isParty } from "./party.js";

export function quizSide(container, players, { el, label } = {}) {
  if (!container || !players) return;
  container.classList.add("q3");
  if (container.querySelector(":scope > .q-side")) return;
  // Party: the live players' Leaders column (lib/party.js) runs up the right side.
  if (!el && isParty(players)) return;
  // Single player (Kevin 2026-12-08): no leaderboard, picture and question centred.
  if (!el) { container.classList.add("q-solo"); return; }
  container.append(h("aside", { class: "q-side q-own" }, h("div", { class: "q-side-l" }, label || "Leaderboard"), el));
}

/** Repaints a question area's leaderboard (after the score changes). */
export function refreshSide(container) {
  container?.querySelector?.(":scope > .q-side")?._refresh?.();
}
