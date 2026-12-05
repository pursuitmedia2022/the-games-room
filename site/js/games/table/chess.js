// Chess: the full rules (castling, en passant, promotion to a queen, check, checkmate and stalemate).
// Pieces are drawn like the Classic hub card's king and queen: thin gold outlines on black, or on ivory for white.
// Solo: white against the computer (Easy, Normal or Hard). Party: the first two phones play white and black
// (the computer joins if you're alone); on a phone you drag your piece to its square (or tap it, then the square),
// and the move shows on the TV. The TV also takes clicks or the remote.
import { h, lifecycle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneWait, collect } from "../../lib/party.js";
import { wait, cpuPlayer, optionRow } from "../../lib/tablegame.js";
import { badge } from "../../lib/players.js";

import { pieceSvg } from "../../lib/chesspieces.js";

/* ---------------- rules ---------------- */
const white = (p) => p && p === p.toUpperCase();
const colorOf = (p) => (p ? (white(p) ? "w" : "b") : "");
const rc = (i) => [i >> 3, i & 7];
const at = (r, c) => (r >= 0 && r < 8 && c >= 0 && c < 8 ? r * 8 + c : -1);
export function startPos() {
  const b = Array(64).fill("");
  "rnbqkbnr".split("").forEach((p, c) => { b[c] = p; b[56 + c] = p.toUpperCase(); b[8 + c] = "p"; b[48 + c] = "P"; });
  return { b, turn: "w", castle: "KQkq", ep: -1, half: 0 };
}
const KN = [[-2, -1], [-2, 1], [-1, -2], [-1, 2], [1, -2], [1, 2], [2, -1], [2, 1]];
const KG = [[-1, -1], [-1, 0], [-1, 1], [0, -1], [0, 1], [1, -1], [1, 0], [1, 1]];
const DIAG = [[-1, -1], [-1, 1], [1, -1], [1, 1]], ORTH = [[-1, 0], [1, 0], [0, -1], [0, 1]];
function attacked(b, sq, by) {
  const [r, c] = rc(sq);
  const pd = by === "w" ? 1 : -1; // a white pawn attacks upwards, so it sits one row below
  for (const dc of [-1, 1]) { const i = at(r + pd, c + dc); if (i >= 0 && b[i] === (by === "w" ? "P" : "p")) return true; }
  for (const [dr, dc] of KN) { const i = at(r + dr, c + dc); if (i >= 0 && b[i] === (by === "w" ? "N" : "n")) return true; }
  for (const [dr, dc] of KG) { const i = at(r + dr, c + dc); if (i >= 0 && b[i] === (by === "w" ? "K" : "k")) return true; }
  const slide = (dirs, kinds) => dirs.some(([dr, dc]) => {
    for (let k = 1; k < 8; k++) { const i = at(r + dr * k, c + dc * k); if (i < 0) return false; const p = b[i]; if (!p) continue; return colorOf(p) === by && kinds.includes(p.toLowerCase()); }
    return false;
  });
  return slide(DIAG, "bq") || slide(ORTH, "rq");
}
const kingAt = (b, col) => b.indexOf(col === "w" ? "K" : "k");
export const inCheck = (s, col = s.turn) => attacked(s.b, kingAt(s.b, col), col === "w" ? "b" : "w");
function pseudo(s) {
  const { b, turn } = s, out = [];
  for (let i = 0; i < 64; i++) {
    const p = b[i]; if (!p || colorOf(p) !== turn) continue;
    const [r, c] = rc(i), t = p.toLowerCase();
    const add = (to, extra = {}) => out.push({ from: i, to, p, cap: b[to] || (extra.ep ? b[extra.ep] : ""), ...extra });
    if (t === "p") {
      const d = turn === "w" ? -1 : 1, startRow = turn === "w" ? 6 : 1;
      const one = at(r + d, c);
      if (one >= 0 && !b[one]) { add(one); const two = at(r + 2 * d, c); if (r === startRow && !b[two]) add(two, { dbl: one }); }
      for (const dc of [-1, 1]) {
        const x = at(r + d, c + dc); if (x < 0) continue;
        if (b[x] && colorOf(b[x]) !== turn) add(x);
        else if (x === s.ep) add(x, { ep: at(r, c + dc) });
      }
    } else if (t === "n" || t === "k") {
      for (const [dr, dc] of t === "n" ? KN : KG) { const x = at(r + dr, c + dc); if (x >= 0 && colorOf(b[x]) !== turn) add(x); }
      if (t === "k") {
        const row = turn === "w" ? 7 : 0, opp = turn === "w" ? "b" : "w";
        const can = (f) => s.castle.includes(turn === "w" ? f.toUpperCase() : f);
        if (i === row * 8 + 4 && !attacked(b, i, opp)) {
          if (can("k") && !b[i + 1] && !b[i + 2] && b[i + 3].toLowerCase() === "r" && !attacked(b, i + 1, opp) && !attacked(b, i + 2, opp)) add(i + 2, { castle: [i + 3, i + 1] });
          if (can("q") && !b[i - 1] && !b[i - 2] && !b[i - 3] && b[i - 4].toLowerCase() === "r" && !attacked(b, i - 1, opp) && !attacked(b, i - 2, opp)) add(i - 2, { castle: [i - 4, i - 1] });
        }
      }
    } else {
      const dirs = t === "b" ? DIAG : t === "r" ? ORTH : [...DIAG, ...ORTH];
      for (const [dr, dc] of dirs) for (let k = 1; k < 8; k++) {
        const x = at(r + dr * k, c + dc * k); if (x < 0) break;
        if (!b[x]) { add(x); continue; }
        if (colorOf(b[x]) !== turn) add(x);
        break;
      }
    }
  }
  return out;
}
export function play(s, m) {
  const b = s.b.slice();
  b[m.to] = m.p; b[m.from] = "";
  if (m.ep) b[m.ep] = "";
  if (m.castle) { b[m.castle[1]] = b[m.castle[0]]; b[m.castle[0]] = ""; }
  const row = m.to >> 3;
  if (m.p.toLowerCase() === "p" && (row === 0 || row === 7)) b[m.to] = s.turn === "w" ? "Q" : "q";
  let castle = s.castle;
  const strip = (f) => (castle = castle.replace(f, ""));
  if (m.p === "K") { strip("K"); strip("Q"); } if (m.p === "k") { strip("k"); strip("q"); }
  [[63, "K"], [56, "Q"], [7, "k"], [0, "q"]].forEach(([sq, f]) => { if (m.from === sq || m.to === sq) strip(f); });
  return { b, turn: s.turn === "w" ? "b" : "w", castle, ep: m.dbl ?? -1, half: m.cap || m.p.toLowerCase() === "p" ? 0 : s.half + 1 };
}
export function legal(s) { return pseudo(s).filter((m) => !inCheck(play(s, m), s.turn)); }

