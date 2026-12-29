// Shared screens used by every game: header/HUD, intro with subject picker, results, multiple choice.
import { h, shuffle, recordScore, getPref, setPref, clock } from "./util.js";
import { answerChip } from "./chips.js";
import { railHud, railNext } from "./rail.js";
import { applyReveal } from "./reveal.js";
import { lookOf } from "./looks.js";
import { SUBJECTS, subjectBadge, subjectChipSvg } from "../data/subjects.js";
import { curtain } from "./curtain.js";
import { badge } from "./players.js";
import { cashierPage, AGAIN_ICON } from "./cashier.js";
import { endPage, hasSet, ownTitle } from "./endpage.js";
import { play, payoutSound, momentOver, soundBack } from "./fx.js";
import { cashierMusic, songEnd } from "./music.js";
import { playersBadge } from "./badges.js";
import { curtainLogo, lobbyLogo } from "./logofx.js";
import { HOWTO, CONTROLS } from "../data/howto.js";
import { getBoard, submitScore, qualifies, boardTable, lastName, rememberName } from "./scores.js";
import { party, gamePlayers, isParty, phoneWait, phoneTell, standings, joinHost } from "./party.js";
import { navView, navSel, navBar } from "./remote.js";
import { warmBrief } from "./brief.js";
import { gameOver } from "./trophies.js";
import { HUBS } from "../games/hubs.js";

const htmlEl = (html) => { const t = document.createElement("template"); t.innerHTML = html; return t.content.firstElementChild; };

/** Round X button back to all games, like The Collection's. */
export function backButton() {
  const a = h("a", { class: "back", href: "#/", "aria-label": "All games", title: "All games" });
  a.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>';
  return a;
}

/** Builds the game frame. Returns { body, hud(name, value, hot) , clearHud() }. */
export function shell(root, game) {
  root.replaceChildren();
  const hud = h("div", { class: "hud" });
  const body = h("div");
  root.append(
    h("div", { class: "game-head" },
      h("h2", {}, game.name),
      hud),
    body);
  railHud(hud); // wide screens: Round / Score sit on the table rail along the bottom
  const pills = {};
  return {
    body,
    hud(name, value, hot = false) {
      if (!pills[name]) { pills[name] = h("span", { class: "pill" }); hud.append(pills[name]); }
      pills[name].replaceChildren(h("small", {}, name), h("b", {}, value instanceof Node ? value : String(value)));
      pills[name].classList.toggle("hot", hot);
    },
    clearHud() { hud.replaceChildren(); for (const k in pills) delete pills[k]; },
  };
}

/** Intro panel. subjects: true to show the subject picker. Resolves with the chosen subject id. */
// A subject as a poker chip: the subject's colour, white edge spots, its icon in the middle.
function subjectChip(id) {
  const el = h("span", { class: "schip-art", "aria-hidden": "true" });
  el.innerHTML = subjectChipSvg(id);
  return el;
}

/**
 * The game lobby (Kevin 2026-12-05, "printed boxes" on the felt): the logo with the one-line summary and
 * how to play beside it, the subject chips and Start below, high scores and players on the right.
 */
