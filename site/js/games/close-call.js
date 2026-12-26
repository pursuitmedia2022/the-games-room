// Close Call: "The Human Cannonballs" (Kevin 2026-12-25). Eight questions with a number for an answer. Your guess is how far you're fired out
// of a circus cannon, and the right number is where the target turns out to be: a paddling pool, then a bathtub, a bucket and a teacup, two shots
// at each. The closer you land, the more you score, landing in the target is worth more again, and both teacup shots count triple. The worst shot
// each time leaves through the roof with nothing. Party: up to 8, aiming on the phones. Solo: aim on the TV and play for a high score.
// The rules are in lib/cannonrules.js. The stage is drawn at 1600 x 900 and scaled to the screen (css/cannon.css).
import { h, countdown, lifecycle, timerBar } from "../lib/util.js";
import { deal } from "../lib/fresh.js";
import { shell, intro, finish } from "../lib/ui.js";
import { gamePlayers, isParty, collect, party, phoneWait } from "../lib/party.js";
import { chipEl } from "../lib/players.js";
import { lookFelt, fit } from "../lib/looks.js";
import { factsFor } from "../data/facts.js";
import { ESTIMATES } from "../data/closecall.js";
import { TARGETS, SHOTS, land } from "../lib/cannonrules.js";
import { musicStart, themeSong } from "../lib/music.js";
import { playFilm, warm } from "../lib/film.js";
import { STAR_FILM } from "../lib/ccfilm.js";
import { lightsFilm } from "../lib/ccwin.js";
import { circusReady, cannonEl, targetEl, picture, puffs, spread, cannonSfx as sfx } from "../lib/cannon.js";

const MS = 30_000, SOLO_MS = 45_000;
const GROUND = 664, LEFT = 170, RIGHT = 1430; // the sand everyone lands on, and the two ends of the ruler
const HOLE = [1330, 214]; // where the roof gives way
const names = (l) => (l.length < 2 ? l[0] || "" : `${l.slice(0, -1).join(", ")} and ${l[l.length - 1]}`);
const say = (n, q, unit = true) => {
  if (q.year) return String(Math.round(n));
  const dp = q.step < 1 ? String(q.step).split(".")[1].length : 0;
  return Number(n).toLocaleString("en-AU", { minimumFractionDigits: dp, maximumFractionDigits: dp }) + (unit && q.unit ? " " + q.unit : "");
};
const far = (d, q) => (d < q.step / 2 ? "spot on" : `${q.year ? `${Math.round(d)} ${Math.round(d) === 1 ? "year" : "years"}` : say(d, q)} off`);
const cap = (s) => s[0].toUpperCase() + s.slice(1);

let filmShown = false; // once each time the app is opened, so "play again" goes straight to the first question

