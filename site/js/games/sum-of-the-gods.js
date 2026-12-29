// Sum of the Gods (Kevin 2026-12-25): Zeus is bored, so the gods have to do sums. Every player is a god on a marble column, right answers
// raise it and wrong ones bring it down. The points carry through every round. The most points wins, and the columns show who has them.
// Points are in the hundreds, with a leaderboard between the rounds (Kevin 2026-12-26: "change the points system a bit better to focus a bit more on the leaderboard score").
// No two games are the same (Kevin 2026-12-29: "every play through its randomised"). Zeus's lightning picks, from lib/sums.js drawGame():
//   two rounds out of five: Zeus's Number and Mortal, Hero or God (in here), Too Close to the Sun, Beware of Greeks and Who's Paying? (games/gods-rounds.js)
//   three gods' challenges out of twelve (games/gods-challenges.js, games/gods-trials.js), and one final out of three (games/gods-finals.js).
// In between, gods fly past with a comment and there are cut scenes (lib/godshow.js). ?sg=sun,gym,floor plays only those, for the tests.
// Party: up to 8, all on the phones (phone/sumgods.js). One person: the controls are on the TV, and three computer players join in (lib/rivals.js). The sums are in lib/sums.js, the cast in lib/gods.js.
// The stage is drawn at 1600 x 900 and scaled to the screen (css/sumgods.css).
import { h, countdown, lifecycle, timerBar } from "../lib/util.js";
import { shell, intro, finish } from "../lib/ui.js";
import { gamePlayers, isParty, collect, party, phoneWait } from "../lib/party.js";
import { lookFelt } from "../lib/looks.js";
import { godOf, godEl, godName, godsReady, godsSfx as sfx, popEl } from "../lib/gods.js";
import { replay, say, useful, zeusNumber, reach, LEVELS, sumsFor, drawGame, ROUNDS, TRIALS, FINALS, HOST } from "../lib/sums.js";
import { musicStart, musicStop } from "../lib/music.js";
import { playFilm, warm } from "../lib/film.js";
import { BORED_FILM, powerFilm } from "../lib/sgfilm.js";
import { chisel, chiselReady, roman } from "../lib/chisel.js";
import { sumPad, keyPad, blockEl, askPad } from "../lib/sumpad.js";
import { challenges } from "./gods-challenges.js";
import { sun, greeks, bill } from "./gods-rounds.js";
import { floor, scales, throne } from "./gods-finals.js";
import { makeScene, fitName, carve } from "../lib/godscene.js";
import { makeShow } from "../lib/godshow.js";
import { brief } from "../lib/brief.js";
import { withRivals, think, knows, hasRivals } from "../lib/rivals.js";

const FIRST = 50; // extra for the first right answer
const SUM_MS = 60_000, SUM_SOLO_MS = 90_000, PICK_MS = 15_000, ANSWER_MS = 30_000;
const names = (l) => (l.length < 2 ? l[0] || "" : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);
const big = (n) => n.toLocaleString("en-AU"), points = (n) => `${big(n)} points`, nth = (n) => `${n}${["th", "st", "nd", "rd"][n] || "th"}`;
const level = (id) => LEVELS.find((l) => l.id === id);

let filmShown = false; // the intro film plays before the first game each time the app is opened

