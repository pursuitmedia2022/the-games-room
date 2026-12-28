// Spectrum (Party hub, Kevin 2026-12-12): the colour clue game. One player picks a secret colour from the 392-square
// board and gives a one-word clue; everyone else puts a chip on the square they think it is. A second clue of up to three
// words follows and players can move their chip, or keep it for double points.
//  - Players give clues (2+ phones): everyone takes a turn as clue giver (twice with 4 or fewer phones). The giver
//    scores 1 for every chip that lands touching the colour.
//  - The House gives clues (solo, or any phones): Tint reads out 10 clues from data/spclues.js.
// Scoring: bullseye 5, touching 3, two away 1. Kept your first-clue chip: double.
// The chip cast (lib/spcast.js) comments: Tint hosts, the rest take turns.
// The look is "Paint Tins" (Kevin 2026-12-25): the stage is lib/spstage.js, the intro film lib/spfilm.js.
import { h, shuffle, countdown, lifecycle, sleep, getPref, setPref } from "../lib/util.js";
import { deal } from "../lib/fresh.js";
import { shell, intro, finish, nextOrAuto, confetti } from "../lib/ui.js";
import { earn } from "../lib/trophies.js";
import { gamePlayers, isParty, phoneWait, phoneTell, party as P } from "../lib/party.js";
import { chipEl } from "../lib/players.js";
import { play as sfx } from "../lib/fx.js";
import { lookFelt } from "../lib/looks.js";
import { themeSong, musicStart } from "../lib/music.js";
import { say, big, line, quiet } from "../lib/chipcast.js";
import { SP_NAMES } from "../lib/spcast.js";
import { LINES } from "../data/castlines.js";
import { SPLINES } from "../data/splines.js";
import { CLUES } from "../data/spclues.js";
import { COLS, ROWS, css, label, dist, score, nearest, choices, clueProblem, tidyClue } from "../lib/spectrum.js";
import { table, loadStage } from "../lib/spstage.js";
import { SPLASH_FILM } from "../lib/spfilm.js";
import { playFilm, warm } from "../lib/film.js";
import { townFilm } from "../lib/spwinfilm.js";
import { brief } from "../lib/brief.js";
import { withRivals, think } from "../lib/rivals.js";

Object.assign(LINES, SPLINES);
void SP_NAMES; // importing spcast adds the characters to the cast
const PICK_MS = 30_000, CLUE_MS = 60_000, PLACE_MS = 40_000, MOVE_MS = 30_000, HOUSE_ROUNDS = 10;
const POOL = { clue: ["ray", "saffron", "indigo", "smudge", "nikki"], bull: ["vermilion", "nikki", "tint"], near: ["smudge", "indigo", "tint"],
  far: ["swatch", "saffron", "beige"], none: ["beige", "swatch"], keep: ["nikki", "vermilion"] };
const anyOf = (k) => POOL[k][Math.floor(Math.random() * POOL[k].length)];
const talk = (who, key, v, opts = {}) => { const t = line(who, key, v); if (t) say(who, t, { cls: "sp-say", ms: 5200, ...opts }); };

let filmShown = false; // once each time the app is opened, so "play again" goes straight to the board