export default async function play(root, game) {
  const life = lifecycle();
  lookFelt("close"); // the lobby keeps its usual look
  const loading = circusReady(), ui = shell(root, game);
  const film = !filmShown;
  if (film) warm(STAR_FILM);
  // When the intro film is about to play, the start screen has the background tune and leaves the song to the film, so nobody hears it twice in a row.
  themeSong(film ? "cannonballs" : "lightthefuse", "cannonballs");
  await intro(ui.body, game, {
    rules: ["Eight questions, and every answer is a number. Your guess is how far you fly.", "The closer you land to the right number, the more you score, up to 100.",
      "Land in the target for 50 more. It starts as a paddling pool and shrinks to a bathtub, a bucket, then a teacup.", "The last two shots are at the teacup, and they’re worth triple.",
      "The worst shot each time goes out through the roof and scores nothing.", "On your own, see how many points eight shots can get you."],
  });
  if (!life.alive) return;
  ui.body.querySelector(".lobby3")?.remove(); // before the film: the lounge music plays for as long as a lobby is on the page
  lookFelt("circus");
  if (film) {
    filmShown = true;
    if (party.room) phoneWait("Eyes on the TV. The circus is short of a star!");
    await playFilm(STAR_FILM, gamePlayers());
    if (!life.alive) return;
  }
  await loading;
  if (!life.alive) return;
  musicStart("cannonballs"); // the Cashier takes over from it at the end

  const players = gamePlayers(), remote = isParty(players), solo = players.length === 1, me = players[0];
  players.forEach((p) => { p.score = 0; p.splashes = 0; });
  const tell = (p, msg) => p.remote && party.room?.to(p.id, { t: "cb", ...msg });
  const deck = deal("close", ESTIMATES, SHOTS);

  /* ---------- the ring ---------- */
  const n = players.length, gap = Math.min(230, 1360 / n), size = n > 6 ? 0.92 : 0.98; // small enough for the tallest hat to stay under a three-line question
  const bar = timerBar(), box = h("div", { class: "cb-box", "aria-live": "polite" }), cans = h("div", { class: "cb-cans" }), sand = h("div", { class: "cb-sand" }), roof = h("div", { class: "cb-roof", "aria-hidden": "true" }), fx = puffs(), spot = new Map();
  players.forEach((p, i) => {
    const chip = chipEl(p, "cb-chip"), tag = h("span", { class: "cb-tag" }), pts = h("span", { class: "cb-sum" }, "0"), k = solo ? 1.5 : size, x = solo ? 1220 : 800 + (i - (n - 1) / 2) * gap;
    const el = h("div", { class: "cb-gun", "data-pid": String(p.id), style: { left: `${x}px`, "--k": String(k), "--w": `${gap - 10}px` } }, cannonEl(p, chip), h("div", { class: "cb-nm" }, h("b", {}, p.name), solo ? null : pts), tag);
    cans.append(el); spot.set(p.id, { el, chip, tag, pts, x, k });
  });
  const stage = h("div", { class: "cb-stage" + (solo ? " solo" : ""), id: "cb" }, h("div", { class: "cb-bg" }), roof, sand, cans, fx.el, box);
  let placed = false;
  const place = () => {
    if (!stage.isConnected && placed) { window.removeEventListener("resize", place); return; }
    const lp = document.documentElement.classList.contains("lphone"), x0 = parseFloat(getComputedStyle(document.body).paddingLeft) || 0, w = innerWidth - x0;
    const k = lp ? Math.min(w / 1540, innerHeight / 720) : Math.min(w / 1600, innerHeight / 900);
    stage.style.transform = `translate(${x0 + w / 2 - 800 * k}px, ${innerHeight / 2 - (lp ? 446 : 450) * k}px) scale(${k})`;
  };
  ui.body.replaceChildren(bar.el, stage); place(); placed = true;
  window.addEventListener("resize", place);

  /** Waits, standing still while the game is paused. skip: a click, Enter or Space moves on early. */
  const hold = (ms, skip = false) => new Promise((done) => {
    const t = life.track(countdown(ms, null, () => end()));
    const key = (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); end(); } };
    function end() { t.stop(); window.removeEventListener("keydown", key); stage.removeEventListener("click", end); window.removeEventListener("gamesroom:leave", end); done(); }
    window.addEventListener("gamesroom:leave", end);
    if (skip) setTimeout(() => { window.addEventListener("keydown", key); stage.addEventListener("click", end); }, 500);
  });
  const tag = (p, text = "", cls = "") => { const t = spot.get(p.id).tag; t.textContent = text; t.className = `cb-tag ${text ? "on" : ""} ${cls}`; };
  const show = (cls, ...kids) => { box.className = `cb-box ${cls}`; const d = h("div", { class: "cb-in-box" }, kids.flat().filter(Boolean)); box.replaceChildren(d); if (d.scrollHeight > d.clientHeight + 4) d.classList.add("tight"); return d; };
  const kick = (t) => h("div", { class: "cb-k" }, t), big = (t) => h("div", { class: "cb-big" }, t), line = (t, c = "") => (t ? h("p", { class: c }, t) : null);
  const lit = (kids) => h("div", { class: "cb-host" }, picture("kaboom", "cb-kaboom"), h("div", { class: "cb-says" }, kids));
  const move = (el, frames, ms, easing = "linear") => { const a = el.animate(frames, { duration: ms, easing, fill: "forwards" }); return a.finished.catch(() => {}); };

  /** Everyone back in their cannons. */
  function reload() {
    sand.replaceChildren(); roof.replaceChildren(); cans.classList.remove("away");
    players.forEach((p) => { const s = spot.get(p.id); s.chip.getAnimations().forEach((a) => a.cancel()); s.pts.textContent = p.score.toLocaleString(); tag(p); });
  }

  /* ---------- aiming: Map(player id -> number), without anyone who never lit the fuse ---------- */
  async function aim(q, target) {
    const start = q.min + Math.round((q.max - q.min) / 2 / q.step) * q.step, out = new Map(), text = h("p", { class: "question" }, q.q), prize = target.x > 1 ? "Triple points" : null;
    sfx("ask");
    if (remote) {
      show("ask", lit([kick(`Aim for the ${target.name}${prize ? ". " + prize : ""}`), text, line(`Somewhere between ${say(q.min, q)} and ${say(q.max, q)}`, "cb-hint")]));
      fit(text, 34, 20);
      players.forEach((p) => tag(p, p.remote ? "Aiming" : ""));
      const got = await collect(players, { kind: "number", look: "cannon", skin: "lk-circus", q: q.q, min: q.min, max: q.max, step: q.step, value: start, unit: q.unit || "", year: !!q.year, target: target.name, x: target.x },
        { ms: MS, bar, onAnswer: (pid) => { const p = players.find((y) => y.id === pid); if (p) tag(p, "Ready", "gold"); sfx("lock"); } });
      for (const p of players) { const a = got.get(p.id); if (a && a.value !== null && a.value !== "" && Number.isFinite(Number(a.value))) out.set(p.id, Math.min(q.max, Math.max(q.min, Number(a.value)))); }
      return out;
    }
    const num = h("output", {}, say(start, q)), range = h("input", { type: "range", min: q.min, max: q.max, step: q.step, value: start, "aria-label": "How far to fly" });
    const set = (v) => { range.value = Math.min(q.max, Math.max(q.min, v)); num.textContent = say(Number(range.value), q); };
    const jump = Math.max(q.step, Math.round((q.max - q.min) / 20 / q.step) * q.step);
    const nudges = [-jump, -q.step, q.step, jump].filter((d, i, a) => a.indexOf(d) === i).map((d) => h("button", { type: "button", onclick: (e) => { e.stopPropagation(); set(Number(range.value) + d); } }, (d > 0 ? "+" : "−") + say(Math.abs(d), { ...q, year: false }, false)));
    const go = h("button", { type: "button", class: "cb-go" }, "Light the fuse");
    range.oninput = () => set(Number(range.value));
    show("ask aim", lit([kick(`Aim for the ${target.name}${prize ? ". " + prize : ""}`), text]), num, range, h("div", { class: "cb-ends" }, h("span", {}, say(q.min, q)), h("span", {}, say(q.max, q))), h("div", { class: "cb-nudge" }, nudges, go));
    fit(text, 32, 18); range.focus({ preventScroll: true });
    await new Promise((done) => {
      const t = life.track(countdown(SOLO_MS, (l) => bar.set(l / SOLO_MS), () => end()));
      const key = (e) => { if (e.key === "Enter" && e.target === range) { e.preventDefault(); end(); } };
      function end() { t.stop(); window.removeEventListener("keydown", key); window.removeEventListener("gamesroom:leave", end); go.disabled = range.disabled = true; nudges.forEach((b) => (b.disabled = true)); done(); }
      window.addEventListener("keydown", key); window.addEventListener("gamesroom:leave", end); go.onclick = (e) => { e.stopPropagation(); end(); };
    });
    out.set(me.id, Number(range.value)); // out of time still fires, wherever the cannon is pointing
    return out;
  }

  /* ---------- one volley ---------- */
  async function fire(guesses) {
    const up = players.filter((p) => guesses.has(p.id)), duds = players.filter((p) => !guesses.has(p.id));
    players.forEach((p) => tag(p, guesses.has(p.id) ? "" : "Damp fuse", "bad"));
    if (duds.length) sfx("damp");
    await hold(500);
    for (const p of up) {
      if (!life.alive) return;
      const s = spot.get(p.id); sfx("fire"); fx.bang(s.x, 680 - 215 * s.k, s.k);
      s.el.classList.remove("kick"); void s.el.offsetWidth; s.el.classList.add("kick");
      move(s.chip, [{ transform: "none" }, { transform: `translateY(${-820 / s.k}px) rotate(${Math.random() < 0.5 ? -200 : 200}deg)` }], 620, "cubic-bezier(.2,.6,.6,1)");
      await hold(up.length > 4 ? 190 : 280);
    }
    await hold(700);
    cans.classList.add("away"); box.replaceChildren(); box.className = "cb-box";
    await hold(450);
  }

  const xOf = (v, q) => LEFT + ((v - q.min) / (q.max - q.min)) * (RIGHT - LEFT);
  function ruler(q) {
    const ticks = h("div", { class: "cb-ruler", "aria-hidden": "true" });
    for (let i = 0; i <= 40; i++) ticks.append(h("i", { class: i % 10 ? "" : "big", style: { left: `${LEFT + ((RIGHT - LEFT) * i) / 40}px` } }));
    for (let i = 0; i <= 4; i++) { const v = q.min + ((q.max - q.min) * i) / 4; ticks.append(h("b", { style: { left: `${LEFT + ((RIGHT - LEFT) * i) / 4}px` } }, say(Math.round(v / q.step) * q.step, q, false))); }
    return ticks;
  }

  /** The target slides up and down the ruler and stops on the answer. */
  async function reveal(q, target, el) {
    const x = xOf(q.a, q), num = h("div", { class: "cb-num" }, "?"), way = q.a > (q.min + q.max) / 2 ? [RIGHT, LEFT] : [LEFT, RIGHT];
    show("news", kick("And the answer is"), num); el.style.left = `${x}px`; sand.append(ruler(q), el); sfx("drum");
    const a = move(el, [{ transform: `translateX(${way[1] - x + (way[1] > 800 ? 500 : -500)}px)`, easing: "ease-out" }, { transform: `translateX(${way[0] - x}px)`, easing: "ease-in-out", offset: 0.42 }, { transform: `translateX(${(way[1] - x) * 0.55}px)`, easing: "ease-in-out", offset: 0.76 }, { transform: "none" }], 2300);
    await Promise.all([a, hold(2300)]);
    num.textContent = say(q.a, q); fit(num, 92, 34); num.classList.add("set"); sfx("target");
    await hold(800);
  }

  /** Everybody comes down: the worst goes through the roof first, then the rest from furthest off to closest. */
  async function comeDown(q, target, tgt, guesses, res) {
    const ground = [], tx = xOf(q.a, q), tw = [260, 250, 160, 190][target.id], down = players.filter((p) => guesses.has(p.id)).sort((a, b) => res.get(b.id).off - res.get(a.id).off);
    const body = (p, cls) => h("div", { class: `cb-p ${cls}`, "data-pid": String(p.id) }, h("div", { class: "cb-dip" }, chipEl(p, "cb-chip")));
    const label = (p) => h("div", { class: "cb-lab" }, h("b", {}, p.name), h("span", { class: "cb-tag on" + (res.get(p.id).in ? " gold" : "") }, say(guesses.get(p.id), q, false)));
    const gone = down.filter((p) => res.get(p.id).roof), hits = down.filter((p) => res.get(p.id).in), rest = down.filter((p) => !res.get(p.id).roof && !res.get(p.id).in);
    for (const [i, p] of gone.entries()) {
      const hole = [HOLE[0] - i * 210, HOLE[1]], el = body(p, "up"); el.style.left = `${hole[0]}px`; el.style.top = `${hole[1]}px`;
      const torn = picture("hole", "cb-hole"); torn.style.left = `${hole[0]}px`; torn.style.top = `${hole[1]}px`;
      roof.append(el);
      await Promise.all([move(el, [{ transform: "translate(-340px, 640px) scale(2.1) rotate(-240deg)" }, { transform: "scale(1) rotate(24deg)" }], 620, "cubic-bezier(.3,.5,.7,1)"), hold(620)]);
      if (!life.alive) return;
      sfx("roof"); fx.dust(hole[0], hole[1]); el.before(torn);
      const l = label(p); l.classList.add("high"); l.style.left = `${hole[0]}px`; l.style.top = `${hole[1] + 92}px`; roof.append(l);
      move(el, [{ transform: "scale(1) rotate(24deg)" }, { transform: "translate(8px, -14px) scale(.62) rotate(70deg)" }], 1500, "ease-out");
      await hold(700);
    }
    // find everyone room on the sand, with the target staying exactly on the answer
    const spots = rest.map((p) => ({ p, x: xOf(guesses.get(p.id), q), w: 108 }));
    spread([...spots, { x: tx, w: tw + (hits.length > target.seats && target.seats > 1 ? 40 : hits.length > 1 ? 90 : 0), fixed: true }], 70, 1530);
    for (const { p, x } of spots) {
      if (!life.alive) return;
      const el = body(p, "down"), side = x > 800 ? -1 : 1, tilt = 150 + Math.random() * 60; el.style.left = `${x}px`; ground.push([p, el]); sand.append(el);
      const dip = el.firstChild;
      await Promise.all([move(dip.firstChild, [{ transform: `translate(${side * -260}px, -820px) rotate(${tilt - side * 420}deg)` }, { transform: `rotate(${tilt}deg)` }], 420, "cubic-bezier(.5,.1,.9,.7)"), hold(420)]);
      sfx("thud"); fx.dust(x, GROUND); el.classList.add("stuck"); el.append(label(p));
      await hold(120);
    }
    if (!life.alive) return;
    if (hits.length > 1) tgt.seat.classList.add("pile");
    if (hits.length) await hold(350);
    for (const [i, p] of hits.entries()) { // in the target: side by side, then on top of one another
      const el = body(p, "wet"), row = Math.floor(i / target.seats), inRow = Math.min(target.seats, hits.length - row * target.seats), dx = ((i % target.seats) - (inRow - 1) / 2) * 74;
      el.style.left = `${dx}px`; el.style.bottom = `${row * 52}px`; el.style.zIndex = String(9 - row); tgt.seat.append(el); ground.push([p, el]);
      await Promise.all([move(el.firstChild.firstChild, [{ transform: "translateY(-860px) rotate(-300deg)" }, { transform: `rotate(${(i % 2 ? 1 : -1) * 7}deg)` }], 440, "cubic-bezier(.5,.1,.9,.7)"), hold(440)]);
      if (!life.alive) return;
      if (i) fx.splash(tx + dx, GROUND - 60, target.id === 3); else { sfx("splash"); fx.splash(tx + dx, GROUND - 60, target.id === 3); }
      await hold(160);
    }
    if (hits.length) { const labs = h("div", { class: "cb-lab wetlab" }, h("b", {}, hits.length > 2 ? `${hits.length} players` : names(hits.map((p) => p.name)))); labs.append(h("span", { class: "cb-tag on gold" }, hits.length > 1 ? cap(target.name) : say(guesses.get(hits[0].id), q, false))); tgt.el.append(labs); }
    else sfx("miss");
    await hold(250);
    for (const [p, el] of ground) { const r = res.get(p.id); if (r.pts) el.append(h("span", { class: "cb-pts" }, `+${r.pts}`)); }
  }

  /* ---------- the show ---------- */
  show("title", lit([big("The Human Cannonballs"), line(solo ? "Eight shots, and the target keeps getting smaller." : `${names(players.map((p) => p.name))}. Mind the roof.`)]));
  players.forEach((p) => tell(p, { step: "wait", big: "Climb in", text: "You’re about to be fired out of a cannon." }));
  await hold(3600); // the curtain is still opening for the first second or so

  for (let i = 0; i < deck.length && life.alive; i++) {
    const q = deck[i], target = TARGETS[Math.floor(i / 2)];
    ui.hud("Shot", `${i + 1} of ${deck.length}`); ui.hud("Target", cap(target.name)); if (solo) ui.hud("Score", me.score.toLocaleString());
    reload();
    if (i % 2 === 0) { // a new target
      const t = targetEl(target); t.el.classList.add("shown");
      const d = show("new", h("div", { class: "cb-new" }, t.el), h("div", {}, kick(i ? "The target’s shrunk" : "First target"), big(`A ${target.name}`), line(target.x > 1 ? "Both shots are worth triple." : "You get two shots at it.")));
      d.classList.add("side"); sfx("target");
      players.forEach((p) => tell(p, { step: "wait", big: `A ${target.name}`, text: target.x > 1 ? "Two shots left, and they’re worth triple." : "You get two shots at it." }));
      await hold(2900, true); if (!life.alive) return;
    }
    const guesses = await aim(q, target); if (!life.alive) return;
    const res = guesses.size ? land(guesses, q, target) : new Map(), who = players.filter((p) => guesses.has(p.id)), t = targetEl(target);
    players.forEach((p) => tell(p, { step: "wait", big: guesses.has(p.id) ? "Boom!" : "Damp fuse", text: guesses.has(p.id) ? "Watch the TV to see where you land." : "You ran out of time, so you’re staying in the cannon." }));
    await fire(guesses); if (!life.alive) return;
    await reveal(q, target, t.el); if (!life.alive) return;
    if (who.length) await comeDown(q, target, t, guesses, res);
    if (!life.alive) return;

    for (const p of who) { const r = res.get(p.id); p.score += r.pts; if (r.in) p.splashes++; }
    if (solo) ui.hud("Score", me.score.toLocaleString());
    const hits = who.filter((p) => res.get(p.id).in), out = who.filter((p) => res.get(p.id).roof), best = who.slice().sort((a, b) => res.get(a.id).off - res.get(b.id).off)[0], off = (p) => far(res.get(p.id).off, q);
    const head = !who.length ? "Nobody lit a fuse!" : solo ? (hits.length ? (res.get(me.id).off < q.step / 2 ? "Spot on!" : `You’re ${target.in}!`) : out.length ? "Through the roof!" : `Missed the ${target.name}`)
      : hits.length > 3 ? `${hits.length} of you made it!` : hits.length ? `${names(hits.map((p) => p.name))} ${hits.length > 1 ? "are" : "is"} ${target.in}!` : `Nobody hit the ${target.name}`;
    const news = !who.length ? "" : solo ? `You were ${off(me)}.` : [hits.length === 1 ? `${cap(off(hits[0]))}.` : hits.length ? "" : `${best.name} was closest, ${off(best)}.`, out.length ? `${names(out.map((p) => p.name))} left through the roof.` : ""].filter(Boolean).join(" ");
    const num = h("div", { class: "cb-num set" }, say(q.a, q)), head2 = big(head);
    show("news full", num, head2, line(news), line(factsFor(q.q, q.why)[0], "cb-fact")); fit(num, 72, 30);
    for (const p of players) { const r = res.get(p.id), a = say(q.a, q);
      tell(p, !r ? { step: "damp", a, score: p.score } : { step: r.roof ? "roof" : r.in ? "in" : "sand", a, pts: r.pts, off: far(r.off, q), where: target.in, score: p.score }); }
    await hold(solo ? 6000 : 7000, true); if (!life.alive) return;
  }
  if (!life.alive) return;

  /* ---------- the winner takes the teacup ---------- */
  const top = Math.max(...players.map((p) => p.score)), best = players.filter((p) => p.score === top);
  if (top && !solo) {
    reload(); cans.classList.add("away");
    const cup = targetEl(TARGETS[3]); cup.el.classList.add("trophy"); cup.el.style.left = "800px"; sand.append(cup.el);
    best.slice(0, 3).forEach((p, i) => { const el = h("div", { class: "cb-p wet" }, h("div", { class: "cb-dip" }, chipEl(p, "cb-chip"))); el.style.left = `${(i - (Math.min(3, best.length) - 1) / 2) * 62}px`; cup.seat.append(el); });
    sfx("win"); [0, 500, 1000].forEach((ms) => setTimeout(() => stage.isConnected && fx.splash(800, 470, true), ms));
    show("title final", kick(`${top.toLocaleString()} points${best.length > 1 ? " each" : ""}`), big(best.length > 1 ? `${names(best.map((p) => p.name))}!` : `${best[0].name} wins!`));
    await hold(4600, true); if (!life.alive) return;
    if (party.room) phoneWait("Eyes on the TV! Here come the fireworks.");
    await playFilm(lightsFilm(best), players); if (!life.alive) return;
  }
  window.removeEventListener("resize", place);
  const s = me.splashes;
  finish(ui.body, game, players, {
    lines: solo ? [s ? `You landed in the target ${s === 1 ? "once" : s === 2 ? "twice" : `${s} times`}.` : "You never did hit the target."] : [],
    onAgain: () => play(root, game),
  });
}
