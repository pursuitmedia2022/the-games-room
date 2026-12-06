// Doodle Duel (Party hub, Kevin 2026-12-06): one player draws a secret word with their finger, the drawing appears on
// the TV stroke by stroke as they draw, everyone else types guesses on their phone.
//  - Players draw (2+ phones): the artist picks one of three words (easy 100, medium 150, hard 200). Guess sooner for
//    more points (down to a third of the word's value); the artist gets half the word's value for every right guess.
//    Letters of the word show on the TV as the clock runs down. Everyone draws once (twice with 4 or fewer players).
//  - The House draws (solo, or any phones): the TV draws one of its own doodles; pick the answer from four. The less of
//    the drawing you needed, the more you score (up to 200).
import { h, shuffle, countdown, lifecycle, tens, timerBar, sleep, getPref, setPref } from "../lib/util.js";
import { deal } from "../lib/fresh.js";
import { shell, intro, finish, nextOrAuto, scoreHud } from "../lib/ui.js";
import { gamePlayers, isParty, roundLine, phoneWait, phoneTell, party as P, ladder } from "../lib/party.js";
import { choiceRound } from "../lib/rounds.js";
import { badge, chipEl } from "../lib/players.js";
import { fx } from "../lib/fx.js";
import { DOODLES } from "../data/doodles.js";
import { WORDS, PTS } from "../data/words.js";
import { fitCanvas, drawStroke, drawTail, redraw, check, mask, shown, PAPER } from "../lib/doodle.js";

const DRAW_MS = 80_000, PICK_MS = 15_000, HOUSE_ROUNDS = 10;

export default async function play(root, game) {
  const life = lifecycle();
  const ui = shell(root, game);
  let mode = getPref("dd-mode", "players");
  const modeRow = h("div", { class: "dd-mode", role: "group", "aria-label": "Who draws?" });
  const paintMode = () => modeRow.replaceChildren(...[["players", "Players draw", "On your phones, 2 or more"], ["house", "The House draws", "Solo or party, guess from four"]].map(([id, t, s]) =>
    h("button", { type: "button", class: "dd-mopt", "aria-pressed": String(mode === id), onclick: () => { mode = id; setPref("dd-mode", id); paintMode(); } }, h("b", {}, t), h("small", {}, s))));
  paintMode();
  await intro(ui.body, game, {
    rules: ["Players draw: the artist picks a secret word on their phone and draws it with a finger. It appears on the TV as they draw.",
      "Everyone else types guesses on their phone. Guess sooner for more points; the artist scores for every right guess.",
      "The House draws: the TV doodles and you pick the answer from four. The less you need to see, the more you score."],
    extra: h("div", {}, h("div", { class: "lbl" }, "Who draws?"), modeRow),
  });
  if (!life.alive) return;
  const players = gamePlayers();
  const phones = players.filter((p) => p.remote);
  scoreHud(ui, players);
  if (mode === "players" && phones.length >= 2) await playersDraw(ui, players, life);
  else await houseDraws(ui, players, life, mode === "players");
  if (!life.alive) return;
  finish(ui.body, game, players, { onAgain: () => play(root, game) });
}

/* ---------------- The paper on the TV ---------------- */
function paper() {
  const cv = h("canvas", { class: "dd-canvas", "aria-label": "The drawing" });
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 1000 750"); svg.setAttribute("class", "dd-svg");
  const el = h("div", { class: "dd-paper", style: { background: PAPER } }, cv, svg);
  return { el, cv, svg };
}

