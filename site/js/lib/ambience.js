// Casino sounds for the menus and game lobbies: a crowd talking, slot machines, chips, the roulette ball, a
// far-off cheer, card shuffles, and a little snap as each card is dealt. All made with Web Audio, no files. Very quiet,
// stops the moment a game opens, and follows the mute button.
import { soundOn, audioOut } from "./fx.js";
import { menuMusic } from "./music.js";

let on = false, bed = null, timers = [];
const rand = (a, b) => a + Math.random() * (b - a);

// A busy casino floor: a crowd of voices talking (noise shaped into vowel sounds that start and stop at
// speaking pace), with no slow swell (that sounded like the sea).
function startBed(o) {
  const { a, out } = o;
  const g = a.createGain(); g.gain.value = 0; g.connect(out);
  const srcs = [], VOWELS = [[700, 1200], [400, 2000], [300, 900], [550, 1700], [650, 1050], [350, 2300]];
  const talkers = [];
  for (let k = 0; k < 9; k++) {
    const n = o.noise(), v = a.createGain(); v.gain.value = 0;
    const f1 = a.createBiquadFilter(), f2 = a.createBiquadFilter();
    f1.type = f2.type = "bandpass"; f1.Q.value = 6; f2.Q.value = 8;
    const p = a.createStereoPanner ? a.createStereoPanner() : null;
    const m1 = a.createGain(), m2 = a.createGain(); m1.gain.value = 1; m2.gain.value = 0.55;
    n.connect(f1); n.connect(f2); f1.connect(m1); f2.connect(m2); m1.connect(v); m2.connect(v);
    if (p) { p.pan.value = Math.random() * 1.6 - 0.8; v.connect(p); p.connect(g); } else v.connect(g);
    n.start(0, Math.random() * 2);
    srcs.push(n);
    talkers.push({ v, f1, f2, pitch: rand(0.8, 1.3), loud: rand(0.25, 0.9), t: a.currentTime + rand(0, 1) });
  }
  // Schedule each voice's syllables a little ahead of time.
  const plan = () => {
    const horizon = a.currentTime + 1.2;
    for (const tk of talkers) {
      while (tk.t < horizon) {
        if (Math.random() < 0.14) { tk.t += rand(0.4, 1.6); continue; } // a pause between phrases
        const [F1, F2] = VOWELS[Math.floor(Math.random() * VOWELS.length)];
        const d = rand(0.09, 0.22), peak = 0.09 * tk.loud * rand(0.6, 1);
        tk.f1.frequency.setTargetAtTime(F1 * tk.pitch, tk.t, 0.02);
        tk.f2.frequency.setTargetAtTime(F2 * tk.pitch, tk.t, 0.02);
        tk.v.gain.setTargetAtTime(peak, tk.t, 0.02);
        tk.v.gain.setTargetAtTime(peak * 0.15, tk.t + d * 0.7, 0.03);
        tk.t += d;
      }
    }
  };
  plan(); const iv = setInterval(plan, 400);
  // A low hum of the room under the voices, kept quiet and steady.
  const hum = o.noise(), hp = a.createBiquadFilter(), hl = a.createBiquadFilter(), hg = a.createGain();
  hp.type = "highpass"; hp.frequency.value = 180; hl.type = "lowpass"; hl.frequency.value = 1400; hg.gain.value = 0.012;
  hum.connect(hp); hp.connect(hl); hl.connect(hg); hg.connect(g); hum.start(); srcs.push(hum);
  g.gain.linearRampToValueAtTime(0.55, a.currentTime + 1.5);
  return { stop() { clearInterval(iv); const t = a.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 0.4); setTimeout(() => { srcs.forEach((n) => { try { n.stop(); } catch {} }); g.disconnect(); }, 600); } };
}

// A slot machine somewhere across the floor: a quick run of bright bleeps, sometimes a little win tune.
function slots(o) {
  const { a, out } = o, t0 = a.currentTime + 0.02;
  const lp = a.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 2600; lp.connect(out);
  const pan = a.createStereoPanner ? a.createStereoPanner() : null; if (pan) { pan.pan.value = rand(-0.9, 0.9); lp.disconnect(); lp.connect(pan); pan.connect(out); }
  const win = Math.random() < 0.35;
  const base = [523, 659, 784, 1047][Math.floor(Math.random() * 4)];
  const notes = win ? [0, 4, 7, 12, 7, 12, 16, 19].map((s) => base * 2 ** (s / 12)) : Array.from({ length: 6 + Math.floor(Math.random() * 6) }, () => base * 2 ** (Math.floor(rand(0, 12)) / 12));
  const step = win ? 0.09 : 0.06, vol = rand(0.008, 0.016);
  notes.forEach((f, i) => {
    const osc = a.createOscillator(), g = a.createGain(), t = t0 + i * step;
    osc.type = "square"; osc.frequency.value = f;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + step * 0.9);
    osc.connect(g); g.connect(lp); osc.start(t); osc.stop(t + step);
  });
}
// The roulette ball clattering round and settling.
function roulette(o) {
  const t0 = o.a.currentTime + 0.02; let t = t0, gap = 0.05;
  for (let i = 0; i < 26; i++) { burst(o, t, 0.012, 0.012 * (1 - i / 34), 4200); t += gap; gap *= 1.09; }
}
// A table cheering a win, far off.
function cheer(o) {
  const { a, out } = o, t = a.currentTime + 0.02, n = o.noise(), f = a.createBiquadFilter(), g = a.createGain();
  f.type = "bandpass"; f.frequency.value = 1100; f.Q.value = 0.9;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.03, t + 0.25); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.8);
  n.connect(f); f.connect(g); g.connect(out); n.start(t, Math.random()); n.stop(t + 2);
}

