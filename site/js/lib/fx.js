// Game show effects for right and wrong answers: the answer scenes (lib/answers.js), their sounds (lib/samples.js), and a finale of lights and confetti when a game ends.
// Games don't call this directly: main.js watches for answers being marked and fires the right effect.
// Final Reel calls fx.right() / fx.wrong() itself.
import { clock } from "./util.js";
import { RIGHT, WRONG, ready, stage as scene, hop, warm } from "./answers.js";
import { profile } from "./profile.js";
import { playOn, loopOn, mumbleOn, preload, VOL } from "./samples.js";

// Kevin 2026-12-28: turning the sound off lasts for that play only. It isn't saved, so the app always opens with sound,
// and soundBack() turns it on again when a game is left or played again.
let sounding = true;
export const soundOn = () => sounding;
export function setSound(on) { sounding = !!on; window.dispatchEvent(new Event("gamesroom:sound")); }
export function soundBack() { if (!sounding) setSound(true); }
// Kevin 2026-12-05: animations always play, even when Windows has animation effects turned off.

/* ---------------- sound ---------------- */
let AC = null, MASTER = null;
function ac() {
  try {
    if (!AC) {
      AC = new (window.AudioContext || window.webkitAudioContext)();
      MASTER = AC.createDynamicsCompressor();
      MASTER.threshold.value = -14; MASTER.ratio.value = 4;
      const g = AC.createGain(); g.gain.value = 0.9;
      MASTER.connect(g); g.connect(AC.destination);
    }
    if (AC.state === "suspended") AC.resume();
    return AC;
  } catch { return null; }
}
// Browsers only allow sound after a click or key press: wake the audio up on the first one.
for (const ev of ["pointerdown", "keydown"]) window.addEventListener(ev, () => { if (soundOn()) ac(); }, { once: true, capture: true });

/** The shared audio output. Null until the browser allows sound. */
export function audioOut() { const a = ac(); return a ? { a, out: MASTER } : null; }

// A game that ends with its own big sound doesn't get the winner's fanfare on top of it.
const ENDINGS = new Set(["finale", "solved", "tycoon", "victory", "family", "rats", "lc-win"]);
let endedAt = -1e9;

/** Play a recorded sound (ids in lib/samples.js) through the TV's output. Follows the mute button. Returns stop(). */
export function play(id, opts) {
  const o = soundOn() && audioOut(); if (!o) return () => {};
  if (ENDINGS.has(id)) endedAt = performance.now();
  return playOn(o.a, o.out, id, opts);
}
/** A captain's mumble (ids mum-*) for ms while the words come up, starting delay ms from now. Returns stop(). */
export function mumble(id, ms, delay) {
  const o = soundOn() && audioOut(); if (!o) return () => {};
  const end = mumbleOn(o.a, o.out, id, ms, delay), stop = () => { window.removeEventListener("gamesroom:sound", mute); end(); }, mute = () => { if (!soundOn()) stop(); };
  window.addEventListener("gamesroom:sound", mute); setTimeout(stop, ms + (delay || 0) + 200);
  return stop;
}
/** Loop a background sound until the returned stop() is called. Also stops when the sound is turned off or the game is left. */
export function loop(id, opts) {
  const o = soundOn() && audioOut(); if (!o) return () => {};
  const end = loopOn(o.a, o.out, id, opts);
  const stop = () => { window.removeEventListener("gamesroom:leave", stop); window.removeEventListener("gamesroom:sound", mute); end(); };
  const mute = () => { if (!soundOn()) stop(); };
  window.addEventListener("gamesroom:leave", stop); window.addEventListener("gamesroom:sound", mute);
  return stop;
}
/**
 * A game's own names for its sounds: soundSet({ hit: "boom", draw: [["dealt"], ["dealt", 0.18]] }) returns sfx(name).
 * Each value is a sound id, or a list of [id, delay in seconds, volume]. Downloads them all right away.
 */
