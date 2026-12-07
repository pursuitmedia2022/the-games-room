// Sound effects for the three new Classic games (Kevin 2026-12-06): Broadside (cannons, splashes, explosions,
// a ship going down), Motive (crowd gasps, the dun-dun-duuun sting, ticking tension, the big reveal) and
// Wordsmith (tile clacks, a chime per word that grows with the score, applause and cheering for big words and
// high scores). All made with Web Audio like the rest of the app, no sound files.
// Use: import { sfx } from "./sfx-classic.js"; sfx("hit");   Preview/render: tools/classic3/sounds.html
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

// Payday pass (Kevin): the chip's evil laugh, "mwah ha ha ha ha": a deep buzzy voice through "ah" formants, each
// syllable starting with a breathy h, falling in pitch, in a big room.
function evilLaugh(a, o, t, f0 = 92) {
  const out = room(a, o, 1.8, .45), bus = a.createGain(); bus.gain.value = 1.4; bus.connect(out);
  const syl = [[0, .46, 1.1, "m"], [.58, .2, 1.5], [.82, .2, 1.42], [1.06, .2, 1.34], [1.3, .22, 1.26], [1.56, .5, 1.12]];
  for (const [d, len, up, m] of syl) {
    const at = t + d, x = a.createOscillator(); x.type = "sawtooth";
    x.frequency.setValueAtTime(f0 * up * 1.08, at); x.frequency.exponentialRampToValueAtTime(f0 * up * .82, at + len);
    const vib = a.createOscillator(), vg = a.createGain(); vib.frequency.value = 6; vg.gain.value = 3; vib.connect(vg); vg.connect(x.frequency);
    const env = a.createGain(), pk = m ? .5 : .42;
    env.gain.setValueAtTime(.0001, at); env.gain.exponentialRampToValueAtTime(pk, at + (m ? .12 : .035)); env.gain.setValueAtTime(pk * .8, at + len * .6); env.gain.exponentialRampToValueAtTime(.0001, at + len);
    const vow = a.createGain(); vow.connect(bus);
    // "m" opens from a hum into the vowel
    if (m) { const lp = filt(a, "lowpass", 300, 1); lp.frequency.setValueAtTime(300, at); lp.frequency.exponentialRampToValueAtTime(3200, at + .16); x.connect(lp); lp.connect(env); }
    else x.connect(env);
    [[730, 6, 1], [1090, 8, .55], [2440, 10, .25]].forEach(([f, q, v]) => { const b = filt(a, "bandpass", f, q), g = a.createGain(); g.gain.value = v * 4; env.connect(b); b.connect(g); g.connect(vow); });
    x.start(at); x.stop(at + len + .05); vib.start(at); vib.stop(at + len + .05);
    if (!m) burst(a, bus, at - .05, { type: "bandpass", f: 1300, q: 1.2, peak: .22, atk: .02, dur: .09 });
  }
}