// find(box): games played online (lib/findplayers.js). The button says PLAY, and pressing it looks for people first; false = they changed their mind.
export function intro(body, game, { rules = [], subjects = false, extra = null, ready = "Ready?", resume = null, find = null } = {}) {
  warmBrief(game.id); // the page that explains the game comes up as soon as the lobby and the film are over
  return new Promise((resolve) => {
    let chosen = getPref("subject:" + game.id, "mixed");
    if (!SUBJECTS.some((s) => s.id === chosen)) chosen = "mixed";
    const chips = subjects
      ? h("div", { class: "subject-row", role: "group", "aria-label": "Subject" },
          SUBJECTS.map((s) => {
            const b = h("button", { class: "subj-pick", "aria-pressed": String(s.id === chosen), "aria-label": s.name, onclick: () => {
              chosen = s.id;
              navSel(chosen);
              chips.querySelectorAll(".subj-pick").forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
            } }, subjectChip(s.id), h("span", { class: "schip-name", "aria-hidden": "true" }, s.name));
            return b;
          }))
      : null;
    const board = h("div", { class: "explain" }, "Loading high scores…");
    getBoard(game.id).then((b) => board.replaceWith(boardTable(b, { limit: 5 })));
    const who = gamePlayers();
    const info = HOWTO[game.id] || {};
    // Kevin 2026-12-07: the high scores box holds only the scores. Phones that join drop in as chips along the bottom
    // (the menu's chip row, lib/table.js playerChips), and "Play together" sits beside the room button in the header.
    const aside = h("aside", { class: "lbox lside" }, h("div", { class: "lbl" }, "🏆 High scores"), board);
    if (party.room) phoneWait(`${game.emoji} ${game.name} is about to start!`);
    // resume(yes): a single-player game is saved (lib/save.js). Kevin 2026-12-06: the gold bar then reads RESUME and a
    // small round restart icon beside it starts a new game.
    let went = false;
    const go = async (e, again) => {
      if (went) return;
      went = true;
      const btns = [...body.querySelectorAll(".lobby-start, .lobby-restart")];
      btns.forEach((b) => (b.disabled = true));
      if (find && (again || !resume)) { // a saved game carries on as it was
        if (page) closeHowTo();
        if (!(await find(grid.querySelector(".lsub")))) { went = false; btns.forEach((b) => (b.disabled = false)); if (grid.isConnected) { lobbyNav(); start.focus({ preventScroll: true }); } return; }
      }
      navView({ v: "tv", game: game.id, title: game.name, sub: "Here we go!" });
      if (resume) resume(!again);
      if (subjects) setPref("subject:" + game.id, chosen);
      songEnd();
      curtain({
        show: [game.logo ? curtainLogo(game.logo) : null,
          subjects ? subjectBadge(chosen) : h("div", { class: "curtain-sub" }, "Let's play!")],
        hold: 1800,
        during: () => { play("start"); resolve(chosen); },
      });
    };
    const startBtn = (label) => h("button", { class: "lobby-start", onclick: (e) => go(e, false) },
      h("i", { "aria-hidden": "true" }, "◆"), label, h("i", { "aria-hidden": "true" }, "◆"));
    const word = resume ? "Resume" : find ? "Play" : "Start", start = startBtn(word);
    start.autofocus = true;
    const restart = resume ? restartButton(() => go(null, true)) : null;
    const logo = () => (game.logo ? htmlEl(lobbyLogo(game.logo, game.name)) : h("h2", { class: "intro-title" }, game.name));
    const facts = () => lobbyFacts(game);
    const grid = h("div", { class: "intro-grid globby lobby3" + (subjects || extra ? "" : " nosubj") },
      h("div", { class: "lbox lhead" }, facts(), logo(), h("p", { class: "lead", "data-short": game.blurb }, info.about || game.blurb)),
      h("div", { class: "lbox lsub" },
        extra && !subjects ? null : h("div", { class: "lbl" }, subjects ? "Pick a subject" : ready),
        chips,
        extra,
        h("div", { class: "btn-row" }, start, restart, howToButton(() => openHowTo()))),
      aside);
    // The How to Play page (Kevin 2026-12-07): three boxes like the lobby. Back returns to the lobby as it was left.
    let page = null;
    const openHowTo = () => {
      // Kevin 2026-12-08: a round arrow button like the "?" one, on the left of Start
      const back = h("button", { class: "lobby-howto lobby-back-i", "aria-label": "Back", title: "Back", onclick: () => closeHowTo() });
      back.innerHTML = '<svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
      page = howToPage(game, rules, info, { facts: facts(), logo: logo(), back, start: startBtn(word) });
      grid.hidden = true;
      grid.after(page);
      page.querySelector(".lobby-start")?.focus();
    };
    const closeHowTo = () => { page?.remove(); page = null; grid.hidden = false; grid.querySelector(".lobby-howto")?.focus(); };
    body.replaceChildren(grid);
    // The host's phone mirrors the lobby: subject chips, START (or RESUME + restart) and How to play (lib/remote.js).
    const lobbyNav = () => navView({ v: "lobby", game: game.id, subjects: !!subjects, sel: chosen, resume: !!resume, extra: !!extra }, {
      subj: (m) => { const b = chips && chips.querySelector(`.subj-pick[aria-label="${CSS.escape(SUBJECTS.find((x) => x.id === m.id)?.name || "")}"]`); if (b) b.click(); },
      start: () => go(null, false),
      restart: () => { if (resume) go(null, true); },
      howto: () => (page ? closeHowTo() : openHowTo()),
      back: () => document.querySelector("a.hdr-close")?.click(),
    });
    lobbyNav();
  });
}

