// The app's recorded sound effects: site/audio/s/<id>.ogg|.m4a, picked by Kevin 2026-12-24 (made with ElevenLabs; what each
// one is, where it plays and how the files are built: tools/sounds/). On the TV use play(id) / loop(id) from fx.js, which
// follow the mute button; phones use feel (phone/kit.js). No imports here, so both can share it.
const EXT = typeof Audio !== "undefined" && new Audio().canPlayType('audio/ogg; codecs="vorbis"') ? "ogg" : "m4a";

// Every file is mastered to about the same loudness; this is how loud each one plays in the app.
export const VOL = {
  // right answers
  right: .83, jackpot: .7, register: 1, fireworks: 1, bulbs: .77, horn: .5, harp: .6, neon: .6, choir: .7, applause: .7, perfect: .85,
  // wrong answers
  buzzer: .8, wrong: .6, foghorn: .75, glass: .7, trapdoor: .8, power: .8, klaxon: .45, splat: .7, boing: .6, wax: 1, lights: 1, film: 1, awww: .6, timeup: .8,
  // the answer scenes' own (answers.js): a Vegas band, a disco beat, a flapping of wings
  "as-band": 1, "as-disco": 1, "as-pigeon": 1,
  // crashes, bangs and splashes any game can use
  "m-rocket": .9, "m-strike": .9, "m-dunk": .9, "m-vault": .85, "m-smash": 1, "m-piano": 1, "m-wreck": 1, "m-kaboom": 1, "m-flush": .9, "m-glug": .9,
  // menus, lobbies, timers and endings
  hover: .13, click: .3, dealt: .25, curtain: .22, finale: .87, coins: .3, join: .4, start: .5, climb: .25, clock: .35,
  // a menu section opening, as its logo comes up on the curtains (Kevin picked these 2026-12-29; made in project files sounds/menu-sections/)
  "sec-trivia": .5, "sec-board": .55, "sec-cards": .55, "sec-drinking": .5,
  // the jazz band in the chess defeat scenes (tools/sounds/chessjazz.py)
  "jz-p": .8, "jz-r": .8, "jz-n": .8, "jz-b": .8, "jz-q": .8, "jz-k": .8, "jz-p2": .8, "jz-p3": .8, "jz-r2": .8, "jz-r3": .8, "jz-n2": .8, "jz-n3": .8, "jz-b2": .8, "jz-b3": .8, "jz-q2": .8, "jz-q3": .8, "jz-k2": .8, "jz-k3": .8,
  // the hotel scenes in Final Reel (tools/sounds/finalhotel.py)
  "ho-pigeon": .8, "ho-shower": .8, "ho-shark": .8, "ho-moon": .8, "ho-stairs": .8, "ho-dog": .8, "ho-door": .8, "ho-twins": .8, "ho-saucer": .8, "ho-clock": .8, "ho-heist": .8, "ho-rain": .8, "ho-boiler": .8, "ho-duel": .8, "ho-pearl": .8,
  // phones
  tick: .3, press: .5, lockin: .9, swipe: .35, turn: .6, phonewrong: .4,
  // Broadside
  cannon: 1, incoming: .8, splash: .8, boom: 1, sunk: 1, slap: 1,
  "mum-dregs": .6, "mum-wigglesworth": .6, "mum-gouda": .6, "mum-baguette": .6, "mum-buck": .6, "mum-churro": .6, "mum-olga": .6, "mum-fondue": .6,
  // drama
  dun: 1, vacuum: .8, gasp: .83, ooh: .79, tension: .67, slide: .77, drum: 1, solved: 1,
  // Wordsmith
  tile: .8, shuffletiles: .55, word: .8, bonus: .7,
  // Capitalism
  dice: .7, step: .4, coinstep: .4, laugh: 1, paid: .5, stamp: .7, gavel: .6, hammer: .7, crowd: .37, tower: .78, scandal: .9, tip: .65, siren: .4, bust: .77, tycoon: .89,
  haven: .7, hall: .3, jail: .25, press2: .38, typing: .47, rain: .34, wads: .7, goldbar: .7, paddleup: .7, jewel: .55, bubbly: .8, ringbox: .8,
  // Outrank
  march: .3, gallop: .6, warhorn: .65, clash: 1, trap: 1, banner: .8, victory: 1,
  // The Inside Job
  role: 1, snap: 1, ripple: 1, envelope: 1, burn: 1, tape: 1, heart: .9, chaos: 1, ledger: 1, ride: .95, family: 1, rats: 1,
  // Phony
  sly: .55, bell: .55, metronome: .5, caught: 1, getaway: .8, steal: .7,
  // Last Card!, big on purpose
  "lc-deal": .9, "lc-card": .7, "lc-draw": .8, "lc-pow": 1, "lc-biff": 1, "lc-kaboom": 1, "lc-block": 1, "lc-boomerang": 1, "lc-wild": 1, "lc-swap": 1, "lc-last": 1, "lc-busted": 1, "lc-win": 1,
  // a ball in the cup (The Parents Are Away), and the cage in The Last Million's film (tools/sounds/shortintros.py)
  ball: .75, cage: .35,
  // Take Me to Your Letter: the saucer, the beam, Super Cow, and what people say on the way up
  "ly-arrive": .5, "ly-beam": .6, "ly-moo": .9, "ly-strain": .6, "ly-oven": 1, "ly-dunny": 1, "ly-cowover": 1, "ly-lunch": 1, "ly-taste": 1, "ly-eww": 1,
  // Uphill Battle's cut scenes (lib/slopechat.js), under the music
  "ub-tent": .6, "ub-sled": .7, "ub-bridge": .65, "ub-spring": .6, "ub-car": .6, "ub-loo": .65,
  // the casino and board tables
  chips: 1, rake: 1, riffle: .7, roulette: .8, reels: .5, reelstop: .5, cup: .7, checker: .6, chess: .5, capture: 1, fall: .8,
  // the fox in Don't Count Your Chickens
  "fox-welcome": .95, "fox-goose": .95, "fox-million": .95, "fox-dollar": .95, "fox-two": .95, "fox-wallet": .95, "fox-face": .95, "fox-cash": .95, "fox-mother": .95, "fox-hens": .95, "fox-final": .95, "fox-tail": .95, "fox-peanuts": .95, "fox-sold": .95, "fox-nobody": .95,
  // Mischief in Colour: a flower opening, wings, a moth, a wave, the wind, the harp, and the note under every hop (Kevin 2027-01-03; project files concepts/art-nouveau/race-home/leadlight/pouring/src/sounds/)
  "mc-bloom": .9, "mc-wings": 1, "mc-moth": 1, "mc-wave": .45, "mc-gust": .5, "mc-harp": .6, "mc-ting": 1,
  // Gerald the crocodile (Double Bill)
  "g-lurk": .9, "g-erupt": .9, "g-crunch": 1, "g-munch": .9, "g-swallow": .9, "g-burp": .9, "g-kapop": 1,
};
// Rex Sparkle's lines in Live at Eight (lib/rex.js): how many of each kind
for (const [kind, n] of Object.entries({ hello: 5, meet: 5, round2: 4, round3: 4, ask: 10, hurry: 5, fall: 13, falls: 5, late: 4, jam: 4, safe: 6, splat: 6, won: 4, shared: 3, quiet: 2, ad: 8 })) for (let i = 1; i <= n; i++) VOL[`rex-${kind}-${i}`] = .8;
// Dickie Velour's lines in Rich Pickings (data/bumslines.js), as many of each kind as there are recordings
for (const [kind, n] of Object.entries({ hello: 3, again: 2, one: 2, two: 2, right: 8, big: 3, wrong: 9, slow: 3, nobody: 3, lead: 3, minus: 3, hurry: 3, double: 1, bell: 1, last: 2, bet: 1, reveal: 1, win: 2, draw: 1, tour: 5 })) for (let i = 1; i <= n; i++) VOL[`dickie-${kind}-${i}`] = .9;

