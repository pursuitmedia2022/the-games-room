// Kings Cup's intro film, "The Punch Bowl" (Kevin's pick 2026-12-26). It is the theme song from the first second to the last, with no talking and no words on the screen
// (Kevin: "Just get into the song", "more... music and fun"). The butler drops the punch bowl at the King's party, everybody tips the drinks into a much bigger one
// down the hall, and "Not me!" they sing, with their cups at their mouths, until the King comes up: it's his bath, and he has been in it since Tuesday.
// It stars the chips of whoever is playing. lib/film.js plays it. The song with its few effects is tools/sounds/punchbowl.py, and the pictures come from
// tools/kings-cup/filmpack.py and the game itself. TO CHANGE IT: edit the scenes, then film the slow TVs' copy again (tools/kings-cup/film.mjs).
import { castOf } from "./film.js";

export const W = 1600, H = 900, PICS = {};
const S = 23.9, LEN = 35.55; // S: the last chorus. Every scene lands on the words being sung.
const DIR = "/brand/kings-cup/"; let loading = null;
export const pic = (n, key = n.split("/").pop()) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[key] = i; done(true); }; i.onerror = () => done(false); i.src = `${n[0] === "/" ? "" : DIR}${n}.webp`; });
const FILES = [...["ballroom", "king1", "king2", "butler", "butler1", "bowl", "smash", "barrel", "bottle", "goblet"].map((n) => `film/${n}`), ...["room", "tub", "front", "water", "king", "foam0", "foam1", "foam2"].map((n) => `bath-${n}`), "/brand/hubs/games/kings-cup"];
/** Fetch everything the film needs, while people are still in the lobby. */
const load = () => (loading ||= Promise.all(FILES.map((n) => pic(n)))
  .then((l) => { const ok = l.every(Boolean); if (!ok) loading = null; return ok; }));

export const PUNCH_FILM = { label: "Kings Cup intro film", song: "punchbowl", length: LEN, video: DIR + "film/intro.mp4", busy: 5.4, look: "bath", load, make: async (ctx, players) => punch(ctx, await castOf(players)) };

const { sin, cos, abs, PI, exp, floor, min, max } = Math;
export const clamp = (v, a = 0, b = 1) => max(a, min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
export const easeIn = (t) => clamp(t) ** 3;
export const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
export const noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - floor(s); };
export const sheet = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
const during = (T, ...spans) => spans.some(([a, b]) => T > a && T < b);
const DRINKS = ["#f0a92c", "#c42a4c", "#7b2fc0", "#2fa56b", "#ff7a2c", "#e2559b"];

