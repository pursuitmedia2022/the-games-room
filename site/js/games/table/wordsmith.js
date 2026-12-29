// Wordsmith: build crossing words from your rack of seven letter tiles. Our own board (bonus squares in
// a diamond), our own letter values and tile counts. Use all seven tiles in one go for 50 extra.
// Solo: you against the computer, tiles placed with the remote or mouse (pick a tile, then a square).
// Party: up to four phones, each rack private on its phone, words built by dragging tiles onto the board there.
// A wide screen gets the oak board and 3D tiles (lib/wordstage.js); small screens keep a flat board in the same colours.
// Sounds: tile clacks, a chime per word, applause for big words, a sparkle on 3x word, cheering for the winner.
import { h, lifecycle, shuffle } from "../../lib/util.js";
import { shell, intro, finish, nextOrAuto } from "../../lib/ui.js";
import { earn } from "../../lib/trophies.js";
import { gamePlayers, isParty, phoneWait } from "../../lib/party.js";
import { choose, wait, cpuPlayer } from "../../lib/tablegame.js";
import { badge } from "../../lib/players.js";
import { steady } from "../../lib/cool.js";
import { lookFelt } from "../../lib/looks.js";
import { railOn } from "../../lib/rail.js";
import { wordStage, worth } from "../../lib/wordstage.js";
import { floatTiles } from "../../lib/floattiles.js";
import { N, CENTER, RACK, VAL, BONUS, BONUS_LABEL, BONUS_NAME, BONUS_ORDER, bonusSvg, newBag, readMove } from "../../lib/wordsmith.js";
import { sfx } from "../../lib/sfx-classic.js";
import { lobbyWithSave, saver } from "../../lib/save.js";
import { musicStart, musicStop } from "../../lib/music.js";
import { playFilm, warm } from "../../lib/film.js";
import { SPELL_FILM } from "../../lib/wsfilm.js";
import { nameFilm } from "../../lib/wswinfilm.js";
import { brief } from "../../lib/brief.js";

let DICT = null;
let filmShown = false; // the intro film plays before the first new game each time the app is opened
const put = (el, ...kids) => el.replaceChildren(...kids.flat().filter((k) => k != null && k !== false));
export async function loadWords() {
  if (DICT) return DICT;
  const txt = await (await fetch("/data/words.txt")).text();
  DICT = new Set(txt.split("\n").filter(Boolean).map((w) => w.toUpperCase()));
  return DICT;
}

/** Checks a move against the word list. Returns readMove's result with ok false and an error if a word isn't real. */
export function judge(board, place, dict) {
  const m = readMove(board, place);
  if (!m.ok) return m;
  const bad = m.words.filter((w) => !dict.has(w.word));
  if (bad.length) return { ok: false, error: `${bad.map((w) => w.word).join(", ")} ${bad.length === 1 ? "isn't" : "aren't"} in our word list.` };
  return m;
}

/** The computer's move: every word it can make from its rack through one letter on the board (or through the middle). */
export function cpuMoves(board, rack, dict, limit = 4000) {
  const have = {}; for (const l of rack) have[l] = (have[l] || 0) + 1;
  const first = board.every((x) => !x);
  const anchors = first ? [[CENTER, null]] : board.map((l, i) => [i, l]).filter(([, l]) => l);
  const out = [];
  const fits = (w, extra) => { const need = {}; for (const ch of w) need[ch] = (need[ch] || 0) + 1; if (extra) need[extra] = (need[extra] || 0) - 1; for (const k in need) if (need[k] > (have[k] || 0)) return false; return true; };
  const byLetter = {};
  for (const w of dict) {
    if (w.length > RACK + 1 || w.length < 2) continue;
    if (first) { if (w.length <= RACK && fits(w, null)) (byLetter[""] ||= []).push(w); continue; }
    for (const L of new Set(w)) if (fits(w, L)) (byLetter[L] ||= []).push(w);
  }
  for (const [at, L] of anchors) {
    const list = byLetter[L || ""] || [];
    const r = Math.floor(at / N), c = at % N;
    for (const w of list) {
      for (let k = 0; k < w.length; k++) {
        if (L && w[k] !== L) continue;
        for (const across of [true, false]) {
          const start = across ? at - k : at - k * N;
          const sr = Math.floor(start / N), sc = start % N;
          if (across ? sc < 0 || c - k < 0 || c - k + w.length > N : r - k < 0 || r - k + w.length > N) continue;
          if (across && sr !== r) continue;
          const step = across ? 1 : N;
          const before = start - step, after = start + w.length * step;
          if (across ? (c - k > 0 && board[before]) || (c - k + w.length < N && board[after]) : (r - k > 0 && board[before]) || (r - k + w.length < N && board[after])) continue;
          const place = []; let clash = false;
          for (let j = 0; j < w.length; j++) { const i = start + j * step; if (board[i]) { if (board[i] !== w[j]) { clash = true; break; } } else place.push([i, w[j]]); }
          if (clash || !place.length || place.length > rack.length) continue;
          if (!first && place.length === w.length) continue;
          const m = judge(board, place, dict);
          if (m.ok) out.push({ place, score: m.score, words: m.words });
          if (out.length >= limit) return out;
        }
      }
    }
  }
  return out;
}

