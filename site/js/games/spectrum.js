// Spectrum (Party hub, Kevin 2026-12-12): the colour clue game. One player picks a secret colour from the 392-square
// board and gives a one-word clue; everyone else puts a chip on the square they think it is. A second clue of up to three
// words follows and players can move their chip, or keep it for double points.
//  - Players give clues (2+ phones): everyone takes a turn as clue giver (twice with 4 or fewer phones). The giver
//    scores 1 for every chip that lands touching the colour.
//  - The House gives clues (solo, or any phones): Tint reads out 10 clues from data/spclues.js.
// Scoring: bullseye 5, touching 3, two away 1. Kept your first-clue chip: double.
// The chip cast (lib/spcast.js) comments: Tint hosts, the rest take turns.
import { h, shuffle, countdown, lifecycle, timerBar, sleep, getPref, setPref } from "../lib/util.js";
import { deal } from "../lib/fresh.js";
import { shell, intro, finish, nextOrAuto, scoreHud, confetti } from "../lib/ui.js";
import { gamePlayers, isParty, phoneWait, phoneTell, party as P, ladder } from "../lib/party.js";
import { chipEl, badge } from "../lib/players.js";
import { fx } from "../lib/fx.js";
import { themeSong, musicStart } from "../lib/music.js";
import { say, big, line, quiet } from "../lib/chipcast.js";
import { SP_NAMES } from "../lib/spcast.js";
import { LINES } from "../data/castlines.js";
import { SPLINES } from "../data/splines.js";
import { CLUES } from "../data/spclues.js";
import { COLS, ROWS, css, label, dist, score, nearest, choices, clueProblem, tidyClue, board } from "../lib/spectrum.js";

Object.assign(LINES, SPLINES);
void SP_NAMES; // importing spcast adds the characters to the cast
const PICK_MS = 30_000, CLUE_MS = 60_000, PLACE_MS = 40_000, MOVE_MS = 30_000, HOUSE_ROUNDS = 10;
const POOL = { clue: ["ray", "saffron", "indigo", "smudge", "nikki"], bull: ["vermilion", "nikki", "tint"], near: ["smudge", "indigo", "tint"],
  far: ["swatch", "saffron", "beige"], none: ["beige", "swatch"], keep: ["nikki", "vermilion"] };
const anyOf = (k) => POOL[k][Math.floor(Math.random() * POOL[k].length)];
const talk = (who, key, v, opts = {}) => { const t = line(who, key, v); if (t) say(who, t, { cls: "sp-say", ms: 5200, ...opts }); };

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  let mode = getPref("sp-mode", "players");
  const modeRow = h("div", { class: "dd-mode", role: "group", "aria-label": "Who gives the clues?" });
  const paintMode = () => modeRow.replaceChildren(...[["players", "Players give clues", "On your phones, 2 or more"], ["house", "Tint gives clues", "Solo or party, 10 clues"]].map(([id, t, s]) =>
    h("button", { type: "button", class: "dd-mopt", "aria-pressed": String(mode === id), onclick: () => { mode = id; setPref("sp-mode", id); paintMode(); } }, h("b", {}, t), h("small", {}, s))));
  paintMode();
  themeSong("splash", "spectrum"); // Kevin 2026-12-25 picked Splash! for the opening and Paint Drip Funk under the game
  await intro(ui.body, game, {
    rules: ["The clue giver picks a secret colour from the board and gives a one-word clue. No plain colour names, nothing in the room, no letters or numbers.",
      "Everyone else puts their chip on the square they think it is.",
      "Then a second clue of up to three words: move your chip, or keep it for double points.",
      "Bullseye 5, touching 3, two away 1. The clue giver scores 1 for every chip touching the colour."],
    extra: h("div", {}, h("div", { class: "lbl" }, "Who gives the clues?"), modeRow),
  });
  if (!life.alive) return;
  const music = musicStart("spectrum");
  const players = gamePlayers();
  scoreHud(ui, players);
  ui.body.classList.add("sp-body");
  const phones = players.filter((p) => p.remote);
  if (mode === "players" && phones.length >= 2) await playersGive(ui, players, life);
  else await houseGives(ui, players, life);
  if (!life.alive) return;
  quiet();
  const top = players.slice().sort((a, b) => b.score - a.score)[0];
  if (top && top.score > 0) await big("tint", line("tint", isParty(players) ? "win" : "soloWin", { name: top.name }), { eye: "SPECTRUM", ms: 5200 });
  if (!life.alive) return;
  music();
  finish(ui.body, game, players, { onAgain: () => play(root, game) });
}

