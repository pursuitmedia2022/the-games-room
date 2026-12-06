// Sound effects for Inside Job, the mafia hidden-role party game (Kevin 2026-12-06): noir double bass and
// muted trumpet for the secret role, chip clicks and a card ripple for the vote, a match strike to burn a card,
// cash register for Business, tape recorder for Evidence, a car pulling away for Take a Ride, sirens when the
// Feds raid, and a swing band when the Family wins. Web Audio only, no sound files.
// Use: import { sfx } from "./sfx-insidejob.js"; sfx("business");   Preview/render: tools/inside-job/sounds.html
import { audioOut, soundOn } from "./fx.js";

/* ---------- building blocks: each takes (a = AudioContext, o = output node) ---------- */
let NB = null;
function noise(a) {
  if (!NB || NB.sampleRate !== a.sampleRate) { const n = a.sampleRate * 2; NB = a.createBuffer(1, n, a.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
  const s = a.createBufferSource(); s.buffer = NB; s.loop = true; return s;
}
const ramp = (p, t, pts) => { p.setValueAtTime(pts[0][1], t); for (const [dt, v] of pts.slice(1)) p.exponentialRampToValueAtTime(Math.max(v, 0.0001), t + dt); };
function gain(a, o, t, pts) { const g = a.createGain(); ramp(g.gain, t, pts); g.connect(o); return g; }
function filt(a, type, f, q = 1) { const b = a.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; }
function burst(a, o, t, { type = "lowpass", f = 800, f2 = null, q = 0.7, peak = 0.5, atk = 0.005, dur = 0.6, off = Math.random() } = {}) {
  const s = noise(a), b = filt(a, type, f, q); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + dur);
  const g = gain(a, o, t, [[0, 0.0001], [atk, peak], [dur, 0.0001]]);
  s.connect(b); b.connect(g); s.start(t, off); s.stop(t + dur + 0.05);
}
function tone(a, o, t, { type = "sine", f = 440, f2 = null, peak = 0.2, atk = 0.01, dur = 0.5, detune = 0 } = {}) {
  const x = a.createOscillator(); x.type = type; x.frequency.setValueAtTime(f, t); x.detune.value = detune;
  if (f2) x.frequency.exponentialRampToValueAtTime(f2, t + dur);
  x.connect(gain(a, o, t, [[0, 0.0001], [atk, peak], [dur, 0.0001]])); x.start(t); x.stop(t + dur + 0.05); return x;
}
// a big low thump (kick + noise) for cannons and explosions
function boom(a, o, t, size = 1) {
  tone(a, o, t, { f: 120 * (1.2 - size * .3), f2: 32, peak: 0.9 * size, atk: 0.004, dur: 0.9 + size * .5 });
  burst(a, o, t, { f: 1800, f2: 120, peak: 0.6 * size, dur: 0.7 + size * .6 });
}
function bell(a, o, f, t, peak = 0.12, dur = 1.2) { [[1, 1], [2.76, .4], [5.4, .18]].forEach(([m, v]) => tone(a, o, t, { f: f * m, peak: peak * v, atk: 0.003, dur: dur / Math.sqrt(m) })); }
function brass(a, o, notes, t, dur, peak = 0.08, bright = 2600) {
  const b = filt(a, "lowpass", 400, 2); b.frequency.setValueAtTime(400, t); b.frequency.exponentialRampToValueAtTime(bright, t + 0.07); b.frequency.exponentialRampToValueAtTime(bright * .45, t + dur); b.connect(o);
  for (const n of notes) for (const d of [-7, 7]) tone(a, b, t, { type: "sawtooth", f: n, peak, atk: 0.025, dur, detune: d });
}
function timpani(a, o, f, t, peak = 0.5) { tone(a, o, t, { f, f2: f * .94, peak, atk: 0.003, dur: 1.6 }); tone(a, o, t, { f: f * 1.5, peak: peak * .3, atk: 0.003, dur: .6 }); burst(a, o, t, { f: 300, peak: peak * .4, dur: .25 }); }
// a crowd of voices on one vowel: noise through formant filters, plus breath
function crowdVowel(a, o, t, { from = [600, 1100], to = [800, 1300], peak = 0.25, atk = 0.06, dur = 0.8, breath = 0.3 } = {}) {
  const s = noise(a), g = gain(a, o, t, [[0, 0.0001], [atk, peak], [dur * .5, peak * .7], [dur, 0.0001]]);
  from.forEach((f0, i) => { const b = filt(a, "bandpass", f0, 7); b.frequency.setValueAtTime(f0, t); b.frequency.exponentialRampToValueAtTime(to[i], t + dur * .6); s.connect(b); b.connect(g); });
  const h = filt(a, "highpass", 2500, .5), hg = gain(a, o, t, [[0, 0.0001], [atk, peak * breath], [dur, 0.0001]]); s.connect(h); h.connect(hg);
  s.start(t, Math.random()); s.stop(t + dur + 0.05);
}
function applause(a, o, t, len = 2.4, level = 1) {
  burst(a, o, t, { type: "bandpass", f: 1700, q: .6, peak: 0.08 * level, atk: 0.25, dur: len });
  for (let i = 0; i < 160 * level; i++) { const at = t + Math.pow(Math.random(), 1.3) * len * .85; burst(a, o, at, { type: "bandpass", f: 900 + Math.random() * 2600, q: 1.4, peak: 0.07 + Math.random() * .08, atk: 0.002, dur: 0.04 + Math.random() * .03 }); }
}
function cheers(a, o, t, n = 4, len = 1.6) {
  for (let i = 0; i < n; i++) { const at = t + Math.random() * len * .5, f0 = 1300 + Math.random() * 800; tone(a, o, at, { f: f0, peak: 0.025, atk: 0.05, dur: 0.55 }).frequency.exponentialRampToValueAtTime(f0 * 1.45, at + 0.2); }
  for (let i = 0; i < n; i++) crowdVowel(a, o, t + Math.random() * .4, { from: [700 + Math.random() * 200, 1150], to: [900, 1500 + Math.random() * 300], peak: 0.12, dur: len * (.6 + Math.random() * .4), breath: .15 });
}

// plucked double bass note
function bass(a, o, f, t, peak = .5, dur = .7) { const b = filt(a, "lowpass", 700, 1.5); b.frequency.setValueAtTime(1400, t); b.frequency.exponentialRampToValueAtTime(260, t + .25); b.connect(o);
  tone(a, b, t, { type: "triangle", f, peak, atk: .006, dur }); tone(a, b, t, { type: "sawtooth", f, peak: peak * .25, atk: .004, dur: dur * .5 }); burst(a, o, t, { type: "bandpass", f: 900, q: 2, peak: peak * .12, atk: .002, dur: .04 }); }
// muted (harmon) trumpet: nasal bandpassed saw with vibrato
function mute(a, o, f, t, dur, peak = .12, bend = 0) { const b = filt(a, "bandpass", 1500, 3), b2 = filt(a, "highpass", 500, .7); b.connect(b2); b2.connect(o);
  const x = a.createOscillator(); x.type = "sawtooth"; x.frequency.setValueAtTime(bend ? f * .94 : f, t); x.frequency.exponentialRampToValueAtTime(f, t + .08);
  const v = a.createOscillator(), vg = a.createGain(); v.frequency.value = 5.5; vg.gain.value = f * .012; v.connect(vg); vg.connect(x.frequency); v.start(t + .15); v.stop(t + dur + .1);
  x.connect(gain(a, b, t, [[0, .0001], [.04, peak], [dur * .7, peak * .8], [dur, .0001]])); x.start(t); x.stop(t + dur + .05); }
// brushed snare swish + ride cymbal tick
function brush(a, o, t, peak = .06, dur = .25) { burst(a, o, t, { type: "bandpass", f: 3500, q: .6, peak, atk: .05, dur }); }
function ride(a, o, t, peak = .05) { burst(a, o, t, { type: "highpass", f: 7000, peak, atk: .001, dur: .5 }); bell(a, o, 3100, t, peak * .3, .5); }
// a clay chip landing on felt
function chipClick(a, o, t, peak = .35) { burst(a, o, t, { type: "bandpass", f: 2400 + Math.random() * 600, q: 3, peak, atk: .001, dur: .05 }); tone(a, o, t, { f: 1900 + Math.random() * 300, peak: peak * .25, atk: .001, dur: .06 }); burst(a, o, t + .01, { f: 300, peak: peak * .3, dur: .05 }); }
// a card flicked down
function cardSnap(a, o, t, peak = .3) { burst(a, o, t, { type: "bandpass", f: 2000, f2: 900, q: .9, peak, atk: .004, dur: .09 }); burst(a, o, t + .02, { f: 500, peak: peak * .4, dur: .05 }); }

/* ---------- the sounds ---------- */
export const SOUNDS = {
  role: { label: "Your secret role (noir bass and muted trumpet)", len: 3.2, play(a, o, t) {
    [[82.4, 0], [98, .3], [110, .6], [116.5, .9]].forEach(([f, d]) => bass(a, o, f, t + d, .5, .5)); brush(a, o, t, .05, 1.2);
    mute(a, o, 466.2, t + 1.2, .3, .12, 1); mute(a, o, 440, t + 1.55, 1.3, .12, 1); bass(a, o, 73.4, t + 1.55, .55, 1.4); ride(a, o, t + 1.55, .04); } },
  nominate: { label: "Boss picks a Right Hand (finger snap)", len: 1.3, play(a, o, t) {
    burst(a, o, t, { type: "bandpass", f: 2600, q: 1.5, peak: .6, atk: .001, dur: .06 }); burst(a, o, t + .002, { type: "highpass", f: 5000, peak: .2, atk: .001, dur: .03 });
    bass(a, o, 110, t + .08, .45, .8); mute(a, o, 330, t + .12, .5, .07, 1); } },
  vote: { label: "Vote locked in (chip on felt)", vol: 8, len: .5, play(a, o, t) { chipClick(a, o, t); chipClick(a, o, t + .07, .2); } },
  reveal: { label: "Votes flip over (card ripple)", vol: 1.5, len: 1.4, play(a, o, t) { for (let i = 0; i < 8; i++) cardSnap(a, o, t + i * .07, .22 + i * .015); timpani(a, o, 98, t + .62, .35); } },
  trust: { label: "Trust: vote passes", vol: 1.4, len: 2, play(a, o, t) { brass(a, o, [261.6, 329.6, 392, 493.9], t, .14, .08, 2000); brass(a, o, [293.7, 370, 440, 523.3], t + .18, 1.2, .08, 2200); bass(a, o, 73.4, t + .18, .5, 1); ride(a, o, t + .18, .05); } },
  noTrust: { label: "No trust: vote fails (trombone wah-wah)", vol: 3.5, len: 2.4, play(a, o, t) {
    [[311.1, 0, .32], [293.7, .38, .32], [277.2, .76, .32], [261.6, 1.14, 1]].forEach(([f, d, l]) => { const b = filt(a, "lowpass", 500, 5); b.connect(o); b.frequency.setValueAtTime(400, t + d); b.frequency.linearRampToValueAtTime(1400, t + d + l * .4); b.frequency.linearRampToValueAtTime(450, t + d + l);
      tone(a, b, t + d, { type: "sawtooth", f: f / 2, peak: .16, atk: .03, dur: l }); }); } },
  draw: { label: "Boss draws three cards", vol: 6, len: 1, play(a, o, t) { for (let i = 0; i < 3; i++) { burst(a, o, t + i * .18, { type: "bandpass", f: 1400, f2: 3000, q: .8, peak: .18, atk: .03, dur: .14 }); cardSnap(a, o, t + i * .18 + .13, .18); } } },
  burn: { label: "Card burned (match strike and flame)", vol: 5, len: 2.2, play(a, o, t) {
    burst(a, o, t, { type: "bandpass", f: 4000, f2: 2000, q: 1.2, peak: .35, atk: .01, dur: .18 }); burst(a, o, t + .16, { type: "lowpass", f: 900, f2: 3000, peak: .25, atk: .03, dur: .35 });
    burst(a, o, t + .3, { type: "bandpass", f: 600, q: .5, peak: .18, atk: .2, dur: 1.6 }); for (let i = 0; i < 18; i++) burst(a, o, t + .35 + Math.random() * 1.4, { type: "highpass", f: 3000, peak: .05 + Math.random() * .06, atk: .001, dur: .015 }); } },
  pass: { label: "Two cards slid to the Right Hand", vol: 6, len: .8, play(a, o, t) { burst(a, o, t, { type: "bandpass", f: 1100, f2: 2200, q: .7, peak: .22, atk: .08, dur: .4 }); cardSnap(a, o, t + .42, .2); } },
  business: { label: "Business card played (cash register)", vol: 3, len: 2, play(a, o, t) {
    [0, .06, .12].forEach((d) => burst(a, o, t + d, { type: "bandpass", f: 1800, q: 4, peak: .3, atk: .001, dur: .04 }));
    burst(a, o, t + .2, { type: "bandpass", f: 700, q: 1, peak: .35, atk: .005, dur: .25 }); bell(a, o, 2093, t + .22, .14, 1.4); bell(a, o, 2637, t + .25, .1, 1.2);
    for (let i = 0; i < 8; i++) chipClick(a, o, t + .45 + Math.random() * .4, .12); } },
  evidence: { label: "Evidence card played (tape recorder)", vol: 6, len: 2.4, play(a, o, t) {
    burst(a, o, t, { type: "bandpass", f: 1500, q: 2, peak: .45, atk: .001, dur: .05 }); burst(a, o, t + .03, { f: 250, peak: .3, dur: .08 });
    const m = a.createOscillator(); m.type = "sawtooth"; m.frequency.setValueAtTime(55, t + .1); m.frequency.linearRampToValueAtTime(62, t + 1.8); const mb = filt(a, "bandpass", 300, 2); m.connect(mb); mb.connect(gain(a, o, t + .1, [[0, .0001], [.15, .06], [1.5, .05], [1.8, .0001]])); m.start(t + .1); m.stop(t + 2);
    burst(a, o, t + .1, { type: "bandpass", f: 5000, q: .8, peak: .03, atk: .15, dur: 1.7 }); tone(a, o, t + .9, { type: "square", f: 1000, peak: .03, atk: .005, dur: .12 }); tone(a, o, t + 1.15, { type: "square", f: 1000, peak: .03, atk: .005, dur: .12 }); } },
  tension: { label: "Inside Man danger (heartbeat)", vol: 1.6, len: 3.6, play(a, o, t) { for (let i = 0; i < 4; i++) { const at = t + i * .8; tone(a, o, at, { f: 62, f2: 45, peak: .7, atk: .006, dur: .22 }); tone(a, o, at + .2, { f: 55, f2: 42, peak: .5, atk: .006, dur: .2 }); }
    tone(a, o, t, { type: "sawtooth", f: 146.8, peak: .025, atk: 1.5, dur: 3.3, detune: 8 }); tone(a, o, t, { type: "sawtooth", f: 155.6, peak: .02, atk: 1.5, dur: 3.3 }); } },
  chaos: { label: "Three failed votes: top card plays itself", vol: 1.3, len: 2.4, play(a, o, t) { for (let i = 0; i < 20; i++) burst(a, o, t + i * .05, { type: "bandpass", f: 240, q: .8, peak: .05 + i * .006, atk: .003, dur: .07 }); burst(a, o, t + 1, { type: "highpass", f: 4000, peak: .3, atk: .002, dur: 1.3 }); boom(a, o, t + 1, .5); cardSnap(a, o, t + 1.05, .3); } },
  power: { label: "Power unlocked (ledger page turn)", vol: 1.4, len: 1.6, play(a, o, t) { burst(a, o, t, { type: "bandpass", f: 2500, f2: 1200, q: .6, peak: .22, atk: .12, dur: .35 }); burst(a, o, t + .32, { f: 600, peak: .2, dur: .08 }); mute(a, o, 392, t + .4, .25, .09); mute(a, o, 523.3, t + .62, .8, .1); bass(a, o, 98, t + .62, .45, .8); } },
  ride: { label: "Take a Ride: car door and drive off", vol: 2, len: 3.6, play(a, o, t) { boom(a, o, t, .35); burst(a, o, t, { type: "bandpass", f: 1200, q: 1, peak: .35, atk: .002, dur: .15 });
    const e = a.createOscillator(); e.type = "sawtooth"; e.frequency.setValueAtTime(38, t + .5); e.frequency.exponentialRampToValueAtTime(95, t + 1.6); e.frequency.exponentialRampToValueAtTime(70, t + 1.8); e.frequency.exponentialRampToValueAtTime(120, t + 3.2);
    const lf = filt(a, "lowpass", 500, 3); e.connect(lf); lf.connect(gain(a, o, t + .5, [[0, .0001], [.2, .2], [1.6, .14], [2.9, .0001]])); e.start(t + .5); e.stop(t + 3.5);
    burst(a, o, t + .6, { type: "bandpass", f: 400, q: .6, peak: .08, atk: .3, dur: 2.6 }); } },
  familyWin: { label: "The Family wins (swing band and cheers)", vol: 1.1, len: 5, play(a, o, t) {
    const beat = .2; [[392, 0], [440, 1], [466.2, 2], [493.9, 3]].forEach(([f, i]) => { brass(a, o, [f, f * 1.26], t + i * beat * 2, beat * 1.5, .07, 2400); bass(a, o, f / 4, t + i * beat * 2, .45, .35); ride(a, o, t + i * beat * 2, .04); });
    brass(a, o, [523.3, 659.3, 784, 932.3], t + 1.7, 1.8, .085, 2800); bass(a, o, 65.4, t + 1.7, .6, 1.4); timpani(a, o, 98, t + 1.7, .4); burst(a, o, t + 1.7, { type: "highpass", f: 6000, peak: .16, dur: 2.2 });
    applause(a, o, t + 1.8, 3, 1.4); cheers(a, o, t + 1.9, 6, 2.4); } },
  ratsWin: { label: "The Rats win (Feds raid: door, whistle, sirens)", vol: 1.1, len: 5.2, play(a, o, t) {
    boom(a, o, t, 1); burst(a, o, t, { f: 3000, f2: 200, peak: .5, dur: .9 });
    const w = a.createOscillator(); w.type = "sine"; w.frequency.setValueAtTime(2900, t + .5); const wl = a.createOscillator(), wg = a.createGain(); wl.frequency.value = 28; wg.gain.value = 180; wl.connect(wg); wg.connect(w.frequency);
    w.connect(gain(a, o, t + .5, [[0, .0001], [.03, .1], [.9, .09], [1, .0001]])); w.start(t + .5); w.stop(t + 1.6); wl.start(t + .5); wl.stop(t + 1.6);
    [[1.4, 0], [1.6, 7]].forEach(([d, det]) => { const s = a.createOscillator(); s.type = "triangle"; s.detune.value = det * 10; for (let i = 0; i < 5; i++) { s.frequency.setValueAtTime(650, t + d + i * .75); s.frequency.linearRampToValueAtTime(950, t + d + i * .75 + .37); s.frequency.linearRampToValueAtTime(650, t + d + i * .75 + .75); }
      s.connect(gain(a, o, t + d, [[0, .0001], [.5, .07], [3.2, .05], [3.7, .0001]])); s.start(t + d); s.stop(t + d + 3.8); });
    timpani(a, o, 73.4, t + 1.2, .45); mute(a, o, 311.1, t + 1.3, 1.6, .08); } },
};

/** Play a sound by name (respects the app's sound on/off). */
export function sfx(name) {
  if (!soundOn()) return; const x = audioOut(), s = SOUNDS[name]; if (!x || !s) return;
  const g = x.a.createGain(); g.gain.value = 0.8 * (s.vol || 1); g.connect(x.out); s.play(x.a, g, x.a.currentTime + 0.03);
}