/* ---------------- the computer ---------------- */
const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
const CENTER = [0, 1, 2, 3, 3, 2, 1, 0];
function evaluate(s) {
  let v = 0;
  for (let i = 0; i < 64; i++) {
    const p = s.b[i]; if (!p) continue;
    const [r, c] = rc(i), t = p.toLowerCase();
    let x = VAL[t];
    if (t === "n" || t === "b") x += (CENTER[r] + CENTER[c]) * 5;
    if (t === "p") x += (white(p) ? 6 - r : r - 1) * 8 + (c >= 2 && c <= 5 ? CENTER[r] * 3 : 0);
    v += white(p) ? x : -x;
  }
  return s.turn === "w" ? v : -v;
}
function negamax(s, depth, alpha, beta) {
  const ms = legal(s);
  if (!ms.length) return inCheck(s) ? -100000 - depth : 0;
  if (!depth) return evaluate(s);
  ms.sort((a, z) => (VAL[(z.cap || " ").toLowerCase()] || 0) - (VAL[(a.cap || " ").toLowerCase()] || 0));
  let best = -Infinity;
  for (const m of ms) {
    const v = -negamax(play(s, m), depth - 1, -beta, -alpha);
    if (v > best) best = v;
    if (v > alpha) alpha = v;
    if (alpha >= beta) break;
  }
  return best;
}
export function cpuMove(s, depth) {
  const ms = legal(s);
  let best = null, bv = -Infinity;
  for (const m of ms) {
    const v = -negamax(play(s, m), depth - 1, -Infinity, Infinity) + Math.random() * (depth === 1 ? 120 : 12);
    if (v > bv) { bv = v; best = m; }
  }
  return best;
}

/* ---------------- the game ---------------- */
const sqName = (i) => "abcdefgh"[i & 7] + (8 - (i >> 3));
const NAME = { p: "Pawn", n: "Knight", b: "Bishop", r: "Rook", q: "Queen", k: "King" };
const material = (b, col) => b.reduce((t, p) => t + (p && colorOf(p) === col ? VAL[p.toLowerCase()] : 0), 0);

