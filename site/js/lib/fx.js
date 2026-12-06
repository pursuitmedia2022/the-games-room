// Game show effects for right and wrong answers: sounds (made with Web Audio, no files), stage lights,
// confetti cannons, a big CORRECT banner, a buzzer with a red X, and a finale when a game ends.
// Games don't call this directly: main.js watches for answers being marked and fires the right effect.
// Final Reel calls fx.right() / fx.wrong() itself.
import { getPref, setPref } from "./util.js";
import { RIGHT, WRONG, setEscape } from "./fx-shows.js";

const PREF = "sound";
export const soundOn = () => getPref(PREF, "1") !== "0";
export function setSound(on) { setPref(PREF, on ? "1" : "0"); window.dispatchEvent(new Event("gamesroom:sound")); }
// Kevin 2026-12-05: animations always play, even when Windows has animation effects turned off.
const reduced = () => false;

/* ---------------- sound ---------------- */
let AC = null, MASTER = null, NOISE = null;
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

/** The shared audio output (for the menu ambience). Null until the browser allows sound. */
export function audioOut() { const a = ac(); return a ? { a, out: MASTER, noise: () => noise(a) } : null; }

function noise(a) {
  if (!NOISE) { const n = a.sampleRate * 2; NOISE = a.createBuffer(1, n, a.sampleRate); const d = NOISE.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
  const s = a.createBufferSource(); s.buffer = NOISE; s.loop = true; return s;
}
function env(a, g, t, peak, atk, dur) {
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + atk); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
}
function osc(a, type, f, t, dur, peak, dest, atk = 0.01) {
  const o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  env(a, g, t, peak, atk, dur); o.connect(g); g.connect(dest || MASTER); o.start(t); o.stop(t + dur + 0.05);
  return o;
}
/* A bell: a few inharmonic partials that ring out. */
function bell(a, f, t, peak = 0.16, dur = 1.1) {
  [[1, 1], [2.76, 0.45], [5.4, 0.22], [8.9, 0.1]].forEach(([m, v]) => f * m < 18000 && osc(a, "sine", f * m, t, dur / Math.sqrt(m), peak * v, null, 0.004));
}
/* Brass stab: detuned saws through a filter that opens. */
function brass(a, notes, t, dur, peak = 0.07) {
  const f = a.createBiquadFilter(); f.type = "lowpass"; f.Q.value = 2;
  f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(3200, t + 0.06); f.frequency.exponentialRampToValueAtTime(1400, t + dur);
  f.connect(MASTER);
  for (const n of notes) for (const d of [-6, 6]) { const o = osc(a, "sawtooth", n, t, dur, peak, f, 0.02); o.detune.value = d; }
}
/* Crowd: lots of tiny claps, swelling and fading. */
function applause(a, t, len = 2.2, level = 1) {
  const s = noise(a), bp = a.createBiquadFilter(), g = a.createGain();
  bp.type = "bandpass"; bp.frequency.value = 1700; bp.Q.value = 0.6;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.05 * level, t + 0.25); g.gain.setValueAtTime(0.05 * level, t + len * 0.55); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(bp); bp.connect(g); g.connect(MASTER); s.start(t, Math.random()); s.stop(t + len + 0.1);
  for (let i = 0; i < 150 * level; i++) {
    const at = t + Math.pow(Math.random(), 1.3) * len * 0.85, c = noise(a), f = a.createBiquadFilter(), cg = a.createGain();
    f.type = "bandpass"; f.frequency.value = 900 + Math.random() * 2600; f.Q.value = 1.4;
    env(a, cg, at, 0.05 + Math.random() * 0.06, 0.002, 0.035 + Math.random() * 0.03);
    c.connect(f); f.connect(cg); cg.connect(MASTER); c.start(at, Math.random()); c.stop(at + 0.1);
  }
  // a few cheers: "woo" whistles
  for (let i = 0; i < 3 * level; i++) {
    const at = t + 0.1 + Math.random() * len * 0.5, o = a.createOscillator(), g2 = a.createGain(), f0 = 1400 + Math.random() * 700;
    o.type = "sine"; o.frequency.setValueAtTime(f0, at); o.frequency.exponentialRampToValueAtTime(f0 * 1.5, at + 0.18); o.frequency.exponentialRampToValueAtTime(f0 * 1.15, at + 0.45);
    env(a, g2, at, 0.018, 0.04, 0.5); o.connect(g2); g2.connect(MASTER); o.start(at); o.stop(at + 0.6);
  }
}
function whoosh(a, t, up = true) {
  const s = noise(a), f = a.createBiquadFilter(), g = a.createGain();
  f.type = "bandpass"; f.Q.value = 3; f.frequency.setValueAtTime(up ? 400 : 3000, t); f.frequency.exponentialRampToValueAtTime(up ? 5000 : 300, t + 0.35);
  env(a, g, t, 0.12, 0.15, 0.4); s.connect(f); f.connect(g); g.connect(MASTER); s.start(t, Math.random()); s.stop(t + 0.5);
}
function cymbal(a, t, dur = 1.6) {
  const s = noise(a), f = a.createBiquadFilter(), g = a.createGain();
  f.type = "highpass"; f.frequency.value = 6000; env(a, g, t, 0.12, 0.003, dur);
  s.connect(f); f.connect(g); g.connect(MASTER); s.start(t, Math.random()); s.stop(t + dur + 0.1);
}
/* Crowd "awww": breathy noise through two moving vowel filters, falling. */
function aww(a, t) {
  const s = noise(a), g = a.createGain(), out = a.createGain();
  env(a, out, t, 0.11, 0.15, 1.3);
  [[750, 380], [1150, 820]].forEach(([f0, f1]) => {
    const f = a.createBiquadFilter(); f.type = "bandpass"; f.Q.value = 9;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(f1, t + 1.2);
    s.connect(f); f.connect(g);
  });
  g.connect(out); out.connect(MASTER); s.start(t, Math.random()); s.stop(t + 1.4);
}
/* The buzzer: two low, rough, slightly out-of-tune tones. */
function buzzer(a, t, len) {
  const f = a.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = 1500; f.connect(MASTER);
  for (const [type, fr, v] of [["sawtooth", 98, 0.16], ["sawtooth", 103.5, 0.16], ["square", 49, 0.08]]) {
    const o = a.createOscillator(), g = a.createGain(); o.type = type; o.frequency.value = fr;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.01); g.gain.setValueAtTime(v, t + len - 0.04); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    o.connect(g); g.connect(f); o.start(t); o.stop(t + len + 0.05);
  }
}