/** What both of the game's films draw with. */
export function kit(X, stars) {
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  /** Look at x, y, with w of the picture's own units across the screen. */
  const look = (x, y, w) => { X.translate(W / 2, H / 2); X.scale(W / w, W / w); X.translate(-x, -y); };
  const shake = (t, much = 16) => { if (t >= 0 && t < .5) { const k = much * (1 - t / .5); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const shadow = (x, y, w, a = .32) => { X.fillStyle = `rgba(70,16,40,${a})`; X.beginPath(); X.ellipse(x, y, w, w * .15, 0, 0, 7); X.fill(); };
  /** One of the players. x, y = the middle of the chip, d = how wide it is. */
  const chip = (i, x, y, d, o) => at(x, y, () => X.drawImage(stars[i].chip, -d * .72, -d * .83, d * 1.44, d * 1.5), o);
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

  /* ---------- the party ---------- */
  // where the eight of them stand in the ballroom: x, y, how wide
  const HALL = [[1050, 605, 150], [590, 600, 140], [270, 650, 150], [420, 565, 128], [180, 760, 185], [1270, 745, 180], [460, 790, 190], [1450, 640, 150]];
  const ballroom = () => X.drawImage(PICS.ballroom, 0, 0, W, H);
  const crowd = (T, much, o = () => ({}), some = () => true) => all.filter((i) => some(HALL[i][1])).sort((a, b) => HALL[a][1] - HALL[b][1]).forEach((i) => { const [x, y, d] = HALL[i], up = bounce(T, i, much); shadow(x, y + d * .54, d * .44 * (1 - up / 300)); chip(i, x, y - up, d, { turn: much > 20 ? sin(T * 6.2 + i) * .13 : 0, ...o(i, x) }); });
  const CRASH = 2.46, BX = 800, BY = 640; // "rub-a-dub-dub": where and when the punch bowl goes
  function party(T) {
    const walk = ease(T / 1.25), wob = clamp((T - 1.3) / .4), slip = clamp((T - 1.95) / .5), w = lerp(1600, 1120, ease((T - .1) / 1.5)); look(BX, min(lerp(450, 545, ease(T / 1.4)), H - w * H / W / 2), w); ballroom(); confetti(T, 30);
    const x = lerp(1310, BX, walk), y = lerp(455, BY, walk), d = lerp(70, 190, walk), gang = (some) => crowd(T, T < 1.9 ? 38 : 10, (i, cx) => (T > 1.7 ? { turn: (BX - cx) / 5000 } : {}), some); gang((v) => v <= y);
    const stag = wob * sin(T * 11) * 55 * (1 - slip * .3), step = abs(sin(T * 10)) * 12 * (walk < 1); shadow(x + stag, y + d * .62, d * .5); butler(T > 1.6, x + stag, y - step, d, { turn: walk < 1 ? sin(T * 10) * .08 : wob * sin(T * 11) * .18 });
    // the bowl rides on his head, until it doesn't
    const bx = x + stag * 1.25 + slip * 150, by = y - d * .92 - sin(slip * PI) * 90 + easeIn(slip) * 330; put("bowl", bx, by - step, d * 1.35, { turn: wob * sin(T * 11 + .5) * .26 + slip * 1.5 }); if (wob > .3) spray(bx, by - 60, (T * 2.4) % 1, 6, "#f2592c", { speed: 260, size: 7, seed: floor(T * 2.4) * 9 });
    gang((v) => v > y);
  }
  const mess = (t) => { const k = spring(t / .25); put("smash", BX + 150, BY + 125, 430 * k); };
  function crash(T) { // everybody stares. The butler has a cherry on his head
    const t = T - CRASH; look(BX, 545, 1120 - easeOut((t - .25) / .4) * 260); shake(t, 26); ballroom(); crowd(T, 0, (i, x) => ({ turn: (BX - x) / 3600 }));
    shadow(BX, BY + 118, 95); butler(t < .3, BX, BY, 190, { turn: .03 }); { const x = BX + 26, y = BY - 103 - 300 * (1 - clamp(t / .28)); blob(x, y, 11, "#c81e2c"); X.strokeStyle = "#5c7a2a"; X.lineWidth = 2.5; X.beginPath(); X.moveTo(x, y - 9); X.quadraticCurveTo(x + 3, y - 24, x + 14, y - 30); X.stroke(); }
    mess(t); spray(BX + 150, BY + 90, t, 40, "#f2592c", { speed: 900 }); spray(BX + 150, BY + 90, t, 22, "#eaf6ff", { speed: 1000, size: 6, seed: 50 }); flash(t, .6);
  }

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
  const guests = (row, o) => all.filter((i) => (i < 4) === (row === "back")).forEach((i) => { const [x0, y0, d] = ROUND[i], side = x0 < 1500 ? -1 : 1, { up = 0, turn = 0, sip = 0, hide = 0, cups = true, dx = 0, sy = 1 } = o(i, side), x = x0 + dx, y = y0 - up; if (row === "front") shadow(x, y0 + d * .54, d * .44); if (cups && hide > .5) cup(x, y, d, side, sip, hide); chip(i, x, y, d, { turn, sy }); if (cups && hide <= .5) cup(x, y, d, side, sip, hide); });
  const helper = (T, up = 0) => { shadow(2390, 1075, 95); butler(false, 2390, 960 - up, 205); };

  function behold(T) { // "Three Kings, four Kings": a much bigger one, down the hall
    const t = T - 3.05, u = ease(t / 1.1); look(lerp(1650, 1515, u), lerp(860, 820, u), lerp(2700, 1420, u)); bathroom({ back: () => guests("back", (i) => ({ cups: false, up: -260 * (1 - spring((t - .55 - i * .07) / .3)) + bounce(T, i, 26), turn: sin(T * 8 + i) * .1 })) });
    X.save(); X.globalCompositeOperation = "lighter"; const a = .3 * clamp(1.5 - t); for (let i = 0; i < 12; i++) { X.fillStyle = `rgba(255,226,150,${a * .5})`; const r = i * PI / 6 + t * .3; X.beginPath(); X.moveTo(1520, 800); X.lineTo(1520 + cos(r - .1) * 1700, 800 + sin(r - .1) * 1700); X.lineTo(1520 + cos(r + .1) * 1700, 800 + sin(r + .1) * 1700); X.fill(); } glow(1520, 800, 760, "255,226,150", a); X.restore(); flash(t, .8);
  }
  /** Drink falling from x, y into the bath. */
  function pour(x, y, c, T, w = 20, to = 812) {
    const n = 14, edge = (k, d) => { const u = k / n; return x + sin(T * 13 - u * 9 + x) * w * .16 * u + d * w * (.42 + .16 * u + .07 * sin(T * 19 - u * 15 + x)); }; X.save(); X.beginPath(); for (let k = 0; k <= n; k++) X.lineTo(edge(k, -1), lerp(y, to, k / n)); for (let k = n; k >= 0; k--) X.lineTo(edge(k, 1), lerp(y, to, k / n)); X.closePath();
    const g = X.createLinearGradient(x - w * .6, 0, x + w * .6, 0); g.addColorStop(0, "#5a1030"); g.addColorStop(.16, c); g.addColorStop(.3, "#fff3dd"); g.addColorStop(.42, c); g.addColorStop(.84, c); g.addColorStop(1, "#5a1030"); X.globalAlpha = .9; X.fillStyle = g; X.fill(); X.globalAlpha = 1;
    for (let i = 0; i < 9; i++) { const u = (T * 2.6 + noise(i + x)) % 1, a = i / 9 * PI * 2; blob(x + cos(a) * w * (.7 + u), to + sin(a) * w * .32 - sin(u * PI) * 26, (3 + noise(i * 3) * 6) * (1 + w / 50), i % 3 ? "#fff4fb" : c); } X.restore(); // froth where it lands
    for (const k of [0, .25]) spray(x, to, (T * 2 + x * .01 + k) % .5, 7, c, { speed: 380, life: .5, size: 9, seed: floor(T * 2 + x * .01 + k) * 7 + x });
  }
  function montage(T) { // "who's drinking the tub?" In it all goes
    const n = T < 5.05 ? 1 : 2, t = T - (n === 1 ? 4.35 : 5.05), u = (T - 4.35) / 1.7; look([0, 1560, 1515][n], [0, 700, 790][n], [0, 900, 1560][n] - t * 60);
    const murk = [["#f0b04a", clamp(u * 3)], ["#e08a3c", clamp(u * 3 - 1)], ["#c86a4a", clamp(u * 2 - 1.1) * .8]];
    bathroom({ murk, foam: 1 + clamp((T - 5) / .8), back: () => guests("back", (i) => ({ cups: false, up: bounce(T, i, 30), turn: sin(T * 8 + i) * .14 })), front: () => {
      if (n === 1) [1355, 1450, 1545, 1640, 1735].forEach((x, k) => { const a = spring((t - k * .05) / .2); if (t > k * .05 + .08) pour(x, 610, DRINKS[k], T, 17); put("bottle", x + 34, 545 - (1 - a) * 400 + sin(T * 9 + k) * 5, 105, { turn: 3.36 }); });
      if (n === 2) { guests("front", (i, s) => ({ cups: false, up: bounce(T, i, 40), turn: sin(T * 9 + i) * .16 })); [[1330, 1, 0], [1690, -1, 2]].forEach(([x, s, c], k) => { const a = spring((t - k * .1) / .3); if (t > k * .1 + .14) pour(x + s * 60, 560, DRINKS[c], T, 58); put("barrel", x - s * 30, 500 - (1 - a) * 500 + sin(T * 12 + k) * 6, 270, { sx: s, turn: s * .3 }); }); [[1500, 3], [1580, 5]].forEach(([x, c], k) => { pour(x, 480, DRINKS[c], T, 18); put("bottle", x + 34, 415 + sin(T * 9 + k) * 5, 105, { turn: 3.36 }); }); }
    } });
  }
  function sip(T) { // "Not me! Not me! Not me! Not me!", with a cup at their mouths
    const cuts = [6.1, 6.86, 7.62, 8.36], n = max(0, cuts.findLastIndex((a) => T >= a)), t = T - cuts[n], i = [1, 0, 3, 7][n], side = n % 2 ? 1 : -1, cx = side > 0 ? 2530 : 610, cy = 770, up = ease((t - .22) / .16); look(side > 0 ? 2560 : 640, 720, 760 - t * 40); X.drawImage(PICS["bath-room"], 0, 0, 3302, 1958);
    [[[3, 2], [6, 7], [5, 4], [2, 6]][n]].flat().forEach((k, j) => { const x = cx + (j ? 340 : -330), y = cy - 60 - bounce(T, k, 20), q = j ? 1 : -1, v = ease(sin(T * 6 + k) * 1.5); chip(k, x, y, 190, { turn: v * -q * .12 }); cup(x, y, 190, q, v); });
    chip(i, cx, cy - (1 - spring(t / .2)) * -260, 300, { turn: up ? -side * .16 * up : sin(t * 34) * .16 }); cup(cx, cy - (1 - spring(t / .2)) * -260, 300, side, up); // shakes their head, then has a good swig
    for (let k = 0; k < 4; k++) { const v = t - .42 - k * .06; if (v > 0) bubble(cx + sin(v * 5 + k) * 26 + (k - 1.5) * 34, cy + 40 - v * 420, 12 + noise(k + n * 5) * 16); }
  }
  const MURK = [["#f0b04a", .9], ["#a8a85a", .85]], POP = 11.36;
  function bloop(T) { // "Somebody's drinking the King's bath...": something is in there
    const t = T - 9.1; look(1500, lerp(800, 770, t / 2.2), lerp(1500, 860, ease(t / 2.1))); const lean = ease((T - 9.5) / .7), rise = ease((T - 10.4) / .7);
    bathroom({ murk: MURK, foam: 2, king: rise > 0 ? ["king2", 262 - rise * 92, 0] : null, back: () => guests("back", (i, s) => ({ turn: -s * .24 * lean, dx: -s * 40 * lean, up: -14 * lean })), front: () => { guests("front", (i, s) => ({ turn: -s * .2 * lean, dx: -s * 40 * lean }));
      for (const [a, x, r] of [[9.15, 1490, 28], [9.65, 1540, 34], [10.0, 1450, 28], [10.1, 1560, 22], [10.2, 1500, 34], [10.35, 1590, 20], [10.45, 1430, 24], [10.6, 1530, 30], [10.75, 1470, 22]]) { const v = T - a; if (v > 0 && v < .35) bubble(x, 815 - v * 26, r * easeOut(v / .28)); else if (v >= .35) spray(x, 800, v - .35, 6, "#fff0fa", { speed: 240, life: .35, size: 6, seed: a }); } } });
  }
  const DUMB = (T, i) => ({ turn: sin(T * 30 + i) * .012, sy: 1.03 });
  /** The King sings: his mouth is open on the words, and he bobs along. */
  const WORDS = [[12.2, 12.7], [12.8, 13.16], [13.28, 13.56], [13.66, 14.1], [14.34, 14.72], [15.0, 15.5], [15.58, 15.74], [15.9, 16.2], [16.5, 17.1], [18.26, 18.8], [18.94, 19.2], [19.58, 19.95], [20.22, 20.6], [20.92, 21.4], [21.52, 21.8], [21.94, 22.2], [22.5, 23]];
  const sings = (T, dy = -12) => [during(T, ...WORDS) ? "king1" : "king2", dy - abs(sin(T * 6.4)) * 16, sin(T * 6.4) * .07];
  function king(T) { // "tea!" and "I've been in here since Tuesday night": oh. It's a bath.
    const t = T - POP, up = spring(t / .3), near = ease((T - 12) / .4), k = sings(T, lerp(170, -14, up)); look(1490, lerp(800, 752, near), lerp(1420, 700, near) - max(0, T - 12.4) * 25); shake(t, 26); if (during(T, [13.62, 14.75])) shake(T % .3, 5);
    bathroom({ murk: MURK, foam: 2, king: [...k, 1 + exp(-t * 6) * .3], back: () => guests("back", (i, s) => ({ ...DUMB(T, i), dx: s * 45 * easeOut(t / .3), up: t < .6 ? sin(clamp(t / .6) * PI) * 90 : 0 })),
      front: () => { if (t < 1.1) for (let k = 0; k < 7; k++) { const a = -PI * (.14 + .72 * k / 6), v = 620 + noise(k) * 380; X.globalAlpha = 1 - easeIn(t / 1.1); put(`bath-foam${k % 3}`, 1490 + cos(a) * v * t, 790 + sin(a) * v * t + 900 * t * t, 190 + noise(k * 3) * 120, { turn: sin(t * 5 + k) * .35 }); X.globalAlpha = 1; } spray(1490, 800, t, 70, "#d8b85a", { speed: 1200, size: 12 }); spray(1490, 800, t, 40, "#fff4fb", { speed: 1000, size: 11, seed: 70 }); guests("front", (i, s) => ({ ...DUMB(T, i), dx: s * 60 * easeOut(t / .3), up: t < .6 ? sin(clamp(t / .6) * PI) * 110 : 0 })); } });
  }
  function penny(T) { // "My toes have turned to prunes": everybody looks at their cup, and then...
    const t = T - 14.95, SPIT = 17.2, b = T - SPIT; look(1500, 850, b > 0 ? 1540 : 1600 - t * 40); shake(b, 14); const eye = ease((t - .2) / .7) * (b < 0), jolt = (i) => (b > 0 && b < .8 ? sin(T * 24 + i) * .1 : 0);
    bathroom({ murk: MURK, foam: 2, king: b > 0 ? ["king1", -10 + 10 * sin(T * 30) * exp(-b * 2), sin(T * 26) * .06 * exp(-b * 1.5)] : sings(T), back: () => guests("back", (i) => ({ turn: eye * (i === 1 || i === 2 ? -.3 : .3) + jolt(i) })), front: () => { guests("front", (i, s) => ({ turn: eye * s * .3 + jolt(i) }));
      if (b > 0 && b < 1.1) all.forEach((i) => { const [x, y, d] = ROUND[i], tx = 1490, ty = 690; for (let k = 0; k < 26; k++) { const v = b * 2.2 - k * .034 - noise(i) * .1; if (v < 0 || v > 1) continue; const f = (noise(k + i * 20) - .5) * 90 * v; X.globalAlpha = 1 - v * .3; blob(lerp(x + (x < tx ? .3 : -.3) * d, tx, v) + f * .4, lerp(y + d * .2, ty, v) - sin(v * PI) * 110 + f, 9 + noise(k) * 11, i % 2 ? "#f0932c" : "#e8622c"); } X.globalAlpha = 1; });
      helper(T); } });
  }
  function clean(T) { // "I wouldn't call the water clean": worse by the second
    const t = T - 18.2, u = ease(t / 2); look(1500 + sin(t * 1.6) * 40, 765, 820 - t * 45);
    bathroom({ murk: [["#a8a85a", .95], ["#8a8a45", u], ["#8a8a45", u * .9]], foam: 2, king: sings(T), back: () => guests("back", (i, s) => ({ hide: u, dx: s * 26 * u, turn: s * .2 * u, up: abs(sin(T * 5 + i)) * 4 })), front: () => { for (let k = 0; k < 9; k++) { const v = (T * .7 + noise(k)) % 1; bubble(1350 + noise(k * 3) * 440, 830 - v * 260, (8 + noise(k * 5) * 15) * easeOut(v * 4)); } for (let k = 0; k < 6; k++) { const v = (T * .9 + k / 6) % 1; X.globalAlpha = 1 - v; blob(1415 + k * 28, 630 + v * 130, 6, "#e8852c"); X.globalAlpha = 1; } } });
  }

  /* ---------- the cards, and the last chorus. s = seconds into it ---------- */
  const cards = ["♥", "♠", "♦", "♣"].map((s, i) => { const [c, g] = sheet(300, 420), col = i % 2 ? "#17171c" : "#c81e2c"; g.fillStyle = "#fffdf6"; g.beginPath(); g.roundRect(0, 0, 300, 420, 26); g.fill(); g.strokeStyle = "#d9d2bf"; g.lineWidth = 3; g.stroke(); g.strokeStyle = "#e2ab46"; g.lineWidth = 5; g.beginPath(); g.roundRect(62, 40, 176, 340, 14); g.stroke(); g.fillStyle = i % 2 ? "#e9e2f2" : "#fbe3ea"; g.fill();
    g.save(); g.clip(); g.drawImage(PICS["bath-king"], 34, 60, 232, 315); g.restore(); g.fillStyle = col; g.textAlign = "center"; g.textBaseline = "middle"; for (const k of [0, 1]) { g.save(); if (k) { g.translate(300, 420); g.rotate(PI); } g.font = "700 58px Marcellus, Georgia, serif"; g.fillText("K", 32, 44); g.font = "46px Georgia, serif"; g.fillText(s + "\uFE0E", 32, 96); g.restore(); } return c; });
  const card = (i, x, y, w, o) => at(x, y, () => { const h = w * 1.4; X.fillStyle = "rgba(58,15,42,.35)"; X.beginPath(); X.roundRect(-w / 2 + w * .03, -h / 2 + w * .05, w, h, w * .09); X.fill(); X.drawImage(cards[i], -w / 2, -h / 2, w, h); }, o);
  function yours(T) { // "but it's all yours very soon": out come the cards
    const t = T - 20.75; look(1490, 780, lerp(1250, 700, ease(t / 1.6))); if (T > 22.5) shake(T % .3, 5); bathroom({ murk: MURK, foam: 2, king: sings(T), back: () => guests("back", (i, s) => ({ hide: 1, dx: s * 26, turn: s * .2 })), front: () => guests("front", (i, s) => ({ hide: 1, dx: s * 40, turn: s * .2 })) });
    flat(() => { for (let i = 0; i < 40; i++) { const v = (T - 22.35 - noise(i) * 1) / .62; if (v < 0 || v > 1) continue; const a = noise(i * 3) * 2 * PI, k = lerp(40, 560, v * v); card(i % 4, 800 + cos(a) * 1000 * v * v, 430 + sin(a) * 640 * v * v, k * .8, { turn: v * 5 + i }); } });
  }
  function kings(T, s) { // "One King, two Kings, rub-a-dub-dub. Three Kings, four Kings"
    const beat = [.3, 1, 3.2, 4].filter((a) => s >= a).length, dub = [1.78, 2.05, 2.3].reduce((m, a) => m + (s > a ? exp(-(s - a) * 9) : 0), 0); look(1500, 800, 1560 - s * 30); [.3, 1, 3.2, 4].forEach((a) => shake(s - a, 9));
    bathroom({ murk: [["#f0b04a", .9], [["#e08a3c", "#c86a4a", "#a8a85a", "#8a8a45"][max(0, beat - 1)], .9]], foam: 2, king: ["bath-king", -8 - dub * 60, sin(s * 6.5) * .08], back: () => guests("back", (i) => ({ up: bounce(s, i, 30), turn: sin(s * 6.5 + i) * .12 })), front: () => guests("front", (i) => ({ up: bounce(s, i, 34), turn: sin(s * 6.5 + i) * .12 })) });
    flat(() => [[.3, 215, -.14], [1, 1385, .12], [3.2, 545, .05], [4, 1055, -.07]].forEach(([a, x, r], i) => { const v = (s - a + .12) / .14; if (v < 0) return; const k = lerp(2.6, 1, easeIn(v)); X.globalAlpha = clamp(v * 2); card(i, x, 640 + (i > 1) * 40, 265, { turn: r + (v > 1 ? exp(-(v - 1) * 1.2) * sin(v * 5) * .06 : 0), sx: k, sy: k }); X.globalAlpha = 1; }));
  }
  function tub(T, s) { // "Who's drinking the tub?"
    const t = s - 4.62; look(1500, 850, 1640); bathroom({ murk: MURK, foam: 2, king: ["king2", -8, sin(t * 6) * .14], back: () => guests("back", (i, d) => ({ hide: 1, turn: d * .12 })), front: () => guests("front", (i, d) => ({ hide: 1, turn: d * .12 })) });
    const n = [2, 6, 1, 0, 7, 3, 5, 4][floor(t / .16) % 8], [x, y] = ROUND[n]; X.fillStyle = "rgba(40,8,32,.62)"; X.beginPath(); X.rect(-400, -400, 4200, 2800); X.moveTo(x + 170, y); X.arc(x, y, 170, 0, 2 * PI, true); X.fill("evenodd"); glow(x, y, 210, "255,236,180", .35);
  }
  function notme(T, s) { // "Not me! Not me! Not me! Not me!"
    const n = [5.88, 6.62, 7.38, 8.12].findLastIndex((a) => s >= a), t = s - [5.88, 6.62, 7.38, 8.12][max(0, n)], pair = [[1, 0], [3, 2], [5, 4], [7, 6]][max(0, n)], x = [640, 2560, 760, 2450][max(0, n)]; look(x, 720, 760); X.drawImage(PICS["bath-room"], 0, 0, 3302, 1958);
    pair.forEach((i, k) => chip(i, x + (k ? 175 : -175), 720 + (1 - spring(t / .22)) * 420, 290, { turn: sin(t * 22 + k) * .2 * exp(-t * 1.6) + (k ? .1 : -.1) }));
  }
  function finale(T, s) { // "Bottoms up, it's the King's bath tea!"
    const t = s - 8.85, hop = abs(sin(s * 6.5)); look(1500, 650, 1920 - t * 30); bathroom({ murk: MURK, foam: 2, king: ["bath-king", -20 - hop * 46, sin(s * 6.5) * .1], back: () => guests("back", (i) => ({ up: bounce(s, i, 46), turn: sin(s * 6.5 + i) * .16, sip: ease(sin(s * 3.2 + i) * 1.4) })), front: () => { guests("front", (i) => ({ up: bounce(s, i, 56), turn: sin(s * 6.5 + i) * .16, sip: ease(sin(s * 3.2 + i) * 1.4) })); helper(s, hop * 30); for (const [k, x] of [[0, 1330], [1.1, 1650]]) spray(x, 800, (t + k) % 1.1, 14, "#e8d070", { speed: 800, seed: k * 50 }); } });
    flat(() => { confetti(T, 34); const L = PICS["kings-cup"], w = 420, h = w * L.height / L.width, k = spring(t / .4) || .01; at(800, 182, () => { const g = X.createRadialGradient(0, 0, 40, 0, 0, 290); g.addColorStop(0, "rgba(74,16,48,.72)"); g.addColorStop(1, "rgba(74,16,48,0)"); X.fillStyle = g; X.fillRect(-430, -430, 860, 860); X.drawImage(L, -w / 2, -h / 2, w, h); }, { sx: k, sy: k, turn: sin(s * 6.5) * .015 }); });
  }

  const SCENES = [[0, party], [CRASH, crash], [3.05, behold], [4.35, montage], [6.1, sip], [9.1, bloop], [POP, king], [14.95, penny], [18.2, clean], [20.75, yours], [S, kings], [S + 4.62, tub], [S + 5.88, notme], [S + 8.85, finale]];
  return (T) => {
    const q = X.canvas.width / W, [, scene] = SCENES.findLast(([a]) => T >= a) || SCENES[0]; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#6b1f48"; X.fillRect(0, 0, W, H); X.save(); scene(T, T - S); X.restore();
    const out = max(clamp((T - LEN + .4) / .35), clamp(1 - T / .2)); if (out) { X.fillStyle = `rgba(107,31,72,${out})`; X.fillRect(0, 0, W, H); } // to and from the game's own felt
  };
}