/* ---------------- Players draw ---------------- */
async function playersDraw(ui, players, life) {
  const artists = players.filter((p) => p.remote);
  const laps = artists.length <= 4 ? 2 : 1;
  const order = [];
  for (let l = 0; l < laps; l++) order.push(...shuffle(artists));
  const pools = { e: deal("dd-e", WORDS.e, 60), m: deal("dd-m", WORDS.m, 60), h: deal("dd-h", WORDS.h, 60) };
  const used = new Set();
  const take = (k) => { const w = pools[k].find((x) => !used.has(x)) || shuffle(WORDS[k])[0]; used.add(w); return w; };

  for (let r = 0; r < order.length && life.alive; r++) {
    const artist = order[r];
    if (!P.room || !P.online().some((x) => x.pid === artist.id)) continue; // that phone left
    ui.hud("Round", `${r + 1} of ${order.length}`);
    const guessers = players.filter((p) => p.remote && p !== artist);

    /* --- the artist picks a word --- */
    const words = [["e", take("e")], ["m", take("m")], ["h", take("h")]];
    const pickBar = timerBar();
    ui.body.replaceChildren(h("div", { class: "dd-pick" },
      h("div", { class: "dd-artist" }, badge(artist), h("span", {}, "is picking a word to draw")),
      h("p", { class: "dd-sub" }, "Everyone else, get ready to guess on your phone."), pickBar.el));
    for (const g of guessers) phoneTell(g.id, { t: "dd", step: "wait", text: `${artist.name} is picking a word…` });
    const pickId = Math.random().toString(36).slice(2, 8);
    phoneTell(artist.id, { t: "dd", step: "pick", id: pickId, words: words.map(([k, w]) => ({ k, w: shown(w), pts: PTS[k] })), ms: PICK_MS });
    const chosen = await new Promise((resolve) => {
      const t = life.track(countdown(PICK_MS, (l) => pickBar.set(l / PICK_MS), () => done(0)));
      const on = (e) => { const { pid, msg } = e.detail; if (pid === artist.id && msg && msg.t === "ddpick" && msg.id === pickId) done(Math.max(0, Math.min(2, msg.i | 0))); };
      P.room.addEventListener("from", on);
      window.addEventListener("gamesroom:leave", () => done(0), { once: true });
      let fin = false;
      function done(i) { if (fin) return; fin = true; t.stop(); P.room && P.room.removeEventListener("from", on); resolve(words[i]); }
    });
    if (!life.alive) return;
    const [level, word] = chosen;
    const base = PTS[level];

    /* --- drawing and guessing --- */
    const pp = paper();
    const open = new Set();
    const maskEl = h("div", { class: "dd-mask", "aria-label": "The word" }, mask(word, open));
    const bar = timerBar();
    const feed = h("ol", { class: "dd-feed", "aria-live": "polite" });
    const got = new Map(); // pid -> pts
    const head = h("div", { class: "dd-head" }, h("div", { class: "dd-artist" }, badge(artist), h("span", {}, "is drawing")), maskEl,
      h("div", { class: "dd-lvl" }, ({ e: "Easy", m: "Medium", h: "Hard" })[level] + ` · ${base}`));
    const side = h("aside", { class: "dd-side" }, h("div", { class: "lbl" }, "GUESSES"), feed);
    const stage = h("div", { class: "dd-stage" }, head, h("div", { class: "dd-board" }, pp.el, side), bar.el);
    ui.body.replaceChildren(stage);
    ladder.show(players);

    let g = fitCanvas(pp.cv);
    const strokes = [];
    const fit = () => { g = fitCanvas(pp.cv); redraw(g, strokes); };
    const ro = new ResizeObserver(fit); ro.observe(pp.cv);

    // letters to give away as the clock runs down (never more than a third of them)
    const letters = shuffle([...shown(word)].map((c, i) => (/[a-z0-9]/i.test(c) ? i : -1)).filter((i) => i >= 0));
    const maxHints = Math.min(3, Math.floor(letters.length / 3));
    const hintAt = [0.55, 0.7, 0.85].slice(0, maxHints);
    const tellMask = () => { for (const q of guessers) if (!got.has(q.id)) phoneTell(q.id, { t: "dd", step: "guess", artist: artist.name, mask: mask(word, open), ms: Math.round(clockLeft()) }); };
    let clockLeft = () => DRAW_MS;

    const roundOver = new Promise((resolve) => {
      let fin = false;
      const t = life.track(countdown(DRAW_MS, (l) => {
        bar.set(l / DRAW_MS);
        const used = 1 - l / DRAW_MS;
        while (hintAt.length && used >= hintAt[0]) { hintAt.shift(); open.add(letters[open.size]); maskEl.textContent = mask(word, open); tellMask(); }
      }, () => end()));
      clockLeft = () => t.left();
      const say = (q, text, cls = "") => { feed.prepend(h("li", { class: "dd-g " + cls, style: { "--c": `var(${q.color})` } }, chipEl(q), h("b", {}, q.name), h("span", {}, text))); while (feed.children.length > 14) feed.lastChild.remove(); };
      const on = (e) => {
        const { pid, msg } = e.detail;
        if (!msg) return;
        if (pid === artist.id && msg.t === "ddd") {
          if (msg.k === "s") { strokes.push({ c: String(msg.c).slice(0, 9), w: Math.max(2, Math.min(60, +msg.w || 8)), p: (msg.p || []).slice(0, 2).map(Number) }); drawStroke(g, strokes[strokes.length - 1]); }
          else if (msg.k === "m" && strokes.length) { const s = strokes[strokes.length - 1]; const from = s.p.length; s.p.push(...(msg.p || []).map(Number).slice(0, 400)); drawTail(g, s, from); }
          else if (msg.k === "u") { strokes.pop(); redraw(g, strokes); }
          else if (msg.k === "x") { strokes.length = 0; redraw(g, strokes); }
          else if (msg.k === "all" && Array.isArray(msg.s)) { strokes.length = 0; strokes.push(...msg.s.slice(0, 600)); redraw(g, strokes); }
          return;
        }
        if (msg.t === "ddg" && pid !== artist.id && !got.has(pid)) {
          const q = guessers.find((x) => x.id === pid);
          if (!q) return;
          const text = String(msg.text || "").slice(0, 40).trim();
          if (!text) return;
          const v = check(text, word);
          if (v === "yes") {
            const frac = t.left() / DRAW_MS;
            const pts = tens(base * (1 / 3 + (2 / 3) * frac));
            got.set(pid, pts);
            q.score += pts; artist.score += tens(base / 2);
            say(q, `got it! +${pts}`, "good");
            fx.resetStreak(); fx.right();
            phoneTell(pid, { t: "dd", step: "got", word: shown(word), pts, score: q.score });
            P.room.to(artist.id, { t: "dd", step: "fb", text: `${q.name} got it!` }, false);
            ladder.show(players);
            if (got.size >= guessers.length) end();
          } else {
            say(q, v === "close" ? "is close!" : text, v === "close" ? "close" : "");
            P.room.to(pid, { t: "dd", step: "fb", close: v === "close", text }, false);
          }
        }
      };
      P.room.addEventListener("from", on);
      window.addEventListener("gamesroom:leave", () => end(), { once: true });
      function end() { if (fin) return; fin = true; t.stop(); ro.disconnect(); P.room && P.room.removeEventListener("from", on); resolve(); }
    });
    phoneTell(artist.id, { t: "dd", step: "draw", word: shown(word), ms: DRAW_MS });
    tellMask();
    await roundOver;
    if (!life.alive) return;

    /* --- the reveal --- */
    bar.el.remove();
    maskEl.textContent = shown(word).toUpperCase();
    maskEl.classList.add("open");
    const line = new Map();
    for (const q of guessers) line.set(q.id, { ok: got.has(q.id), pts: got.get(q.id) || 0 });
    line.set(artist.id, { ok: got.size > 0, pts: got.size * tens(base / 2) });
    for (const q of guessers) if (!got.has(q.id)) phoneTell(q.id, { t: "dd", step: "wait", text: `It was ${shown(word)}.` });
    phoneTell(artist.id, { t: "dd", step: "wait", text: got.size ? `${got.size} got it. +${got.size * tens(base / 2)}` : "Nobody got it this time." });
    const reveal = h("div", { class: "dd-reveal" }, h("div", { class: "dd-was" }, h("small", {}, "IT WAS"), h("b", {}, shown(word))),
      roundLine(players.filter((p) => line.has(p.id)), line, { phone: false }));
    side.replaceChildren(reveal);
    if (!got.size) fx.wrong();
    ladder.show(players, line);
    await nextOrAuto(stage, players, r + 1 < order.length ? "Next artist" : "Final scores", 8000);
  }
}