export default async function play(root, game) {
  const life = lifecycle();
  if (document.body.dataset.felt === "lk-paint") delete document.body.dataset.felt; // "play again": the lobby is on the usual felt
  const film = !filmShown;
  if (film) warm(SPLASH_FILM);
  loadStage();
  const ui = shell(root, game);
  let mode = getPref("sp-mode", "players");
  const modeRow = h("div", { class: "dd-mode", role: "group", "aria-label": "Who gives the clues?" });
  const paintMode = () => modeRow.replaceChildren(...[["players", "Players give clues", "On your phones, 2 or more"], ["house", "Tint gives clues", "Any number, 10 clues"]].map(([id, t, s]) =>
    h("button", { type: "button", class: "dd-mopt", "aria-pressed": String(mode === id), onclick: () => { mode = id; setPref("sp-mode", id); paintMode(); } }, h("b", {}, t), h("small", {}, s))));
  paintMode();
  // Kevin 2026-12-25 picked Splash! for the opening and Paint Drip Funk under the game. When the intro film is about to play,
  // the start screen has the funk and leaves the song to the film, so nobody hears it twice in a row.
  themeSong(film ? "spectrum" : "splash", "spectrum");
  await intro(ui.body, game, {
    rules: ["The clue giver picks a secret colour from the board and gives a one-word clue. No plain colour names, nothing in the room, no letters or numbers.",
      "Everyone else puts their chip on the square they think it is.",
      "Then a second clue of up to three words: move your chip, or keep it for double points.",
      "Bullseye 5, touching 3, two away 1. The clue giver scores 1 for every chip touching the colour."],
    extra: h("div", {}, h("div", { class: "lbl" }, "Who gives the clues?"), modeRow),
  });
  if (!life.alive) return;
  // the lobby keeps the usual look (Kevin 2026-12-25), the paint starts here. It has to go before the film: the lounge
  // music plays for as long as a lobby is on the page
  ui.body.querySelector(".lobby3")?.remove();
  lookFelt("paint");
  if (film) {
    filmShown = true;
    if (P.room) phoneWait("Eyes on the TV. It’s about to get messy!");
    await playFilm(SPLASH_FILM, gamePlayers());
    if (!life.alive) return;
  }
  const music = musicStart("spectrum");
  await brief(game); if (!life.alive) return;
  const players = withRivals(gamePlayers());
  ui.body.classList.add("sp-body");
  const phones = players.filter((p) => p.remote);
  if (mode === "players" && phones.length >= 2) await playersGive(ui, players, life);
  else await houseGives(ui, players, life);
  if (!life.alive) return;
  quiet();
  const top = players.slice().sort((a, b) => b.score - a.score)[0];
  if (top && top.score > 0) await big("tint", line("tint", "win", { name: top.name }), { eye: "SPECTRUM", ms: 5200 });
  if (!life.alive) return;
  if (top && top.score > 0) { // whoever won (everybody, if it is a tie) paints the town
    if (isParty(players)) phoneWait("Eyes on the TV! Somebody is painting the town.");
    await playFilm(townFilm(players.filter((p) => p.score === top.score)), players);
    if (!life.alive) return;
  }
  music();
  finish(ui.body, game, players, { onAgain: () => play(root, game) });
}

const chipFor = (p) => { const c = chipEl(p, "sp-pchip"); c.dataset.pid = p.id; c.title = p.name; return c; };
/** A fresh board on the TV, with everyone's card beside it. */
function lay(ui, players) {
  const T = table(players);
  ui.body.replaceChildren(T.el);
  return T;
}

/** Wait for one message from one phone. Resolves with the msg, or null when the time runs out. */
function fromPhone(pid, type, id, ms, life, bar) {
  return new Promise((resolve) => {
    let fin = false;
    const t = life.track(countdown(ms, (l) => bar && bar.set(l / ms), () => done(null)));
    const on = (e) => { const { pid: from, msg } = e.detail; if (from === pid && msg && msg.t === type && msg.id === id) done(msg); };
    P.room && P.room.addEventListener("from", on);
    window.addEventListener("gamesroom:leave", () => done(null), { once: true });
    function done(v) { if (fin) return; fin = true; t.stop(); P.room && P.room.removeEventListener("from", on); resolve(v); }
  });
}

/**
 * Everyone places (or moves) their chip. Phones place on their own board; a solo player uses the TV board
 * (arrows + OK, or click). prev: Map pid -> [r,c] from the first clue (then "keep" is allowed).
 * Resolves with Map pid -> { rc, kept }.
 */
