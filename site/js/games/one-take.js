// One Take: "Live at Eight" (Kevin 2026-12-25). A live quiz show where everybody stands on a trapdoor. One question for all, and one wrong
// answer (or running out of time) opens your trapdoor. Every question brings in more viewers, and the more people are watching, the
// more a right answer is worth. Three rounds, and the last one standing in a round wins its bonus; anyone who has fallen sits in the crowd
// and throws tomatoes to blur a rival's answers. Friends in the room play on their phones. On your own, Press Play (Kevin 2026-12-27) finds
// people in other homes, with computer players in the empty seats, and you answer on this screen: every screen plays the same show from the
// same seed and they wait for each other at each step (lib/online.js), so with a table nothing here may use Math.random or a clock to decide.
// It happens in a gold theatre with green podiums, and Rex Sparkle hosts it (Kevin 2026-12-28; lib/rex.js has everything he says).
// The stage is drawn at 1600 x 900 and scaled to the screen (css/live.css).
import { h, shuffle, countdown, lifecycle, timerBar } from "../lib/util.js";
import { fresh, markSeen } from "../lib/fresh.js";
import { shell, intro, finish } from "../lib/ui.js";
import { earn, tally } from "../lib/trophies.js";
import { gamePlayers, collect, party, phoneWait, COLORS } from "../lib/party.js";
import { answerChip } from "../lib/chips.js";
import { chipEl } from "../lib/players.js";
import { lookFelt, fit } from "../lib/looks.js";
import { themeSong, musicStart } from "../lib/music.js";
import { playFilm, warm } from "../lib/film.js";
import { LIVE_FILM } from "../lib/laefilm.js";
import { boogieFilm } from "../lib/laewin.js";
import { bank } from "../data/questions.js";
import { factsFor } from "../data/facts.js";
import { findPlayers, cpuIcon } from "../lib/findplayers.js";
import { mix } from "../data/seats.js";
import { holdCurtain } from "../lib/curtain.js";
import { TOMATO, SPLAT, people, laeSfx, studioLights, marquee } from "../lib/live.js";
import { rexHost, rexArt } from "../lib/rex.js";
import { rexScene } from "../lib/rexscenes.js";
import { brief } from "../lib/brief.js";

const MS = 15_000, ROUNDS = 3, MAX_Q = 14; // a round with nobody falling ends after MAX_Q questions
const RULES = 3; // change this whenever the way the game is worked out changes: only screens with the same number and the same questions meet
const CPU_RIGHT = [0.9, 0.78, 0.6]; // how often a computer player gets an easy, middling or hard one
const DECK = [8, 12, 30]; // easy, middling and hard questions each home brings to the table
const TOMATOES = 3, BLUR = 3000;
const FLOOR = 685; // where the chips stand
const svg = (cls, html) => { const e = h("div", { class: cls, "aria-hidden": "true" }); e.innerHTML = html; return e; };
const names = (l) => (l.length < 2 ? l[0] || "" : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);
const stop = (s) => (/[.!?]$/.test(s) ? "" : ".");
const art = () => Promise.all(["stage", "podiums"].map((n) => new Promise((done) => { const i = new Image(); i.onload = i.onerror = done; i.src = `/brand/one-take/${n}.webp`; })).concat(rexArt()));

const EVERY = bank(); // questions travel as their number in this list
const number = new Map(EVERY.map((q, i) => [q.q, i]).reverse());
let version = "";
const versionOf = () => { if (!version) { let a = 7; for (const q of EVERY) for (const t of [q.q, q.a]) for (let i = 0; i < t.length; i++) a = Math.imul(a ^ t.charCodeAt(i), 16777619); version = `${RULES}-${EVERY.length}-${a >>> 0}`; } return version; };

let filmShown = false; // once each time the app is opened, so "play again" goes straight to the first question