export default async function play(root, game) {
  const life = lifecycle();
  lookFelt("olympus");
  const loading = godsReady(), ui = shell(root, game), film = !filmShown;
  if (film) warm(BORED_FILM);
  await intro(ui.body, game, {
    rules: ["Zeus is bored, so everyone gets a marble column and a lot of sums. Right answers score points, and points make your column grow.",
      "Zeus’s lightning picks two rounds, so every game is different. You might fly too close to the sun, catch a lying horse or split a very silly bill.",
      "Then three gods step up, each with a challenge of their own.", "The final is against Zeus himself: his thunder floor, his gold scales or his throne.", "The most points at the end wins."],
  });
  if (!life.alive) return;
  if (film) {
    filmShown = true; if (party.room) phoneWait("Eyes on the TV. The gods are bored!");
    await playFilm(BORED_FILM, gamePlayers()); if (!life.alive) return;
  } else { musicStop(); warm(BORED_FILM); }
  musicStart("lazyolympus");
  await brief(game); if (!life.alive) return;
  await loading;
  if (!life.alive) return;

  const players = withRivals(gamePlayers()), remote = isParty(players), me = players[0], N = players.length;
  players.forEach((p) => { p.god = godOf(p.color); p.score = 0; });
  const placeOf = (p) => 1 + players.filter((q) => q.score > p.score).length;
  const tell = (p, msg) => p.remote && party.room?.to(p.id, { t: "sg", god: p.god, score: p.score, place: N > 1 ? `${nth(placeOf(p))} of ${N}` : "", ...msg });
  const tellAll = (msg) => players.forEach((p) => tell(p, msg));

  /* ---------- Mount Olympus ---------- */
  const bar = timerBar(), row = h("div", { class: "sg-row" }), low = h("div", { class: "sg-low", "aria-live": "polite" }), board = h("div", { class: "sg-in" }), spot = new Map();
  const slab = h("div", { class: "sg-board" }, godEl("zeus", "sg-zeus"), h("div", { class: "sg-slab" }, board)), mid = h("div", { class: "sg-mid" });
  const stage = h("div", { class: `sg-stage ${remote ? "many" : "onscreen"}`, id: "sg", "data-n": N }, h("div", { class: "sg-sky" }, h("div", { class: "sg-air" }, ["fall a", "fall b", "wisps", "mist m1", "mist m2", "mist m3", "bank b1", "bank b2"].map((c) => h("div", { class: `sg-${c}` }, h("b", {}, h("i")))))), h("div", { class: "sg-dusk" }), mid, row, slab, low);
  players.forEach((p) => {
    const god = godEl(p.god), n = h("b", { class: "sg-n" }), tag = h("span", { class: "sg-tag" }), col = h("div", { class: "sg-col" }, god, h("i", { class: "cap" }), h("i", { class: "shaft" }), h("i", { class: "foot" })), name = h("span", {}, p.name);
    const el = h("div", { class: "sg-p", "data-pid": String(p.id), style: { "--c": `var(${p.color})` } }, col, h("div", { class: "sg-seat" }, n), h("div", { class: "sg-name" }, name), tag);
    row.append(el); spot.set(p.id, { el, col, n, tag, god, name, seen: 0 });
  });
  const S = makeScene({ stage, mid, slab, players, remote }); // the painted places
  let placed = false;
  const place = () => {
    if (!stage.isConnected && placed) { window.removeEventListener("resize", place); return; }
    const lp = document.documentElement.classList.contains("lphone"), x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0;
    const k = lp ? Math.min(w / 1580, innerHeight / 740) : Math.min(w / 1620, innerHeight / 900);
    stage.style.transform = `translate(${x0 + w / 2 - 800 * k}px, ${innerHeight / 2 - (lp ? 444 : 450) * k}px) scale(${k})`; S.fit(Math.max((w + x0) / k / 1600, innerHeight / k / 900) * 1.015);
  };
  ui.body.replaceChildren(bar.el, stage); place(); placed = true;
  window.addEventListener("resize", place);

  /** Where everybody stands: one row beside Zeus, either side of a giant god, or in the middle for the ending. With the controls on the TV they keep to the left. */
  function stand(where) {
    const left = Math.ceil(N / 2);
    players.forEach((p, i) => {
      let x, w;
      if (!remote && where !== "end") { const gap = where === "sides" ? 122 : 134; x = (where === "sides" ? 88 : 124) + i * gap; w = gap - 8; }
      else if (where === "sides") { const l = i < left, n = l ? left : N - left, j = l ? i : i - left; x = (l ? 262 : 1338) + (j - (n - 1) / 2) * 119; w = 112; }
      else { const mid = where === "end" ? 800 : 616, gap = Math.min(where === "end" ? 180 : 146, 1168 / N); x = mid + (i - (N - 1) / 2) * gap; w = gap - 8; }
      const s = spot.get(p.id).el.style; s.left = `${x}px`; s.setProperty("--w", `${w}px`);
    });
    stage.dataset.at = where; nameplates();
  }
  function nameplates() {
    for (const p of players) { const { name } = spot.get(p.id); fitName(name, p.name, name.parentNode.clientWidth - 34); }
  }
  document.fonts?.ready.then(nameplates);
  const flood = new Map(); // Poseidon's Flood: how tall each column is while the water is up, whatever the score
  /** The columns: the tallest nearly reaches the top, and nobody ever disappears into the clouds. Beside a giant god they are shorter. */
  function heights() {
    const room = stage.dataset.at === "sides" ? 120 : 206;
    players.forEach((p) => { const s = spot.get(p.id); if (!s.falling) s.seen = p.score; });
    const lead = Math.max(...players.map((p) => spot.get(p.id).seen)), top = Math.max(1200, lead), first = players.filter((p) => spot.get(p.id).seen === lead);
    for (const [id, s] of spot) { s.col.style.height = `${s.tall = flood.get(id) ?? 124 + Math.min(1, s.seen / top) * room}px`; s.n.textContent = s.seen; s.el.classList.toggle("lead", lead > 0 && s.seen === lead); } ui.hud("Leader", !lead ? "nobody yet" : `${first.length > 1 ? `${first.length} tied` : first[0].name} ${big(lead)}`);
  }
  const tag = (p, text = "", cls = "") => { if (S.on) return S.tag(p, text, cls); const t = spot.get(p.id).tag; carve(t, text, cls); };
  const clearTags = () => players.forEach((p) => tag(p));
  /** Points won or lost. Returns what really changed: nobody can go below nothing. */
  function move(p, by) {
    const was = p.score; p.score = Math.max(0, p.score + by); const s = spot.get(p.id), d = p.score - was; if (S.on) { S.pop(p, by); return d; }
    // a wreath flies down into the score, or a storm cloud breaks over the column: only then does the column change
    const pop = popEl(by); pop.style.setProperty("--h", `${s.tall}px`); pop.onanimationend = (e) => { if (e.target === pop) pop.remove(); }; s.el.append(pop);
    s.falling = (s.falling || 0) + 1; s.el.classList.remove("rise", "zap", "scored"); void s.el.offsetWidth; if (by < 0) s.el.classList.add("zap");
    setTimeout(() => { s.falling--; heights(); s.el.classList.add("scored"); if (by > 0) s.el.classList.add("rise"); }, by < 0 ? 750 : 1450);
    if (by < 0) { const b = h("div", { class: "sg-bolt", html: '<svg viewBox="0 0 120 420" preserveAspectRatio="none"><path d="M44 0 L100 128 L62 146 L108 262 L70 276 L60 420"/></svg>' }), god = s.god.getBoundingClientRect(), box = stage.getBoundingClientRect(), k = box.width / 1600; // from the sky to the top of their head
      b.style.left = `${(god.left + god.width / 2 - box.left) / k - 60}px`; b.style.height = `${Math.max(60, (god.top - box.top) / k - 40)}px`; stage.append(b); setTimeout(() => b.remove(), 900); }
    return d;
  }
  /** Waits, standing still while the game is paused. skip: a click, Enter or Space moves on early. */
  const hold = (ms, skip = false) => new Promise((done) => {
    const t = life.track(countdown(ms, null, () => end()));
    const key = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); end(); } };
    function end() { t.stop(); window.removeEventListener("keydown", key); stage.removeEventListener("click", end); window.removeEventListener("gamesroom:leave", end); done(); }
    window.addEventListener("gamesroom:leave", end);
    if (skip) setTimeout(() => { window.addEventListener("keydown", key); stage.addEventListener("click", end); }, 500);
  });
  /** On the TV: wait for the player to do something on screen, or for the time to run out (null). */
  const local = (ms, start, late = () => null) => new Promise((done) => {
    const t = life.track(countdown(ms, (l) => bar.set(l / ms), () => end(late()))), bye = () => end(null); let over = false;
    function end(v) { if (over) return; over = true; t.stop(); window.removeEventListener("gamesroom:leave", bye); bar.set(0); done(v); }
    window.addEventListener("gamesroom:leave", bye); start(end);
  });
  const cap = (t) => h("div", { class: "sg-cap" }, t), line = (t, c = "") => (t ? h("p", { class: c }, t) : null), kids = (l) => l.flat().filter(Boolean);
  const show = (cls, ...l) => { board.className = `sg-in ${cls}`; board.replaceChildren(...kids(l)); };
  const under = (cls, ...l) => { low.className = `sg-low ${cls}`; low.replaceChildren(...kids(l)); };
  const news = (title, ...l) => under("news", h("div", { class: "sg-news" }, h("div", { class: "sg-big" }, title), l));
  const waitFor = (p) => { if (p) { tag(p, "Ready", "gold"); sfx("lock"); } }, byId = (id) => players.find((x) => x.id === id);

  async function title(no, name, text, phone, host = "zeus") {
    ui.clearHud(); ui.hud("Round", `${no} of ${last}`); heights(); clearTags(); stage.classList.add("titling"); under(""); bar.set(0);
    const card = h("div", { class: "sg-title" }, godEl(host, "sg-zeus"), h("div", { class: "sg-slab" }, h("div", { class: "sg-in" }, cap(no === last ? "The final" : `Round ${["", "one", "two", "three"][no]}`), h("div", { class: "sg-huge" }, name), line(text))));
    stage.append(card); sfx("title"); tellAll({ step: "wait", big: name, text: phone });
    await hold(6500, true); card.remove(); stage.classList.remove("titling");
  }
  /** The leaderboard between the rounds: everybody in order, and what the round was worth to them. */
  let before = new Map();
  chiselReady();
  for (const n of [`ranks-${N}`, ...players.map((p) => `${p.god}-stone`)]) new Image().src = `/brand/gods/${n}.webp`; // the leaderboard's pictures, ahead of time
  async function ranks(no) {
    const list = players.slice().sort((a, b) => b.score - a.score), lead = list[0].score;
    ui.clearHud(); ui.hud("After round", `${no} of ${last}`); heights(); clearTags(); stage.classList.add("titling"); under(""); bar.set(0);
    // a marble temple front (tools/gods-maths/ranks.py), in its own units: 1600 wide, a roof of 310, 96 a row, steps of 92. Everything on it is chiselled in, the leader in gold leaf.
    const k = Math.min(.72, 625 / (402 + 96 * N)), row = (p, i) => {
      const by = p.score - (before.get(p.id) || 0), first = p.score === lead && lead > 0, tone = first ? "gold" : "stone", gain = by > 0 ? `+${big(by)}` : by < 0 ? `−${big(-by)}` : "";
      const cut = chisel([
        { text: roman(placeOf(p)), x: 62, size: 60, align: "center", max: 108, tone, numbers: true }, { text: p.name.toUpperCase(), x: 246, size: 69, max: 530, tone },
        { text: gain, x: 974, size: 46, align: "right", tone: by < 0 ? "clay" : tone, numbers: true }, { text: big(p.score), x: 1226, size: 68, align: "right", max: 232, tone, numbers: true },
      ], { w: 1248, h: 96, base: 73, res: k * 1.6 });
      return h("div", { class: `sg-rank ${first ? "first" : ""}`, role: "img", "aria-label": `${nth(placeOf(p))}, ${p.name}, ${points(p.score)}`, style: { "--i": N - i } }, h("img", { src: `/brand/gods/${p.god}${first ? "" : "-stone"}.webp`, alt: "", draggable: "false" }), cut);
    };
    await chiselReady(); if (!life.alive) return;
    const card = h("div", { class: "sg-title ranks", "data-n": N, style: { "--k": k, "--n": N } }, h("img", { class: "sg-temple", src: `/brand/gods/ranks-${N}.webp`, alt: "Leaderboard", draggable: "false" }), h("div", { class: "sg-ranks" }, list.map(row)));
    stage.append(card); sfx("title"); players.forEach((p) => tell(p, { step: "wait", big: `You’re ${nth(placeOf(p))}!`, text: `You have ${points(p.score)}${p.score < lead ? `, ${big(lead - p.score)} behind the leader` : ""}.` }));
    before = new Map(players.map((p) => [p.id, p.score])); await hold(7000, true); card.remove(); stage.classList.remove("titling");
  }

  /* ---------- the computer players ---------- */
  const any = (l) => l[Math.floor(Math.random() * l.length)];
  /** Their steps for Zeus's number: bang on, or something near it. */
  const cpuSteps = (z, turn) => { const all = hasRivals(players) ? [...reach(z.blocks, { most: 4, cap: 1200 })] : []; return (p) => { if (knows(p, .55 + turn * .15)) return z.how; const near = 4 + Math.random() * 30 * (1.2 - p.skill), l = all.filter(([v]) => v !== z.target && Math.abs(v - z.target) <= near); return l.length ? any(l)[1] : any(all)[1]; }; };
  const cpuLevel = (p) => LEVELS[Math.random() < p.skill * .7 ? 2 : Math.random() < .6 ? 1 : 0].id;
  const cpuSum = (a, id, p) => (knows(p, { mortal: 0, hero: .4, god: .9 }[id]) ? a : Math.max(0, a + any([-10, -2, -1, 1, 2, 10])));

  /* ---------- 1: Zeus's Number ---------- */
  async function zeus(turn, of) {
    const z = zeusNumber(turn), got = new Map(), order = [], ms = remote ? SUM_MS : SUM_SOLO_MS, sent = (pid) => { order.push(pid); waitFor(byId(pid)); }, cpu = cpuSteps(z, turn);
    ui.hud("Number", `${turn + 1} of ${of}`); clearTags(); sfx("ask");
    if (remote) {
      show("want", cap("Zeus wants"), h("div", { class: "sg-want" }, z.target), h("hr"), line("Join the blocks to make his number. Each block works once."));
      under("blocks", z.blocks.map((b) => blockEl(b)));
      const ans = await collect(players, () => ({ look: "sgpad", skin: "lk-olympus", target: z.target, blocks: z.blocks, turn: turn + 1, of }), { ms, bar, cpu, onAnswer: sent });
      players.forEach((p) => got.set(p.id, ans.get(p.id)?.value));
    } else {
      let pad; const bots = think(players, ms, cpu, { onAnswer: sent, from: .25, to: .8 }), steps = await local(ms, (end) => {
        pad = sumPad({ blocks: z.blocks, sound: sfx, onGo: end, go: (v) => (v === null ? "Send" : `Send ${big(v)}`) });
        show("want", h("div", { class: "sg-two" }, h("div", {}, cap("Zeus wants"), h("div", { class: "sg-want" }, z.target)), pad.work)); under("pad", pad.el); pad.el.querySelector("button").focus({ preventScroll: true });
      }, () => pad.steps());
      pad.stop(); got.set(me.id, steps); order.push(me.id); for (const [pid, a] of bots.done()) got.set(pid, a.value);
    }
    if (!life.alive) return; bar.set(0);
    // how close everybody came
    const res = players.map((p) => { const steps = got.get(p.id), v = steps?.length ? replay(z.blocks, steps) : null; return { p, v, steps, d: v === null ? Infinity : Math.abs(v - z.target) }; });
    const near = Math.min(...res.map((r) => r.d)), far = Math.max(...res.map((r) => r.d));
    for (const r of res) r.by = 100 * (r.d === 0 ? 3 : r.v !== null && r.d === near ? 2 : r.d <= 10 ? 1 : r.d === far || r.v === null ? -1 : 0);
    const quick = order.map((id) => res.find((r) => r.p.id === id)).find((r) => r?.d === 0); if (quick) quick.by += FIRST;
    clearTags(); res.forEach((r) => tag(r.p, r.v === null ? "Nothing" : big(r.v), r.d === 0 ? "gold" : r.by > 0 ? "good" : r.by < 0 ? "bad" : ""));
    const hit = res.filter((r) => r.d === 0), best = res.filter((r) => r.d === near && r.v !== null), hers = best[0], zapped = res.filter((r) => r.by < 0);
    sfx(hit.length ? "exact" : best.length ? "right" : "none");
    const told = [cap("Zeus wanted"), h("div", { class: "sg-want" }, z.target)], how = [line(hit.length ? "One way to do it" : "Zeus did it this way"), h("div", { class: "sg-how" }, z.how.map((s) => h("div", {}, say(s))))];
    if (remote) show("want how", ...told, h("hr"), ...how); else show("want", h("div", { class: "sg-two" }, h("div", {}, told), h("div", { class: "sg-work" }, how)));
    news(hit.length > 3 ? `${hit.length} of you got it!` : hit.length ? `Bang on, ${names(hit.map((r) => r.p.name))}!` : best.length ? `${names(best.slice(0, 3).map((r) => r.p.name))} came closest!` : "Nobody sent anything!",
      hers ? line(useful(hers.steps).map(say).join(",  "), "sum") : null, line(zapped.length && zapped.length < 4 ? `${names(zapped.map((r) => r.p.name))}, look out.` : quick ? `${quick.p.name} was first, for ${FIRST} extra.` : ""));
    await hold(1300); if (!life.alive) return;
    res.forEach((r) => { if (r.by) move(r.p, r.by); }); heights(); if (zapped.length) sfx("zap"); else sfx("up");
    res.forEach((r) => tell(r.p, { step: "did", ok: r.by > 0, big: r.d === 0 ? "Bang on!" : r.v === null ? "Too slow!" : r.by > 0 ? "Close!" : "Way off!", text: r.v === null ? "Zeus got nothing from you." : r.d === 0 ? `You made ${z.target} exactly${r === quick ? `, and you were first: ${FIRST} extra` : ""}.` : `You made ${big(r.v)}. Zeus wanted ${z.target}.`, by: r.by }));
    await hold(7000, true); await extras.after(res.map((r) => ({ p: r.p, ok: r.by > 0, by: r.by })), order);
  }

  /* ---------- 2: Mortal, Hero or God ---------- */
  const used = new Set();
  const tablet = (l, on, ...inner) => h(on ? "button" : "div", { class: `sg-tab ${l.id}`, type: on ? "button" : null, onclick: on }, h("div", { class: "sg-tabtop" }, h("b", {}, l.n), h("span", {}, `+${l.up}`)), inner);
  async function brave(turn, of) {
    const answered = []; // who answered when
    const sums = sumsFor(turn, used), picked = new Map(), ans = new Map();
    ui.hud("Sum", `${turn + 1} of ${of}`); clearTags(); sfx("choose");
    if (remote) {
      show("ask", cap("How brave are you?"), line("Choose in secret. Get it wrong and you lose 200.")); under("tabs", LEVELS.map((l) => tablet(l, null, h("div", { class: "sg-sum" }, "?"), line(l.about))));
      const p1 = await collect(players, () => ({ look: "sgpick", skin: "lk-olympus", turn: turn + 1, of }), { ms: PICK_MS, bar, cpu: cpuLevel, onAnswer: (pid) => waitFor(byId(pid)) });
      if (!life.alive) return; players.forEach((p) => picked.set(p.id, level(p1.get(p.id)?.value) || LEVELS[0])); clearTags(); sfx("ask");
      show("ask", cap("Do your sum!"), line("Everybody has a sum on their phone."));
      const p2 = await collect(players, (p) => ({ look: "sgsum", skin: "lk-olympus", level: picked.get(p.id).n, up: picked.get(p.id).up, sum: sums[picked.get(p.id).id].q }), { ms: ANSWER_MS, bar, cpu: (p) => cpuSum(sums[picked.get(p.id).id].a, picked.get(p.id).id, p), onAnswer: (pid) => { answered.push(pid); waitFor(byId(pid)); } });
      players.forEach((p) => ans.set(p.id, p2.get(p.id)?.value ?? null));
    } else {
      const ready = (pid) => waitFor(byId(pid)), choosing = think(players, PICK_MS, cpuLevel, { onAnswer: ready }), l = await local(PICK_MS * 2, (end) => { show("ask", cap("How brave are you?"), line("Get it wrong and you lose 200.")); under("tabs", LEVELS.map((l) => tablet(l, (e) => { e.stopPropagation(); end(l); }, h("div", { class: "sg-sum" }, "?"), line(l.about)))); low.querySelector("button").focus({ preventScroll: true }); }, () => LEVELS[0]);
      if (!life.alive) return; picked.set(me.id, l); for (const [pid, a] of choosing.done()) picked.set(pid, level(a.value)); clearTags(); sfx("ask");
      let pad; const bots = think(players, ANSWER_MS, (p) => cpuSum(sums[picked.get(p.id).id].a, picked.get(p.id).id, p), { onAnswer: ready }), v = await local(ANSWER_MS, (end) => { pad = keyPad({ sound: sfx, onGo: end }); show("sum", cap(`${l.n}, for ${points(l.up)}`), h("div", { class: "sg-ask" }, `${sums[l.id].q} = `, pad.out)); under("pad", pad.el); pad.el.querySelector("button").focus({ preventScroll: true }); }, () => pad.value());
      pad.stop(); ans.set(me.id, v); for (const [pid, a] of bots.done()) ans.set(pid, a.value);
    }
    if (!life.alive) return; bar.set(0); clearTags();
    const res = players.map((p) => { const l = picked.get(p.id), v = ans.get(p.id), ok = v === sums[l.id].a; return { p, l, v, ok, by: ok ? l.up : -200 }; }), good = res.filter((r) => r.ok), bad = res.filter((r) => !r.ok);
    under("tabs", LEVELS.map((l) => { const who = res.filter((r) => r.l === l); return tablet(l, null, h("div", { class: "sg-sum" }, `${sums[l.id].q} = `, h("em", {}, big(sums[l.id].a))), h("div", { class: "sg-who" }, who.length > 4 ? [[true, "ok", "✓", "right"], [false, "no", "✗", "wrong"]].map(([ok, c, m, w]) => [who.filter((r) => !!r.ok === ok).length, c, m, w]).filter(([n]) => n).map(([n, c, m, w]) => h("span", { class: c }, `${m} ${n} ${w}`)) : who.length ? who.map((r) => h("span", { class: r.ok ? "ok" : "no" }, `${r.ok ? "✓" : "✗"} ${r.p.name}`)) : h("span", {}, "Nobody dared"))); }));
    res.forEach((r) => tag(r.p, r.v === null ? "Too slow" : big(r.v), r.ok ? "good" : "bad"));
    sfx(good.length ? "right" : "none");
    const brave = good.filter((r) => r.l.id === "god"), fallen = bad.filter((r) => r.l.id === "god");
    show("ask", h("div", { class: "sg-big" }, !bad.length ? "All right!" : !good.length ? "All wrong!" : brave.length === 1 ? `${brave[0].p.name} is a god!` : fallen.length === 1 ? `${fallen[0].p.name} is no god!` : `${good.length} right, ${bad.length} wrong`),
      line(bad.length ? `${bad.length < 4 ? names(bad.map((r) => r.p.name)) : "Everyone who missed"} ${bad.length === 1 ? "loses" : bad.length < 4 ? "lose" : "loses"} 200.` : "Zeus is almost impressed."));
    await hold(1200); if (!life.alive) return;
    res.forEach((r) => move(r.p, r.by)); heights(); sfx(bad.length ? "zap" : "up");
    res.forEach((r) => tell(r.p, { step: "did", ok: r.ok, big: r.ok ? "Right!" : r.v === null ? "Too slow!" : "Wrong!", text: `${sums[r.l.id].q} = ${big(sums[r.l.id].a)}`, by: r.by }));
    await hold(4600, true); await extras.after(res, answered);
  }

  /**
   * One question for everybody, with any kind of answer (lib/sumpad.js askPad). who: only these players. head, sum: the words over it and the sum itself, on the phones; both may be
   * functions of the player, as may spec and label. view(pad) draws the TV: pad is null when the answers come from the phones. own(end): the TV has controls of its own. Returns { got: Map(id -> answer or null), order: ids }.
   */
  async function askAll({ who = players, spec, head = "", sum = "", list = null, ms, soloMs = ms, cpu, view, own = null, label = "Send" }) {
    const of = (x, p) => (typeof x === "function" ? x(p) : x), got = new Map(), order = [], sent = (pid) => { order.push(pid); waitFor(byId(pid)); };
    if (remote) { under(""); view(null); const ans = await collect(who, (p) => ({ look: "sgask", skin: "lk-olympus", spec: of(spec, p), head: of(head, p), sum: of(sum, p), list, label: of(label, p) }), { ms, bar, cpu, onAnswer: sent }); who.forEach((p) => got.set(p.id, ans.get(p.id)?.value ?? null)); return { got, order }; }
    const mine = who.includes(me), bots = think(who, ms, cpu, { onAnswer: sent, from: .25, to: .8 }); let pad = null;
    if (!mine) { under(""); view(null); await hold(1500, true); }
    else {
      const v = await local(soloMs, (end) => {
        if (own) { under(""); view(null); return own(end); }
        const sp = of(spec, me), prog = h("p", { class: "sg-prog" }); let first = true; pad = askPad(sp, { sound: sfx, onGo: end, onChange: (t) => { prog.textContent = t || (first ? { many: "Tap as many as you like", three: "Tap three", signs: "Tap a sign for each gap", coins: "Tap the coins" }[sp.kind] || "" : ""); first = false; }, label: of(label, me) });
        pad.line = prog; view(pad); under(`pad k-${sp.kind}`, pad.el); pad.el.querySelector("button")?.focus({ preventScroll: true });
      }, () => pad?.value() ?? null);
      pad?.stop(); if (pad) under(""); got.set(me.id, v); order.push(me.id);
    }
    for (const [pid, a] of bots.done()) got.set(pid, a.value); bar.set(0); return { got, order };
  }

  /* ---------- the game ---------- */
  const extras = makeShow({ stage, hold, life, players }), G = { S, life, ui, bar, stage, mid, low, players, remote, me, tell, tellAll, tag, clearTags, move, heights, flood, hold, local, show, under, news, waitFor, byId, names, placeOf, askAll, after: extras.after, at: () => life.alive };
  const forced = /[?&]sg=([\w,]+)/.exec(location.search)?.[1].split(","), KEY = "sg-last"; let was = []; try { was = JSON.parse(localStorage.getItem(KEY)) || []; } catch { /* no memory, no matter */ }
  const draw = forced ? { rounds: forced.filter((k) => ROUNDS.includes(k)), trials: forced.filter((k) => TRIALS.includes(k)), final: forced.find((k) => FINALS.includes(k)) } : drawGame(was);
  if (!forced) try { localStorage.setItem(KEY, JSON.stringify([...draw.rounds, ...draw.trials, draw.final])); } catch { /* fine */ }
  const last = draw.rounds.length + (draw.trials.length ? 1 : 0) + (draw.final ? 1 : 0), called = draw.trials.map((k) => `${godName(HOST[k])}`);
  const PLAY = {
    zeus: { n: "Zeus’s Number", t: "Join the blocks to make his number. Bang on is 300, closest is 200, and the furthest away gets zapped.", p: "Watch the TV. Your blocks are on their way.", go: async () => { for (let i = 0; i < 3 && life.alive; i++) await zeus(i, 3); } },
    brave: { n: "Mortal, Hero or God", t: "Choose how hard your sum is, for 100, 200 or 300 points. Get it wrong and you lose 200.", p: "How brave are you feeling?", go: async () => { for (let i = 0; i < 5 && life.alive; i++) await brave(i, 5); } },
    sun: { n: "Too Close to the Sun", t: "Every right answer takes you higher and doubles your points. Land and keep them, or get one wrong and melt.", p: "Strap your wings on.", go: () => sun(G) },
    greeks: { n: "Beware of Greeks", t: "Four sums arrive in a wooden horse. Three are right and one is lying. Catch the liar for 200 points.", p: "Trust nobody. Especially horses.", go: () => greeks(G) },
    bill: { n: "Who’s Paying?", t: "It was a big night at Dionysus’s bar. Split the bill. Spot on is 300, nearest is 200, and the furthest away washes up.", p: "Pretend you forgot your wallet.", go: () => bill(G) },
    floor: { n: "The Thunder Floor", t: "Five platforms, one right answer. Jump to the wrong one and Zeus fries you. The last ones standing get 300 points.", p: "Get your jumping sandals on.", go: () => floor(G) },
    scales: { n: "The Weigh-In", t: "All of you against Zeus. Every right answer is a gold bar on your side. Out-weigh him in a minute for 200 points each.", p: "You’re all on the same side. For once.", go: () => scales(G) },
    throne: { n: "Up for the Throne", t: "Right answers raise you up, wrong ones drop you down. From the top, one hard sum wins Zeus’s chair and 500 points.", p: "The leaders start a step higher.", go: () => throne(G) },
  };
  let no = 0; const part = async (k) => { const it = PLAY[k]; stand("row"); S.shut(); show(""); await title(++no, it.n, it.t, it.p, HOST[k]); if (!life.alive) return; ui.clearHud(); heights(); await it.go(); S.shut(); heights(); };
  stand("row"); heights(); show("");
  tellAll({ step: "wait", big: "Sum of the Gods", text: "Watch the TV. The gods are landing." });
  if (!forced) { stage.classList.add("opening"); await extras.arrive(); stage.classList.remove("opening"); if (!life.alive) return; await extras.picks([...draw.rounds.map((id, i) => ({ id, sort: `Round ${i + 1}` })), ...draw.trials.map((id, i) => ({ id, sort: `Challenge ${i + 1}` })), { id: draw.final, sort: "The final" }]); if (!life.alive) return; }
  for (const k of forced || []) await extras.demo(k); // ?sg=spa,bolt: a cut scene or a fly-past by itself, for the tests
  for (const k of draw.rounds) { await part(k); if (!life.alive) return; if (last > 1) await ranks(no); if (!life.alive) return; await extras.after(null, null, "fly"); if (!life.alive) return; }
  if (draw.trials.length) {
    stand("sides"); show(""); await title(++no, "The Gods’ Challenges", `${names([...new Set(called)])} step up in turn. Everybody plays at once.`, "The gods want a word with you.", HOST[draw.trials[0]]); if (!life.alive) return;
    await challenges(G, draw.trials); if (!life.alive) return; stand("row"); if (draw.final) await ranks(no); if (!life.alive) return;
  }
  if (draw.final) { await part(draw.final); if (!life.alive) return; }

  /* ---------- the top of Olympus ---------- */
  S.shut(); const top = Math.max(...players.map((p) => p.score)), best = players.filter((p) => p.score === top);
  stand("end"); heights(); clearTags(); stage.classList.add("ending"); best.forEach((p) => spot.get(p.id).el.classList.add("win")); sfx("win");
  news(best.length > 3 ? "It’s a tie!" : `${names(best.map((p) => p.name))} ${best.length > 1 ? "rule" : "rules"} Olympus!`, line(`${points(top)}. Zeus is already bored again.`));
  players.forEach((p) => tell(p, { step: "end", won: best.includes(p), big: best.includes(p) ? "You rule Olympus!" : `${names(best.slice(0, 2).map((b) => b.name))} won!`, text: `You finished ${nth(placeOf(p))} with ${points(p.score)}.` }));
  await hold(5500, true); if (!life.alive) return;
  stage.classList.add("still"); // nothing behind the film moves
  await playFilm(powerFilm(best, players), players); if (!life.alive) return; // the winner takes Zeus's thunderbolt
  window.removeEventListener("resize", place);
  finish(ui.body, game, players, { lines: [`${names(best.map((p) => p.name))} finished on top with ${points(top)}.`], onAgain: () => play(root, game) });
}