/* ---------------- The TV table: board on the left, clue panel on the right ---------------- */
function table(ui) {
  const b = board({ labels: true, cls: "tv" });
  const eye = h("div", { class: "sp-eye" });
  const who = h("div", { class: "sp-who" });
  const clue = h("div", { class: "sp-clue" });
  const clue2 = h("div", { class: "sp-clue2" });
  const placed = h("div", { class: "sp-placed" });
  const bar = timerBar();
  const extra = h("div", { class: "sp-extra" });
  const panel = h("aside", { class: "sp-panel" }, eye, who, clue, clue2, placed, extra, bar.el);
  const stage = h("div", { class: "sp-stage" }, b.el, panel);
  ui.body.replaceChildren(stage);
  return { b, eye, who, clue, clue2, placed, bar, extra, panel, stage };
}
const setClue = (el, text) => { el.textContent = text; el.style.fontSize = text.length > 12 ? "clamp(22px, 1.9vw, 36px)" : text.length > 8 ? "clamp(28px, 2.4vw, 46px)" : ""; };
const chipFor = (p) => { const c = chipEl(p, "sp-pchip"); c.title = p.name; return c; };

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
function placeAll(T, players, guessers, { clue, clue2, prev, ms, life, chipOf }) {
  const out = new Map();
  const id = Math.random().toString(36).slice(2, 8);
  const remote = guessers.filter((p) => p.remote), local = guessers.filter((p) => !p.remote);
  const status = () => T.placed.replaceChildren(h("div", { class: "lbl" }, prev ? "MOVED OR KEPT" : "PLACED"),
    h("div", { class: "sp-chiprow" }, guessers.map((p) => { const c = chipFor(p); c.classList.toggle("off", !out.has(p.id)); return c; })));
  status();
  for (const p of remote) phoneTell(p.id, { t: "sp", step: "place", id, clue, clue2: clue2 || "", ms, prev: prev && prev.get(p.id) ? prev.get(p.id) : null });
  return new Promise((resolve) => {
    let fin = false;
    const t = life.track(countdown(ms, (l) => T.bar.set(l / ms), () => done()));
    const land = (p, rc, kept) => {
      // staying on the same square counts as keeping it
      const was = prev && prev.get(p.id);
      out.set(p.id, { rc, kept: !!was && (!!kept || (was[0] === rc[0] && was[1] === rc[1])) });
      T.b.chip(p.id, rc[0], rc[1], chipOf(p));
      status();
      if (out.size >= guessers.length) done();
    };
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
      T.extra.replaceChildren(...[h("p", { class: "sp-help" }, prev ? "Move your chip, or press OK where it is to keep it for double points." : "Arrows move your chip, OK places it. Or click a square."), keepBtn].filter(Boolean));
      const key = (e) => {
        if (out.has(me.id)) return;
        const mv = { ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1] }[e.key];
        if (mv) { e.preventDefault(); e.stopPropagation(); cur = [Math.max(0, Math.min(ROWS - 1, cur[0] + mv[0])), Math.max(0, Math.min(COLS - 1, cur[1] + mv[1]))]; T.b.cursor(cur); return; }
        if ((e.key === "Enter" || e.key === " ") && document.activeElement !== keepBtn) { e.preventDefault(); e.stopPropagation(); lock(false); }
      };
      const click = (e) => { const c = e.target.closest(".sp-cell"); if (!c || out.has(me.id)) return; cur = [+c.dataset.r, +c.dataset.c]; T.b.cursor(cur); lock(false); };
      window.addEventListener("keydown", key, true);
      T.b.grid.addEventListener("click", click);
      unkey = () => { window.removeEventListener("keydown", key, true); T.b.grid.removeEventListener("click", click); T.b.cursor(null); T.extra.replaceChildren(); };
    }
    window.addEventListener("gamesroom:leave", () => done(), { once: true });
    function done() {
      if (fin) return; fin = true; t.stop(); unkey();
      P.room && P.room.removeEventListener("from", on);
      // nobody placed in time: a first-clue chip stays where it was (not counted as kept)
      for (const p of guessers) if (!out.has(p.id) && prev && prev.get(p.id)) out.set(p.id, { rc: prev.get(p.id), kept: false });
      for (const p of remote) phoneTell(p.id, { t: "sp", step: "wait", text: out.has(p.id) ? "Locked in. Eyes on the TV." : "Too slow! Eyes on the TV." });
      resolve(out);
    }
  });
}