/** Turn a downloaded sound into one that can be played. Unpacked sound is big (a minute is 23 MB), so a TV, which has little memory
 *  to spare, unpacks it at 32 kHz instead of 48: a third less, and no difference you can hear from the sofa. */
const TV = typeof document !== "undefined" && document.documentElement.classList.contains("tv");
export const unpack = (a, data) => (TV ? new (window.OfflineAudioContext || window.webkitOfflineAudioContext)(2, 1, 32000) : a).decodeAudioData(data);

const RAW = {}, BUF = {};
// Unpacked effects are kept for the next time, up to this much; then the ones not heard for longest go (they unpack again in a moment).
const ROOM = TV ? 10e6 : 40e6, size = new Map(); // key -> bytes, the most recently played last
function touch(key, b) {
  size.delete(key); size.set(key, b.length * b.numberOfChannels * 4);
  let sum = 0; for (const n of size.values()) sum += n;
  for (const [k, n] of size) { if (sum <= ROOM || k === key) break; sum -= n; size.delete(k); delete BUF[k]; }
}
const raw = (id) => (RAW[id] ||= fetch(`/audio/s/${id}.${EXT}`).then((r) => (r.ok ? r.arrayBuffer() : null)).catch(() => { delete RAW[id]; return null; }));
const decoded = (a, id) => {
  const key = id + a.sampleRate;
  return (BUF[key] ||= raw(id).then((d) => d && unpack(a, d.slice(0))).catch(() => null)).then((b) => { if (b) touch(key, b); else delete BUF[key]; return b; });
};

