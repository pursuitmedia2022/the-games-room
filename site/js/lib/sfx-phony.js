// Sound effects for Phony (Party hub): a sly pizzicato for the secret deal, a soft bell for each clue turn,
// chip clicks for votes, a drum roll for the reveal, a game-show sting when the Phony is caught and a sneaky
// trombone slide when they get away. Web Audio only, no sound files.  Use: sfx("caught")
import { audioOut, soundOn } from "./fx.js";

let NB = null;
function noise(a) {
  if (!NB || NB.sampleRate !== a.sampleRate) { const n = a.sampleRate * 2; NB = a.createBuffer(1, n, a.sampleRate); const d = NB.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; }
  const s = a.createBufferSource(); s.buffer = NB; s.loop = true; return s;
}
const ramp = (p, t, pts) => { p.setValueAtTime(pts[0][1], t); for (const [dt, v] of pts.slice(1)) p.exponentialRampToValueAtTime(Math.max(v, 0.0001), t + dt); };
function gain(a, o, t, pts) { const g = a.createGain(); ramp(g.gain, t, pts); g.connect(o); return g; }
function filt(a, type, f, q = 1) { const b = a.createBiquadFilter(); b.type = type; b.frequency.value = f; b.Q.value = q; return b; }
function burst(a, o, t, { type = "lowpass", f = 800, f2 = null, q = 0.7, peak = 0.5, atk = 0.005, dur = 0.6 } = {}) {
  const s = noise(a), b = filt(a, type, f, q); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + dur);
  const g = gain(a, o, t, [[0, 0.0001], [atk, peak], [dur, 0.0001]]);
  s.connect(b); b.connect(g); s.start(t, Math.random()); s.stop(t + dur + 0.05);
}
function tone(a, o, t, { type = "sine", f = 440, f2 = null, peak = 0.2, atk = 0.01, dur = 0.5, detune = 0 } = {}) {
  const x = a.createOscillator(); x.type = type; x.frequency.setValueAtTime(f, t); x.detune.value = detune;
  if (f2) x.frequency.exponentialRampToValueAtTime(f2, t + dur);
  x.connect(gain(a, o, t, [[0, 0.0001], [atk, peak], [dur, 0.0001]])); x.start(t); x.stop(t + dur + 0.05); return x;
}
function bell(a, o, f, t, peak = 0.12, dur = 1.2) { [[1, 1], [2.76, .4], [5.4, .18]].forEach(([m, v]) => tone(a, o, t, { f: f * m, peak: peak * v, atk: 0.003, dur: dur / Math.sqrt(m) })); }
function pluck(a, o, f, t, peak = .25) { const b = filt(a, "lowpass", 2400, 1); b.frequency.setValueAtTime(2400, t); b.frequency.exponentialRampToValueAtTime(500, t + .2); b.connect(o); tone(a, b, t, { type: "triangle", f, peak, atk: .004, dur: .32 }); tone(a, b, t, { type: "sawtooth", f, peak: peak * .2, atk: .003, dur: .12 }); }
function brass(a, o, notes, t, dur, peak = 0.08) {
  const b = filt(a, "lowpass", 400, 2); b.frequency.setValueAtTime(400, t); b.frequency.exponentialRampToValueAtTime(2600, t + 0.07); b.frequency.exponentialRampToValueAtTime(1200, t + dur); b.connect(o);
  for (const n of notes) for (const d of [-7, 7]) tone(a, b, t, { type: "sawtooth", f: n, peak, atk: 0.025, dur, detune: d });
}
function chip(a, o, t, peak = .3) { burst(a, o, t, { type: "bandpass", f: 2400 + Math.random() * 600, q: 3, peak, atk: .001, dur: .05 }); tone(a, o, t, { f: 1900 + Math.random() * 300, peak: peak * .25, atk: .001, dur: .06 }); }
function applause(a, o, t, len = 2.2) { burst(a, o, t, { type: "bandpass", f: 1700, q: .6, peak: 0.08, atk: 0.25, dur: len }); for (let i = 0; i < 140; i++) burst(a, o, t + Math.pow(Math.random(), 1.3) * len * .85, { type: "bandpass", f: 900 + Math.random() * 2600, q: 1.4, peak: 0.06 + Math.random() * .08, atk: 0.002, dur: 0.05 }); }

