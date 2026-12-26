// Take Your Pick: music trivia on a festival stage (Kevin 2026-12-24, "Festival" look). Five banners, one for each kind of music, with
// four guitar picks on each worth 100 to 400. Players take turns choosing a pick, everybody answers its question, and whoever chose it
// scores double. All 20 picks get played. Solo: clear the board yourself. Choosing and answering are on the phones in a party.
// The Tower (Kevin 2026-12-25): everyone stands on a lighting tower, and points take you up it, from opening at noon to headliner. A party's
// rungs are the standings; on your own each rung costs points. The last four picks are in a storm: before each question you climb (double
// points, but lightning knocks the highest climber who gets it wrong to the bottom) or hold on tight (normal points, no lightning).
// The stage is drawn at 1600 x 900 and scaled to the screen (css/takeyourpick.css).
import { h, shuffle, countdown, lifecycle, timerBar } from "../lib/util.js";
import { fresh, markSeen } from "../lib/fresh.js";
import { shell, intro, finish } from "../lib/ui.js";
import { gamePlayers, isParty, collect, party, phoneWait } from "../lib/party.js";
import { answerChip } from "../lib/chips.js";
import { lookFelt, fit } from "../lib/looks.js";
import { QUESTIONS } from "../data/questions.js";
import { PICKS } from "../data/takeyourpick.js";
import { KINDS, pickEl, rig, artReady, tpSfx } from "../lib/typ.js";
import { climbTower, field, rain, sue, SLOTS } from "../lib/fest.js";
import { loop } from "../lib/fx.js";
import { musicStart, themeSong } from "../lib/music.js";
import { playFilm, warm } from "../lib/film.js";
import { PICK_FILM } from "../lib/typfilm.js";
import { surfFilm } from "../lib/typwin.js";
import { brief } from "../lib/brief.js";

const PICK_MS = 20_000, ASK_MS = 15_000, SOLO_MS = 20_000, CLIMB_MS = 10_000, STORM = 4;
const NEED = [0, 400, 900, 1500, 2200, 3000, 3800, 4600]; // on your own: the points each rung costs
const SCALE = 0.76, SHIFT = -97; // the board's size, and how far left it sits to leave room for the tower
const at = (c, v) => [660 + (c - 2) * 236, 256 + v * 94]; // where a pick hangs on the 1310 x 650 board

/** One question for every pick: ones this device hasn't seen lately, and never the same answer twice in a game. */
function deal() {
  const bank = new Map(QUESTIONS.music.map((q) => [q.q, q])), used = new Set();
  return KINDS.map((k) => PICKS[k.id].map((list) => {
    const qs = fresh("q", list.map((t) => bank.get(t)).filter(Boolean)), q = qs.find((x) => !used.has(x.a)) || qs[0];
    used.add(q.a); return q;
  }));
}

let filmShown = false; // once each time the app is opened, so "play again" goes straight to the board