const SND = {
  finale() {
    const a = ac(); if (!a) return; const t = a.currentTime + 0.05;
    // drum roll into a fanfare
    for (let i = 0; i < 22; i++) { const at = t + i * 0.045, s = noise(a), f = a.createBiquadFilter(), g = a.createGain(); f.type = "bandpass"; f.frequency.value = 220; f.Q.value = 0.8; env(a, g, at, 0.05 + i * 0.006, 0.003, 0.07); s.connect(f); f.connect(g); g.connect(MASTER); s.start(at, Math.random()); s.stop(at + 0.1); }
    const s = t + 1.05;
    brass(a, [392, 493.88, 587.33], s, 0.14); brass(a, [392, 493.88, 587.33], s + 0.18, 0.14);
    brass(a, [523.25, 659.25, 783.99, 1046.5], s + 0.36, 1.3, 0.08);
    cymbal(a, s + 0.36, 2.4); bell(a, 2093, s + 0.36, 0.18, 2);
    applause(a, s + 0.3, 3.6, 1.6);
  },
};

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
  // Big words and machines get a dark backdrop so the screen behind them fades well back.
  if (/^gs-banner\b/.test(cls) && !/gs-quiet/.test(cls)) {
    const dim = document.createElement("div");
    dim.className = "gs-dim"; dim.style.animationDuration = ms + "ms";
    stage().prepend(dim);
    setTimeout(() => dim.remove(), ms);
  }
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

function shake(el, strength = 10) {
  if (!el || !el.animate || reduced()) return;
  const s = strength;
  el.animate([{ transform: "translate(0,0)" }, { transform: `translate(${-s}px,${s * 0.6}px)` }, { transform: `translate(${s}px,${-s * 0.5}px)` }, { transform: `translate(${-s * 0.6}px,${-s * 0.4}px)` }, { transform: `translate(${s * 0.4}px,${s * 0.3}px)` }, { transform: "translate(0,0)" }], { duration: 450, easing: "ease-out" });
}
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