export const SOUNDS = {
  deal: { label: "Secret words dealt (sly pizzicato)", len: 2, play(a, o, t) { [[196, 0], [233.1, .18], [261.6, .36], [277.2, .54], [293.7, .9]].forEach(([f, d]) => pluck(a, o, f, t + d)); burst(a, o, t + .9, { type: "bandpass", f: 1400, f2: 3000, q: .8, peak: .12, atk: .05, dur: .3 }); } },
  turn: { label: "Next player's clue (soft bell)", vol: 1.2, len: 1.2, play(a, o, t) { bell(a, o, 1046.5, t, .1, 1); bell(a, o, 1568, t + .09, .06, .9); } },
  done: { label: "Clue given (chip)", vol: 4, len: .4, play(a, o, t) { chip(a, o, t); } },
  talk: { label: "Talk it over (tick-tock)", vol: 3, len: 1.6, play(a, o, t) { for (let i = 0; i < 4; i++) burst(a, o, t + i * .4, { type: "bandpass", f: i % 2 ? 1800 : 2400, q: 6, peak: .3, atk: .001, dur: .04 }); } },
  vote: { label: "Vote locked in (chip on felt)", vol: 6, len: .5, play(a, o, t) { chip(a, o, t); chip(a, o, t + .07, .2); } },
  drum: { label: "Drum roll before the reveal", vol: 1.4, len: 2.2, play(a, o, t) { for (let i = 0; i < 34; i++) burst(a, o, t + i * .05, { type: "bandpass", f: 260, q: .9, peak: .05 + i * .004, atk: .002, dur: .06 }); burst(a, o, t + 1.75, { type: "highpass", f: 5000, peak: .28, atk: .002, dur: .9 }); tone(a, o, t + 1.75, { f: 110, f2: 45, peak: .7, atk: .004, dur: .5 }); } },
  caught: { label: "Phony caught (game-show sting + applause)", vol: 1.2, len: 3.4, play(a, o, t) { brass(a, o, [392, 493.9, 587.3], t, .14, .08); brass(a, o, [523.3, 659.3, 784, 1046.5], t + .18, 1.3, .085); tone(a, o, t + .18, { f: 130.8, peak: .4, atk: .005, dur: 1 }); applause(a, o, t + .3, 2.6); } },
  escaped: { label: "Phony got away (sneaky trombone)", vol: 3, len: 2.6, play(a, o, t) {
    [[220, 0, .25], [207.7, .3, .25], [196, .6, .25], [146.8, 1, 1.2]].forEach(([f, d, l]) => { const b = filt(a, "lowpass", 600, 5); b.connect(o); b.frequency.setValueAtTime(450, t + d); b.frequency.linearRampToValueAtTime(1300, t + d + l * .4); b.frequency.linearRampToValueAtTime(500, t + d + l);
      tone(a, b, t + d, { type: "sawtooth", f, f2: d === 1 ? f * .9 : null, peak: .15, atk: .03, dur: l }); }); } },
  wrong: { label: "Wrong person accused (buzzer)", vol: 2, len: 1, play(a, o, t) { tone(a, o, t, { type: "square", f: 110, peak: .12, atk: .01, dur: .7 }); tone(a, o, t, { type: "square", f: 116, peak: .1, atk: .01, dur: .7 }); } },
  steal: { label: "Phony guesses the word (whoosh + ding)", vol: 1.5, len: 1.8, play(a, o, t) { burst(a, o, t, { type: "bandpass", f: 600, f2: 4000, q: 1, peak: .18, atk: .2, dur: .4 }); bell(a, o, 1318.5, t + .4, .14, 1.4); bell(a, o, 1760, t + .52, .1, 1.3); } },
};

export function sfx(name) {
  if (!soundOn()) return; const x = audioOut(), s = SOUNDS[name]; if (!x || !s) return;
  const g = x.a.createGain(); g.gain.value = 0.8 * (s.vol || 1); g.connect(x.out); s.play(x.a, g, x.a.currentTime + 0.03);
}