/** Light up the answer, score every chip, and let the cast react. Returns Map pid -> pts. */
async function reveal(T, players, guessers, target, places, giver, life) {
  T.b.frame(target);
  T.b.cursor(null);
  T.eye.textContent = "THE COLOUR WAS";
  T.who.replaceChildren(h("span", { class: "sp-swatch", style: { background: css(...target) } }), h("b", {}, label(...target)));
  T.bar.el.style.visibility = "hidden";
  const pts = new Map();
  let inFrame = 0;
  const res = guessers.map((p) => {
    const pl = places.get(p.id);
    const d = pl ? dist(pl.rc, target) : 99;
    const s = pl ? score(d, pl.kept) : 0;
    if (d <= 1) inFrame++;
    p.score += s; pts.set(p.id, s);
    const chip = T.b.el.querySelector(`.sp-chip[data-pid="${CSS.escape(String(p.id))}"]`);
    if (chip && s) chip.append(h("b", { class: "sp-pts" }, "+" + s));
    return { p, d, s, kept: pl && pl.kept };
  });
  if (giver) { const g = inFrame; giver.score += g; pts.set(giver.id, g); }
  const rows = [...res.map(({ p, s, d, kept }) => [p, s, d > 2 ? "miss" : d === 0 ? "bullseye" : d === 1 ? "touching" : "two away", kept]),
    ...(giver ? [[giver, pts.get(giver.id), "clue giver", false]] : [])];
  T.placed.replaceChildren(h("div", { class: "lbl" }, "THIS ROUND"), h("div", { class: "sp-res" }, rows.map(([p, s, what, kept]) =>
    h("div", { class: "sp-resrow" + (s ? " got" : "") }, chipFor(p), h("span", { class: "nm" }, p.name), h("small", {}, what + (kept ? " ×2" : "")), h("b", {}, s ? "+" + s : "0")))));
  for (const p of players) if (p.remote && pts.has(p.id)) phoneTell(p.id, { t: "sp", step: "res", pts: pts.get(p.id), score: p.score, square: label(...target), hex: css(...target) });
  if (isParty(players)) ladder.show(players, new Map([...pts].map(([id, s]) => [id, { ok: s > 0, pts: s }])));
  // the reaction: best news first
  const bull = res.filter((r) => r.d === 0), near = res.filter((r) => r.d === 1), far = res.filter((r) => r.d > 2).sort((a, b) => b.d - a.d);
  if (bull.length) { fx.right(); const who = anyOf("bull"); talk(who, "bull", { name: bull.map((r) => r.p.name).join(" and ") }); }
  else if (near.length) { fx.right(); talk(anyOf("near"), "near", { name: near[0].p.name }); }
  else if (!res.some((r) => r.s)) { fx.wrong(); talk(anyOf("none"), "none", {}); }
  else if (far.length && isParty(players)) talk(anyOf("far"), "far", { name: far[0].p.name });
  if (far.length && (bull.length || near.length) && isParty(players)) setTimeout(() => life.alive && talk(anyOf("far"), "far", { name: far[0].p.name }), 5600);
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
    ui.hud("Round", `${r + 1} of ${order.length}`);
    const guessers = players.filter((p) => p.remote && p !== giver);
    const T = table(ui);
    T.eye.textContent = `ROUND ${r + 1} OF ${order.length}`;
    T.who.replaceChildren(badge(giver), h("span", {}, "is picking a colour"));
    T.clue.textContent = "";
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
    T.who.replaceChildren(badge(giver), h("span", {}, "is thinking of a clue"));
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
    T.who.replaceChildren(badge(giver), h("span", {}, "says"));
    setClue(T.clue, clue1);
    talk(anyOf("clue"), "clue", { clue: clue1 });

    /* --- first chips --- */
    const chipOf = (p) => { const c = chipFor(p); c.dataset.pid = p.id; return c; };
    const first = await placeAll(T, players, guessers, { clue: clue1, ms: PLACE_MS, life, chipOf });
    if (!life.alive) return;

    /* --- the second clue (giver sees the chips on the TV) --- */
    quiet();
    T.who.replaceChildren(badge(giver), h("span", {}, "is adding a second clue"));
    const c2Id = Math.random().toString(36).slice(2, 8);
    phoneTell(giver.id, { t: "sp", step: "clue", id: c2Id, words: 3, second: true, first: clue1, hex: css(...target), lbl: label(...target), ms: CLUE_MS });
    for (const g of guessers) phoneTell(g.id, { t: "sp", step: "wait", text: `${giver.name} is adding a second clue…` });
    const c2 = await fromPhone(giver.id, "spc", c2Id, CLUE_MS, life, T.bar);
    if (!life.alive) return;
    const clue2 = c2 && !clueProblem(c2.text, 3) ? tidyClue(c2.text, 3) : "";
    phoneTell(giver.id, { t: "sp", step: "wait", text: "Watch the chips move!", hex: css(...target), lbl: label(...target) });
    let places = first;
    if (clue2) {
      T.who.replaceChildren(badge(giver), h("span", {}, "adds"));
      T.clue2.textContent = "then: " + clue2;
      const prev = new Map([...first].map(([id, v]) => [id, v.rc]));
      places = await placeAll(T, players, guessers, { clue: clue1, clue2, prev, ms: MOVE_MS, life, chipOf });
      if (!life.alive) return;
      const kept = guessers.filter((p) => places.get(p.id)?.kept);
      if (kept.length) talk(anyOf("keep"), "keep", { name: kept.map((p) => p.name).join(" and ") });
      await sleep(900);
    } else for (const v of first.values()) v.kept = true; // no second clue: everyone stood by their first chip
    quiet();
    await reveal(T, players, guessers, target, places, giver, life);
    await nextOrAuto(T.stage, players, r + 1 < order.length ? "Next clue giver" : "Final scores", 12000);
  }
}

