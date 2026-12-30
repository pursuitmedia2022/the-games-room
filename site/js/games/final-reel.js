// Final Reel: the board game from The Collection, with general knowledge categories.
// Pick your character, roll the die and move round the board (either way). Land on a jewel and answer right to win
// it. Any right answer means you roll again. Win them all, then land on any jewel for the final question.
// 1 to 8 players. On your own you press Play and meet people from other homes, four at a table (Kevin 2026-12-29, lib/homes.js): then every die, way, answer
// and "roll again" goes through decide(), and every shuffle through luck(), so all four homes see the same game.
// Kevin 2026-12-30: 1930s New York art deco. The information sits on the left and the board on the right, and the board
// stays put for the questions (lib/reelstage.js, css/reel-ny.css).
// With phones in the room, each player rolls, picks a way and answers on their own phone.
import { CATS, COLORS, TOKENS, TOKEN_DEFS, TOKEN_BY_ID } from "../data/reel.js";
import { QUESTIONS } from "../data/questions.js";
import { BRAND, dice } from "../brand.js";
import { party, gamePlayers, joinHost, collect, isParty, phoneWait, COLORS as SEATS } from "../lib/party.js";
import { getBoard, submitScore, boardTable } from "../lib/scores.js";
import { recordScore } from "../lib/util.js";
import { fx, play as sound, soundOn as globalSound, soundBack, payoutSound } from "../lib/fx.js";
import { AGAIN_ICON } from "../lib/cashier.js";
import { endPage, ownTitle } from "../lib/endpage.js";
import { curtain } from "../lib/curtain.js";
import { musicStart, cashierMusic } from "../lib/music.js";
import { playersBadge } from "../lib/badges.js";
import { lobbyLogo } from "../lib/logofx.js";
import { playerChipSvg } from "../lib/chips.js";
import { AVATAR_BY_ID } from "../data/avatars.js";
import { iconFor } from "../lib/players.js";
import { SPACES, NSP, spacePic, diePic, miniJewels, spaceLabel } from "../lib/reelboard.js";
import { stageHtml, stageBoard, loadStage, answerHtml, pillHtml, archHtml, TICK, CROSS } from "../lib/reelstage.js";
import { mural, warmMurals, MURALS } from "../lib/reelmural.js";
import { hotelIntro, hotelWin, cutScene, pickScene, warmIntro, warmScenes, answerPic, warmAnswers } from "../lib/reelscenes.js";
import { RESTART_SVG, trophyMoment, howToPage } from "../lib/ui.js";
import { HOWTO } from "../data/howto.js";
import { earn } from "../lib/trophies.js";
import { seatFinder } from "../lib/homes.js";

const ONLINE_RULES = 1; // change this whenever the way the game is worked out changes (lib/homes.js)

const MAX_PLAYERS = 8;
const RULES = ["Roll the die and move round the board, answering as you go.",
  "Answer right on a jewel to win it.",
  "Win every jewel, then answer the final question to win.",
  "Children get the easier questions. Tap a player to change their name or character."];
const LS_KEY = "gamesroom:reel:game", LS_SEEN = "gamesroom:reel:seen", LS_SETUP = "gamesroom:reel:setup";

/* Every question, tagged with its category. */
const ALL = [];
for (const c of CATS) for (const s of c.subjects) (QUESTIONS[s] || []).forEach((q, i) =>
  ALL.push({ id: `${s}:${i}`, c: c.id, d: q.d || 2, q: q.q, a: [q.a, ...q.w], why: q.why }));

const ICON = {
  x: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>',
  play: '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
  spin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7"/><path d="M21 3v6h-6"/></svg>',
  die: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><circle cx="8.5" cy="8.5" r="1.3" fill="currentColor"/><circle cx="12" cy="12" r="1.3" fill="currentColor"/><circle cx="15.5" cy="15.5" r="1.3" fill="currentColor"/></svg>',
  menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>',
  ok: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
  people: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.6 2.7-6 6-6s6 2.4 6 6"/><circle cx="17" cy="9" r="2.6"/><path d="M16 14.2c2.8.2 5 2.4 5 5.8"/></svg>',
  pen: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>',
};

