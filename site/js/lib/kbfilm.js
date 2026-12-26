// Kings Cup's intro film. Short, and nobody talks (Kevin 2026-12-26: "the videos being shorter using the chorus with no words"): everybody finds a huge golden bowl of punch and drinks up.
// Then bubbles rise, and up comes the King in his shower cap, because it's his bath. Every face drops, and he just smiles and scrubs, to the chorus of the theme song.
// It stars the chips of whoever is playing. lib/film.js plays it. The chorus with a few effects before it is tools/sounds/shortintros.py, and the pictures come from
// tools/kings-cup/filmpack.py and the game itself. TO CHANGE IT: edit the scenes, then film the slow TVs' copy again (tools/kings-cup/film.mjs).
import { castOf } from "./film.js";

export const W = 1600, H = 900, PICS = {};
/** DRINK: down it goes. BLUP: something is in there. POP: it's the King, and the chorus starts. NAME: the logo. */
const DRINK = 1.45, BLUP = 2.75, POP = 4.1, NAME = POP + 2.95, LEN = 10.6;
/** The faces the players pull. */
export const FACES = ["shock", "flat"];
const DIR = "/brand/kings-cup/"; let loading = null;
export const pic = (n, key = n.split("/").pop()) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[key] = i; done(true); }; i.onerror = () => done(false); i.src = `${n[0] === "/" ? "" : DIR}${n}.webp`; });
const FILES = [...["king1", "butler", "butler1", "goblet"].map((n) => `film/${n}`), ...["room", "tub", "front", "water", "king", "foam0", "foam1", "foam2"].map((n) => `bath-${n}`), "/brand/hubs/games/kings-cup"];
/** Fetch everything the film needs, while people are still in the lobby. */
const load = () => (loading ||= Promise.all(FILES.map((n) => pic(n)))
  .then((l) => { const ok = l.every(Boolean); if (!ok) loading = null; return ok; }));

export const PUNCH_FILM = { label: "Kings Cup intro film", song: "punchbowl", length: LEN, video: DIR + "film/intro.mp4", busy: 4.6, look: "bath", load, make: async (ctx, players) => punch(ctx, await castOf(players, FACES)) };

const { sin, cos, abs, PI, exp, floor, min, max } = Math;
export const clamp = (v, a = 0, b = 1) => max(a, min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
export const easeIn = (t) => clamp(t) ** 3;
export const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
export const noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - floor(s); };
export const sheet = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };

