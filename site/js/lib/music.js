// Background music for a game (Kevin 2026-12-07: Capitalism plays "Smug Lounge"). The loops are original pieces made
// in code (games-room/capitalism/music/src in project files, rendered with the MIT-licensed FluidR3 soundfont), so
// they are safe to ship. Quiet, loops with no gap, follows the mute button, ducks under event-page sounds and
// stops when the game is left. Use: const stop = musicStart("capitalism"); ... stop();
import { audioOut, soundOn } from "./fx.js";

const TRACKS = {
  // len = the exact loop length in seconds (16 bars at 112 bpm), so encoder padding never adds a gap
  capitalism: { file: "audio/capitalism-smug-lounge", len: 64 * 60 / 112, vol: 0.55 },
};
const BUF = {};
let cur = null; // { a, g, src, level, live, key }

function load(key, a) {
  const t = TRACKS[key];
  const ext = new Audio().canPlayType('audio/ogg; codecs="vorbis"') ? "ogg" : "m4a";
  return (BUF[key + a.sampleRate] ||= fetch(`/${t.file}.${ext}`).then((r) => r.arrayBuffer()).then((d) => a.decodeAudioData(d)).catch(() => null));
}
function ramp(g, a, to, s) { const t = a.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(Math.max(g.gain.value, .0001), t); g.gain.exponentialRampToValueAtTime(Math.max(to, .0001), t + s); }
function target() { return cur ? TRACKS[cur.key].vol * cur.level * (cur.duck ? .3 : 1) : 0; }
function begin() {
  if (!cur || cur.src || !soundOn()) return; const x = audioOut(); if (!x) return;
  const a = x.a, me = cur;
  if (!me.g) { me.g = a.createGain(); me.g.gain.value = .0001; me.g.connect(x.out); }
  me.a = a; me.src = "loading";
  load(me.key, a).then((buf) => {
    if (cur !== me || !buf) { if (cur === me) me.src = null; return; }
    const s = a.createBufferSource(); s.buffer = buf; s.loop = true; s.loopStart = 0; s.loopEnd = Math.min(TRACKS[me.key].len, buf.duration);
    s.connect(me.g); s.start(); me.src = s; ramp(me.g, a, target(), 2);
  });
}
function halt(fade = 1.2) {
  if (!cur || !cur.src) return; const { a, g, src } = cur; cur.src = null;
  if (src !== "loading") { ramp(g, a, .0001, fade); src.stop(a.currentTime + fade + .1); }
}

/** Start a game's music (does nothing for unknown games). Returns stop(). */
export function musicStart(key, level = 1) {
  if (!TRACKS[key]) return () => {};
  if (cur && cur.key === key) return stop;
  stop(); cur = { key, level, duck: false, src: null, g: null };
  begin(); return stop;
}
/** Turn the music down (true) while a page plays its own background sound, then back up (false). */
export function musicDuck(on) { if (!cur || cur.duck === on) return; cur.duck = on; if (cur.g && cur.src && cur.src !== "loading") ramp(cur.g, cur.a, target(), .8); }
function stop() { halt(); cur = null; }

window.addEventListener("gamesroom:sound", () => { if (!cur) return; if (soundOn()) begin(); else halt(.3); });
window.addEventListener("gamesroom:leave", () => stop());
// Browsers only allow sound after a tap: start it on the first one if it was asked for before that.
for (const ev of ["pointerdown", "keydown"]) window.addEventListener(ev, () => setTimeout(begin, 0), { capture: true });