export default async function game_(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  const level = optionRow("Computer", [{ id: "1", label: "Easy" }, { id: "2", label: "Normal" }, { id: "3", label: "Hard" }], "chess:level", "2");
  await intro(ui.body, game, { extra: level,
    rules: ["Pick a piece, then the square to move it to. Every legal move is shown.", "Castling, en passant and promotion are all in. Pawns promote to a queen.", "Checkmate the king to win. White moves first."] });
  if (!life.alive) return;
  const depth = Number(level.value());
  const humans = gamePlayers();
  const party = isParty(humans);
  const W = humans[0], B = humans[1] || cpuPlayer(0, "The Computer");
  const seats = { w: W, b: B };
  [W, B].forEach((p) => (p.score = 0));
  let s = startPos(), last = null, plies = 0;
  const boardEl = h("div", { class: "ck-board ch-board", role: "grid", "aria-label": "Chess board" });
  const info = h("div", { class: "tg-table" }), acts = h("div", { class: "tg-actbar" });
  ui.body.replaceChildren(h("div", { class: "panel ck-wrap" }, boardEl, h("div", {}, info, acts)));
  function drawBoard(pick, ms = []) {
    let from = null;
    const checkSq = inCheck(s) ? kingAt(s.b, s.turn) : -1;
    const paint = () => {
      boardEl.replaceChildren(...s.b.map((p, i) => {
        const dark = ((i >> 3) + (i & 7)) % 2 === 1;
        const mine = ms.filter((m) => m.from === i);
        const dests = from != null ? ms.filter((m) => m.from === from && m.to === i) : [];
        const active = pick && (mine.length || dests.length);
        return h(active ? "button" : "div", { class: `ck-sq${dark ? " dark" : ""}${from === i ? " from" : ""}${dests.length ? " dest" : ""}${mine.length && pick ? " can" : ""}${last && (last.from === i || last.to === i) ? " last" : ""}${i === checkSq ? " check" : ""}`,
          type: active ? "button" : null, "aria-label": `${sqName(i)}${p ? ` ${white(p) ? "white" : "black"} ${NAME[p.toLowerCase()].toLowerCase()}` : ""}`,
          onclick: active ? () => { if (dests.length) pick(dests[0]); else { from = i; paint(); boardEl.querySelector(".dest")?.focus(); } } : null, html: p ? pieceSvg(p) : null },
          (i & 7) === 0 || i >= 56 ? h("span", { class: "ck-coord" }, sqName(i)) : null);
      }));
    };
    paint();
    if (pick) boardEl.querySelector("button.ck-sq")?.focus({ preventScroll: true });
  }
  const drawInfo = (note = "") => info.replaceChildren(
    h("div", { class: "seat" + (s.turn === "w" ? " turn" : "") }, badge(W), h("div", { class: "seat-sub", html: `<span class="mini-pc">${pieceSvg("K")}</span> White` })),
    h("div", { class: "seat" + (s.turn === "b" ? " turn" : "") }, badge(B), h("div", { class: "seat-sub", html: `<span class="mini-pc">${pieceSvg("k")}</span> Black` })),
    note ? h("p", { class: "tg-sub" }, note) : null);

  let result = "";
  while (life.alive) {
    const ms = legal(s);
    const p = seats[s.turn];
    if (!ms.length) { result = inCheck(s) ? (s.turn === "w" ? "b" : "w") : "draw"; break; }
    if (s.half >= 100 || plies >= 300) { result = "draw"; break; }
    drawInfo(`${p.name} to move${inCheck(s) ? ". Check!" : ""}`);
    acts.replaceChildren();
    let m;
    if (p.cpu) { drawBoard(null); await wait(300); m = cpuMove(s, depth); }
    else if (p.remote) {
      drawBoard(null);
      phoneWait(`${p.name} is thinking…`);
      // Kevin 2026-12-05: the phone shows the board (your colour at the bottom) and you drag your piece where it goes.
      acts.replaceChildren(h("p", { class: "tg-sub" }, `${p.name} is moving on their phone…`));
      const r = await collect([p], { kind: "chess", q: `You play ${s.turn === "w" ? "white" : "black"}${inCheck(s) ? ". You're in check!" : ""}`,
        b: s.b, flip: s.turn === "b", moves: ms.map((x) => [x.from, x.to]), last: last ? [last.from, last.to] : null, check: inCheck(s) ? kingAt(s.b, s.turn) : -1 });
      const a = r.get(p.id);
      m = ms[Number(a && a.value)] || ms[0];
    } else m = await new Promise((resolve) => { drawBoard(resolve, ms); window.addEventListener("gamesroom:leave", () => resolve(null), { once: true }); });
    if (!life.alive || !m) return;
    s = play(s, m); last = m; plies++;
    drawBoard(null);
    await wait(150);
  }
  if (!life.alive) return;
  drawBoard(null);
  const w = result === "w" ? W : result === "b" ? B : null;
  W.score = Math.round((result === "w" ? 1000 + material(s.b, "w") / 10 : result === "draw" ? 300 : (3900 - material(s.b, "b")) / 10) / 10) * 10;
  B.score = Math.round((result === "b" ? 1000 + material(s.b, "b") / 10 : result === "draw" ? 300 : (3900 - material(s.b, "w")) / 10) / 10) * 10;
  drawInfo();
  acts.replaceChildren(h("div", { class: "feedback tg-verdict " + (!party ? (result === "w" ? "good" : result === "b" ? "bad" : "") : w && !w.cpu ? "good" : "") },
    w ? `Checkmate! ${w.name} wins.` : "It's a draw."));
  await nextOrAuto(acts, humans, "See scores", 5000);
  finish(ui.body, game, humans.slice(0, 2), { lines: [w ? `${w.name} wins${w.cpu ? " (computer)" : ""}.` : "A draw.", "A win scores 1,000 plus your pieces left. A loss scores the pieces you took."], onAgain: () => game_(root, game) });
}
