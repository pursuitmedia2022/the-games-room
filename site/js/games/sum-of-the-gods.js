// Sum of the Gods (Kevin 2026-12-25): Zeus is bored, so the gods have to do sums. Every player is a god on a marble column, right answers
// raise it and wrong ones bring it down. Three rounds, and the column carries through all of them. The tallest at the end wins.
//   1 Zeus's Number: make his number out of six blocks (or get as close as you can). 2 Mortal, Hero or God: choose in secret how hard your
//   sum is, for 1, 2 or 3 blocks, or lose two. 3 Chop the Hydra: a race to make the numbers on its heads; a wrong one grows two more.
// Party: up to 8, all on the phones (phone/sumgods.js). Alone: everything is on the TV. The sums are in lib/sums.js, the cast in lib/gods.js.
// The stage is drawn at 1600 x 900 and scaled to the screen (css/sumgods.css).
import { h, countdown, lifecycle, timerBar } from "../lib/util.js";
import { shell, intro, finish } from "../lib/ui.js";
import { gamePlayers, isParty, collect, party, phoneWait } from "../lib/party.js";
import { lookFelt } from "../lib/looks.js";
import { godOf, godEl, godsReady, godsSfx as sfx, hydraEl, popEl } from "../lib/gods.js";
import { replay, say, useful, zeusNumber, LEVELS, sumsFor, hydraBlocks } from "../lib/sums.js";
import { themeSong, musicStart, musicStop } from "../lib/music.js";
import { playFilm, warm } from "../lib/film.js";
import { BORED_FILM, giftsFilm } from "../lib/sgfilm.js";
import { sumPad, keyPad, blockEl } from "../lib/sumpad.js";

const START = 3, FOOT = 548; // blocks to begin with; where every column stands
const SUM_MS = 60_000, SUM_SOLO_MS = 90_000, PICK_MS = 15_000, ANSWER_MS = 30_000, HYDRA_MS = 100_000;
const names = (l) => (l.length < 2 ? l[0] || "" : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);
const blocks = (n) => `${n} block${n === 1 ? "" : "s"}`, big = (n) => n.toLocaleString("en-AU");
const level = (id) => LEVELS.find((l) => l.id === id);

let filmShown = false; // the intro film plays before the first game each time the app is opened