export default async function play(root, game) {
  const life = lifecycle();
  lookFelt("fest");
  const loading = artReady();
  const ui = shell(root, game);
  const film = !filmShown;
  if (film) warm(PICK_FILM);
  themeSong(film ? "takeyourpick" : "upupup", "takeyourpick"); // the film sings the song, so the start screen before it plays the background tune
  await intro(ui.body, game, {
    rules: ["Five kinds of music, with four guitar picks each. 100 is the easiest and 400 is the hardest.",
      "Take turns choosing a pick on your phone. Everybody answers the question.",
      "Get it right to score the points on the pick. If you chose it, you score double.",
      "Points take you up the tower, from opening at noon to headliner at the top.",
      "A storm hits for the last four picks. Climb for double points, or hold on tight for normal points.",
      "Lightning gets the highest climber with a wrong answer. They drop to the bottom, points and all. Top of the tower at the end wins."],
  });
  if (!life.alive) return;
  if (film) {
    filmShown = true;
    ui.body.querySelector(".lobby3")?.remove(); // the lounge music plays for as long as a lobby is on the page
    if (party.room) phoneWait("Eyes on the TV. The headliner’s in trouble!");
    await playFilm(PICK_FILM, gamePlayers());
    if (!life.alive) return;
  }
  musicStart("takeyourpick"); // the Cashier takes over from it at the end
  await brief(game); if (!life.alive) return;
  await loading;
  if (!life.alive) return;
  lookFelt("festday");
  const hold = (ms) => new Promise((r) => life.track(countdown(ms, null, r))); // waits, and stands still while the game is paused

  const players = gamePlayers(), solo = !isParty(players), me = players[0];
  const board = deal(), left = new Set(KINDS.flatMap((_, c) => [0, 1, 2, 3].map((v) => `${c}${v}`)));
  const order = shuffle(players), even = Math.floor(20 / players.length) * players.length;

  /* ---------- the stage ---------- */
  const bar = timerBar(), sky = field(), tower = climbTower(players, { slots: solo }), title = h("h3", { class: "tp-title" }), picks = new Map();
  const boardEl = h("div", { class: "tp-board" }, title, h("div", { class: "tp-flags" }, rig()),
    KINDS.map((k, c) => h("div", { class: "tp-kind" + (k.name.length > 12 ? " long" : ""), style: { left: `${555 + (c - 2) * 236}px` } }, k.name)));
  for (const key of left) {
    const [c, v] = [+key[0], +key[1]], el = pickEl(c, v, solo ? "button" : "div"), [x, y] = at(c, v);
    el.style.left = `${x - 47}px`; el.style.top = `${y - 47}px`; el.style.animationDelay = `${(0.9 + c * 0.14 + v * 0.06).toFixed(2)}s`;
    if (solo) el.disabled = true;
    picks.set(key, el); boardEl.append(el);
  }
  const ask = h("div", { class: "tp-ask" }), inner = h("div", { class: "tp-in" }, sky.el, tower.bolts, tower.el, boardEl, ask);
  const stage = h("div", { class: "tp-stage" + (solo ? " solo" : ""), id: "tp" }, inner);
  let placed = false;
  const place = () => {
    if (!stage.isConnected && placed) { window.removeEventListener("resize", place); return; }
    const lp = document.documentElement.classList.contains("lphone"), x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0;
    const k = lp ? Math.min(w / 1540, innerHeight / 720) : Math.min(w / 1600, innerHeight / 900);
    stage.style.transform = `translate(${x0 + w / 2 - 800 * k}px, ${innerHeight / 2 - (lp ? 446 : 450) * k}px) scale(${k})`;
  };
  ui.body.replaceChildren(bar.el, stage); place(); placed = true;
  window.addEventListener("resize", place);
  const hud = (worth) => { ui.hud("Picks left", left.size); ui.hud("Worth", worth || "–"); if (solo) ui.hud("Score", me.score.toLocaleString()); };
  const tell = (p, msg) => p.remote && party.room?.to(p.id, { t: "typ", storm: stormy, ...msg });

  /* ---------- who stands where ---------- */
  let stand = order.slice(), stormy = false, wet = null; // the standings, best first; everybody starts in the order they'll choose
  const soloRung = () => NEED.reduce((l, n, i) => (me.score >= n ? i : l), 0);
  const levels = () => (solo ? [[me.id, soloRung()]] : stand.map((p, i) => [p.id, Math.round(7 - (i * 7) / (stand.length - 1))]));
  const rank = () => { stand = stand.map((p, i) => [p, i]).sort((a, b) => b[0].score - a[0].score || a[1] - b[1]).map((x) => x[0]); };
  const scores = () => players.forEach((p) => tower.note(p.id, p.score.toLocaleString()));
  const spotOf = (p) => { const i = stand.indexOf(p); return i ? `You’re ${["", "second", "third", "fourth", "fifth", "sixth", "seventh", "last"][i === stand.length - 1 ? 7 : i]} on the tower.` : "You’re the headliner!"; };
  tower.place(levels(), false); scores();
  const slide = (el, from, to, ms, easing) => el.animate([{ transform: from }, { transform: to }], { duration: ms, easing, fill: "both" });

  /* ---------- choosing: resolves with "cv", e.g. "23" for Soul & Jazz 400 ---------- */
  async function choose(p, first) {
    const last = left.size === 1, scale = `translateX(${SHIFT}px) scale(${SCALE})`;
    title.textContent = `${solo ? "" : `${p.name}, `}${solo ? (last ? "Take the last pick" : "Take your pick") : last ? "take the last pick" : "take your pick"}`;
    bar.set(1); hud(); boardEl.hidden = false;
    fit(title, 44, 26);
    tower.small(true, first ? 1 : 620);
    slide(boardEl, first ? `translateY(0) ${scale}` : `translateY(-780px) ${scale}`, `translateY(0) ${scale}`, first ? 1 : 560, "cubic-bezier(.2,.9,.3,1)");
    tpSfx(first ? "open" : "drop");
    if (first) { stage.classList.add("fresh"); await hold(2300); stage.classList.remove("fresh"); } else await hold(500);
    if (!life.alive) return null;
    const random = () => { const l = [...left]; return l[Math.floor(Math.random() * l.length)]; };
    if (solo) return new Promise((done) => {
      const end = (key) => { window.removeEventListener("gamesroom:leave", bye); picks.forEach((b) => (b.disabled = true)); done(key); };
      const bye = () => end(null);
      window.addEventListener("gamesroom:leave", bye);
      for (const key of left) { const b = picks.get(key); b.disabled = false; b.onclick = () => end(key); }
      picks.get([...left][0]).focus({ preventScroll: true });
    });
    const id = Math.random().toString(36).slice(2, 9);
    for (const o of players) if (o !== p) tell(o, { step: "wait", who: { name: p.name, icon: p.icon, color: p.color }, left: left.size });
    tell(p, { step: "pick", id, left: [...left], ms: PICK_MS });
    return new Promise((done) => {
      let t = null;
      const end = (key) => { t?.stop(); party.room?.removeEventListener("from", onMsg); done(key); };
      const onMsg = (e) => { const { pid, msg } = e.detail; if (pid === p.id && msg?.t === "typ-pick" && msg.id === id && left.has(msg.key)) end(msg.key); };
      party.room?.addEventListener("from", onMsg);
      t = life.track(countdown(PICK_MS, (l) => bar.set(l / PICK_MS), () => end(random()))); // too slow: one is chosen for them
    });
  }

  /* ---------- the chosen pick flies to the question's panel while the board lifts away ---------- */
  const panel = (cls, ...kids) => { const d = h("div", { class: `tp-panel ${cls}` }, kids); ask.replaceChildren(d); return d; };
  async function lift(key, who) {
    const [c, v] = [+key[0], +key[1]], el = picks.get(key), kind = KINDS[c];
    el.classList.add("hit"); tpSfx("pick");
    await hold(380);
    if (!life.alive) return;
    const flyer = pickEl(c, v), was = el.getBoundingClientRect(), scale = `translateX(${SHIFT}px) scale(${SCALE})`;
    panel("ask", h("div", { class: "tp-head" }, flyer, h("div", { class: "tp-k" }, solo ? `${kind.name} for ${(v + 1) * 100}` : `${who.name} picked ${kind.name}`)), h("div", { class: "tp-rest" }));
    el.remove(); picks.delete(key); left.delete(key);
    slide(boardEl, `translateY(0) ${scale}`, `translateY(-860px) ${scale}`, 620, "cubic-bezier(.6,0,.8,.4)"); tower.small(false);
    const now = flyer.getBoundingClientRect(), k = now.width / flyer.offsetWidth || 1, dx = (was.left + was.width / 2 - now.left - now.width / 2) / k, dy = (was.top + was.height / 2 - now.top - now.height / 2) / k;
    flyer.animate([{ transform: `translate(${dx}px, ${dy}px) scale(${was.width / now.width})` }, { transform: `translate(${dx / 2}px, ${dy / 2 - 70}px) scale(1.5) rotate(20deg)`, offset: 0.5 }, { transform: "rotate(-6deg)" }], { duration: 820, easing: "ease-in-out", fill: "backwards" });
    tpSfx("fly");
    await hold(860);
    boardEl.hidden = true;
  }

  /* ---------- the storm ---------- */
  async function stormHits() {
    stormy = true; boardEl.hidden = true; tower.small(false, 1);
    sky.storm(); tower.storm(); boardEl.before(rain()); stage.classList.add("stormy"); wet = loop("rain", { vol: 1 });
    tower.bolt(520, 420, true); tpSfx("thunder"); hud();
    const far = setInterval(() => { if (!stage.isConnected || !life.alive) return clearInterval(far); if (!document.hidden && Math.random() < .6) tower.bolt(80 + Math.random() * 640, 380, true); }, 9000);
    panel("news", sue(), h("div", {}, h("div", { class: "tp-big" }, "Here comes the storm"), h("p", {}, solo ? "Last four picks. Climb for double points, but get it wrong and lightning knocks you down three rungs. Or hold on tight and play it safe."
      : "Last four picks. Climb for double points, but lightning goes for the highest climber who gets it wrong. Or hold on tight and play it safe.")));
    for (const p of players) tell(p, { step: "storm" });
    await hold(6500);
  }
  /** Climb or hold on, chosen before the question comes up: the set of player ids who climb. No choice = hold on. */
  async function climbers(worth) {
    const rest = ask.querySelector(".tp-rest"), up = new Set(); hud(worth);
    const card = (id, big, small, on) => h(on ? "button" : "div", { class: `tp-go ${id}`, type: on ? "button" : null, onclick: on }, h("b", {}, big), h("small", {}, small));
    const show = (a, b) => rest.replaceChildren(h("div", { class: "tp-big" }, solo ? "Climb or hold on?" : "Who’s climbing?"), h("div", { class: "tp-gos" }, a, b));
    if (solo) {
      const yes = await new Promise((done) => {
        const t = life.track(countdown(CLIMB_MS * 2, (l) => bar.set(l / (CLIMB_MS * 2)), () => end(false)));
        function end(v) { t.stop(); window.removeEventListener("gamesroom:leave", bye); done(v); } const bye = () => end(false);
        window.addEventListener("gamesroom:leave", bye);
        const a = card("up", "Climb", `${worth * 2} points, or lightning`, () => end(true)), b = card("hold", "Hold on tight", `${worth} points, nice and safe`, () => end(false));
        show(a, b); a.focus({ preventScroll: true });
      });
      if (yes) up.add(me.id);
    } else {
      show(card("up", "Climb", `${worth * 2} points, or lightning`), card("hold", "Hold on tight", `${worth} points, nice and safe`));
      players.forEach((p) => tower.note(p.id, "Deciding"));
      const got = await collect(players, (p) => ({ kind: "buttons", look: "tower", skin: "lk-fest", worth, top: stand[0] === p, who: { name: p.name, icon: p.icon, color: p.color }, buttons: [{ id: "up", label: "Climb" }, { id: "hold", label: "Hold on tight" }] }),
        { ms: CLIMB_MS, bar, onAnswer: (pid) => { tpSfx("lock"); if (players.some((p) => p.id === pid)) tower.note(pid, "Decided", "gold"); } });
      players.forEach((p) => { if (got.get(p.id)?.value === "up") up.add(p.id); });
    }
    if (!life.alive) return up;
    players.forEach((p) => tower.note(p.id, up.has(p.id) ? "Climbing" : "Holding on", up.has(p.id) ? "gold" : ""));
    if (!solo) await hold(1500);
    rest.replaceChildren();
    return up;
  }

  /* ---------- the question: Map(player id -> { ok, pts, value }); .silent when nobody answered ---------- */
  async function question(key, who, up) {
    const [c, v] = [+key[0], +key[1]], q = board[c][v], worth = (v + 1) * 100, opts = shuffle([q.a, ...q.w]);
    markSeen("q", q);
    const btns = opts.map((o, i) => { const b = h(solo ? "button" : "div", { class: "tp-ans" }, answerChip(i, "key"), h("span", { class: "label" }, o)); b.dataset.value = o; return b; });
    const text = h("p", { class: "question" }, q.q), col = ask.querySelector(".tp-rest");
    col.replaceChildren(text, h("div", { class: "tp-answers" }, btns)); ask.firstChild.classList.add("on");
    fit(text, 40, 22); btns.forEach((b) => fit(b.lastChild, 24, 14));
    hud(worth); tpSfx("ask");
    const res = new Map(); let silent = false;
    const score = (p, value) => { const ok = value === q.a, pts = ok ? worth * ((up ? up.has(p.id) : !solo && p === who) ? 2 : 1) : 0; p.score += pts; res.set(p.id, { ok, pts, value }); };
    if (solo) {
      const picked = await new Promise((done) => {
        const t = life.track(countdown(SOLO_MS, (l) => bar.set(l / SOLO_MS), () => end(null)));
        const onKey = (e) => { const i = "1234".indexOf(e.key) >= 0 ? +e.key - 1 : "abcd".indexOf(e.key.toLowerCase()); if (e.key.length === 1 && btns[i]) { e.preventDefault(); end(opts[i]); } };
        function end(val) { t.stop(); window.removeEventListener("keydown", onKey); window.removeEventListener("gamesroom:leave", bye); btns.forEach((b) => (b.disabled = true)); done(val); }
        const bye = () => end(null);
        window.addEventListener("gamesroom:leave", bye);
        window.addEventListener("keydown", onKey);
        btns.forEach((b, i) => (b.onclick = () => end(opts[i])));
        btns[0].focus({ preventScroll: true });
      });
      if (!life.alive) return res;
      score(me, picked); silent = picked === null;
      if (picked && picked !== q.a) btns[opts.indexOf(picked)].classList.add("wrong");
    } else {
      const ans = await collect(players, (p) => ({ kind: "choice", q: q.q, options: opts, skin: "lk-fest", meta: `${KINDS[c].name} for ${worth}`, sub: up ? (up.has(p.id) ? "You’re climbing, so it’s double" : "You’re holding on tight") : p === who ? "You chose it, so it’s double" : "" }),
        { ms: ASK_MS, bar, onAnswer: (pid) => { tpSfx("lock"); if (players.some((p) => p.id === pid)) tower.note(pid, "Locked in", "gold"); } });
      if (!life.alive) return res;
      players.forEach((p) => score(p, ans.get(p.id)?.value)); silent = !ans.size;
    }
    btns.forEach((b) => b.classList.add(b.dataset.value === q.a ? "correct" : "off"));
    tpSfx(players.some((p) => res.get(p.id).ok) ? "right" : "wrong");
    // what everyone said, on the tower
    for (const p of players) { const r = res.get(p.id), i = opts.indexOf(r.value); tower.note(p.id, r.ok ? `+${r.pts}` : i < 0 ? "Too slow" : "No points", r.ok ? "good" : "bad", i); }
    if (solo) ask.querySelector(".tp-k").textContent = res.get(me.id).ok ? `Right! ${res.get(me.id).pts} points` : silent ? "Too slow" : "Not quite";
    // lightning: the highest climber who got it wrong
    const wrong = up ? (solo ? players : stand).filter((p) => up.has(p.id) && !res.get(p.id).ok) : [], hit = wrong[0] && tower.at.get(wrong[0].id) > 0 ? wrong[0] : null;
    if (!solo && !hit) rank();
    for (const p of players) { const r = res.get(p.id); if (p !== hit) tell(p, { step: "res", ok: r.ok, pts: r.pts, dbl: up ? up.has(p.id) && "Double, because you climbed" : p === who && "Double, because you chose it", a: q.a, score: p.score, late: r.value === undefined, spot: hit || !players.some((x) => x.score) ? "" : spotOf(p) }); }
    hud(worth);
    await hold(2300);
    if (!life.alive) return res;
    if (hit) {
      // down to the bottom, and nobody is left with fewer points than them
      const to = solo ? Math.max(0, tower.at.get(me.id) - 3) : 0;
      tell(hit, { step: "zap", a: q.a, late: res.get(hit.id).value === undefined });
      if (solo) hit.score = Math.min(hit.score, NEED[to]); else { hit.score = Math.min(...players.map((p) => p.score)); stand = [...stand.filter((p) => p !== hit), hit]; rank(); stand = [...stand.filter((p) => p !== hit), hit]; }
      panel("news", sue(), h("div", {}, h("div", { class: "tp-big" }, solo ? "Zap! Down you go" : `Zap! Down goes ${hit.name}`), h("p", {}, `It was ${q.a}${/[.!?]$/.test(q.a) ? "" : "."} ${solo ? "Lightning has knocked you down the tower." : "Highest climber with a wrong answer, so it’s back to the bottom."}`)));
      await tower.zap(hit.id, to, hold); if (!life.alive) return res;
      hud(worth);
    }
    scores();
    if (tower.place(levels())) tpSfx("climb");
    await hold(hit ? 3000 : 1900);
    res.silent = silent;
    return res;
  }

  /* ---------- the game: everyone gets the same number of turns, then whoever is behind takes what's left ---------- */
  const clear = async () => { await ask.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 260, fill: "forwards" }).finished.catch(() => {}); ask.replaceChildren(); ask.getAnimations().forEach((a) => a.cancel()); };
  let quiet = 0, right = 0;
  for (let n = 0; left.size && life.alive; n++) {
    if (!stormy && left.size <= STORM) { await stormHits(); if (!life.alive) return; await clear(); }
    const who = n < even ? order[n % order.length] : players.slice().sort((a, b) => a.score - b.score)[0];
    const key = await choose(who, n === 0);
    if (!life.alive || !key) return;
    await lift(key, who);
    if (!life.alive) return;
    const up = stormy ? await climbers((+key[1] + 1) * 100) : null;
    if (!life.alive) return;
    const res = await question(key, who, up);
    if (!life.alive) return;
    if (solo && res.get(me.id).ok) right++;
    quiet = res.silent ? quiet + 1 : 0;
    if (quiet >= 6) break; // everyone has wandered off
    await clear();
  }
  if (!life.alive) return;
  /* ---------- the closing set ---------- */
  const top = Math.max(...players.map((p) => p.score)), best = players.filter((p) => p.score === top), slot = SLOTS[tower.at.get(me.id)];
  if (top && (!solo || slot === "Headliner")) {
    boardEl.hidden = true; tower.win(best.map((p) => p.id)); tpSfx("cheer");
    panel("news", sue(), h("div", {}, h("div", { class: "tp-big" }, solo ? "You’re the headliner!" : best.length > 1 ? "It’s a double bill!" : `${best[0].name} headlines!`), h("p", {}, solo ? "All the way to the top, in that weather." : best.length > 1 ? `${best.map((p) => p.name).join(" and ")} share the closing set.` : "Top of the tower, so the closing set is all theirs.")));
    await hold(4200); if (!life.alive) return;
    if (party.room) phoneWait("Eyes on the TV! Somebody’s about to dive.");
    await playFilm(surfFilm(best), players); if (!life.alive) return;
  }
  wet?.();
  window.removeEventListener("resize", place);
  lookFelt("fest");
  finish(ui.body, game, players, {
    lines: solo ? [`${right} right out of ${20 - left.size}. Your slot on the poster: ${slot === "Opening at noon" ? "opening at noon" : slot.toLowerCase()}.`] : top ? [best.length > 1 ? `A tie on ${top.toLocaleString()} points!` : `${best[0].name} wins with ${top.toLocaleString()} points.`] : ["Nobody scored this time."],
    onAgain: () => play(root, game),
  });
}
