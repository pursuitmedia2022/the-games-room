// Full House: bingo with trivia in between (Kevin 2026-12-24), on the last night at the bingo hall (2026-12-25),
// which is done up as a 1960s jukebox to go with the theme song. Dotty sings lead in a girl group.
// Everyone has a 4 x 4 card of numbers from 1 to 24. One multiple choice question from Dotty Dabber, then one number drops from the
// cage. Only players who got the question right can dab it; a number somebody missed goes back in the cage. A row scores 50 and a full card wins.
// Whenever more than half the room is wrong, Sir Reginald Wreckham swings his wrecking ball. Too many hits and the hall comes down with no jackpot.
// Party: cards and dabbing are on the phones, a row lets you pinch a number off a rival, and everybody sits at the table with a tiny copy
// of their card. Solo: your card is on the TV, every miss is a swing, and whatever is left standing is worth points.
// The stage is drawn at 1600 x 900 and scaled to the screen (css/fullhouse.css). The hall and the wrecking ball are lib/hall.js.
import { h, shuffle, countdown, lifecycle, timerBar, getPref, setPref } from "../lib/util.js";
import { fresh, markSeen } from "../lib/fresh.js";
import { shell, intro, finish } from "../lib/ui.js";
import { gamePlayers, isParty, collect, party, phoneWait } from "../lib/party.js";
import { answerChip } from "../lib/chips.js";
import { chipEl } from "../lib/players.js";
import { lookFelt, fit } from "../lib/looks.js";
import { bank } from "../data/questions.js";
import { subjectMeta } from "../data/subjects.js";
import { ballCage, ballEl, cageReady, LAND } from "../lib/ballcage.js";
import { newCard, NUMBERS, rowsDone, cardEl, miniCard } from "../lib/fhcard.js";
import { hall, hallReady, hostEl, trioEl, stageOf } from "../lib/hall.js";
import { curtainsOpen } from "../lib/curtain.js";
import { musicStart, themeSong } from "../lib/music.js";
import { fhSfx } from "../lib/fhsfx.js";
import { playFilm, warm } from "../lib/film.js";
import { BINGO_FILM } from "../lib/fhfilm.js";
import { spinsFilm } from "../lib/fhwin.js";
import { brief } from "../lib/brief.js";

const DAB = 10, LINE = 50, SHORT_WIN = 200, STANDING = 20; // STANDING: solo, for every hit the hall could still have taken
// How many hits the hall can take, by number of players. Played out by computer so a room that gets about two in three right
// saves the hall most of the time; an odd-sized room is outvoted more easily, so it gets more.
const HITS = { full: [0, 16, 7, 13, 7, 12, 7, 10, 7], line: [0, 10, 5, 8, 5, 6, 5, 5, 5] };
// What Dotty shouts with each number.
const CALLS = ["", "Kelly’s eye", "One little duck", "Cup of tea", "Knock at the door", "Man alive", "Half a dozen", "Lucky seven", "Garden gate", "Doctor’s orders", "Cock and hen", "Legs eleven", "One dozen", "Unlucky for some", "Valentine’s Day", "Young and keen", "Sweet sixteen", "Dancing queen", "Coming of age", "Goodbye teens", "One score", "Key of the door", "Two little ducks", "Thee and me", "Two dozen"];
const CRASHES = ["There goes the wall", "Mind your heads", "That was holding the roof up", "He’s enjoying this", "That’s not a window", "Hard hats on, everyone", "Is that the moon?", "It’s getting draughty"];
const houseFor = (questions) => Math.max(100, 800 - questions * 10); // quicker full cards are worth more
const colorOf = (p) => (p.color.startsWith("--") ? `var(${p.color})` : p.color);
const names = (list) => (list.length < 2 ? list.map((p) => p.name).join("") : list.slice(0, -1).map((p) => p.name).join(", ") + " and " + list.at(-1).name);

let filmShown = false; // once each time the app is opened, so "play again" goes straight to the cards