let tv = false; // the TV page, not a phone (phones only fetch their own few sounds, phone/kit.js)
export function soundSet(map) {
  const list = (v) => (typeof v === "string" ? [[v]] : v || []);
  if (tv) preload([...new Set(Object.values(map).flatMap((v) => list(v).map((x) => x[0])))]);
  return (name) => { for (const [id, delay = 0, vol = 1] of list(map[name])) play(id, { delay, vol }); };
}
// The sounds every page and quiz uses, fetched once the page has settled.
const COMMON = ["hover", "sec-trivia", "sec-board", "sec-cards", "click", "dealt", "curtain", "press", "join", "start", "clock", "timeup", "climb", "right", "applause", "perfect", "wrong", "awww", "finale", "coins"];
/* ---------------- lights ---------------- */
const GOLDS = ["#f0d9a8", "#d4b07a", "#e8c66a", "#fff1c9", "#b88a3e"];
const PARTY = ["#d4b07a", "#f0d9a8", "#4fb39a", "#c8475b", "#9b7be0", "#4f9fd8", "#e07fb3", "#e08a4a"];
let layer = null;
function stage() {
  if (!layer || !layer.isConnected) {
    layer = document.createElement("div");
    layer.className = "gs-fx"; layer.setAttribute("aria-hidden", "true");
    document.body.append(layer);
  }
  return layer;
}
function add(cls, html, ms) {
  const el = document.createElement("div");
  el.className = cls; if (html) el.innerHTML = html;
  stage().append(el);
  setTimeout(() => el.remove(), ms);
  return el;
}
/* One canvas for bulbs round the edge of the screen plus confetti cannons. */
function canvas(T, draw) {
  const w = innerWidth, h = innerHeight, dpr = Math.min(1.5, devicePixelRatio || 1), cv = document.createElement("canvas");
  cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr); cv.className = "gs-canvas";
  stage().append(cv);
  const x = cv.getContext("2d"); x.scale(dpr, dpr);
  const st = { w, h }; let t0 = 0;
  const step = (now) => {
    if (!t0) t0 = now;
    const t = (now - t0) / 1000;
    x.clearRect(0, 0, w, h);
    if (t > T || !cv.isConnected) { cv.remove(); return; }
    x.save(); draw(x, t, st); x.restore();
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}
function bulbs(s) {
  const gap = Math.max(34, Math.min(s.w, s.h) / 18), m = gap / 2, b = []; let i = 0;
  for (let X = m; X < s.w - m; X += gap) b.push([X, m, i++]);
  for (let Y = m; Y < s.h - m; Y += gap) b.push([s.w - m, Y, i++]);
  for (let X = s.w - m; X > m; X -= gap) b.push([X, s.h - m, i++]);
  for (let Y = s.h - m; Y > m; Y -= gap) b.push([m, Y, i++]);
  return b;
}
function drawBulbs(x, s, t, mode, fade) {
  const red = mode === "red";
  x.globalCompositeOperation = "lighter";
  for (const b of s.b) {
    let on;
    if (red) on = (t < 0.18) || (t > 0.32 && t < 0.5) || (t > 0.64 && t < 0.8);
    else { const chase = Math.floor(t * 16); on = (t > 1.1 && Math.floor(t * 8) % 2 === 0) || (b[2] + chase) % 3 === 0; }
    const r = 7;
    if (on) {
      const g = x.createRadialGradient(b[0], b[1], 0, b[0], b[1], 30);
      g.addColorStop(0, red ? "rgba(255,70,70,.95)" : "rgba(255,226,150,.95)"); g.addColorStop(1, red ? "rgba(255,0,0,0)" : "rgba(255,200,90,0)");
      x.globalAlpha = fade; x.fillStyle = g; x.fillRect(b[0] - 30, b[1] - 30, 60, 60);
    }
    x.globalAlpha = fade; x.fillStyle = on ? (red ? "#ffd0d0" : "#fff4d6") : (red ? "rgba(200,60,70,.35)" : "rgba(212,176,122,.35)");
    x.beginPath(); x.arc(b[0], b[1], r, 0, 6.283); x.fill();
  }
  x.globalCompositeOperation = "source-over";
}
function confetti(s, n, colors) {
  const p = [], m = Math.min(s.w, s.h);
  for (let i = 0; i < n; i++) {
    const left = i % 2 === 0, a = (left ? -60 : -120) + (Math.random() - 0.5) * 34, v = m * (1.1 + Math.random() * 0.9);
    p.push({ x: left ? 0 : s.w, y: s.h, vx: Math.cos(a * Math.PI / 180) * v, vy: Math.sin(a * Math.PI / 180) * v, r: Math.random() * 6, vr: (Math.random() - 0.5) * 16, c: colors[i % colors.length], w: 8 + Math.random() * 9, h: 5 + Math.random() * 5, d: Math.random() * 0.15 });
  }
  return p;
}
function drawConfetti(x, s, t, T) {
  x.globalAlpha = Math.min(1, (T - t) / 0.5);
  s.p.forEach((p, k) => {
    const tt = Math.max(0, t - p.d); if (!tt) return;
    const dr = Math.exp(-1.6 * tt), px = p.x + p.vx * (1 - dr) / 1.6, py = p.y + p.vy * (1 - dr) / 1.6 + 420 * tt * tt;
    x.save(); x.translate(px, py); x.rotate(p.r + p.vr * tt); x.scale(1, Math.cos(tt * 10 + k)); x.fillStyle = p.c; x.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); x.restore();
  });
}

