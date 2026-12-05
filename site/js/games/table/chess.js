// Chess: the full rules (castling, en passant, promotion to a queen, check, checkmate and stalemate).
// Pieces are drawn like the Classic hub card's king and queen: thin gold outlines on black, or on ivory for white.
// Solo: white against the computer (Easy, Normal or Hard). Party: the first two phones play white and black
// (the computer joins if you're alone); phones list the legal moves, the TV also takes clicks or the remote.
import { h, lifecycle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { gamePlayers, isParty, phoneWait } from "../../lib/party.js";
import { choose, wait, cpuPlayer, optionRow } from "../../lib/tablegame.js";
import { badge } from "../../lib/players.js";

/* ---------------- pieces, in the Classic card's gold-outline style ---------------- */
const BASE = "M68,146 H132 V139 Q132,132 124,131 H76 Q68,132 68,139 Z M78,131 H122 Q120,125 112,123 H88 Q80,125 78,131 Z";
const SHAPES = {
  k: `<path d="${BASE} M86,123 Q91,98 93,74 H107 Q109,98 114,123 Z M86,74 H114 Q114,68 108,66 H92 Q86,68 86,74 Z M92,66 Q85,54 89,44 H111 Q115,54 108,66 Z" class="f"/><path d="M100,44 V22 M92,30 H108" class="x"/><path d="M80,139 H120 M96,80 Q94,100 92,118" class="d"/>`,
  q: `<path d="${BASE} M86,123 Q91,98 93,74 H107 Q109,98 114,123 Z M86,74 H114 Q114,68 108,66 H92 Q86,68 86,74 Z M92,66 Q85,55 87,44 L94,51 L100,40 L106,51 L113,44 Q115,55 108,66 Z" class="f"/><circle cx="100" cy="34" r="4.5" class="f"/><circle cx="87" cy="42" r="2.6" class="g"/><circle cx="113" cy="42" r="2.6" class="g"/><path d="M80,139 H120 M96,80 Q94,100 92,118" class="d"/>`,
  r: `<path d="${BASE} M85,123 Q89,102 89,84 H111 Q111,102 115,123 Z M83,84 H117 V60 H110 V67 H104 V60 H96 V67 H90 V60 H83 Z" class="f"/><path d="M80,139 H120 M95,88 Q94,104 92,118 M86,76 H114" class="d"/>`,
  b: `<path d="${BASE} M86,123 Q91,104 93,88 H107 Q109,104 114,123 Z M86,88 H114 Q114,82 108,80 H92 Q86,82 86,88 Z M92,80 Q82,62 100,42 Q118,62 108,80 Z" class="f"/><circle cx="100" cy="37" r="4.5" class="f"/><path d="M106,54 L96,66" class="x"/><path d="M80,139 H120 M96,92 Q94,106 92,118" class="d"/>`,
  n: `<path d="${BASE} M84,123 Q85,106 93,96 Q82,94 76,88 Q72,80 80,74 L95,62 Q93,52 99,44 L104,53 Q122,56 124,82 Q125,106 116,123 Z" class="f"/><circle cx="96" cy="66" r="2.4" class="g"/><path d="M80,139 H120 M108,58 Q118,72 114,100 M80,84 L84,86" class="d"/>`,
  p: `<path d="${BASE} M88,123 Q93,108 95,100 H105 Q107,108 112,123 Z M88,100 H112 Q112,95 106,93 H94 Q88,95 88,100 Z" class="f"/><circle cx="100" cy="80" r="13" class="f"/><path d="M80,139 H120 M97,104 Q96,112 94,119" class="d"/>`,
};
const pieceSvg = (p) => `<svg viewBox="58 14 84 136" class="cpiece ${p === p.toUpperCase() ? "w" : "bk"}" aria-hidden="true">${SHAPES[p.toLowerCase()]}</svg>`;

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
const moveName = (m) => (m.castle ? (m.to & 7) === 6 ? "Castle short" : "Castle long" : `${NAME[m.p.toLowerCase()]} ${sqName(m.from)} ${m.cap ? "takes" : "to"} ${sqName(m.to)}`);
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
      const r = await choose([p], acts, { q: `You play ${s.turn === "w" ? "white" : "black"}${inCheck(s) ? ". You're in check!" : ""}. Pick a move.`,
        buttons: ms.map((x, i) => ({ id: String(i), label: moveName(x) })) });
      m = ms[Number(r.get(p.id))] || ms[0];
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