/** What both of the game's films draw with. */
export function kit(X, stars) {
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  /** Look at x, y, with w of the picture's own units across the screen. */
  const look = (x, y, w) => { X.translate(W / 2, H / 2); X.scale(W / w, W / w); X.translate(-x, -y); };
  const shake = (t, much = 16) => { if (t >= 0 && t < .5) { const k = much * (1 - t / .5); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const shadow = (x, y, w, a = .32) => { X.fillStyle = `rgba(70,16,40,${a})`; X.beginPath(); X.ellipse(x, y, w, w * .15, 0, 0, 7); X.fill(); };
  /** One of the players. x, y = the middle of the chip, d = how wide it is. */
  const chip = (i, x, y, d, o) => at(x, y, () => X.drawImage((o?.mood && stars[i][o.mood]) || stars[i].chip, -d * .72, -d * .83, d * 1.44, d * 1.5), o);
  const butler = (shocked, x, y, d, o) => at(x, y, () => { const k = d / 440; X.drawImage(PICS[shocked ? "butler1" : "butler"], -312 * k, -401 * k, 624 * k, 712 * k); }, o);
  const put = (n, x, y, w, o = {}) => { const p = PICS[n], h = w * p.height / p.width; at(x, y, () => X.drawImage(p, -w / 2, -h / 2, w, h), o); };
  const glow = (x, y, r, c, a) => { const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); };
  const flat = (fn) => { const q = X.canvas.width / W; X.save(); X.setTransform(q, 0, 0, q, 0, 0); fn(); X.restore(); }; // in the screen's own units, whatever the camera does
  const flash = (t, a = .9, c = "255,252,240") => { if (t >= 0 && t < .3) flat(() => { X.fillStyle = `rgba(${c},${a * (1 - t / .3)})`; X.fillRect(0, 0, W, H); }); };
  const bounce = (T, i, much, on = true) => (on ? abs(sin(T * 6.2 + i * 1.3)) * much : 0);
  const drops = {}, drop = (c) => (drops[c] ||= (() => { const [k, g] = sheet(48, 48), q = g.createRadialGradient(18, 16, 1, 24, 24, 23); q.addColorStop(0, "#fff"); q.addColorStop(.28, c); q.addColorStop(.86, c); q.addColorStop(1, "rgba(255,255,255,.5)"); g.fillStyle = q; g.globalAlpha = .92; g.beginPath(); g.arc(24, 24, 22, 0, 7); g.fill(); return k; })());
  const blob = (x, y, r, c) => X.drawImage(drop(c), x - r, y - r, r * 2, r * 2);
  /** Drops thrown out from x, y. t: seconds since. */
  function spray(x, y, t, n, c, { speed = 700, up = 1, life = 1.1, size = 9, seed = 0 } = {}) {
    if (t < 0 || t > life) return; X.globalAlpha = 1 - easeIn(t / life);
    for (let i = 0; i < n; i++) { const a = -PI * (.08 + .84 * noise(i + seed)), v = speed * (.35 + .65 * noise(i * 3 + seed)); blob(x + cos(a) * v * t, y + sin(a) * v * up * t + 900 * t * t, size * (.4 + noise(i * 5 + seed)), c); }
    X.globalAlpha = 1;
  }
  function bubble(x, y, r) { X.save(); const g = X.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r); g.addColorStop(0, "rgba(255,255,255,.75)"); g.addColorStop(.25, "rgba(255,240,255,.18)"); g.addColorStop(.8, "rgba(255,190,235,.2)"); g.addColorStop(1, "rgba(255,255,255,.8)"); X.fillStyle = g; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill(); X.restore(); }
  const confetti = (T, n, a = 1) => { for (let i = 0; i < n; i++) { const u = (T * (.1 + noise(i) * .12) + noise(i * 7)) % 1; at(noise(i * 3) * 1700 - 50 + sin(T * 2 + i) * 40, u * 1000 - 50, () => { X.globalAlpha = a; X.fillStyle = ["#ffd98a", "#ff8fb6", "#2fb5a5", "#fff6e2"][i % 4]; X.fillRect(-7, -4, 14, 8); X.globalAlpha = 1; }, { turn: T * 3 + i, sy: cos(T * 5 + i) }); } };
  return { at, look, shake, shadow, chip, butler, put, glow, flat, flash, bounce, blob, spray, bubble, confetti };
}