function clink(o, t, f, vol) {
  const { a, out } = o;
  for (const [mul, v] of [[1, 1], [2.76, .45], [5.4, .2]]) {
    const osc = a.createOscillator(), g = a.createGain();
    osc.type = "sine"; osc.frequency.value = f * mul;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * v, t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    osc.connect(g); g.connect(out); osc.start(t); osc.stop(t + 0.12);
  }
}
function chips(o) { // a few chips dropped on a stack
  const t0 = o.a.currentTime + 0.02, n = 2 + Math.floor(Math.random() * 4);
  for (let i = 0; i < n; i++) clink(o, t0 + i * rand(0.05, 0.11), rand(2300, 3400), rand(0.02, 0.04));
}
function burst(o, t, dur, vol, hp = 2500) {
  const { a, out } = o, s = o.noise(), f = a.createBiquadFilter(), g = a.createGain();
  f.type = "highpass"; f.frequency.value = hp;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.003); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + dur + 0.02);
}
function shuffle(o) { // a riffle: lots of tiny card flicks
  const t0 = o.a.currentTime + 0.02, n = 22 + Math.floor(Math.random() * 10);
  for (let i = 0; i < n; i++) burst(o, t0 + i * rand(0.018, 0.03), 0.02, rand(0.012, 0.025), 3000);
}

function loop(fn, min, max) {
  const tick = () => { if (!on) return; const o = soundOn() && audioOut(); if (o) fn(o); timers.push(setTimeout(tick, rand(min, max))); };
  timers.push(setTimeout(tick, rand(min, max) / 2));
}

function sync() {
  const o = FLOOR && on && soundOn() && audioOut();
  if (o && !bed) bed = startBed(o);
  if (!o && bed) { bed.stop(); bed = null; }
}

/** Turn the menu ambience on (home and hubs) or off (games). */
// Kevin 2026-12-09: the casino-floor sounds "sound odd", so menus and lobbies now play lounge music instead
// (menuMusic in music.js). The floor sounds above are kept, switched off, in case they come back.
const FLOOR = false;
export function ambience(want) {
  if (want === on) return;
  on = want;
  menuMusic(on);
  if (!FLOOR) return;
  timers.forEach(clearTimeout); timers = [];
  if (on) { loop(chips, 1500, 4500); loop(shuffle, 9000, 18000); loop(slots, 2500, 7000); loop(roulette, 12000, 24000); loop(cheer, 18000, 40000); }
  sync();
}
/** The snap of one card being dealt or turned over. */
export function cardSnap() {
  const o = soundOn() && audioOut();
  if (!o) return;
  const t = o.a.currentTime + 0.01;
  burst(o, t, 0.05, 0.05, 1800); burst(o, t + 0.035, 0.03, 0.03, 3500);
}
/** A playing card being flicked (Kevin 2026-12-10): "hover" = a light flick as a menu card is chosen,
 *  "click" = a firmer flick and snap as it is picked. Quiet under the menu music; rapid hovers are spaced out. */
let lastFlick = 0;
function flickNoise(o, t, { f, f2, q = 1.1, vol, atk = 0.002, dur }) {
  const { a, out } = o, s = o.noise(), bp = a.createBiquadFilter(), g = a.createGain();
  bp.type = "bandpass"; bp.Q.value = q; bp.frequency.setValueAtTime(f, t); bp.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + atk); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(bp); bp.connect(g); g.connect(out); s.start(t, Math.random()); s.stop(t + dur + 0.02);
}
export function cardFlick(kind = "hover") {
  const o = soundOn() && audioOut();
  if (!o) return;
  const now = performance.now();
  if (kind === "hover" && now - lastFlick < 90) return;
  lastFlick = now;
  const t = o.a.currentTime + 0.005, r = rand(0.92, 1.08);
  if (kind === "click") {
    flickNoise(o, t, { f: 1500 * r, f2: 4200 * r, vol: 0.05, atk: 0.012, dur: 0.06 });      // thumb runs off the edge
    flickNoise(o, t + 0.055, { f: 3200 * r, f2: 1400 * r, q: 0.9, vol: 0.11, dur: 0.05 }); // the card snaps
    flickNoise(o, t + 0.06, { f: 420, f2: 260, q: 0.8, vol: 0.05, dur: 0.07 });           // a little body
  } else {
    flickNoise(o, t, { f: 2200 * r, f2: 4800 * r, vol: 0.03, atk: 0.006, dur: 0.035 });
    flickNoise(o, t + 0.03, { f: 3600 * r, f2: 1800 * r, q: 0.9, vol: 0.055, dur: 0.035 });
  }
}
window.addEventListener("gamesroom:sound", sync);
// Browsers start audio only after a click or key press: start the room tone on the first one.
for (const ev of ["pointerdown", "keydown"]) window.addEventListener(ev, () => setTimeout(sync, 0), { capture: true });
