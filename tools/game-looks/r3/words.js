// The Wordsmith position every concept shows: before and after Ann plays MAGIC. Scores come from the game's own rules.
import { N, readMove } from "/site/js/lib/wordsmith.js";
export function position(after) {
  const board = Array(N * N).fill(""), own = Array(N * N), fresh = new Set();
  const lay = (w, r, c, down, who) => [...w].forEach((l, k) => { const i = (r + (down ? k : 0)) * N + c + (down ? 0 : k); if (!board[i]) { board[i] = l; own[i] = who; } });
  lay("PLANET", 7, 5, 0, 0); lay("TIGER", 7, 10, 1, 1); lay("BOAT", 5, 7, 1, 2); lay("BLUSH", 5, 7, 0, 3); lay("PIANO", 7, 5, 1, 1); lay("HELLO", 11, 1, 0, 2);
  const prev = readMove(board, [..."IVER"].map((l, k) => [11 * N + 11 + k, l])).score; lay("RIVER", 11, 10, 0, 0);
  const move = [[9 * N + 8, "M"], [9 * N + 9, "A"], [9 * N + 11, "I"], [9 * N + 12, "C"]], res = readMove(board, move);
  if (after) move.forEach(([i, l]) => { board[i] = l; own[i] = 1; fresh.add(i); });
  return { board, own, fresh, res, prev, hot: (i) => after && i >= 9 * N + 8 && i <= 9 * N + 12 };
}