/* ---------------- the effects ---------------- */
let streak = 0, lastAt = 0;
export function resetStreak() { streak = 0; }
const STREAK_WORDS = { 3: "Hat trick!", 4: "On a roll!", 5: "On fire!", 6: "Unstoppable!", 8: "Legendary!" };

/* Shuffle bags: every show plays once before any repeats, and never the same one twice in a row. */
function bag(list) {
  let q = [], last = null;
  return (id) => {
    if (id) return list.find((s) => s.id === id) || list[0];
    if (!q.length) { q = list.slice().sort(() => Math.random() - 0.5); if (q[0] === last && q.length > 1) q.push(q.shift()); }
    return (last = q.shift());
  };
}
const nextRight = bag(RIGHT), nextWrong = bag(WRONG);
const me = () => { const p = profile(); return { color: p.color || "--p2", icon: p.icon || "fedora" }; };

/* ---------- the answer scenes (answers.js) ----------
 * The next right and the next wrong one wait with their props and sounds already here, so they start the instant they're due. */
const due = { right: null, wrong: null };
function line_up(which, id) {
  const m = (which === "right" ? nextRight : nextWrong)(id), other = due[which === "right" ? "wrong" : "right"]?.m, d = due[which] = { m, pics: null };
  preload([...new Set(m.sound.map((x) => x[0]))]); d.wait = ready(m, other ? [other] : []).then((p) => (d.pics = p)).catch(() => null);
}
const prepare = () => { warm([me()]); if (!due.right) line_up("right"); if (!due.wrong) line_up("wrong"); };
let live = null;
/** Resolves when no answer scene is playing. */
export const momentOver = () => (live ? live.over : Promise.resolve());
/** Play one over the dimmed game. Any key, click or tap cuts it short. If its pictures won't come, there is only the sound. */
async function moment(d, o) {
  live?.stop();
  let end, gone = false, show = null, t0 = performance.now(); const stops = [], timers = [], run = { over: new Promise((r) => (end = r)) }; live = run;
  const el = document.createElement("div"), cv = document.createElement("canvas"), w = innerWidth, hh = innerHeight, k = Math.min(1, 1600 / Math.max(w, hh)) * (Math.max(w, hh) < 1000 ? Math.min(2, devicePixelRatio || 1) : 1);
  cv.width = Math.round(w * k); cv.height = Math.round(hh * k); el.className = "gs-moment"; el.dataset.scene = d.m.id; el.append(cv); stage().append(el);
  const stop = run.stop = () => {
    if (gone) return; gone = true;
    for (const ev of ["keydown", "pointerdown"]) window.removeEventListener(ev, cut, true);
    window.removeEventListener("gamesroom:leave", stop); timers.forEach(clearTimeout); stops.forEach((f) => f());
    el.classList.add("out"); setTimeout(() => { el.remove(); show?.drop(); }, 320); if (live === run) live = null; end();
  };
  const cut = (e) => { if (performance.now() - t0 < 350 || (e.target?.closest?.(".top, .topbar, header, [role=dialog]"))) return; if (e.type === "keydown" && !["Enter", " ", "Escape"].includes(e.key)) return; e.preventDefault(); e.stopPropagation(); stop();
    if (e.type === "pointerdown") { const eat = (c) => { c.preventDefault(); c.stopPropagation(); }; window.addEventListener("click", eat, { capture: true, once: true }); setTimeout(() => window.removeEventListener("click", eat, true), 500); } // the tap was for this, not for the button behind it
  };
  for (const ev of ["keydown", "pointerdown"]) window.addEventListener(ev, cut, true);
  window.addEventListener("gamesroom:leave", stop);
  try { const pics = d.pics || await Promise.race([d.wait, new Promise((r) => setTimeout(r, 1500))]); show = pics && await scene(d.m, cv, o, pics); } catch (e) { console.warn("answer scene", d.m.id, e); }
  if (gone) return show?.drop();
  if (!show) { if (o.sound) play(d.m.good ? "right" : "wrong"); return stop(); }
  t0 = performance.now();
  // the loudness in the list is that of the mix he heard; long sounds are cut off where the picture has moved on
  if (o.sound) for (const [id, at = 0, loud = 1, len] of d.m.sound) { const hush = play(id, { delay: at, vol: loud * .8 / (VOL[id] ?? .6) }); stops.push(hush); if (len) timers.push(setTimeout(hush, (at + len) * 1000)); }
  timers.push(setTimeout(stop, show.T * 1000 + 400)); // even if the picture has stalled
  let frames = 0;
  const step = () => {
    if (gone) return; const t = (performance.now() - t0) / 1000; if (t >= show.T) return stop();
    if (++frames === 12 && t > .9 && cv.width > 900) { cv.width = Math.round(cv.width / 1.8); cv.height = Math.round(cv.height / 1.8); } // a slow TV gets a softer picture rather than a jerky one
    try { show.paint(t); } catch (e) { console.warn("answer scene", d.m.id, e); return stop(); }
    requestAnimationFrame(step);
  };
  step();
}
/** Use the one that's waiting (or the one asked for), and line up the next. */
function play_scene(which, id, o) {
  if (!due[which] || (id && due[which].m.id !== id)) line_up(which, id);
  moment(due[which], o); momentOver().then(() => line_up(which));
}
/** The quick one: the player jumps up at the foot of the screen in a fountain of coins, and the game carries on. */
async function quick(p) {
  const el = document.createElement("div"), cv = document.createElement("canvas"), hh = Math.min(innerHeight * .42, innerWidth * .6), r = Math.min(1.5, devicePixelRatio || 1);
  cv.height = Math.round(hh * r); cv.width = Math.round(hh * 1.9 * r); el.className = "gs-hop"; el.style.cssText = `width:${hh * 1.9}px;height:${hh}px`; el.append(cv); stage().append(el);
  let show; try { show = await hop(cv, p); } catch { return el.remove(); }
  const t0 = performance.now(), step = () => { const t = (performance.now() - t0) / 1000; if (t >= show.T || !el.isConnected) { el.remove(); return show.drop(); } show.paint(t); requestAnimationFrame(step); };
  step();
}