function placeAll(T, players, guessers, { clue, clue2, prev, ms, life, target }) {
  const out = new Map();
  const id = Math.random().toString(36).slice(2, 8);
  const remote = guessers.filter((p) => p.remote), local = guessers.filter((p) => !p.remote && !p.cpu);
  const status = () => guessers.forEach((p) => { const o = out.get(p.id); T.card(p, !o ? "Thinking" : !prev ? "Chip down" : o.kept ? "Kept it ×2" : "Moved", o ? "" : "off"); });
  // a computer player lands somewhere near the colour: closer the better they are, and closer again after the second clue
  const cpu = (p) => {
    const was = prev && prev.get(p.id); if (was && dist(was, target) <= 1 && Math.random() < .6) return { rc: was, keep: true };
    const far = (prev ? 3.4 : 7) * (1.35 - p.skill), off = () => Math.round((Math.random() + Math.random() + Math.random() - 1.5) * far);
    return { rc: [Math.max(0, Math.min(ROWS - 1, target[0] + off())), Math.max(0, Math.min(COLS - 1, target[1] + off()))] };
  };
  status();
  for (const p of remote) phoneTell(p.id, { t: "sp", step: "place", id, clue, clue2: clue2 || "", ms, prev: prev && prev.get(p.id) ? prev.get(p.id) : null });
  return new Promise((resolve) => {
    let fin = false;
    const t = life.track(countdown(ms, (l) => T.bar.set(l / ms), () => done()));
    const land = (p, rc, kept) => {
      // staying on the same square counts as keeping it
      const was = prev && prev.get(p.id);
      out.set(p.id, { rc, kept: !!was && (!!kept || (was[0] === rc[0] && was[1] === rc[1])) });
      T.b.chip(p.id, rc[0], rc[1], chipFor(p));
      sfx("dab");
      status();
      if (guessers.every((q) => q.cpu || out.has(q.id))) done();
    };
    const bots = target ? think(guessers, ms, cpu, { from: .1, to: .5, onAnswer: (pid, a) => { const p = guessers.find((q) => q.id === pid), was = prev && prev.get(pid); const kept = !!was && (a.keep || (was[0] === a.rc[0] && was[1] === a.rc[1])); out.set(pid, { rc: a.rc, kept }); T.b.chip(pid, a.rc[0], a.rc[1], chipFor(p)); sfx("dab"); status(); } }) : null;
    const on = (e) => {
      const { pid, msg } = e.detail;
      if (!msg || msg.t !== "spl" || msg.id !== id || out.has(pid)) return;
      const p = remote.find((x) => x.id === pid); if (!p) return;
      const keep = !!(msg.keep && prev && prev.get(pid));
      const rc = keep ? prev.get(pid) : [Math.max(0, Math.min(ROWS - 1, msg.r | 0)), Math.max(0, Math.min(COLS - 1, msg.c | 0))];
      land(p, rc, keep);
    };
    P.room && P.room.addEventListener("from", on);
    // the TV player: a cursor on the board
    let unkey = () => {};
    if (local.length) {
      const me = local[0];
      let cur = (prev && prev.get(me.id)) || [Math.floor(ROWS / 2), Math.floor(COLS / 2)];
      T.b.cursor(cur);
      const lock = (keep) => land(me, keep ? prev.get(me.id) : cur, keep);
      const keepBtn = prev && prev.get(me.id) ? h("button", { class: "btn secondary sp-keep", onclick: () => lock(true) }, "Keep it · double points") : null;
      const touch = matchMedia("(pointer: coarse)").matches; // on a phone: slide to the tin, then press the button
      const placeBtn = touch ? h("button", { class: "btn sp-put", onclick: () => lock(false) }, "Place chip") : null;
      const help = touch ? (prev ? "Slide your chip to a better tin, or keep it." : "Slide your finger to the tin you want.")
        : prev ? "Move your chip, or press OK where it is to keep it for double points." : "Arrows move your chip, OK places it. Or click a tin.";
      T.extra.replaceChildren(h("p", { class: "sp-help" }, help), h("div", {}, ...[keepBtn, placeBtn].filter(Boolean)));
      const key = (e) => {
        if (out.has(me.id)) return;
        const mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
        if (mv) { e.preventDefault(); e.stopPropagation(); cur = [Math.max(0, Math.min(ROWS - 1, cur[0] + mv[0])), Math.max(0, Math.min(COLS - 1, cur[1] + mv[1]))]; T.b.cursor(cur); return; }
        if ((e.key === "Enter" || e.key === " ") && ![keepBtn, placeBtn].includes(document.activeElement)) { e.preventDefault(); e.stopPropagation(); lock(false); }
      };
      const click = (e) => { if (touch || out.has(me.id)) return; cur = T.b.at(e.clientX, e.clientY); T.b.cursor(cur); lock(false); };
      const slide = (e) => { if (!touch || out.has(me.id) || (e.type === "pointermove" && !e.buttons)) return; cur = T.b.at(e.clientX, e.clientY); T.b.cursor(cur); };
      window.addEventListener("keydown", key, true);
      const grid = T.b.grid;
      grid.addEventListener("click", click); grid.addEventListener("pointerdown", slide); grid.addEventListener("pointermove", slide);
      unkey = () => { window.removeEventListener("keydown", key, true); grid.removeEventListener("click", click); grid.removeEventListener("pointerdown", slide); grid.removeEventListener("pointermove", slide); T.b.cursor(null); T.extra.replaceChildren(); };
    }
    window.addEventListener("gamesroom:leave", () => done(), { once: true });
    function done() {
      if (fin) return; fin = true; t.stop(); unkey(); bots?.done();
      P.room && P.room.removeEventListener("from", on);
      // nobody placed in time: a first-clue chip stays where it was (not counted as kept)
      for (const p of guessers) if (!out.has(p.id) && prev && prev.get(p.id)) out.set(p.id, { rc: prev.get(p.id), kept: false });
      for (const p of remote) phoneTell(p.id, { t: "sp", step: "wait", text: out.has(p.id) ? "Locked in. Eyes on the TV." : "Too slow! Eyes on the TV." });
      resolve(out);
    }
  });
}