/** "BOARD GAME · 1–2 PLAYERS": the first part of the game's kind, then its player count. */
function lobbyFacts(game) {
  const kind = String(game.kind || "").split(" · ")[0];
  const n = game.players || "1–8";
  return h("div", { class: "lfacts" }, kind ? h("span", {}, kind) : null, h("span", {}, n === "1" ? "1 player" : `${n} players`));
}

/** The round "?" button beside Start: opens the How to Play page. */
function howToButton(onclick) {
  return h("button", { type: "button", class: "lobby-howto", "aria-label": "How to play", title: "How to play", onclick }, "?");
}

const ICON_TV = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="4" width="19" height="13" rx="1.8"/><path d="M8 21h8M12 17v4"/></svg>';
const ICON_PHONE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6.5" y="2.5" width="11" height="19" rx="2.2"/><path d="M10.5 18.5h3"/></svg>';

/** The How to Play page: logo + goal + Back/Start | numbered rules | controls + tips. */
export function howToPage(game, rules, info, { facts, logo, back, start }) {
  const ctl = CONTROLS[info.ctl] || CONTROLS.turn;
  const ico = (svg, label) => { const b = h("b", { class: "hico", role: "img", "aria-label": label }); b.innerHTML = svg; return b; };
  return h("div", { class: "intro-grid globby lobby3 howto" },
    h("div", { class: "lbox lhead" }, facts, logo,
      info.goal ? [h("div", { class: "lbl" }, "The goal"), h("p", { class: "lead" }, info.goal)] : h("p", { class: "lead" }, game.blurb),
      h("div", { class: "btn-row" }, back, start)),
    h("div", { class: "lbox lsub" }, h("div", { class: "lbl" }, "How to play"),
      h("ol", { class: "rules" }, (rules.length ? rules : [game.blurb]).map((r) => h("li", {}, r)))),
    h("div", { class: "lbox lside" }, h("div", { class: "lbl" }, "Controls"),
      h("div", { class: "hctl" }, ico(ICON_TV, "TV remote"), h("p", {}, ctl[0]), ico(ICON_PHONE, "Phone"), h("p", {}, ctl[1])),
      info.tips?.length ? [h("div", { class: "lbl htips-l" }, "Tips"), h("ul", { class: "htips" }, info.tips.map((t) => h("li", {}, t)))] : null));
}

/** The small round "start a new game" icon button that sits beside RESUME in a lobby (no word, just the arrow). */
export const RESTART_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1"/><path d="M3.5 3.5v5h5"/></svg>';
export function restartButton(onclick) {
  const b = h("button", { type: "button", class: "lobby-restart", "aria-label": "Start a new game", title: "Start a new game", onclick });
  b.innerHTML = RESTART_SVG;
  return b;
}

/** Result panel. Records the score and offers Play again. */
export function confetti() {
  const colors = ["--game-1", "--game-2", "--game-3", "--game-4", "--game-5", "--game-7"];
  const box = h("div", { class: "confetti", "aria-hidden": "true" },
    Array.from({ length: 80 }, () => h("i", { style: {
      left: Math.random() * 100 + "vw",
      background: `var(${colors[Math.floor(Math.random() * colors.length)]})`,
      animationDuration: 1.6 + Math.random() * 1.6 + "s",
      animationDelay: Math.random() * 0.4 + "s",
    } })));
  document.body.append(box);
  setTimeout(() => box.remove(), 4000);
}