/**
 * Right answer: one of the scenes, starring one of opts.won (players: { color, icon }; the signed-in player if left out) with the rest of them around;
 * opts.lost: who missed it. opts.title: "Perfect..." for a perfect round; opts.sub: a short line first (e.g. who got it); opts.sound: false to stay quiet;
 * opts.variant: a scene's id; opts.quick: only a jump at the foot of the screen, for when the game carries on underneath.
 */
function right(opts = {}) {
  const now = Date.now(); if (now - lastAt < 500) return; lastAt = now;
  streak++;
  // A perfect round has its own tune, whichever scene is on.
  const perfect = /^Perfect/i.test(opts.title || ""), loud = opts.sound !== false, won = opts.won?.length ? opts.won : [me()];
  const streakLine = streak >= 3 ? `${STREAK_WORDS[Math.min(8, streak)] || STREAK_WORDS[Object.keys(STREAK_WORDS).filter((k) => k <= streak).pop()]} ${streak} in a row` : "";
  if (perfect && loud) play("perfect");
  if (opts.quick) { if (loud && !perfect) play("right"); return quick(won[0]); }
  play_scene("right", opts.variant, { won, lost: opts.lost || [], sub: [perfect ? "Perfect round!" : "", opts.sub, streakLine].filter(Boolean).join(" · "), line: opts.line, sound: loud });
}
/** Wrong answer, starring one of opts.lost. opts.timeout: time ran out (a boxing ring bell first); opts.nobody: a whole room missed it. */
function wrong(opts = {}) {
  const now = Date.now(); if (now - lastAt < 500) return; lastAt = now;
  streak = 0;
  const loud = opts.sound !== false;
  if (loud && opts.timeout) play("timeup");
  play_scene("wrong", opts.variant, { lost: opts.lost?.length ? opts.lost : [me()], sub: opts.sub || (opts.timeout ? "Time’s up" : opts.nobody ? "Nobody got it" : ""), line: opts.line, sound: loud });
}
/** End of a game: drum roll, then lights and confetti on its last hit. */
function finale(opts = {}) {
  lastAt = Date.now();
  const own = performance.now() - endedAt < 9000; // the game has just played its own ending
  if (opts.sound !== false && !own) play("finale");
  let gone = false; const leave = () => (gone = true); window.addEventListener("gamesroom:leave", leave, { once: true });
  setTimeout(() => {
    window.removeEventListener("gamesroom:leave", leave); if (gone) return;
    add("gs-flash gold", "", 700);
    add("gs-beam l", "", 2600); add("gs-beam r", "", 2600);
    canvas(3.2, (x, t, s) => {
      if (!s.b) { s.b = bulbs(s); s.p = confetti(s, 320, PARTY); }
      drawBulbs(x, s, t, "gold", Math.max(0, Math.min(1, t / 0.1, (3.2 - t) / 0.5)));
      drawConfetti(x, s, t, 3.2);
    });
  }, own ? 300 : 3300); // the drum roll's last hit
}
/* ---------------- the Cashier (Kevin 2026-12-06) ---------------- */
/** Coins pouring into a metal tray, once, as the winner's chips land (Kevin 2026-12-25; it used to loop). song: the game's theme
 *  song is playing on the page, so there is no drum roll to wait for (or to talk over the song) and the coins sit under it. */
