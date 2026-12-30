// Odd One Out: Odd One Overboard (Kevin 2026-12-25). Everybody is in a hot air balloon over a sea of sharks, and sinking.
// Four crates hang on the board, three belong together: throw the odd one overboard. The quicker you do it, the less you have sunk and the more
// you climb. A wrong answer drops you, and from under the dotted line it drops you in the water, where one right answer gets you out again.
// Party: ten rounds, highest balloon wins, up to 8 players on their phones. One person on their own presses Play and meets people in other homes
// (Kevin 2026-12-29, lib/homes.js): nothing here may use Math.random or a clock to decide anything, only net.luck and the net steps.
// The stage is drawn at 1600 x 900 and scaled to the screen (css/overboard.css).
import { h, shuffle, timerBar, lifecycle, countdown, clock, tens } from "../lib/util.js";
import { deal } from "../lib/fresh.js";
import { shell, intro, finish } from "../lib/ui.js";
import { earn, tally } from "../lib/trophies.js";
import { gamePlayers, isParty, party, phoneWait } from "../lib/party.js";
import { chipEl } from "../lib/players.js";
import { answerChip } from "../lib/chips.js";
import { lookFelt, fit } from "../lib/looks.js";
import { SETS } from "../data/oddoneout.js";
import { musicStart } from "../lib/music.js";
import { playFilm, warm } from "../lib/film.js";
import { TOUR_FILM } from "../lib/obfilm.js";
import { congaFilm } from "../lib/obwin.js";
import { START, LINE, SINK, up, skyReady, pic, balloonOf, balloon, CLOTH, swimmer, splash, foam, wake, seaSfx as sfx } from "../lib/overboard.js";
import { BITES, BITE_END, bitesReady } from "../lib/obbites.js";
import { seatFinder } from "../lib/homes.js";
import { knows, slip } from "../lib/rivals.js";

const RULES = 1; // change this whenever the way the game is worked out changes (lib/homes.js)
const ROUNDS = 10, MS = 15_000, WATER = 714, DROP = 100;
const names = (l) => (l.length < 2 ? l[0] || "" : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);
const ease = (x) => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };

const turns = shuffle(Object.keys(BITES)); // the three shark bites take turns, from one game to the next too
let filmShown = false; // once each time the app is opened, so "play again" goes straight to the first question

