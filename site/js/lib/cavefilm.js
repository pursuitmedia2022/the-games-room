// Doodle Duel's intro film, "Off the Wall" (Kevin 2026-12-26: "i like the drawings on the wall concept... Why dont we do a cool intro video up using that idea"). The cave paintings hear the
// players stomping, climb down to dance with them, then pull everybody into the wall. It is a music video for Ooga Ooga Draw: no talking, no writing. It stars the chips of whoever is
// playing, turned into cave paintings by paintify(). lib/film.js plays it, the pictures come from tools/doodle-duel/filmpack.py, and the song is the game's own theme (track oogadraw).
// The winner's film, "Larger Than Life" (his pick the same day), is further down: the stick people paint the winner's portrait, get it badly wrong, then paint it as big as the wall, and it
// dances. Same song without its middle (track largerthanlife, tools/sounds/cavewin.py).
// TO CHANGE THEM: edit the scenes, then film the slow TVs' copy again (tools/doodle-duel/film.mjs).
import { castOf } from "./film.js";

const W = 1600, H = 900, LEN = 30.9, DIR = "/brand/doodle-duel/", LOGO = "/brand/games/fx/doodle-duel-", PICS = {}; let loading = null;
const pic = (n) => new Promise((done) => { const i = new Image(), key = n.split("/").pop().replace("doodle-duel-", "p-"); i.onload = () => { PICS[key] = i; done(true); }; i.onerror = () => done(false); i.src = `${n[0] === "/" ? "" : DIR}${n}.webp`; });
const FILES = ["film/stage", "film/mammoth", "wall", "embers", "flame", `${LOGO}stone`, `${LOGO}mammoth`, `${LOGO}hunter`];
/** Fetch everything the film needs, while people are still in the lobby. */
const load = () => (loading ||= Promise.all(FILES.map(pic)).then((l) => { const ok = l.every(Boolean); if (!ok) loading = null; return ok; }));
export const WALL_FILM = { look: "wall", label: "Doodle Duel intro film", song: "oogadraw", length: LEN, video: DIR + "film/intro.mp4", busy: 7.6, load, make: async (ctx, players) => offTheWall(ctx, await castOf(players)) };
/** winners are players. */
export const largerFilm = (winners) => ({ look: "wall", label: "The winner's film", song: "largerthanlife", length: WIN_LEN, video: DIR + "film/win.mp4", busy: 9, load, make: async (ctx, players) => offTheWall(ctx, await castOf(players), winners.map((p) => players.indexOf(p))) });

const { sin, cos, abs, PI, exp, floor, min, max } = Math, TAU = PI * 2;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3, easeIn = (t) => clamp(t) ** 3, ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - floor(s); };
const BEAT = 60 / 128, B = (n) => .045 + n * BEAT, WIN_LEN = 19.2; // the song keeps strict time, so every cut and every hit is on a beat
const RED = "#a3200f", OCHRE = "#d08a10", BLUE = "#24549c", WHITE = "#fff0d2", BLACK = "#20100a", PAINT = [RED, WHITE, BLUE, BLACK, OCHRE], rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));

/** The winner's film is timed by the song too: it starts where the band comes in (beat 15) and leaves out beats 29 to 37. */
const songAt = (now) => now + B(15) + (now >= 14 * BEAT ? 8 * BEAT : 0);

/** Turns a picture into a cave painting in three paints: dark lines, the main colour, and pale patches, rubbed on so the rock shows through. */
function paintify(pic, w, h, color) {
  const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d", { willReadFrequently: true }); g.drawImage(pic, 0, 0, w, h);
  const im = g.getImageData(0, 0, w, h), d = im.data, main = rgb(color === BLACK ? "#5a2a17" : color), dk = rgb(BLACK), pale = rgb(color === WHITE ? OCHRE : WHITE);
  for (let i = 0; i < d.length; i += 4) { const p = i / 4, x = p % w, y = (p / w) | 0, lum = d[i] * .3 + d[i + 1] * .59 + d[i + 2] * .11 + (noise(p) - .5) * 26, to = lum < 72 ? dk : lum > 176 ? pale : main, rub = noise((x >> 1) + (y >> 1) * 977); d[i] = to[0]; d[i + 1] = to[1]; d[i + 2] = to[2]; d[i + 3] = d[i + 3] < 90 + rub * 90 ? 0 : rub < .07 ? 95 : 205 + rub * 50; }
  g.putImageData(im, 0, 0); return c;
}

/** Specks and scratches, to rub out of a painted shape. */
function grain() { const c = document.createElement("canvas"); c.width = c.height = 256; const g = c.getContext("2d"); for (let i = 0; i < 5200; i++) { g.globalAlpha = .15 + noise(i) * .4; const l = noise(i * 5) ** 3; g.fillRect(noise(i * 3) * 256, noise(i * 7) * 256, 1 + l * 9, 1 + (l > .5 ? 0 : noise(i * 11))); } return c; }

