// Sound Check's winner's film, "Swing from the Chandelier" (Kevin's pick 2026-12-26; "music and fun... Doesnt need much of a premise"): the others lose their candles
// and turn into dancing ghosts, and the winner takes a flying leap at the Phantom's chandelier and swings all over the opera house.
// It is the Phantom's own song, cut to 21 seconds (tools/sounds/swingfilm.py). From LOSE on, song time in opfilm.js minus 26.63 is the time here, except while the band
// plays the same bar over (VAMP). A beat is .476 s and there is one at 0. It is drawn with the intro film's own opera house (director's win, lib/opfilm.js).
// TO CHANGE THE FILM: edit the scenes, then film the slow TVs' copy again (tools/sound-check-story/film.mjs ... win).
import { castOf } from "./film.js";
import { OPERA_FILM, director } from "./opfilm.js";
import { BOXES } from "../data/opera.js";

const W = 1600, H = 900, B = 60 / 126, LEN = 20.7, SONG = 26.63;
const LOSE = 8 * B, SWING = 16 * B, RIDE = 20 * B, VAMP = 24 * B, BOW = 14.72, STAR = 17.05, NOTE = 19.11;
/** best = the players who won. They get the chandelier. */
export const swingFilm = (best) => ({ label: "The winner's film", song: "chandelierswing", length: LEN, video: "/brand/sound-check/film/win.mp4", busy: 12.5, load: OPERA_FILM.load,
  make: async (ctx, players) => director(ctx, await castOf([...best, ...players.filter((p) => !best.includes(p))]), 8, (kit) => swing(kit, best.length || 1, !best.length)) });

const { sin, cos, abs, PI, floor, min, max, exp } = Math, TAU = PI * 2;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t, mod = (a, n) => ((a % n) + n) % n;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, easeOut = (t) => 1 - (1 - clamp(t)) ** 3, easeIn = (t) => clamp(t) ** 3;
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; };
const noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - floor(s); };
const dip = (t) => (t > 0 && t < 1 ? sin(t * PI) : 0);