const tileEl = (l, { pend = false, last = false, sel = false, onclick = null, size = "" } = {}) =>
  h(onclick ? "button" : "span", { class: `ws-tile v${worth(l)}${pend ? " pend" : ""}${last ? " last" : ""}${sel ? " sel" : ""}${size ? " " + size : ""}`, type: onclick ? "button" : null, onclick, "aria-label": `${l}, ${VAL[l]} point${VAL[l] === 1 ? "" : "s"}` }, l, h("small", {}, String(VAL[l])));

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  lookFelt("words");
  const dictP = loadWords();
  const film = !filmShown;
  if (film) warm(SPELL_FILM);
  const saved = await lobbyWithSave(ui.body, game, {
    rules: ["Make words from your seven letter tiles, crossing the words already on the board. The first word covers the gold dice in the middle.", "Coloured squares boost your score: 2L and 3L multiply a letter, 2W and 3W the whole word. Use all seven tiles at once for 50 extra.", "Can't go? Swap your tiles or pass. When the bag runs dry and someone goes out, the highest score wins."],
  });
  if (!life.alive) return;
  const humans = gamePlayers();
  const party = isParty(humans);
  if (film && !saved) { // not when they carry on with a game
    filmShown = true; musicStop(); if (party) phoneWait("Eyes on the TV. The letters are dancing.");
    await playFilm(SPELL_FILM, humans); if (!life.alive) return;
  }
  musicStart("letterlounge");
  if (!saved) { await brief(game); if (!life.alive) return; }
  const dict = await dictP;
  const players = humans.slice(0, 4);
  if (players.length < 2) players.push(cpuPlayer(0, players, { icon: saved?.rival }));
  let bag = newBag();
  const board = Array(N * N).fill("");
  players.forEach((p) => { p.score = 0; p.rack = bag.splice(0, RACK); });
  // solo games save at the start of every turn (lib/save.js)
  const store = saver(game, !party);
  if (saved) { bag = saved.bag; saved.board.forEach((l, i) => (board[i] = l)); players.forEach((p, k) => { p.rack = saved.racks[k]; p.score = saved.scores[k]; }); }
  for (const p of humans.slice(4)) if (p.remote) phoneWait("Four's the limit for Wordsmith. Watch the TV!", p.id);

  // what's going on, in one line under the scores (small screens; the TV says it under each player)
  const lineEl = h("p", { class: "ws-line", "aria-live": "polite" });
  const line = (t, more = bagLine()) => (lineEl.textContent = more ? `${t} · ${more}` : t);
  const boardEl = h("div", { class: "ws-board", role: "grid", "aria-label": "Wordsmith board" });
  const side = h("div", { class: "ws-side" });
  const rackRow = h("div", { class: "ws-rackrow" });
  const acts = h("div", { class: "tg-actbar ws-acts" });
  let tv = null;
  /** Sets the table: the oak board on a wide screen, the flat one elsewhere. Checked every turn, in case the window changed. */
  function setTable() {
    const wide = railOn() && !document.documentElement.classList.contains("lphone");
    if (wide && !tv?.live()) tv = wordStage(ui.body, rackRow, acts);
    if (!wide && (tv || !boardEl.isConnected)) { tv = null; delete acts.dataset.own; ui.body.replaceChildren(floatTiles(12, steady), h("div", { class: "ws-wrap" }, boardEl, h("div", { class: "ws-right" }, side, lineEl, rackRow, acts))); }
  }
  setTable();

  const bonusEl = (b) => { const el = h("span", { class: `ws-bonus ${b}`, title: BONUS_LABEL[b] }); el.innerHTML = bonusSvg(b); return el; };
  let last = new Set(), lastPlay = null, turnNo = 0, scoreless = 0;
  if (saved) { last = new Set(saved.last); turnNo = saved.turnNo; scoreless = saved.scoreless; lastPlay = saved.lastPlay && { ...saved.lastPlay, p: players[saved.lastPlay.p] }; }
  function drawBoard(pend = new Map(), onCell = null, onPend = null, drop = []) {
    if (tv) return tv.board.draw({ board, last, pend: new Map([...pend].map(([i, x]) => [i, x.l])), onCell, onPend, drop });
    boardEl.replaceChildren(...board.map((l, i) => {
      const b = BONUS[i], p = pend.get(i);
      const inner = l ? tileEl(l, { last: last.has(i) }) : p ? tileEl(p.l, { pend: true }) : b === "star" ? h("span", { class: "ws-star", "aria-hidden": "true" }) : b ? bonusEl(b) : null;
      const can = onCell && !l;
      return h(can ? "button" : "div", { class: "ws-sq" + (b && !l ? " b-" + b : ""), type: can ? "button" : null, "data-i": i, onclick: can ? () => onCell(i) : null, "aria-label": can ? `row ${Math.floor(i / N) + 1}, column ${i % N + 1}` : null }, inner);
    }));
  }
  function drawSide(cur) {
    if (tv) { tv.seats(players, cur, new Map(!party && lastPlay && lastPlay.p !== cur ? [[lastPlay.p, `Played ${lastPlay.word}`]] : [])); tv.bag(bag.length); return; }
    put(side, 
      h("div", { class: "lbl" }, "Scores"),
      h("div", { class: "ws-scores" }, players.map((p) => h("div", { class: "ws-score" + (p === cur ? " on" : "") }, badge(p), h("b", {}, String(p.score))))),
      lastPlay ? h("div", { class: "ws-last" }, h("div", { class: "lbl" }, "Last word"), h("div", { class: "ws-lastrow" }, badge(lastPlay.p), h("span", { class: "ws-lastword" }, lastPlay.word), h("b", {}, `+${lastPlay.score}`))) : null,
      h("div", { class: "ws-keybox" }, h("div", { class: "lbl" }, "Bonus squares"),
        h("div", { class: "ws-key" }, BONUS_ORDER.map((k) => h("span", { class: "ws-keyrow" }, bonusEl(k), h("em", {}, BONUS_NAME[k]))))));
  }
  
  /** Between turns the tray keeps showing the last word, and who played it. */
  const playedBy = (p) => `${p.name} played`;
  const lastWord = () => { if (!tv) return; if (lastPlay) tv.word(lastPlay.word, lastPlay.score, { label: playedBy(lastPlay.p) }); else tv.clear(); };
  const bagLine = () => `${bag.length} tile${bag.length === 1 ? "" : "s"} left`;
  const draw = (p) => { while (p.rack.length < RACK && bag.length) p.rack.push(bag.pop()); };

  /** A local player's turn on the TV: pick a tile, then a square. Resolves { kind: "play", place } | { kind: "swap" } | { kind: "pass" }. */
  function tvTurn(p, err = "") {
    return new Promise((resolve) => {
      const pend = new Map(); let sel = null;
      const used = () => new Set([...pend.values()].map((x) => x.k));
      const back = (i) => { pend.delete(i); paint(); };
      const paint = () => {
        drawBoard(pend, (i) => { if (sel == null) return; pend.set(i, { l: p.rack[sel], k: sel }); sfx("tile"); sel = null; paint(); (tv ? tv.board.el : boardEl).querySelector(`[data-i="${i}"]`)?.focus({ preventScroll: true }); }, back);
        // tapping your own pending tile takes it back
        boardEl.querySelectorAll(".ws-tile.pend").forEach((t) => { const sq = t.parentNode; const i = Number(sq.dataset.i); const b = h("button", { type: "button", class: "ws-sq", "data-i": i, onclick: () => back(i) }, t); sq.replaceWith(b); });
        const u = used();
        rackRow.replaceChildren(h("div", { class: "lbl" }, "Your tiles"), h("div", { class: "ws-rack" }, p.rack.map((l, k) => u.has(k) ? h("span", { class: "ws-slot" }) : tileEl(l, { sel: sel === k, size: "big", onclick: () => { sel = sel === k ? null : k; paint(); (tv ? tv.board.el : boardEl).querySelector("button.ws-sq")?.focus({ preventScroll: true }); } }))));
        const m = pend.size ? judge(board, [...pend].map(([i, x]) => [i, x.l]), dict) : null;
        const made = m && m.ok ? `${m.words.map((w) => w.word).join(", ")}  +${m.score}` : "";
        if (tv) tv.say(p, sel != null ? `Pick a square for your ${p.rack[sel]}` : made || (m ? m.error : err || "Pick a tile, then a square"), sel != null ? "" : made ? "good" : m || err ? "bad" : "");
        put(acts, ...(tv ? [] : [err ? h("p", { class: "ws-err" }, err) : null, made ? h("p", { class: "ws-preview" }, made) : m ? h("p", { class: "ws-err soft" }, m.error) : null]),
          h("div", { class: "tg-actions" },
            h("button", { class: "btn tg-btn ws-play", disabled: !(m && m.ok) || null, onclick: () => resolve({ kind: "play", place: [...pend].map(([i, x]) => [i, x.l]) }) }, "Play word"),
            pend.size ? h("button", { class: "btn tg-btn alt ws-shuffle", onclick: () => { pend.clear(); paint(); } }, "Take back") : h("button", { class: "btn tg-btn alt ws-shuffle", onclick: () => { p.rack = shuffle(p.rack); sfx("shuffle"); paint(); } }, "Shuffle"),
            h("button", { class: "btn tg-btn alt ws-swap", disabled: bag.length < RACK || null, onclick: () => resolve({ kind: "swap" }) }, "Swap tiles"),
            h("button", { class: "btn tg-btn alt ws-pass", onclick: () => resolve({ kind: "pass" }) }, "Pass")));
        if (sel == null && !pend.size) rackRow.querySelector("button.ws-tile")?.focus({ preventScroll: true });
      };
      err = err || "";
      paint();
      window.addEventListener("gamesroom:leave", () => resolve(null), { once: true });
    });
  }

  let finisher = null;
  drawBoard(); drawSide(null);
  while (life.alive) {
    store.save({ rival: players.find((q) => q.cpu)?.icon, bag, board, racks: players.map((q) => q.rack), scores: players.map((q) => q.score), last: [...last], turnNo, scoreless,
      lastPlay: lastPlay && { ...lastPlay, p: players.indexOf(lastPlay.p) } });
    setTable();
    const p = players[turnNo % players.length];
    turnNo++;
    line(p.name === "You" ? "Your turn" : `${p.name}'s turn`);
    drawSide(p); drawBoard(); rackRow.replaceChildren(); put(acts);
    if (tv) { if (p.remote || p.cpu) lastWord(); else tv.clear(); tv.say(p, p.cpu ? "Thinking" : p.remote ? "Making a word" : ""); }
    if (party) for (const q of players) if (q.remote && q !== p) phoneWait(`${p.name} is making a word…`, q.id);
    let move = null, err = "";
    for (let tries = 0; tries < 6 && life.alive; tries++) {
      if (p.cpu) {
        await wait(900);
        const opts = cpuMoves(board, p.rack, dict).sort((a, b) => b.score - a.score);
        const pick = opts.length ? opts[Math.min(opts.length - 1, Math.floor(Math.random() * 3))] : null;
        move = pick ? { kind: "play", place: pick.place } : bag.length >= RACK ? { kind: "swap" } : { kind: "pass" };
      } else if (p.remote) {
        if (!tv) rackRow.replaceChildren(h("p", { class: "ws-wait" }, `${p.name} is building a word on their phone…`));
        const asked = choose([p], acts, { q: "Your turn", buttons: [{ id: "pass", label: "Pass" }],
          phone: () => ({ look: "wsrack", board, rack: p.rack, err, bag: bag.length, scores: players.map((q) => [q.name, q.score]), last: [...last] }) });
        const r = await asked;
        const v = String(r.get(p.id) || "pass");
        if (v.startsWith("play|")) { let place = null; try { place = JSON.parse(v.slice(5)); } catch {} move = { kind: "play", place: Array.isArray(place) ? place : [] }; }
        else if (v === "swap" && bag.length >= RACK) move = { kind: "swap" };
        else move = { kind: "pass" };
      } else move = await tvTurn(p, err);
      if (!life.alive || !move) return;
      if (move.kind !== "play") break;
      // the tiles must come from the rack
      const left = p.rack.slice();
      const fromRack = move.place.every(([, l]) => { const k = left.indexOf(l); if (k < 0) return false; left.splice(k, 1); return true; });
      const m = fromRack ? judge(board, move.place, dict) : { ok: false, error: "Those tiles aren't on your rack." };
      if (m.ok) { move.result = m; move.left = left; break; }
      err = m.error; move = null;
      if (!p.remote && !p.cpu) sfx("wrongAccuse");
    }
    if (!move) move = { kind: "pass" };
    if (move.kind === "play") {
      const m = move.result;
      move.place.forEach(([i, l]) => (board[i] = l));
      last = new Set(move.place.map(([i]) => i));
      p.rack = move.left; draw(p);
      p.score += m.score; scoreless = 0;
      const main = m.words.slice().sort((a, b) => b.word.length - a.word.length)[0];
      lastPlay = { p, word: main.word, score: m.score };
      if (m.full) earn("wordpot", p);
      drawBoard(undefined, null, null, move.place.map(([i]) => i)); drawSide(p);
      if (tv) {
        rackRow.replaceChildren();
        const also = m.words.filter((w) => w !== main).map((w) => w.word);
        tv.say(p, m.full ? "All seven tiles! 50 extra" : also.length ? `Also made ${also.slice(0, 3).join(", ")}` : "Nice one!", "good");
        tv.word(main.word, m.score, { fresh: true, label: playedBy(p) });
      }
      for (let k = 0; k < move.place.length; k++) setTimeout(() => sfx("tile"), k * 90);
      setTimeout(() => { if (m.triple) sfx("bonus"); sfx(m.score >= 30 || m.full ? "bigWord" : "word"); }, move.place.length * 90 + 150);
      line(`${p.name} played ${main.word}  +${m.score}`);
      put(acts, m.full && !tv ? h("div", { class: "feedback tg-verdict good" }, `All seven tiles! +${m.score}`) : null);
      if (!p.rack.length && !bag.length) { finisher = p; await wait(1800); break; }
      await wait(p.cpu ? 2200 : 1800);
    } else if (move.kind === "swap") {
      bag.push(...p.rack); bag = shuffle(bag); p.rack = bag.splice(0, RACK); scoreless++;
      sfx("shuffle"); if (tv) { rackRow.replaceChildren(); put(acts); tv.say(p, "Swapped tiles"); } line(`${p.name} swapped tiles`); await wait(1400);
    } else {
      scoreless++; if (tv) { rackRow.replaceChildren(); put(acts); tv.say(p, "Passed"); } line(`${p.name} passed`); await wait(1200);
    }
    if (scoreless >= players.length * 2) break;
  }
  if (!life.alive) return;
  store.done();
  // leftover tiles count against you; whoever went out collects them
  let bonus = 0;
  for (const p of players) { const v = p.rack.reduce((t, l) => t + VAL[l], 0); p.score -= v; bonus += v; }
  if (finisher) finisher.score += bonus;
  const best = players.slice().sort((a, b) => b.score - a.score)[0];
  drawSide(null); drawBoard(); rackRow.replaceChildren();
  line("", "");
  if (tv) { tv.seats(players, best); tv.say(best, best.name === "You" ? "You win!" : "Wins!", "good"); if (lastPlay) tv.word(lastPlay.word, null); else tv.clear(); }
  sfx("highScore");
  const mine = party ? (best.cpu ? "" : "good") : best === players[0] ? "good" : "bad";
  put(acts, tv ? null : h("div", { class: "feedback tg-verdict " + mine }, `${best.name} wins with ${best.score} points!`));
  phoneWait(`${best.name} wins with ${best.score}!`);
  const champs = players.filter((p) => p.score === best.score && !p.cpu);
  if (champs.length) warm(nameFilm(champs));
  await nextOrAuto(acts, humans, "Final scores", 7000); if (!life.alive) return;
  if (champs.length) { // the winner's name in golden tiles, unless the computer won
    if (party) phoneWait("Eyes on the TV! Somebody's name is going up in gold.");
    await playFilm(nameFilm(champs), humans); if (!life.alive) return;
  }
  finish(ui.body, game, humans.slice(0, 4), { lines: [...players.map((p) => `${p.name}: ${p.score}`), "Tiles left on your rack at the end count against you."], onAgain: () => play(root, game), end: { winners: champs, title: champs.length ? undefined : `${best.name} has the last word` } });
}
