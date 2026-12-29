// Chess: the full rules (castling, en passant, promotion to a queen, check, checkmate and stalemate).
// Night Bar (Kevin's pick 2026-12-29): a 1930s cubist martini poster, with a scene for every capture. White is the red side, Black the teal
// one (lib/barboard.js, lib/barclash.js, css/barchess.css). The board turns to whoever's go it is when two people play, and stays on your side
// against the computer. A phone as the main screen keeps the plain board.
// Solo: white against the computer (Easy, Normal or Hard). Party: the first two phones play white and black
// (the computer joins if you're alone); on a phone you drag your piece to its square (or tap it, then the square),
// and the move shows on the TV. The TV also takes clicks or the remote.
// Online (Kevin 2026-12-29: "can we get online gaming built into chess"): on your own, Play looks for somebody in another home for 15 seconds, and one of
// our characters plays if nobody turns up. Each home has its own side at the front. A move is one step at the table (lib/online.js), sent as [from, to].
// Two minutes a move. Whoever leaves or runs out of time has lost, but in the first moves, or if our own connection is lost, a character sits down instead.
import { h, lifecycle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { earn } from "../../lib/trophies.js";
import { gamePlayers, isParty, phoneWait, collect } from "../../lib/party.js";
import { wait, cpuPlayer, optionRow } from "../../lib/tablegame.js";
import { badge } from "../../lib/players.js";
import { pieceSvg } from "../../lib/chesspieces.js";
import { chessBoard3d } from "../../lib/chess3d.js";
import { barBoard, barReady } from "../../lib/barboard.js";
import { lookFelt } from "../../lib/looks.js";
import { railOn } from "../../lib/rail.js";
import { lobbyWithSave, saver } from "../../lib/save.js";
import { musicStart, cashierMusic, loadSong } from "../../lib/music.js";
import { winnerPoster } from "../../lib/barposters.js";
import { brief } from "../../lib/brief.js";
import { findPlayers } from "../../lib/findplayers.js";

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
const RULES = 1; // change this whenever the rules or the steps change: only screens with the same number meet
const MOVE = 120_000, HURRY = 30_000, STEP = MOVE + 20_000; // a move, when the clock shows, and how long the other home is waited for
const EARLY = 6; // half moves: before this nobody has won anything yet, so a character takes over from somebody who leaves
const sqName = (i) => "abcdefgh"[i & 7] + (8 - (i >> 3));
const NAME = { p: "Pawn", n: "Knight", b: "Bishop", r: "Rook", q: "Queen", k: "King" };
const material = (b, col) => b.reduce((t, p) => t + (p && colorOf(p) === col ? VAL[p.toLowerCase()] : 0), 0);

export default async function game_(root, game) {
  const life = lifecycle();
  const ui = shell(root, game), loading = barReady();
  const level = optionRow("Difficulty", [{ id: "1", label: "Easy" }, { id: "2", label: "Normal" }, { id: "3", label: "Hard" }], "chess:level", "2");
  let table = null;
  const saved = await lobbyWithSave(ui.body, game, { extra: level,
    find: async (box) => { if (gamePlayers().length > 1) return true; table = await findPlayers(box, game, String(RULES)); return !!table; },
    rules: ["Pick a piece, then the square to move it to. Every legal move is shown.", "Castling, en passant and promotion are all in. Pawns promote to a queen.", "Checkmate the king to win. Red moves first.",
      "On your own? Press Play and we look for somebody to play. If nobody turns up, one of our characters does.", "Playing somebody online, you have two minutes for each move."] });
  if (!life.alive) return;
  const humans = gamePlayers();
  const online = !!table?.others().length; // somebody in another home, for the whole game
  let rival = saved?.rival;
  if (table && !online) { rival = table.seats.find((x, i) => i !== table.me).icon; table.close(); table = null; } // nobody turned up: a game at home, as always
  await loading;
  if (!life.alive) return;
  musicStart("nightbar");
  if (online) { await table.step("seen", null, 20_000); if (!life.alive) return; } // everybody reads at the same time
  if (!saved) { await brief(game, humans, { limit: online ? 15_000 : 0 }); if (!life.alive) return; }
  const depth = saved ? saved.depth : Number(level.value());
  const party = isParty(humans);
  const me = humans[0], seats = { w: me, b: humans[1] }; let mine = "w"; // mine: the side at the front, unless two people play here
  if (online) {
    const them = 1 - table.me, { name, icon, color } = table.seats[table.me];
    Object.assign(me, { name, icon, color });
    mine = (table.rng("colour")() < .5) === (table.me === 0) ? "w" : "b";
    seats[mine] = me; seats[mine === "w" ? "b" : "w"] = { id: "away", seat: them, ...table.seats[them], remote: false, away: true };
  } else seats.b ||= cpuPlayer(0, humans, { icon: rival });
  for (const c of ["w", "b"]) seats[c].score = 0;
  let s = startPos(), last = null, plies = 0;
  const store = saver(game, !party && !online);
  const twoHumans = !online && !seats.w.cpu && !seats.b.cpu;
  const isMe = (p) => (online ? p === me : p.name === "You"), foe = () => seats[mine === "w" ? "b" : "w"];
  const taken = { w: [], b: [] };
  if (saved) { ({ s, last, plies } = saved); Object.assign(taken, saved.taken); }
  let board = null, tv = null;
  const info = h("div", { class: "tg-table" }), acts = h("div", { class: "tg-actbar" });
  /** Sets the table for the size of the window. Checked every move, in case it changed. */
  function setTable() {
    const wide = railOn() && !document.documentElement.matches(".lphone:not(.duo)");
    if (board && wide === !!tv && board.el.isConnected) return;
    if (wide) { lookFelt("feast"); board = tv = barBoard(ui.body, seats); if (twoHumans) board.face(s.turn, true); else board.face(mine, true); }
    else { tv = null; board = chessBoard3d(); ui.body.replaceChildren(h("div", { class: "panel ck-wrap c3-wrap" }, board.el, h("div", {}, info, acts))); board.face(twoHumans ? s.turn : mine); }
    board.setPieces(s.b);
  }
  setTable();
  let hurry = ""; // the clock of an online move, once it is nearly up
  const lower = (p) => NAME[p.toLowerCase()].toLowerCase();
  const hint = (from, dests) => { // the small line under the headline, for someone playing with the remote
    if (from == null) { tv.say(headline(), hurry || (inCheck(s) ? "Get your king out of trouble" : "Pick a piece, then the square to send it to")); return; }
    const caps = [...new Set(dests.map((m) => m.cap || (m.ep > 0 && s.b[m.ep])).filter(Boolean).map(lower))];
    tv.say(headline(), hurry || (caps.length ? `Your ${lower(s.b[from])} can take the ${caps.join(" or the ")}` : `Where should your ${lower(s.b[from])} go?`));
  };
  const headline = () => { const p = seats[s.turn]; return inCheck(s) ? (isMe(p) ? "Check! Save your king" : `Check! ${p.name} is in trouble`) : p.cpu || p.away ? `${p.name} is thinking` : isMe(p) ? "Your move" : `Your move, ${p.name}`; };
  const drawBoard = (pick, ms = []) => board.paint({ b: s.b, pick, ms, last, checkSq: inCheck(s) ? kingAt(s.b, s.turn) : -1, hint: tv && pick ? hint : null });
  const seatBox = (p, col) => h("div", { class: "seat c3-seat" + (s.turn === col ? " turn" : "") },
    h("div", { class: "c3-who" }, badge(p), h("div", { class: "seat-sub", html: `<span class="mini-pc">${pieceSvg(col === "w" ? "K" : "k")}</span> ${col === "w" ? "White" : "Black"}` })),
    h("div", { class: "c3-taken", html: taken[col].map((x) => `<span class="c3-tp">${pieceSvg(x)}</span>`).join("") }));
  const drawInfo = (note = "") => { if (tv) tv.seats(s.turn, taken); else info.replaceChildren(seatBox(seats.w, "w"), seatBox(seats.b, "b"), note ? h("p", { class: "tg-sub" }, note) : null); };

  /* ---------- a move at an online table ---------- */
  /** Counts a move down, and says so when it is nearly up. over: "late", or "gone" when the other home has left. Nobody can stop this clock. */
  function moveClock(p) {
    const end = performance.now() + MOVE; let finish, timer = 0; const over = new Promise((done) => { finish = done; });
    const gone = () => finish("gone"), tick = () => {
      if (!life.alive) return stop();
      const left = Math.max(0, end - performance.now()), n = Math.ceil(left / 1000);
      if (left < HURRY) { hurry = isMe(p) ? `${n} ${n === 1 ? "second" : "seconds"} left` : n ? `${p.name} has ${n} ${n === 1 ? "second" : "seconds"} left` : "Time is up"; if (tv) tv.say(headline(), hurry); else drawInfo(`${headline()}. ${hurry}`); }
      if (!left) finish("late");
    };
    function stop() { clearInterval(timer); hurry = ""; table?.removeEventListener("gone", gone); }
    table.addEventListener("gone", gone); timer = setInterval(tick, 250);
    if (table.left.size) gone();
    return { over, stop };
  }
  /** Our own move, on this screen or on our phone: [from, to], "quit", "late" or "gone". */
  async function ownMove(ms, prompt) {
    const clock = moveClock(me); let done;
    const here = new Promise((resolve) => { done = resolve; drawBoard((m) => resolve([m.from, m.to]), ms); }), all = [here, clock.over];
    if (me.remote) all.push(collect([me], prompt, { until: Promise.race([here, clock.over]) }).then((r) => { const a = r.get(me.id); if (!a) return here; if (a.value === "surrender") return "quit"; const m = ms[Number(a.value)]; return m ? [m.from, m.to] : here; }));
    const v = await Promise.race(all);
    clock.stop(); done(null); return v;
  }
  /** Both homes finish the move together. Gives back the move, "again" (a character has sat down: carry on), or null when that was the end of the game. */
  async function tableMove(p, ms, prompt) {
    const k = `m${plies}`, own = p === me; let v = null, clock = null;
    if (own) { v = await ownMove(ms, prompt); if (!life.alive) return null; drawBoard(null); }
    else { drawBoard(null); phoneWait(`${p.name} is thinking…`); clock = moveClock(p); }
    const slow = own ? setTimeout(() => { if (life.alive) tv?.say(`Waiting for ${foe().name}`); }, 1500) : 0;
    const res = await (v === "gone" ? { vals: {}, gone: [foe().seat] } : table.step(k, v, STEP));
    clearTimeout(slow); clock?.stop();
    if (!life.alive) return null;
    const got = res.vals[own ? table.me : p.seat], m = Array.isArray(got) && ms.find((x) => x.from === got[0] && x.to === got[1]);
    if (m) return m;
    const other = mine === "w" ? "b" : "w";
    if (got === "quit") { result = own ? other : mine; how = own ? "You gave up" : `${p.name} gave up`; return null; }
    if (table.alone || table.left.has(foe().seat) || res.gone.includes(foe().seat)) { if (table.alone || plies < EARLY) { await sitIn(table.alone); return life.alive ? "again" : null; } result = mine; how = `${foe().name} has left the bar`; return null; }
    result = own ? other : mine; how = own ? "You ran out of time" : `${p.name} ran out of time`; return null;
  }
  /** One of our characters takes the other seat, and the game carries on here. */
  async function sitIn(lost) {
    const was = foe(), p = cpuPlayer(0, [me, was]); p.color = was.color;
    seats[mine === "w" ? "b" : "w"] = p; table.close();
    board = tv = null; setTable(); drawBoard(null); drawInfo(`${p.name} takes over from ${was.name}.`);
    tv?.say(lost ? "The connection was lost" : `${was.name} had to go`, `${p.name} takes the seat and plays on`);
    phoneWait(`${p.name} takes over from ${was.name}.`);
    await wait(2800);
  }
  if (online) { // who is who, and nobody starts before the other one is there
    const go = `You play ${mine === "w" ? `${tv ? "red" : "white"}, so you go first` : `${tv ? "teal" : "black"}, and ${foe().name} goes first`}`;
    drawBoard(null); drawInfo(go); tv?.say(`You against ${foe().name}`, go); phoneWait(`You against ${foe().name}. ${go}.`);
    await Promise.all([table.step("ready", null, 25_000), wait(2600)]); if (!life.alive) return;
  }

  let result = "", gaveUp = false, how = ""; // how: what ended an online game, when it wasn't checkmate
  while (life.alive) {
    store.save({ rival: seats.b.icon, s, last, plies, taken, depth });
    const ms = legal(s);
    const p = seats[s.turn];
    if (!ms.length) { result = inCheck(s) ? (s.turn === "w" ? "b" : "w") : "draw"; break; }
    if (s.half >= 100 || plies >= 300) { result = "draw"; break; }
    setTable();
    tv?.say(headline(), p.cpu || p.away ? "One moment" : p.remote ? `Look at your phone, ${p.name}` : "");
    drawInfo(`${p.name} to move${inCheck(s) ? ". Check!" : ""}`);
    acts.replaceChildren();
    const prompt = () => ({ kind: "chess", q: `You play ${s.turn === "w" ? "red" : "teal"}${inCheck(s) ? ". You're in check!" : ""}`,
      b: s.b, flip: s.turn === "b", moves: ms.map((x) => [x.from, x.to]), last: last ? [last.from, last.to] : null, got: taken[s.turn], foe: seats[s.turn === "w" ? "b" : "w"].name, check: inCheck(s) ? kingAt(s.b, s.turn) : -1 });
    let m;
    if (online && !foe().cpu) { m = await tableMove(p, ms, prompt()); if (m === "again") continue; if (result) break; }
    else if (p.cpu) { drawBoard(null); await wait(300); m = cpuMove(s, depth); }
    else if (p.remote) {
      drawBoard(null);
      phoneWait(`${p.name} is thinking…`);
      // Kevin 2026-12-05: the phone shows the board (your colour at the bottom) and you drag your piece where it goes.
      acts.replaceChildren(h("p", { class: "tg-sub" }, `${p.name} is moving on their phone…`));
      const r = await collect([p], prompt());
      const a = r.get(p.id);
      if (a?.value === "surrender") { result = s.turn === "w" ? "b" : "w"; gaveUp = true; break; }
      m = ms[Number(a && a.value)] || ms[0];
    } else m = await new Promise((resolve) => { drawBoard(resolve, ms); window.addEventListener("gamesroom:leave", () => resolve(null), { once: true }); });
    if (!life.alive || !m) return;
    const mover = s.turn, before = s.b;
    s = play(s, m); last = m; plies++;
    drawBoard(null);
    const got = await board.move(before, s.b, m);
    if (got) { taken[mover].push(got); drawInfo(); info.querySelector(`.c3-seat:nth-child(${mover === "w" ? 1 : 2}) .c3-tp:last-child`)?.classList.add("new"); }
    if (twoHumans && legal(s).length) await board.face(s.turn);
    await wait(tv ? 100 : 250);
  }
  if (!life.alive) return;
  store.done(); table?.close();
  drawBoard(null);
  const W = seats.w, B = seats.b, w = result === "w" ? W : result === "b" ? B : null, won = w && isMe(w);
  W.score = Math.round((result === "w" ? 1000 + material(s.b, "w") / 10 : result === "draw" ? 300 : (4000 - material(s.b, "b")) / 10) / 10) * 10;
  B.score = Math.round((result === "b" ? 1000 + material(s.b, "b") / 10 : result === "draw" ? 300 : (4000 - material(s.b, "w")) / 10) / 10) * 10;
  drawInfo();
  if (tv) return feastEnd();
  acts.replaceChildren(h("div", { class: "feedback tg-verdict " + (online || !party ? (w ? (w === me ? "good" : "bad") : "") : w && !w.cpu ? "good" : "") },
    w ? `${how ? `${how}.` : gaveUp ? "Surrender!" : "Checkmate!"} ${won ? "You win" : `${w.name} wins`}.` : "It's a draw."));
  if (w) { await wait(1400); await poster(); } else { await nextOrAuto(acts, humans, "Final scores", 5000); scores(); }
  /** The winner's poster fills the screen with the theme song, which carries on into the scores (Kevin 2026-12-30: "can i use them all?"). */
  async function poster() {
    if (!life.alive) return;
    const p = await winnerPoster(result, isMe(w) && !online ? "You win" : w.name, gaveUp || how ? "The board is yours" : ""); if (!life.alive) return p.gone();
    cashierMusic(game.id, p.el); await nextOrAuto(p.act, humans, "Final scores", 12000);
    if (life.alive) { scores(); p.gone(); }
  }
  async function feastEnd() {
    if (w) tv.seats(result, taken);
    tv.say(w ? (how ? (won ? "You win" : `${w.name} wins`) : won ? "Checkmate! You win" : gaveUp ? `${w.name} wins the game` : `Checkmate! ${w.name} wins`) : "It's a draw", w ? how : "Nobody buys the drinks");
    if (w) { loadSong("shakeup"); phoneWait(gaveUp || how ? `${how ? `${how}. ` : ""}${won ? "You win" : `${w.name} wins`}${how ? "." : " the game."}` : `Checkmate! ${w.name} wins.`); await tv.end(result, kingAt(s.b, result === "w" ? "b" : "w")); } else phoneWait("It's a draw.");
    if (!life.alive) return;
    if (w) { await wait(1200); return poster(); }
    tv.ending(); await nextOrAuto(tv.act, humans, "Final scores", 5000);
    if (life.alive) scores();
  }
  async function scores() {
    if (w && !w.cpu && !party && !online && depth === 3) earn("goose", w);
    finish(ui.body, game, online ? [me, foe()] : humans.slice(0, 2), { online: online ? me : null, end: { draw: !w, winners: w ? (w.cpu && !online ? [] : [w]) : online ? [me, foe()] : humans.slice(0, 2) }, lines: [w ? `${w.name} wins.` : "A draw.", "A win scores 1,000 plus your pieces left. A loss scores the pieces you took."], onAgain: () => game_(root, game) });
  }
}