// Capitalism auction room (Kevin 2026-12-06): a crowd of people chatting in the background, and the gavel.
// babble(): lots of synthetic voices, each talking in little phrases of syllables (a buzzy voice through two vowel
// formants that jump around, a soft consonant at the start of some syllables), washed through a small room.
const VOWELS = [[730, 1090], [530, 1840], [270, 2290], [570, 840], [440, 1020], [300, 870], [660, 1720], [490, 1350]];
function room(a, o, secs = 1.4, wet = .5) {
  const n = Math.floor(a.sampleRate * secs), ir = a.createBuffer(2, n, a.sampleRate);
  for (let c = 0; c < 2; c++) { const d = ir.getChannelData(c); for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 3); }
  const cv = a.createConvolver(); cv.buffer = ir; const wg = a.createGain(); wg.gain.value = wet; cv.connect(wg); wg.connect(o);
  const dry = a.createGain(); dry.gain.value = 1 - wet * .5; dry.connect(o);
  const inp = a.createGain(); inp.connect(cv); inp.connect(dry); return inp;
}
function babble(a, o, t, len = 10, voices = 16, level = 1) {
  const bus = a.createGain(); bus.gain.value = 2.6 * level; const lp = filt(a, "lowpass", 2600, .5); bus.connect(lp); lp.connect(room(a, o, 1.3, .55));
  for (let v = 0; v < voices; v++) {
    const female = Math.random() < .45, base = female ? 175 + Math.random() * 60 : 95 + Math.random() * 45;
    const pan = a.createStereoPanner ? a.createStereoPanner() : null; const vg = a.createGain(); vg.gain.value = .35 + Math.random() * .65;
    if (pan) { pan.pan.value = Math.random() * 1.6 - .8; vg.connect(pan); pan.connect(bus); } else vg.connect(bus);
    let at = t + Math.random() * 1.2;
    while (at < t + len) {
      const syl = 2 + Math.floor(Math.random() * 7);
      for (let k = 0; k < syl && at < t + len; k++) {
        const d = .09 + Math.random() * .16, f0 = base * (1 + (Math.random() - .4) * .25), [F1, F2] = VOWELS[Math.floor(Math.random() * VOWELS.length)];
        const x = a.createOscillator(); x.type = "sawtooth"; x.frequency.setValueAtTime(f0, at); x.frequency.linearRampToValueAtTime(f0 * (.9 + Math.random() * .2), at + d);
        const g = a.createGain(); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(.05, at + .025); g.gain.setValueAtTime(.05, at + d * .6); g.gain.exponentialRampToValueAtTime(0.0001, at + d);
        [[F1, 6, 1], [F2, 9, .5]].forEach(([f, q, m]) => { const b = filt(a, "bandpass", f * (female ? 1.12 : 1), q); const bg = a.createGain(); bg.gain.value = m * 4; x.connect(b); b.connect(bg); bg.connect(g); });
        g.connect(vg); x.start(at); x.stop(at + d + .02);
        if (Math.random() < .45) burst(a, vg, Math.max(0, at - .01), { type: "bandpass", f: 2500 + Math.random() * 3000, q: 1.2, peak: .025, atk: .003, dur: .04 + Math.random() * .03 });
        at += d + Math.random() * .03;
      }
      at += .15 + Math.random() * (Math.random() < .3 ? 1.6 : .5);
    }
  }
  burst(a, bus, t, { type: "lowpass", f: 500, peak: .03, atk: .5, dur: len });
}
// one strike of a wooden gavel on its block: a hard click, the knock of the block and a short thud
function gavelHit(a, o, t, p = 1) {
  burst(a, o, t, { type: "highpass", f: 2200, peak: .55 * p, atk: .0008, dur: .025 });
  burst(a, o, t, { type: "bandpass", f: 1150, q: 5, peak: .9 * p, atk: .0008, dur: .11 });
  burst(a, o, t, { type: "bandpass", f: 520, q: 6, peak: .7 * p, atk: .001, dur: .16 });
  tone(a, o, t, { f: 170, f2: 85, peak: .55 * p, atk: .001, dur: .2 });
  tone(a, o, t, { type: "triangle", f: 760, f2: 700, peak: .12 * p, atk: .001, dur: .07 });
}
let CROWD = null;
/** Start the auction-room chatter (loops until the returned stop() is called). */
export function crowdStart(level = 1) {
  if (!soundOn()) return () => {}; const x = audioOut(); if (!x) return () => {};
  const a = x.a, g = a.createGain(); g.gain.setValueAtTime(0.0001, a.currentTime); g.gain.exponentialRampToValueAtTime(.9 * level, a.currentTime + 1.2); g.connect(x.out);
  let src = null, live = true;
  const go = (buf) => { if (!live) return; src = a.createBufferSource(); src.buffer = buf; src.loop = true; src.connect(g); src.start(); };
  if (CROWD && CROWD.sampleRate === a.sampleRate) go(CROWD);
  else {
    const L = 14, X = 2, sr = a.sampleRate, off = new OfflineAudioContext(2, Math.ceil(sr * (L + X)), sr);
    babble(off, off.destination, 0, L + X - .4, 18, 1);
    off.startRendering().then((r) => { // fold the tail over the head so the loop has no seam
      const n = Math.floor(sr * L), xn = Math.floor(sr * X), b = a.createBuffer(2, n, sr);
      for (let c = 0; c < 2; c++) { const s = r.getChannelData(c), d = b.getChannelData(c); for (let i = 0; i < n; i++) d[i] = s[i]; for (let i = 0; i < xn; i++) { const k = i / xn; d[i] = s[i] * k + s[n + i] * (1 - k); } }
      CROWD = b; go(b);
    });
  }
  return () => { live = false; const t = a.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(Math.max(g.gain.value, .0001), t); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.2); if (src) src.stop(t + 1.3); };
}

/* ---------- event page beds (Kevin 2026-12-07): each Capitalism event page loops its own background sound while it's
   open. Tax Haven = waves splashing, City Hall = a building site, Under Audit = people talking, Scandal = gasps,
   taxes = typewriters, Insider Tip = late-night noir. Each is rendered once into a 12s loop. ---------- */