/* ---------------- the effects ---------------- */
let streak = 0, lastAt = 0;
export function resetStreak() { streak = 0; }
const STREAK_WORDS = { 3: "Hat trick!", 4: "On a roll!", 5: "On fire!", 6: "Unstoppable!", 8: "Legendary!" };

/* The toolkit the shows in fx-shows.js use. */
const K = {
  get a() { return ac(); }, get out() { return MASTER; }, noise: () => noise(AC), env: (g, t, p, atk, d) => env(AC, g, t, p, atk, d),
  osc: (type, f, t, dur, peak, dest, atk) => osc(AC, type, f, t, dur, peak, dest, atk), bell: (f, t, p, d) => bell(AC, f, t, p, d),
  brass: (n, t, d, p) => brass(AC, n, t, d, p), applause: (t, l, v) => applause(AC, t, l, v), whoosh: (t) => whoosh(AC, t), cymbal: (t, d) => cymbal(AC, t, d),
  aww: (t) => aww(AC, t), buzzer: (t, l) => buzzer(AC, t, l),
  add, canvas, bulbs, drawBulbs, confetti, drawConfetti, shake,
  anim(el, frames, ms) { if (el && el.animate) el.animate(frames, { duration: ms, easing: "ease-in-out" }); },
  banner(cls, word, sub, ms) { return add("gs-banner " + cls + (word ? "" : " gs-quiet"), `${word ? `<div class="gs-word">${esc(word)}</div>` : ""}${sub ? `<div class="gs-sub">${esc(sub)}</div>` : ""}`, ms); },
};
setEscape(esc);
// Only the shows where the word is part of the gag (a sign, a machine, a bulb board) put a big word on screen.
const WORDY = new Set(["jackpot", "register", "bulbboard", "neon", "applause"]);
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
const target = (opts) => opts.shakeEl || document.querySelector(".fr-in") || document.querySelector("main") || document.body;

/**
 * Right answer. opts.title: banner word (default: the show's own word); opts.sub: a line under it (e.g. who got it);
 * opts.big: an extra-big moment (piece won, perfect round); opts.sound: false to stay quiet; opts.variant: a show id.
 */
function right(opts = {}) {
  const now = Date.now(); if (now - lastAt < 500) return; lastAt = now;
  streak++;
  const show = nextRight(opts.variant);
  const streakLine = streak >= 3 ? `${STREAK_WORDS[Math.min(8, streak)] || STREAK_WORDS[Object.keys(STREAK_WORDS).filter((k) => k <= streak).pop()]} ${streak} in a row` : "";
  const sub = [opts.sub, streakLine].filter(Boolean).join(" · ");
  const o = { word: WORDY.has(show.id) ? show.word : "", sub, big: !!opts.big || streak >= 3, sound: opts.sound !== false && soundOn() && !!ac(), target: target(opts), calm: reduced() };
  try { show.run(K, o); } catch (e) { console.warn("fx", show.id, e); }
}
/** Wrong answer (opts.timeout for time running out). */
function wrong(opts = {}) {
  const now = Date.now(); if (now - lastAt < 500) return; lastAt = now;
  streak = 0;
  const show = nextWrong(opts.variant);
  const snd = opts.sound !== false && soundOn() && !!ac();
  if (snd && opts.timeout) { const t = AC.currentTime + 0.02; for (let i = 0; i < 3; i++) osc(AC, "square", 1320, t + i * 0.13, 0.07, 0.05); }
  const o = { word: "", sub: opts.sub || "", sound: snd, lead: opts.timeout ? 0.42 : 0, target: target(opts), calm: reduced() };
  try { show.run(K, o); } catch (e) { console.warn("fx", show.id, e); }
}
/** End of a game: drum roll, fanfare, confetti and lights. */
function finale(opts = {}) {
  lastAt = Date.now();
  if (opts.sound !== false && soundOn()) SND.finale();
  if (reduced()) return;
  setTimeout(() => {
    add("gs-flash gold", "", 700);
    add("gs-beam l", "", 2600); add("gs-beam r", "", 2600);
    canvas(3.2, (x, t, s) => {
      if (!s.b) { s.b = bulbs(s); s.p = confetti(s, 320, PARTY); }
      drawBulbs(x, s, t, "gold", Math.max(0, Math.min(1, t / 0.1, (3.2 - t) / 0.5)));
      drawConfetti(x, s, t, 3.2);
    });
  }, 1050);
}
/* ---------------- the Cashier payout loop (Kevin 2026-12-06) ----------------
 * Coins pouring out of a machine's hopper into a metal tray, looping quietly behind the end page.
 * Made in Web Audio: each coin is a few bright inharmonic partials plus a tiny click; they arrive in uneven bursts. */