export default async function play(root, game) {
  const life = lifecycle();
  lookFelt("onetake"); // the lobby keeps its usual blue (Kevin 2026-12-25: a redesign leaves the lobby alone)
  const loading = art(), ui = shell(root, game);
  let film = !filmShown, table = null;
  if (film) warm(LIVE_FILM);
  // When the intro film is about to play, the start screen has the house band and leaves the song to the film, so nobody hears it twice in a row.
  themeSong(film ? "houseband" : "liveateight", "houseband");
  const subject = await intro(ui.body, game, {
    subjects: true,
    find: async (box) => { if (gamePlayers().length > 1) return true; table = await findPlayers(box, game, versionOf()); return !!table; },
    rules: ["You are live on TV and standing on a trapdoor. Everyone gets the same question.", "A wrong answer, or no answer in 15 seconds, opens your trapdoor.",
      "Quick answers bring in more viewers. The more people watching, the more a right answer is worth.",
      "Fallen? You’re in the crowd now. Throw tomatoes to blur somebody’s answers.",
      "Last one standing wins the round. Three rounds, and the best score wins the show.", "On your own? Press Play and we find people to play against. Computer players take the empty seats."],
  });
  if (!life.alive) return;
  const own = gamePlayers(), me = table ? { ...own[0], seat: table.me } : null;
  const players = table ? table.seats.map((s, i) => (i === table.me ? Object.assign(me, { name: s.name, icon: s.icon, color: s.color }) : { id: `seat${i}`, seat: i, ...s, remote: false, score: 0 })) : own;
  if (table) { // if anybody hasn't seen the intro film yet, the whole table watches it together
    const wants = table.step("film", film, 9000); holdCurtain(wants);
    film = Object.values((await wants).vals).includes(true);
    if (!life.alive) return;
  }
  // The studio starts here. The lobby has to go before the film: the lounge music plays for as long as a lobby is on the page.
  ui.body.querySelector(".lobby3")?.remove();
  lookFelt("live");
  if (film) {
    filmShown = true;
    if (party.room) phoneWait("Eyes on the TV. We’re live in five!");
    await playFilm(LIVE_FILM, players);
    if (!life.alive) return;
    warm(rexScene("dressing"));
  }
  const music = musicStart("houseband");
  const together = !!table?.others().length; // people in other homes: everybody reads at the same time, and nobody can keep them all waiting
  if (together) { await table.step("seen", null, 20_000); if (!life.alive) return; }
  await brief(game, players, { limit: together ? 15_000 : 0 }); if (!life.alive) return;
  await loading;
  if (!life.alive) return;

  players.forEach((p) => { p.out = false; p.tomatoes = 0; });
  const inPlay = () => players.filter((p) => !p.out), crowd = () => players.filter((p) => p.out);
  const all = fresh("q", bank(subject)); let byLevel = [1, 2, 3].map((d) => all.filter((q) => q.d === d));
  if (table) { // every home brings questions from the subject it picked, and they take turns
    const got = await table.step("deck", byLevel.map((l, i) => l.slice(0, DECK[i]).map((q) => number.get(q.q))), 9000), used = new Set();
    const decks = Object.keys(got.vals).sort().map((s) => got.vals[s]).filter((v) => Array.isArray(v) && v.length === 3 && v.every(Array.isArray));
    byLevel = [1, 2, 3].map((d, l) => { const out = []; for (let i = 0; i < DECK[l]; i++) for (const deck of decks) { const q = EVERY[deck[l][i]]; if (q?.d === d && !used.has(q.q)) { used.add(q.q); out.push(q); } } return out; });
    if (!life.alive) return;
  }
  /** The next question: easy ones open a round, then they get harder. */
  const deal = (n) => { const want = n < 2 ? 0 : n < 5 ? 1 : 2; for (const l of [want, 1, 2, 0]) if (byLevel[l].length) return byLevel[l].shift(); return null; };
  let viewers = 1_000_000, live = false; // live: a question is open, so tomatoes count
  const worth = () => Math.round(viewers / 10_000);
  const tell = (p, msg, keep = true) => p.remote && party.room?.to(p.id, { t: "lae", ...msg }, keep);
  const card = (p) => ({ id: p.id, name: p.name, icon: p.icon, color: p.color });

  /* ---------- the studio ---------- */
  const n = players.length, gap = Math.min(277, 1240 / n), size = n > 6 ? 0.8 : 0.9, mid = n > 4 ? 860 : 800; // a full row stands a little to the right, because Rex is on the left
  const line = timerBar(), foot = marquee(ROUNDS), bar = { el: line.el, set: (f) => { line.set(f); foot.time(f, MS); if (f < 0.32) nudge(); } }, scr = h("div", { class: "ls-scr", "aria-live": "polite" }), count = h("b", {}, people(viewers)), more = h("i", { class: "ls-more" });
  const seats = h("div", { class: "ls-seats" }), hint = h("p", { class: "ls-hint" }), box = h("div", { class: "ls-box ls-crowd" }, h("small", {}, "In the crowd"), seats, hint); box.hidden = true;
  const beams = h("div", { class: "ls-beams", "aria-hidden": "true" }), row = h("div", { class: "ls-row" }), spot = new Map();
  players.forEach((p, i) => {
    const x = mid + (i - (n - 1) / 2) * gap, c = Math.max(0, COLORS.indexOf(p.color)), chip = chipEl(p, "ls-chip"), tag = h("span", { class: "ls-tag" }), pts = h("span", { class: "ls-pts" });
    const beam = h("div", { class: "ls-beam", style: { left: `${x - 120 + (800 - x) * 0.06}px`, "--c": `var(${p.color})` } });
    const el = h("div", { class: "ls-p", style: { left: `${x}px`, "--c": `var(${p.color})`, "--trap": String(c), "--k": String(size), "--w": `${gap - 12}px` } },
      h("div", { class: "ls-trap" }, h("div", { class: "ls-name" }, h("b", {}, p.cpu ? cpuIcon() : null, p.name), pts)), h("div", { class: "ls-well" }, chip), tag);
    el.classList.toggle("me", p === me);
    beams.append(beam); row.append(el); spot.set(p.id, { x, el, chip, tag, pts, beam });
  });
  const heads = svg("ls-heads", `<svg viewBox="0 0 2000 200" fill="#0c0628">${Array.from({ length: 34 }, (_, i) => `<circle cx="${i * 62 - 20 + (i % 3) * 9}" cy="${58 + (i * 13) % 14}" r="${30 + (i * 7) % 9}"/>`).join("")}</svg>`);
  const air = h("div", { class: "ls-box ls-air" }, h("em", {}, "Live"), count, h("span", {}, "people watching"), more);
  const lights = studioLights(), rex = rexHost(table ? (k) => table.rng(k) : () => Math.random, n);
  const stage = h("div", { class: "ls-stage", id: "ls" }, h("div", { class: "ls-bg" }), lights.el, beams, scr, air, box, rex.el, row, heads);
  let placed = false;
  const place = () => {
    if (!stage.isConnected && placed) { window.removeEventListener("resize", place); return; }
    const lp = document.documentElement.classList.contains("lphone"), x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0;
    const k = lp ? Math.min(w / 1540, innerHeight / 780) : Math.min(w / 1600, innerHeight / 900);
    stage.style.transform = `translate(${x0 + w / 2 - 800 * k}px, ${innerHeight / 2 - (lp ? 470 : 450) * k}px) scale(${k})`; foot.size(k, w); if (!lp) heads.style.top = `${Math.max(772, 450 + innerHeight / 2 / k - 198)}px`; // on a squarer screen the crowd sits just above the bottom row
  };
  ui.body.replaceChildren(bar.el, stage, foot.el); place(); placed = true;
  window.addEventListener("resize", place);

  /** Waits, standing still while the game is paused. skip: a click, Enter or Space moves on early. */
  const hold = (ms, skip = false) => new Promise((done) => {
    if (!life.alive) return done();
    const t = life.track(countdown(ms, null, () => end()));
    const key = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); end(); } };
    function end() { t.stop(); window.removeEventListener("keydown", key); stage.removeEventListener("click", end); window.removeEventListener("gamesroom:leave", end); done(); }
    window.addEventListener("gamesroom:leave", end);
    if (skip) setTimeout(() => { window.addEventListener("keydown", key); stage.addEventListener("click", end); }, 500);
  });
  /** A step that every screen at the table finishes together. A computer player takes over from anybody who has left. */
  async function sync(k, value = null, wait = 8000) { return settle(await table.step(k, value, wait)); }
  function settle(res) {
    for (const s of res.gone) { const p = players[s]; if (p.cpu || p === me) continue; p.cpu = table.seats[s].cpu = true; spot.get(p.id).el.querySelector(".ls-name b").replaceChildren(cpuIcon(), p.name); }
    return res;
  }
  /** Time to read, until everybody at the table is ready. A press says you are. */
  async function rest(k, ms) {
    await hold(ms, true);
    if (!table || !life.alive) return;
    const late = setTimeout(() => { if (table.others().length && scr.firstChild) scr.firstChild.append(h("p", { class: "ls-wait" }, "Waiting for the others")); }, 400);
    await sync(k, null, ms + 4000); clearTimeout(late);
  }
  const paint = () => players.forEach((p) => { const s = spot.get(p.id); s.pts.textContent = !p.out ? p.score.toLocaleString() : turn ? "Off air" : "Stand by"; s.el.classList.toggle("out", p.out); s.beam.classList.toggle("off", p.out); });
  const tag = (p, text = "", cls = "") => { const t = spot.get(p.id).tag; t.textContent = text; t.className = `ls-tag ${text ? "on" : ""} ${cls}`; };
  let roll = null;
  function audience(add) {
    const from = viewers; viewers = Math.max(500_000, Math.min(99_000_000, viewers + add)); const to = viewers;
    more.textContent = `+${people(to - from)}`; more.classList.remove("go"); void more.offsetWidth; more.classList.add("go");
    roll?.stop(); roll = life.track(countdown(1200, (l) => { count.textContent = people(to - (to - from) * (l / 1200) ** 2); }, () => { count.textContent = people(to); }));
    fit(count, 50, 34);
  }
  function show(...kids) { scr.replaceChildren(h("div", { class: "ls-in" }, kids.flat())); return scr.firstChild; }
  const seat = () => { box.hidden = !crowd().length; seats.replaceChildren(...crowd().map((p) => { const s = h("div", { class: "ls-seat", "data-pid": String(p.id) }, chipEl(p, "ls-mini"), h("span", {}, String(p.tomatoes)), svg("ls-t", TOMATO)); s.setAttribute("aria-label", `${p.name}, ${p.tomatoes} tomatoes`); return s; })); };
  const sendCrowd = (open) => crowd().forEach((p) => tell(p, { step: "crowd", open, left: p.tomatoes, on: inPlay().map(card) }));
  let q_n = 0;

  /* ---------- trapdoors ---------- */
  async function rise(list) {
    stage.classList.remove("before");
    lights.mood("party");
    laeSfx("rise");
    list.forEach((p) => { const s = spot.get(p.id); p.out = false; s.el.classList.remove("fell"); s.el.classList.add("open", "clip"); s.chip.animate([{ transform: "translateY(230px)" }, { transform: "translateY(-46px)", offset: 0.75 }, { transform: "none" }], { duration: 900, easing: "cubic-bezier(.3,.8,.4,1)", fill: "both" }); });
    paint(); seat();
    await hold(780);
    list.forEach((p) => spot.get(p.id).el.classList.remove("open", "clip"));
  }
  async function drop(list) {
    list.forEach((p) => { p.out = true; const s = spot.get(p.id); s.el.classList.add("shake"); });
    lights.mood("red");
    await hold(620);
    laeSfx("doors"); rex.lid();
    list.forEach((p, i) => { const s = spot.get(p.id); s.el.classList.remove("shake"); s.el.classList.add("open", "clip"); tag(p);
      s.chip.animate([{ transform: "none" }, { transform: "translateY(-26px) rotate(-6deg)", offset: 0.22, easing: "cubic-bezier(.6,0,.9,.5)" }, { transform: "translateY(260px) rotate(-38deg)" }], { duration: 760, delay: i * 90, fill: "both" }); });
    await hold(800 + list.length * 90);
    list.forEach((p) => { p.tomatoes = TOMATOES - 1; spot.get(p.id).el.classList.add("fell"); }); // topped up to three when the next question opens
    paint(); seat();
  }

  /* ---------- Rex ---------- */
  let nudged = 0, dodged = 0, spoke = 0; // the last question he hurried people up in, joked about a tomato in, and talked over
  const other = (l, k) => (l.length ? l[Math.floor((table ? table.rng(k)() : Math.random()) * l.length)].name : "");
  function nudge() { if (!live || nudged === turn || spoke === turn) return; nudged = turn; rex.say("hurry", { ms: 2600 }); }
  /** What he has to say about how a question went. */
  function react({ jam, fall, res, left }) {
    if (jam) return rex.say(quiet ? "quiet" : "jam", { mood: "shock" });
    if (!fall.length) return rex.say("safe");
    const a = fall[0], late = fall.length === 1 && res.get(a.id).value === null;
    rex.say(late ? "late" : fall.length > 1 ? "falls" : "fall", { a: a.name, b: left[0]?.name, mood: late ? "sly" : "grin" });
  }

  /* ---------- tomatoes ---------- */
  const answered = new Set(), hits = new Map();
  /** May this one be thrown? "" or the reason why not. */
  const cannot = (to) => (!live || to.out || answered.has(to.id) ? `Too late, ${to.name} has answered` : hits.get(to.id)?.until > performance.now() || hits.get(to.id)?.n >= 2 ? `${to.name} is already covered in tomato` : "");
  function toss(from, to) {
    from.tomatoes = Math.max(0, from.tomatoes - 1); hits.set(to.id, { n: (hits.get(to.id)?.n || 0) + 1, until: performance.now() + BLUR + 700 });
    const a = seats.querySelector(`[data-pid="${CSS.escape(String(from.id))}"]`), i = crowd().indexOf(from), s = spot.get(to.id), x0 = 1290 + (i % 4) * 72, y0 = 210 + Math.floor(i / 4) * 72, x1 = s.x, y1 = FLOOR - 60;
    if (a) a.children[1].textContent = from.tomatoes;
    const fly = svg("ls-fly", TOMATO), up = Math.min(y0, y1) - 90; stage.append(fly); laeSfx("throw");
    fly.animate(Array.from({ length: 9 }, (_, j) => { const t = j / 8, u = 1 - t; return { transform: `translate(${u * u * x0 + 2 * u * t * (x0 + x1) / 2 + t * t * x1}px, ${u * u * y0 + 2 * u * t * up + t * t * y1}px) rotate(${-t * 540}deg)` }; }), { duration: 620, fill: "both" }).finished.catch(() => {}).then(() => {
      fly.remove(); if (!life.alive) return;
      if (dodged !== turn) { dodged = turn; rex.say("splat", { a: to.name, b: from.name, mood: "shock", ms: 2600 }); }
      laeSfx("splat"); const sp = svg("ls-splat", SPLAT); s.el.append(sp); setTimeout(() => sp.remove(), BLUR);
      if (!live || answered.has(to.id)) return;
      tell(to, { step: "hit", by: from.name, ms: BLUR }, false);
      if (to === me) smear(from);
    });
  }
  /** A tomato on your own answers: they blur, then clear. */
  function smear(from) {
    const list = scr.querySelector(".ls-answers"); if (!list) return;
    const s = h("div", { class: "ls-smear" }, svg("", SPLAT), h("b", {}, `${from.name} got you!`));
    list.classList.add("blur"); list.after(s); setTimeout(() => { list.classList.remove("blur"); s.remove(); }, BLUR);
  }
  let thrown = []; // the computer players this screen has hit during this question: it puts them off
  /** Your own throw, from your phone or by picking somebody on this screen. */
  function mineAt(from, to) {
    if (!from?.out || !to || from.tomatoes < 1) return;
    const why = cannot(to); if (why) return tell(from, { step: "miss", left: from.tomatoes, why }, false);
    toss(from, to);
    tell(from, { step: "threw", left: from.tomatoes, name: to.name }, false);
    if (table) { table.say({ to: to.seat }); if (to.cpu) thrown.push(to.seat); aims(); }
  }
  /** While you're in the crowd: everybody still standing can be picked to throw at. */
  function aims() {
    if (!me) return;
    const can = live && me.out && me.tomatoes > 0;
    hint.textContent = !me.out ? "" : can ? "Pick who to throw a tomato at" : live ? "You get one more next question" : "";
    players.forEach((p) => { const el = spot.get(p.id).el, old = el.querySelector(".ls-aim"), want = can && !p.out && !answered.has(p.id); if (old && !want) old.remove(); if (!old && want) el.append(h("button", { type: "button", class: "ls-aim", "aria-label": `Throw a tomato at ${p.name}`, onclick: (e) => { e.stopPropagation(); mineAt(me, p); } })); });
    if (can && !stage.contains(document.activeElement)) stage.querySelector(".ls-aim")?.focus({ preventScroll: true });
  }
  const onTomato = (e) => { const { pid, msg } = e.detail; if (msg?.t === "lae-tom") mineAt(players.find((p) => p.id === pid), players.find((p) => p.id === msg.to)); };
  const onSay = (e) => { const from = players[e.detail.seat], to = players[e.detail.m?.to]; if (live && from?.out && from !== me && to && !to.out) toss(from, to); };
  party.room?.addEventListener("from", onTomato); table?.addEventListener("say", onSay);
  window.addEventListener("gamesroom:leave", () => party.room?.removeEventListener("from", onTomato), { once: true });

  /* ---------- one question: Map(player id -> { value, left, ok }) ---------- */
  async function ask(q, opts) {
    lights.mood(); markSeen("q", q); answered.clear(); hits.clear(); thrown = [];
    const playing = inPlay(), local = !!table && !me.out;
    const btns = opts.map((o, i) => { const b = h(local ? "button" : "div", { class: "ls-ans" }, answerChip(i, "key"), h("span", { class: "label" }, o)); b.dataset.value = o; return b; });
    const text = h("p", { class: "question" }, q.q);
    show(text, h("div", { class: "ls-answers" }, btns)); fit(text, 36, 20); btns.forEach((b) => fit(b.lastChild, 23, 13));
    laeSfx("ask"); playing.forEach((p) => tag(p, p === me ? "You" : "")); live = true;
    rex.hush(); if (q_n > 1 && (table ? table.rng(`chat${turn}`)() : Math.random()) < 0.4) { spoke = turn; rex.say("ask", { a: other(playing, `who${turn}`), mood: "sly", ms: 4200 }); }
    sendCrowd(true);
    const res = table ? await askTable(q, opts, playing, btns) : await askPhones(q, opts, playing);
    live = false; aims(); foot.time(null);
    if (!life.alive) return res;
    btns.forEach((b) => { const right = b.dataset.value === q.a; b.classList.add(right ? "correct" : "off"); if (local && !right && res.get(me.id).value === b.dataset.value) b.classList.add("wrong"); });
    playing.forEach((p) => tally(p, res.get(p.id).ok)); playing.forEach((p) => { const r = res.get(p.id), i = opts.indexOf(r.value); tag(p, i < 0 ? "No answer" : `Said ${"ABCD"[i]}`, r.ok ? "good" : "bad"); });
    laeSfx(playing.some((p) => res.get(p.id).ok) ? "right" : "wrong");
    await hold(1300);
    return res;
  }
  const phoneAsk = (q, opts) => ({ kind: "choice", q: q.q, options: opts, skin: "lk-live", look: "rapid", meta: `Worth ${worth()}` });
  /** Everybody is in this room with a phone. */
  async function askPhones(q, opts, playing) {
    const ans = await collect(playing, phoneAsk(q, opts),
      { ms: MS, bar, onAnswer: (pid) => { answered.add(pid); const p = players.find((x) => x.id === pid); if (p) tag(p, "Locked in"); laeSfx("lock"); } });
    return new Map(playing.map((p) => { const a = ans.get(p.id); return [p.id, a ? { value: a.value, left: a.left, ok: a.value === q.a } : { value: null, left: 0, ok: false }]; }));
  }
  /** An online table: you answer on this screen (or on your phone, if you have one here), the computer players think for a while, and the other homes send theirs. */
  async function askTable(q, opts, playing, btns) {
    const k = `q${turn}`, alive = playing.some((p) => !p.cpu); // nobody real left in the round: the computer players get a move on
    const plan = new Map(playing.map((p) => { const r = table.rng(`${k}-${p.seat}`); return [p, { at: (2200 + r() * 6500) * (alive ? 1 : 0.5), luck: r(), wrong: Math.floor(r() * 3) }]; }));
    let sent = false, over = () => {}; const ended = new Promise((r) => (over = r)), timers = [];
    const send = (v) => { if (sent) return; sent = true; table.step(k, v, t.left() + 4000); };
    const t = life.track(countdown(MS, (l) => bar.set(l / MS), () => send(me.out ? { hits: thrown } : { i: null, left: 0 })));
    const locked = (p) => { if (!p || answered.has(p.id)) return; answered.add(p.id); tag(p, "Locked in"); laeSfx("lock"); aims(); if (me.out && playing.every((x) => answered.has(x.id))) send({ hits: thrown }); };
    const pick = (i) => { if (sent || me.out || !btns[i]) return; btns.forEach((b, j) => { b.disabled = true; b.classList.toggle("mine", j === i); }); send({ i, left: Math.round(t.left()) }); locked(me); };
    const onIn = (e) => { if (e.detail.k === k) locked(playing.find((p) => p.seat === e.detail.seat && !p.cpu)); };
    const onKey = (e) => { if (e.key.length !== 1 || e.metaKey || e.ctrlKey || e.altKey) return; const i = Math.max("1234".indexOf(e.key), "abcd".indexOf(e.key.toLowerCase())); if (btns[i]) { e.preventDefault(); pick(i); } };
    window.addEventListener("keydown", onKey); window.addEventListener("gamesroom:leave", over); table.addEventListener("in", onIn);
    table.finished(k).forEach((seat) => onIn({ detail: { k, seat } }));
    for (const p of playing) if (p.cpu) timers.push(setTimeout(() => locked(p), plan.get(p).at));
    for (const p of crowd()) if (p.cpu) { const r = table.rng(`${k}-tom-${p.seat}`), to = playing[Math.floor(r() * playing.length)]; if (r() < 0.4) timers.push(setTimeout(() => { if (live && p.tomatoes > 0 && !cannot(to)) toss(p, to); }, 900 + r() * 3500)); }
    if (me.out) aims();
    else {
      btns.forEach((b, i) => (b.onclick = (e) => { e.stopPropagation(); pick(i); }));
      btns[0].focus({ preventScroll: true });
      if (me.remote) collect([me], phoneAsk(q, opts), { ms: MS, until: ended, onAnswer: (_, value) => pick(opts.indexOf(value)) });
    }
    const got = await Promise.race([table.over(k), ended]);
    over(); t.stop(); timers.forEach(clearTimeout); sent = true;
    window.removeEventListener("keydown", onKey); window.removeEventListener("gamesroom:leave", over); table.removeEventListener("in", onIn);
    btns.forEach((b) => (b.disabled = true));
    if (!life.alive) return new Map();
    const put = Object.values(got.vals).flatMap((v) => (Array.isArray(v?.hits) ? v.hits : [])); settle(got);
    return new Map(playing.map((p) => {
      let v = got.vals[p.seat], i = Number.isInteger(v?.i) ? v.i : -1, left = Math.min(MS, Math.max(0, +v?.left || 0));
      if (!v && p.cpu) { // a computer player, or one who has just sat down for somebody who left
        const c = plan.get(p), skill = (table.rng(`skill-${p.seat}`)() - 0.5) * 0.2, right = c.luck < CPU_RIGHT[q.d - 1] * (alive ? 1 : 0.75) + skill - 0.3 * Math.min(2, put.filter((s) => s === p.seat).length);
        i = right ? opts.indexOf(q.a) : opts.findIndex((o) => o === q.w[c.wrong % q.w.length]); left = MS - c.at;
      }
      const value = opts[i] ?? null;
      return [p.id, { value, left: value === null ? 0 : left, ok: value === q.a }];
    }));
  }

  /* ---------- the show ---------- */
  /** One of Rex's cut scenes. Everybody at an online table watches it together. */
  const scene = async (id, fallen) => {
    rex.hush(); players.forEach((p) => tell(p, { step: "stand", text: "Eyes on the TV!" }));
    await playFilm(rexScene(id, fallen), players); if (!life.alive) return;
    musicStart("houseband"); if (table) await sync(`scene-${id}`, null, 20_000);
  };
  const title = (big, ...lines) => show(h("div", { class: "ls-big" }, big), lines.filter(Boolean).map((l) => (l instanceof Node ? l : h("p", {}, l))));
  const hud = () => { ui.hud("Round", `${round} of ${ROUNDS}`); ui.hud("Question", Math.max(1, q_n)); ui.hud("Worth", worth()); foot.set(round, Math.max(1, q_n), worth()); };
  const nm = (p) => (p === me ? "you" : p.name), big = (t) => t.charAt(0).toUpperCase() + t.slice(1), few = (l) => names(l.slice().sort((a, b) => (b === me) - (a === me)).map(nm)); // you are "you" on your own screen
  let round = 1, quiet = 0, turn = 0, dry = false;
  players.forEach((p) => { p.out = true; spot.get(p.id).el.classList.add("fell"); }); stage.classList.add("before"); foot.set(1, 1, worth()); paint(); box.hidden = true;
  if (film) { await scene("dressing"); if (!life.alive) return; }
  title("Live at Eight", `Tonight’s players: ${names(players.map((p) => p.name))}.`).classList.add("intro");
  players.forEach((p) => tell(p, { step: "stand", text: "You’re on in a moment" }));
  await hold(1600); if (!life.alive) return;
  rex.in(); rex.shine(1); laeSfx("onair");
  await hold(Math.max(3600, rex.say("hello")), true); if (!life.alive) return;
  await hold(rex.say("meet", { a: other(players, "meet"), mood: "sly", ms: 3400 }), true); // the curtain is still opening for the first second or so
  if (table && life.alive) {
    if (table.others().length) scr.firstChild.append(h("p", { class: "ls-wait" }, "Waiting for everybody to get here"));
    await sync("on", null, 20_000); // somebody may still be reading how to play
  }

  for (; round <= ROUNDS && life.alive && !dry && quiet < 3; round++) {
    q_n = 0; hud();
    if (round > 1) { // a cut scene and a word from the sponsor, and then back on the trapdoors. The first show has all six scenes; "play again" has the written adverts instead of two of them
      const advert = async () => {
        if (film) return scene(round === 2 ? "sky" : "roof");
        const { id, ad: [name, claim, aside] } = rex.ad(); title(name, claim).prepend(h("p", { class: "ls-ad" }, "A word from our sponsor"));
        players.forEach((p) => tell(p, { step: "stand", text: "Back after this short break." })); rex.speak(aside, { mood: "sly", ms: 6000, id });
        await rest(`ad${round}`, 6000);
      };
      if (round === 3) await advert(); else if (crowd().length) await scene("pit", crowd()); if (!life.alive) return;
      if (round === 2) await advert(); else await scene("opera"); if (!life.alive) return;
      rex.shine(round); rex.say(`round${round}`, { a: other(players, `r${round}`) });
    }
    if (round > 1) { title(`Round ${round}`, `${people(viewers)} people are watching.`); players.forEach((p) => tell(p, { step: "stand", text: `Round ${round}. Back on your trapdoor!` })); }
    await rise(players); if (!life.alive) return;
    await hold(round > 1 ? 900 : 500);
    for (const c of ["3", "2", "1"]) { if (!life.alive) return; show(h("div", { class: "ls-count" }, c)); laeSfx("count"); await hold(700); }
    if (!life.alive) return;
    laeSfx("onair");
    while (life.alive && q_n < MAX_Q) {
      const q = deal(q_n); if (!q) { dry = true; break; }
      q_n++; turn++; crowd().forEach((p) => { p.tomatoes = Math.min(TOMATOES, p.tomatoes + 1); }); seat(); hud();
      const playing = inPlay(), prize = worth(), res = await ask(q, table ? mix([q.a, ...q.w], table.rng(`o${turn}`)) : shuffle([q.a, ...q.w])); if (!life.alive) return;
      const good = playing.filter((p) => res.get(p.id).ok), bad = playing.filter((p) => !res.get(p.id).ok), jam = !good.length;
      quiet = playing.every((p) => res.get(p.id).value === null) ? quiet + 1 : 0;
      const quick = good.length ? good.reduce((s, p) => s + res.get(p.id).left / MS, 0) / good.length : 0;
      good.forEach((p) => { p.score += prize; });
      const fall = jam ? [] : bad, gain = (good.length ? 150_000 + 40_000 * q_n + 250_000 * quick : 0) + fall.length * 300_000 + (jam ? 100_000 : 0);
      if (fall.length) await drop(fall); if (!life.alive) return;
      if (gain) audience(gain);
      paint(); hud(); playing.forEach((p) => tag(p));
      const left = inPlay(), fact = factsFor(q.key || q.q, q.why)[0], says = (p) => { const v = res.get(p.id).value; return big(v === null ? `${nm(p)} ran out of time.` : `${nm(p)} said ${v}${stop(v)}`); };
      const tail = h("p", { class: "ls-fact" }, fact || "");
      const page = jam ? title("The doors jammed!", `Nobody got it, so everyone stays. It was ${q.a}${stop(q.a)}`, tail)
        : fall.length ? title("Off the air!", fall.length === 1 ? says(fall[0]) : `Down go ${few(fall)}.`, `It was ${q.a}${stop(q.a)}`, tail)
        : title("All still standing!", `It was ${q.a}${stop(q.a)}`, tail);
      if (page.scrollHeight > page.clientHeight + 4) page.classList.add("tight");
      react({ jam, fall, res, left });
      if (jam) laeSfx("jam"); else if (!fall.length) laeSfx("cheer");
      for (const p of playing) { const r = res.get(p.id); tell(p, { step: r.ok ? "safe" : jam ? "jam" : "out", pts: prize, score: p.score, a: q.a, late: r.value === null }); }
      crowd().filter((p) => !fall.includes(p)).forEach((p) => tell(p, { step: "crowd", open: false, left: p.tomatoes, on: left.map(card) }));
      await rest(`p${turn}`, fact ? 6000 : 4200); if (!life.alive) return;
      if (left.length < 2 || quiet >= 3) break;
    }
    if (!life.alive) break;
    if (quiet >= 3) break; // everyone has wandered off
    const won = inPlay(), bonus = worth() * 3; won.forEach((p) => { p.score += bonus; }); paint();
    lights.mood("party"); laeSfx("win"); won.forEach((p) => spot.get(p.id).el.classList.add("win"));
    title(won.length === 1 ? (won[0] === me ? "You win the round!" : `${won[0].name} wins the round!`) : "The round is shared!", `${won.length === 1 ? "Last one standing" : big(few(won))}: ${bonus.toLocaleString()} bonus points${won.length > 1 ? " each" : ""}.`);
    if (won.length === 1) earn("rex", won[0]);
    rex.shine(round); const cheers = rex.say(won.length > 1 ? "shared" : "won", { a: won[0].name, ms: 4200 });
    players.forEach((p) => tell(p, { step: won.includes(p) ? "won" : "lost", pts: bonus, score: p.score, who: names(won.map((x) => x.name)) }));
    warm(rexScene(["pit", "roof", "rain"][round - 1])); await rest(`w${round}`, cheers); if (!life.alive) return; won.forEach((p) => spot.get(p.id).el.classList.remove("win"));
  }
  if (!life.alive) return;
  window.removeEventListener("resize", place); party.room?.removeEventListener("from", onTomato);
  table?.close();
  music();
  players.forEach((p) => { p.out = false; });
  const top = Math.max(...players.map((p) => p.score)), best = players.filter((p) => p.score === top);
  if (top) { // the winner's film: not when nobody scored
    if (party.room) phoneWait("Eyes on the TV! Mind the trapdoor.");
    await playFilm(boogieFilm(best), players); if (!life.alive) return;
    await playFilm(rexScene("rain"), players); if (!life.alive) return;
  }
  finish(ui.body, game, players, {
    online: me,
    lines: top ? [best.length > 1 ? `${big(few(best))} tie on ${top.toLocaleString()}.` : `${best[0] === me ? "You win" : `${best[0].name} wins`} the show with ${top.toLocaleString()} points.`] : ["Nobody scored tonight."],
    onAgain: () => play(root, game),
  });
}