function surf(a, o, t, dur, peak) { // one wave rolling in and breaking
  const s = noise(a), lp = filt(a, "lowpass", 300, .7); lp.frequency.setValueAtTime(300, t); lp.frequency.exponentialRampToValueAtTime(1800, t + dur * .45); lp.frequency.exponentialRampToValueAtTime(500, t + dur);
  s.connect(lp); lp.connect(gain(a, o, t, [[0, .0001], [dur * .45, peak], [dur * .6, peak * .6], [dur, .0001]])); s.start(t, Math.random()); s.stop(t + dur + .05);
  burst(a, o, t + dur * .42, { type: "highpass", f: 2500, peak: peak * .55, atk: .04, dur: dur * .4 }); // the hiss of the break
  for (let i = 0; i < 10; i++) { const at = t + dur * (.45 + Math.random() * .3), f = 1200 + Math.random() * 2400; tone(a, o, at, { f, f2: f * 1.5, peak: .012, atk: .002, dur: .05 }); } // spray droplets
}
function gull(a, o, t) { for (let k = 0; k < 3; k++) { const at = t + k * .22, x = tone(a, o, at, { type: "triangle", f: 1500, f2: 900, peak: .025, atk: .02, dur: .2 }); void x; } }
function clank(a, o, t, p = 1) { // a hammer on steel
  burst(a, o, t, { type: "highpass", f: 3000, peak: .3 * p, atk: .001, dur: .03 });
  [1830, 2710, 4100].forEach((f, i) => tone(a, o, t, { type: "triangle", f, peak: .07 * p / (i + 1), atk: .001, dur: .35 / (i + 1) }));
  tone(a, o, t, { f: 220, f2: 120, peak: .2 * p, atk: .001, dur: .12 });
}
function gasp(a, o, t, p = 1) { // a sharp intake of breath, "huh!"
  crowdVowel(a, o, t, { from: [320 + Math.random() * 80, 1500 + Math.random() * 300], to: [700, 1900], peak: .22 * p, atk: .04, dur: .45, breath: .9 });
}
function key(a, o, t, p = 1) { // a typewriter key
  burst(a, o, t, { type: "highpass", f: 3200, peak: .22 * p, atk: .0008, dur: .018 });
  burst(a, o, t, { type: "bandpass", f: 1400 + Math.random() * 400, q: 4, peak: .35 * p, atk: .001, dur: .06 });
  tone(a, o, t + .004, { f: 140, f2: 90, peak: .12 * p, atk: .001, dur: .05 });
}
const AMB = {
  haven(a, o, L) {
    for (let t = .2; t < L; t += 3.6 + Math.random() * 1.6) surf(a, o, t, 4.2 + Math.random() * 1.2, .35 + Math.random() * .2);
    burst(a, o, 0, { type: "bandpass", f: 900, q: .4, peak: .05, atk: 1, dur: L });
    gull(a, o, 2.4); gull(a, o, 8.1);
  },
  hall(a, o, L) {
    burst(a, o, 0, { type: "lowpass", f: 180, peak: .12, atk: 1, dur: L }); // site rumble
    for (let t = .5; t < L - 1; t += 2.2 + Math.random() * 2) { const n = 3 + Math.floor(Math.random() * 4); for (let k = 0; k < n; k++) clank(a, o, t + k * (.32 + Math.random() * .08), .6 + Math.random() * .5); }
    for (const t0 of [1.6, 7.2]) { for (let k = 0; k < 40; k++) burst(a, o, t0 + k * .04, { type: "bandpass", f: 700, q: 1, peak: .18, atk: .002, dur: .03 }); } // jackhammer
    for (const t0 of [4.2, 10]) { const x = a.createOscillator(); x.type = "sawtooth"; x.frequency.setValueAtTime(160, t0); x.frequency.linearRampToValueAtTime(260, t0 + .5); x.frequency.setValueAtTime(260, t0 + 1.4); x.frequency.linearRampToValueAtTime(150, t0 + 1.8);
      const b = filt(a, "bandpass", 1200, 2); x.connect(b); b.connect(gain(a, o, t0, [[0, .0001], [.2, .05], [1.6, .05], [1.9, .0001]])); x.start(t0); x.stop(t0 + 2); } // drill
    for (let k = 0; k < 6; k++) tone(a, o, 5.6 + k * .7, { type: "square", f: 1040, peak: .012, atk: .005, dur: .35 }); // reversing truck, far off
  },
  jail(a, o, L) {
    babble(a, o, 0, L, 10, .7);
    for (let t = 1; t < L; t += 2 + Math.random() * 3) burst(a, o, t, { type: "bandpass", f: 3500, q: .8, peak: .05, atk: .05, dur: .4 }); // pages turning
    for (const t of [5.5]) for (let k = 0; k < 2; k++) { tone(a, o, t + k * .5, { f: 1300, peak: .025, atk: .01, dur: .35 }); tone(a, o, t + k * .5, { f: 1650, peak: .02, atk: .01, dur: .35 }); } // a phone somewhere
  },
  scandal(a, o, L) {
    babble(a, o, 0, L, 14, .9);
    for (const t of [6.3, 9.8]) for (let k = 0; k < 3; k++) gasp(a, o, t + Math.random() * .2, .6);
    for (let k = 0; k < 5; k++) burst(a, o, 2.5 + k * 1.9, { type: "highpass", f: 4500, peak: .1, atk: .001, dur: .1 }); // camera flashes
  },
  tax(a, o, L) {
    babble(a, o, 0, L, 5, .35);
    let t = .3;
    while (t < L - .5) { const n = 6 + Math.floor(Math.random() * 18); for (let k = 0; k < n && t < L - .5; k++) { key(a, o, t, .6 + Math.random() * .5); t += .07 + Math.random() * .1; }
      if (Math.random() < .5) { bell(a, o, 2600, t + .1, .05, .9); burst(a, o, t + .35, { type: "bandpass", f: 900, f2: 2400, q: 1.5, peak: .12, atk: .05, dur: .45 }); t += 1; } else t += .4 + Math.random() * .8; }
  },
  tip(a, o, L) {
    burst(a, o, 0, { type: "highpass", f: 1800, peak: .04, atk: 1, dur: L }); // rain on the window
    const bass = [55, 61.7, 65.4, 73.4, 82.4, 73.4, 65.4, 61.7], beat = .6;
    for (let k = 0; k * beat < L - .3; k++) { const f = bass[k % bass.length]; tone(a, o, k * beat, { type: "triangle", f: f * 2, peak: .16, atk: .01, dur: .5 }); tone(a, o, k * beat, { f, peak: .12, atk: .01, dur: .55 });
      burst(a, o, k * beat + beat / 2, { type: "bandpass", f: 5000, q: .6, peak: .05, atk: .06, dur: .25 }); } // brush on the off-beat
    for (const t of [2.4, 7.2]) { const x = tone(a, o, t, { type: "sawtooth", f: 311.1, peak: .02, atk: .3, dur: 2.2 }); void x; tone(a, o, t, { type: "sine", f: 466.2, peak: .015, atk: .3, dur: 2.2 }); } // muted horn chord
  },
};
// played once as the page opens, on top of the loop (the loop's first seconds are a crossfade)
const INTRO = {
  scandal(a, o, t) { for (let k = 0; k < 7; k++) gasp(a, o, t + Math.random() * .25, .8 + Math.random() * .4); // the room gasps
    for (let k = 0; k < 5; k++) crowdVowel(a, o, t + .7 + Math.random() * .4, { from: [450, 850], to: [380, 720], peak: .09, atk: .15, dur: 1.4, breath: .2 }); }, // "ooooh"
  haven(a, o, t) { surf(a, o, t, 3.2, .45); },
  hall(a, o, t) { for (let k = 0; k < 3; k++) clank(a, o, t + k * .3, 1); },
};
const AMBUF = {};
function renderBed(kind, sr, L = 12, X = 2) {
  const off = new OfflineAudioContext(2, Math.ceil(sr * (L + X)), sr), g = off.createGain(); g.connect(off.destination);
  AMB[kind](off, g, L + X - .3);
  return off.startRendering().then((r) => { // fold the tail over the head so the loop has no seam
    const n = Math.floor(sr * L), xn = Math.floor(sr * X), out = { n, ch: [] };
    for (let c = 0; c < 2; c++) { const s = r.getChannelData(c), d = new Float32Array(n); for (let i = 0; i < n; i++) d[i] = s[i]; for (let i = 0; i < xn; i++) { const k = i / xn; d[i] = s[i] * k + s[n + i] * (1 - k); } out.ch.push(d); }
    return out;
  });
}
/** Raw 12s loop for an event bed (for previews and tests). Returns { n, ch: [Float32Array, Float32Array] }. */
export const renderAmb = (kind, sr = 44100) => (AMB[kind] ? renderBed(kind, sr) : Promise.resolve(null));
/** The intro one-shot rendered on its own (previews). */
export function renderIntro(kind, sr = 44100) { if (!INTRO[kind]) return Promise.resolve(null); const off = new OfflineAudioContext(2, sr * 3, sr), g = off.createGain(); g.gain.value = .8; g.connect(off.destination); INTRO[kind](off, g, .05); return off.startRendering().then((r) => ({ n: r.length, ch: [r.getChannelData(0), r.getChannelData(1)] })); }
/** Loop an event page's background sound until the returned stop() is called. Unknown kinds do nothing. */
export function ambStart(kind, level = 1) {
  if (!AMB[kind] || !soundOn()) return () => {}; const x = audioOut(); if (!x) return () => {};
  const a = x.a, g = a.createGain(); g.gain.setValueAtTime(0.0001, a.currentTime); g.gain.exponentialRampToValueAtTime(.8 * level, a.currentTime + .6); g.connect(x.out);
  let src = null, live = true;
  const go = (raw) => { if (!live) return; const b = a.createBuffer(2, raw.n, a.sampleRate); raw.ch.forEach((d, c) => b.getChannelData(c).set(d)); src = a.createBufferSource(); src.buffer = b; src.loop = true; src.connect(g); src.start(); };
  if (INTRO[kind]) INTRO[kind](a, g, a.currentTime + .05);
  const k = kind + a.sampleRate;
  (AMBUF[k] ||= renderBed(kind, a.sampleRate)).then(go);
  return () => { live = false; const t = a.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(Math.max(g.gain.value, .0001), t); g.gain.exponentialRampToValueAtTime(0.0001, t + .8); if (src) src.stop(t + .9); };
}