/** The game is over: tell the vault, and hand over anything new (lib/trophies.js, lib/trophyaward.js). */
export async function trophyMoment(r) {
  const fresh = await gameOver(r);
  if (fresh.length) (await import("./trophyaward.js")).award(fresh);
}

/**
 * End-of-game screen for any number of players. Adds scores to the game's high score board:
 * party players go on automatically under their phone names; a solo player types a name if the score makes the board.
 * end = { winners, title } for a game with its own end-of-game set (lib/endpage.js): who won, when that isn't simply the top score.
 * online = the player at this screen, at a table with other homes: only their score goes on the board from here.
 * meter = { label, value, of }: a goal shown as a filling bar (Five Dice's top bonus).
 */
export function finish(body, game, players, { lines = [], meter = null, onAgain, end = {}, online = null } = {}) {
  const party_ = players.length > 1 || isParty(players), people = players.filter((p) => !p.cpu); // computer players (lib/rivals.js) stand on the page, never on the high score board
  const lone = !online && people.length === 1 && !people[0].remote; // one person at the TV types their own name in
  const top = Math.max(0, ...players.map((p) => p.score));
  const rec = recordScore(game.id, online ? online.score : lone ? people[0].score : Math.max(0, ...people.map((p) => p.score)));
  const boardBox = h("div", {}, h("p", { class: "explain" }, "Loading high scores…"));
  const nameBox = h("div");
  const ranked = players.slice().sort((a, b) => b.score - a.score);
  const own = hasSet(game.id), won = own ? end.winners || ranked.filter((p) => top > 0 && p.score === top) : [], shown = own ? [...ranked.filter((p) => won.includes(p)), ...ranked.filter((p) => !won.includes(p))] : ranked;

  // Kevin 2026-12-06: the Cashier end page (lib/cashier.js) for every game; all-time high scores printed on the right.
  const note = h("div", { class: "cs-note" });
  const again = onAgain && (() => { soundBack(); onAgain(); }); // a new game starts with sound (Kevin 2026-12-28)
  const btns = h("div", { class: "cs-btns" },
    h("button", { class: "btn cs-again", onclick: again, "aria-label": "Play again", title: "Play again", html: AGAIN_ICON }),
    h("a", { class: "btn secondary", href: "#/" }, "All games"));
  const news = h("div", { class: own ? "es-news" : "cs-news" });
  const side = own ? [news, h("aside", { class: "es-hs" }, h("h2", {}, "High scores"), boardBox, nameBox)] : h("aside", { class: "cs-side" }, h("div", { class: "cs-lbl" }, "High scores"), boardBox);
  if (own) btns.className = "es-btns";
  const page = own ? endPage(game.id, shown, won.length, { title: end.title, side, foot: btns }) : cashierPage(party_ ? ranked : [players[0]], { side, foot: [note, nameBox, btns] });
  if (!own) page.classList.add("cs-tidy"); // messages above, controls in one row below (css/navrail.css)
  if (party_) page.append(h("div", { class: "sr" }, standings(players)));
  if (own) page.append(h("div", { class: "sr" }, lines.map((l) => h("p", {}, l)))); // the picture tells it; the rest is only read out
  // Kevin 2026-12-24 (plain lines looked "a bit meh"): without a bottom rail the news is one gold plaque under the score, and a
  // solo player's name is typed straight into their row on the high score board.
  const plain = !own && document.body.classList.contains("nr-under");
  const plaque = (text) => news.replaceChildren(own ? text : h("div", { class: "cs-plaque" }, h("i", { "aria-hidden": "true" }, "★"), h("b", {}, text), h("i", { "aria-hidden": "true" }, "★")));
  const place = (rank) => (rank === 1 ? "New high score" : `Number ${rank} on the board`);
  if (!plain && !own) note.before(news);
  if (!plain && lone && rec.newBest && rec.games > 1) plaque("New personal best");
  if (plain && lone && rec.newBest && rec.games > 1) note.replaceChildren(h("span", {}, "New personal best"), h("b", {}, `${people[0].score} points`));
  if (meter) {
    const part = Math.min(1, meter.value / meter.of);
    note.append(h("div", { class: "cs-meter" + (part === 1 ? " full" : "") }, h("span", {}, meter.label),
      h("div", { class: "cs-track", "aria-hidden": "true" }, h("i", { style: { "--part": part } })), h("b", {}, part === 1 ? meter.won : `${meter.value} / ${meter.of}`)));
  }
  if (lines.length) note.append(...lines.map((l) => h("p", {}, l)));
  body.replaceChildren(page);
  payoutSound(page, cashierMusic(game.id, page));
  trophyMoment({ game: game.id, players, winners: end.draw ? [] : end.winners || (top > 0 ? players.filter((p) => p.score === top) : []), against: !!end.winners || players.some((p) => p.cpu), draw: !!end.draw, me: online });
  // The host's phone gets PLAY AGAIN and OTHER GAMES (back to this game's hub).
  const hub = HUBS.find((x) => (x.games || []).includes(game.id));
  const offBar = navBar([{ id: "again", label: "Play again" }, { id: "games", label: "Other games" }], (id) => {
    offBar();
    if (id === "again") { if (again) again(); else btns.querySelector(".cs-again")?.click(); }
    else location.hash = hub ? "#/hub/" + hub.id : "#/";
  });
  btns.querySelector(".btn").focus({ preventScroll: true });

  const limit = document.documentElement.classList.contains("lphone") ? 6 : 10, rows = own ? 5 : limit;
  const show = (b, highlight, entry) => boardBox.replaceChildren(
    entry ? boardEntry(b, rows, entry) : boardTable(b, { limit: rows, highlight }),
    h("p", { class: "explain small" }, b.online ? "Everyone who plays The Games Room." : "Saved on this device (offline)."));

  (async () => {
    if (!lone) {
      let last, winRes;
      const star = online || ranked.find((p) => !p.cpu); // whose place on the board is news here
      for (const p of players) {
        if (p.score > 0 && !p.cpu && (!online || p === online)) { last = await submitScore(game.id, p.name, p.score, "party"); if (p === star) winRes = last; }
        if (p.remote) phoneTell(p.id, { t: "done", game: game.name, score: p.score, place: own && won.includes(p) ? 1 : shown.indexOf(p) + 1, of: players.length, ...(own ? { id: game.id, ty: p.ty, won: won.includes(p), title: won.includes(p) ? ownTitle(game.id, end.title) : "" } : {}) });
      }
      if (star.score > 0 && rec.newBest) confetti();
      const placed = winRes && winRes.rank && winRes.rank <= 10;
      if (placed && !plain) plaque(`${star.name}: ${place(winRes.rank).toLowerCase()}`);
      if (placed && plain) note.replaceChildren(h("span", {}, "New high score"), h("b", {}, `${star.name} · #${winRes.rank} on the ${game.name} board`));
      show(last || (await getBoard(game.id)), last ? { name: star.name, score: star.score } : null);
      return;
    }
    const me = people[0];
    const board = await getBoard(game.id);
    show(board);
    if (!qualifies(board, me.score)) return;
    confetti();
    const input = h("input", { class: "name-input", maxlength: 16, value: lastName(), placeholder: "Your name", "aria-label": "Your name for the high score board" });
    const save = h("button", { class: "btn" }, "Save my score");
    const form = h("form", { class: "name-form", onsubmit: async (e) => {
      e.preventDefault();
      const name = input.value.trim();
      if (!name) { input.focus(); return; }
      save.disabled = true;
      rememberName(name);
      const r = await submitScore(game.id, name, me.score, "solo");
      if (!plain) { // saved: the plaque says where, and the row stays lit on the board (or is added under it)
        nameBox.replaceChildren();
        plaque(place(r.rank));
        show(r, { name, score: me.score });
        boardBox.querySelectorAll("tr").forEach((tr, i) => tr.classList.toggle("me", i === r.rank - 1)); // someone may share the name and score
        if (r.rank > rows) boardBox.querySelector("table")?.append(h("tr", { class: "me" }, h("td", { class: "rank" }, r.rank), h("td", {}, name), h("td", {}, me.score.toLocaleString())));
        btns.querySelector(".btn").focus({ preventScroll: true });
        return;
      }
      nameBox.replaceChildren(h("p", { class: "new-best" }, r.rank <= 10 ? `You're number ${r.rank} on the board!` : `Saved. You're number ${r.rank}.`));
      show(r, { name, score: me.score });
    } }, h("div", { class: "meta" }, "You made the high score board!"), h("div", { class: "name-row" }, input, save));
    if (plain) nameBox.replaceChildren(form);
    else {
      form.id = "cs-entry"; form.replaceChildren(); nameBox.replaceChildren(form); // the box and button sit in the board and belong to this form
      input.setAttribute("form", form.id); save.setAttribute("form", form.id);
      const rank = board.scores.filter((x) => x.score >= me.score).length + 1;
      plaque(rank === 1 ? "New high score" : "You made the board");
      show(board, null, { rank, score: me.score, input, save });
    }
    input.focus({ preventScroll: true });
  })();
}