/** The lids go on, the right tin erupts, every chip scores and the cast reacts. Returns Map pid -> pts. */
async function reveal(T, players, guessers, target, places, giver, life) {
  T.b.cursor(null);
  T.bar.el.style.visibility = "hidden";
  T.reveal(target);
  sfx("splat");
  const pts = new Map();
  let inFrame = 0;
  const res = guessers.map((p) => {
    const pl = places.get(p.id);
    const d = pl ? dist(pl.rc, target) : 99;
    const s = pl ? score(d, pl.kept) : 0;
    if (d <= 1) inFrame++;
    p.score += s; pts.set(p.id, s);
    return { p, d, s, kept: !!(pl && pl.kept) };
  });
  if (giver) { giver.score += inFrame; pts.set(giver.id, inFrame); }
  await sleep(900); // let the paint land before the points go up
  if (!life.alive) return pts;
  for (const { p, d, s, kept } of res) {
    if (s) T.b.chipAt(p.id)?.append(h("b", { class: "sp-pts" }, "+" + s));
    T.card(p, (d === 0 ? "Bullseye!" : d === 1 ? "Touching" : d === 2 ? "Two away" : d === 99 ? "No chip" : "Miss") + (s && kept ? " ×2" : ""), s ? "up" : "");
    T.points(p, s);
  }
  if (giver) { T.card(giver, "Clue giver", "giver"); T.points(giver, inFrame); }
  for (const p of players) if (p.remote && pts.has(p.id)) phoneTell(p.id, { t: "sp", step: "res", pts: pts.get(p.id), score: p.score, square: label(...target), hex: css(...target),
    what: p === giver ? "for your clues" : (({ d, kept }) => (d === 0 ? "Bullseye" : d === 1 ? "Touching" : d === 2 ? "Two away" : "Miss") + (d < 3 && kept ? ", doubled" : ""))(res.find((r) => r.p === p)) });
  // the reaction: best news first
  res.forEach((r) => r.d === 0 && earn("paint", r.p));
  const bull = res.filter((r) => r.d === 0), near = res.filter((r) => r.d === 1), far = res.filter((r) => r.d > 2).sort((a, b) => b.d - a.d);
  if (bull.length) { sfx("right"); talk(anyOf("bull"), "bull", { name: bull.map((r) => r.p.name).join(" and ") }); }
  else if (near.length) { sfx("right"); talk(anyOf("near"), "near", { name: near[0].p.name }); }
  else if (!res.some((r) => r.s)) { sfx("awww"); talk(anyOf("none"), "none", {}); }
  else if (far.length) talk(anyOf("far"), "far", { name: far[0].p.name });
  if (far.length && (bull.length || near.length)) setTimeout(() => life.alive && T.el.isConnected && talk(anyOf("far"), "far", { name: far[0].p.name }), 5600);
  return pts;
}