/* ---------------- Tint gives the clues ---------------- */
async function houseGives(ui, players, life) {
  const deck = deal("sp-house", CLUES, HOUSE_ROUNDS, (x) => x[0]);
  if (isParty(players)) phoneWait("Tint is giving the clues. Place your chip on your phone.");
  talk("tint", "soloIntro", {});
  await sleep(1200);
  for (let i = 0; i < deck.length && life.alive; i++) {
    const [w1, w2, hex] = deck[i];
    const target = nearest(hex);
    quiet();
    ui.hud("Clue", `${i + 1} of ${deck.length}`);
    const T = table(ui);
    T.eye.textContent = `CLUE ${i + 1} OF ${deck.length}`;
    T.who.replaceChildren(h("span", {}, "Tint's clue"));
    setClue(T.clue, w1);
    if (i % 3 === 1) talk(anyOf("clue"), "clue", { clue: w1 });
    const chipOf = (p) => { const c = chipFor(p); c.dataset.pid = p.id; return c; };
    const first = await placeAll(T, players, players, { clue: w1, ms: PLACE_MS, life, chipOf });
    if (!life.alive) return;
    T.clue2.textContent = "then: " + w2;
    const prev = new Map([...first].map(([id, v]) => [id, v.rc]));
    const places = await placeAll(T, players, players, { clue: w1, clue2: w2, prev, ms: MOVE_MS, life, chipOf });
    if (!life.alive) return;
    const kept = players.filter((p) => places.get(p.id)?.kept);
    if (kept.length && isParty(players)) talk(anyOf("keep"), "keep", { name: kept.map((p) => p.name).join(" and ") });
    quiet();
    await reveal(T, players, players, target, places, null, life);
    scoreHud(ui, players);
    if (isParty(players)) phoneWait("Next clue coming up…");
    await nextOrAuto(T.stage, players, i + 1 < deck.length ? "Next clue" : "Final scores", 6000);
  }
  if (!isParty(players) && players[0].score >= 30) confetti();
}