export default async function play(root, game) {
  const life = lifecycle();
  lookFelt("house");
  const loading = Promise.all([cageReady(), hallReady(), document.fonts?.load("400 60px Yesteryear").catch(() => {})]);
  const ui = shell(root, game);
  let mode = getPref("fh-mode", "full") === "line" ? "line" : "full";
  const row = h("div", { class: "dd-mode fh-mode", role: "group", "aria-label": "How long a game?" });
  const paint = () => row.replaceChildren(...[["full", "Full house", "Fill your whole card"], ["line", "First line", "A shorter game"]].map(([id, t, s]) =>
    h("button", { type: "button", class: "dd-mopt", "aria-pressed": String(mode === id), onclick: () => { mode = id; setPref("fh-mode", id); paint(); } }, h("b", {}, t), h("small", {}, s))));
  paint();
  const film = !filmShown;
  if (film) warm(BINGO_FILM);
  // When the music video is about to play, the start screen has the background tune and leaves the song to the video.
  themeSong(film ? "fullhouse" : "onenumberaway", "fullhouse");
  await intro(ui.body, game, {
    extra: h("div", {}, h("div", { class: "lbl" }, "How long a game?"), row),
    rules: ["Everyone gets a bingo card with 16 of the numbers from 1 to 24.",
      "Answer Dotty’s question, then one number drops. Only a right answer lets you dab it. Get it wrong and it goes back in the cage.",
      "Sir Reginald wants the hall for a car park. When more than half of you get a question wrong, his wrecking ball swings.",
      "Finish a row for 50 points, then pinch a number off somebody else’s card.",
      "A full card wins the jackpot and saves the hall. If the hall comes down first, nobody gets it."],
  });
  if (!life.alive) return;
  // The lobby has to go before the video: the lounge music plays for as long as a lobby is on the page.
  ui.body.querySelector(".lobby3")?.remove();
  if (film) {
    filmShown = true;
    if (party.room) phoneWait("Eyes on the TV. Dotty and the girls are on!");
    await playFilm(BINGO_FILM, gamePlayers());
    if (!life.alive) return;
  }
  musicStart("fullhouse"); // the end page takes over from it
  await brief(game); if (!life.alive) return;
  await loading;
  if (!life.alive) return;
  const hold = (ms) => new Promise((r) => life.track(countdown(ms, null, r))); // waits, and stands still while the game is paused

  const players = gamePlayers(), solo = !isParty(players), me = players[0];
  for (const p of players) { p.card = newCard(); p.got = new Set(); p.rows = 0; }
  const deck = fresh("q", bank("mixed")), inCage = new Set(NUMBERS), cage = ballCage(NUMBERS);
  const HP = HITS[mode][Math.min(8, players.length)]; let hits = 0;

  /* ---------- the stage ---------- */
  const place8 = Math.min(190, 1240 / players.length), size = players.length > 6 ? 94 : 108;
  const bar = timerBar(), left = h("div", { class: "fh-board" }), moment = h("div", { class: "fh-moment" }), meta = h("div", { class: "meta" });
  const room = hall(fhSfx, hold), reg = h("div", { class: "fh-reg" }, hostEl("reg"));
  const seats = new Map(players.map((p, i) => {
    const seat = { chip: chipEl(p, "fh-chip"), mark: h("i", { class: "fh-mark" }), score: h("em"), card: h("div", { class: "fh-tiny" }) };
    seat.el = h("div", { class: "fh-seat", style: { left: `${800 + (i - (players.length - 1) / 2) * place8}px`, "--s": `${size}px`, "--w": `${place8 - 8}px` } }, seat.chip, seat.mark, solo ? null : [h("b", {}, h("span", {}, p.name), seat.score), seat.card]);
    return [p.id, seat];
  }));
  const seated = () => solo || players.forEach((p) => { const s = seats.get(p.id); s.score.textContent = p.score; s.card.replaceChildren(miniCard(p.got)); });
  const marks_ = (fn) => players.forEach((p) => { seats.get(p.id).el.className = "fh-seat " + (fn(p) || ""); });
  const stage = h("div", { class: "fh-stage" + (solo ? " solo" : ""), id: "fh" }, meta, room.back, reg, cage.el, h("div", { class: "fh-row" }, [...seats.values()].map((s) => s.el)), left, room.front, moment);
  const mine = solo ? cardEl(me.card, me.got, colorOf(me)) : null;
  if (solo) left.after(h("div", { class: "fh-mine" }, h("small", {}, "Your card"), mine.el));
  seated();
  const place = () => {
    if (!stage.isConnected && placed) { window.removeEventListener("resize", place); return; }
    const lp = document.documentElement.classList.contains("lphone"), x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0;
    const k = lp ? Math.min(w / 1600, innerHeight / 760) : Math.min(w / 1600, innerHeight / 900);
    stage.style.transform = `translate(${x0 + w / 2 - 800 * k}px, ${innerHeight / 2 - (lp ? 420 : 450) * k}px) scale(${k})`;
  };
  let placed = false;
  ui.body.replaceChildren(bar.el, stage); place(); placed = true;
  window.addEventListener("resize", place);
  cage.draw();
  const hudNow = (no) => { ui.hud("Question", no); ui.hud("Hits left", HP - hits, HP - hits <= 2); if (solo) ui.hud("Score", me.score); };

  let no = 0; // the question we are on

  /* ---------- phones ---------- */
  const tell = (p, msg) => p.remote && party.room?.to(p.id, { t: "fh", card: p.card, got: [...p.got], ...msg });
  const tellAll = (fn) => players.forEach((p) => { const m = fn(p); if (m) tell(p, m); });

  /** Somebody says something, straight onto the wall. */
  async function say(who, title, line, ms) {
    left.className = "fh-board talk" + (who === "dotty" ? " trio" : ""); left.replaceChildren(who === "dotty" ? trioEl() : hostEl(who, "big"), h("div", { class: "fh-says" }, h("div", { class: "fh-big" }, title), h("p", { class: "fh-line" }, line)));
    fhSfx(who); await hold(ms);
  }

  /* ---------- one question: Map(player id -> right or wrong); .silent when nobody answered ---------- */
  async function question(q, no) {
    const opts = shuffle([q.a, ...q.w]);
    const make = (o, i) => { const b = h(solo ? "button" : "div", { class: "fh-ans" }, answerChip(i, "key"), h("span", { class: "label" }, o)); b.dataset.value = o; return b; };
    const btns = opts.map(make), text = h("p", { class: "question" }, q.q);
    meta.replaceChildren(...subjectMeta(q.s).filter(Boolean));
    left.className = "fh-board ask"; marks_(() => "");
    left.replaceChildren(h("div", { class: "fh-panel" }, h("div", { class: "fh-ask" }, hostEl("dotty"), h("div", {}, h("div", { class: "fh-k" }, `Dotty’s question ${no}`), text)), h("div", { class: "fh-answers" }, btns)));
    fit(text, solo ? 30 : 34, 20); btns.forEach((b) => fit(b.lastChild, 24, 14));
    hudNow(no); fhSfx("deal");
    const res = new Map(); let silent = false;
    if (solo) {
      const picked = await new Promise((done) => {
        const t = life.track(countdown(20_000, (l) => bar.set(l / 20_000), () => end(null)));
        const key = (e) => { const i = "1234".indexOf(e.key) >= 0 ? +e.key - 1 : "abcd".indexOf(e.key.toLowerCase()); if (e.key.length === 1 && btns[i]) { e.preventDefault(); end(opts[i]); } };
        function end(v) { t.stop(); window.removeEventListener("keydown", key); window.removeEventListener("gamesroom:leave", bye); btns.forEach((b) => (b.disabled = true)); done(v); }
        const bye = () => end(null);
        window.addEventListener("gamesroom:leave", bye);
        window.addEventListener("keydown", key);
        btns.forEach((b, i) => (b.onclick = () => end(opts[i])));
        btns[0].focus({ preventScroll: true });
      });
      res.set(me.id, { ok: picked === q.a }); silent = picked === null;
      btns.forEach((b) => picked && b.dataset.value === picked && picked !== q.a && b.classList.add("wrong"));
    } else {
      const ans = await collect(players, { kind: "choice", q: q.q, options: opts, skin: "lk-house" }, { ms: 15_000, bar, onAnswer: (pid) => { seats.get(pid)?.el.classList.add("in"); fhSfx("lock"); } });
      players.forEach((p) => res.set(p.id, { ok: ans.get(p.id)?.value === q.a })); silent = !ans.size;
    }
    if (!life.alive) return res;
    btns.forEach((b) => b.classList.add(b.dataset.value === q.a ? "correct" : "off"));
    const good = players.filter((p) => res.get(p.id).ok);
    fhSfx(good.length ? "right" : "wrong");
    if (!solo) {
      marks_((p) => (res.get(p.id).ok ? "good" : "bad"));
      tellAll((p) => ({ step: "card", head: res.get(p.id).ok ? "Right!" : "Not quite", ok: res.get(p.id).ok, note: res.get(p.id).ok ? "Get ready to dab." : `It was ${q.a}. You miss this number.` }));
    }
    res.silent = silent;
    return res;
  }

  /* ---------- the next number: it drops, then whoever got the question right has a few seconds to dab ---------- */
  async function call(n, right) {
    const has = (p) => { const i = p.card.indexOf(n); return i >= 0 && !p.got.has(i); };
    const dabbers = right.filter(has), missed = players.filter((p) => !right.includes(p) && has(p));
    const hole = h("div", { class: "fh-hole" }), kick = h("div", { class: "fh-k" }, "Next number"), shout = h("div", { class: "fh-big" }, "Eyes down"), who = h("div", { class: "fh-who" }), line = h("p", { class: "fh-line" });
    left.className = "fh-board call"; left.replaceChildren(hole, h("div", { class: "fh-says" }, kick, shout, who, line));
    if (solo) line.textContent = right.length ? "Here it comes…" : "You miss this one.";
    fhSfx("cage");
    await cage.spin(n, () => fhSfx("drop"));
    if (!life.alive) return;
    cage.take(); inCage.delete(n);
    const ball = ballEl(n); hole.append(ball);
    // fly from the gold ring to the circle on the left
    const c = cage.el, s = solo ? 170 : 200, bx = c.offsetLeft + LAND[0] * c.offsetWidth - (left.offsetLeft + hole.offsetLeft + s / 2), by = c.offsetTop + LAND[1] * c.offsetHeight - (left.offsetTop + hole.offsetTop + s / 2), k = (LAND[2] * c.offsetWidth) / s;
    ball.animate([{ transform: `translate(${bx}px, ${by}px) scale(${k})` }, { transform: `translate(${bx * 0.45}px, ${by * 0.5 - 90}px) scale(${(k + 1) / 2})`, offset: 0.5 }, { transform: "none" }], { duration: 480, easing: "ease-in-out" });
    await hold(420);
    if (!life.alive) return;
    kick.textContent = `Number ${n}`; shout.textContent = CALLS[n];
    const chips = new Map(dabbers.map((p) => [p.id, chipEl(p, "fh-dabber")]));
    if (!solo) {
      who.replaceChildren(...chips.values());
      line.textContent = dabbers.length ? `${names(dabbers)} can dab it.` : missed.length ? "" : "Not on anyone’s card.";
      seated(); dabbers.forEach((p) => seats.get(p.id).el.classList.add("hop"));
    } else line.textContent = dabbers.length ? "Find it on your card and dab it." : missed.length ? `You had ${n}! It goes back in the cage.` : `${n} isn’t on your card.`;
    if (solo && missed.length) mine.cells[me.card.indexOf(n)].classList.add("miss");

    const marks = new Map(), T = solo ? 12_000 : 8_000;
    const mark = (p) => { if (marks.has(p.id)) return; const i = p.card.indexOf(n); p.got.add(i); p.score += DAB; marks.set(p.id, i); chips.get(p.id)?.classList.add("in"); seats.get(p.id).el.classList.remove("hop"); seated(); fhSfx("dab"); };
    const id = Math.random().toString(36).slice(2, 9);
    let allIn; const all = new Promise((r) => (allIn = r));
    const onMsg = (e) => { const { pid, msg } = e.detail; if (msg?.t !== "fh-dab" || msg.id !== id) return; const p = dabbers.find((x) => x.id === pid); if (!p) return; mark(p); if (marks.size === dabbers.length) allIn(); };
    party.room?.addEventListener("from", onMsg);
    tellAll((p) => dabbers.includes(p) ? { step: "dab", id, n, ms: T, head: CALLS[n], note: "Find it and dab it!" }
      : { step: "card", n, miss: missed.includes(p), head: CALLS[n], note: missed.includes(p) ? `You had ${n}! It goes back in the cage.` : right.includes(p) ? "Not on your card." : "You had to get the question right." });
    let hint = 0;
    if (solo && dabbers.length) {
      mine.open(n, () => { mark(me); allIn(); });
      const col = me.card.indexOf(n) % 4, first = [0, 1, 2, 3].map((r) => mine.cells[r * 4 + col]).find((b) => !b.disabled);
      first?.focus({ preventScroll: true });
      hint = life.track(countdown(4500, null, () => mine.cells[me.card.indexOf(n)].classList.add("hint")));
    }
    if (dabbers.length) {
      const t = life.track(countdown(T, (l) => bar.set(l / T), allIn));
      await all; t.stop(); hint && hint.stop();
      if (!life.alive) return;
      dabbers.forEach(mark); // too slow to find it: it's dabbed for them
      if (solo) { mine.close(); mine.dab(me.card.indexOf(n)); }
    }
    party.room?.removeEventListener("from", onMsg);
    if (missed.length) { inCage.add(n); cage.put(n); if (!solo) line.textContent = `${names(missed)} had it, but missed the question. Back in the cage!`; }
    await hold(missed.length || !dabbers.length ? 1700 : 500);
    if (solo) mine.cells.forEach((b) => b.classList.remove("miss"));
  }

  /* ---------- the wrecking ball ---------- */
  async function crash(silent) {
    hits++; const togo = HP - hits, down = togo <= 0;
    left.replaceChildren(); reg.hidden = true; stage.classList.add("crash");
    tellAll(() => ({ step: "card", ball: true, head: down ? "The hall’s down!" : "Look out!", note: down ? "Nobody gets the jackpot." : "Sir Reginald is taking a swing." }));
    if (down) await room.fall(); else await room.swing(stageOf(hits, HP));
    if (!life.alive) return;
    marks_(() => "jolt");
    const why = silent ? "Nobody answered" : solo ? "You missed it" : "Too many of you missed it";
    left.className = "fh-board smash";
    left.replaceChildren(h("div", { class: "fh-says" }, h("div", { class: "fh-big" }, down ? "Flat as a pancake" : CRASHES[(hits - 1) % CRASHES.length]),
      h("p", { class: "fh-line" }, down ? "Sir Reginald gets his car park, and nobody gets the jackpot." : `${why}, so Sir Reginald takes a swing. ${togo === 1 ? "One more hit" : `${togo} more hits`} and the hall comes down.`)));
    if (down) { reg.hidden = false; reg.className = "fh-reg won"; fhSfx("reg"); }
    hudNow(no);
    await hold(down ? 5200 : hits < 3 || togo < 3 ? 3000 : 2000);
    if (!life.alive || down) return;
    left.replaceChildren(); await room.away();
    stage.classList.remove("crash"); reg.hidden = false; reg.className = "fh-reg in";
  }

  /* ---------- a finished row lets you pinch a number you need off a rival: best of all one they have dabbed (they lose it, unless its
     row is finished), or else one they are still waiting for ---------- */
  async function pinch(lucky) {
    const canGo = (v, n) => { const i = v.card.indexOf(n); return i >= 0 && v.got.has(i) && !rowsDone(v.got).includes(i >> 2); };
    const waiting = (v, n) => { const i = v.card.indexOf(n); return i >= 0 && !v.got.has(i); };
    const offers = new Map(); // thief id -> [{ from, n }], one from each rival, three at most
    for (const p of lucky) {
      const need = p.card.filter((n, i) => !p.got.has(i)), used = new Set(), list = [];
      for (const v of shuffle(players.filter((x) => x !== p))) { const free = shuffle(need).filter((x) => !used.has(x)), n = free.find((x) => canGo(v, x)) || free.find((x) => waiting(v, x)); if (n && list.length < 3) { used.add(n); list.push({ from: v.id, n }); } }
      if (list.length) offers.set(p.id, list);
    }
    const thieves = lucky.filter((p) => offers.has(p.id)); if (!thieves.length) return;
    left.className = "fh-board talk"; left.replaceChildren(h("div", { class: "fh-duo" }, thieves.slice(0, 3).map((p) => chipEl(p, "fh-thief"))), h("div", { class: "fh-says" }, h("div", { class: "fh-big" }, "Light fingers"), h("p", { class: "fh-line" }, `${names(thieves)} can pinch a number off somebody else’s card.`)));
    const id = Math.random().toString(36).slice(2, 9), T = 12_000, picks = new Map();
    let allIn; const all = new Promise((r) => (allIn = r));
    const onMsg = (e) => { const { pid, msg } = e.detail; if (msg?.t !== "fh-pinch" || msg.id !== id || picks.has(pid) || !offers.get(pid)?.[msg.pick]) return; picks.set(pid, offers.get(pid)[msg.pick]); if (picks.size === thieves.length) allIn(); };
    party.room?.addEventListener("from", onMsg);
    tellAll((p) => (offers.has(p.id) ? { step: "pinch", id, ms: T, head: "That’s a line!", hl: rowsDone(p.got), note: "Pinch a number from somebody.", opts: offers.get(p.id).map((o) => { const v = players.find((x) => x.id === o.from); return { n: o.n, name: v.name, color: v.color, icon: v.icon }; }) }
      : { step: "card", head: "Watch your card", note: `${names(thieves)} ${thieves.length > 1 ? "are" : "is"} about to pinch a number.` }));
    const t = life.track(countdown(T, (l) => bar.set(l / T), allIn));
    await all; t.stop(); party.room?.removeEventListener("from", onMsg);
    if (!life.alive) return;
    for (const p of thieves) {
      const o = picks.get(p.id), v = o && players.find((x) => x.id === o.from), at = o ? p.card.indexOf(o.n) : -1;
      if (!o || p.got.has(at) || !(canGo(v, o.n) || waiting(v, o.n))) continue;
      const lost = canGo(v, o.n); // no pick, or somebody else got there first
      p.got.add(at); p.score += DAB;
      if (lost) { v.got.delete(v.card.indexOf(o.n)); v.score = Math.max(0, v.score - DAB); }
      if (lost && !inCage.has(o.n)) { inCage.add(o.n); cage.put(o.n); } // so the victim can win it back
      left.replaceChildren(h("div", { class: "fh-duo" }, chipEl(p, "fh-thief")), h("div", { class: "fh-says" }, h("div", { class: "fh-big" }, "Pinched!"), h("p", { class: "fh-line" }, lost ? `${p.name} takes ${o.n} off ${v.name}.` : `${p.name} takes ${o.n} from under ${v.name}’s nose.`)));
      const a = seats.get(v.id).el.offsetLeft, b = seats.get(p.id).el.offsetLeft, fly = ballEl(o.n, "fh-loot"); fly.style.left = b - 35 + "px"; stage.append(fly);
      fly.animate([{ transform: `translate(${a - b}px, 0)` }, { transform: `translate(${(a - b) / 2}px, -170px) scale(1.5)` }, { transform: "none" }], { duration: 900, easing: "ease-in-out" });
      fhSfx("pinch"); await hold(900); fly.remove(); if (!life.alive) return;
      seated(); seats.get(v.id).el.className = "fh-seat jolt"; seats.get(p.id).el.className = "fh-seat hop";
      tell(p, { step: "card", ok: true, n: o.n, head: "Got it!", note: `You pinched ${o.n} from ${v.name}.` }); tell(v, { step: "card", ok: false, n: o.n, miss: true, head: "Oi!", note: lost ? `${p.name} pinched your ${o.n}. It’s back in the cage.` : `${p.name} got to your ${o.n} first. You can still win it.` });
      await hold(1500); if (!life.alive) return;
    }
    marks_(() => "");
  }

  /* ---------- LINE! and FULL HOUSE! ---------- */
  async function celebrate(p, n, full, sub) {
    const big = cardEl(p.card, p.got, colorOf(p)); big.light(full ? [0, 1, 2, 3] : rowsDone(p.got));
    const bits = full ? h("div", { class: "fh-bits", "aria-hidden": "true" }, Array.from({ length: 70 }, (_, i) => h("i", { style: { left: `${Math.random() * 100}%`, background: ["#ffe08a", "#fff", "#2fd0c8", "#ff5a4a"][i % 4], animationDelay: `${(Math.random() * 1.6).toFixed(2)}s`, animationDuration: `${(2.2 + Math.random() * 1.8).toFixed(2)}s` } }))) : null;
    moment.replaceChildren(...[h("div", { class: "fh-say" }, h("div", { class: "fh-k" }, `Number ${n}`), h("div", { class: "fh-big" + (full ? " full" : "") }, full ? "Full house!" : "That’s a line!"), h("p", {}, sub)),
      h("div", { class: "fh-show" }, big.el, chipEl(p, "fh-star")), bits].filter(Boolean));
    stage.classList.add("said"); fhSfx(full ? "house" : "line");
    await hold(full ? 5200 : 3200);
    stage.classList.remove("said"); moment.replaceChildren();
  }

  /* ---------- the game ---------- */
  let quiet = 0, lines = 0, winners = [];
  hudNow(1);
  await curtainsOpen();
  if (!life.alive) return;
  await say("dotty", "Last night at the bingo hall", "Evening, my loves! Eyes down, and let’s go out with a bang.", 3600);
  if (!life.alive) return;
  await say("reg", "A bang, you say?", solo ? "Every one you miss, I swing. It’ll make a lovely car park." : "When most of you are wrong, I swing. It’ll make a lovely car park.", 4200);
  if (!life.alive) return;
  reg.classList.add("in");
  while (life.alive && !winners.length) {
    const q = deck[no++ % deck.length]; markSeen("q", q);
    const res = await question(q, no);
    if (!life.alive) return;
    await hold(1900);
    if (!life.alive) return;
    quiet = res.silent ? quiet + 1 : 0;
    if (quiet >= 6) break; // everyone has wandered off
    const right = players.filter((p) => res.get(p.id).ok);
    if (players.length - right.length > players.length / 2) { await crash(res.silent); if (!life.alive) return; if (hits >= HP) break; }
    if (!right.length) continue; // nobody can dab, so no number drops
    const pool = [...inCage], n = pool[Math.floor(Math.random() * pool.length)];
    await call(n, right);
    if (!life.alive) return;
    const fresh_ = [];
    for (const p of players) { const r = rowsDone(p.got).length; if (r > p.rows) { p.score += (r - p.rows) * LINE; p.rows = r; fresh_.push(p); } }
    const full = players.filter((p) => p.got.size === 16);
    winners = full.length ? full : mode === "line" ? fresh_ : [];
    winners.forEach((p) => (p.score += (full.length ? houseFor(no) : SHORT_WIN) + (solo ? (HP - hits) * STANDING : 0)));
    seated();
    hudNow(no);
    if (solo && fresh_.length) mine.light(rowsDone(me.got));
    const tail = (p) => (solo ? "" : ` to ${p.name}`);
    if (winners.length) {
      tellAll((p) => ({ step: "card", hl: rowsDone(p.got), ok: winners.includes(p), head: winners.includes(p) ? "You win!" : `${names(winners)} ${winners.length > 1 ? "win" : "wins"}!`, note: full.length ? "Full house!" : "First line!" }));
      for (const p of winners) { await celebrate(p, n, !!full.length, solo ? `${no} questions, and the hall’s still standing.` : `${p.name} ${winners.length > 1 ? "shares the jackpot" : "takes the jackpot"}, and the hall is saved.`); if (!life.alive) return; }
    } else if (fresh_.length) {
      tellAll((p) => fresh_.includes(p) && { step: "card", hl: rowsDone(p.got), ok: true, head: "That’s a line!", note: `${LINE} points` });
      // the first line of the game gets the whole screen, later ones stay quick
      if (!lines) { await celebrate(fresh_[0], n, false, `${LINE} points${fresh_.length > 1 ? ` each to ${names(fresh_)}` : tail(fresh_[0])}`); }
      else { left.className = "fh-board talk trio"; left.replaceChildren(trioEl(), h("div", { class: "fh-says" }, h("div", { class: "fh-big" }, "That’s a line!"), h("p", { class: "fh-line" }, `${LINE} points${fresh_.length > 1 ? " each" : ""}${solo ? "" : ` to ${names(fresh_)}`}.`))); fhSfx("line"); await hold(1900); }
      lines += fresh_.length;
      if (!solo) {
        await pinch(fresh_); if (!life.alive) return;
        // a pinched number can finish a row, or even the card
        for (const p of players) { const r = rowsDone(p.got).length; if (r > p.rows) { p.score += (r - p.rows) * LINE; p.rows = r; } }
        winners = players.filter((p) => p.got.size === 16); winners.forEach((p) => (p.score += houseFor(no))); seated();
        if (winners.length) tellAll((p) => ({ step: "card", hl: rowsDone(p.got), ok: winners.includes(p), head: winners.includes(p) ? "You win!" : `${names(winners)} ${winners.length > 1 ? "win" : "wins"}!`, note: "Full house!" }));
        for (const p of winners) { await celebrate(p, n, true, `${p.name} pinches the last number and takes the jackpot.`); if (!life.alive) return; }
      }
    }
  }
  if (!life.alive) return;
  window.removeEventListener("resize", place);
  if (winners.length && hits < HP) { // the winner's film, if the hall is still standing. Whoever has the most points stars in it, the same as on the end page
    const top = Math.max(...players.map((p) => p.score));
    if (party.room) phoneWait("Eyes on the TV! Everybody on the record.");
    await playFilm(spinsFilm(players.filter((p) => p.score === top)), players); if (!life.alive) return;
  }
  finish(ui.body, game, players, {
    lines: hits >= HP ? [`The hall came down on question ${no}. No jackpot tonight.`] : !winners.length ? ["Nobody filled their card this time."]
      : solo ? [`${mode === "line" ? "A line" : "Full house"} in ${no} questions. The hall could have taken ${HP - hits} more ${HP - hits === 1 ? "hit" : "hits"}.`] : [`${names(winners)} got ${mode === "line" ? "the first line" : "the full house"} on question ${no} and saved the hall.`],
    onAgain: () => play(root, game),
    end: solo && (!winners.length || hits >= HP) ? { winners: [] } : {},
  });
}