/* ---------------- Players give the clues ---------------- */
async function playersGive(ui, players, life) {
  const givers = players.filter((p) => p.remote);
  const laps = givers.length <= 4 ? 2 : 1;
  const order = [];
  for (let l = 0; l < laps; l++) order.push(...shuffle(givers));
  talk("tint", "intro", {});
  await sleep(1500);
  for (let r = 0; r < order.length && life.alive; r++) {
    const giver = order[r];
    if (!P.room || !P.online().some((x) => x.pid === giver.id)) continue; // that phone left
    quiet();
    const guessers = players.filter((p) => p.remote && p !== giver);
    const T = lay(ui, players), round = `ROUND ${r + 1} OF ${order.length}`;
    const says = (text) => T.says(giver, round, giver.name, text);
    T.card(giver, "Clue giver", "giver");
    says("is picking a colour");
    for (const g of guessers) phoneTell(g.id, { t: "sp", step: "wait", text: `${giver.name} is picking a colour…` });
    talk("tint", "turn", { giver: giver.name });

    /* --- pick a colour --- */
    const opts = choices(4);
    const pickId = Math.random().toString(36).slice(2, 8);
    phoneTell(giver.id, { t: "sp", step: "pick", id: pickId, opts: opts.map(([a, b]) => ({ r: a, c: b, hex: css(a, b), lbl: label(a, b) })), ms: PICK_MS });
    const pk = await fromPhone(giver.id, "spk", pickId, PICK_MS, life, T.bar);
    if (!life.alive) return;
    const target = opts[pk ? Math.max(0, Math.min(3, pk.i | 0)) : Math.floor(Math.random() * 4)];

    /* --- the first clue --- */
    says("is thinking of a clue");
    const c1Id = Math.random().toString(36).slice(2, 8);
    phoneTell(giver.id, { t: "sp", step: "clue", id: c1Id, words: 1, hex: css(...target), lbl: label(...target), ms: CLUE_MS });
    const c1 = await fromPhone(giver.id, "spc", c1Id, CLUE_MS, life, T.bar);
    if (!life.alive) return;
    let clue1 = c1 && !clueProblem(c1.text, 1) ? tidyClue(c1.text, 1) : "";
    if (!clue1) { // no clue in time: Tint steps in with the nearest clue of hers
      const best = CLUES.map((x) => [x, dist(nearest(x[2]), target)]).sort((a, b) => a[1] - b[1])[0][0];
      clue1 = best[0];
      say("tint", `${giver.name} froze! I'll help: ${clue1}.`, { cls: "sp-say" });
    }
    phoneTell(giver.id, { t: "sp", step: "wait", text: `Your clue: ${clue1}. Watch them guess!`, hex: css(...target), lbl: label(...target) });
    says("says");
    T.setClue(clue1);
    talk(anyOf("clue"), "clue", { clue: clue1 });

    /* --- first chips --- */
    const first = await placeAll(T, players, guessers, { clue: clue1, ms: PLACE_MS, life });
    if (!life.alive) return;

    /* --- the second clue (giver sees the chips on the TV) --- */
    quiet();
    says("is adding a second clue");
    const c2Id = Math.random().toString(36).slice(2, 8);
    phoneTell(giver.id, { t: "sp", step: "clue", id: c2Id, words: 3, second: true, first: clue1, hex: css(...target), lbl: label(...target), ms: CLUE_MS });
    for (const g of guessers) phoneTell(g.id, { t: "sp", step: "wait", text: `${giver.name} is adding a second clue…` });
    const c2 = await fromPhone(giver.id, "spc", c2Id, CLUE_MS, life, T.bar);
    if (!life.alive) return;
    const clue2 = c2 && !clueProblem(c2.text, 3) ? tidyClue(c2.text, 3) : "";
    phoneTell(giver.id, { t: "sp", step: "wait", text: "Watch the chips move!", hex: css(...target), lbl: label(...target) });
    let places = first;
    if (clue2) {
      says("adds one more");
      T.setClue2("then: " + clue2);
      const prev = new Map([...first].map(([id, v]) => [id, v.rc]));
      places = await placeAll(T, players, guessers, { clue: clue1, clue2, prev, ms: MOVE_MS, life });
      if (!life.alive) return;
      const kept = guessers.filter((p) => places.get(p.id)?.kept);
      if (kept.length) talk(anyOf("keep"), "keep", { name: kept.map((p) => p.name).join(" and ") });
      await sleep(900);
    } else for (const v of first.values()) v.kept = true; // no second clue: everyone stood by their first chip
    quiet();
    await reveal(T, players, guessers, target, places, giver, life);
    await nextOrAuto(T.next, players, r + 1 < order.length ? "Next clue giver" : "Final scores", 12000);
  }
}

/* ---------------- Tint gives the clues ---------------- */
async function houseGives(ui, players, life) {
  const deck = deal("sp-house", CLUES, HOUSE_ROUNDS, (x) => x[0]);
  if (isParty(players)) phoneWait("Tint is giving the clues. Place your chip on your phone.");
  talk("tint", "houseIntro", {});
  await sleep(1200);
  for (let i = 0; i < deck.length && life.alive; i++) {
    const [w1, w2, hex] = deck[i];
    const target = nearest(hex);
    quiet();
    const T = lay(ui, players);
    T.says("tint", `CLUE ${i + 1} OF ${deck.length}`, "Tint", "says");
    T.setClue(w1);
    if (i % 3 === 1) talk(anyOf("clue"), "clue", { clue: w1 });
    const first = await placeAll(T, players, players, { clue: w1, ms: PLACE_MS, life, target });
    if (!life.alive) return;
    T.setClue2("then: " + w2);
    const prev = new Map([...first].map(([id, v]) => [id, v.rc]));
    const places = await placeAll(T, players, players, { clue: w1, clue2: w2, prev, ms: MOVE_MS, life, target });
    if (!life.alive) return;
    const kept = players.filter((p) => places.get(p.id)?.kept);
    if (kept.length) talk(anyOf("keep"), "keep", { name: kept.map((p) => p.name).join(" and ") });
    quiet();
    await reveal(T, players, players, target, places, null, life);
    if (isParty(players)) phoneWait("Next clue coming up…");
    await nextOrAuto(T.next, players, i + 1 < deck.length ? "Next clue" : "Final scores", 6000);
  }
  if (!isParty(players) && players[0].score >= 30) confetti();
}