/** The high score board with the player's own row opened up at their place: rank, name box, score, and Save under it. */
function boardEntry(board, limit, { rank, score, input, save }) {
  const t = board.scores.length ? boardTable(board, { limit }) : h("table", { class: "scoreboard hiscores" });
  const rows = [...t.querySelectorAll("tr")];
  const mine = h("tr", { class: "cs-mine" }, h("td", { colspan: 3 }, h("div", { class: "cs-slot" }, h("em", {}, rank), input, h("strong", {}, score.toLocaleString())), save));
  if (rank <= rows.length) rows[rank - 1].before(mine); else t.append(mine);
  rows.forEach((tr, i) => { if (i >= rank - 1) tr.querySelector(".rank").textContent = i + 2; });
  if (rows.length >= limit && rank <= limit) rows[rows.length - 1].remove(); // the last one drops off
  return t;
}

/** Single-player shorthand used by games that track one score. */
export function results(body, game, score, opts = {}) {
  const p = gamePlayers().find((x) => !x.remote) || { id: "me", name: lastName() || "You", score: 0 };
  p.score = score;
  finish(body, game, [p], opts);
}

/**
 * Shows one multiple-choice question. q = { q, a, w: [...], why? }.
 * Resolves with { correct, picked } after the player answers, or { correct:false, timeout:true } if stop() is called.
 */
