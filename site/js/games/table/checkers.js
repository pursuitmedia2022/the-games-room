// Checkers: move diagonally forward, jump to capture (captures are compulsory, keep jumping if you can),
// reach the far side to crown a king that moves both ways. Take all their pieces or leave them stuck to win.
// Solo: red against the computer. Party: the first two phones play red and black (the computer joins if you're alone);
// on the TV it uses the same tilted 3D board as Chess (Kevin 2026-12-06), turning to face whoever moves when two people play.
import { h, lifecycle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneWait } from "../../lib/party.js";
import { choose, wait, cpuPlayer } from "../../lib/tablegame.js";
import { badge } from "../../lib/players.js";
import { chessBoard3d } from "../../lib/chess3d.js";
import { lobbyWithSave, saver } from "../../lib/save.js";

// Board: 64 cells, row 0 at the top. Pieces: "r" / "b" men, "R" / "B" kings. Red starts at the bottom and moves up.
const side = (p) => (p ? p.toLowerCase() : "");
const king = (p) => p === "R" || p === "B";
export function start() {
  const b = Array(64).fill("");
  for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if ((r + c) % 2) { if (r < 3) b[r * 8 + c] = "b"; if (r > 4) b[r * 8 + c] = "r"; }
  return b;
}
const DIRS = { r: [[-1, -1], [-1, 1]], b: [[1, -1], [1, 1]] };
const dirsOf = (p) => (king(p) ? [...DIRS.r, ...DIRS.b] : DIRS[side(p)]);
const inside = (r, c) => r >= 0 && r < 8 && c >= 0 && c < 8;
/** All legal moves for a side: { from, to, path: [squares], caps: [squares] }. Captures are compulsory. */
export function moves(b, who) {
  const jumps = [], steps = [];
  for (let i = 0; i < 64; i++) {
    if (side(b[i]) !== who) continue;
    const r = Math.floor(i / 8), c = i % 8;
    const walk = (at, piece, path, caps, board) => {
      const ar = Math.floor(at / 8), ac = at % 8;
      let more = false;
      for (const [dr, dc] of dirsOf(piece)) {
        const mr = ar + dr, mc = ac + dc, lr = ar + 2 * dr, lc = ac + 2 * dc;
        if (!inside(lr, lc)) continue;
        const mid = mr * 8 + mc, land = lr * 8 + lc;
        if (board[mid] && side(board[mid]) !== who && !caps.includes(mid) && !board[land]) {
          more = true;
          const nb = board.slice(); nb[land] = piece; nb[at] = "";
          const crowned = !king(piece) && (lr === 0 || lr === 7);
          if (crowned) jumps.push({ from: i, to: land, path: [...path, land], caps: [...caps, mid] });
          else walk(land, piece, [...path, land], [...caps, mid], nb);
        }
      }
      if (!more && caps.length) jumps.push({ from: i, to: at, path, caps });
    };
    walk(i, b[i], [], [], b);
    for (const [dr, dc] of dirsOf(b[i])) {
      const nr = r + dr, nc = c + dc;
      if (inside(nr, nc) && !b[nr * 8 + nc]) steps.push({ from: i, to: nr * 8 + nc, path: [nr * 8 + nc], caps: [] });
    }
  }
  return jumps.length ? jumps : steps;
}
export function apply(b, m) {
  const nb = b.slice();
  let p = nb[m.from];
  nb[m.from] = "";
  m.caps.forEach((x) => (nb[x] = ""));
  const row = Math.floor(m.to / 8);
  if (p === "r" && row === 0) p = "R";
  if (p === "b" && row === 7) p = "B";
  nb[m.to] = p;
  return nb;
}
function evalFor(b, who) {
  let s = 0;
  for (let i = 0; i < 64; i++) {
    const p = b[i]; if (!p) continue;
    const r = Math.floor(i / 8), c = i % 8;
    let v = king(p) ? 175 : 100;
    if (!king(p)) v += (side(p) === "r" ? 7 - r : r) * 3;
    if (c >= 2 && c <= 5 && r >= 2 && r <= 5) v += 4;
    s += side(p) === who ? v : -v;
  }
  return s;
}
function search(b, who, depth, alpha, beta) {
  const ms = moves(b, who);
  const opp = who === "r" ? "b" : "r";
  if (!ms.length) return -10000 - depth;
  if (!depth) return evalFor(b, who);
  let best = -Infinity;
  for (const m of ms) {
    const v = -search(apply(b, m), opp, depth - 1, -beta, -alpha);
    if (v > best) best = v;
    if (v > alpha) alpha = v;
    if (alpha >= beta) break;
  }
  return best;
}
export function cpuMove(b, who, depth = 5) {
  const ms = moves(b, who);
  const opp = who === "r" ? "b" : "r";
  let best = null, bv = -Infinity;
  for (const m of ms) {
    const v = -search(apply(b, m), opp, depth - 1, -Infinity, Infinity) + Math.random() * 6;
    if (v > bv) { bv = v; best = m; }
  }
  return best;
}
const sq = (i) => "abcdefgh"[i % 8] + (8 - Math.floor(i / 8));
const moveName = (m) => [m.from, ...m.path].map(sq).join(m.caps.length ? " × " : " → ");
const CROWN = `<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 28 l-3 -16 l9 7 l5 -11 l5 11 l9 -7 l-3 16 z" fill="none" stroke="#f6dc9c" stroke-width="2.6" stroke-linejoin="round"/></svg>`;
/** A checker as a short stack of discs that lies flat on the 3D board; kings get a gold crown on top. */
export const discHtml = (p) => `<div class="kd ${side(p)}${king(p) ? " king" : ""}"><i></i><i></i><i></i><i></i><b>${king(p) ? CROWN : ""}</b></div>`;

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  const saved = await lobbyWithSave(ui.body, game, {
    rules: ["Move one piece diagonally forward onto an empty dark square.", "Jump over an opponent's piece to capture it. Captures are compulsory, and you keep jumping if you can.", "Reach the far row to crown a king, which moves both ways. Win by taking every piece or leaving them stuck."],
  });
  if (!life.alive) return;
  const humans = gamePlayers();
  const party = isParty(humans);
  const red = humans[0];
  const black = humans[1] || cpuPlayer(0, "The Computer");
  const seats = { r: red, b: black };
  [red, black].forEach((p) => (p.score = 0));
  let b = start(), who = "r", last = null, plies = 0, quiet = 0;
  const store = saver(game, !party);
  const board = chessBoard3d({ label: "Checkers board", flat: true, pieceHtml: discHtml, pieceName: (p) => (side(p) === "r" ? "red" : "black") + (king(p) ? " king" : "") });
  const twoHumans = !red.cpu && !black.cpu;
  const taken = { r: 0, b: 0 };
  if (saved) { ({ b, who, last, plies, quiet } = saved); Object.assign(taken, saved.taken); red.score = saved.scores[0]; black.score = saved.scores[1]; }
  const info = h("div", { class: "tg-table" });
  const acts = h("div", { class: "tg-actbar" });
  ui.body.replaceChildren(h("div", { class: "panel ck-wrap c3-wrap" }, board.el, h("div", {}, info, acts)));
  board.setPieces(b);
  const count = (s) => b.filter((p) => side(p) === s).length;
  const drawBoard = (pick, legal = []) => board.paint({ b, pick, ms: legal, last });
  const seatBox = (p, col) => h("div", { class: "seat c3-seat" + (who === col ? " turn" : "") },
    h("div", { class: "c3-who" }, badge(p), h("div", { class: "seat-sub", html: `<span class="kd-mini ${col}"></span> ${col === "r" ? "Red" : "Black"}` })),
    h("div", { class: "c3-taken", html: Array.from({ length: taken[col] }, () => `<span class="kd-mini ${col === "r" ? "b" : "r"}"></span>`).join("") }));
  const drawInfo = (note = "") => info.replaceChildren(seatBox(red, "r"), seatBox(black, "b"), ...(note ? [h("p", { class: "tg-sub" }, note)] : []));

  let winner = null;
  while (life.alive) {
    store.save({ b, who, last, plies, quiet, taken, scores: [red.score, black.score] });
    const legal = moves(b, who);
    const p = seats[who];
    if (!legal.length) { winner = who === "r" ? "b" : "r"; break; }
    if (plies >= 200 || quiet >= 60) break;
    drawInfo(legal[0].caps.length ? `${p.name} must capture!` : "");
    acts.replaceChildren();
    let m;
    if (p.cpu) { drawBoard(null); await wait(500); m = cpuMove(b, who, 5); }
    else if (p.remote) {
      drawBoard(null);
      phoneWait(`${p.name} is thinking…`);
      const r = await choose([p], acts, { q: `You play ${who === "r" ? "red" : "black"}${legal[0].caps.length ? ". You must capture!" : ""}`, buttons: legal.slice(0, 30).map((x, i) => ({ id: String(i), label: moveName(x) })),
        phone: () => ({ look: "checkers", b, flip: who === "b", last: last ? [last.from, last.to] : null, moves: legal.slice(0, 30).map((x) => [x.from, x.to, ...x.path]) }) });
      m = legal[Number(r.get(p.id))] || legal[0];
    } else {
      m = await new Promise((resolve) => { drawBoard(resolve, legal); window.addEventListener("gamesroom:leave", () => resolve(null), { once: true }); });
    }
    if (!life.alive || !m) return;
    const mover = who;
    b = apply(b, m); last = m; plies++;
    quiet = m.caps.length ? 0 : quiet + 1;
    if (m.caps.length) seats[who].score += 50 * m.caps.length;
    who = who === "r" ? "b" : "r";
    drawBoard(null);
    await board.jump(m.from, m.path, m.caps, b);
    if (m.caps.length) { taken[mover] += m.caps.length; drawInfo(); info.querySelectorAll(`.c3-seat:nth-child(${mover === "r" ? 1 : 2}) .kd-mini`).forEach((x, k, all) => k >= all.length - m.caps.length && x.classList.add("new")); }
    if (twoHumans) board.face(who === "r" ? "w" : "b");
    await wait(200);
  }
  if (!life.alive) return;
  store.done();
  drawBoard(null);
  const w = winner && seats[winner];
  if (w) w.score += 500 + 50 * count(winner);
  const mine = !party ? (winner === "r" ? "good" : winner ? "bad" : "") : w && !w.cpu ? "good" : "";
  drawInfo();
  acts.replaceChildren(h("div", { class: "feedback tg-verdict " + mine }, w ? `${w.name} wins!` : "It's a draw."));
  await nextOrAuto(acts, humans, "Final scores", 5000);
  finish(ui.body, game, humans.slice(0, 2), { lines: [w ? `${w.name} wins${w.cpu ? " (computer)" : ""}.` : "A draw.", "50 points a capture, 500 for the win plus 50 for every piece left."], onAgain: () => play(root, game) });
}