function coin(a, t, dest, level = 1) {
  const f = 2600 + Math.random() * 2600, v = (0.018 + Math.random() * 0.02) * level, d = 0.12 + Math.random() * 0.28;
  for (const [m, k] of [[1, 1], [1.47, 0.6], [2.09, 0.45], [2.83, 0.25]]) {
    const o = a.createOscillator(), g = a.createGain(); o.type = "sine"; o.frequency.setValueAtTime(f * m, t);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * k, t + 0.002); g.gain.exponentialRampToValueAtTime(0.0001, t + d / Math.sqrt(m));
    o.connect(g); g.connect(dest); o.start(t); o.stop(t + d + 0.05);
  }
  const s = noise(a), bp = a.createBiquadFilter(), g = a.createGain(); bp.type = "highpass"; bp.frequency.value = 5000;
  env(a, g, t, 0.05 * level, 0.001, 0.025); s.connect(bp); bp.connect(g); g.connect(dest); s.start(t, Math.random()); s.stop(t + 0.04);
}
export function payoutSound(root) {
  let a = null, bus = null, next = 0, timer = 0, startAt = 0;
  const stop = () => { clearInterval(timer); if (bus && a) { const t = a.currentTime; bus.gain.cancelScheduledValues(t); bus.gain.setValueAtTime(bus.gain.value, t); bus.gain.linearRampToValueAtTime(0, t + 0.4); } window.removeEventListener("gamesroom:leave", stop); };
  const tick = () => {
    if (!root.isConnected) return stop();
    if (!soundOn()) { next = 0; return; }
    if (!a) { a = ac(); if (!a) return; bus = a.createGain(); bus.gain.value = 0.8; const lp = a.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 9000; bus.connect(lp); lp.connect(MASTER); startAt = a.currentTime + 1.4; }
    if (!next) next = Math.max(a.currentTime + 0.05, startAt);
    // schedule ~0.5 s ahead: a burst of coins, then a short lull
    while (next < a.currentTime + 0.5) {
      const n = 6 + Math.floor(Math.random() * 18), rate = 0.035 + Math.random() * 0.03;
      for (let i = 0; i < n; i++) coin(a, next + i * rate * (0.6 + Math.random() * 0.8), bus, 0.7 + Math.random() * 0.5);
      next += n * rate + 0.15 + Math.random() * 0.9;
    }
  };
  timer = setInterval(tick, 200); tick();
  window.addEventListener("gamesroom:leave", stop);
}
export const fx = { right, wrong, finale, resetStreak, RIGHT: RIGHT.map((x) => x.id), WRONG: WRONG.map((x) => x.id) };

/* ---------------- watching the games ----------------
 * Every game marks answers the same way: a .feedback line turns .good or .bad (solo), or a .round-line of
 * ✓ / ✗ names appears (party), and a .result panel appears at the end. Watching for those means every
 * game gets the effects without each one wiring them in. */
export function watch(root) {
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
    const winners = [...el.querySelectorAll(".who.good")].map((w) => (w.querySelector(".nm") || w).textContent.replace(/^✓\s*/, "").replace(/\s*\+\d+$/, ""));
    const all = el.querySelectorAll(".who").length;
    if (winners.length) right({ sub: winners.length === all && all > 1 ? "Everyone got it!" : all > 1 ? winners.join(" · ") : undefined, big: winners.length === all && all > 1 });
    else wrong({ title: all > 1 ? "Nobody got it!" : "Wrong!" });
  };
  const scan = (node) => {
    if (node.nodeType !== 1) return;
    if (node.matches(".round-line")) onRoundLine(node);
    else if (node.matches(".feedback")) onFeedback(node);
    else if (node.matches(".result") || node.querySelector(".result")) finale();
    node.querySelectorAll(".round-line").forEach(onRoundLine);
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