export function askChoice(container, q, { meta = "", big = false, options } = {}) {
  let done = false;
  let resolveFn;
  const opts = options || shuffle([q.a, ...q.w]);
  const fb = h("div", { class: "feedback" });
  const buttons = opts.map((o, i) => {
    const b = h("button", { class: "answer", onclick: () => choose(o) }, big ? null : answerChip(i, "key"), h("span", { class: "label" }, o));
    b.dataset.value = o;
    return b;
  });
  // Keyboard: 1-4 or A-D picks an answer.
  const onKey = (e) => {
    if (done || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key.toLowerCase();
    const i = "1234".includes(k) && k ? Number(k) - 1 : "abcd".includes(k) && k ? "abcd".indexOf(k) : -1;
    if (i >= 0 && buttons[i]) { e.preventDefault(); choose(opts[i]); }
  };
  window.addEventListener("keydown", onKey);
  if (meta) container.append(h("div", { class: "meta" }, meta));
  container.append(
    h("p", { class: "question" }, q.q),
    h("div", { class: "answers" + (big ? " big" : "") }, buttons),
    fb);
  function reveal(picked) {
    window.removeEventListener("keydown", onKey);
    buttons.forEach((b) => {
      b.disabled = true;
      if (b.dataset.value === q.a) b.classList.add("correct");
      else if (b.dataset.value === picked) b.classList.add("wrong");
    });
  }
  function choose(o) {
    if (done) return;
    done = true;
    const correct = o === q.a;
    reveal(o);
    fb.className = "feedback " + (correct ? "good" : "bad");
    fb.textContent = correct ? "Correct!" : `The answer is ${q.a}.`;
    if (q.why) fb.append(h("div", { class: "explain" }, q.why));
    resolveFn({ correct, picked: o });
  }
  const promise = new Promise((r) => (resolveFn = r));
  promise.stop = () => {
    if (done) return;
    done = true;
    reveal(null);
    fb.className = "feedback bad";
    fb.textContent = `Time's up. The answer is ${q.a}.`;
    if (q.why) fb.append(h("div", { class: "explain" }, q.why));
    resolveFn({ correct: false, timeout: true });
  };
  return promise;
}

/** Waits for a "Next" click (or Enter). */
export function nextButton(container, label = "Next") {
  return new Promise((resolve_) => {
    const off = navBar([{ id: "next", label }], () => b.click());
    const resolve = () => { off(); resolve_(); };
    const b = h("button", { class: "btn", onclick: () => resolve() }, label);
    const row = h("div", { class: "btn-row" }, b);
    // On the answer reveal the Next button sits at the right end of the rail (or under the facts on a narrow screen).
    const rv = container.querySelector(".rv") || (container.querySelector("#lk") && container);
    if (rv) {
      const done = () => { if (row.parentElement?.classList.contains("grail-next")) row.remove(); resolve(); };
      b.onclick = done;
      if (!railNext(row)) rv.append(row);
      b.focus({ preventScroll: true });
      return;
    }
    // Kevin 2026-12-06: Next sits with the answers, on the same line as the "Correct!" note, not stranded below the picture.
    const fbs = container.querySelectorAll(".feedback"), fb = fbs[fbs.length - 1];
    if (fb && fb.parentElement) { const line = h("div", { class: "fb-next" }); fb.before(line); line.append(fb, row); }
    else container.append(row);
    b.focus({ preventScroll: true });
  });
}

/**
 * After each answer: hold on the reveal so the room can talk about it.
 * Solo: wait for Next (OK on the remote). Party: move on by itself after at least 12 seconds (Next skips the wait).
 */
export async function nextOrAuto(container, players, label = "Next", ms = 12000) {
  await lookOf(container)?.answer(); // a game with its own stage plays its answer moment there first
  applyReveal(container);
  await momentOver(); // the big right or wrong answer moment has the screen; the countdown to the next question starts after it
  if (!isParty(players)) return nextButton(container, label);
  ms = Math.max(ms, 12000);
  return new Promise((resolve) => {
    let left = Math.round(ms / 1000);
    const b = h("button", { class: "btn secondary next", onclick: () => done() }, `${label} (${left})`);
    const off = navBar([{ id: "next", label }], () => done());
    const row = h("div", { class: "btn-row" }, b);
    if (container.dataset.own || !railNext(row)) container.append(row); // data-own: a stage with its own place for the button
    b.focus({ preventScroll: true });
    const iv = setInterval(() => { if (clock.paused) return; left--; b.textContent = `${label} (${left})`; if (left <= 0) done(); }, 1000);
    window.addEventListener("gamesroom:leave", () => done(), { once: true });
    function done() { off(); clearInterval(iv); if (row.parentElement?.classList.contains("grail-next")) row.remove(); resolve(); }
  });
}

/** Score pill(s) for the HUD: your score solo, the leader in party mode. */
export function scoreHud(ui, players) {
  if (!isParty(players)) { ui.hud("Score", players[0].score); return; }
  // In party mode the leaderboard shows who's ahead (trophy on first place), so no Leader chip.
}
