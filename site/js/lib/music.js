// Background music for a game (Kevin 2026-12-07: Capitalism plays "Smug Lounge", and each event page has its own
// tune). The loops are original pieces made in code (games-room/capitalism/music/src in project files, rendered with
// the MIT-licensed FluidR3 soundfont), so they are safe to ship. Quiet, loop with no gap, follow the mute button,
// and stop when the game is left.
//   const stop = musicStart("capitalism"); ... stop();   the game's main loop
//   const done = pageMusic("haven"); ... done();         a page's own tune: the main loop drops back while it plays
import { audioOut, soundOn } from "./fx.js";

// Kevin 2026-12-07: 5% quieter (.55 -> .52, pages .6 -> .57); 2026-12-08: another 10% (Smug Lounge .47, pages .51)
// len = the exact loop length in seconds (beats * 60 / bpm), so encoder padding never adds a gap
const T = (file, beats, bpm, vol = .51) => ({ file: "audio/" + file, len: beats * 60 / bpm, vol });
const TRACKS = {
  // Kevin 2026-12-09: Smug Lounge also plays under the menus and lobbies, and both a little quieter (.47 -> .40), then again (.33), and again (.26), then halved (.13): Kevin heard no change from the small steps
  capitalism: T("capitalism-smug-lounge", 64, 112, .13),
  menu: T("capitalism-smug-lounge", 64, 112, .13),
  // LAST CARD! (Kevin 2026-12-13): Funky Felony, mastered to the same loudness as Smug Lounge and played at the same level
  lastcard: T("lc-funky-felony", 64, 104, .13),
  // Capitalism event pages
  haven: T("cap-tax-haven-calypso", 32, 118), hall: T("cap-bribe-city-hall-march", 32, 108),
  audit: T("cap-under-audit-noir", 32, 80), payday: T("cap-payday-game-show", 32, 150),
  stealth: T("cap-stealth-tax-tiptoe", 32, 112), divorce: T("cap-divorce-settlement-soap", 32, 64),
  gazette: T("cap-scandal-gazette-newsreel", 32, 132), tip: T("cap-insider-tip-spy", 32, 132),
  oil: T("cap-big-oil-hoedown", 32, 124), tobacco: T("cap-big-tobacco-cool-jazz", 32, 96),
  pharma: T("cap-big-pharma-ask-your-doctor", 32, 104), tech: T("cap-big-tech-keynote", 32, 118),
  bust: T("cap-bust-funeral-trombone", 16, 60), bidding: T("cap-bidding-war-tango", 32, 116),
  trade: T("cap-trade-offer-minuet", 24, 116),
};
const BUF = {};
let cur = null;  // the main loop: { key, level, duck, g, a, src }
let page = null; // the page tune playing now (same shape)
let menu = null; // the menu lounge music (home, hubs, game lobbies), kept apart from a game's own music

const RAW = {}; // the downloaded files, shared by tracks that use the same one
const EXT = new Audio().canPlayType('audio/ogg; codecs="vorbis"') ? "ogg" : "m4a";
const bytes = (key) => (RAW[TRACKS[key].file] ||= fetch(`/${TRACKS[key].file}.${EXT}`).then((r) => r.arrayBuffer()).catch(() => null));
function load(key, a) {
  return (BUF[TRACKS[key].file + a.sampleRate] ||= bytes(key).then((d) => d && a.decodeAudioData(d.slice(0))).catch(() => null));
}
// Kevin 2026-12-09: the menu music starts with the app, so download it straight away rather than on the first menu.
bytes("menu");
function ramp(g, a, to, s) { const t = a.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(Math.max(g.gain.value, .0001), t); g.gain.exponentialRampToValueAtTime(Math.max(to, .0001), t + s); }
function level(p) {
  if (!p) return 0; let v = TRACKS[p.key].vol * p.level;
  if (p === menu) return v;
  if (p === cur) { if (page) v *= .12; else if (p.duck) v *= .3; }
  return v;
}
function begin(p, fadeIn = 2) {
  if (!p || p.src || !soundOn()) return; const x = audioOut(); if (!x) return;
  const a = x.a;
  if (!p.g) { p.g = a.createGain(); p.g.gain.value = .0001; p.g.connect(x.out); }
  p.a = a; p.src = "loading"; const tok = p.tok = {};
  load(p.key, a).then((buf) => {
    if (p.tok !== tok) return; // halted (mute, or left) while it was loading
    if (p.dead || !buf || !soundOn()) { p.src = null; return; }
    const s = a.createBufferSource(); s.buffer = buf; s.loop = true; s.loopStart = 0; s.loopEnd = Math.min(TRACKS[p.key].len, buf.duration);
    s.connect(p.g); s.start(); p.src = s; ramp(p.g, a, level(p), fadeIn);
  });
}
function halt(p, fade = 1.2) {
  if (!p || !p.src) return; const { a, g, src } = p; p.src = null; p.tok = null;
  if (src !== "loading") { ramp(g, a, .0001, fade); src.stop(a.currentTime + fade + .1); }
}
function relevel(p, s = .8) { if (p && p.g && p.src && p.src !== "loading") ramp(p.g, p.a, level(p), s); }

/** Start a game's main music (does nothing for unknown games). Returns stop(). */
export function musicStart(key, lvl = 1) {
  if (!TRACKS[key]) return () => {};
  if (cur && cur.key === key) return stop;
  stop(); cur = { key, level: lvl, duck: false, src: null, g: null };
  begin(cur); return stop;
}
/** Turn the main music down (true) while a page plays its own background sound, then back up (false). */
export function musicDuck(on) { if (!cur || cur.duck === on) return; cur.duck = on; relevel(cur); }
/** Play a page's own tune over the main music (which drops right back). A new page tune replaces the last one.
 *  Returns done(): fades the tune out and brings the main music back (does nothing if another tune took over). */
export function pageMusic(key, lvl = 1) {
  if (!TRACKS[key]) return () => {};
  if (page) { page.dead = true; halt(page, .5); }
  const me = page = { key, level: lvl, src: null, g: null };
  begin(me, .4); relevel(cur, .5);
  return () => { if (page !== me) return; me.dead = true; halt(me, .7); page = null; relevel(cur, 1.2); };
}
/** The lounge music under the menus and game lobbies (Kevin 2026-12-09, replaced the casino-floor sounds).
 *  menuMusic(true) on a menu or lobby, menuMusic(false) once play starts. */
export function menuMusic(want) {
  if (want === !!menu) return;
  if (want) { menu = { key: "menu", level: 1, src: null, g: null }; begin(menu, 1.2); }
  else { menu.dead = true; halt(menu, 1); menu = null; }
}
function stop() { if (page) { page.dead = true; halt(page, .5); page = null; } if (cur) { cur.dead = true; halt(cur); } cur = null; }

window.addEventListener("gamesroom:sound", () => {
  for (const p of [cur, page, menu]) { if (!p) continue; if (soundOn()) begin(p); else halt(p, .3); }
});
window.addEventListener("gamesroom:leave", () => stop());
// Browsers only allow sound after a tap: start it on the first one if it was asked for before that.
for (const ev of ["pointerdown", "keydown"]) window.addEventListener(ev, () => setTimeout(() => { begin(cur); begin(page, .4); begin(menu, 1.2); }, 0), { capture: true });