export function payoutSound(root, song = false) {
  if (song) endedAt = performance.now();
  const wait = song ? 1.6 : 4.2, stop = play("coins", { delay: wait, vol: song ? .6 : 1 }), till = performance.now() + (wait + 8) * 1000;
  const timer = setInterval(() => {
    if (root.isConnected && soundOn() && performance.now() < till) return;
    clearInterval(timer); stop();
  }, 200);
}
export const fx = { right, wrong, finale, resetStreak, prepare, RIGHT: RIGHT.map((x) => x.id), WRONG: WRONG.map((x) => x.id) };

/* ---------------- watching the games ----------------
 * Every game marks answers the same way: a .feedback line turns .good or .bad (solo), or a .round-line of
 * ✓ / ✗ names appears (party), and a .result panel appears at the end. Watching for those means every
 * game gets the effects without each one wiring them in. */
export function watch(root) {
  tv = true; setTimeout(() => preload(COMMON), 1500);
  clock.onSecond = () => play("clock"); // the last five seconds of any timer bar
  const seen = new WeakSet();
  const onFeedback = (el) => {
    if (seen.has(el)) return;
    const good = el.classList.contains("good"), bad = el.classList.contains("bad");
    if (!good && !bad) return;
    seen.add(el);
    const text = el.textContent || "";
    if (good) right({ title: /^Perfect/i.test(text) ? "Perfect!" : undefined, big: /^Perfect/i.test(text) });
    else wrong({ timeout: /time'?s up/i.test(text) });
  };
  const onRoundLine = (el) => {
    if (seen.has(el)) return; seen.add(el);
    const who = el._who || [], won = who.filter((x) => x.ok).map((x) => x.p), lost = who.filter((x) => !x.ok).map((x) => x.p), cast = who.length ? { won, lost } : {}; // the players themselves (party.js roundLine)
    const winners = [...el.querySelectorAll(".who.good")].map((w) => (w.querySelector(".nm") || w).textContent.replace(/^✓\s*/, "").replace(/\s*\+\d+$/, ""));
    const all = el.querySelectorAll(".who").length;
    if (winners.length) right({ sub: winners.length === all && all > 1 ? "Everyone got it!" : all > 1 ? winners.join(" · ") : undefined, big: winners.length === all && all > 1, ...cast });
    else wrong({ nobody: all > 1, ...cast });
  };
  const scan = (node) => {
    if (node.nodeType !== 1) return;
    if (node.matches(".round-line")) onRoundLine(node);
    else if (node.matches(".feedback")) onFeedback(node);
    else if (node.matches(".result") || node.querySelector(".result")) finale();
    node.querySelectorAll(".round-line").forEach(onRoundLine);
    if (!due.right && (node.matches(".answer, .feedback") || node.querySelector(".answer, .feedback"))) prepare(); // a quiz has started
  };
  new MutationObserver((list) => {
    for (const m of list) {
      if (m.type === "attributes") { if (m.target.classList && m.target.classList.contains("feedback")) onFeedback(m.target); }
      else m.addedNodes.forEach(scan);
    }
  }).observe(root, { subtree: true, childList: true, attributes: true, attributeFilter: ["class"] });
  window.addEventListener("gamesroom:leave", resetStreak);
}

/** The speaker button for the top bar. */
export function soundButton() {
  const b = document.createElement("button");
  b.type = "button"; b.className = "icon-btn sound-btn";
  const paint = () => {
    const on = soundOn();
    b.setAttribute("aria-pressed", String(on));
    b.setAttribute("aria-label", on ? "Sound on. Turn sound off" : "Sound off. Turn sound on");
    b.title = on ? "Sound on" : "Sound off";
    b.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor" stroke-linejoin="round"/>' +
      (on ? '<path d="M15.5 9a4.2 4.2 0 0 1 0 6"/><path d="M18.3 6.3a8 8 0 0 1 0 11.4"/>' : '<path d="M16 9.5l5 5M21 9.5l-5 5"/>') + "</svg>" + `<span class="lbl">${on ? "Sound on" : "Sound off"}</span>`;
  };
  b.onclick = () => { setSound(!soundOn()); if (soundOn()) ac(); paint(); };
  window.addEventListener("gamesroom:sound", paint);
  paint();
  return b;
}