export function punch(X, stars) {
  const all = [...stars.keys()], { at, look, shake, shadow, chip, butler, put, glow, flat, flash, bounce, blob, spray, bubble, confetti } = kit(X, stars);

  /* ---------- the bathroom. Everything is in the room picture's own pixels, 3302 x 1958 ---------- */
  const washes = Object.fromEntries(["#f0b04a", "#e08a3c", "#c86a4a", "#a8a85a", "#8a8a45"].map((c) => { const [k, g] = sheet(527, 87); g.drawImage(PICS["bath-water"], 0, 0, 527, 87); g.globalCompositeOperation = "source-in"; g.fillStyle = c; g.fillRect(0, 0, 527, 87); return [c, k]; }));
  // round the bath: the first four stand behind it, the rest on the marble. x, y, how wide
  const ROUND = [[1770, 600, 175], [1235, 585, 170], [1040, 640, 175], [1960, 645, 175], [860, 850, 200], [2150, 850, 200], [1010, 1080, 220], [1960, 1090, 220]];
  /** The room. murk: [[colour, how thick]...]. king: [face, how far under, turn]. back() and front() draw whoever is behind the bath and in front of it. */
  function bathroom({ murk = [], king, back, front, foam = 1 }) {
    X.drawImage(PICS["bath-room"], 0, 0, 3302, 1958); back?.(); if (back) X.drawImage(PICS["bath-tub"], 988, 681, 1064, 665);
    X.save(); X.globalCompositeOperation = "multiply"; for (const [c, a] of murk) { X.globalAlpha = a; X.drawImage(washes[c], 1315, 773, 527, 87); } X.restore();
    if (king) { const [face, dy, turn = 0, sq = 1] = king; X.save(); X.beginPath(); X.rect(1150, 100, 700, 830); X.clip(); at(1484, 871 + dy, () => X.drawImage(PICS[face], -107, -292, 215, 292), { turn, sy: sq }); X.restore(); X.drawImage(PICS["bath-front"], 1282, 818, 481, 175); }
    if (foam > 1) { const k = foam - 1; at(1160, 830, () => X.drawImage(PICS["bath-foam0"], -150, -130, 300, 127), { sx: k, sy: k }); at(1935, 838, () => X.drawImage(PICS["bath-foam2"], -140, -125, 280, 127), { sx: k, sy: k }); }
    front?.();
  }
  /** A gold cup of it by somebody's side. sip 0 to 1: up to the mouth. hide 0 to 1: behind their back. */
  const cup = (x, y, d, side, sip = 0, hide = 0) => put("goblet", x + side * d * lerp(lerp(.64, .3, sip), .3, hide), y + d * lerp(.12, .16, sip) + hide * d * .1, d * .4, { turn: -side * sip * .95 });
  /** Everyone round the bath. rows: "back" or "front". o(i, side) = {up, turn, sip, hide, cups, dx}. */
  const guests = (row, o) => all.filter((i) => (i < 4) === (row === "back")).forEach((i) => { const [x0, y0, d] = ROUND[i], side = x0 < 1500 ? -1 : 1, { up = 0, turn = 0, sip = 0, hide = 0, cups = true, dx = 0, sy = 1, mood } = o(i, side), x = x0 + dx, y = y0 - up; if (row === "front") shadow(x, y0 + d * .54, d * .44); if (cups && hide > .5) cup(x, y, d, side, sip, hide); chip(i, x, y, d, { turn, sy, mood }); if (cups && hide <= .5) cup(x, y, d, side, sip, hide); });
  const PUNCH = [["#f0b04a", .9], ["#e08a3c", .9]];
  const face = (T, i, much = 24, how = 7) => ({ up: bounce(T, i, much), turn: sin(T * how + i) * .1 });
  function behold(T) { // the biggest golden bowl of punch anybody has ever seen
    const u = ease(T / 1.25), come = (i) => 1 - easeOut((T - .1 - i * .05) / .55); look(lerp(1560, 1515, u), lerp(860, 820, u), lerp(2700, 1560, u));
    bathroom({ murk: PUNCH, back: () => guests("back", (i, s) => ({ ...face(T, i, 30, 9), cups: false, dx: s * 900 * come(i) })), front: () => guests("front", (i, s) => ({ ...face(T, i, 40, 9), cups: false, dx: s * 1000 * come(i) })) });
    X.save(); X.globalCompositeOperation = "lighter"; const a = .22 * clamp(T * 2) * clamp((DRINK - T) * 4); for (let i = 0; i < 12; i++) { X.fillStyle = `rgba(255,226,150,${a * .5})`; const r = i * PI / 6 + T * .3; X.beginPath(); X.moveTo(1520, 800); X.lineTo(1520 + cos(r - .1) * 1700, 800 + sin(r - .1) * 1700); X.lineTo(1520 + cos(r + .1) * 1700, 800 + sin(r + .1) * 1700); X.fill(); } glow(1520, 800, 760, "255,226,150", a); X.restore();
  }
  function drink(T) { // cheers. Then something goes blup
    const t = T - DRINK, stop = T - BLUP, sip = (i) => (stop > 0 ? 1 : ease((t - .15 - (i % 3) * .08) / .2)), lean = ease((stop - .1) / .5), rise = ease((stop - .75) / .5); look(1500, lerp(810, 790, lean), lerp(1560, 1240, ease(t / 2)));
    const who = (i, s) => ({ up: stop > 0 ? 0 : abs(sin(T * 13 + i)) * 12, turn: -s * .2 * lean + (stop > 0 ? 0 : sin(T * 13 + i) * .05), dx: -s * 26 * lean, sip: sip(i) * (1 - lean * .5), mood: stop > .1 ? "flat" : "" });
    bathroom({ murk: PUNCH, king: rise > 0 ? ["bath-king", 268 - rise * 56] : null, back: () => guests("back", who), front: () => { guests("front", who);
      [[0, 1490, 26], [.28, 1545, 32], [.5, 1440, 28], [.62, 1575, 22], [.72, 1500, 36], [.8, 1410, 24], [.88, 1540, 28]].forEach(([a, x, r]) => { const v = stop - a; if (v > 0 && v < .3) bubble(x, 812 - v * 26, r * easeOut(v / .24)); else if (v >= .3) spray(x, 800, v - .3, 6, "#fff0fa", { speed: 240, life: .35, size: 6, seed: a * 9 }); }); } });
  }
  /** A long back brush, scrubbing away by itself. */
  const brush = (s, y) => at(1390 + sin(s * 17) * 26, y + cos(s * 17) * 16, () => { X.lineCap = "round"; X.strokeStyle = "#7d4a1e"; X.lineWidth = 17; X.beginPath(); X.moveTo(-20, 6); X.lineTo(-128, 74); X.stroke(); X.strokeStyle = "#c98a45"; X.lineWidth = 11; X.stroke(); X.fillStyle = "#fff6e2"; X.beginPath(); X.roundRect(-26, -28, 74, 30, 8); X.fill(); X.fillStyle = "#c98a45"; X.beginPath(); X.roundRect(-32, -2, 86, 24, 12); X.fill(); }, { turn: 1.15 });
  const HORROR = (T, i) => ({ turn: sin(T * 34 + i) * .014 });
  function king(T, s) { // "One King, two Kings, rub-a-dub-dub": oh. It's his bath
    const up = spring(s / .3), jump = s < .55 ? sin(clamp(s / .55) * PI) : 0, away = easeOut(s / .3), scrub = ease((s - 1.15) / .3), mood = s < 2.2 ? "shock" : "flat"; look(1490, 775, lerp(1380, 1090, ease((s - .5) / 1.6))); shake(s, 26);
    bathroom({ murk: PUNCH, foam: 2, king: ["bath-king", lerp(180, -16, up) - abs(sin(s * 6.4)) * 14 * scrub, sin(s * (scrub ? 12.8 : 5)) * .06, 1 + exp(-s * 6) * .3], back: () => guests("back", (i, d) => ({ ...HORROR(T, i), dx: d * 45 * away, up: jump * 90, mood })), front: () => {
      if (scrub) { X.globalAlpha = scrub; brush(s, 745); X.globalAlpha = 1; } for (let k = 0; k < 10; k++) { const v = (s * .8 + noise(k)) % 1; if (s > .8) bubble(1380 + noise(k * 3) * 300, 790 - v * 420, (9 + noise(k * 5) * 17) * easeOut(v * 4)); }
      if (s < 1.1) { for (let k = 0; k < 7; k++) { const a = -PI * (.14 + .72 * k / 6), v = 620 + noise(k) * 380; X.globalAlpha = 1 - easeIn(s / 1.1); put(`bath-foam${k % 3}`, 1490 + cos(a) * v * s, 790 + sin(a) * v * s + 900 * s * s, 190 + noise(k * 3) * 120, { turn: sin(s * 5 + k) * .35 }); X.globalAlpha = 1; } spray(1490, 800, s, 60, "#ffb45a", { speed: 1200, size: 12 }); spray(1490, 800, s, 40, "#fff4fb", { speed: 1000, size: 11, seed: 70 }); }
      guests("front", (i, d) => ({ ...HORROR(T, i), dx: d * 60 * away, up: jump * 110, mood })); } });
  }
  function title(T, s) { // "Bottoms up, it's the King's bath tea!"
    const t = T - NAME, hop = abs(sin(s * 6.5)), mood = "flat"; look(1500, 650, 1920 - t * 30);
    bathroom({ murk: PUNCH, foam: 2, king: ["bath-king", -20 - hop * 46, sin(s * 6.5) * .1], back: () => guests("back", (i) => ({ ...HORROR(T, i), mood })), front: () => { guests("front", (i) => ({ ...HORROR(T, i), mood })); for (const [k, x] of [[0, 1330], [1.1, 1650]]) spray(x, 800, (t + k) % 1.1, 14, "#ffb45a", { speed: 800, seed: k * 50 }); } });
    flat(() => { confetti(T, 34); const L = PICS["kings-cup"], w = 470, h = w * L.height / L.width, k = spring(t / .4) || .01; at(800, 200, () => { const g = X.createRadialGradient(0, 0, 40, 0, 0, 310); g.addColorStop(0, "rgba(74,16,48,.72)"); g.addColorStop(1, "rgba(74,16,48,0)"); X.fillStyle = g; X.fillRect(-430, -430, 860, 860); X.drawImage(L, -w / 2, -h / 2, w, h); }, { sx: k, sy: k, turn: sin(s * 6.5) * .015 }); });
  }

  const SCENES = [[0, behold], [DRINK, drink], [POP, king], [NAME, title]];
  return (T) => {
    const q = X.canvas.width / W, [, scene] = SCENES.findLast(([a]) => T >= a) || SCENES[0]; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#6b1f48"; X.fillRect(0, 0, W, H); X.save(); scene(T, T - POP); X.restore();
    const out = max(clamp((T - LEN + .4) / .35), clamp(1 - T / .2)); if (out) { X.fillStyle = `rgba(107,31,72,${out})`; X.fillRect(0, 0, W, H); } // to and from the game's own felt
  };
}
