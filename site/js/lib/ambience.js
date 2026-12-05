// Soft casino sounds for the menus (the home table and hub pages): a low room tone, the odd chip clink and
// card shuffle, and a little snap as each card is dealt. All made with Web Audio, no files. Very quiet,
// stops the moment a game opens, and follows the mute button.
import { soundOn, audioOut } from "./fx.js";

let on = false, bed = null, timers = [];
const rand = (a, b) => a + Math.random() * (b - a);

function startBed(o) {
  const { a, out } = o;
  const g = a.createGain(); g.gain.value = 0; g.connect(out);
  // Room tone: brown-ish rumble.
  const n1 = o.noise(), lp = a.createBiquadFilter(); lp.type = "lowpass"; lp.frequency.value = 320;
  const g1 = a.createGain(); g1.gain.value = 0.05; n1.connect(lp); lp.connect(g1); g1.connect(g);
  // Distant murmur: a band of noise that swells slowly.
  const n2 = o.noise(), bp = a.createBiquadFilter(); bp.type = "bandpass"; bp.frequency.value = 480; bp.Q.value = 1.4;
  const g2 = a.createGain(); g2.gain.value = 0.025; n2.connect(bp); bp.connect(g2); g2.connect(g);
  const lfo = a.createOscillator(), lg = a.createGain(); lfo.frequency.value = 0.13; lg.gain.value = 0.015; lfo.connect(lg); lg.connect(g2.gain);
  n1.start(); n2.start(); lfo.start();
  g.gain.linearRampToValueAtTime(0.5, a.currentTime + 1.5);
  return { stop() { const t = a.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + 0.4); setTimeout(() => { try { n1.stop(); n2.stop(); lfo.stop(); } catch {} g.disconnect(); }, 600); } };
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
  const o = on && soundOn() && audioOut();
  if (o && !bed) bed = startBed(o);
  if (!o && bed) { bed.stop(); bed = null; }
}

/** Turn the menu ambience on (home and hubs) or off (games). */
export function ambience(want) {
  if (want === on) return;
  on = want;
  timers.forEach(clearTimeout); timers = [];
  if (on) { loop(chips, 3500, 9000); loop(shuffle, 14000, 26000); }
  sync();
}
/** The snap of one card being dealt or turned over. */
export function cardSnap() {
  const o = soundOn() && audioOut();
  if (!o) return;
  const t = o.a.currentTime + 0.01;
  burst(o, t, 0.05, 0.05, 1800); burst(o, t + 0.035, 0.03, 0.03, 3500);
}
window.addEventListener("gamesroom:sound", sync);
// Browsers start audio only after a click or key press: start the room tone on the first one.
for (const ev of ["pointerdown", "keydown"]) window.addEventListener(ev, () => setTimeout(sync, 0), { capture: true });