/** Download sounds ahead of time, a few at a time, so the first play is instant. */
export async function preload(ids) {
  const q = ids.filter((id) => !RAW[id]);
  await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) await raw(q.shift()); }));
}

const LATE = 0.6; // a sound that is still downloading this long after its moment is skipped
/** Play one sound. delay: seconds from now; vol: times its normal level; rate: speed (1 = as recorded). Returns stop(). */
export function playOn(a, out, id, { vol = 1, delay = 0, rate = 1 } = {}) {
  const at = a.currentTime + delay; let src = null, g = null, dead = false;
  decoded(a, id).then((b) => {
    if (!b || dead || a.currentTime > at + LATE) return;
    src = a.createBufferSource(); g = a.createGain(); src.buffer = b; src.playbackRate.value = rate; g.gain.value = (VOL[id] ?? .6) * vol;
    src.connect(g); g.connect(out); src.start(Math.max(at, a.currentTime));
  });
  return () => { dead = true; if (src) { const t = a.currentTime; g.gain.setTargetAtTime(0, t, .05); try { src.stop(t + .3); } catch { /* already over */ } } };
}
// A captain's mumble is one long take with many places to start: where each burst of talk begins (seconds), and the length.
const MUMBLE = {
  "mum-dregs": [10.36, 0, 2.913, 3.255, 4.758, 6.811], "mum-wigglesworth": [9.64, 0, 1.483, 2.425, 2.868, 3.681, 4.413, 4.566, 6.579],
  "mum-gouda": [10.24, 0, 1.733, 2.225, 2.818, 4.731, 4.913, 7.076], "mum-baguette": [8.68, 0, .903, 2.505, 2.748, 3.581, 3.693, 4.826],
  "mum-buck": [7.3, 0, .523, 2.635, 3.278, 4.831], "mum-churro": [9.68, 0, 3.243, 4.615, 4.838, 6.621],
  "mum-olga": [8.25, 0, .633, 2.125, 2.558, 3.791, 4.793, 5.416, 5.689], "mum-fondue": [11.55, 0, 1.243, 2.018, 2.803, 3.806, 4.269, 5.401, 5.844, 6.957, 7.672, 8.345, 8.887] };
/** Mumble for ms while words come up, from a different place each time. delay: ms from now. Returns stop(). */
export function mumbleOn(a, out, id, ms, delay = 0) {
  const from = a.currentTime + delay / 1000; let src = null, g = null, dead = false;
  decoded(a, id).then((b) => {
    const at = Math.max(from, a.currentTime), end = from + ms / 1000; if (!b || dead || end - at < .3) return;
    const [len, ...starts] = MUMBLE[id], fit = starts.filter((s) => s + ms / 1000 < len);
    src = a.createBufferSource(); g = a.createGain(); src.buffer = b; src.playbackRate.value = .97 + Math.random() * .06; src.connect(g); g.connect(out);
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(VOL[id], at + .03); g.gain.setValueAtTime(VOL[id], end - .1); g.gain.linearRampToValueAtTime(0, end);
    src.start(at, fit[Math.floor(Math.random() * fit.length)] || 0); src.stop(end + .05);
  });
  return () => { if (dead) return; dead = true; if (src) { const t = a.currentTime; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, .03); try { src.stop(t + .2); } catch { /* already over */ } } };
}
/** Loop a background sound, fading in over `fade` seconds. Returns stop(fadeOut). */
export function loopOn(a, out, id, { vol = 1, fade = .8 } = {}) {
  let src = null, dead = false; const g = a.createGain(); g.gain.value = 0; g.connect(out);
  decoded(a, id).then((b) => {
    if (!b || dead) return;
    // the m4a carries a little silence at each end, so the loop stays just inside it
    const pad = EXT === "m4a" ? .06 : 0;
    src = a.createBufferSource(); src.buffer = b; src.loop = true; src.loopStart = pad; src.loopEnd = b.duration - pad;
    src.connect(g); src.start(0, pad); g.gain.linearRampToValueAtTime(0, a.currentTime); g.gain.linearRampToValueAtTime((VOL[id] ?? .4) * vol, a.currentTime + fade);
  });
  return (out2 = .8) => { if (dead) return; dead = true; const t = a.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(0, t + out2); if (src) src.stop(t + out2 + .1); };
}