export default async function play(root, game) {
  const life = lifecycle();
  lookFelt("olympus");
  const loading = godsReady(), ui = shell(root, game), film = !filmShown;
  if (film) warm(BORED_FILM); else themeSong("upintheclouds", "lazyolympus"); // the film is about to sing the song
  await intro(ui.body, game, {
    rules: ["Zeus is bored, so everyone gets a marble column and a lot of sums. Right answers make your column grow.",
      "Round one: join the blocks to make Zeus’s number, or get as close as you can.", "Round two: choose a Mortal, Hero or God sum for 1, 2 or 3 blocks. Get it wrong and you lose two.",
      "Round three: make the numbers on the Hydra’s heads to chop them off. Get one wrong and two grow back.", "The tallest column at the end wins."],
  });
  if (!life.alive) return;
  if (film) {
    filmShown = true; if (party.room) phoneWait("Eyes on the TV. The gods are bored!");
    await playFilm(BORED_FILM, gamePlayers()); if (!life.alive) return;
  } else { musicStop(); warm(BORED_FILM); }
  musicStart("lazyolympus");
  await loading;
  if (!life.alive) return;

  const players = gamePlayers(), remote = isParty(players), solo = players.length === 1, me = players[0], N = players.length;
  players.forEach((p) => { p.god = godOf(p.color); p.score = START; p.chops = 0; });
  const tell = (p, msg) => p.remote && party.room?.to(p.id, { t: "sg", god: p.god, score: p.score, ...msg });
  const tellAll = (msg) => players.forEach((p) => tell(p, msg));

  /* ---------- Mount Olympus ---------- */
  const bar = timerBar(), row = h("div", { class: "sg-row" }), low = h("div", { class: "sg-low", "aria-live": "polite" }), board = h("div", { class: "sg-in" }), spot = new Map();
  const slab = h("div", { class: "sg-board" }, godEl("zeus", "sg-zeus"), h("div", { class: "sg-slab" }, board)), mid = h("div", { class: "sg-mid" });
  const stage = h("div", { class: `sg-stage ${remote ? "many" : "alone"}`, id: "sg", "data-n": N }, h("div", { class: "sg-sky" }), mid, row, slab, low);
  players.forEach((p) => {
    const god = godEl(p.god), n = h("b", { class: "sg-n" }), tag = h("span", { class: "sg-tag" }), col = h("div", { class: "sg-col" }, god, h("i", { class: "cap" }), h("i", { class: "shaft" }), h("i", { class: "foot" })), name = h("span", {}, p.name);
    const el = h("div", { class: "sg-p", "data-pid": String(p.id), style: { "--c": `var(${p.color})` } }, col, h("div", { class: "sg-seat" }, n), h("div", { class: "sg-name" }, name), tag);
    row.append(el); spot.set(p.id, { el, col, n, tag, god, name, seen: START });
  });
  let placed = false;
  const place = () => {
    if (!stage.isConnected && placed) { window.removeEventListener("resize", place); return; }
    const lp = document.documentElement.classList.contains("lphone"), x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0;
    const k = lp ? Math.min(w / 1580, innerHeight / 740) : Math.min(w / 1620, innerHeight / 900);
    stage.style.transform = `translate(${x0 + w / 2 - 800 * k}px, ${innerHeight / 2 - (lp ? 444 : 450) * k}px) scale(${k})`;
  };
  ui.body.replaceChildren(bar.el, stage); place(); placed = true;
  window.addEventListener("resize", place);

  /** Where everybody stands: one row beside Zeus, either side of the Hydra, or in the middle for the ending. */
  function stand(where) {
    const left = Math.ceil(N / 2);
    players.forEach((p, i) => {
      let x = 270, w = 200;
      if (where === "hydra") { const l = i < left, n = l ? left : N - left, j = l ? i : i - left; x = N === 1 ? 170 : (l ? 262 : 1338) + (j - (n - 1) / 2) * 119; w = 112; }
      else if (remote) { const mid = where === "end" ? 800 : 616, gap = Math.min(where === "end" ? 180 : 146, 1168 / N); x = mid + (i - (N - 1) / 2) * gap; w = gap - 8; }
      else if (where === "end") x = 800;
      const s = spot.get(p.id).el.style; s.left = `${x}px`; s.setProperty("--w", `${w}px`);
    });
    stage.dataset.at = where; nameplates();
  }
  /** A long name is squeezed until it fits its marble plate. One that would get too small to read loses its second half: Maximilian L */
  function nameplates() {
    for (const p of players) {
      const { name } = spot.get(p.id), room = name.parentNode.clientWidth - 34, [first, ...rest] = p.name.trim().split(/\s+/); let k = 1;
      for (const text of new Set([p.name, `${first} ${(rest[0] || "").slice(0, 1)}`.trim(), first])) { name.textContent = text; if (!name.offsetWidth || room <= 0) return; k = Math.min(1, room / name.offsetWidth); if (k > 0.7) break; }
      name.style.transform = k < 1 ? `scale(${k.toFixed(3)}, ${Math.max(k, 0.84).toFixed(3)})` : "";
    }
  }
  document.fonts?.ready.then(nameplates);
  /** The columns: the tallest nearly reaches the top, and nobody ever disappears into the clouds. */
  function heights() {
    players.forEach((p) => { const s = spot.get(p.id); if (!s.falling) s.seen = p.score; });
    const lead = Math.max(...players.map((p) => spot.get(p.id).seen)), top = Math.max(14, lead);
    for (const s of spot.values()) { s.col.style.height = `${s.tall = 124 + Math.min(1, s.seen / top) * 206}px`; s.n.textContent = s.seen; } ui.hud(solo ? "Your column" : "Tallest", blocks(lead));
  }
  const tag = (p, text = "", cls = "") => { const t = spot.get(p.id).tag; t.textContent = text; t.className = `sg-tag ${text !== "" ? "on" : ""} ${cls}`; };
  const clearTags = () => players.forEach((p) => tag(p));
  /** Blocks on or off somebody's column. Returns what really changed: a column can't go below nothing. */
  function move(p, by) {
    const was = p.score; p.score = Math.max(0, p.score + by); const s = spot.get(p.id), d = p.score - was;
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
  /** Alone: wait for the player to do something on screen, or for the time to run out (null). */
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

  async function title(no, name, text, phone) {
    ui.clearHud(); ui.hud("Round", `${no} of 3`); heights(); clearTags(); stage.classList.add("titling"); under(""); bar.set(0);
    const card = h("div", { class: "sg-title" }, godEl("zeus", "sg-zeus"), h("div", { class: "sg-slab" }, h("div", { class: "sg-in" }, cap(`Round ${["", "one", "two", "three"][no]}`), h("div", { class: "sg-huge" }, name), line(text))));
    stage.append(card); sfx("title"); tellAll({ step: "wait", big: name, text: phone });
    await hold(no === 1 ? 7500 : 6000, true); card.remove(); stage.classList.remove("titling");
  }

  /* ---------- 1: Zeus's Number ---------- */
  async function zeus(turn, of) {
    const z = zeusNumber(turn), got = new Map(), ms = solo && !remote ? SUM_SOLO_MS : SUM_MS;
    ui.hud("Number", `${turn + 1} of ${of}`); clearTags(); sfx("ask");
    if (remote) {
      show("want", cap("Zeus wants"), h("div", { class: "sg-want" }, z.target), h("hr"), line("Join the blocks to make his number. Each block works once."));
      under("blocks", z.blocks.map((b) => blockEl(b)));
      const ans = await collect(players, () => ({ look: "sgpad", skin: "lk-olympus", target: z.target, blocks: z.blocks, turn: turn + 1, of }), { ms, bar, onAnswer: (pid) => waitFor(byId(pid)) });
      players.forEach((p) => got.set(p.id, ans.get(p.id)?.value));
    } else {
      let pad; const steps = await local(ms, (end) => {
        pad = sumPad({ blocks: z.blocks, sound: sfx, onGo: end, go: (v) => (v === null ? "Send" : `Send ${big(v)}`) });
        show("want", h("div", { class: "sg-two" }, h("div", {}, cap("Zeus wants"), h("div", { class: "sg-want" }, z.target)), pad.work)); under("pad", pad.el); pad.el.querySelector("button").focus({ preventScroll: true });
      }, () => pad.steps());
      pad.stop(); got.set(me.id, steps);
    }
    if (!life.alive) return; bar.set(0);
    // how close everybody came
    const res = players.map((p) => { const steps = got.get(p.id), v = steps?.length ? replay(z.blocks, steps) : null; return { p, v, steps, d: v === null ? Infinity : Math.abs(v - z.target) }; });
    const near = Math.min(...res.map((r) => r.d)), far = Math.max(...res.map((r) => r.d));
    for (const r of res) r.by = solo ? (r.d === 0 ? 3 : r.d <= 5 ? 2 : r.d <= 10 ? 1 : -1) : r.d === 0 ? 3 : r.v !== null && r.d === near ? 2 : r.d <= 10 ? 1 : r.d === far || r.v === null ? -1 : 0;
    clearTags(); res.forEach((r) => tag(r.p, r.v === null ? "Nothing" : big(r.v), r.d === 0 ? "gold" : r.by > 0 ? "good" : r.by < 0 ? "bad" : ""));
    const hit = res.filter((r) => r.d === 0), best = res.filter((r) => r.d === near && r.v !== null), hers = best[0], zapped = res.filter((r) => r.by < 0);
    sfx(hit.length ? "exact" : best.length ? "right" : "none");
    const told = [cap("Zeus wanted"), h("div", { class: "sg-want" }, z.target)], how = [line(hit.length ? "One way to do it" : "Zeus did it this way"), h("div", { class: "sg-how" }, z.how.map((s) => h("div", {}, say(s))))];
    if (remote) show("want how", ...told, h("hr"), ...how); else show("want", h("div", { class: "sg-two" }, h("div", {}, told), h("div", { class: "sg-work" }, how)));
    const away = (d) => `${d} away`;
    news(solo ? (hit.length ? "Bang on!" : near <= 10 ? `So close, ${away(near)}!` : hers ? "Not even close!" : "Zeus is waiting!") : hit.length > 3 ? `${hit.length} of you got it!` : hit.length ? `Bang on, ${names(hit.map((r) => r.p.name))}!` : best.length ? `${names(best.slice(0, 3).map((r) => r.p.name))} came closest!` : "Nobody sent anything!",
      hers ? line(useful(hers.steps).map(say).join(",  "), "sum") : null, line(solo ? (me.score + res[0].by < 0 ? "" : res[0].by > 0 ? `Up ${blocks(res[0].by)}.` : "Zeus is aiming at you.") : zapped.length && zapped.length < 4 ? `${names(zapped.map((r) => r.p.name))}, look out.` : ""));
    await hold(1300); if (!life.alive) return;
    res.forEach((r) => { if (r.by) move(r.p, r.by); }); heights(); if (zapped.length) sfx("zap"); else sfx("up");
    res.forEach((r) => tell(r.p, { step: "did", ok: r.by > 0, big: r.d === 0 ? "Bang on!" : r.v === null ? "Too slow!" : r.by > 0 ? "Close!" : "Way off!", text: r.v === null ? "Zeus got nothing from you." : r.d === 0 ? `You made ${z.target} exactly.` : `You made ${big(r.v)}. Zeus wanted ${z.target}.`, by: r.by }));
    await hold(7000, true);
  }

  /* ---------- 2: Mortal, Hero or God ---------- */
  const used = new Set();
  const tablet = (l, on, ...inner) => h(on ? "button" : "div", { class: `sg-tab ${l.id}`, type: on ? "button" : null, onclick: on }, h("div", { class: "sg-tabtop" }, h("b", {}, l.n), h("span", {}, `up ${l.up}`)), inner);
  async function brave(turn, of) {
    const sums = sumsFor(turn, used), picked = new Map(), ans = new Map();
    ui.hud("Sum", `${turn + 1} of ${of}`); clearTags(); sfx("choose");
    if (remote) {
      show("ask", cap("How brave are you?"), line("Choose in secret. Get it wrong and you lose two blocks.")); under("tabs", LEVELS.map((l) => tablet(l, null, h("div", { class: "sg-sum" }, "?"), line(l.about))));
      const p1 = await collect(players, () => ({ look: "sgpick", skin: "lk-olympus", turn: turn + 1, of }), { ms: PICK_MS, bar, onAnswer: (pid) => waitFor(byId(pid)) });
      if (!life.alive) return; players.forEach((p) => picked.set(p.id, level(p1.get(p.id)?.value) || LEVELS[0])); clearTags(); sfx("ask");
      show("ask", cap("Do your sum!"), line("Everybody has a sum on their phone."));
      const p2 = await collect(players, (p) => ({ look: "sgsum", skin: "lk-olympus", level: picked.get(p.id).n, up: picked.get(p.id).up, sum: sums[picked.get(p.id).id].q }), { ms: ANSWER_MS, bar, onAnswer: (pid) => waitFor(byId(pid)) });
      players.forEach((p) => ans.set(p.id, p2.get(p.id)?.value ?? null));
    } else {
      const l = await local(PICK_MS * 2, (end) => { show("ask", cap("How brave are you?"), line("Get it wrong and you lose two blocks.")); under("tabs", LEVELS.map((l) => tablet(l, (e) => { e.stopPropagation(); end(l); }, h("div", { class: "sg-sum" }, "?"), line(l.about)))); low.querySelector("button").focus({ preventScroll: true }); }, () => LEVELS[0]);
      if (!life.alive) return; picked.set(me.id, l); sfx("ask");
      let pad; const v = await local(ANSWER_MS, (end) => { pad = keyPad({ sound: sfx, onGo: end }); show("sum", cap(`${l.n}, up ${blocks(l.up)}`), h("div", { class: "sg-ask" }, `${sums[l.id].q} = `, pad.out)); under("pad", pad.el); pad.el.querySelector("button").focus({ preventScroll: true }); }, () => pad.value());
      pad.stop(); ans.set(me.id, v);
    }
    if (!life.alive) return; bar.set(0); clearTags();
    const res = players.map((p) => { const l = picked.get(p.id), v = ans.get(p.id), ok = v === sums[l.id].a; return { p, l, v, ok, by: ok ? l.up : -2 }; }), good = res.filter((r) => r.ok), bad = res.filter((r) => !r.ok);
    under("tabs", LEVELS.map((l) => { const who = res.filter((r) => r.l === l); return tablet(l, null, h("div", { class: "sg-sum" }, `${sums[l.id].q} = `, h("em", {}, big(sums[l.id].a))), h("div", { class: "sg-who" }, who.length ? who.map((r) => h("span", { class: r.ok ? "ok" : "no" }, `${r.ok ? "✓" : "✗"} ${r.p.name}`)) : h("span", {}, "Nobody dared"))); }));
    res.forEach((r) => tag(r.p, r.v === null ? "Too slow" : big(r.v), r.ok ? "good" : "bad"));
    sfx(good.length ? "right" : "none");
    const brave = good.filter((r) => r.l.id === "god"), fallen = bad.filter((r) => r.l.id === "god");
    show("ask", h("div", { class: "sg-big" }, solo ? (good.length ? "Right!" : "Wrong!") : !bad.length ? "All right!" : !good.length ? "All wrong!" : brave.length === 1 ? `${brave[0].p.name} is a god!` : fallen.length === 1 ? `${fallen[0].p.name} is no god!` : `${good.length} right, ${bad.length} wrong`),
      line(solo ? (good.length ? `Up ${blocks(good[0].by)}.` : `It was ${big(sums[res[0].l.id].a)}. Down two.`) : bad.length ? `${bad.length < 4 ? names(bad.map((r) => r.p.name)) : "Everyone who missed"} ${bad.length === 1 ? "loses" : bad.length < 4 ? "lose" : "loses"} two blocks.` : "Zeus is almost impressed."));
    await hold(1200); if (!life.alive) return;
    res.forEach((r) => move(r.p, r.by)); heights(); sfx(bad.length ? "zap" : "up");
    res.forEach((r) => tell(r.p, { step: "did", ok: r.ok, big: r.ok ? "Right!" : r.v === null ? "Too slow!" : "Wrong!", text: `${sums[r.l.id].q} = ${big(sums[r.l.id].a)}`, by: r.by }));
    await hold(4600, true);
  }

  /* ---------- 3: Chop the Hydra ---------- */
  async function hydra() {
    const set = hydraBlocks(), beast = hydraEl(700), heads = Array(beast.necks).fill(null), gone = new Map(), round = Math.random().toString(36).slice(2, 7); // gone: number -> who chopped it, when
    let spare = solo ? 1 : 2 * (N - 1), chopped = 0, soon = 0, open = false, finished = null, pad = null, left = HYDRA_MS; // spare: heads still waiting to grow; soon: growing back any moment
    const live = () => heads.filter((n) => n !== null), count = () => live().length + spare + soon, told = h("div", { class: "sg-told" });
    stand("hydra"); heights(); mid.replaceChildren(beast.el, told); clearTags();
    const sync = (who, extra) => players.forEach((p) => tell(p, { step: "hydra", round, blocks: set.blocks, heads: live(), left: count(), chops: p.chops, ms: left, of: HYDRA_MS, ...(p === who ? extra : {}) }));
    const hud = () => ui.hud("Heads left", count());
    const grow = (i) => { const n = set.next([...live(), ...set.blocks]); if (n === null) return; heads[i] = n; beast.set(i, n); };
    const speak = (t, cls = "") => { told.textContent = t; told.className = `sg-told ${cls}`; void told.offsetWidth; told.classList.add("on"); };
    /** Somebody swings. steps are played again here, so a phone can't make a number up. */
    function swing(p, steps) {
      if (!open || !p) return; const v = Array.isArray(steps) && steps.length ? replay(set.blocks, steps) : null; if (v === null) return;
      const i = heads.indexOf(v), was = gone.get(v), sum = useful(steps).map(say).join(", ");
      if (i >= 0) {
        heads[i] = null; chopped++; p.chops++; beast.chop(i); gone.set(v, { p, at: performance.now() });
        const last = !count(); move(p, last ? 3 : 1); heights(); tag(p, `${p.chops} chop${p.chops === 1 ? "" : "s"}`, "good"); sfx("chop"); speak(solo ? `${sum}. Chop!` : `${p.name} chops off ${v}!`);
        if (spare) { spare--; soon++; setTimeout(() => { soon--; if (!open) return; const free = heads.map((n, k) => (n === null ? k : -1)).filter((k) => k >= 0); if (!free.length) { spare++; return; } grow(free[Math.floor(Math.random() * free.length)]); sfx("grow"); hud(); sync(); }, 1500); }
        hud(); sync(p, { said: { ok: true, n: v, by: last ? 3 : 1 } }); pad?.clear(); if (last) finished?.("dead");
      } else if (was && was.p === p && performance.now() - was.at < 1500) return; // tapped twice
      else if (was && was.p !== p && performance.now() - was.at < 6000) { sfx("late"); sync(p, { said: { late: was.p.name, n: v } }); }
      else {
        move(p, -1); heights(); let grew = 0; for (let k = 0; k < heads.length && grew < 2; k++) if (heads[k] === null) { grow(k); grew++; } spare += Math.max(0, Math.min(2 - grew, 14 - count()));
        beast.shake(); tag(p, `${big(v)}?`, "bad"); sfx("regrow"); speak(solo ? `${sum}. No such head, so it grew more.` : `${p.name} swings at ${big(v)}. More heads!`, "bad"); hud(); sync(p, { said: { ok: false, n: v } }); pad?.clear();
      }
    }
    under("blocks", set.blocks.map((b) => blockEl(b))); for (let i = 0; i < heads.length; i++) grow(i); sfx("hydra"); hud(); speak(solo ? "Make a number that’s on a head, then chop." : "Make a head’s number on your phone, then chop.");
    const from = (e) => { const { pid, msg } = e.detail; if (msg?.t === "chop" && msg.round === round) swing(byId(pid), msg.steps); };
    open = true;
    if (!remote) { pad = sumPad({ blocks: set.blocks, hide: true, sound: sfx, go: () => "Chop!", onGo: (s) => swing(me, s), hint: "…" }); mid.append(h("div", { class: "sg-slab sg-sofar" }, h("div", { class: "sg-in" }, cap("Your sum"), pad.work))); under("pad", pad.el); pad.el.querySelector("button").focus({ preventScroll: true }); }
    party.room?.addEventListener("from", from); sync();
    const how = await new Promise((done) => {
      const t = life.track(countdown(HYDRA_MS, (l) => { left = l; bar.set(l / HYDRA_MS); }, () => end("away"))), bye = () => end("left");
      function end(v) { t.stop(); open = false; window.removeEventListener("gamesroom:leave", bye); done(v); } finished = end; window.addEventListener("gamesroom:leave", bye);
    });
    party.room?.removeEventListener("from", from); pad?.stop(); if (!life.alive) return how; bar.set(0);
    await hold(how === "dead" ? 900 : 200); if (!life.alive) return how;
    const best = Math.max(...players.map((p) => p.chops)), top = players.filter((p) => p.chops === best); sfx(how === "dead" ? "dead" : "away"); if (how === "dead") mid.classList.add("dead"); told.className = "sg-told";
    news(how === "dead" ? "The Hydra is finished!" : "The Hydra got away!", line(solo ? `You chopped off ${chopped} head${chopped === 1 ? "" : "s"}.` : best ? `${top.length > 3 ? "Several of you" : names(top.map((p) => p.name))} chopped the most, with ${best}${top.length > 1 ? " each" : ""}.` : "Nobody chopped a thing."));
    players.forEach((p) => tell(p, { step: "did", ok: p.chops > 0, big: how === "dead" ? "It’s finished!" : "It got away!", text: `You chopped off ${p.chops} head${p.chops === 1 ? "" : "s"}.` }));
    await hold(5000, true); mid.classList.remove("dead"); mid.replaceChildren(); return how;
  }

  /* ---------- the game ---------- */
  const T1 = solo ? 4 : 3, T2 = 5;
  stand("row"); heights();
  await title(1, "Zeus’s Number", `Join the blocks to make his number. Bang on is up three${solo ? ". Miles off and you get zapped" : ", closest is up two, and the furthest away gets zapped"}.`, "Watch the TV. Your blocks are on their way.");
  for (let i = 0; i < T1; i++) { if (!life.alive) return; await zeus(i, T1); }
  if (!life.alive) return;
  await title(2, "Mortal, Hero or God", "Choose how hard your sum is, for up one, two or three. Get it wrong and you lose two.", "How brave are you feeling?");
  for (let i = 0; i < T2; i++) { if (!life.alive) return; await brave(i, T2); }
  if (!life.alive) return;
  stage.classList.add("beast");
  await title(3, "Chop the Hydra", `${solo ? "You have" : "Everybody has the same"} four blocks. Make the number on a head to chop it off. Get it wrong and two more grow.`, "Make the numbers on its heads.");
  if (!life.alive) return; await hydra(); if (!life.alive) return;
  stage.classList.remove("beast");

  /* ---------- the top of Olympus ---------- */
  const top = Math.max(...players.map((p) => p.score)), best = players.filter((p) => p.score === top);
  stand("end"); heights(); clearTags(); stage.classList.add("ending"); best.forEach((p) => spot.get(p.id).el.classList.add("win")); sfx("win");
  news(solo ? `${blocks(top)} high!` : best.length > 3 ? "It’s a tie!" : `${names(best.map((p) => p.name))} ${best.length > 1 ? "rule" : "rules"} Olympus!`, line(solo ? (top >= 24 ? "Zeus is worried about his job." : top >= 12 ? "Zeus has gone back to sleep. That’s a compliment." : "Zeus has seen taller garden walls.") : `${blocks(top)} high. Zeus is already bored again.`));
  players.forEach((p) => tell(p, { step: "end", won: best.includes(p), big: best.includes(p) ? "You rule Olympus!" : `${names(best.slice(0, 2).map((b) => b.name))} won!`, text: `Your column is ${blocks(p.score)} high.` }));
  await hold(5500, true); if (!life.alive) return;
  if (!solo || top >= 12) { await playFilm(giftsFilm(best[0], players), players); if (!life.alive) return; } // the winner gets a present from every god
  window.removeEventListener("resize", place);
  finish(ui.body, game, players, { lines: [solo ? `Your column was ${blocks(top)} high.` : `${names(best.map((p) => p.name))} finished on top, ${blocks(top)} high.`], onAgain: () => play(root, game) });
}