/* ---------------- The House draws ---------------- */
function pathLen(d) { const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", d); return p; }

async function houseDraws(ui, players, life, wanted) {
  const deck = deal("dd-house", DOODLES, HOUSE_ROUNDS, (x) => x.w);
  if (wanted && isParty(players)) phoneWait("The House is drawing this time. Pick the answer on your phone.");
  for (let i = 0; i < deck.length && life.alive; i++) {
    const dd = deck[i];
    ui.hud("Round", `${i + 1} of ${deck.length}`);
    const pp = paper();
    const g = document.createElementNS("http://www.w3.org/2000/svg", "g");
    g.setAttribute("transform", "translate(140 10) scale(7.2)");
    g.setAttribute("fill", "none"); g.setAttribute("stroke-linecap", "round"); g.setAttribute("stroke-linejoin", "round");
    pp.svg.append(g);
    // each stroke in turn, like a pen moving: the total time is about 14 seconds
    const paths = dd.d.map((d, k) => { const p = pathLen(d); p.setAttribute("stroke", k === 0 && dd.c ? dd.c : "#1d1d22"); return p; });
    paths.forEach((p) => g.append(p));
    const lens = paths.map((p) => p.getTotalLength() || 1);
    const total = lens.reduce((a, b) => a + b, 0);
    const DRAW = 14_000;
    paths.forEach((p, k) => { p.style.strokeDasharray = lens[k]; p.style.strokeDashoffset = lens[k]; p.style.strokeWidth = "1.1"; });
    const stage = h("div");
    const panel = h("div", { class: "dd-house" }, h("div", { class: "dd-hpaper" }, pp.el, h("div", { class: "dd-pen", "aria-hidden": "true" }, "✎")), stage);
    ui.body.replaceChildren(panel);
    // the pen
    const start = performance.now();
    let drawn = 0, stopped = false;
    const tick = () => {
      if (stopped || !life.alive) return;
      const done = Math.min(1, (performance.now() - start) / DRAW);
      let left = done * total;
      paths.forEach((p, k) => { const v = Math.max(0, Math.min(lens[k], left)); p.style.strokeDashoffset = lens[k] - v; left -= lens[k]; });
      drawn = done;
      if (done < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    const others = shuffle(DOODLES.filter((x) => x.w !== dd.w)).slice(0, 3).map((x) => x.w);
    let endRound; const until = new Promise((r) => (endRound = r));
    const t = life.track(countdown(DRAW + 8000, null, () => endRound()));
    const at = new Map();
    const res = await choiceRound(players, stage, { q: "What's The House drawing?", a: dd.w, w: others }, {
      art: false, reveal: false, life, until, onAnswer: (pid) => at.has(pid) || at.set(pid, drawn),
    });
    t.stop();
    stopped = true;
    paths.forEach((p) => (p.style.strokeDashoffset = 0));
    if (!life.alive) return;
    const line = new Map();
    for (const p of players) {
      const r = res.get(p.id);
      const pts = r.ok ? Math.max(20, tens(200 * (1 - (at.get(p.id) ?? 1)) + 20)) : 0;
      p.score += pts;
      line.set(p.id, { ok: r.ok, pts });
    }
    if (isParty(players)) stage.append(roundLine(players, line));
    else if (res.get(players[0].id).ok) { const fb = stage.querySelector(".feedback"); if (fb && fb.firstChild) fb.firstChild.textContent = `Correct! +${line.get(players[0].id).pts}`; }
    scoreHud(ui, players);
    phoneWait("Next doodle coming up…");
    await nextOrAuto(panel, players, i + 1 < deck.length ? "Next" : "Final scores", 4000);
    await sleep(0);
  }
}