/* ---------- the sounds ---------- */
export const SOUNDS = {
  // BROADSIDE
  cannon: { game: "Broadside", label: "Cannon fires", len: 1.6, play(a, o, t) { boom(a, o, t, .8); burst(a, o, t + .02, { type: "highpass", f: 3000, peak: .25, dur: .25 }); burst(a, o, t + .15, { type: "bandpass", f: 500, q: .5, peak: .08, atk: .2, dur: 1.3 }); } },
  incoming: { game: "Broadside", vol: 4, label: "Shot whistles in", len: 1.2, play(a, o, t) { tone(a, o, t, { f: 2200, f2: 500, peak: .07, atk: .2, dur: 1.1 }); tone(a, o, t, { f: 2230, f2: 505, peak: .04, atk: .2, dur: 1.1 }); } },
  splash: { game: "Broadside", vol: 3.5, label: "Miss: splash", len: 1.6, play(a, o, t) { burst(a, o, t, { type: "bandpass", f: 2500, f2: 600, q: .7, peak: .5, atk: .01, dur: .9 }); burst(a, o, t, { f: 400, peak: .3, dur: .3 });
    for (let i = 0; i < 14; i++) { const at = t + .25 + Math.random() * .9, f = 900 + Math.random() * 1500; tone(a, o, at, { f, f2: f * 1.6, peak: .05, atk: .002, dur: .06 }); } } },
  hit: { game: "Broadside", label: "Hit: explosion", len: 2.6, play(a, o, t) { boom(a, o, t, 1.3); burst(a, o, t, { f: 6000, f2: 300, peak: .7, atk: .002, dur: 1.6 });
    for (let i = 0; i < 26; i++) { const at = t + .1 + Math.pow(Math.random(), 1.5) * 1.8; burst(a, o, at, { type: "highpass", f: 2000 + Math.random() * 3000, peak: .12 + Math.random() * .12, atk: .001, dur: .02 + Math.random() * .03 }); }
    boom(a, o, t + .45, .5); } },
  sunk: { game: "Broadside", label: "Ship sunk: groan and bubbles", len: 4.2, play(a, o, t) { boom(a, o, t, 1.2); burst(a, o, t, { f: 5000, f2: 200, peak: .5, dur: 1.4 });
    // the hull creaks and groans as it goes down
    const c = a.createOscillator(); c.type = "sawtooth"; c.frequency.setValueAtTime(95, t + .6); c.frequency.linearRampToValueAtTime(70, t + 1.4); c.frequency.linearRampToValueAtTime(88, t + 2); c.frequency.linearRampToValueAtTime(52, t + 3);
    const lf = filt(a, "lowpass", 600, 6); c.connect(lf); lf.connect(gain(a, o, t + .6, [[0, .0001], [.3, .12], [1.6, .08], [2.6, .0001]])); c.start(t + .6); c.stop(t + 3.4);
    for (let i = 0; i < 28; i++) { const at = t + 1.2 + Math.random() * 2.6, f = 250 + Math.random() * 500; tone(a, o, at, { f, f2: f * 2.2, peak: .07, atk: .004, dur: .08 + Math.random() * .06 }); } } },
  fleetWin: { game: "Broadside", label: "Whole fleet sunk: victory", len: 4.6, play(a, o, t) { [0, .25, .5].forEach((d) => boom(a, o, t + d, .7));
    const s = t + .9; brass(a, o, [392, 493.9, 587.3], s, .16); brass(a, o, [392, 493.9, 587.3], s + .2, .16); brass(a, o, [523.3, 659.3, 784, 1046.5], s + .4, 1.6, .09);
    applause(a, o, s + .4, 3.2, 1.4); cheers(a, o, s + .5, 5, 2.2); } },

  // MOTIVE
  dunDun: { game: "Motive", label: "Dun dun duuun", len: 3.6, play(a, o, t) { const n = [[293.7, 146.8], [311.1, 155.6], [261.6, 130.8]];
    brass(a, o, n[0], t, .38, .1, 1800); timpani(a, o, 73.4, t, .5); brass(a, o, n[1], t + .45, .38, .1, 1800); timpani(a, o, 77.8, t + .45, .5);
    brass(a, o, [...n[2], 207.7, 98], t + .95, 2.4, .09, 1500); timpani(a, o, 65.4, t + .95, .7); timpani(a, o, 65.4, t + 1.05, .35); burst(a, o, t + .95, { type: "highpass", f: 5000, peak: .12, dur: 2.2 }); } },
  gasp: { game: "Motive", vol: 1.8, label: "Crowd gasps", len: 1.6, play(a, o, t) { for (let i = 0; i < 9; i++) crowdVowel(a, o, t + Math.random() * .08, { from: [500 + Math.random() * 300, 1000 + Math.random() * 400], to: [900 + Math.random() * 200, 1700 + Math.random() * 300], peak: .14, atk: .04, dur: .45 + Math.random() * .3, breath: 1.2 });
    crowdVowel(a, o, t + .5, { from: [700, 1150], to: [450, 900], peak: .1, atk: .1, dur: 1, breath: .4 }); } },
  ooh: { game: "Motive", vol: 5, label: "Crowd \"ooooh\" (a card is shown)", len: 2, play(a, o, t) { for (let i = 0; i < 7; i++) crowdVowel(a, o, t + Math.random() * .15, { from: [380 + Math.random() * 60, 800], to: [450 + Math.random() * 60, 700], peak: .12, atk: .25, dur: 1.6, breath: .2 }); } },
  tension: { game: "Motive", vol: 4.5, label: "Tension (waiting for a card)", len: 4.2, play(a, o, t) { // tremolo low strings + a clock ticking
    const lf = filt(a, "lowpass", 900, 1); lf.connect(o); const trem = a.createGain(); trem.gain.value = .5; trem.connect(lf);
    const lfo = a.createOscillator(), lg = a.createGain(); lfo.frequency.value = 9; lg.gain.value = .5; lfo.connect(lg); lg.connect(trem.gain); lfo.start(t); lfo.stop(t + 4.2);
    [[73.4, 0], [77.8, 2]].forEach(([f, d]) => [-8, 8].forEach((dt) => tone(a, trem, t + d, { type: "sawtooth", f, peak: .09, atk: .4, dur: d ? 2.2 : 2.2, detune: dt })));
    for (let i = 0; i < 8; i++) burst(a, o, t + i * .5, { type: "bandpass", f: i % 2 ? 2600 : 3200, q: 8, peak: .35, atk: .001, dur: .04 }); } },
  cardShown: { game: "Motive", vol: 5, label: "Card slides across", len: 1, play(a, o, t) { burst(a, o, t, { type: "bandpass", f: 900, f2: 3500, q: 1.5, peak: .18, atk: .08, dur: .3 }); burst(a, o, t + .3, { type: "bandpass", f: 2400, q: 2, peak: .3, atk: .001, dur: .05 }); bell(a, o, 1568, t + .32, .05, .6); } },
  accuse: { game: "Motive", label: "Accusation: drum roll", len: 2.4, play(a, o, t) { for (let i = 0; i < 40; i++) burst(a, o, t + i * .05, { type: "bandpass", f: 200, q: .8, peak: .08 + i * .006, atk: .002, dur: .07 }); timpani(a, o, 65.4, t + 2, .8); } },
  solved: { game: "Motive", vol: 1.3, label: "Case solved", len: 4.2, play(a, o, t) { timpani(a, o, 65.4, t, .6); brass(a, o, [261.6, 329.6, 392], t, .3, .09); brass(a, o, [349.2, 440, 523.3], t + .32, .3, .09); brass(a, o, [392, 493.9, 587.3, 784], t + .64, 1.8, .1);
    bell(a, o, 1568, t + .64, .1, 2); applause(a, o, t + .6, 3, 1.2); cheers(a, o, t + .7, 4); } },
  wrongAccuse: { game: "Motive", vol: 2.5, label: "Wrong accusation", len: 2.6, play(a, o, t) { [[233.1, .0], [220, .35], [207.7, .7]].forEach(([f, d]) => brass(a, o, [f, f / 2], t + d, .32, .09, 1200)); const x = tone(a, o, t + 1.05, { type: "sawtooth", f: 196, peak: .09, atk: .03, dur: 1.4 });
    const v = a.createOscillator(), vg = a.createGain(); v.frequency.value = 6; vg.gain.value = 9; v.connect(vg); vg.connect(x.frequency); v.start(t + 1.05); v.stop(t + 2.5); crowdVowel(a, o, t + 1.2, { from: [750, 1150], to: [380, 820], peak: .1, atk: .15, dur: 1.3 }); } },

  // WORDSMITH
  tile: { game: "Wordsmith", vol: 3, label: "Tile placed", len: .5, play(a, o, t) { burst(a, o, t, { type: "bandpass", f: 2200, q: 3, peak: .6, atk: .001, dur: .05 }); tone(a, o, t, { f: 900, f2: 600, peak: .12, atk: .001, dur: .07 }); } },
  shuffle: { game: "Wordsmith", vol: 3, label: "Rack shuffled", len: 1, play(a, o, t) { for (let i = 0; i < 7; i++) burst(a, o, t + i * .07 + Math.random() * .03, { type: "bandpass", f: 1800 + Math.random() * 900, q: 3, peak: .35, atk: .001, dur: .045 }); } },
  word: { game: "Wordsmith", vol: 2.5, label: "Word played (small)", len: 1.6, play(a, o, t) { [784, 988, 1175].forEach((f, i) => bell(a, o, f, t + i * .08, .1, 1.1)); } },
  bigWord: { game: "Wordsmith", vol: 2, label: "Big word (30+): chime and applause", len: 3.4, play(a, o, t) { [784, 988, 1175, 1568, 1976].forEach((f, i) => bell(a, o, f, t + i * .07, .11, 1.4)); applause(a, o, t + .35, 2.6, 1); cheers(a, o, t + .5, 2, 1.4); } },
  bonus: { game: "Wordsmith", vol: 3, label: "Triple word sparkle", len: 1.4, play(a, o, t) { for (let i = 0; i < 10; i++) bell(a, o, 1568 * Math.pow(2, (i % 5) / 5), t + i * .045, .05, .5); burst(a, o, t, { type: "highpass", f: 7000, peak: .1, dur: 1 }); } },
  highScore: { game: "Wordsmith", vol: 2, label: "New high score: cheering crowd", len: 5, play(a, o, t) { for (let i = 0; i < 18; i++) burst(a, o, t + i * .045, { type: "bandpass", f: 220, q: .8, peak: .06 + i * .006, atk: .003, dur: .07 });
    const s = t + .9; brass(a, o, [392, 493.9, 587.3], s, .14); brass(a, o, [392, 493.9, 587.3], s + .18, .14); brass(a, o, [523.3, 659.3, 784, 1046.5], s + .36, 1.4, .09); burst(a, o, s + .36, { type: "highpass", f: 6000, peak: .14, dur: 2.2 });
    applause(a, o, s + .3, 3.6, 1.8); cheers(a, o, s + .35, 8, 2.8); } },
  // Capitalism
  capDice: { game: "Capitalism", vol: 3, label: "Dice rattle and roll", len: .8, play(a, o, t) { for (let i = 0; i < 8; i++) burst(a, o, t + i * .06 + Math.random() * .03, { type: "bandpass", f: 2600 + Math.random() * 1400, q: 4, peak: .45 - i * .04, atk: .001, dur: .04 }); } },
  // a wooden piece landing on a board: a hard click with a hollow body knock under it (Kevin)
  capStep: { game: "Capitalism", vol: 2.2, label: "Piece lands on the board", len: .2, play(a, o, t) { const v = .85 + Math.random() * .3;
    burst(a, o, t, { type: "bandpass", f: 2600 * v, q: 3, peak: .32, atk: .0008, dur: .028 }); burst(a, o, t, { type: "bandpass", f: 900 * v, q: 6, peak: .22, atk: .001, dur: .06 });
    tone(a, o, t, { type: "triangle", f: 210 * v, f2: 150 * v, peak: .16, atk: .001, dur: .09 }); } },
  capKaching: { game: "Capitalism", vol: 2.4, label: "Ka-ching (money in)", len: 1.4, play(a, o, t) { burst(a, o, t, { type: "bandpass", f: 1200, q: 2, peak: .5, atk: .001, dur: .08 }); bell(a, o, 2093, t + .09, .14, 1.2); bell(a, o, 2637, t + .14, .1, 1); } },
  capLaugh: { game: "Capitalism", vol: 1.8, label: "Evil laugh (passing Payday)", len: 2.8, play(a, o, t) { evilLaugh(a, o, t); } },
  capTicket: { game: "Capitalism", vol: 2.8, label: "Register ticket pops up (ka-ching)", len: 2, play(a, o, t) { burst(a, o, t, { type: "bandpass", f: 900, q: 3, peak: .6, atk: .001, dur: .05 }); burst(a, o, t + .05, { type: "bandpass", f: 2400, q: 4, peak: .45, atk: .001, dur: .04 }); tone(a, o, t, { type: "triangle", f: 160, f2: 480, peak: .12, atk: .01, dur: .2 }); bell(a, o, 2093, t + .16, .24, 1.8); bell(a, o, 2637, t + .16, .18, 1.6); bell(a, o, 3136, t + .2, .1, 1.3); } },
  capCoins: { game: "Capitalism", vol: 2.5, label: "Coins paid out", len: 1, play(a, o, t) { for (let i = 0; i < 6; i++) bell(a, o, 2400 + Math.random() * 1600, t + i * .07 + Math.random() * .03, .05, .3); } },
  capStamp: { game: "Capitalism", vol: 3, label: "Deed stamped (bought)", len: .7, play(a, o, t) { burst(a, o, t, { f: 300, peak: .7, atk: .001, dur: .18 }); burst(a, o, t, { type: "bandpass", f: 1800, q: 1.5, peak: .25, atk: .001, dur: .06 }); } },
  capGavel: { game: "Capitalism", vol: 2.5, label: "Auction gavel", len: .9, play(a, o, t) { [0, .22].forEach((d) => { burst(a, o, t + d, { type: "bandpass", f: 700, q: 2, peak: .7, atk: .001, dur: .1 }); tone(a, o, t + d, { f: 220, f2: 160, peak: .15, atk: .001, dur: .12 }); }); } },
  capBid: { game: "Capitalism", vol: 2.5, label: "Bid placed", len: .5, play(a, o, t) { bell(a, o, 1318.5, t, .1, .5); } },
  capCrowd: { game: "Capitalism", vol: 1, label: "Auction room chatter (loops in the game)", len: 8, play(a, o, t) { babble(a, o, t, 7.5, 18, 1); } },
  capHammer: { game: "Capitalism", vol: .75, label: "Gavel: bang, bang, BANG (sold)", len: 2.4, play(a, o, t) { gavelHit(a, o, t, .8); gavelHit(a, o, t + .45, .85); gavelHit(a, o, t + .95, 1.1); } },
  capSold: { game: "Capitalism", vol: 2.5, label: "Sold! (gavel + ka-ching)", len: 1.6, play(a, o, t) { burst(a, o, t, { type: "bandpass", f: 650, q: 2, peak: .9, atk: .001, dur: .14 }); bell(a, o, 2093, t + .2, .14, 1.2); bell(a, o, 2637, t + .26, .1, 1); } },
  capTower: { game: "Capitalism", vol: 2, label: "Tower built", len: 2, play(a, o, t) { brass(a, o, [392, 493.9, 587.3], t, .18); brass(a, o, [523.3, 659.3, 784], t + .2, 1.1, .09); } },
  capScandal: { game: "Capitalism", vol: 2.2, label: "Scandal: flashbulbs + sting", len: 2.2, play(a, o, t) { [0, .12, .3].forEach((d) => burst(a, o, t + d, { type: "highpass", f: 4000, peak: .35, atk: .001, dur: .12 })); brass(a, o, [233.1, 277.2, 329.6], t + .35, 1.2, .09, 1400); } },
  capTip: { game: "Capitalism", vol: 2.5, label: "Insider tip (whisper chime)", len: 1.2, play(a, o, t) { burst(a, o, t, { type: "bandpass", f: 5000, q: 1, peak: .12, atk: .1, dur: .5 }); bell(a, o, 1760, t + .2, .08, .9); bell(a, o, 2217, t + .32, .06, .8); } },
  capSiren: { game: "Capitalism", vol: 2, label: "Under audit siren", len: 2, play(a, o, t) { for (let i = 0; i < 3; i++) { tone(a, o, t + i * .6, { type: "triangle", f: 700, f2: 1050, peak: .09, atk: .02, dur: .3 }); tone(a, o, t + i * .6 + .3, { type: "triangle", f: 1050, f2: 700, peak: .09, atk: .02, dur: .3 }); } } },
  capBust: { game: "Capitalism", vol: 2.2, label: "Gone bust", len: 2.6, play(a, o, t) { [[233.1, 0], [220, .35], [207.7, .7], [196, 1.05]].forEach(([f, d]) => brass(a, o, [f, f / 2], t + d, d > 1 ? 1.2 : .3, .09, 1200)); } },
  capWin: { game: "Capitalism", vol: 1.6, label: "Richest tycoon wins", len: 4.4, play(a, o, t) { brass(a, o, [392, 493.9, 587.3], t, .14); brass(a, o, [392, 493.9, 587.3], t + .18, .14); brass(a, o, [523.3, 659.3, 784, 1046.5], t + .36, 1.6, .1); for (let i = 0; i < 14; i++) bell(a, o, 2000 + Math.random() * 2000, t + .4 + i * .09, .05, .4); applause(a, o, t + .4, 3.4, 1.4); cheers(a, o, t + .5, 6, 2.6); } },
  rfTick: { game: "Outrank", vol: 2.5, label: "Piece picked up", len: .3, play(a, o, t) { burst(a, o, t, { type: "bandpass", f: 2600, q: 4, peak: .35, atk: .001, dur: .04 }); } },
  rfStep: { game: "Outrank", vol: 2.5, label: "March: tile slides a square", len: .6, play(a, o, t) { burst(a, o, t, { type: "bandpass", f: 900, f2: 500, q: 1.2, peak: .3, atk: .02, dur: .25 }); burst(a, o, t + .26, { type: "bandpass", f: 1800, q: 3, peak: .4, atk: .001, dur: .05 }); } },
  rfGallop: { game: "Outrank", vol: 2.5, label: "Rider gallops", len: 1, play(a, o, t) { for (let i = 0; i < 6; i++) [0, .07, .14].forEach((d, k) => burst(a, o, t + i * .16 + d, { type: "bandpass", f: 700 + k * 150, q: 3, peak: .35, atk: .001, dur: .05 })); } },
  rfCharge: { game: "Outrank", vol: 2, label: "Attack: war horn", len: 1, play(a, o, t) { brass(a, o, [146.8, 220], t, .55, .1, 1400); } },
  rfReveal: { game: "Outrank", vol: 3, label: "Defender flips over", len: .6, play(a, o, t) { burst(a, o, t, { type: "bandpass", f: 1200, f2: 3500, q: 1.5, peak: .2, atk: .06, dur: .25 }); bell(a, o, 1318.5, t + .25, .06, .5); } },
  rfClash: { game: "Outrank", vol: 2.5, label: "Swords clash", len: 1.6, play(a, o, t) { [0, .18].forEach((d) => { burst(a, o, t + d, { type: "highpass", f: 3000, peak: .5, atk: .001, dur: .12 }); bell(a, o, 2793 + d * 400, t + d, .12, 1); bell(a, o, 3729, t + d + .01, .06, .8); }); timpani(a, o, 73.4, t + .4, .4); } },
  rfTrap: { game: "Outrank", label: "Trap springs", len: 2, play(a, o, t) { burst(a, o, t, { type: "bandpass", f: 1500, q: 2, peak: .7, atk: .001, dur: .08 }); boom(a, o, t + .05, .9); } },
  rfBanner: { game: "Outrank", vol: 1.8, label: "Banner captured: fanfare", len: 2.4, play(a, o, t) { brass(a, o, [392, 493.9, 587.3], t, .16); brass(a, o, [392, 493.9, 587.3], t + .2, .16); brass(a, o, [523.3, 659.3, 784], t + .4, 1.5, .1); } },
  rfVictory: { game: "Outrank", vol: 1.6, label: "Victory: drums, fanfare and cheers", len: 4.6, play(a, o, t) { [0, .25, .5].forEach((d) => timpani(a, o, 65.4, t + d, .5)); brass(a, o, [523.3, 659.3, 784, 1046.5], t + .75, 1.8, .1); applause(a, o, t + .8, 3.4, 1.2); cheers(a, o, t + .9, 5, 2.4); } },
};

/** Play a sound by name (respects the app's sound on/off). */
export function sfx(name) {
  if (!soundOn()) return; const x = audioOut(), s = SOUNDS[name]; if (!x || !s) return;
  const g = x.a.createGain(); g.gain.value = 0.8 * (s.vol || 1); g.connect(x.out); s.play(x.a, g, x.a.currentTime + 0.03);
}