/* ---------- small helpers ---------- */
const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const lsGet = (k) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : null; } catch { return null; } };
const lsSet = (k, v) => { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } };
const shuffle = (a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const hexA = (hex, a) => { const n = parseInt(hex.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; };
const catById = (id) => CATS.find((c) => c.id === id) || CATS[0];
const tokenAt = (p) => (TOKEN_BY_ID[p.tok] ? p.tok : TOKENS[p.color % TOKENS.length].id);
const tokenSvg = (id) => (TOKEN_BY_ID[id] || TOKENS[0]).s;
// Kevin 2026-12-08: Final Reel uses the same player chips as every other game (colour chip + party avatar; avatar ids = old token ids)
// Kevin 2026-12-23: a phone player's chip is the one on their phone (their seat colour + the character they picked).
const chipCol = (p) => p.seat || COLORS[p.color % COLORS.length].c;
const cssCol = (p) => (p.seat ? `var(${p.seat})` : chipCol(p));
const pchipSvg = (p, id = tokenAt(p)) => playerChipSvg(chipCol(p), id);
/* ---------- sound (lib/samples.js) ---------- */
const snd = (id, opts) => { if (soundOn()) sound(id, opts); };
let soundOn = () => true;

let introShown = false; // the intro plays once each time the app is opened, so "play again" goes straight to the board

/* ---------- the game ---------- */
export default function play(root, game) {
  let G = lsGet(LS_KEY);                                  // the game in progress (saved, so it can be resumed)
  if (G && (!G.players || G.winner != null)) G = null;
  if (G) G.opts.sound = true; // its own Sound switch lasts for one play too (Kevin 2026-12-28)
  const UI = { screen: "setup", setup: null, timer: null, bstate: "roll", q: null, edit: -1, cpuTok: 0, alive: true, pending: null, after: null };
  // Kevin 2026-12-25: the start screen's song comes from main.js; "Studio Tour" quietly under the whole game
  let net = null, hand = 0; const seat = seatFinder(game, ONLINE_RULES); // the online table, if this game is played at one
  let music = () => {};
  const gameMusic = () => { if (!soundOn()) { music(); music = () => {}; } else music = musicStart("finalreel"); };
  soundOn = () => (G ? G.opts.sound : !UI.setup || UI.setup.opts.sound);

  const el = document.createElement("div");
  el.className = "fr"; el.setAttribute("role", "dialog"); el.setAttribute("aria-label", game.name);
  el.innerHTML = TOKEN_DEFS + '<div id="fr-body"></div>';
  const body = el.querySelector("#fr-body");
  loadStage(); warmMurals(); if (!introShown) warmIntro();
  let board = null, pic = null; // the board on screen (lib/reelstage.js), and the picture round a jewel question (lib/reelmural.js)
  root.replaceChildren(el);
  document.documentElement.classList.add("fr-open");
  const $ = (sel) => el.querySelector(sel);

  /* Seen questions are remembered across games so they don't come round again too soon. */
  const seenMap = () => lsGet(LS_SEEN) || {};
  const markSeen = (id) => { const s = seenMap(); s[id] = Date.now(); lsSet(LS_SEEN, s); };
  const saveGame = () => net || lsSet(LS_KEY, G && G.winner == null ? G : null);
  const needed = () => (G && G.opts.len === "quick" ? 3 : CATS.length);
  const countPieces = (p) => Object.values(p.pieces).filter(Boolean).length;
  const isCpu = (p) => !!(p && (p.cpu || p.away)); // nobody at this screen or its phones plays them
  const cpuNow = () => !!(G && G.winner == null && isCpu(G.players[G.turn]));
  const remoteNow = () => !!(G && G.winner == null && G.players[G.turn].remote);

  /* ---------- an online table ---------- */
  const luck = (fn) => (net ? net.luck(`luck${++hand}`, fn) : fn());
  /** A press here: straight away in this room, or this home's answer to decide(). */
  const press = (v, fn) => { if (!net) fn(); else UI.mine?.(v); };
  /** Whoever's turn it is chooses, and every home hears it: run(v, late). cpu(): what a regular does. */
  async function decide(ms, think, cpu, run) {
    const g = G, p = G.players[G.turn].np; UI.mine = null;
    const { v, late } = await net.turn(`t${++hand}`, p, { ms, think, cpu, mine: (up) => new Promise((r) => { UI.mine = r; up.then(() => r(null)); }) });
    UI.mine = null; if (UI.alive && G === g) run(v, late && !p.cpu);
  }

  /* ---------- phones ---------- */
  const phonesOn = () => !!party.room;
  const online = () => party.online();
  function phoneCancel() { if (UI.pending) { UI.pending(); UI.pending = null; } }
  // Kevin 2026-12-23: the phones show the same board, die, buttons and question as the TV (phone/reel.js draws them).
  const phoneState = (p) => ({
    t: "fr", me: G.players.indexOf(p), turn: G.turn, need: needed(), die: G.lastDie || 5,
    pl: G.players.map((x) => ({ n: x.name, c: chipCol(x), k: tokenAt(x), pos: x.pos, pc: CATS.filter((c) => x.pieces[c.id]).map((c) => c.id) })),
  });
  /** Everyone's phone follows the board: text sits where the buttons go, extra adds what's moving (roll, ways, mv, cat). */
  function phonesSee(text, extra, except) {
    if (!phonesOn() || !G) return;
    for (const p of G.players) if (p.remote && p !== except) party.room.to(p.id, { ...phoneState(p), step: "see", text, ...extra });
  }
  function phoneAsk(p, step, prompt, onValue) {
    phoneCancel();
    if (!phonesOn() || !p.remote) return;
    const room = party.room, id = Math.random().toString(36).slice(2, 9);
    const on = (e) => {
      const { pid, msg } = e.detail;
      if (pid !== p.id || !msg || msg.t !== "answer" || msg.id !== id) return;
      phoneCancel();
      onValue(msg.value);
    };
    room.addEventListener("from", on);
    UI.pending = () => room.removeEventListener("from", on);
    room.to(p.id, { ...phoneState(p), step, id, ...prompt });
  }

  /* ---------- question picking ---------- */
  function pickQuestion(catId) {
    const cp = G.players[G.turn], seen = net ? {} : seenMap(), diff = cp && cp.kid ? "easy" : G.opts.diff, used = G.used;
    const ok = (q, useDiff, useSeen) => {
      if (q.c !== catId || used[q.id]) return false;
      if (useDiff && diff === "easy" && q.d > 1) return false;
      if (useDiff && diff === "hard" && q.d < 2) return false;
      if (useDiff && diff === "medium" && q.d > 2) return false;
      if (useSeen && seen[q.id]) return false;
      return true;
    };
    for (const [d, s] of [[true, true], [false, true], [true, false], [false, false]]) {
      const pool = ALL.filter((q) => ok(q, d, s));
      if (pool.length) return pool[Math.floor(Math.random() * pool.length)];
    }
    for (const q of ALL) if (q.c === catId) delete G.used[q.id]; // every question used this game: start the category again
    return ALL.find((q) => q.c === catId) || null;
  }

  /* ---------- rendering ---------- */
  function shell(crumb, inner) {
    // Kevin 2026-12-08: in play Final Reel uses the app's own top bar (back chevron, game name, your chip) and the table
    // rail along the bottom like the other board games: round on the left, whose turn in the middle, Players on the right
    return `<div class="fr-wash"></div><div class="fr-in"><div class="fr-bar"><a class="fr-brand" href="#/" aria-label="${esc(BRAND.name)}, all games"><span class="wordmark-icon" aria-hidden="true">${dice()}</span></a><div class="fr-crumb">${esc(crumb)}</div><div class="fr-sp"></div>` +
      `<button type="button" class="fr-x" data-a="close" aria-label="All games" title="All games" data-f>${ICON.x}</button></div>${inner}<div class="fr-toast" id="fr-toast"></div></div>`;
  }
  function paint(html) { board = null; pic?.drop(); pic = null; body.innerHTML = html; el.scrollTop = 0; classes(); }
  function classes() { el.classList.toggle("fr-onfelt", UI.screen === "setup" || UI.screen === "win"); el.classList.toggle("fr-ny", UI.screen === "board" || UI.screen === "question"); document.documentElement.classList.toggle("fr-play", ["board", "question", "win"].includes(UI.screen)); }
  function focusFirst(sel) {
    const t = el.querySelector(sel) || el.querySelector("[data-f]");
    if (t) try { t.focus({ preventScroll: true }); } catch { t.focus(); }
  }
  let toastT = 0;
  function toast(html) {
    const t = $("#fr-toast"); if (!t) return;
    t.innerHTML = html; t.className = "fr-toast on";
    clearTimeout(toastT); toastT = setTimeout(() => { t.className = "fr-toast"; }, 1800);
  }
  const avatar = (p) => `<div class="fr-av fr-tokav fr-chipav">${pchipSvg(p)}</div>`;
  function seg(key, opts, cur) {
    return '<div class="fr-seg" role="group">' + opts.map(([v, label]) =>
      `<button type="button" data-f data-a="opt" data-k="${key}" data-v="${v}" class="${String(cur) === String(v) ? "on" : ""}">${esc(label)}</button>`).join("") + "</div>";
  }

  /* Setup: players and options */
  function defaultSetup() {
    const s = lsGet(LS_SETUP);
    const opts = { len: "classic", timer: 20, diff: "medium", ...(s && s.opts), sound: UI.setup ? UI.setup.opts.sound : true };
    if (party.active) {
      // Phones in the room are the players, each with the same chip as on their phone.
      const prev = (s && s.players) || [];
      return { phones: true, opts, players: online().map((o, i) => {
        const old = prev.find((p) => p.pid === o.pid);
        const ic = iconFor(o); // the character picked on the phone, unless it was swapped on this screen since
        return { name: o.name, pid: o.pid, color: o.slot % COLORS.length, seat: SEATS[o.slot % SEATS.length], ic, tok: old && old.ic === ic ? old.tok : ic, kid: old ? !!old.kid : false };
      }) };
    }
    const plain = s?.players?.length === 2 && s.players[0].name === "Player 1" && s.players[1].name === "Player 2"; // what the lobby used to start with
    if (s && s.players && s.players.length > 1 && !s.phones && !plain) return { ...s, opts };
    const me = gamePlayers()[0]; return { players: [{ name: me.name === "You" ? "Player 1" : me.name, color: 0, tok: me.icon }], opts }; // one person, who meets the others online
  }
  function renderSetup() {
    UI.screen = "setup";
    const S = UI.setup;
    if (UI.edit == null || UI.edit >= S.players.length) UI.edit = -1;
    // Same "printed boxes" lobby as every other game (ui.js intro + table.css .globby), on the felt.
    const rules = RULES;
    let h = `<div class="intro-grid globby fr-setup fr-lobby"${soundOn() ? "" : " data-quiet"}>`; // data-quiet: no song when the game's sound is set to off
    h += `<div class="lbox lhead">${lobbyLogo(game.logo, game.name)}` +
      `<div class="htp"><div class="lbl">How to play</div><ol class="rules">${rules.map((r) => `<li>${esc(r)}</li>`).join("")}</ol></div>` +
      `<p class="lead">${esc(game.blurb)}</p></div>`;
    h += '<div class="lbox lsub"><div class="lbl">Game options</div>';
    h += '<div class="fr-opts">';
    h += `<div class="fr-opt"><span>Game length</span>${seg("len", [["quick", "Quick · 3"], ["classic", "Full · 6"]], S.opts.len)}</div>`;
    h += `<div class="fr-opt"><span>Answer timer</span>${seg("timer", [[0, "Off"], [20, "20s"], [30, "30s"]], S.opts.timer)}</div>`;
    h += `<div class="fr-opt"><span>Difficulty</span>${seg("diff", [["easy", "Easy"], ["medium", "Medium"], ["hard", "Hard"]], S.opts.diff)}</div>`;
    h += `<div class="fr-opt"><span>Sound</span>${seg("sound", [[1, "On"], [0, "Off"]], S.opts.sound ? 1 : 0)}</div>`;
    const resumable = G && G.winner == null;
    const dia = '<i aria-hidden="true">◆</i>';
    h += '<div class="btn-row">';
    if (resumable) h += `<button type="button" class="lobby-start" data-f data-a="resume">${dia}Resume${dia}</button>`;
    // Kevin 2026-12-06: a saved game reads RESUME, with a round restart icon (no word) beside it for a new game
    h += resumable ? `<button type="button" class="lobby-restart" data-f data-a="start" aria-label="Start a new game" title="Start a new game">${RESTART_SVG}</button></div></div></div>`
      : `<button type="button" class="lobby-start" data-f data-a="start">${dia}${S.players.length > 1 ? "Start" : "Play"}${dia}</button></div></div></div>`;
    // Players sit in the side box as capsule chips, the same as every other lobby (Kevin 2026-12-06). Tap one to edit it.
    let pl = '<div class="who-row fr-lwho">';
    S.players.forEach((p, i) => {
      pl += `<span class="who in fr-pchip${UI.edit === i ? " on" : ""}" role="button" tabindex="0" data-f data-a="${UI.edit === i ? "pdone" : "pedit"}" data-i="${i}" style="--c:${cssCol(p)}" aria-label="Edit ${esc(p.name)}">` +
        `<span class="pchip" aria-hidden="true">${pchipSvg(p)}</span><span class="nm">${esc(p.name)}</span>${p.kid ? '<span class="pts">Child</span>' : ""}</span>`;
    });
    if (S.players.length < MAX_PLAYERS && !S.phones) pl += `<span class="who fr-padd" role="button" tabindex="0" data-f data-a="add" aria-label="Add player"><span class="plus" aria-hidden="true">+</span><span class="nm">Add player</span></span>`;
    pl += "</div>";
    if (UI.edit >= 0) {
      const i = UI.edit, p = S.players[i], kid = !!p.kid;
      pl += `<div class="fr-plist"><div class="fr-prow editing" data-row="${i}">` +
        `<button type="button" class="fr-picon" data-f data-a="tok" data-i="${i}" title="Change piece" aria-label="Change piece">${pchipSvg(p)}<span class="chg" aria-hidden="true">${ICON.pen}</span></button>` +
        `<div class="pn ped"><input class="fr-name" data-f data-i="${i}" maxlength="14" value="${esc(p.name)}" aria-label="Player ${i + 1} name" autocomplete="off" spellcheck="false"${S.phones ? " readonly" : ""}>` +
        `<div class="fr-seg fr-kid" role="group"><button type="button" data-f data-a="kid" data-i="${i}" data-v="0" class="${kid ? "" : "on"}">Adult</button><button type="button" data-f data-a="kid" data-i="${i}" data-v="1" class="${kid ? "on" : ""}">Child</button></div></div>` +
        `<div class="acts">${S.players.length > 1 && !S.phones ? `<button type="button" class="fr-ib rm" data-f data-a="rm" data-i="${i}" aria-label="Remove player" title="Remove player">${ICON.x}</button>` : ""}` +
        `<button type="button" class="fr-ib ok" data-f data-a="pdone" data-i="${i}" aria-label="Done" title="Done">${ICON.ok}</button></div></div></div>`;
    }
    let note;
    if (S.phones) note = "Everyone plays on their phone: roll, pick a way and answer on your turn.";
    else if (S.players.length === 1) note = "Press Play and we find three people for you to play. Or add the players in your room.";
    else if (party.room) note = `Want to play on phones? Join room ${esc(party.room.code)} at ${esc(joinHost())}/play and they'll show up here.`;
    else note = "Pass the remote round, or open a room from the top bar and play on your phones.";
    h += `<aside class="lbox lside"><div class="lbl">🏆 High scores</div><div id="fr-hs"></div>` +
      `<div class="lbl lplayers">Players${playersBadge("1–8").outerHTML}</div><p class="note">${S.players.length} playing</p>${pl}<p class="note">${note}</p></aside>`;
    h += "</div>";
    paint(shell(game.name, h));
    getBoard(game.id).then((b) => { const box = $("#fr-hs"); if (box) box.replaceChildren(boardTable(b, { limit: 5 })); });
    if (phonesOn()) for (const o of online()) party.room.to(o.pid, { t: "wait", text: "Final Reel is about to start!" });
  }
  function setupEdit(i, sel) { UI.edit = i; renderSetup(); focusFirst(sel || (i >= 0 ? '.fr-prow.editing [data-a="pdone"]' : '[data-a="start"]')); }

  function renderPicker(i) {
    const S = UI.setup, taken = {};
    S.players.forEach((p, j) => { if (j !== i) taken[tokenAt(p)] = p.name; });
    let h = `<div class="fr-eyebrow">Choose your piece</div><h2 class="fr-h1" style="font-size:2.2rem">${esc(S.players[i].name)}</h2><div class="fr-picks">`;
    for (const t of TOKENS) {
      const who = taken[t.id];
      h += `<button type="button" class="fr-pick${tokenAt(S.players[i]) === t.id ? " on" : ""}" data-f data-a="pickTok" data-i="${i}" data-t="${t.id}"${who ? " disabled" : ""}>` +
        `<span class="ti">${pchipSvg(S.players[i], t.id)}</span><span class="tn">${esc((AVATAR_BY_ID[t.id] || t).n)}</span>${who ? `<span class="tw">${esc(who)}</span>` : ""}</button>`;
    }
    h += '</div><div style="margin-top:22px"><button type="button" class="fr-btn ghost" data-f data-a="pickBack">Back</button></div>';
    UI.screen = "picker";
    paint(shell(game.name, h));
    focusFirst(".fr-pick.on");
  }

  /* The table: information on the left, the board on the right. The board is built once and stays while the left side changes. */
  const poss = (n) => n + "\u2019s";
  function table(left, cls) {
    let t = $(".ny-table");
    if (!t || !board || !t.isConnected) {
      paint(shell(game.name, `<div class="ny-table fr-board"><div class="ny-left"></div><div class="ny-stage">${stageHtml(G.players.map((q) => pchipSvg(q)), G.lastDie || 5)}</div></div>`));
      t = $(".ny-table"); board = stageBoard(t);
    }
    t.className = "ny-table fr-board" + (cls ? " " + cls : "");
    $(".ny-left").innerHTML = left;
    placeTokens(-1, 0);
  }
  /** Everyone in their own arch, with the jewels they have won. */
  function arches() {
    return `<div class="ny-arches n${G.players.length}">` + G.players.map((p, i) => `<div class="ny-arch${i === G.turn ? " in" : ""}">${archHtml(pchipSvg(p))}<b class="nm${p.name.length > 9 ? " lg" : ""}">${esc(p.name)}</b><span class="ny-js" aria-label="${countPieces(p)} of ${needed()} jewels">${miniJewels((id) => p.pieces[id])}</span></div>`).join("") + "</div>";
  }
  function placeTokens(animIdx, animPos) {
    board?.place(G.players.map((p, i) => ({ el: $("#fr-bt-" + i), pos: i === animIdx ? animPos : p.pos })), G.turn, animIdx >= 0);
  }
  function renderBoard() {
    UI.screen = "board";
    UI.bstate = UI.bstate === "choose" && G.roll ? "choose" : "roll";
    const p = G.players[G.turn], full = countPieces(p) >= needed();
    const msg = full ? "Land on any jewel for the final question" : needed() < CATS.length ? `Win any ${["", "one", "two", "three"][needed()]} jewels, then the final question` : "";
    table(`<div class="ny-head"><div class="ny-title"><b>Final Reel</b><span id="fr-go">${esc(poss(p.name))} go</span></div><div class="ny-ctrl" id="fr-ctrl"></div></div>${arches()}<p class="ny-msg${full ? " hot" : ""}">${msg}</p>`);
    classes();
    board.face(G.lastDie || 5);
    const won = UI.won; UI.won = null;
    // A jewel just won drops from the middle into its own spot; one that got away fades out.
    const old = pic; pic = null;
    if (won) { const landed = () => { if (UI.alive) { board?.fill((id) => !!G.players[G.turn].pieces[id]); snd("bonus"); } }; board.fill((id) => id !== won && !!p.pieces[id]); if (old) old.leave($(`.ny-spot[data-c="${won}"]`), landed); else landed(); }
    else { old?.leave(); board.fill((id) => !!p.pieces[id]); }
    renderCtrl();
  }
  const wayButton = (i) => `<button type="button" class="ny-pill way fr-dir" data-f data-a="go" data-i="${i}">${pillHtml(spacePic(i), esc(spaceLabel(i)))}</button>`;
  function renderCtrl() {
    const c = $("#fr-ctrl"), line = $("#fr-go"); if (!c) return;
    const p = G.players[G.turn], cpu = cpuNow();
    board?.light();
    phoneCancel(); UI.mine = null;
    if (UI.bstate === "choose") {
      const v = G.roll, cw = (p.pos + v) % NSP, ccw = (p.pos - v + NSP) % NSP;
      board?.light(cw, ccw);
      line.textContent = `${p.name} rolled ${v}`;
      c.innerHTML = cpu ? "" : wayButton(ccw) + wayButton(cw);
      focusFirst(".fr-dir");
      phonesSee(`${p.name} is choosing a way`, { die: v, ways: [ccw, cw] }, p.remote ? p : null);
      if (net) decide(20_000, 1300, cpuWay, (to) => go(to === cw || to === ccw ? to : cw));
      if (cpu) net || cpuLater(() => go(cpuWay()), 1300);
      else if (p.remote) phoneAsk(p, "way", { ways: [ccw, cw] }, (val) => { const to = val === cw ? cw : ccw; press(to, () => go(to)); });
    } else if (UI.bstate === "roll") {
      line.textContent = `${poss(p.name)} go`;
      phonesSee(`${p.name}'s turn to roll`, null, p.remote ? p : null);
      if (net) decide(20_000, 1200, () => 1, roll);
      if (cpu) { c.innerHTML = ""; if (!net) cpuLater(roll, 1200); return; }
      c.innerHTML = `<button type="button" class="ny-pill big" data-f data-a="roll" id="fr-roll" aria-label="Roll the die">${pillHtml(diePic(), "Roll")}</button>`;
      focusFirst("#fr-roll");
      phoneAsk(p, "roll", null, () => press(1, roll));
      if (UI.autoRoll) { const ms = UI.autoRoll, g = G, t = G.turn; UI.autoRoll = 0; later(() => { if (UI.alive && G === g && G.turn === t) press(1, roll); }, ms); }
    } else c.innerHTML = "";
  }
  function roll() {
    if (UI.bstate !== "roll" || UI.screen !== "board") return;
    UI.bstate = "rolling";
    renderCtrl();
    const v = luck(() => 1 + Math.floor(Math.random() * 6));
    G.pat = (G.pat || 0) + 1;
    phonesSee("", { roll: v, pat: G.pat });
    board?.throw(v, G.pat);
    snd("dice");
    later(() => {
      G.roll = v; G.lastDie = v;
      UI.bstate = "choose";
      saveGame();
      renderCtrl();
    }, 1650);
  }
  function go(dest) {
    if (UI.bstate !== "choose") return;
    const p = G.players[G.turn], v = G.roll, cw = (p.pos + v) % NSP, dir = dest === cw ? 1 : -1;
    if (dest !== cw && dest !== (p.pos - v + NSP) % NSP) return;
    UI.bstate = "moving"; renderCtrl();
    phonesSee("", { die: v, mv: { dir, n: v } });
    let pos = p.pos, steps = 0;
    const t = setInterval(() => {
      if (!UI.alive) { clearInterval(t); return; }
      pos = (pos + dir + NSP) % NSP; steps++;
      placeTokens(G.turn, pos); snd("step");
      if (steps >= v) { clearInterval(t); p.pos = pos; G.roll = 0; saveGame(); later(() => land(pos), 380); }
    }, 230);
  }
  function land(i) {
    const sp = SPACES[i], p = G.players[G.turn];
    if (sp.t === "roll") {
      snd("bonus"); toast("Roll again!");
      UI.bstate = "roll"; renderCtrl(); return;
    }
    const full = countPieces(p) >= needed(), cat = CATS[sp.c], forIt = sp.t === "piece" && (full || !p.pieces[cat.id]);
    G.landing = { piece: sp.t === "piece", fin: sp.t === "piece" && full };
    phonesSee("", { cat: cat.id, jewel: forIt, sub: G.landing.fin ? "Final question!" : forIt ? "For the jewel" : "" });
    if (forIt) { snd("slide"); G.pic = ((G.pic ?? luck(() => Math.floor(Math.random() * 4))) + 1) % MURALS.length; showPic(sp.c); } // the board makes way and a picture unfolds round the jewel
    later(() => { UI.bstate = "roll"; ask(cat.id); }, forIt ? 1750 : 600);
  }

  /** The picture for a jewel question. It comes off its spot on the board; still: already there (a game picked up again). */
  function showPic(k, still) {
    const t = $(".ny-table"), from = $(`.ny-spot[data-c="${CATS[k].id}"]`);
    pic?.drop(); pic = mural(t, MURALS[(G.pic || 0) % MURALS.length], k, { from, still });
    t.classList.add("jq");
  }

  /* Question */
  function ask(catId) {
    const p = G.players[G.turn], L = G.landing || {}, fin = !!L.fin;
    const q = luck(() => pickQuestion(catId));
    if (!q) { toast("No questions left in that category"); renderBoard(); return; }
    const answers = luck(() => shuffle(q.a));
    UI.q = { q, cat: catId, answers, correct: answers.indexOf(q.a[0]), picked: -1, done: false, fin, piece: !!L.piece && !fin && !p.pieces[catId] };
    renderQuestion();
  }
  /** The top of the question: the player's arch, what is going on, and the clock. */
  const qHead = (small, large) => `<div class="ny-arch in">${archHtml(pchipSvg(G.players[G.turn]))}</div><div class="ny-title"><span>${esc(small)}</span><b class="${large.length > 8 ? "long" : ""}">${esc(large)}</b></div>`;
  /** The same for a jewel question: one line under the picture. */
  const jHead = (small, large) => `<span>${esc(small)}</span><i>\u25C6</i><b>${esc(large)}</b>`;
  const CLOCK = '<div class="ny-clock" id="fr-timer"><svg viewBox="0 0 120 120"><circle cx="60" cy="60" r="52"/><circle class="t" cx="60" cy="60" r="52" pathLength="1"/></svg><b id="fr-left"></b></div>';
  function renderQuestion() {
    UI.screen = "question";
    const Q = UI.q, q = Q.q, cat = catById(Q.cat), p = G.players[G.turn], cpu = isCpu(p) && !Q.done;
    const small = Q.fin ? `The final question, ${p.name}` : Q.piece ? `For the jewel, ${p.name}` : `${poss(p.name)} question`;
    const forIt = Q.fin || Q.piece, k = CATS.indexOf(cat);
    if (forIt) table(`<div class="ny-q ny-jq fr-q${cpu ? " fr-cpu" : ""}"><div class="ny-jh" id="fr-qh">${jHead(small, cat.short)}</div><div id="fr-mark">${G.opts.timer && !cpu ? CLOCK : ""}</div><p class="ny-qt${q.q.length > 58 ? " two" : ""}${q.q.length > 104 ? " long" : ""}">${esc(q.q)}</p><div class="ny-answers">` +
      Q.answers.map((a, i) => `<button type="button" class="ny-ans fr-ans${a.length > 24 ? " long" : ""}" data-f data-a="ans" data-i="${i}">${answerHtml(i, esc(a))}</button>`).join("") + `</div><div id="fr-after"></div></div>`, "asking jq");
    else table(`<div class="ny-q fr-q${cpu ? " fr-cpu" : ""}"><div class="ny-qhead"><div class="ny-qh" id="fr-qh">${qHead(small, cat.short)}</div><div id="fr-mark">${G.opts.timer && !cpu ? CLOCK : ""}</div></div>` +
      `<p class="ny-qt${q.q.length > 95 ? " long" : ""}">${esc(q.q)}</p><div class="ny-answers">` +
      Q.answers.map((a, i) => `<button type="button" class="ny-ans fr-ans${a.length > 30 ? " long" : ""}" data-f data-a="ans" data-i="${i}">${answerHtml(i, esc(a))}</button>`).join("") + `</div><div id="fr-after"></div></div>`, "asking");
    classes();
    board.light(); board.fill((id) => !!p.pieces[id]);
    if (forIt) { if (!pic) showPic(k, true); } else if (pic) { pic.drop(); pic = null; }
    phoneCancel();
    phonesSee(`${p.name} is answering`, { cat: cat.id, jewel: Q.fin || Q.piece }, p.remote ? p : null);
    if (net && !Q.done) decide(G.opts.timer * 1000 + 3000, 2200 + Math.random() * 1800, cpuPick, (i, late) => answer(late || !Number.isInteger(i) || i < -1 || i >= Q.answers.length ? -1 : i));
    if (cpu) { if (!net) cpuLater(() => { if (UI.q && !UI.q.done) answer(cpuPick()); }, 2200 + Math.random() * 1800); return; }
    focusFirst(".fr-ans");
    startTimer();
    phoneAsk(p, "q", { small, cat: cat.id, jewel: Q.fin || Q.piece, pic: G.pic || 0, q: q.q, options: Q.answers, ...(G.opts.timer ? { ms: G.opts.timer * 1000 } : {}) }, (val) => { const i = Q.answers.indexOf(val); press(i, () => answer(i)); });
  }
  function startTimer() {
    stopTimer();
    if (!G.opts.timer) return;
    const total = G.opts.timer * 1000, t0 = Date.now();
    let last = -1;
    UI.timer = setInterval(() => {
      const left = Math.max(0, total - (Date.now() - t0));
      const ring = $("#fr-timer .t"), lbl = $("#fr-left");
      if (ring) ring.style.strokeDashoffset = 1 - left / total;
      const secs = Math.ceil(left / 1000);
      if (secs !== last) {
        last = secs; if (lbl) lbl.textContent = secs; if (secs <= 5 && secs > 0) { snd("clock"); const tm = $("#fr-timer"); if (tm) tm.classList.add("low"); }
      }
      if (left <= 0) { stopTimer(); press(-1, () => answer(-1)); }
    }, 100);
  }
  function stopTimer() { if (UI.timer) { clearInterval(UI.timer); UI.timer = null; } }

  function answer(i) {
    const Q = UI.q;
    if (!Q || Q.done || UI.screen !== "question") return;
    stopTimer(); phoneCancel();
    Q.done = true; Q.picked = i;
    const right = i === Q.correct, p = G.players[G.turn], cat = catById(Q.cat);
    G.used[Q.q.id] = 1; markSeen(Q.q.id);
    el.querySelectorAll(".fr-ans").forEach((b, k) => {
      const ok = k === Q.correct, bad = k === i && !ok;
      b.classList.add(ok ? "ok" : bad ? "bad" : "dim"); b.disabled = true;
      if (ok || bad) b.querySelector(".r").innerHTML = ok ? TICK : CROSS;
    });
    $(".fr-q")?.classList.add("fr-done", right ? "hit" : "miss");
    let title, sub = "", nxt;
    if (right) {
      p.score = (p.score || 0) + 10;
      if (Q.fin) { if (!p.fins && (!net || p.np === net.me)) earn("reel", p); G.winner = G.turn; p.score += 200; title = `Correct! ${p.name} wins the game!`; nxt = "win"; }
      else if (Q.piece) {
        p.pieces[Q.cat] = 1; p.score += 50; UI.won = Q.cat; Q.full = countPieces(p) === needed();
        title = `Correct! ${p.name} wins the ${cat.name} jewel.`;
        sub = countPieces(p) >= needed() ? "That's all the jewels. Land on any jewel for the final question. Roll again." : "Roll again.";
        nxt = "again";
      } else { title = "Correct!"; sub = "Roll again."; nxt = "again"; }
    } else {
      title = i < 0 ? "Time's up." : "Not quite.";
      sub = `The answer was ${Q.answers[Q.correct]}.`;
      nxt = "pass"; if (Q.fin) p.fins = 1;
    }
    Q.next = nxt;
    const following = G.players[(G.turn + 1) % G.players.length];
    const nextLabel = nxt === "win" ? "See the results" : nxt === "again" ? "Roll again" : `${poss(following.name)} go`;
    const said = i < 0 ? "Time ran out" : right ? `${p.name} got it` : `${p.name} said ${Q.answers[i]}`;
    const jewel = right && Q.piece;
    const top = Q.piece || Q.fin ? jHead : qHead;
    $("#fr-qh").innerHTML = right ? top(Q.fin ? `${p.name} wins the game` : jewel ? `${p.name} wins the jewel` : `Well done, ${p.name}`, "Correct") : top(i < 0 ? `Too slow, ${p.name}` : `Bad luck, ${p.name}`, i < 0 ? "Time\u2019s up" : "Not quite");
    $("#fr-mark").innerHTML = `<div class="ny-mark ${right ? "ok" : "bad"}">${right ? TICK : CROSS}</div>`;
    pic?.done(right);
    const full = jewel && countPieces(p) >= needed() ? `<p class="ny-full">That\u2019s every jewel ${needed() < CATS.length ? "you need" : "won"}. Land on any jewel for the final question.</p>` : "";
    if (!net || p.np === net.me) $("#fr-after").innerHTML = `<button type="button" class="ny-pill next" data-f data-a="next" id="fr-next">${pillHtml(nxt === "pass" ? pchipSvg(following) : nxt === "again" ? diePic() : pchipSvg(p), esc(nextLabel))}</button>`;
    // A moment later the other answers make room for the fact.
    later(() => { if (UI.q !== Q || UI.screen !== "question") return; $(".fr-q").classList.add("fr-told"); $(".ny-answers").insertAdjacentHTML("beforeend", full + (Q.q.why ? `<div class="ny-fact"><b>Did you know?</b><p${Q.q.why.length > 190 ? ' class="long"' : ""}>${esc(Q.q.why)}</p></div>` : "")); }, 1500);
    // the celebrations
    const loud = soundOn() && globalSound(), star = { color: chipCol(p), icon: tokenAt(p) };
    if (jewel) { snd("perfect"); later(() => snd("crowd"), 500); }
    else if (right && nxt !== "win") { snd("right"); answerPic(true, { line: `Correct, ${p.name}. Roll again` }); }
    else if (!right) { snd(i < 0 ? "timeup" : "wrong"); const ans = Q.answers[Q.correct]; answerPic(false, { line: ans.length > 34 ? `Bad luck, ${p.name}` : `The answer was ${ans}`, timeout: i < 0 }); }
    if (nxt === "win") fx.finale({ sound: loud });
    saveGame();
    if (net) decide(20_000, 4800, () => 1, () => { if (UI.q === Q) next(); });
    if (net && isCpu(p)) { /* it goes on by itself */ }
    else if (isCpu(p) && nxt !== "win") cpuLater(() => { if (UI.q === Q) next(); }, 4800);
    else phoneAsk(p, "res", { ok: right, ans: Q.answers[Q.correct], said, q: Q.q.q, title: right ? title : "", sub: right ? sub : "", next: nextLabel }, () => press(1, () => { if (UI.q === Q) next(); }));
    phonesSee(said, null, p.remote ? p : null);
    setTimeout(() => focusFirst("#fr-next"), 30);
  }
  function next() {
    const Q = UI.q;
    phoneCancel();
    if (!Q) return renderBoard();
    if (Q.next === "win") {
      if (Q.bigDone) return;
      Q.bigDone = true;
      return renderWin();
    }
    if (Q.next === "pass") {
      G.turn = (G.turn + 1) % G.players.length;
      if (G.turn === 0) G.round++;
    }
    UI.q = null; UI.autoRoll = Q.next === "again" ? (Q.piece ? 1700 : 650) : 0; // "Roll again" rolls: no second press on the board (Kevin 2026-12-30)
    // Now and then a scene from the hotel between the question and the board (lib/reelscenes.js)
    const kind = Q.next === "pass" ? (Q.picked < 0 ? "late" : "wrong") : !Q.piece ? "right" : Q.full ? "all" : "jewel";
    const id = luck(() => pickScene(kind, (G.scenes ||= { used: {} })));
    saveGame();
    if (id) scene(id); else renderBoard();
  }
  function scene(id) {
    const g = G; UI.screen = "scene";
    if (phonesOn()) for (const p of G.players) if (p.remote) party.room.to(p.id, { t: "wait", text: "Look up at the TV!" });
    cutScene(id, { sound: soundOn(), behind: () => { if (UI.alive && G === g && UI.screen === "scene") renderBoard(); } });
  }

  /* Winner */
  function renderWin() {
    lsSet(LS_KEY, null); net?.close();
    const w = G.players[G.winner];
    if (w.cpu) return renderCash(w);
    // The winner's own picture (lib/reelscenes.js), then the scores. Not when the computer wins.
    music(); music = () => {}; UI.screen = "film"; body.innerHTML = "";
    if (phonesOn()) for (const p of G.players) if (p.remote) party.room.to(p.id, { t: "wait", text: "Look up at the TV!" });
    hotelWin({ name: w.name, color: chipCol(w), icon: tokenAt(w), sound: soundOn() }).then((pic) => { if (UI.alive) renderCash(w); pic.off(); });
  }
  function renderCash(w) {
    UI.screen = "win";
    const order = G.players.slice().sort((a, b) => (a === w ? -1 : b === w ? 1 : countPieces(b) - countPieces(a) || (b.score || 0) - (a.score || 0)));
    paint(shell(game.name, '<div class="fr-cash fr-win"></div>'));
    const cp = order.map((p) => ({ name: p.name, color: chipCol(p), icon: tokenAt(p), score: p.score || 0, src: p }));
    const btns = document.createElement("div"); btns.className = "es-btns";
    btns.innerHTML = '<button type="button" class="btn cs-again" data-f data-a="again" id="fr-again" aria-label="Play again" title="Play again">' + AGAIN_ICON + '</button><button type="button" class="btn secondary" data-f data-a="setup">Change players</button><button type="button" class="btn secondary" data-f data-a="close">All games</button>';
    const side = document.createElement("aside"); side.className = "es-hs";
    side.innerHTML = '<h2>High scores</h2><div id="fr-hs"><p class="explain">Saving scores…</p></div>';
    $(".fr-cash").replaceChildren(endPage(game.id, cp, 1, { side, foot: btns }));
    const end = $(".fr-cash .cashier"); if (soundOn()) payoutSound(end, cashierMusic(game.id, end));
    focusFirst("#fr-again");
    const mine = net && G.players.find((p) => p.np === net.me); // online only your own score goes on the board
    trophyMoment({ game: game.id, players: G.players, winners: [w], against: !!net || G.players.some((p) => p.cpu), me: mine });
    // Scores go on the online board (computer players don't count).
    const humans = mine ? [mine] : G.players.filter((p) => !p.cpu);
    const mode = mine || humans.length > 1 || humans.some((p) => p.remote) ? "party" : "solo";
    const top = humans.reduce((m, p) => Math.max(m, p.score || 0), 0);
    recordScore(game.id, top);
    (async () => {
      let last = null;
      for (const p of humans) if ((p.score || 0) > 0) last = await submitScore(game.id, p.name, p.score, mode);
      for (const p of humans) if (p.remote && phonesOn()) party.room.to(p.id, { t: "done", game: game.name, score: p.score || 0, place: order.indexOf(p) + 1, of: order.length, id: game.id, won: p === w, title: p === w ? ownTitle(game.id) : "" });
      const b = last || (await getBoard(game.id));
      const box = $("#fr-hs");
      if (box) box.replaceChildren(boardTable(b, { limit: 5, highlight: { name: w.cpu || mine ? humans[0].name : w.name, score: w.cpu || mine ? humans[0].score : w.score } }));
    })();
  }

  /* ---------- computer player ---------- */
  function cpuLater(fn, ms) {
    const g = G, tok = ++UI.cpuTok;
    later(() => { if (G !== g || UI.cpuTok !== tok || !cpuNow() || (UI.screen !== "board" && UI.screen !== "question")) return; fn(); }, ms);
  }
  function cpuWay() {
    const p = G.players[G.turn], v = G.roll, opts = [(p.pos + v) % NSP, (p.pos - v + NSP) % NSP], full = countPieces(p) >= needed();
    let best = opts[0], bs = -1;
    for (const o of opts) {
      const sp = SPACES[o]; let s = Math.random() * 10;
      if (sp.t === "piece") s += full ? 100 : !p.pieces[CATS[sp.c].id] ? 80 : 25; else if (sp.t === "roll") s += 50; else s += 30;
      if (s > bs) { bs = s; best = o; }
    }
    return best;
  }
  function cpuPick() {
    const Q = UI.q;
    const d = Q.q.d || 2;
    let hit = d <= 1 ? 0.78 : d === 2 ? 0.62 : 0.45;
    if (Q.fin) hit -= 0.08;
    if (net) hit += ((G.players[G.turn].np.skill ?? .5) - .5) * .4; // the regulars aren't all as clever
    let pick = Q.correct;
    if (Math.random() > hit) { const w = Q.answers.map((_, i) => i).filter((i) => i !== Q.correct); pick = w[Math.floor(Math.random() * w.length)]; }
    return pick;
  }
  /** Play, on your own: find three people first (lib/findplayers.js). */
  async function search() {
    const S = UI.setup, p = S.players[0], box = $(".fr-lobby .lsub"); if (UI.finding || !box) return; UI.finding = true; UI.edit = -1;
    const got = await seat.find(box, { name: (p.name || "").trim(), icon: tokenAt(p) }); UI.finding = false; if (!UI.alive) return;
    if (!got) { renderSetup(); focusFirst('[data-a="start"]'); return; }
    const table = seat.sit(gamePlayers); if (!table.on) return startGame(); // somebody else joined this room meanwhile
    net = table; hand = 0; lsSet(LS_KEY, null); lsSet(LS_SETUP, S);
    // the options come from the first seat at the table, and nobody can take for ever
    const { vals } = await net.step("options", { len: S.opts.len, timer: +S.opts.timer, diff: S.opts.diff, kid: !!p.kid }); if (!UI.alive) return;
    const first = net.players.map((x) => vals[x.seat]).find((v) => v && typeof v === "object") || S.opts, ok = (v, list, or) => (list.includes(v) ? v : or);
    const players = net.players.map((np, i) => ({ np, id: np.id, name: np.name, color: 0, seat: np.color, tok: np.icon, kid: !!vals[i]?.kid, remote: np.remote, pieces: {}, score: 0, pos: (i * 7) % NSP, get cpu() { return np.cpu; }, get away() { return np.away; } }));
    G = { players, opts: { len: ok(first.len, ["quick", "classic"], "classic"), timer: ok(first.timer, [20, 30], 20), diff: ok(first.diff, ["easy", "medium", "hard"], "medium"), sound: !!S.opts.sound }, turn: luck(() => Math.floor(Math.random() * players.length)), round: 1, used: {}, roll: 0, lastDie: 5, winner: null };
    UI.bstate = "roll"; UI.q = null; UI.won = null; introShown = !(await net.film(!introShown)); if (UI.alive) opening();
  }
  function startGame() {
    net = null;
    const S = UI.setup;
    lsSet(LS_SETUP, S);
    const live = new Set(online().map((o) => o.pid));
    const players = S.players.map((sp, i) => ({
      id: sp.pid || "local" + i, name: (sp.name || "").trim() || `Player ${i + 1}`, color: sp.color, seat: sp.pid && live.has(sp.pid) ? sp.seat : undefined, tok: tokenAt(sp), kid: !!sp.kid,
      remote: !!(sp.pid && live.has(sp.pid)), pieces: {}, score: 0, pos: ((i % 6) * 7 + 3 * Math.floor(i / 6)) % NSP,
    }));
    G = { players, opts: { len: S.opts.len, timer: +S.opts.timer, diff: S.opts.diff, sound: !!S.opts.sound }, turn: 0, round: 1, used: {}, roll: 0, lastDie: 5, winner: null };
    UI.bstate = "roll"; UI.q = null;
    saveGame(); opening();
  }
  /** The hotel's film the first time, then the board. */
  function opening() {
    const players = G.players, g = G, open = () => {
      if (!UI.alive || G !== g) return;
      gameMusic(); warmScenes(); warmAnswers();
      curtain({ show: `<img class="curtain-logo" src="${game.logo}" alt=""><div class="curtain-sub">Let's play!</div>`, during: async () => { if (net) await net.step("ready", null, 75_000); if (UI.alive && G === g) renderBoard(); } });
    };
    // The hotel explains the game (lib/reelscenes.js), on the phones too. `?nobrief` in the address skips it, for the tests.
    if (introShown || new URLSearchParams(location.search).has("nobrief")) return open();
    introShown = true;
    UI.screen = "film";
    const people = players.filter((p) => !isCpu(p)), solo = people.length === 1;
    const phones = (until, go) => { if (!isParty(people)) return false; collect(people, { t: "brief", game: game.id, solo }, { until, onAnswer: go }); until.then(() => { if (UI.alive) phoneWait("Here we go! Eyes on the TV."); }); return true; };
    curtain({ show: `<img class="curtain-logo" src="${game.logo}" alt="">`, during: () => {
      if (!UI.alive || G !== g) return;
      body.innerHTML = ""; // the lounge music plays for as long as a lobby is on the page
      hotelIntro({ need: needed(), all: CATS.length, sound: soundOn(), phones, limit: net ? 45_000 : 0 }).then(open);
    } });
  }
  function resume() {
    net = null;
    // Phones may have come and gone since the game was saved: anyone not connected now plays with the remote.
    const live = new Set(online().map((o) => o.pid));
    for (const p of G.players) p.remote = !p.cpu && live.has(p.id);
    gameMusic();
    if (UI.q && !UI.q.done) renderQuestion();
    else if (UI.q && UI.q.done) { const Q = UI.q; Q.done = false; renderQuestion(); answer(Q.picked); }
    else renderBoard();
  }

  /* ---------- input ---------- */
  const timeouts = new Set();
  function later(fn, ms) { const t = setTimeout(() => { timeouts.delete(t); if (UI.alive) fn(); }, ms); timeouts.add(t); return t; }

  function onClick(e) {
    const t = e.target.closest ? e.target.closest("[data-a]") : null;
    if (!t || !el.contains(t)) return;
    const a = t.getAttribute("data-a"), i = +t.getAttribute("data-i"), S = UI.setup;
    if (a === "close") { location.hash = "#/"; }
    else if (a === "menu") { stopTimer(); phoneCancel(); UI.edit = -1; renderSetup(); focusFirst('[data-a="resume"]'); }
    else if (a === "add") {
      if (S.players.length >= MAX_PLAYERS) return;
      const usedC = new Set(S.players.map((p) => p.color)); let c = 0; while (usedC.has(c) && c < COLORS.length - 1) c++;
      const usedT = new Set(S.players.map(tokenAt)); const tok = (TOKENS.find((x) => !usedT.has(x.id)) || TOKENS[0]).id;
      S.players.push({ name: `Player ${S.players.length + 1}`, color: c, tok, kid: false });
      lsSet(LS_SETUP, S); setupEdit(S.players.length - 1, ".fr-prow.editing .fr-name");
    }
    else if (a === "rm") { S.players.splice(i, 1); lsSet(LS_SETUP, S); UI.edit = -1; renderSetup(); focusFirst(`[data-row="${Math.min(i, S.players.length - 1)}"]`); }
    else if (a === "pedit") setupEdit(i);
    else if (a === "pdone") { UI.edit = -1; renderSetup(); focusFirst(`[data-row="${i}"]`); }
    else if (a === "kid") { S.players[i].kid = t.getAttribute("data-v") === "1"; lsSet(LS_SETUP, S); setupEdit(i, `[data-a="kid"][data-i="${i}"][data-v="${t.getAttribute("data-v")}"]`); }
    else if (a === "opt") {
      const key = t.getAttribute("data-k"), v = t.getAttribute("data-v");
      S.opts[key] = key === "timer" ? +v : key === "sound" ? v === "1" : v;
      lsSet(LS_SETUP, S); renderSetup(); focusFirst(`[data-a="opt"][data-k="${key}"][data-v="${v}"]`);
    }
    else if (a === "howto") { // the same page as every other game's "?"
      const lobby = el.querySelector(".fr-lobby"), q = (html) => { const t = document.createElement("template"); t.innerHTML = html; return t.content.firstElementChild; };
      const back = q('<button type="button" class="lobby-howto lobby-back-i" aria-label="Back" title="Back"><svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg></button>');
      const resumable = G && G.winner == null, page = howToPage(game, RULES, HOWTO[game.id], { facts: null, logo: q(lobbyLogo(game.logo, game.name)), back, start: q(`<button type="button" class="lobby-start" data-f data-a="${resumable ? "resume" : "start"}">${resumable ? "Resume" : "Start"}</button>`) });
      back.onclick = () => { page.remove(); lobby.hidden = false; };
      lobby.hidden = true; lobby.after(page);
    }
    else if (a === "start") { if (S.players.length > 1) startGame(); else search(); }
    else if (a === "resume") resume();
    else if (a === "roll") { if (!cpuNow()) press(1, roll); }
    else if (a === "go" || a === "go-sp") { if (!cpuNow()) press(i, () => go(i)); }
    else if (a === "tok") renderPicker(i);
    else if (a === "pickTok") { S.players[i].tok = t.getAttribute("data-t"); lsSet(LS_SETUP, S); setupEdit(i, `[data-a="tok"][data-i="${i}"]`); }
    else if (a === "pickBack") setupEdit(UI.edit, '[data-a="tok"]');
    else if (a === "ans") { if (!cpuNow()) press(i, () => answer(i)); }
    else if (a === "next") press(1, next);
    else if (a === "again") {
      UI.setup = { ...UI.setup, players: G.players.filter((p) => (net ? p.np === net.me : !p.cpu)).map((p) => ({ name: p.name, color: p.color, seat: net && !p.remote ? undefined : p.seat, tok: p.tok, kid: !!p.kid, pid: p.remote ? p.id : undefined })),
        opts: { ...G.opts, sound: true } };
      soundBack(); if (UI.setup.players.length > 1) startGame(); else { net = null; G = null; UI.edit = -1; renderSetup(); search(); }
    }
    else if (a === "setup") { G = null; net = null; UI.edit = -1; UI.setup = null; UI.setup = defaultSetup(); soundBack(); renderSetup(); focusFirst('[data-a="start"]'); }
  }
  function visibleFocusables() {
    if (UI.finding) return [...el.querySelectorAll(".fp button:not(:disabled)")];
    let r = el;
    if (UI.screen === "setup" && UI.edit >= 0) r = el.querySelector(".fr-prow.editing") || el;
    return [...r.querySelectorAll("[data-f]")].filter((x) => { const b = x.getBoundingClientRect(); return b.width > 0 && b.height > 0 && !x.disabled; });
  }
  function moveFocus(dir) {
    const items = visibleFocusables(), cur = document.activeElement;
    if (!items.length) return;
    if (!items.includes(cur)) { items[0].focus(); return; }
    const a = cur.getBoundingClientRect(), ax = a.left + a.width / 2, ay = a.top + a.height / 2;
    let best = null, bd = 1e9;
    for (const it of items) {
      if (it === cur) continue;
      const r = it.getBoundingClientRect(), dx = r.left + r.width / 2 - ax, dy = r.top + r.height / 2 - ay;
      let main, side;
      if (dir === "ArrowRight") { if (r.left < a.right - 4 && dx <= 4) continue; main = dx; side = dy; }
      else if (dir === "ArrowLeft") { if (r.right > a.left + 4 && dx >= -4) continue; main = -dx; side = dy; }
      else if (dir === "ArrowDown") { if (r.top < a.bottom - 4 && dy <= 4) continue; main = dy; side = dx; }
      else { if (r.bottom > a.top + 4 && dy >= -4) continue; main = -dy; side = dx; }
      if (main <= 0) continue;
      const d = main + Math.abs(side) * 2.2;
      if (d < bd) { bd = d; best = it; }
    }
    if (best) { best.focus(); const rb = best.getBoundingClientRect(); if (rb.top < 0 || rb.bottom > innerHeight) best.scrollIntoView({ block: "center" }); }
  }
  function onKey(e) {
    if (!UI.alive || !document.body.contains(el)) return;
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target, typing = t && t.tagName === "INPUT" && !t.readOnly;
    if (e.key.startsWith("Arrow")) {
      if (typing && (e.key === "ArrowLeft" || e.key === "ArrowRight")) return;
      e.preventDefault(); moveFocus(e.key); return;
    }
    if ((e.key === "Enter" || e.key === " ") && t && t.getAttribute && t.getAttribute("role") === "button") { e.preventDefault(); t.click(); return; }
    if (e.key === "Enter" && typing) { e.preventDefault(); t.blur(); UI.edit = -1; renderSetup(); focusFirst(`[data-row="${t.getAttribute("data-i")}"]`); return; }
    if (UI.screen === "question" && UI.q && !UI.q.done && !typing && !cpuNow()) {
      const k = e.key.toLowerCase(), n = "1234".indexOf(k) >= 0 ? +k - 1 : "abcd".indexOf(k);
      if (n >= 0 && n < UI.q.answers.length) { e.preventDefault(); press(n, () => answer(n)); }
    }
  }
  el.addEventListener("click", onClick);
  window.addEventListener("keydown", onKey, true);
  el.addEventListener("input", (e) => {
    const t = e.target;
    if (t && t.classList.contains("fr-name") && !t.readOnly) { UI.setup.players[+t.getAttribute("data-i")].name = t.value; lsSet(LS_SETUP, UI.setup); }
  });
  // Phones joining or leaving while players are being picked.
  const onRoster = () => { if (UI.screen === "setup" && UI.edit < 0 && !UI.finding) { UI.setup = defaultSetup(); renderSetup(); focusFirst('[data-a="start"]'); } };
  const watchRoom = () => { if (party.room && !party.room._frWatch) { party.room._frWatch = true; party.room.addEventListener("roster", (e) => UI.alive && onRoster(e)); } };
  watchRoom();
  window.addEventListener("party:change", watchRoom);

  window.addEventListener("gamesroom:leave", () => {
    UI.alive = false;
    stopTimer(); phoneCancel();
    window.removeEventListener("keydown", onKey, true);
    timeouts.forEach(clearTimeout);
    if (party.room) party.room._frWatch = false;
    window.removeEventListener("party:change", watchRoom);
    document.documentElement.classList.remove("fr-open", "fr-play");
  }, { once: true });

  /* ---------- open ---------- */
  UI.setup = defaultSetup();
  renderSetup();
  focusFirst(G ? '[data-a="resume"]' : '[data-a="start"]');
}