/** won = how many of the stars won. nameless: no names in it, for the slow TVs' copy. */
export function swing(K, won, nameless = false) {
  const { X, stars, PICS, warm, mouth, hop, sway, camera, shake, lightUp, dim, chip, phantom, shade, flame, title, surtitles, stage, spot, fog } = K;
  won = min(won, stars.length - 1); const champs = [...stars.keys()].slice(0, won), rest = [...stars.keys()].slice(won), n = rest.length, SMALL = [1, 1, .8, .66, .56, .5, .45, .4][won];
  const names = champs.map((i) => stars[i].name || "You"), cheer = nameless ? "We have a winner!" : won === 1 ? (names[0] === "You" ? "You win!" : `${names[0]} wins!`) : won === 2 ? `${names[0]} & ${names[1]} win!` : "The winners!";
  const song = (T) => T + SONG, sings = (T) => (T < LOSE ? 0 : T >= SWING && T < BOW ? (mod(T / B, 2) < 1.3 ? 2 : 1) : mouth(song(T))); // what the Phantom's mouth does
  const words = (text, x, y, size, from, T, { to = 99, turn = 0 } = {}) => { X.save(); X.translate(x, y); X.rotate(turn); title(text, 0, 0, size, from, T, to); X.restore(); };

  /** The opera house without its painted chandelier, because ours has to move: that bit is filled in with the drapes from beside it. */
  const house = (() => { const c = document.createElement("canvas"); c.width = 2000; c.height = 1260; const g = c.getContext("2d"); g.drawImage(PICS.house, 0, 0); for (let k = 0; k < 4; k++) { g.save(); if (k % 2) { g.translate(808 + k * 96, 0); g.drawImage(PICS.house, 712, 157, 96, 198, 0, 157, 97, 198); } else { g.translate(808 + k * 96 + 96, 0); g.scale(-1, 1); g.drawImage(PICS.house, 712, 157, 96, 198, 0, 157, 97, 198); } g.restore(); } return c; })();
  const room = (dark = .15) => { X.drawImage(house, -200, -180, 2000, 1260); dim(dark); };
  const seatOf = {}; [...champs, ...rest].forEach((i, k) => { seatOf[i] = [0, 1, 4, 5, 2, 6, 3, 7][k]; }); // the best boxes for the winners

  /** Whoever won, side by side. */
  function heroes(x, y, d, { turn = 0, roll = 0, sx = 1, sy = 1 } = {}) { const e = d * SMALL; X.save(); X.translate(x, y); X.rotate(turn); champs.forEach((i, k) => chip(i, (k - (won - 1) / 2) * e * 1.12, 0, e, { turn: roll, sx, sy })); X.restore(); }
  /** The chandelier on its rod. px, py = where it is fixed, long = how much rod shows, w = how wide it is. under(y) draws whatever hangs below it. */
  function chandelier(T, px, py, long, w, a, under, glow = 1) {
    const h = w * .715; X.save(); X.translate(px, py); X.rotate(a); const g = X.createLinearGradient(-6, 0, 6, 0); g.addColorStop(0, "#6e3510"); g.addColorStop(.4, "#ffc878"); g.addColorStop(1, "#7a3d14"); X.fillStyle = g; X.fillRect(-w * .011, 0, w * .022, long + h * .06); lightUp(warm, 0, long + h * .55, w * 2.1, w * 1.5, (.5 + .08 * sin(T * 13)) * glow); under?.(long + h, w); X.drawImage(PICS.chandelier, -w / 2, long, w, h);
    for (let k = 0; k < 7; k++) { const s = max(0, sin(T * 5 + k * 2.1)) ** 6 * w * .05; if (s > 1) { const x = (noise(k) - .5) * w * .9, y = long + h * (.72 + noise(k + 4) * .22); X.fillStyle = "#fff"; X.beginPath(); for (let j = 0; j < 8; j++) { const r = j % 2 ? s * .18 : s; X.lineTo(x + cos(j * PI / 4) * r, y + sin(j * PI / 4) * r); } X.fill(); } } X.restore();
  }
  const FIX = [800, -62]; // where it hangs in the house
  const rider = (d, T) => (y) => heroes(0, y + d * .34 * SMALL, d, { turn: 0, roll: sin(T * 8) * .06 });
  /** Somebody in their box with their candles. out = when the candles go. */
  function box(i, T, { out = 99, gone = false, y = 0, turn = 0 } = {}) {
    const s = BOXES[seatOf[i]], d = s.u * 1.27, [bx, by, bw, bh] = s.box; if (T > out) { X.save(); X.globalAlpha = clamp((T - out) / .3); X.drawImage(PICS["dark" + seatOf[i]], bx, by, bw, bh); X.restore(); } if (!gone) chip(i, s.at[0], s.at[1] - d * .5 + y + hop(T, 9, i % 2 ? .5 : 0), d, { turn });
    s.wicks.forEach(([x, y2], k) => flame(T, x, y2, s.u * .27, { out, n: i * 3 + k }));
  }
  /** The Phantom on his stage, seen from the seats. */
  const onStage = (T, { x = 800, y = 0, turn = sway(T, .12), open = sings(T) } = {}) => { X.save(); X.beginPath(); X.rect(400, 0, 800, 592); X.clip(); phantom(T, x, 486 + y + hop(T, 12), 176, { turn, open }); X.restore(); };

  /* ---------- 0: ooh ---------- */
  function shiny(T) {
    const z = ease((T - 1.35) / .8), back = ease((T - 3.3) / .5); X.save(); camera(lerp(800, 800, z), lerp(lerp(455, 215, z), 440, back), lerp(lerp(1.06, 1.9, z), 1.1, back)); room(.1); onStage(T); [...champs, ...rest].forEach((i) => box(i, T, { turn: T > 1.4 && i < won ? .3 : 0 })); chandelier(T, ...FIX, 24, 352, sin(T * 1.9) * .03, null, .7 + z * .6); X.restore();
    words("Ooh...", 800, 690, 120, 1.9, T, { to: 3.2 }); words("shiny!", 800, 800, 120, 2.38, T, { to: 3.2 });
  }
  /* ---------- 3.8: "Lose all three, and you're a ghost, but ghosts can still play too!" ---------- */
  const PUFF = (k) => LOSE + .12 + k * 5 * B / max(1, n - 1 || 1), LEAP = 6.72;
  /** Where the ghosts dance: a line over the front seats. */
  const line = (k, T) => [800 + (k - (n - 1) / 2) * 150, 640 + sin(T * PI / B + k * PI) * 16, sin(T * PI / B / 2) * .3];
  function ghosts(T) {
    const t = T - LEAP, u = clamp(t / (SWING - LEAP)); X.save(); camera(800, 445, lerp(1.1, 1.04, ease((T - LOSE) / 1))); room(.12); onStage(T); rest.forEach((i, k) => box(i, T, { out: PUFF(k), gone: T > PUFF(k) })); champs.forEach((i) => box(i, T, { gone: t > 0, y: t > -.35 ? 22 * ease((t + .35) / .3) : 0, turn: t > -.5 ? .18 : 0 }));
    chandelier(T, ...FIX, 24, 352, sin(T * 1.9) * .03, null); rest.forEach((i, k) => { const v = (T - PUFF(k)) / .7; if (v < 0) return; const s = BOXES[seatOf[i]], [lx, ly, lt] = line(k, T), p = ease(v); chip(i, lerp(s.at[0], lx, p), lerp(s.at[1] - 45, ly, p) - sin(p * PI) * 110, lerp(s.u * 1.27, 128, p), { ghost: 1, turn: lt * p }); });
    if (t > 0) { const s = BOXES[seatOf[champs[0]]]; heroes(lerp(s.at[0], 800, u), lerp(s.at[1] - 50, 245, u) - sin(u * PI) * 190, lerp(s.u * 1.27 / SMALL, 170, u), { roll: u * TAU }); } X.restore();
  }
  /* ---------- 7.6: wheee! ---------- */
  function swinging(T, amp, long, big) { return amp * sin((T - SWING) * PI / B / 2) * clamp((T - SWING) / .2) * (big || 1); } // there and back once a bar
  const LAG = (k) => .055 * (k + 1);
  function wide(T, more = false) {
    const t = T - (more ? VAMP : SWING), amp = more ? lerp(.85, 1.12, ease(t / 2)) : lerp(.55, .8, t / 2), a = swinging(T, amp), long = more ? 190 : lerp(24, 190, ease(t / .8)), w = more ? 350 : 352; X.save(); shake(t, 10); camera(800 + sin(a) * 70, 440, 1.04, 0); room(.14);
    [...champs, ...rest].forEach((i) => { const s = BOXES[seatOf[i]], [bx, by, bw, bh] = s.box; if (!(i < won)) X.drawImage(PICS["dark" + seatOf[i]], bx, by, bw, bh); else s.wicks.forEach(([x, y], k) => flame(T, x, y, s.u * .27, { n: i * 3 + k, lean: sin(a) * .6 })); });
    if (!more) { const near = exp(-((a / .32) ** 2)); onStage(T, { y: near * 92, turn: sin(T * 9) * .1 }); rest.forEach((i, k) => { const [x, y, tr] = line(k, T), duck = exp(-(((x - 800 - sin(a) * 520) / 190) ** 2)); chip(i, x, y + 60 + duck * 70, 136, { ghost: 1, turn: tr, sy: 1 - duck * .25 }); }); }
    // everybody else hangs on underneath, one after another, like the tail of a kite
    const tail = []; if (more) for (let k = 0; k <= n; k++) { const on = VAMP + .05 + k * B * (n > 5 ? .75 : 1), v = (T - on) / .32; if (v <= 0) continue; const b = swinging(T - LAG(k), amp), r = long + w * .715 + 172 + k * 82, x = FIX[0] - sin(b) * r, y = FIX[1] + cos(b) * r; const p = ease(v); tail.push([k, lerp(800 + (k - n / 2) * 180, x, p), lerp(1000, y, p), b, p]); }
    tail.reverse().forEach(([k, x, y, b, p]) => { if (k === n) phantom(T, x, y + 10, 104, { turn: b * .2, open: 2 }); else chip(rest[k], x, y, 98, { ghost: 1, turn: b + (1 - p) * 6 }); });
    chandelier(T, ...FIX, long, w, a, rider(178, T), 1.1); streaks(T, abs(cos((T - SWING) * PI / B / 2)) * .4, a); X.restore();
    if (!more) words("Wheee!", 800, 92, 120, SWING + .02, T, { turn: -.03 }); else words("Everybody on!", 800, 96, 110, VAMP + .1, T, { turn: -.02 });
  }
  function streaks(T, a, side) { X.lineCap = "round"; for (let i = 0; i < 16; i++) { const r = 330 + noise(i) * 330, b = PI / 2 - side + (noise(i + 3) - .5) * .9, s = .12 + noise(i + 6) * .12; X.strokeStyle = `rgba(255,225,170,${a * (.3 + noise(i + 2) * .5)})`; X.lineWidth = 2 + noise(i + 5) * 4; X.beginPath(); X.arc(FIX[0], FIX[1], r, b - s, b + s); X.stroke(); } }
  /* ---------- 9.5: hanging on, up close ---------- */
  function ride(T) {
    const t = T - RIDE, a = sin((T - SWING) * PI / B / 2), v = cos((T - SWING) * PI / B / 2), off = a * 620; X.save(); camera(800, 450, 1); X.save(); X.translate(-800, -430); X.scale(2, 2); X.translate(-off * .5, a * a * -26); X.drawImage(house, -200, -180, 2000, 1260); [...champs, ...rest].forEach((i) => { const s = BOXES[seatOf[i]]; s.wicks.forEach(([x, y], k) => flame(T, x, y, s.u * .27, { n: k, out: i < won ? 99 : 0 })); }); X.restore(); dim(.32);
    X.lineCap = "round"; for (let i = 0; i < 20; i++) { const y = noise(i) * H, x = mod(noise(i + 4) * 2200 - off * 3.4, 2200) - 300; X.strokeStyle = `rgba(255,225,170,${abs(v) * .5 * (.3 + noise(i + 2) * .7)})`; X.lineWidth = 3 + noise(i + 6) * 5; X.beginPath(); X.moveTo(x, y); X.lineTo(x + 260 * abs(v), y); X.stroke(); }
    const hit = T - (RIDE + 2 * B); // the Phantom is standing in the way
    const py = 640; if (hit < 0) phantom(T, lerp(1500, 1180, ease(t / .5)), py, 330, { turn: sin(T * 30) * .05, open: 2 }); else { const u = hit / .9; phantom(T, 1180 + 620 * u, py - 900 * u + 500 * u * u, 330, { turn: u * 9, open: 2 }); }
    shake(hit, 26); chandelier(T, 800, -520, 380, 760, a * -.16 + .04, (y) => heroes(0, y + 88 * SMALL, 330, { turn: a * .16 + v * .2, roll: 0 })); X.restore();
    if (hit < 0) words("Mind out!", 800, 800, 140, RIDE + .06, T); else words("Bonk!", 1160, 210, 200, RIDE + 2 * B, T, { turn: .1 });
  }
  /* ---------- 14.7: "Last one burning takes the bow!" ---------- */
  function chorus(T, y, { d = 128, kick = .32 } = {}) { const s = sin(T * PI / B / 2), q = T * PI / B; rest.forEach((i, k) => { const x = 800 + (k - (n - 1) / 2) * (n > 5 ? 158 : 175); chip(i, x + s * 26, y - abs(sin(q)) * 26, d, { ghost: 1, turn: (s > 0 ? 1 : -1) * min(1, abs(s) * 1.6) * kick }); }); } // all leaning together
  function bow(T) {
    const t = T - BOW, down = easeOut(t / 1.0), b = max(dip((song(T) - 42.86) / .55), dip((song(T) - 43.4) / .4) * .8); stage(T, "lair", 0, null, { over: () => { spot(800, 400, 380); chandelier(T, 800, lerp(-900, -330, down), 260, 430, sin(T * 2.2) * .05, (y) => heroes(0, y + 74 * SMALL + b * 26, 230, { sy: 1 - b * .2, sx: 1 + b * .1, turn: b * .12 })); chorus(T, 676); } });
  }
  /* ---------- 17: "The Phantom's last act!" ---------- */
  function star(T) {
    const t = T - STAR, now = T - NOTE, end = clamp((T - LEN + .35) / .35), bounce = now > 0 ? 24 * sin(now * 13) * exp(-now * 3) : 0; X.save(); shake(now, 16); stage(T, "lair", ease(t / .7), () => { lightUp(warm, 800, 480, 1300, 1000, .5); fog(T, 735, .4); }, { over: () => {
      if (now > 0) { X.save(); X.globalCompositeOperation = "screen"; X.translate(800, 470); for (let i = 0; i < 14; i++) { const a = T * .4 + i * TAU / 14; X.fillStyle = "rgba(255,205,110,.17)"; X.beginPath(); X.moveTo(0, 0); X.arc(0, 0, 1100, a, a + .2); X.fill(); } X.restore(); }
      chandelier(T, 800, -400 + bounce, 330, 500, sin(T * 2.2) * .04, (y) => heroes(0, y + 88 * SMALL, 280, { turn: sin(T * PI / B / 2) * .1 }), 1.3); beside(T, t, now); chorus(T, 672, { d: 118, kick: now > 0 ? .42 : .32 }); } }); X.restore();
    for (let i = 0; i < 90; i++) { const v = 170 + noise(i + 4) * 190, tt = t + .5, y = -40 + tt * v - noise(i) * 340, x = noise(i + 9) * W + sin(tt * 3 + i) * 30; if (y < -20 || y > H) continue; X.save(); X.translate(x, y); X.rotate(tt * 4 + i); X.scale(1, cos(tt * 7 + i)); X.fillStyle = ["#ffcf6e", "#fff1d6", "#e8263c", "#b9d8ff"][i % 4]; X.fillRect(-8, -6, 16, 12); X.restore(); }
    words(cheer, 800, 812, cheer.length > 24 ? 66 : cheer.length > 17 ? 80 : 100, STAR + .05, T); dim(end * .9, "58,8,24");
  }
  const beside = (T, t, now) => phantom(T, lerp(1800, 1262, easeOut(t / .45)), 440 + hop(T, 12), 210, { turn: now > 0 ? -.12 + sin(T * 30) * .015 : sway(T, .12), open: now > 0 && T < LEN - .5 ? 2 : sings(T) });

  const SCENES = [[0, shiny], [LOSE, ghosts], [SWING, wide], [RIDE, ride], [VAMP, (T) => wide(T, true)], [BOW, bow], [STAR, star]];
  return (T) => { X.setTransform(X.canvas.width / W, 0, 0, X.canvas.width / W, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = "source-over"; X.fillStyle = "#3a0a18"; X.fillRect(0, 0, W, H); X.save(); SCENES.findLast(([a]) => T >= a - 1e-6)?.[1](max(0, T)); X.restore(); if ((T >= LOSE && T < SWING - .4) || (T >= BOW && T < STAR)) surtitles(song(T)); };
}