export function offTheWall(X, stars, wins = null) {
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  const camera = (x, y, zoom) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-clamp(x, 800 / zoom - 14, W - 800 / zoom + 14), -clamp(y, 450 / zoom, H - 450 / zoom)); };
  const shake = (t, much = 16) => { if (t >= 0 && t < .5) { const k = much * (1 - t / .5); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const shadow = (x, y, w, a = .45) => { X.fillStyle = `rgba(20,6,2,${a})`; X.beginPath(); X.ellipse(x, y, w, w * .14, 0, 0, 7); X.fill(); };
  const beat = (T) => (T - .045) / BEAT;
  /** 1 on the beat, dying away before the next; every = how many beats apart. */
  const hit = (T, every = 1, from = 0) => { const b = beat(T) - from; return b < 0 ? 0 : exp(-((b % every) * BEAT) * 9); };
  const hop = (T, phase = 0) => abs(sin((beat(T) + phase) * PI)); // up between the beats, down on them
  /** One of the players. x, y = the middle of the chip, d = how wide it is. */
  const chip = (i, x, y, d, o) => at(x, y, () => X.drawImage(stars[i].chip, -d * .72, -d * .83, d * 1.44, d * 1.5), o);
  /** Up and down in time, a little squashed as they land. */
  const jumper = (i, x, y, d, T, { high = 40, phase = 0, lean = .12, ground = 1 } = {}) => { const h = hop(T, phase), s = 1 - h; if (ground) shadow(x, y + d * .52, d * (.5 - h * .12)); chip(i, x, y - h * high, d, { turn: sin((beat(T) + phase) * PI) * lean, sx: 1 + s * .07, sy: 1 - s * .07 }); };
  const glow = (x, y, r, a, c = "255,170,70") => { if (a <= 0) return; const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); };
  const dark = (x, y, r, a) => { const g = X.createRadialGradient(x, y, r * .3, x, y, r); g.addColorStop(0, "rgba(14,5,2,0)"); g.addColorStop(1, `rgba(14,5,2,${a})`); X.fillStyle = g; X.fillRect(-300, -300, W + 600, H + 600); };
  const beams = (T, a = .3) => { X.save(); X.globalCompositeOperation = "lighter"; for (let i = 0; i < 6; i++) { const n = floor(beat(T)), c = ["255,176,60", "255,92,50", "90,150,255"][(i + n) % 3], x = 180 + i * 250, to = x + sin(beat(T) * PI / 4 + i * 1.3) * 330, g = X.createLinearGradient(x, -20, to, 800); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.beginPath(); X.moveTo(x - 14, -20); X.lineTo(x + 14, -20); X.lineTo(to + 130, 820); X.lineTo(to - 130, 820); X.fill(); } X.restore(); };
  const cave = () => X.drawImage(PICS.stage, -20, -3, 1640, 906);
  const flame = (x, y, k, T, seed = 0) => { const f = 1 + sin(T * 17 + seed) * .09 + sin(T * 29 + seed) * .06; at(x, y, () => X.drawImage(PICS.flame, -86, -384, 173, 384), { sx: k * (2 - f), sy: k * f, turn: sin(T * 9 + seed) * .06 }); };
  const dust = (x, y, u, w, seed = 0, n = 18) => { if (u <= 0 || u >= 1) return; for (let i = 0; i < n; i++) { const a = noise(i + seed) * PI, v = easeOut(u) * w * (.35 + noise(i * 3 + seed)); X.fillStyle = `rgba(214,158,98,${.55 * (1 - u)})`; X.beginPath(); X.arc(x + cos(a) * v, y - sin(a) * v * .4, w * (.08 + .14 * noise(i * 7 + seed)) * (.4 + u), 0, 7); X.fill(); } };
  /** Paint flicked into the air, falling. */
  const flicks = (t, x, y, n = 50, seed = 0, power = 1) => { if (t < 0 || t > 2.4) return; for (let i = 0; i < n; i++) { const a = -PI * (.12 + .76 * noise(i + seed)), v = (420 + 780 * noise(i * 3 + seed)) * power; X.fillStyle = PAINT[i % 4]; X.beginPath(); X.ellipse(x + cos(a) * v * t, y + sin(a) * v * t + 820 * t * t, 6 + 9 * noise(i * 5), 5 + 5 * noise(i * 7), a + t * 5, 0, 7); X.fill(); } };
  const hand = (x, y, k, c, turn = 0) => at(x, y, () => { X.fillStyle = c; X.strokeStyle = c; X.lineCap = "round"; X.beginPath(); X.ellipse(0, 12, 28, 32, 0, 0, 7); X.fill(); [[-.95, 46, 15], [-.38, 66, 13], [0, 72, 13], [.36, 66, 13], [1.25, 48, 14]].forEach(([a, l, w]) => { X.lineWidth = w; X.beginPath(); X.moveTo(sin(a) * 18, 8 - cos(a) * 18); X.lineTo(sin(a) * l, 8 - cos(a) * l); X.stroke(); }); }, { turn, sx: k, sy: k });
  const colorOf = (i) => PAINT[i % 5], painted = stars.map((s, i) => paintify(s.chip, 432, 450, [RED, BLUE, BLACK, OCHRE][i % 4])), beast = paintify(PICS.mammoth, 564, 392, RED);
  /** A player as a cave painting, the same size and place chip() would put them. */
  const paint = (i, x, y, d, o) => at(x, y, () => X.drawImage(painted[i], -d * .72, -d * .83, d * 1.44, d * 1.5), o);
  const mammoth = (x, y, w, o = {}) => at(x, y, () => { const k = w / 564; X.drawImage(beast, -w / 2, -392 * k, w, 392 * k); }, { ...o, sx: (o.sx ?? 1) * (o.flip ? -1 : 1) });
  const fire = (x, y, k, T) => { glow(x, y - 90 * k, 620 * k * (1 + sin(T * 19) * .04), .5); at(x, y, () => X.drawImage(PICS.embers, -212, -190), { sx: k, sy: k }); flame(x - 42 * k, y - 74 * k, .62 * k, T, 1); flame(x + 46 * k, y - 70 * k, .56 * k, T, 5); flame(x, y - 62 * k, .86 * k, T, 3); };
  /** Nothing but the wall, sliding along by off. */
  const rock = (off = 0, shade = 0) => { const w = 1660, n = floor(off / w); for (let i = n; i <= n + 1; i++) at(i * w - off + w / 2, H / 2, () => X.drawImage(PICS.wall, 70, 60, 750, 640, -w / 2 - 1, -530, w + 2, 1060), { sx: i % 2 ? -1 : 1 }); if (shade) { X.fillStyle = `rgba(40,14,4,${shade})`; X.fillRect(-300, -300, W + 600, H + 600); } };

  /* ---------- the stick people ---------- */
  /** One of them, feet at x, y and h tall. arms and legs are how far each is swung out (0 = down, PI = up), glowing = freshly off the wall. */
  const pad = Object.assign(document.createElement("canvas"), { width: 560, height: 560 }), P = pad.getContext("2d"), rub = P.createPattern(grain(), "repeat");
  function stick(x, y, h, color, { arms = [.6, .6], legs = [.35, .35], lean = 0, look = 0, bend = .35, spear = 0, glowing = 0, sy = 1 } = {}) {
    if (glowing) glow(x, y - h * .5, h * .75, .6 * glowing, color === BLUE ? "120,180,255" : "255,220,120");
    const size = min(560, h * 2.1), u = size / 210, c = P; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "source-over"; c.clearRect(0, 0, size + 2, size + 2); c.setTransform(u, 0, 0, u, size / 2, size * .76); c.lineCap = c.lineJoin = "round";
    /** A brush stroke that starts thick and ends thin. */
    const stroke = (x0, y0, x1, y1, w0, w1) => { const a = Math.atan2(y1 - y0, x1 - x0), nx = -sin(a), ny = cos(a); c.beginPath(); c.arc(x0, y0, w0, 0, 7); c.fill(); c.beginPath(); c.arc(x1, y1, w1, 0, 7); c.fill(); c.beginPath(); c.moveTo(x0 + nx * w0, y0 + ny * w0); c.lineTo(x1 + nx * w1, y1 + ny * w1); c.lineTo(x1 - nx * w1, y1 - ny * w1); c.lineTo(x0 - nx * w0, y0 - ny * w0); c.fill(); };
    const body = (e) => { const limb = (x0, y0, a, l, k, w, end) => { const mx = x0 + sin(a) * l, my = y0 + cos(a) * l, ex = mx + sin(a + k) * l, ey = my + cos(a + k) * l; stroke(x0, y0, mx, my, w + e, w * .62 + e); stroke(mx, my, ex, ey, w * .66 + e, end + e); return [ex, ey]; };
      for (const [s, a] of [[-1, -legs[0]], [1, legs[1]]]) { const [fx, fy] = limb(s * 2.4, -44, a, 22, -s * bend, 4.6, 1.7); stroke(fx, fy, fx + s * 6, fy + .5, 1.9 + e, 1.2 + e); }
      c.save(); c.translate(0, -43); c.rotate(lean); c.beginPath(); c.moveTo(-8.5 - e, -33 - e); c.quadraticCurveTo(0, -36 - e, 8.5 + e, -33 - e); c.quadraticCurveTo(2.5 + e, -16, 5.5 + e, 2 + e); c.lineTo(9 + e, 10 + e); c.lineTo(2, 7 + e); c.lineTo(-3, 12 + e); c.lineTo(-8 - e, 7 + e); c.lineTo(-5 - e, 0); c.quadraticCurveTo(-2.5 - e, -16, -8.5 - e, -33 - e); c.fill(); // chest, waist and a scrap of hide
      const hold = limb(7.5, -31.5, arms[1], 16, .5, 3, 1.4); const other = limb(-7.5, -31.5, -arms[0], 16, -.5, 3, 1.4); for (const [hx, hy] of [hold, other]) for (const f of [-.7, 0, .7]) { const a = Math.atan2(hy + 31, hx) + f; stroke(hx, hy, hx + cos(a) * 4, hy + sin(a) * 4, 1 + e, .6 + e); }
      if (spear) { stroke(hold[0] - 34, hold[1] + 13, hold[0] + 34, hold[1] - 13, 1.1 + e, 1.1 + e); c.beginPath(); c.moveTo(hold[0] + 50 + e, hold[1] - 19 - e); c.lineTo(hold[0] + 31 - e, hold[1] - 19 - e); c.lineTo(hold[0] + 36, hold[1] - 6 + e); c.fill(); }
      stroke(0, -34, 0, -41, 2.4 + e, 2 + e); c.save(); c.translate(0, -46); c.rotate(look); c.beginPath(); c.ellipse(0, 0, 6 + e, 7.4 + e, 0, 0, 7); c.fill(); for (let i = -3; i < 4; i++) stroke(i * 1.5, -4, i * 3.6 - 1.5, -15 + abs(i) * 2.6 - (i % 2 ? 3 : 0), 1.7 + e, .5 + e); c.restore(); c.restore(); };
    c.fillStyle = color; body(0); c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = "destination-out"; c.fillStyle = rub; c.fillRect(0, 0, size, size); // rubbed on, so the rock shows through
    if (glowing) { c.globalCompositeOperation = "destination-over"; c.setTransform(u, 0, 0, u, size / 2, size * .76); c.fillStyle = color === WHITE ? "#c9601c" : "#ffe9b0"; body(1.3); }
    X.drawImage(pad, 0, 0, size, size, x - h * 1.05, y - h * 1.596 * sy, h * 2.1, h * 2.1 * sy);
  }
  /** The same stick person, dancing. move picks one of four steps. */
  function dancer(x, y, h, color, T, move = 0, o = {}) {
    const b = beat(T) + (o.phase || 0), s = sin(b * PI), up = abs(s), k = sin(b * TAU), ph = [
      { arms: [2.3 + k * .5, 2.3 - k * .5], legs: [.3 + max(0, s) * 1.1, .3 + max(0, -s) * 1.1], lean: s * .16 }, { arms: [1.6 + s * 1.2, 1.6 - s * 1.2], legs: [.55, .55], lean: s * .25, bend: .9 - up * .6 },
      { arms: [2.8, 2.8], legs: [.2 + up * .9, .2 + up * .9], lean: 0, bend: .5 }, { arms: [.9 + k * .4, 2.7], legs: [.25, .4 + up * .9], lean: -.14 + s * .1 }][move % 4];
    stick(x, y - up * h * (move % 4 === 2 ? .3 : .13), h, color, { look: s * .2, ...ph, ...o });
  }
  const runner = (x, y, h, color, T, o = {}) => { const r = beat(T) * TAU * 1.0 + (o.phase || 0), s = sin(r); stick(x, y - abs(cos(r)) * h * .1, h, color, { arms: [.5 + s * .9, 1.5], legs: [.15 + s * .95, .15 + s * .95], lean: .24, bend: .7, spear: 1, ...o }); };
  /* ---------- the painted animals and the painted country ---------- */
  function deer(x, y, h, color, T, seed = 0) { const r = beat(T) * TAU + seed, up = abs(sin(r / 2)) * 16; at(x, y - up * h / 100, () => { X.scale(h / 100, h / 100); X.fillStyle = X.strokeStyle = color; X.lineCap = X.lineJoin = "round";
    X.beginPath(); X.moveTo(-46, -56); X.quadraticCurveTo(-10, -74, 28, -60); X.lineTo(48, -88); X.lineTo(66, -84); X.lineTo(64, -76); X.lineTo(50, -72); X.quadraticCurveTo(44, -44, 26, -38); X.quadraticCurveTo(-10, -34, -40, -40); X.closePath(); X.fill(); X.lineWidth = 5; [[-38, 1], [-30, -1], [18, 1], [28, -1]].forEach(([lx, s], i) => { const a = sin(r + i * .5) * .85 * s; X.beginPath(); X.moveTo(lx, -44); X.lineTo(lx + sin(a) * 22, -44 + cos(a) * 22); X.lineTo(lx + sin(a) * 22 + sin(a - .5) * 22, -44 + cos(a) * 22 + cos(a - .5) * 22); X.stroke(); });
    X.lineWidth = 3.4; for (const s of [0, 9]) { X.beginPath(); X.moveTo(52, -87); X.quadraticCurveTo(40 + s, -104, 52 + s * 1.6, -124); X.moveTo(46 + s * .8, -102); X.lineTo(34 + s, -112); X.moveTo(47 + s, -112); X.lineTo(62 + s, -118); X.stroke(); } }); }
  const bird = (x, y, k, color, T, seed = 0) => at(x, y, () => { const f = sin(T * 13 + seed) * 20; X.strokeStyle = color; X.lineWidth = 9; X.lineCap = "round"; X.beginPath(); X.moveTo(-44, -f); X.quadraticCurveTo(-18, -18 - f * .4, 0, 4); X.quadraticCurveTo(18, -18 - f * .4, 44, -f); X.stroke(); }, { sx: k, sy: k });
  const sun = (x, y, r, T, color = OCHRE) => at(x, y, () => { X.strokeStyle = color; X.lineCap = "round"; X.lineWidth = r * .13; X.beginPath(); for (let a = 0; a < 15; a += .2) { const q = a / 15 * r * .62; X[a ? "lineTo" : "moveTo"](cos(a) * q, sin(a) * q); } X.stroke(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU, l = r * (1.05 + (i % 2) * .12 + hit(T) * .16); X.beginPath(); X.moveTo(cos(a) * r * .8, sin(a) * r * .8); X.lineTo(cos(a) * l, sin(a) * l); X.stroke(); } }, { turn: T * .5 });
  const ridge = (off, y, high, color, wide, thick) => { X.strokeStyle = X.fillStyle = color; X.lineWidth = thick; X.lineCap = X.lineJoin = "round"; X.beginPath(); for (let i = floor(off / wide) - 1; i < (off + W) / wide + 1; i++) { if (!high) X.lineTo(i * wide - off, y + noise(i) * 5); else { X.lineTo(i * wide - off, y); X.quadraticCurveTo((i + .25) * wide - off, y - high * (.7 + 1.1 * noise(i)), (i + 1) * wide - off, y); } } if (high) X.fill(); X.stroke(); };
  const volcano = (x, y, k, T) => { at(x, y, () => { X.fillStyle = BLACK; X.beginPath(); X.moveTo(-230, 0); X.quadraticCurveTo(-90, -90, -52, -270); X.lineTo(-20, -250); X.lineTo(16, -268); X.lineTo(54, -254); X.quadraticCurveTo(100, -90, 240, 0); X.fill(); X.strokeStyle = RED; X.lineWidth = 15; X.lineCap = "round"; for (const [a, b, c] of [[-26, -52, -110], [6, 14, -60], [38, 66, -130]]) { X.beginPath(); X.moveTo(a, -246); X.quadraticCurveTo(a, c - 40, b, c); X.stroke(); } }, { sx: k, sy: k }); for (let i = 0; i < 34; i++) { const t = (T * .85 + noise(i)) % 1, a = -PI / 2 + (noise(i * 3) - .5) * 1.1, v = (480 + noise(i * 5) * 260) * k; X.fillStyle = [RED, OCHRE, RED, WHITE][i % 4]; X.beginPath(); X.arc(x + cos(a) * v * t, y - 255 * k + sin(a) * v * t + 520 * k * t * t, (7 + 9 * noise(i * 7)) * k, 0, 7); X.fill(); } };
  const splat = (x, y, r, color, t, seed) => { if (t < 0) return; const e = easeOut(t / .12); X.fillStyle = color; X.beginPath(); for (let i = 0; i <= 44; i++) { const a = i / 44 * TAU, q = r * e * (.8 + .5 * noise((i % 44) + seed) * (i % 3 ? .45 : 1.15)); X.lineTo(x + cos(a) * q, y + sin(a) * q); } X.fill(); for (let i = 0; i < 9; i++) { const a = noise(i + seed) * TAU, q = r * e * (1.15 + noise(i * 3 + seed) * .55); X.beginPath(); X.arc(x + cos(a) * q, y + sin(a) * q, r * .1 * (.4 + noise(i * 5 + seed)), 0, 7); X.fill(); } };
  const print = (T, n, x, y, k, color, turn) => { const t = T - B(n); if (t > 0) hand(x, y, k * (1 + .6 * exp(-t * 16)), color, turn); };
  const tint = (color, a) => { X.save(); X.globalCompositeOperation = "multiply"; X.globalAlpha = a; X.fillStyle = color; X.fillRect(-300, -300, W + 600, H + 600); X.restore(); };

  /* ---------- the picture on the wall: "Big brown lump with legs, that's all" ---------- */
  const SKETCH = [ // [colour, how thick, from, to, points]: painted as it is sung
    ["#6b3216", 42, 10.36, 11.75, [[-150, 40], [-140, -40], [-70, -96], [10, -100], [70, -70], [96, -10], [70, 50], [-20, 66], [-110, 62], [-120, 0], [-50, -48], [30, -44], [46, 8], [-20, 24], [-76, 14]]],
    ["#6b3216", 26, 11.75, 11.95, [[-116, 60], [-120, 132]]], ["#6b3216", 26, 11.98, 12.18, [[-58, 66], [-58, 136]]], ["#6b3216", 26, 12.21, 12.41, [[10, 66], [14, 136]]], ["#6b3216", 26, 12.44, 12.64, [[62, 56], [70, 130]]],
    ["#6b3216", 22, 15.05, 15.4, [[92, -40], [136, -30], [150, 30], [140, 86], [166, 96]]], ["#fff0d2", 13, 15.45, 15.75, [[96, 6], [140, 30], [190, 14], [204, -26]]], ["#1c0e08", 17, 15.8, 15.9, [[62, -48], [64, -48]]], // now it IS a mammoth
  ];
  const soft = (p, o) => { X.moveTo(p[0][0] - o, p[0][1] - o); for (let i = 1; i < p.length - 1; i++) X.quadraticCurveTo(p[i][0] - o, p[i][1] - o, (p[i][0] + p[i + 1][0]) / 2 - o, (p[i][1] + p[i + 1][1]) / 2 - o); const e = p[p.length - 1]; X.lineTo(e[0] - o, e[1] - o); };
  function sketch(T, x, y, k = 1) { // returns where the brush is
    let tip = null; at(x, y, () => { X.lineCap = X.lineJoin = "round"; for (const [c, w, a, b, pts] of SKETCH) { if (T < a) continue; const u = clamp((T - a) / (b - a)) * (pts.length - 1), n = floor(u), p = pts.slice(0, n + 1), q = pts[n + 1]; if (q) p.push([lerp(pts[n][0], q[0], u - n), lerp(pts[n][1], q[1], u - n)]);
      X.strokeStyle = c; X.lineWidth = w; X.beginPath(); soft(p, 0); X.stroke(); X.globalAlpha = .28; X.strokeStyle = "#ffe2b0"; X.lineWidth = w * .16; X.beginPath(); soft(p, w * .2); X.stroke(); X.globalAlpha = 1; if (T < b + .06) tip = p[p.length - 1]; } }, { sx: k, sy: k }); return tip && [x + tip[0] * k, y + tip[1] * k];
  }
  const DRAWN = [1090, 235, 1.12];

  /* ---------- the scenes ---------- */
  function first(T) { // stomping round the fire, and the wall is listening
    const b = beat(T), t2 = (b % 2) * BEAT, on = clamp(.28 + b * .07); camera(800, 430, lerp(1.35, 1.12, ease(T / 3.8))); shake(t2, 6); cave(); const tap = b > 4 ? hit(T, 1) : 0;
    print(T, 0, 470, 210, 1, RED, -.2); print(T, 2, 1130, 220, 1, BLUE, .2); print(T, 4, 800, 150, 1, BLACK, 0); print(T, 6, 610, 165, .9, WHITE, .1);
    mammoth(650, 545, 370, { turn: b > 4 ? -.05 * (1 - tap) : 0, sy: 1 - tap * .06 }); // it only starts to nod at the third stomp
    [890, 1010, 1130].forEach((x, i) => (b > 5.5 + i * .4 ? dancer(x, 540, 165, RED, T, 1, { phase: 0, spear: 1 }) : stick(x, 540, 165, RED, { arms: [.5, 1.5], legs: [.5, .5], spear: 1, lean: .15 })));
    X.fillStyle = `rgba(14,5,2,${.62 - on * .5})`; X.fillRect(-20, -20, W + 40, H + 40); dark(800, 480, 1000, .9 - on * .35); fire(800, 800, .92, T);
    [[0, 300], [1, 520], [2, 1080], [3, 1300]].forEach(([i, x], n) => { const h = max(0, sin((b % 2) / 2 * PI)) ** .6 * (b < 0 ? 0 : 1); shadow(x, 795, 90 - h * 20); chip(i, x, 715 - h * 70, 165, { turn: (n % 2 ? .1 : -.1) * h, sx: 1 + (1 - h) * .05, sy: 1 - (1 - h) * .05 }); }); dust(800, 800, t2 / .7, 520, floor(b / 2) * 3, 14);
  }
  function mirror(T) { // "Ooga! Ooga! Draw!": whatever the players do, the drawings do it too
    const n = clamp(floor((beat(T) - 8) / 2), 0, 3), t = T - B(8 + n * 2), i = [4, 5, 6, 7][n], left = n % 2 === 0, c = [RED, BLUE, BLACK, WHITE][n], pop = spring(t / .16); rock(n * 700); tint(["#ffd9a0", "#ffc48a", "#ffe6b8", "#e0935a"][n], .8);
    at(800, 450, () => { X.translate(-800, -450); const far = left ? 1110 : 490; for (let k = 0; k < 9; k++) { const x = 60 + k * 185; if (abs(x - far) > 260 && abs(x - 1600 + far) > 250) dancer(x, 420, 260, [OCHRE, RED, BLUE][(k + n) % 3], T, n, { phase: k % 2 }); } dancer(far, 860, 550, c, T, [2, 0, 1, 2][n]); jumper(i, left ? 500 : 1100, 590, 370, T, { high: 150, lean: .2, ground: 0 }); }, { turn: (left ? .03 : -.03), sx: .88 + pop * .14, sy: .88 + pop * .14 });
    if (n === 3) flicks(t - .1, 800, 800, 40, 5);
  }
  const LINE = [130, 320, 500, 660, 940, 1100, 1280, 1470];
  function leap(T) { // the band comes in, and out they hop
    const t = T - B(15); camera(800, 470, lerp(1.6, 1.03, easeOut(t / .7))); shake(t, 22); cave(); beams(T, .24);
    for (let i = 0; i < 8; i++) { const from = 400 + i * 115, d = i * .05, u = clamp((t - d) / .62), x = lerp(from, LINE[i] + 45, u), y = lerp(400, 690, u) - sin(u * PI) * 260, h = lerp(120, 270, u); if (u < 1) { stick(x, y, h, colorOf(i), { arms: [2.6, 2.6], legs: [.9, .9], lean: sin(u * TAU) * .5, glowing: 1 }); } else dancer(x, y, h, colorOf(i), T, floor(beat(T) / 2) + i, { glowing: 1, phase: i % 2 }); }
    mammoth(800, 430, 300, { turn: sin(beat(T) * PI) * .07, sy: 1 - hit(T) * .06 }); fire(800, 790, .8, T); LINE.forEach((x, i) => jumper(i, x, 790, 168, T, { high: 62, phase: i % 2 * .5, lean: .16 })); flicks(t, 800, 620, 70); flicks(T - B(17), 800, 620, 40, 7);
  }
  function paints(T) { // "Got a wall. Big brown lump with legs, that's all": painted as it is sung, standing on somebody's head
    const t = T - B(20), u = ease(t / .9); camera(lerp(800, 1000, u), lerp(450, 420, u), lerp(1.03, 1.13, u)); cave(); const tip = sketch(T, ...DRAWN), done = T - 12.66, [bx, by] = tip || (done > 0 ? [DRAWN[0] + 78, DRAWN[1] + 146] : [lerp(640, DRAWN[0] - 168, u), lerp(500, DRAWN[1] + 45, u)]), sx = bx - 118, sy = by + 74, wob = sin(T * 11) * .1;
    dancer(560, 690, 270, BLUE, T, 0, { glowing: 1 }); dancer(1400, 690, 270, OCHRE, T, 1, { glowing: 1 }); dancer(700, 700, 250, WHITE, T, 3, { glowing: 1, phase: 1 }); stick(sx + 8, 760, max(120, (760 - sy - 48) / .985), RED, { arms: [2.7 + wob, 2.7 - wob], legs: [.3 + wob, .3 - wob], glowing: 1 });
    if (done < .1) at(bx, by, () => { X.strokeStyle = "#7b4a22"; X.lineWidth = 11; X.lineCap = "round"; X.beginPath(); X.moveTo(-74, 46); X.lineTo(-14, 9); X.stroke(); X.fillStyle = "#6b3216"; X.beginPath(); X.ellipse(-4, 2, 20, 11, -.55, 0, 7); X.fill(); });
    chip(1, sx, sy, 138, { turn: done > 0 ? sin(T * 16) * .2 : -.15 + sin(T * 9) * .1 }); [[0, 480], [2, 830], [3, 1270], [4, 1450]].forEach(([i, x], n) => jumper(i, x, 745, 150, T, { high: 44, phase: n % 2 * .5 }));
  }
  function chase(T) { // the guitar break: a run right along the wall
    const t = T - B(28), off = 2400 + t * 1500; X.translate(800, 450); X.rotate(-.025); X.scale(1.2, 1.2); X.translate(-880, -545); rock(off); ridge(off * .35, 800, 330, "rgba(196,92,40,.5)", 620, 3); ridge(off, 800, 0, BLACK, 300, 14); for (let i = 0; i < 9; i++) { const x = ((i * 331 - off * 1.0) % 2979 + 2979) % 2979 - 300; X.strokeStyle = BLACK; X.lineWidth = 8; X.beginPath(); for (let k = -2; k < 3; k++) { X.moveTo(x, 800); X.lineTo(x + k * 12, 768 + abs(k) * 6); } X.stroke(); }
    const go = t * 70; bird(500 + go, 170, 1.1, BLACK, T); bird(640 + go, 120, .8, BLACK, T, 2); bird(760 + go, 200, .9, BLACK, T, 4); sun(1130 - t * 60, 270, 105, T); mammoth(330 + go, 800 - hop(T) * 40, 520, { turn: -.05 + sin(beat(T) * PI) * .06 }); [[0, 690], [6, 890], [7, 1090]].forEach(([i, x], n) => paint(i, x + go, 690 - hop(T, n * .33) * 95, 190, { turn: .2 + sin((beat(T) + n * .33) * PI) * .18 })); runner(1270 + go, 800, 260, BLUE, T, { phase: 1 }); runner(1440 + go, 800, 260, OCHRE, T, { phase: 3 }); deer(1640 + go, 800, 220, BLACK, T);
    X.strokeStyle = "rgba(255,240,210,.6)"; X.lineWidth = 5; for (let i = 0; i < 12; i++) { const x = 1700 - ((T * 2600 + noise(i) * 2200) % 2200); X.beginPath(); X.moveTo(x, 80 + i * 66); X.lineTo(x + 170, 80 + i * 66); X.stroke(); }
  }
  function isIt(T) { // "Is it mammoth?": it gets a trunk, and gets up
    const b = beat(T), up = clamp((T - 15.45) * 4); camera(960, 330, 1.2 + (T - B(32)) * .06); shake(T - 15.45, 12); cave(); const k = 1.25 + up * hit(T) * .12; at(960, 300, () => sketch(T, 0, 0, k), { turn: up * sin(T * 16) * .07 }); [[RED, 620], [BLUE, 1290]].forEach(([c, x], i) => stick(x, 660 - up * abs(sin(T * 9)) * 50, 250, c, { arms: up ? [2.8, 2.8] : [i ? 1.7 : .3, i ? .3 : 1.7], look: i ? -.2 : .2, legs: [.3, .3], glowing: 1 })); jumper(1, 770, 640, 150, T, { high: 30 }); jumper(2, 1150, 640, 150, T, { high: 30, phase: .5 }); if (up) for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = 260 + up * 40; X.strokeStyle = WHITE; X.lineWidth = 9; X.lineCap = "round"; X.beginPath(); X.moveTo(960 + cos(a) * r, 310 + sin(a) * r * .75); X.lineTo(960 + cos(a) * (r + 40), 310 + sin(a) * (r + 40) * .75); X.stroke(); }
  }
  function orPaul(T) { // "Is it Paul?": the light finds one stick person, who is not
    const t = T - B(34), no = sin(t * 19) * clamp((t - .25) * 6); rock(300, .5); const g = X.createLinearGradient(0, 0, 0, 820); g.addColorStop(0, "rgba(255,236,180,.75)"); g.addColorStop(1, "rgba(255,226,160,.15)"); X.fillStyle = g; X.beginPath(); X.moveTo(750, -10); X.lineTo(850, -10); X.lineTo(1150, 900); X.lineTo(450, 900); X.fill();
    stick(800, 850, 640 * (.9 + spring(t / .18) * .1), WHITE, { arms: t > .3 ? [1.9 + no * .1, 1.9 - no * .1] : [.3, .3], legs: [.2, .2], look: no * .38, bend: .2 }); X.fillStyle = "#9fdcff"; for (const s of [-1, 1]) { const u = (t * 1.6 + (s > 0 ? .4 : 0)) % 1; X.globalAlpha = 1 - u; X.beginPath(); X.ellipse(800 + s * (110 + u * 60), 230 + u * u * 130, 10, 15, -s * .4, 0, 7); X.fill(); } X.globalAlpha = 1;
    [[4, 170], [5, 400], [6, 1200], [7, 1430]].forEach(([i, x], n) => chip(i, x, 790 - hop(T, n * .5) * 16, 240, { turn: (x < 800 ? .16 : -.16) + sin(T * 6 + n) * .03 }));
  }
  const SPOTS = [[260, 280], [1010, 640], [620, 280], [1370, 280], [260, 640], [990, 280], [620, 640], [1370, 640]];
  function splats(T) { // "Before words!": and in they go, SPLAT, one after another
    const t = T - B(37), lands = (i) => .2 + i * BEAT * .5; let j = 0; for (let i = 0; i < 8; i++) { const a = t - lands(i); if (a > 0 && a < .2) j = (1 - a / .2) * 13; } X.translate(sin(T * 95) * j, cos(T * 80) * j); X.translate(800, 450); X.scale(1.03 + hit(T) * .015, 1.03 + hit(T) * .015); X.translate(-800, -450); rock(1660); SPOTS.forEach(([x, y], i) => { const a = t - lands(i); if (a > 0) { splat(x, y, 165, [OCHRE, WHITE, OCHRE, BLUE, RED, WHITE, OCHRE, OCHRE][i], a, i * 9); paint(i, x, y - hop(T, i * .5) * 18, 225 * (1 + exp(-a * 14) * .25), { turn: sin((beat(T) + i) * PI) * .1 }); } });
    SPOTS.forEach(([x, y], i) => { const u = (t - lands(i) + .34) / .34; if (u > 0 && u <= 1) { const e = u * u * .4 + u * .6; chip(i, lerp(x < 800 ? 300 : 1300, x, e), lerp(1150, y, e) - sin(u * PI) * 160, lerp(620, 230, e), { turn: (1 - u) * (i % 2 ? 5 : -5) }); } }); SPOTS.forEach(([x, y], i) => flicks(t - lands(i), x, y, 9, i * 4, .6));
  }
  function wheel(T) { // round and round the painted sun
    const t = T - B(41), n = floor(beat(T)), r = t * 1.1; rock(900); tint(["#ffb070", "#ffd9a0", "#e58a66", "#ffe6b8"][((n % 4) + 4) % 4], .85); at(800, 450, () => { const k = lerp(1.35, .98, easeOut(t / 1.2)) + hit(T) * .03; X.scale(k, k); sun(0, 0, 150, T, RED);
      for (let i = 0; i < 24; i++) at(0, 0, () => dancer(0, -585, 170, [RED, WHITE, BLUE, BLACK][i % 4], T, floor(i / 4), { phase: i % 2 }), { turn: -r * .7 + i / 24 * TAU }); for (let i = 0; i < 14; i++) { const a = r * 1.2 + i / 14 * TAU; X.fillStyle = OCHRE; X.beginPath(); X.arc(cos(a) * 520, sin(a) * 520, 17, 0, 7); X.fill(); }
      for (let i = 0; i < 8; i++) at(0, 0, () => paint(i, 0, -345 - hop(T, i * .5) * 34, 200, { turn: sin((beat(T) + i) * PI) * .16 }), { turn: r + i / 8 * TAU }); });
  }
  function ride(T) { // "Draw it on the wall!": everybody rides, and the world is painted as they go
    const t = T - B(45), near = T >= B(49), off = 5200 + t * 760; X.save(); if (near) { X.translate(800, 450); X.scale(1.22, 1.22); X.translate(-810, -495); } rock(off); sun(1330 - t * 40, 200, 120, T); volcano(420 - t * 70 + (near ? 330 : 0), 640, 1.05, T); ridge(off * .4, 815, 250, "rgba(163,32,15,.26)", 520, 3); ridge(off, 815, 0, BLACK, 300, 16); for (let i = 0; i < 8; i++) { const x = 1420 - (T - B(45 + i)) * 760, a = T - B(45 + i); if (a > 0) hand(x, 250 + (i % 2) * 90, 1.15 * (1 + .6 * exp(-a * 16)), [RED, BLUE, WHITE, BLACK][i % 4], (noise(i) - .5) * .8); }
    [0, 1, 2].forEach((i) => bird(760 + i * 130 + t * 30, 120 + (i % 2) * 60, 1, BLACK, T, i * 2)); const lift = hop(T) * 34, rock2 = sin(beat(T) * PI) * .05; at(790, 815 - lift, () => { mammoth(0, 0, 590); [[0, -150, -395], [1, -25, -430], [2, 95, -480]].forEach(([i, x, y], n) => paint(i, x, y - hop(T, .5 + n * .2) * 40, 175, { turn: sin((beat(T) + n) * PI) * .15 })); }, { turn: rock2 });
    deer(1330, 815, 250, OCHRE, T); paint(5, 1310, 590 - hop(T, .3) * 40, 170, { turn: .1 + sin(beat(T) * PI) * .1 }); deer(250, 815, 230, BLACK, T, 2); paint(4, 235, 605 - hop(T, .6) * 40, 165, { turn: .1 - sin(beat(T) * PI) * .1 }); runner(1530, 815, 200, RED, T); runner(60, 815, 200, BLUE, T, { phase: 2 }); X.restore();
  }
  function shouts(T) { // "Ooga! Ooga!": right up close
    const n = clamp(floor(beat(T) - 53), 0, 2), t = T - B(53 + n), pop = .86 + spring(t / .14) * .16; rock(n * 800 + 200); tint(["#ff9a6a", "#ffd9a0", "#ffb070"][n], .85); for (let i = 0; i < 20; i++) { const a = i / 20 * TAU + n; X.fillStyle = [WHITE, OCHRE, WHITE][n]; X.globalAlpha = .55; X.beginPath(); X.moveTo(800 + cos(a - .05) * 1100, 450 + sin(a - .05) * 1100); X.lineTo(800 + cos(a + .05) * 1100, 450 + sin(a + .05) * 1100); X.lineTo(800 + cos(a) * 430, 450 + sin(a) * 430); X.fill(); } X.globalAlpha = 1; at(800, 480, () => { if (n === 1) mammoth(-60, 480, 1250, { turn: sin(T * 24) * .02 }); else paint(n ? 3 : 6, 0, 30, 560, { turn: (n ? 1 : -1) * (.1 + sin(T * 26) * .03) }); }, { sx: pop, sy: pop });
  }
  const RING = [[175, 250], [300, 480], [130, 700], [390, 740], [1210, 740], [1300, 480], [1470, 700], [1430, 250]];
  function hush(T) { // not a sound. Everybody looks up, and the shadow gets bigger
    const t = T - B(56), u = clamp(t / (B(60) - B(56))); camera(800, 450, lerp(1.05, 1.02, ease(u))); rock(2600); const d = X.createRadialGradient(800, 430, 0, 800, 430, lerp(60, 620, easeIn(u))); d.addColorStop(0, `rgba(20,6,2,${.4 + .4 * u})`); d.addColorStop(1, "rgba(20,6,2,0)"); X.fillStyle = d; X.fillRect(0, 0, W, H); X.fillStyle = `rgba(20,6,2,${.2 * u})`; X.fillRect(-50, -50, W + 100, H + 100);
    RING.forEach(([x, y], i) => paint(i, x + sin(T * 34 + i) * 3 * u, y, 190, { turn: (x < 800 ? .3 : -.3) * ease(t / .25) * .8 })); [565, 715, 875, 1035].forEach((x, i) => { const run = easeIn((u - .72) / .28); stick(x + (x < 800 ? -1 : 1) * run * 60, 865, 230, [BLUE, RED, BLACK, WHITE][i], { arms: run > 0 ? [2.8, 2.8] : [.35, .35], legs: run > 0 ? [.9, .9] : [.2, .2], look: x < 800 ? .35 : -.35 }); }); if (u > .85) { const e = easeIn((u - .85) / .15); X.globalAlpha = 1; at(800, lerp(-300, 380, e), () => logo(0, 0, 1040, 0)); }
  }
  /** The logo, w wide with its middle at x, y: the stone, and the hunt running along the foot of it. */
  function logo(x, y, w, t) { at(x, y, () => { X.drawImage(PICS["p-stone"], -469, -257, 938, 514); X.save(); X.beginPath(); X.rect(-287, 142, 610, 94); X.clip(); [["p-mammoth", 150, 84, 0], ["p-hunter", 81, 60, 205], ["p-hunter", 81, 60, 315], ["p-hunter", 81, 60, 425]].forEach(([n, a, b, off], i) => { const px = -330 + t * 290 - off; at(px, 232 - abs(sin(t * 11 + i)) * 7, () => X.drawImage(PICS[n], -a / 2, -b, a, b), { turn: sin(t * 11 + i) * .08 }); }); X.restore(); }, { sx: w / 938, sy: w / 938 }); }
  function crash(T) { // the last stomp
    const t = T - B(60), s = exp(-t * 8) * .16; X.translate(800, 450); X.scale(1.04, 1.04); X.translate(-800, -450); shake(t, 46); rock(2600); X.fillStyle = X.strokeStyle = "rgba(40,14,4,.75)"; X.lineCap = "round"; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU + .2; let x = 800 + cos(a) * 330, y = 390 + sin(a) * 190; const l = 150 * easeOut(t / .12) * (.6 + noise(i)); for (let k = 0; k < 3; k++) { const q = a + (noise(i * 5 + k) - .5) * 1.1; X.lineWidth = 11 - k * 3.4; X.beginPath(); X.moveTo(x, y); x += cos(q) * l * .5; y += sin(q) * l * .5; X.lineTo(x, y); X.stroke(); } } // the wall cracks where it lands
    const thrown = (i) => exp(-t * 3.2) * 240 * abs(sin(t * 7 + i * .4)); RING.forEach(([x, y], i) => paint(i, x, y - thrown(i) - hop(T, i * .5) * 14, 195, { turn: sin(t * 6 + i) * .14 })); [565, 715, 875, 1035].forEach((x, i) => dancer(x, 865 - thrown(i) * .5, 230, [BLUE, RED, BLACK, WHITE][i], T, i === 1 ? 2 : i, { phase: i % 2 })); for (const d of [-1, 0, 1]) dust(800 + d * 260, 560, t / .8, 420, 20 + d, 16);
    at(800, 370, () => logo(0, 0, 760, t), { sx: 1 + s, sy: 1 - s }); if (t < .12) { X.fillStyle = `rgba(255,236,190,${.8 * (1 - t / .12)})`; X.fillRect(-60, -60, W + 120, H + 120); } flicks(t, 800, 560, 80, 3, 1.15);
  }


  /* ---------- the winner's film ---------- */
  const seats = wins || [0], others = stars.map((_, i) => i).filter((i) => !seats.includes(i)), LOOKS = [RED, BLUE, OCHRE, BLACK], big = wins ? LOOKS.map((c, k) => seats.map((i, n) => (seats.length > 2 && n % 4 !== k ? null : paintify(stars[i].chip, 720, 750, c)))) : []; // everybody who tied is in it
  /** The painted winner, d wide, in one of the four paints. With a tie they take turns, or stand side by side when all is set. */
  const giant = (x, y, d, look, o = {}) => { const n = seats.length, show = o.all && n > 1 ? seats.map((_, k) => k) : [(o.turn4 ?? look) % n], s = d / (show.length > 1 ? max(1.5, show.length * .72) : 1); show.forEach((k, j) => { const c = big[look][k] || big.map((l) => l[k]).find(Boolean); at(x + (j - (show.length - 1) / 2) * s * 1.12, y, () => X.drawImage(c, -s * .72, -s * .83, s * 1.44, s * 1.5), o); }); };
  /** The real winner, or winners. */
  const star = (x, y, d, o = {}) => { const n = seats.length, s = d / (n > 1 ? min(2.2, .75 + n * .3) : 1); seats.forEach((i, j) => chip(i, x + (j - (n - 1) / 2) * s * 1.06, y, s, o)); };
  const brush = (x, y, k, color, turn = 0) => at(x, y, () => { X.strokeStyle = "#7b4a22"; X.lineWidth = 11; X.lineCap = "round"; X.beginPath(); X.moveTo(-74, 46); X.lineTo(-14, 9); X.stroke(); X.fillStyle = color; X.beginPath(); X.ellipse(-4, 2, 22, 13, -.55, 0, 7); X.fill(); }, { sx: k, sy: k, turn });
  const row = (T, y, d, high = 40) => others.forEach((i, n) => { const x = lerp(110, 1490, others.length > 1 ? n / (others.length - 1) : .15); jumper(i, x, y, d, T, { high, phase: n % 2 * .5 }); });
  function sitter(T) { // everybody hops down with a brush, and looks at the winner
    const t = T - B(15); camera(800, 480, lerp(1.6, 1.04, easeOut(t / .7))); shake(t, 20); cave(); beams(T, .26); glow(800, 560, 420, .6); for (let i = 0; i < 6; i++) { const u = clamp((t - i * .05) / .55), tx = [210, 390, 560, 1040, 1210, 1390][i], x = lerp(500 + i * 120, tx, u), y = lerp(380, 720, u) - sin(u * PI) * 240; if (u < 1) stick(x, y, lerp(120, 290, u), colorOf(i), { arms: [2.6, 2.6], legs: [.9, .9], glowing: 1 }); else { const b = abs(sin(beat(T) * PI)); stick(x, y - b * 26, 290, colorOf(i), { arms: tx < 800 ? [.7, 2 + b * .3] : [2 + b * .3, .7], legs: [.3, .3], look: tx < 800 ? .15 : -.15, glowing: 1 }); brush(x + (tx < 800 ? 152 : -122), y - (tx < 800 ? 326 : 358) - b * 46, 1, colorOf(i), tx < 800 ? 0 : -1.4); } }
    row(T, 830, 118, 30); star(800, 660 - hop(T) * 60, 270, { turn: sin(beat(T) * PI) * .12 }); flicks(t, 800, 620, 60);
  }
  const LUMP = [760, 290, 1.7];
  function portrait(T) { // "Big brown lump with legs, that's all": the first go at it
    const t = T - B(20), u = ease(t / .6), done = T - 12.66; camera(800, 440, lerp(1.04, 1.1, u)); cave(); const tip = sketch(T, ...LUMP), [bx, by] = tip || (done > 0 ? [560, 520] : [lerp(430, LUMP[0] - 255, u), lerp(500, LUMP[1] + 68, u)]), sx = done > 0 ? 400 : bx - 78, reach = max(210, (745 - by) / 1.02);
    glow(1290, 560, 330, .55); stick(done > 0 ? 400 : sx, 760, done > 0 ? 300 : reach, RED, done > 0 ? { arms: [1.9, 1.9 + sin(T * 9) * .15], legs: [.2, .2], look: .3, glowing: 1 } : { arms: [.6, 2.5], legs: [.25, .25], look: .2, glowing: 1 }); if (done < 0) brush(bx, by, 1.2, "#6b3216"); dancer(210, 740, 240, BLUE, T, 1, { glowing: 1 });
    const no = clamp(done * 7) * sin(T * 21), pose = floor(beat(T) / 2) % 2; const wide = seats.length, room = wide > 1 ? 270 / min(2.2, .75 + wide * .3) * 1.06 * wide / 2 : 0; star(min(1290, 1530 - room), 640 - (done > 0 ? 0 : hop(T) * 16), 270, { turn: done > 0 ? no * .16 : pose ? .16 : -.16, sx: done > 0 ? 1 - abs(no) * .22 : 1 }); others.slice(0, 5).forEach((i, n) => jumper(i, 260 + n * 170, 830, 118, T, { high: 20, phase: n % 2 * .5 }));
    if (done > .25) { const v = (done - .25) / .7; X.fillStyle = "#9fdcff"; for (const s of [-1, 1]) { X.globalAlpha = clamp(1 - v); X.beginPath(); X.ellipse(400 + s * (60 + v * 50), 470 + v * v * 90, 10, 15, -s * .4, 0, 7); X.fill(); } X.globalAlpha = 1; }
  }
  const layer = document.createElement("canvas"); layer.width = 1280; layer.height = 720; const Y = layer.getContext("2d");
  const zig = (u, n = 7) => { const p = u * n, k = min(n - 1, floor(p)), f = p - k; return [k, k % 2 ? lerp(1240, 360, f) : lerp(360, 1240, f), 60 + (k + f) * 128]; };
  function proper(T) { // "Before words!": this time they use the whole wall
    const t = T - B(37), u = clamp(t / (B(40.6) - B(37))), [, hx, hy] = zig(u); X.translate(800, 450); X.scale(1.02 + hit(T) * .015, 1.02 + hit(T) * .015); X.translate(-800, -450); rock(300);
    Y.setTransform(1, 0, 0, 1, 0, 0); Y.globalCompositeOperation = "source-over"; Y.clearRect(0, 0, 1280, 720); Y.setTransform(.8, 0, 0, .8, 0, 0); Y.lineCap = Y.lineJoin = "round"; Y.lineWidth = 235; Y.beginPath(); Y.moveTo(360, 60); for (let i = 1; i <= 160 * u; i++) { const [, x, y] = zig(i / 160); Y.lineTo(x, y); } Y.lineTo(hx, hy); Y.stroke(); Y.globalCompositeOperation = "source-in"; { const c = big[0][0], d = 610; Y.drawImage(c, 800 - d * .72, 548 - d * .83, d * 1.44, d * 1.5); } X.drawImage(layer, 0, 0, W, H);
    [[0, BLUE], [.07, WHITE], [.14, BLACK]].forEach(([lag, c], i) => { const [k, x, y] = zig(clamp(u - lag * .5)), dir = k % 2 ? -1 : 1; stick(x - dir * (90 + i * 110), y + 130, 250, c, { arms: dir > 0 ? [2.6, 1.9] : [1.9, 2.6], legs: [.9, .3], lean: dir * .35, look: dir * .2, glowing: 1 }); if (!i) brush(x, y, 2.4, RED, dir > 0 ? 0 : -1.5); }); flicks(t % .47, hx, hy, 12, floor(t / .47) * 5, .7);
    [0, 1, 2, 3].forEach((i) => { const m = others[i]; if (m !== undefined) jumper(m, [120, 300, 1300, 1480][i], 850, 150, T, { high: 30, phase: i % 2 * .5, ground: 0 }); });
  }
  function alive(T) { // and it can dance
    const t = T - B(41), b = beat(T), s = 1 - hop(T); rock(300); tint(["#ffd9a0", "#ffb070"][abs(floor(b)) % 2], .7); shake((b % 1) * BEAT, 9); for (let i = 0; i < 22; i++) { const a = i / 22 * TAU + T * .4; X.strokeStyle = i % 2 ? OCHRE : WHITE; X.lineWidth = 22; X.lineCap = "round"; const q = 540 + (i % 2) * 40 + hit(T) * 40; X.beginPath(); X.moveTo(800 + cos(a) * q, 470 + sin(a) * q * .8); X.lineTo(800 + cos(a) * (q + 120), 470 + sin(a) * (q + 120) * .8); X.stroke(); }
    const k = .94 + spring(t / .2) * .06; giant(800 + sin(b * PI / 2) * 120, 566 - hop(T) * 52, 610 * k, 0, { all: 1, turn: sin(b * PI) * .13, sx: 1 + s * .07, sy: 1 - s * .07 }); [[90, RED], [250, BLUE], [1350, BLACK], [1510, WHITE]].forEach(([x, c], i) => dancer(x, 870, 250, c, T, i, { phase: i % 2 })); others.slice(0, 4).forEach((i, n) => paint(i, [430, 600, 1000, 1170][n], 850 - hop(T, n % 2 * .5) * 36, 135, { turn: sin((b + n) * PI) * .16 }));
  }
  function leans(T) { // "Draw it on the wall!": back in the cave, as tall as the cave
    const b = beat(T); camera(800, 470, 1.03 + hit(T) * .02); shake((b % 2) * BEAT, 10); cave(); beams(T, .34); glow(800, 380, 640, .55); giant(800, 462 - hop(T) * 40, 480, 0, { all: 1, turn: sin(b * PI) * .12, sx: 1 + (1 - hop(T)) * .05, sy: 1 - (1 - hop(T)) * .05 }); for (let i = 0; i < 6; i++) dancer([130, 290, 450, 1150, 1310, 1470][i], 725, 250, colorOf(i), T, floor(b / 2) + i, { glowing: 1, phase: i % 2 }); row(T, 825, 128, 56); star(800, 790 - hop(T, .5) * 60, 200, { turn: sin(b * PI + 1) * .14 }); flicks((T - B(45)) % 1.9, 800, 760, 34, 6);
  }
  function gallery(T) { // four times over, in every paint they have
    const n = clamp(floor(beat(T) - 49), 0, 3), t = T - B(49); rock(1660); [["#e9b04a", 0], ["#a3200f", 3], ["#24549c", 2], ["#fff0d2", 1]].forEach(([bg, look], i) => { if (i > n) return; const a = T - B(49 + i), x = 415 + (i % 2) * 770, y = 232 + floor(i / 2) * 436, k = spring(a / .16); X.save(); X.translate(x, y); X.scale(k, k); X.fillStyle = bg; X.globalAlpha = .9; X.beginPath(); for (let j = 0; j <= 40; j++) { const q = j / 40 * 4, e = floor(q) % 4, f = q - floor(q), w = 368 + noise(j % 40 + i * 41) * 14, h = 202 + noise(j % 40 + i * 77) * 12; X.lineTo([lerp(-w, w, f), w, lerp(w, -w, f), -w][e], [-h, lerp(-h, h, f), h, lerp(h, -h, f)][e]); } X.fill(); X.globalAlpha = 1; X.clip(); giant(0, 56 - hop(T, i * .5) * 20, 305, look, { turn4: i, turn: sin((beat(T) + i) * PI) * .15 }); X.restore(); }); for (let i = 0; i < 4; i++) flicks(T - B(49 + i), 415 + (i % 2) * 770, 232 + floor(i / 2) * 436, 16, i * 7, .7);
  }
  function closer(T) { // "Ooga! Ooga!"
    const n = clamp(floor(beat(T) - 53), 0, 2), t = T - B(53 + n); rock(n * 700); tint(["#ff9a6a", "#ffd9a0", "#ffb070"][n], .85); at(800, 450, () => giant(0, 80, [520, 660, 1000][n], [1, 3, 0][n], { turn4: n, turn: (n % 2 ? -1 : 1) * (.1 + sin(T * 26) * .025) }), { sx: .86 + spring(t / .14) * .16, sy: .86 + spring(t / .14) * .16 });
  }
  function lifted(T) { // not a sound: the painting bends down, and up goes the real one
    const t = T - B(56), u = clamp(t / (B(60) - B(56))); camera(800, 450, 1.03); cave(); X.fillStyle = `rgba(14,5,2,${.3 * u})`; X.fillRect(-20, -20, W + 40, H + 40); glow(800, 420, 620, .5); const up = ease((u - .22) / .7), shiver = sin(T * 32) * .012 * u; giant(800, lerp(480, 545, ease(u / .25)), 500, 0, { all: 1, turn: shiver, sy: 1 - .1 * ease(u / .25) + .08 * up }); star(800, lerp(790, 210, up), 210, { turn: sin(T * 7) * .06 });
    others.forEach((i, n) => { const x = lerp(110, 1490, others.length > 1 ? n / (others.length - 1) : .15); chip(i, x, 825, 128, { turn: (800 - x) / 900 * .4 * (1 - up * .3) }); }); [[250, BLUE], [420, WHITE], [1180, BLACK], [1350, RED]].forEach(([x, c]) => stick(x, 725, 240, c, { arms: [.4 + up * 2.3, .4 + up * 2.3], legs: [.25, .25], look: x < 800 ? .3 : -.3, glowing: 1 }));
  }
  function crowned(T) { // the last stomp
    const t = T - B(60), k = spring(t / .22), sq = exp(-t * 6) * .16; camera(800, 450, 1.03); shake(t, 46); cave(); beams(T, .4); for (let i = 0; i < 24; i++) { const a = i / 24 * TAU + t * .35, q = 330 * easeOut(t / .2); X.strokeStyle = [RED, WHITE, OCHRE, BLUE][i % 4]; X.lineWidth = 20; X.lineCap = "round"; X.beginPath(); X.moveTo(800 + cos(a) * q, 400 + sin(a) * q); X.lineTo(800 + cos(a) * (q + 110 + (i % 2) * 50), 400 + sin(a) * (q + 110 + (i % 2) * 50)); X.stroke(); } glow(800, 400, 520, .6);
    const j = (i) => exp(-t * 2.6) * 220 * abs(sin(t * 7 + i * .4)) + hop(T, i * .5) * 20; [[130, BLUE], [300, RED], [1300, BLACK], [1470, WHITE]].forEach(([x, c], i) => dancer(x, 725 - j(i) * .6, 270, c, T, i, { glowing: 1, phase: i % 2 })); star(800, 440, 420 * (.7 + k * .3), { turn: sin(t * 5) * .06, sx: 1 + sq, sy: 1 - sq }); others.forEach((i, n) => chip(i, lerp(110, 1490, others.length > 1 ? n / (others.length - 1) : .15), 825 - j(n), 135, { turn: sin(t * 6 + n) * .14 }));
    if (t < .12) { X.fillStyle = `rgba(255,236,190,${.8 * (1 - t / .12)})`; X.fillRect(-60, -60, W + 120, H + 120); } flicks(t, 800, 560, 90, 3, 1.2);
  }

  const SCENES = wins ? [[0, sitter], [B(20), portrait], [B(37), proper], [B(41), alive], [B(45), leans], [B(49), gallery], [B(53), closer], [B(56), lifted], [B(60), crowned]] : [[0, first], [B(8), mirror], [B(15), leap], [B(20), paints], [B(28), chase], [B(32), isIt], [B(34), orPaul], [B(37), splats], [B(41), wheel], [B(45), ride], [B(53), shouts], [B(56), hush], [B(60), crash]];
  const len = wins ? WIN_LEN : LEN;
  return (now) => { const T = wins ? songAt(now) : now;
    X.setTransform(X.canvas.width / W, 0, 0, X.canvas.height / H, 0, 0); X.globalAlpha = 1; X.imageSmoothingQuality = "high"; X.fillStyle = "#1f0e05"; X.fillRect(0, 0, W, H);
    const [, scene] = SCENES.findLast(([a]) => T >= a) || SCENES[0]; X.save(); scene(T); X.restore(); X.globalAlpha = 1;
    const fade = (now - len + .45) / .4; if (fade > 0) { X.fillStyle = `rgba(31,14,5,${clamp(fade)})`; X.fillRect(0, 0, W, H); }
  };
}