export default async function play(root, game) {
  const life = lifecycle();
  lookFelt("odd");
  const loading = Promise.all([skyReady(), bitesReady()]), ui = shell(root, game);
  let film = !filmShown; const seat = seatFinder(game, `${RULES}-${SETS.length}`);
  if (film) warm(TOUR_FILM);
  await intro(ui.body, game, {
    find: seat.find,
    rules: ["You’re in a balloon, and it’s sinking. Three of the four crates belong together: throw the odd one overboard.", "Get it right and you climb. The quicker you are, the higher you go.",
      "Get it wrong and you drop. Below the dotted line, one more wrong answer puts you in with the sharks.", "In the water you keep playing, and one right answer gets you back in the air.",
      "Highest balloon after ten rounds wins.", "On your own? Press Play and we find people to play against."],
  });
  if (!life.alive) return;
  const net = seat.sit(gamePlayers), { players } = net;
  film = await net.film(film); if (!life.alive) return;
  ui.body.querySelector(".lobby3")?.remove(); // before the film: the lounge music plays for as long as a lobby is on the page
  lookFelt("balloon");
  if (film) {
    filmShown = true;
    if (party.room) phoneWait("Eyes on the TV. The balloon is sinking!");
    await playFilm(TOUR_FILM, players);
    if (!life.alive) return;
  }
  await loading;
  if (!life.alive) return;
  musicStart("oddoneout"); // the end page's song takes over from it
  await net.brief(game); if (!life.alive) return;

  const remote = isParty(players), me = net.me || players[0], n = players.length, first = START;
  // every home brings ten sets it hasn't seen, and they take turns
  const deck = await net.agree("deck", deal("odd", SETS, ROUNDS).map((s) => SETS.indexOf(s)), (all) => { const l = all.filter(Array.isArray), out = new Set(); for (let i = 0; i < ROUNDS; i++) for (const d of l) if (SETS[d[i]]) out.add(d[i]); return [...out].slice(0, ROUNDS); }, 9000).then((l) => l.map((i) => SETS[i])); if (!life.alive) return;
  const tell = (p, msg) => p.remote && party.room?.to(p.id, { t: "ob", b: balloonOf(p.color), ...msg });
  let no = 0;

  /* ---------- the sky ---------- */
  const HB = n > 6 ? 232 : n > 4 ? 248 : n > 2 ? 266 : 284, gap = Math.min(190, 960 / n), span = WATER - 104 - HB, yOf = (m) => (m < 0 ? WATER - m : WATER - span * up(m));
  const bar = timerBar(), board = h("div", { class: "ob-board" }, h("i"), h("i"), pic("sign")), say = h("div", { class: "ob-say", "aria-live": "polite" }), hang = h("div", { class: "ob-hang" });
  board.append(say);
  const canvas = (cls, top, height) => { const c = h("canvas", { class: cls, width: 1600, height }), x = c.getContext("2d"); x.translate(0, -top); return { c, x, clear: () => x.clearRect(0, top, 1600, height) }; };
  const back = canvas("ob-back", 610, 186), front = canvas("ob-front", 330, 466), biteBack = canvas("ob-bite", 0, 796), biteFront = canvas("ob-bite", 0, 796);
  const fins = [[250, 700, 24, 1], [820, 662, -20, 0.74], [1345, 706, 27, 1.02]].map(([x, y, v, s]) => ({ x, y, v, s, el: pic("fin", "ob-fin") }));
  const pool = [0, 1, 2].map(() => { const el = h("div", { class: "ob-pool" }, pic("shark")); return { el, img: el.firstChild, t0: -9, dur: 1, x: 0, top: 0 }; });
  const st = new Map(players.map((p, i) => {
    const air = balloon(balloonOf(p.color), chipEl(p, "ob-chip")), body = h("div", { class: "ob-body" }, chipEl(p, "ob-chip")), swim = swimmer(body), tag = h("span", { class: "ob-tag" }), lab = h("div", { class: "ob-lab", "data-pid": String(p.id), style: { width: `${gap - 6}px` } }, h("b", {}, p.name), tag), box = pic("crate", "ob-throw");
    air.style.setProperty("--h", HB + "px");
    p.score = first;
    return [p.id, { i, x: 1066 + (i - (n - 1) / 2) * gap, m: first, d: first, best: first, sea: false, hit: Infinity, gone: 0, open: false, lazy: 1.6, thrown: -9, from: 0, bite: null, air, swim, body, lab, tag, box, cls: "" }];
  }));
  const S = [...st.values()], line = h("div", { class: "ob-line", style: { top: yOf(LINE) + "px" } }, h("span", {}, `${LINE} m`));
  const stage = h("div", { class: "ob-stage", id: "ob" }, h("div", { class: "ob-sky" }), ["c", "c", "b", "a", "b", "a"].map((k, i) => pic("cloud-" + k, `ob-cloud c${i}`)), h("div", { class: "ob-sea" }, pic("sea"), pic("sea"), pic("sea")), h("div", { class: "ob-haze" }),
    back.c, fins.map((f) => f.el), line, S.map((s) => s.box), S.map((s) => s.air), biteBack.c, S.map((s) => s.swim), pool.map((q) => q.el), front.c, biteFront.c, S.map((s) => s.lab), hang, board);
  let placed = false;
  const place = () => {
    if (!stage.isConnected && placed) { window.removeEventListener("resize", place); return; }
    const lp = document.documentElement.matches(".lphone:not(.duo)"), x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0;
    const foot = lp ? 0 : document.querySelector(".nr-bot")?.offsetHeight || 0, y1 = innerHeight - foot; // the lowest name tag ends at 768: keep it above the bottom row
    const k = lp ? Math.min(w / 1560, innerHeight / 790) : Math.min(w / 1600, innerHeight / 900, y1 / 790);
    stage.style.transform = `translate(${x0 + w / 2 - 800 * k}px, ${lp ? innerHeight - 790 * k : Math.min(innerHeight / 2 - 450 * k, y1 - 790 * k)}px) scale(${k})`;
  };

  /* ---------- one clock moves everything: it stands still while the game is paused ---------- */
  let T = 0, last = performance.now(), wet = false, bitten = false; const spray = [], rings = [];
  const hitWater = (x, size, seed, delay = 0) => spray.push({ x, size, seed, t: T + delay }), ringAt = (x, r, seed, delay = 0, dur = 2.4) => rings.push({ x, r, seed, t: T + delay, dur });
  const leap = (x, delay, top, dur) => { const q = pool.find((s) => T > s.t0 + s.dur); if (!q) return; Object.assign(q, { x, t0: T + delay, top, dur }); ringAt(x, 60, 3, delay, 2.6); hitWater(x, 0.72, 3 + x, delay); hitWater(x + 20, 0.8, 43 + x, delay + dur * 0.86); };
  const move = (el, x, y, r = 0, s = 1) => { el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${r.toFixed(2)}deg)${s === 1 ? "" : ` scale(${s})`}`; };
  /** A shark for whoever is about to fall in, delay seconds from now. */
  const biteFor = (s, delay) => {
    const kind = turns.shift(), y0 = yOf(s.d); turns.push(kind); s.gone = Infinity;
    s.bite = { t0: T + delay + 1.5, end: BITE_END[kind], kind, y0, y: y0, d0: s.d, step: BITES[kind]({ x: s.x, y0, hb: HB, cols: CLOTH[balloonOf(players[s.i].color)], dir: s.x < 1060 ? -1 : 1 }) };
    return delay + 1.5 + s.bite.end;
  };
  const endBite = (s) => {
    s.bite = null; s.sea = true; s.d = 0; s.sunk = s.gone = T - 1; s.lab.style.opacity = 1;
    s.air.style.opacity = 0; s.air.style.clipPath = s.swim.style.clipPath = ""; s.air.querySelector(".ob-rider").style.opacity = 1;
  };
  const swimAt = (s) => ({ y: 726 + 5 * Math.sin(T * 2.4 + s.i), r: 6 * Math.sin(T * 1.7 + s.i) });
  /** One frame of a bite; returns how far it shakes the picture. */
  function bite(s) {
    const b = s.bite, t = T - b.t0, wob = T < s.shake ? 7 * Math.sin((s.shake - T) * 9) * Math.min(1, s.shake - T) : 0, sway = 1.6 * Math.sin(T * 1.1 + s.i * 1.3);
    if (t >= b.end) { endBite(s); return 0; }
    if (t < -1.5) { move(s.air, s.x, b.y0, sway + wob); return 0; }
    if (!b.heard) { b.heard = true; sfx(b.kind); }
    const { air, chip, shake = 0 } = b.step(t, biteBack.x, biteFront.x), low = air.y - 728; b.y = air.y;
    s.air.style.opacity = air.o; s.air.style.clipPath = air.water && low > 0 ? `inset(-40px -80px ${low}px -80px)` : ""; s.air.querySelector(".ob-rider").style.opacity = air.rider ? 1 : 0;
    move(s.air, s.x + (air.dx || 0), air.y, (air.r || 0) + (t < -0.3 ? sway + wob : 0), air.s);
    s.swim.style.opacity = chip ? 1 : 0;
    if (chip) {
      const g = swimAt(s), k = chip.sea ? ease((t - b.end + 0.4) / 0.4) : 0, y = chip.y + (g.y - chip.y) * k; // it ends in the swimmer's own bobbing
      if (chip.bitten) s.body.classList.add("bitten");
      move(s.swim, chip.x ?? s.x, y, 0, chip.s); s.body.style.rotate = `${(chip.r + (g.r - chip.r) * k).toFixed(2)}deg`;
      s.swim.style.clipPath = chip.sea || (y > 686 && !chip.behind) ? `inset(-60px -60px ${Math.max(0, 12 + y - 728)}px -60px)` : "none";
      if (chip.sea) foam(back.x, s.x, 728, 56, 1, s.i + 5);
    }
    s.d = t < 0 ? b.d0 * Math.max(0, Math.min(1, (WATER - air.y) / (WATER - b.y0))) : 0; s.lab.style.opacity = t < -0.35 || chip?.sea ? 1 : 0;
    if (chip?.sea) s.sea = true;
    return shake;
  }
  function frame() {
    if (!life.alive || (!stage.isConnected && T > 1)) return;
    if (!bitten && !wet && performance.now() - last < 30) return requestAnimationFrame(frame); // drifting along: 30 times a second is plenty (a bite or a splash gets them all)
    const now = performance.now(), dt = clock.paused ? 0 : Math.min(0.1, (now - last) / 1000); last = now; T += dt;
    if (dt) {
      back.clear();
      const swimming = S.filter((s) => s.sea && T > s.gone);
      fins.forEach((f, k) => { // the sharks cruise about, and circle whoever is in the water
        const goal = swimming[k % Math.max(1, swimming.length)];
        if (goal) { const a = T * 1.1 + k * 2.4, gx = goal.x + Math.cos(a) * 118, gy = 712 + Math.sin(a) * 13, was = f.x; f.x += (gx - f.x) * (1 - Math.exp(-dt * 1.8)); f.y += (gy - f.y) * (1 - Math.exp(-dt * 2)); f.dir = f.x >= was ? 1 : -1; }
        else { f.x += f.v * dt; if (f.x > 1500 || f.x < 90) f.v = f.x > 800 ? -Math.abs(f.v) : Math.abs(f.v); f.dir = f.v > 0 ? 1 : -1; }
        const s = f.s * (goal ? 0.82 : 1), y = f.y + 2.5 * Math.sin(T * 2.2 + k); f.el.style.transform = `translate(${f.x - 46 * s * f.dir}px, ${y - 72 * s}px) scale(${s * f.dir}, ${s})`; wake(back.x, f.x + 34 * f.dir * s, y - 1, 140 * s * f.dir, k * 31, T);
      });
      const biting = S.some((s) => s.bite); let jolt = 0;
      if (biting || bitten) { for (const c of [biteBack, biteFront]) { c.clear(); c.c.style.display = biting ? "block" : "none"; } bitten = biting; }
      for (const s of S) {
        if (s.bite) jolt += bite(s);
        else {
          if (s.open && !s.sea) s.m = Math.max(20, s.m - SINK * dt);
          const falling = !s.sea && T > s.hit - 0.6;
          if (falling) s.d -= (s.v = (s.v || 0) + 900 * dt) * dt * (s.d > 0 ? 0.45 : 1); // pixels below the water, metres above it
          else if (!s.sea) s.d += (s.m - s.d) * (1 - Math.exp(-dt * (s.open ? 5 : s.lazy)));
          if (!s.sea && T >= s.hit) { s.sea = true; s.gone = T + 0.9; s.sunk = T; hitWater(s.x, 0.7, 77 + s.i); s.hit = Infinity; }
          const y = yOf(Math.max(-60, s.d)), wob = T < s.shake ? 7 * Math.sin((s.shake - T) * 9) * Math.min(1, s.shake - T) : 0;
          if (s.sea) { const q = T - s.sunk; s.air.style.opacity = Math.max(0, 1 - ease((q - 0.15) / 0.45)); if (q < 0.8) move(s.air, s.x + 30 * q, WATER + 14 + 60 * q, 10 + 34 * ease(q / 0.8)); }
          else { s.air.style.opacity = s.born ? Math.min(1, (T - s.born) / 0.4) : 1; move(s.air, s.x, y, 1.6 * Math.sin(T * 1.1 + s.i * 1.3) + wob); }
          const w = s.sea ? T - s.gone : -1; s.swim.style.opacity = w > 0 ? Math.min(1, w * 4) : 0;
          if (w > 0) { const g = swimAt(s); move(s.swim, s.x, g.y + 50 * (1 - ease(w / 0.5))); s.body.style.rotate = `${g.r.toFixed(2)}deg`; foam(back.x, s.x, 728 + (g.y - 726) * 0.4, 56, 1, s.i + 5, Math.min(1, w * 2)); }
        }
        const y = s.bite ? s.bite.y : yOf(Math.max(-60, s.d));
        s.lab.style.transform = `translate(${s.x.toFixed(1)}px, ${Math.min(726, s.sea ? 726 : y + 3).toFixed(1)}px)`;
        if (!s.note) { const t = s.sea ? "Swimming" : `${Math.max(0, Math.round(s.d))} m`, c = s.cls || (s.sea || s.d < LINE - 0.5 ? "bad" : ""); if (s.tag.textContent !== t) s.tag.textContent = t; if (s.tagCls !== c) s.tag.className = "ob-tag " + (s.tagCls = c); }
        const k = T - s.thrown; if (k < 2) { const cy = s.from - 90 * k + 330 * k * k, cx = s.x + 34 + 40 * k; if (cy < WATER) { s.box.style.opacity = 1; move(s.box, cx, cy, 60 * k); } else if (s.box.style.opacity !== "0") { s.box.style.opacity = 0; hitWater(cx, 0.34, s.i * 9 + 1); } }
      }
      stage.style.translate = jolt ? `${jolt.toFixed(1)}px ${(jolt * 0.6).toFixed(1)}px` : "";
      for (const q of pool) { const k = (T - q.t0) / q.dur; if (k <= 0 || k >= 1) { q.el.style.opacity = 0; continue; } q.el.style.opacity = 1; q.el.style.left = q.x - 210 + "px"; q.img.style.transform = `translate(60px, ${724 - (724 - q.top) * 4 * k * (1 - k)}px) rotate(${-7 + 24 * k}deg)`; }
      for (const l of [spray, rings]) for (let k = l.length; k--;) if (T - l[k].t > (l[k].dur || 1.9)) l.splice(k, 1);
      if (spray.length || rings.length || wet) { front.clear(); wet = spray.length + rings.length > 0; rings.forEach((r) => T > r.t && foam(front.x, r.x, 728, r.r + 80 * Math.min(1, (T - r.t) * 1.3), 1.3, r.seed, Math.min(1, r.dur - (T - r.t)))); spray.forEach((q) => splash(front.x, q.x, 728, T - q.t, q.size, q.seed)); }
    }
    requestAnimationFrame(frame);
  }
  ui.body.replaceChildren(bar.el, stage); place(); placed = true;
  window.addEventListener("resize", place); requestAnimationFrame(frame);

  /** Waits, standing still while the game is paused. skip: a click, Enter or Space moves on early. */
  const hold = (ms, skip = false) => new Promise((done) => {
    const t = life.track(countdown(ms, null, () => end()));
    const key = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); end(); } };
    function end() { t.stop(); window.removeEventListener("keydown", key); stage.removeEventListener("click", end); window.removeEventListener("gamesroom:leave", end); done(); }
    window.addEventListener("gamesroom:leave", end);
    if (skip) setTimeout(() => { window.addEventListener("keydown", key); stage.addEventListener("click", end); }, 500);
  });
  const sign = (big, small = "", cls = "") => { say.className = "ob-say " + cls; say.replaceChildren(h("div", { class: "ob-t" }, big), small ? h("p", {}, small) : ""); fit(say, cls === "ask" ? 42 : 44, 18); };
  const hud = () => { ui.hud("Round", `${Math.max(1, no)} of ${deck.length}`); };
  /** What a player's tag says until the next note() (nothing = back to their height). */
  const note = (s, text = "", cls = "") => { s.note = text; s.cls = ""; if (text) { s.tag.textContent = text; s.tag.className = "ob-tag " + cls; } s.tagCls = null; };
  const toss = (s) => { s.open = false; if (!s.sea) { s.m = Math.max(20, tens(s.m)); s.thrown = T; s.from = yOf(s.d) - 46; } sfx(s.sea ? "lock" : "crate"); };

  /* ---------- one round: Map(player id -> { value, left }) ---------- */
  async function ask(items, odd) {
    const cpu = (p) => (knows(p, .5) ? odd : slip(items, odd)), sent = (pid) => { const s = st.get(pid); if (s) { toss(s); note(s, "Thrown!", "gold"); } };
    place();
    const crates = items.map((o, i) => { const label = h("span", { class: "ob-word" }, o); return h(remote ? "div" : "button", { class: "ob-crate", style: { "--d": `${i * 0.08}s` }, ...(remote ? {} : { type: "button" }) }, pic("crate"), h("span", { class: "ob-label" }, answerChip(i), label)); });
    hang.replaceChildren(...crates); crates.forEach((c) => fit(c.querySelector(".ob-word"), 23, 12));
    sign("Which one goes overboard?", "", "ask"); line.classList.add("on"); sfx("ask");
    for (const s of S) { note(s); s.open = true; s.lazy = 1.6; s.m0 = s.m; }
    let res;
    if (!remote) {
      const bots = net.think(`q${no}`, players, MS, cpu, { onAnswer: sent }), r = await new Promise((done) => {
        const t = life.track(countdown(MS, (l) => bar.set(l / MS), () => end(null)));
        const onKey = (e) => { const i = "1234".indexOf(e.key) >= 0 ? "1234".indexOf(e.key) : "abcd".indexOf(e.key.toLowerCase()); if (e.key.length === 1 && i >= 0) end(items[i]); }, bye = () => end(null);
        function end(value) { const left = t.left(); t.stop(); window.removeEventListener("keydown", onKey); window.removeEventListener("gamesroom:leave", bye); crates.forEach((b) => (b.disabled = true)); if (value !== null) toss(st.get(me.id)); done({ value, left }); }
        window.addEventListener("gamesroom:leave", bye); window.addEventListener("keydown", onKey);
        crates.forEach((b, i) => (b.onclick = (e) => { e.stopPropagation(); end(items[i]); }));
      });
      res = new Map([...await bots.done(r), [me.id, r]]);
    } else res = await net.ask(`q${no}`, players, (p) => { const s = st.get(p.id); return { kind: "choice", look: "overboard", skin: "lk-balloon", q: "Which one goes overboard?", options: items, b: balloonOf(p.color), m: Math.round(s.m), sea: s.sea }; },
      { ms: MS, bar, cpu, onAnswer: sent });
    for (const s of S) if (s.open) { s.open = false; if (!s.sea) s.m = Math.max(20, tens(s.m)); }
    if (net.on) for (const p of players) { const s = st.get(p.id); if (!s.sea) s.m = Math.max(20, tens(s.m0 - SINK * (MS - (res.get(p.id)?.left || 0)) / 1000)); } // how far each has sunk by the answers, not by this screen's own clock
    return res;
  }

  /* ---------- the game ---------- */
  hud(); sfx("on"); requestAnimationFrame(() => requestAnimationFrame(place)); // again, once the bottom row has its full height
  sign("Stay out of the water", "Below the dotted line, one more wrong answer and you’re in."); line.classList.add("on");
  players.forEach((p) => tell(p, { step: "wait", big: "Up you go!", text: "Stay out of the water.", m: first }));
  await Promise.all([hold(4200), net.step("ready")]); // the curtain is still opening for the first second or so
  if (!life.alive) return;

  while (life.alive && no < deck.length) {
    const set = deck[no]; no++; hud();
    const items = net.luck(`crates${no}`, () => shuffle(set.items)), got = await ask(items, set.odd); if (!life.alive) return;
    const good = [], bad = [], fell = [], out = [], low = [];
    for (const p of players) {
      const r = got.get(p.id), s = st.get(p.id), ok = !!r && r.value === set.odd, none = !r || r.value === null, was = s.m, wet0 = s.sea; tally(p, ok); if (!ok) s.slipped = true;
      if (ok) {
        good.push(p); s.lazy = 1.3;
        if (s.sea) { s.sea = false; s.born = T; s.d = 0; s.v = 0; s.m = 120; s.body.classList.remove("bitten"); out.push(p); } else s.m += tens(60 + 70 * (r.left / MS));
        s.best = Math.max(s.best, s.m); note(s); s.cls = "good";
        tell(p, { step: "ok", from: wet0 ? 0 : was, m: s.m, out: wet0 });
      } else {
        bad.push(p); s.shake = T + 2.2; note(s); s.cls = "bad";
        if (s.sea) { note(s, none ? "Too slow" : "Still in!", "bad"); tell(p, { step: "still", none }); }
        else if (s.m < LINE) { fell.push(p); s.m = 0; s.v = 0; tell(p, { step: "sea", none, from: was }); }
        else { s.m = Math.max(20, s.m - DROP); if (s.m <= 60) low.push(s); tell(p, { step: "no", none, from: was, m: s.m, low: s.m < LINE }); }
      }
      p.score = s.m;
    }
    // the odd crate drops off the board, and the water sorts out who was wrong
    const drop = hang.children[items.indexOf(set.odd)]; [...hang.children].forEach((c) => c.classList.toggle("dim", c !== drop)); drop.classList.add("go"); { const right = items.indexOf(set.odd) % 2, x = right ? 424 : 172; hitWater(x, 0.62, 21, 0.46); ringAt(x, 60, 12, 0.46); }
    hud(); sfx(good.length ? "right" : "wrong"); 
    // the sharks get up to three of them, one after another; any others just drop in alongside
    let busy = 0; shuffle(fell).forEach((p, i) => { const s = st.get(p.id); if (i < 3) busy = Math.max(busy, biteFor(s, 0.9 * i)); else s.hit = T + 1.5 + 0.4 * (i - 3); }); if (fell.length > 3) sfx("fall");
    if (low.length && !fell.length) setTimeout(() => { if (life.alive) { const s = low[Math.floor(Math.random() * low.length)]; leap(s.x - 88, 0.05, 525, 1.2); sfx("near"); } }, 1700);
    sign(`It was ${set.odd}`, set.why);
    await hold(fell.length ? Math.max(4600, busy * 1000) : out.length ? 4600 : 5000, !fell.length); if (!life.alive) return;
    S.forEach((s) => { if (s.bite) endBite(s); }); // a very slow screen may still be at it
    line.classList.remove("on");
    if (fell.length) { sign(fell.length > 3 ? `${fell.length} players are swimming` : `${names(fell.map((p) => p.name))} ${fell.length > 1 ? "are" : "is"} in the water!`, "One right answer gets you back in the air."); await hold(3200, true); }
    else if (out.length) { sign(`${out.length > 3 ? `${out.length} players are` : names(out.map((p) => p.name)) + (out.length > 1 ? " are" : " is")} back in the air!`, "The sharks are very disappointed."); await hold(2600, true); }
    if (!life.alive) return;
  }
  if (!life.alive) return;

  /* ---------- the end ---------- */
  const top = Math.max(...players.map((p) => p.score)), best = players.filter((p) => p.score === top); hang.replaceChildren();
  S.forEach((s) => note(s)); if (top) best.forEach((p) => { st.get(p.id).cls = "gold"; st.get(p.id).air.classList.add("win"); });
  sfx(top ? "win" : "wrong");
  sign(!top ? "Nobody wins!" : best.length > 3 ? `${best.length} players win!` : best.length > 1 ? `${names(best.map((p) => p.name))} win!` : `${best[0].name} wins!`, top ? `${top.toLocaleString()} metres up${best.length > 1 ? " each" : ""}, and bone dry.` : "Everybody’s in the water. The sharks have had a lovely time.", "final");
  players.forEach((p) => tell(p, { step: "wait", big: best.includes(p) && top ? "You win!" : "All done", text: p.score ? `You finished ${p.score.toLocaleString()} metres up.` : "You finished in the water.", m: p.score, sea: st.get(p.id).sea }));
  await hold(5000, true); if (!life.alive) return;
  if (top) { // the winner's film
    if (party.room) phoneWait("Eyes on the TV! Everybody join the conga.");
    await playFilm(congaFilm(best), players); if (!life.alive) return;
  }
  window.removeEventListener("resize", place);
  if (top) best.forEach((p) => !st.get(p.id).slipped && net.mine(p) && earn("shark", p));
  net.close();
  finish(ui.body, game, players, {
    online: net.me,
    lines: [`${deck.length} rounds. Your score is how high you finished, in metres.`],
    onAgain: () => play(root, game),
  });
}
