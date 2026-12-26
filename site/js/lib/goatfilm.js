// The two films of Get Off My Mountain!, Kevin's picks 2026-12-26, both music videos for the yodelling song: no talking, no scene setting, straight into the music.
// "Turn It Up!", the intro: the goat is yodelling on his own on the summit while the players haul the biggest speakers in the world up his ledges. One turn of the knob brings all the
// snow down, and everybody surfs it into the valley with him right behind them. "Goat Rodeo", the winner's: he charges, the winner hops up on his horns and rides him down round the losers
// and off a jump, right across the moon. They star the chips of whoever is playing. lib/film.js plays them; tools/sounds/mountain.py makes the soundtracks, and the scenes land on their bars.
// The pictures are the game's own, the rest is drawn here. TO CHANGE ONE: edit the scenes, then film the slow TVs' copy again (tools/mountain/film.mjs).
import { castOf } from "./film.js";

const W = 1600, H = 900, LEN = 27.26, WINLEN = 23.41;
const FONT = '"Alfa Slab One"', DIR = "/brand/mountain/", PICS = {}; let loading = null;
const pic = ([key, src]) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[key] = i; done(true); }; i.onerror = () => done(false); i.src = src; });
const FILES = [["scene", DIR + "scene.webp"], ["plank", DIR + "plank.webp"], ...["scowl", "shout", "charge", "laugh", "shock", "sulk"].map((m) => [m, `${DIR}goat-${m}.webp`]), ["moon", "/brand/balls-deep/film/moon.webp"], ["logo", "/brand/games/get-off-my-mountain.webp"]];
/** Fetch everything the films need, while people are still in the lobby. */
const load = () => (loading ||= Promise.all([...FILES.map(pic), Promise.resolve(document.fonts?.load(`60px ${FONT}`)).catch(() => null)])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));

export const TURN_FILM = { look: "alps", label: "Get Off My Mountain! intro film", song: "turnitup", length: LEN, video: DIR + "film/intro.mp4", busy: 15.2, load, make: async (ctx, players) => intro(ctx, await castOf(players)) };
/** winners are players. */
export const rodeoFilm = (winners) => ({ look: "alps", label: "The winner's film", song: "goatrodeo", length: WINLEN, video: DIR + "film/win.mp4", busy: 5.2, load,
  make: async (ctx, players) => win(ctx, await castOf(players), winners.map((p) => players.indexOf(p)), winners.length > 1 ? "WINNERS!" : winners[0].name === "You" || !winners[0].name ? "YOU WIN!" : `${winners[0].name.toUpperCase()} WINS!`) });

const { sin, cos, abs, PI, floor, round, min, max, exp } = Math;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - floor(s); };
const canvas = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d")); return c; };
const BEAT = 60 / 130.0108, BAR = BEAT * 4, C = 9.384; // 130 beats a minute; C = the crowd comes in (intro)
const GOLD = "#ffd873", INK = "#0d2140";

export const intro = (X, stars) => film(X, stars);
/** up = the places in the cast of whoever won, cheer = what it says about them. */
export const win = (X, stars, up, cheer) => film(X, stars, { up, cheer });

function film(X, stars, won) {
  const all = [...stars.keys()], crowd = won ? all.filter((i) => !won.up.includes(i)) : all, START = won ? 0 : C % BEAT;
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  const flat = (fn) => { const q = X.canvas.width / W; X.save(); X.setTransform(q, 0, 0, q, 0, 0); fn(); X.restore(); }; // stays put while the camera moves
  /** Look at x, y on the painting, kept to the right of the wooden sign. */
  const camera = (x, y, zoom) => { zoom = max(zoom, 1.34); X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-clamp(x, 706 + 800 / zoom, 1900 - 800 / zoom), -clamp(y, -180 + 450 / zoom, 1080 - 450 / zoom)); };
  const shake = (t, much = 16, long = .5) => { if (t >= 0 && t < long) { const k = much * (1 - t / long); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const quake = (T, k) => X.translate(sin(T * 71) * k, cos(T * 83) * k);
  const shadow = (x, y, w, a = .3) => { X.fillStyle = `rgba(20,40,90,${a})`; X.beginPath(); X.ellipse(x, y, w, w * .16, 0, 0, 7); X.fill(); };
  const veil = (color, a) => { if (a > 0) flat(() => { X.globalAlpha = clamp(a); X.fillStyle = color; X.fillRect(0, 0, W, H); }); };
  /** One of the players. x, y = the middle of the chip, d = how wide it is. */
  const chip = (i, x, y, d, o) => at(x, y, () => X.drawImage(stars[i].chip, -d * .72, -d * .83, d * 1.44, d * 1.5), o);
  /** Him. x, y = his middle, d = how wide the picture is. He is painted looking left when he charges. */
  const goat = (mood, x, y, d, o) => at(x, y, () => X.drawImage(PICS[mood], -d / 2, -d / 2, d, d), o);
  function say(text, x, y, size, T, from, to, { turn = 0, fill = GOLD } = {}) {
    const t = T - from; if (t < 0 || T > to) return; const k = lerp(.55, 1, spring(t / .2));
    flat(() => { X.globalAlpha = clamp(t / .05) * clamp((to - T) / .08); X.translate(x, y); X.rotate(turn); X.scale(k, k); X.font = `400 ${size}px ${FONT}`; X.textAlign = "center"; X.textBaseline = "middle"; X.lineJoin = "round";
      X.strokeStyle = "rgba(8,20,48,.35)"; X.lineWidth = size * .28; X.strokeText(text, 0, 7); X.strokeStyle = INK; X.lineWidth = size * .2; X.strokeText(text, 0, 0); X.fillStyle = fill; X.fillText(text, 0, 0); });
  }
  const beat = (T) => (T - START) / BEAT;
  const hop = (T, i = 0) => abs(sin((beat(T) + (i % 2)) * PI / 2)), twist = (T, i = 0) => sin((beat(T) + (i % 2)) * PI), thump = (T) => exp(-(((beat(T) % 1) + 1) % 1) * 5);

  /* ---------- snow, notes, stars ---------- */
  const powder = canvas(256, 256, (g) => { for (let i = 0; i < 26; i++) { const a = noise(i) * 7, r = noise(i * 3) * 66, q = 34 + noise(i * 7) * 26, x = 128 + cos(a) * r, y = 128 + sin(a) * r * .9, f = g.createRadialGradient(x - q * .2, y - q * .35, 0, x, y, q); f.addColorStop(0, "#fff"); f.addColorStop(.45, "rgba(244,249,255,.8)"); f.addColorStop(.75, "rgba(214,229,249,.32)"); f.addColorStop(1, "rgba(196,216,244,0)"); g.fillStyle = f; g.fillRect(0, 0, 256, 256); } });
  const lump = canvas(128, 128, (g) => { const f = g.createRadialGradient(48, 40, 4, 62, 62, 60); f.addColorStop(0, "#fff"); f.addColorStop(.6, "#dfeafb"); f.addColorStop(.92, "#93b2df"); f.addColorStop(1, "rgba(140,172,220,0)"); g.fillStyle = f; g.beginPath(); for (let i = 0; i <= 14; i++) { const a = i / 14 * PI * 2, r = 52 + noise(i % 14) * 10; g.lineTo(64 + cos(a) * r, 64 + sin(a) * r); } g.fill(); });
  const puff = (x, y, r, a = 1) => { X.globalAlpha = clamp(a); X.drawImage(powder, x - r, y - r, r * 2, r * 2); X.globalAlpha = 1; };
  const poof = (x, y, u, w, seed = 0, n = 10) => { if (u <= 0 || u >= 1) return; for (let i = 0; i < n; i++) { const a = noise(i + seed) * 7, v = easeOut(u) * w * (.3 + .6 * noise(i * 3 + seed)); puff(x + cos(a) * v, y + sin(a) * v * .5 - v * .15, w * (.22 + .3 * noise(i * 7 + seed)) * (.6 + u), 1 - u); } };
  /** Lumps of snow thrown up out of x, y at time t = 0. */
  const burst = (t, x, y, n, power, size = 26, seed = 0) => { if (t < 0 || t > 2.4) return; for (let i = 0; i < n; i++) { const a = -PI * (.04 + .92 * noise(i + seed)), v = power * (.3 + noise(i * 3 + seed)), r = size * (.35 + noise(i * 5 + seed)); X.drawImage(lump, x + cos(a) * v * t - r, y + sin(a) * v * t + 900 * t * t - r, r * 2, r * 2); } };
  const flakes = (T, n = 60, wind = 60) => flat(() => { X.fillStyle = "#fff"; for (let i = 0; i < n; i++) { const r = 2 + noise(i * 3) * 5; X.globalAlpha = .4 + noise(i) * .5; X.beginPath(); X.arc((((noise(i * 7) * 1700 + T * wind * (.6 + noise(i))) % 1700) + 1700) % 1700 - 50, (noise(i * 5) * 960 + T * (70 + r * 22)) % 960 - 30, r, 0, 7); X.fill(); } X.globalAlpha = 1; });
  const note = (x, y, k, two, color) => at(x, y, () => { X.fillStyle = X.strokeStyle = color; X.lineWidth = 7; const head = (a) => { X.beginPath(); X.ellipse(a, 0, 13, 10, -.35, 0, 7); X.fill(); X.beginPath(); X.moveTo(a + 10, -2); X.lineTo(a + 10, -52); X.stroke(); }; head(0); if (two) { head(38); X.beginPath(); X.moveTo(7, -50); X.lineTo(51, -50); X.lineWidth = 13; X.stroke(); } else { X.beginPath(); X.moveTo(10, -50); X.quadraticCurveTo(30, -42, 26, -18); X.stroke(); } }, { sx: k, sy: k, turn: sin(y * .02) * .2 });
  const COLORS = ["#ffffff", "#ffe08a", "#ff9ac6", "#a8f0c0"];
  const tunes = (T, x, y, n = 5, w = 260, seed = 0, k = 1) => { for (let i = 0; i < n; i++) { const s = T * .62 + i / n, u = s % 1, r = noise(floor(s) * 7 + i + seed); X.globalAlpha = clamp(u * 6) * clamp((1 - u) * 3); note(x + (r - .5) * w + sin(u * 7 + i) * 24 * k, y - u * 300 * k, (.7 + r * .7) * k, i % 2, COLORS[(i + floor(s)) % 4]); } X.globalAlpha = 1; };
  const confetti = (T, n = 50) => flat(() => { for (let i = 0; i < n; i++) { const y = (noise(i * 3) * 1000 + T * (150 + noise(i) * 150)) % 1000 - 50; at(noise(i * 7) * 1600 + sin(T * 2 + i) * 30, y, () => { X.fillStyle = ["#ff5fb4", "#ffe15a", "#7fd6ff", "#8be36a"][i % 4]; X.fillRect(-10, -6, 20, 12); }, { turn: T * 3 + i, sy: cos(T * 5 + i) }); } });

  /* ---------- things ---------- */
  const cab = canvas(330, 330, (g) => { // a party speaker: the box, with its side and top showing
    const face = (pts, a, b) => { const f = g.createLinearGradient(pts[0][0], pts[0][1], pts[2][0], pts[2][1]); f.addColorStop(0, a); f.addColorStop(1, b); g.fillStyle = f; g.beginPath(); pts.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); g.fill(); g.strokeStyle = b; g.lineWidth = 3; g.lineJoin = "round"; g.stroke(); };
    face([[280, 42], [324, 12], [324, 288], [280, 326]], "#6a1f74", "#2a0b38"); face([[6, 42], [50, 12], [324, 12], [280, 42]], "#d774d8", "#8c3498"); face([[6, 42], [280, 42], [280, 326], [6, 326]], "#8b2f97", "#4a1560");
    g.strokeStyle = "rgba(255,190,255,.55)"; g.lineWidth = 3; g.beginPath(); g.moveTo(8, 322); g.lineTo(8, 44); g.lineTo(278, 44); g.stroke(); for (const [x, y] of [[24, 60], [262, 60], [24, 308], [262, 308]]) { g.fillStyle = "#ffd873"; g.beginPath(); g.arc(x, y, 8, 0, 7); g.fill(); g.fillStyle = "#8d5a14"; g.fillRect(x - 6, y - 1.5, 12, 3); }
    const f = g.createLinearGradient(30, 70, 250, 300); f.addColorStop(0, "#fff0b8"); f.addColorStop(.5, "#d99a35"); f.addColorStop(1, "#7a4a10"); g.fillStyle = f; g.beginPath(); g.arc(143, 184, 122, 0, 7); g.fill(); g.fillStyle = "#120d18"; g.beginPath(); g.arc(143, 184, 108, 0, 7); g.fill(); });
  const cone = canvas(220, 220, (g) => { let f = g.createRadialGradient(110, 110, 20, 110, 110, 106); f.addColorStop(0, "#15121c"); f.addColorStop(.45, "#3d3850"); f.addColorStop(.8, "#2a2638"); f.addColorStop(.86, "#5b5672"); f.addColorStop(1, "#1a1724"); g.fillStyle = f; g.beginPath(); g.arc(110, 110, 106, 0, 7); g.fill(); f = g.createRadialGradient(96, 94, 3, 110, 110, 40); f.addColorStop(0, "#cfc8ea"); f.addColorStop(.4, "#5d5678"); f.addColorStop(1, "#1d1928"); g.fillStyle = f; g.beginPath(); g.arc(110, 110, 38, 0, 7); g.fill(); g.strokeStyle = "rgba(255,255,255,.14)"; g.lineWidth = 9; g.beginPath(); g.arc(110, 110, 82, 3.5, 4.9); g.stroke(); });
  /** A speaker standing on x, y, w wide. pump = how far its cone is out, 0 to 1. */
  const speaker = (x, y, w, pump = 0, turn = 0) => at(x, y, () => { const k = w / 330; X.scale(k, k); X.drawImage(cab, -165, -326); const r = 106 * (1 + pump * .12); X.drawImage(cone, 143 - 165 - r, 184 - 326 - r, r * 2, r * 2); }, { turn });
  const stack = (x, y, w, n, pump, wob = 0) => { for (let i = 0; i < n; i++) speaker(x + sin(i * 2.1 + wob) * wob * i * 6, y - i * w * .86, w * (1 - i * .03), pump, (i % 2 ? 1 : -1) * wob * .03); };
  const ring = (x, y, u, r, w = 14) => { if (u <= 0 || u >= 1) return; X.strokeStyle = `rgba(255,255,255,${.8 * (1 - u)})`; X.lineWidth = w * (1 - u) + 2; X.beginPath(); X.arc(x, y, 60 + easeOut(u) * r, 0, 7); X.stroke(); };
  const pine = canvas(300, 420, (g) => { g.fillStyle = "#4a2d18"; g.fillRect(138, 350, 24, 66); for (let l = 0; l < 8; l++) { const y = 372 - l * 44, w = 138 - l * 15.5; for (let i = 0; i < 90; i++) { const u = i / 89 * 2 - 1, x = 150 + u * w, d = (1 - abs(u)) * 58, yy = y - d, q = noise(i * 3 + l * 50); g.strokeStyle = `hsl(${152 + q * 16},${34 + q * 14}%,${11 + q * 12 + (u < 0 ? 5 : 0)}%)`; g.lineWidth = 4 + q * 3; g.beginPath(); g.moveTo(150 + u * w * .5, yy - 26); g.lineTo(x + u * 8, yy + 14 + q * 14); g.stroke(); } for (let i = 0; i < 13; i++) { const u = (i / 12 * 2 - 1) * .86, q = noise(i + l * 17); if (q < .22) continue; const f = g.createLinearGradient(0, y - 60, 0, y); f.addColorStop(0, "#fff"); f.addColorStop(1, "#a9c4ea"); g.fillStyle = f; g.beginPath(); g.ellipse(150 + u * w, y - (1 - abs(u)) * 58 - 2, 9 + q * 11, 5 + q * 5, u * .75, 0, 7); g.fill(); } } g.fillStyle = "#fff"; g.beginPath(); g.ellipse(150, 20, 9, 13, 0, 0, 7); g.fill(); });
  const board = (x, y, w, turn = 0) => at(x, y, () => { const h = w * 102 / 614; X.drawImage(PICS.plank, -w / 2, -h / 2, w, h); }, { turn });
  const logo = (x, y, w) => { const h = w * .49; X.drawImage(PICS.logo, x - w / 2, y - h / 2, w, h); };

  /* ---------- the places ---------- */
  /** The painting is mirrored at its right-hand end to make it wider. Here that shows, so a plain piece of sky and a proper tree go over the seam. */
  const painting = canvas(2241, 1300, (g) => {
    const k = 2241 / PICS.scene.width; g.drawImage(PICS.scene, 0, 0, 2241, 1300);
    const patch = (sx, sy, sw, sh, x, y, w, hh, soft) => g.drawImage(canvas(w, hh, (c) => { c.drawImage(PICS.scene, sx, sy, sw, sh, 0, 0, w, hh); c.globalCompositeOperation = "destination-in"; for (const [x1, y1, on] of [[w, 0, 1], [0, hh, soft]]) { if (!on) continue; const f = c.createLinearGradient(0, 0, x1, y1), a = x1 ? .22 : .16; f.addColorStop(0, x1 ? "transparent" : soft > 1 ? "transparent" : "#000"); f.addColorStop(a, "#000"); f.addColorStop(1 - a, "#000"); f.addColorStop(1, "transparent"); c.fillStyle = f; c.fillRect(0, 0, w, hh); } }), x, y);
    patch(2010, 0, 180, 440, round(2150 * k), 0, round(620 * k), round(465 * k), 1); patch(2188, 955, 152, 298, round(2458 * k) - 92, 634, 184, 350, 2);
  });
  const mount = () => X.drawImage(painting, -320, -200, 2240.6, 1300);
  const FLAG = [1100, 104], CRAG = [1330, 128]; // where a chip stands on the summit, and his own crag beside it
  const LEDGE = [[800, 1110], [678, 1090], [568, 1088], [484, 1080], [398, 1085], [320, 1090], [245, 1092], [182, 1097], [120, 1100]]; // y and middle of each step
  /** Racing down a slope: the valley far away, the snow and the trees flying by. dark = how far the evening has come. Everything in fn is drawn on the slope: x along it, y = 0 is the snow. */
  const TILT = .2;
  function slope(T, speed, fn, { lift = 0, dark = 0 } = {}) {
    const far = (T * 9) % 60; X.drawImage(PICS.scene, 2300, 420, 566, 330, -100 - far, -60 - lift * .15, 1800, 1050); if (dark) veil("#1a1450", dark);
    X.save(); X.translate(800, 600 + lift); X.rotate(TILT); const d = T * speed;
    const row = (n, gap, k, y, v) => { for (let i = 0; i < n; i++) { const w = floor((d * v) / gap) + i, x = -1200 + i * gap + gap - (d * v) % gap + (noise(w * 7) - .5) * gap * .7, s = k * (.75 + noise(w * 3) * .6); X.drawImage(pine, x - 150 * s, y - 400 * s, 300 * s, 420 * s); } };
    row(12, 220, .42, -52, .45); let f = X.createLinearGradient(0, -70, 0, 60); f.addColorStop(0, "#c8dbf5"); f.addColorStop(1, "#9dbbe6"); X.fillStyle = f; X.beginPath(); X.moveTo(-1300, 200); for (let x = -1300; x <= 1300; x += 50) X.lineTo(x, -62 + sin((x + d * .45) * .008) * 15); X.lineTo(1300, 200); X.fill();
    row(9, 330, .72, -8, .8); f = X.createLinearGradient(0, -30, 0, 520); f.addColorStop(0, "#fff"); f.addColorStop(.2, "#edf4ff"); f.addColorStop(1, "#8fb0e0"); X.fillStyle = f; X.beginPath(); X.moveTo(-1300, 900); for (let x = -1300; x <= 1300; x += 40) X.lineTo(x, -14 + sin((x + d) * .011) * 8); X.lineTo(1300, 900); X.fill();
    X.lineCap = "round"; for (let i = 0; i < 26; i++) { const y = 30 + noise(i * 3) * 430, v = 1 + y / 500, x = 1500 - ((noise(i) * 3000 + d * v) % 3000), l = 90 + noise(i * 7) * 200; X.strokeStyle = i % 3 ? "rgba(120,158,214,.38)" : "rgba(255,255,255,.9)"; X.lineWidth = 3 + y / 60; X.beginPath(); X.moveTo(x, y); X.lineTo(x + l, y); X.stroke(); }
    fn(d); X.restore(); if (dark) veil("#1a1450", dark * .45);
  }
  /** The avalanche behind them: a boiling wall of snow with its front at x. In slope places. */
  const wave = (T, x, tall = 560) => { for (let i = 0; i < 60; i++) { const r = 150 + noise(i * 7) * 70; puff(x - 240 - (i % 6) * 125 + sin(T * 5 + i) * 26, 330 - floor(i / 6) * tall * .125 + cos(T * 6 + i * 2) * 26, r); } for (let i = 0; i < 64; i++) { const s = T * (1.1 + noise(i) * .7) + noise(i * 3), u = s % 1, a = lerp(-.1, -PI * .72, u), r = 100 + noise(i * 7) * 90, dx = x - 330 + cos(a) * (300 + noise(i * 5) * 120), dy = 30 + sin(a) * tall * (.55 + noise(i * 11) * .5); puff(dx - noise(i * 13) * 330 * u, dy, r, min(1, u * 8, (1 - u) * 6)); } for (let i = 0; i < 22; i++) { const u = (T * (1.3 + noise(i)) + noise(i * 3)) % 1, r = 16 + noise(i * 7) * 34, dx = x - 60 + u * (190 + noise(i * 5) * 170), dy = -sin(u * PI) * (90 + noise(i * 9) * 230) - 4; X.save(); X.translate(dx, dy); X.rotate(T * 6 + i); X.drawImage(lump, -r, -r, r * 2, r * 2); X.restore(); } };
  const spray = (T, x, y, k = 1, seed = 0) => { for (let i = 0; i < 9; i++) { const u = (T * 2.4 + i / 9 + noise(i + seed)) % 1; puff(x - u * 210 * k, y - sin(u * PI * .8) * 70 * k * (.5 + noise(i * 3 + seed)), (16 + u * 46) * k, (1 - u) * .9); } };
  /** Somebody on a plank. */
  const surfer = (T, i, x, y, d, { turn = 0, up = 0, spin = 0 } = {}) => { if (up < 8) spray(T, x - d * .7, y, d / 150, i); else { X.globalAlpha = .5; shadow(x, y + 8, d * .8 * (1 - min(.6, up / 600))); X.globalAlpha = 1; } at(x, y - up, () => { board(0, -8, d * 1.9); chip(i, 0, -d * .56 - hop(T, i) * d * .1, d, { turn: twist(T, i) * .16 }); }, { turn: turn + spin }); };
  /** Is he singing? Yodels open and shut his mouth on the beat. */
  const sing = (T) => (beat(T) * 2) % 2 < 1.25 ? "shout" : "scowl";
  const shout = (T, a, y = 150, size = 98, left = false) => { if (left) { say("GET OFF", 300, 730, 100, T, a, a + 1.12, { turn: -.03 }); say("MY MOUNTAIN!", 440, 838, 92, T, a + .42, a + 1.12, { turn: .01 }); return; } const w = (text) => { X.font = `400 ${size}px ${FONT}`; return X.measureText(text).width; }, p = w("GET OFF"), q = w("MY MOUNTAIN!"), g = size * .5, x0 = 800 - (p + g + q) / 2; say("GET OFF", x0 + p / 2, y, size, T, a, a + 1.12, { turn: -.03 }); say("MY MOUNTAIN!", x0 + p + g + q / 2, y, size, T, a + .42, a + 1.12, { turn: .02 }); };

  /* ================= TURN IT UP! ================= */
  function alone(T) { // he has the whole mountain to himself, and he is in very good voice
    const u = ease((T - 1.6) / 2.1); camera(lerp(1330, 1220, u), lerp(110, 330, u), lerp(3, 1.42, u)); mount(); tunes(T, 1330, 60, 6, 210, 0, .5); shadow(CRAG[0], CRAG[1] + 44, 48, .16); goat(T < .2 ? "scowl" : sing(T), CRAG[0], CRAG[1] - 6 - hop(T) * 8, 128, { turn: twist(T) * .1 });
    haul(T, false);
  }
  /** Up come the speakers, a ledge on every other beat, with everybody pushing. */
  const LOAD = [[1050, 0, 3], [1150, 3, 3], [1040, 6, 2]]; // where, the first of the pushers, how many
  function haul(T, close = true) {
    LOAD.forEach(([x, first, n], l) => { const s = (T - .95) / (BEAT * 2) - l * 2, step = clamp(floor(s) + easeOut(((s % 1) + 1) % 1 / .45), 0, 7 - l * 1.5); if (s < 0) return; const i = floor(step), v = step - i, [ya, xa] = LEDGE[i], [yb, xb] = LEDGE[min(8, i + 1)], y = lerp(ya, yb, v) - sin(v * PI) * 16, cx = lerp(xa, xb, v) + (x - 1090), w = 104 - step * 4, push = sin(v * PI);
      shadow(cx, y + 2, w * .7, .4); speaker(cx, y, w, thump(T) * .7, sin(T * 9 + l) * .03 * (1 + push * 3)); all.slice(first, first + n).forEach((c, k) => { const side = k === 0 ? -1 : k === 1 ? 1 : 0, dx = side * w * .82, dy = side ? 0 : w * .4; chip(c, cx + dx, y - 25 + dy + push * 8, 50, { turn: -side * (.12 + push * .3) }); if (push > .5) for (let q = 0; q < 3; q++) { X.fillStyle = "#cfe8ff"; X.beginPath(); X.arc(cx + dx + side * (22 + q * 8), y - 60 - q * 9 * push, 3, 0, 7); X.fill(); } }); });
    if (close) { shadow(CRAG[0], CRAG[1] + 44, 48); }
  }
  function heave(T) { // closer: he has his eyes shut and hasn't noticed a thing
    const u = (T - 3.84) / 2.4; camera(lerp(1140, 1160, u), lerp(520, 270, ease(u)), 1.75); mount(); haul(T); goat(sing(T), CRAG[0], CRAG[1] - 6 - hop(T) * 8, 128, { turn: twist(T) * .1 }); tunes(T, 1330, 60, 5, 190, 4, .5);
  }
  const ONTOP = [[1000, 60], [1192, 60], [1062, 130], [1124, 130]]; // where four of them dance on it
  const WALL = (T, pump, k = 1) => { stack(1000, 322, 92, 3, pump, k); stack(1192, 322, 92, 3, pump, -k); stack(1095, 336, 106, 2, pump, k * .7); };
  function plug(T) { // a wall of speakers, one after the other, and one goat who slowly opens his eyes
    const t = T - 6.23, late = T > 7.0; camera(lerp(1130, 1165, ease(t / 1.2)), 140, lerp(2.0, 2.2, ease(t / 1.3))); mount(); const drop = (k) => { const u = clamp((t - k * .115) / .2); return [lerp(-420, 0, u * u), u]; };
    [[1000, 322, 92], [1192, 322, 92], [1000, 243, 89], [1192, 243, 89], [1000, 164, 86], [1192, 164, 86], [1095, 336, 106], [1095, 245, 103]].forEach(([x, y, w], k) => { const [dy, u] = drop(k); if (u <= 0) return; speaker(x, y + dy, w, thump(T) * .4 * u); if (u >= 1) poof(x, y, (t - k * .115 - .2) / .4, 90, k, 5); });
    all.slice(0, 4).forEach((c, k) => { const u = spring((t - .9 - k * .06) / .3); if (t > .9 + k * .06) chip(c, ONTOP[k][0], lerp(-160, ONTOP[k][1], u) - hop(T, k) * 10, 54); }); shadow(CRAG[0], CRAG[1] + 44, 48, .16); goat(late ? "scowl" : sing(T), CRAG[0], CRAG[1] - 6 - (late ? 0 : hop(T) * 8), 128, { turn: late ? -.12 : twist(T) * .1 }); if (late) say("?", 1290, 300, 200, T, 7.02, 7.53);
  }
  const BOOM = 8.9;
  function knob(T) { // one knob, all the way round
    const t = T - 7.53, u = [0, .28, .58, 1][clamp(floor(t / BEAT) , 0, 2)] + ([.28, .3, .42][clamp(floor(t / BEAT), 0, 2)]) * easeOut((t % BEAT) / BEAT / .5), a = lerp(-2.35, 2.35, clamp(u)); const g = X.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#7a2a86"); g.addColorStop(1, "#32103f"); X.fillStyle = g; X.fillRect(0, 0, W, H); quake(T, clamp(u) * 9);
    X.strokeStyle = "rgba(255,255,255,.05)"; X.lineWidth = 3; for (let y = 6; y < H; y += 14) { X.beginPath(); X.moveTo(0, y); X.lineTo(W, y); X.stroke(); } for (const [x, y] of [[70, 70], [1530, 70], [70, 830], [1530, 830]]) { X.fillStyle = "#ffd873"; X.beginPath(); X.arc(x, y, 26, 0, 7); X.fill(); X.fillStyle = "#8d5a14"; at(x, y, () => X.fillRect(-20, -4, 40, 8), { turn: x + y }); }
    const cx = 900, cy = 480; for (let i = 0; i <= 11; i++) { const b = lerp(-2.35, 2.35, i / 11), on = b <= a + .05, x = cx + sin(b) * 355, y = cy - cos(b) * 355; X.font = `400 ${i === 11 ? 104 : 62}px ${FONT}`; X.textAlign = "center"; X.textBaseline = "middle"; X.fillStyle = on ? (i > 8 ? "#ff6a4a" : GOLD) : "rgba(255,255,255,.35)"; if (on) { X.shadowColor = i > 8 ? "#ff3a1a" : "#ffb020"; X.shadowBlur = 26; } X.fillText(String(i), x, y); X.shadowBlur = 0; }
    X.fillStyle = "rgba(10,0,20,.45)"; X.beginPath(); X.ellipse(cx + 12, cy + 34, 275, 268, 0, 0, 7); X.fill(); at(cx, cy, () => { let f = X.createLinearGradient(-200, -240, 200, 240); f.addColorStop(0, "#fff3c4"); f.addColorStop(.45, "#e0a540"); f.addColorStop(1, "#7a4a10"); X.fillStyle = f; X.beginPath(); for (let i = 0; i < 72; i++) { const r = i % 2 ? 262 : 250, b = i / 72 * PI * 2 + a; X.lineTo(sin(b) * r, -cos(b) * r); } X.fill(); f = X.createLinearGradient(-160, -200, 160, 200); f.addColorStop(0, "#5a5268"); f.addColorStop(.5, "#2b2636"); f.addColorStop(1, "#14111c"); X.fillStyle = f; X.beginPath(); X.arc(0, 0, 212, 0, 7); X.fill(); });
    at(cx, cy, () => { X.fillStyle = "#ffe9a8"; X.beginPath(); X.roundRect(-13, -200, 26, 104, 13); X.fill(); }, { turn: a }); const push = min(1, u); [6, 1].forEach((i, k) => chip(i % stars.length, cx + sin(a - .55 - k * .62) * 330, cy - cos(a - .55 - k * .62) * 300, 220 - k * 20, { turn: a * .35 + sin(T * 40) * .05 * push }));
  }
  /** The wall of speakers goes off. */
  function boom(T) { const t = T - BOOM; camera(1140, 150, lerp(1.9, 1.5, easeOut(t / .3))); shake(t, 44, .9); mount(); WALL(T, 1.6, 2 * sin(t * 60)); goat("shock", lerp(CRAG[0], CRAG[0] - 60, t / .5), CRAG[1] - 6 - easeOut(t / .5) * 190, 150, { turn: sin(t * 40) * .3 }); burst(t, 1100, 140, 60, 900, 26); burst(t, 1330, 190, 40, 800, 24, 50); for (const q of [0, .12, .24]) for (const x of [1000, 1192]) ring(x, 120, (t - q) / .5, 620, 26); veil("#fff", 1 - t / .16); say("BOOM!", 800, 690, 330, T, BOOM, C + .3, { turn: sin(T * 60) * .02 }); }
  /** Snow coming off the mountain itself, u = 0 at the top to 1 at the bottom. */
  const slide = (T, u) => { const y = lerp(120, 770, u); for (let i = 0; i < 130; i++) { const v = noise(i * 3), yy = lerp(60, y, v), half = 60 + (yy - 60) * .42, x = 1090 + (noise(i * 7) - .5) * 2 * half + sin(T * 6 + i) * 12; puff(x, yy, (40 + noise(i * 5) * 50) * (.7 + v * .7), clamp((y - yy) / 60) * .95); } for (let i = 0; i < 30; i++) { const half = 60 + (y - 60) * .42, x = 1090 + (noise(i * 11) - .5) * 2.1 * half, r = 10 + noise(i) * 22; X.drawImage(lump, x - r, y + sin(T * 13 + i) * 26 - r, r * 2, r * 2); } };
  function rumble(T) { // "Get off my mountain!" and off it all comes, the players with it
    const t = T - C, u = ease((t - 1.55) / 2.0); camera(1150, lerp(130, 560, u), lerp(2.0, 1.5, ease(t / 3))); quake(T, 3 + 7 * clamp(t / 1.6)); mount(); if (t < 1.8) WALL(T, thump(T) * 1.3, 1.6 + sin(T * 30) * .5);
    const f = clamp((t - 0) / .5), sung = T > 9.72 && T < 10.95; if (t < 1.75) { goat(sung ? "shout" : "shock", CRAG[0] - 60 + 60 * f, CRAG[1] - 6 - 190 * (1 - f * f) - (sung ? abs(sin(T * 14)) * 14 : 0), 150 + (sung ? 14 : 0), { turn: sung ? sin(T * 30) * .06 : 0 }); poof(CRAG[0], CRAG[1] + 40, (t - .5) / .5, 110, 2); }
    if (t < 1.8) all.slice(0, 4).forEach((c, k) => chip(c, ONTOP[k][0], ONTOP[k][1] - hop(T, k) * 26, 54, { turn: twist(T, k) * .3 })); if (t > 1.45) { slide(T, clamp((t - 1.45) / 2.1)); const y = lerp(120, 770, clamp((t - 1.45) / 2.1)); all.forEach((c, k) => { const x = 1090 + (k - 3.5) * (34 + (y - 100) * .11), yy = y + 26 + (k % 2) * 34; board(x, yy + 30, 104, .18 * sin(T * 7 + k)); chip(c, x, yy - hop(T, k) * 12, 62, { turn: sin(T * 7 + k) * .25 }); }); goat("charge", 1200, y - 130, 140, { sx: -1, turn: .3 + sin(T * 12) * .1 }); }
    shout(T, 9.74, 800); say("UH-OH!", 800, 170, 170, T, 11.0, 12.0, { turn: -.04 });
  }
  function surf(T) { // down they go
    const t = T - C - 2 * BAR; slope(T, 1500, () => { wave(T, lerp(-760, -470, ease(t / 1.2))); const sung = T > 13.45 && T < 14.7; goat(sung ? "shout" : "charge", -470 + sin(T * 5) * 26, -215 + sin(T * 7) * 26, 290, { sx: sung ? 1 : -1, turn: sung ? sin(T * 30) * .05 : .25 }); all.forEach((c, k) => surfer(T, c, -210 + k * 126 + sin(T * 2.1 + k * 1.7) * 26, 34 + (k % 3) * 62, 128, { turn: sin(T * 5 + k) * .07 - .04, up: max(0, sin(T * 3.2 + k * 2.4)) ** 3 * 70 })); }); flakes(T, 40, -900); shout(T, 13.46, 100);
  }
  function tricks(T) { // three at a time over the big bump, and he is starting to enjoy himself
    const t = T - C - 4 * BAR, L = BAR, n = floor(t / L), s = (t % L) / L, trio = [[0, 1, 2], [3, 4, 5]][min(1, n)]; slope(T, 1700, () => { const hx = 700 - s * 1900; X.fillStyle = "#f4f8ff"; X.beginPath(); X.moveTo(hx - 520, 12); X.quadraticCurveTo(hx - 120, -4, hx + 60, -190); X.quadraticCurveTo(hx + 120, -60, hx + 210, 14); X.fill(); X.strokeStyle = "#a9c5ec"; X.lineWidth = 7; X.beginPath(); X.moveTo(hx + 60, -190); X.quadraticCurveTo(hx + 120, -60, hx + 210, 14); X.stroke();
      trio.forEach((c, k) => { const u = clamp((s - .2 - (2 - k) * .06) / .68), up = sin(u * PI) * (330 - k * 40); surfer(T, c, -330 + k * 330, 40 + k * 20, 190, { up, spin: u > 0 && u < 1 ? (k % 2 ? 1 : -1) * ease(u) * PI * 2 : 0 }); }); const gu = clamp((s - .5) / .5); wave(T, -860); if (n === 1) goat(T > 18.9 ? "laugh" : "shout", -740 + gu * 240, -150 - sin(gu * PI) * 180, 300, { turn: gu * .3 }); }); flakes(T, 40, -900); if (n === 0) shout(T, 17.16, 0, 0, true); say("WHEEEE!", 800, 780, 170, T, 18.7, 20.3, { turn: -.04, fill: "#fff" });
  }
  function charge(T) { // close up, all of them in a line, all doing the same dance, and him on the biggest speaker of all
    const t = T - C - 6 * BAR; slope(T, 1900, () => { wave(T, lerp(-420, 420, easeIn(t / 1.7)), 700); const gx = lerp(-520, 120, easeIn(t / 1.7)); speaker(gx, -20 + sin(T * 9) * 14, 200, thump(T) * 1.4, .12 + sin(T * 7) * .06); goat("shout", gx + 14, -295 + sin(T * 9) * 14 - hop(T) * 18, 250, { turn: sin(T * 28) * .05 }); all.forEach((c, k) => { const jump = max(0, sin(beat(T) * PI)) * 84; surfer(T, c, -80 + k * 122 + t * 60, 52, 126, { up: jump, turn: twist(T) * .12 }); }); }); shout(T, 20.86, 0, 0, true); veil("#f4f9ff", (T - 21.75) / .3);
  }
  const DOWN = 22.1;
  /** The foot of the mountain, deep in fresh snow. */
  const foot = (T, evening = 0) => { camera(1240, 640, 1.42); mount(); veil("#1a1450", evening); };
  const drift = (y, seed = 0, dark = 0) => flat(() => { const f = X.createLinearGradient(0, y - 60, 0, H); f.addColorStop(0, dark ? "#cdd6f7" : "#fff"); f.addColorStop(.4, dark ? "#97a6e0" : "#e4eefc"); f.addColorStop(1, dark ? "#4d5aa6" : "#94b4e2"); X.fillStyle = f; X.beginPath(); X.moveTo(-20, H + 20); for (let x = -20; x <= W + 20; x += 20) X.lineTo(x, y + sin(x * .006 + seed) * 20 + sin(x * .017 + seed * 3) * 8); X.lineTo(W + 20, H + 20); X.fill(); });
  function buried(T) { // quiet. Then a hat, and another hat...
    const t = T - DOWN, L = 24.92, hit = T - L, n = all.length, x = (k) => (k < n / 2 ? 95 + k * 160 : 1505 - (n - 1 - k) * 160); shake(hit, 24); foot(T); flakes(T, 50, 20);
    if (T > L - .45) flat(() => { X.fillStyle = "#12305f"; X.globalAlpha = .55 * clamp((T - L + .45) / .4); X.fillRect(0, 0, W, H); X.globalAlpha = 1; const u = clamp((T - L + .45) / .45), sq = hit > 0 ? exp(-hit * 8) * .14 * cos(hit * 24) : 0; at(800, lerp(-300, 560, u * u), () => logo(0, -225, 900), { sx: 1 + sq, sy: 1 - sq }); if (hit > 0) { poof(480, 560, hit / .8, 300, 3); poof(1120, 560, hit / .8, 300, 9); } });
    drift(590, 1); flat(() => { all.forEach((c, k) => { const a = 22.55 + ((k * 3) % 8) * (BEAT / 2), u = spring((T - a) / .3); if (T < a) return; chip(c, x(k), lerp(860, 700, u) - (T > a + .3 ? hop(T, k) * 26 : 0), 146, { turn: twist(T, k) * .16 }); burst(T - a, x(k), 730, 9, 330, 18, k * 9); }); }); drift(745, 4);
    const G = 25.86, u = spring((T - G) / .28); if (T > G) flat(() => { goat(T > 26.35 ? "shout" : "scowl", 800, lerp(1010, 730, u), T > 26.35 ? 330 : 300, { turn: T > 26.35 ? sin(T * 40) * .04 : 0 }); burst(T - G, 800, 800, 26, 620, 26, 70); }); if (T > G) drift(828, 7); say("BAAA!", 262, 150, 140, T, 26.35, 27.2, { turn: -.1 }); veil("#f4f9ff", 1 - t / .7);
  }

  /* ================= GOAT RODEO ================= */
  /** Whoever won, sitting on something at x, y; d = how wide one of them is. */
  const heroes = (T, x, y, d, { turn = 0, wild = 1 } = {}) => at(x, y, () => { const n = won.up.length, k = d * (n < 2 ? 1 : max(.42, 1.25 / n ** .6)), gap = k * .84; won.up.forEach((i, j) => chip(i, (j - (n - 1) / 2) * gap, -k * .46 - hop(T, j) * 12 * wild, k, { turn: twist(T, j) * .14 * wild })); }, { turn });
  /** Him with the winner on his head, looking to the right. */
  const rodeo = (T, x, y, d, { mood = "charge", turn = 0, wild = 1 } = {}) => at(x, y, () => { const c = mood === "charge"; heroes(T, c ? -d * .06 : 0, c ? -d * .3 : -d * .27, d * .62, { wild, turn: -turn * .5 }); goat(mood, 0, 0, d, { sx: c ? -1 : 1 }); }, { turn });
  const star = (x, y, r, a) => { X.globalAlpha = a; X.fillStyle = "#fff"; X.beginPath(); for (let i = 0; i < 8; i++) { const b = i * PI / 4, q = i % 2 ? r * .28 : r; X.lineTo(x + cos(b) * q, y + sin(b) * q); } X.fill(); X.globalAlpha = 1; };
  function gotcha(T) { // he charges, and the winner hops up
    const run = clamp((T - .1) / 1.0), HOP = 1.38, on = T > HOP, gx = lerp(CRAG[0] + 40, FLAG[0] + 14, easeIn(run)), gy = CRAG[1] - 20 - sin(run * PI) * 46 + run * 14; camera(lerp(1230, 1130, ease(T / 1.4)), lerp(110, 90, T), lerp(2.3, 2.75, ease(T / 1.4)) - (T > 2.6 ? ease((T - 2.6) / 1.1) * 1.0 : 0)); shake(T - HOP, 12); mount();
    if (!on) { const u = clamp((T - .55) / (HOP - .55)); goat("charge", gx, gy, 128, { turn: sin(T * 26) * .08 }); poof(gx + 60, gy + 50, (T * 3) % 1, 70, 3, 5); at(FLAG[0] - 14, FLAG[1] + 16 - sin(u * PI) * 150, () => heroes(T, 0, 0, 80, { wild: u ? 0 : 1 }), { turn: u * PI * 2 }); }
    else { const t = T - HOP, off = easeIn((T - 2.75) / .95), x = lerp(FLAG[0], 800, off), y = FLAG[1] + 2 - abs(sin(t * 9)) * 34 * (1 - off) + off * 560 - sin(off * PI) * 120, sung = T < 1.6; rodeo(T, x, y, 140, { mood: sung ? "shock" : T < 2.6 ? "shout" : "scowl", turn: sin(t * 13) * .3 * (1 - off) - off * .5 }); if (T < 2.7) poof(x, y + 62, (t * 3) % 1, 120, 5, 6); burst(t - 1.4, 1080, 170, 24, 500, 16); }
    say("GOTCHA!", 800, 780, 200, T, HOP, 2.5, { turn: -.04 });
  }
  function slalom(T) { // round every single loser
    const t = T - 2 * BAR, D = 1550, gap = 760, list = crowd.length ? crowd : all, jump = T > 6.55; slope(T, D, () => { const d = t * D, one = (k, front) => { const x = 620 + k * gap - d; if (x < -1300 || x > 1300 || k >= 7 || (k % 2 === 0) === front) return; const y = front ? 190 : 26, z = front ? 1.25 : .95, gone = -160 - x, spin = gone > 0 ? gone * .012 : 0; X.fillStyle = k % 2 ? "#2f6fe0" : "#e8412f"; X.fillRect(x - 7 * z, y - 300 * z, 14 * z, 310 * z); X.beginPath(); X.moveTo(x, y - 300 * z); X.quadraticCurveTo(x - 60 * z, y - 320 * z + sin(T * 14) * 8, x - 122 * z, y - 296 * z); X.lineTo(x - 122 * z, y - 226 * z); X.quadraticCurveTo(x - 60 * z, y - 246 * z + sin(T * 14) * 8, x, y - 226 * z); X.fill(); chip(list[k % list.length], x, y - 82 * z, 150 * z, { turn: spin }); if (gone > 0) burst(gone / D, x, y - 20, 12, 420, 22, k * 7); };
      for (let k = 6; k >= 0; k--) one(k, false); const w = sin((d - 460) / gap * PI), rx = -230 + (jump ? easeIn((T - 6.55) / .85) * 700 : 0), up = jump ? easeOut((T - 6.7) / .7) * 250 : 0; if (jump) { const hx = 380 - (T - 6.55) * 700; X.fillStyle = "#f7faff"; X.beginPath(); X.moveTo(hx - 560, 20); X.quadraticCurveTo(hx, 0, hx + 230, -230); X.lineTo(hx + 300, 30); X.fill(); } spray(T, rx - 90, 100 + w * 70, 1.7, 1); if (!up) shadow(rx, 128 + w * 74, 120); rodeo(T, rx, -10 + w * 76 - abs(sin(T * 15)) * 26 - up, 330, { mood: "charge", turn: -.06 - w * .16 - (jump ? .3 : 0) }); for (let k = 6; k >= 0; k--) one(k, true); }, { dark: ease((T - 5.6) / 1.8) * .4 }); flakes(T, 40, -900); say("YEE-HA!", 1140, 130, 160, T, 4.5, 6.3, { turn: .03 });
  }
  const dusk = won && canvas(8, 900, (g) => { const f = g.createLinearGradient(0, 0, 0, 900); [[0, "#0c1040"], [.45, "#2a2a7c"], [.75, "#6a4aa6"], [1, "#e88a9a"]].forEach(([a, c]) => f.addColorStop(a, c)); g.fillStyle = f; g.fillRect(0, 0, 8, 900); });
  const dark = won && canvas(300, 420, (g) => { g.drawImage(pine, 0, 0); g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(24,22,92,.62)"; g.fillRect(0, 0, 300, 420); });
  const night = (T, lift) => { X.drawImage(dusk, 0, lift * .3 - 200, W, H + 420); for (let i = 0; i < 90; i++) { const r = 1.5 + noise(i * 3) * 4; star(noise(i * 7) * W, noise(i * 5) * 800 + lift * .15, r * (i % 9 ? 1 : 3), .35 + .6 * abs(sin(T * 2 + i))); } };
  function moonlight(T) { // the yodel, on its own again: all the way across the moon
    const t = T - 4 * BAR, u = t / (4 * BAR + .1), slow = lerp(u, ease(u), .6), x = lerp(-160, 1480, slow), y = 660 - sin(clamp(slow * 1.04) * PI) * 330 + sin(T * 2.4) * 12, R = 350 * lerp(.92, 1.08, u); night(T, 0); X.save(); X.globalAlpha = .5; const f = X.createRadialGradient(800, 400, R * .8, 800, 400, R * 1.8); f.addColorStop(0, "rgba(255,236,170,.75)"); f.addColorStop(1, "rgba(255,220,140,0)"); X.fillStyle = f; X.fillRect(0, 0, W, H); X.restore(); X.drawImage(PICS.moon, 800 - R, 400 - R, R * 2, R * 2);
    for (let i = 0; i < 26; i++) { const v = slow - i * .009, q = 1 - i / 26; if (v < 0) break; puff(lerp(-160, 1480, v) - 60, 660 - sin(clamp(v * 1.04) * PI) * 330 + 70 + i * 2, 16 + i * 1.6, q * .6); }
    const low = (1 - ease(t / 2)) * 260; for (let i = 0; i < 15; i++) { const k = .5 + noise(i * 3) * .4; X.drawImage(dark, i * 122 - 130 - t * 9 - 150 * k, 800 + low - 400 * k + sin(i) * 16, 300 * k, 420 * k); }
    const g = X.createLinearGradient(0, 760 + low, 0, H + low); g.addColorStop(0, "#8f9be0"); g.addColorStop(1, "#343a8c"); X.fillStyle = g; X.beginPath(); X.moveTo(0, 1200); for (let q = 0; q <= W; q += 40) X.lineTo(q, 778 + low + sin(q * .005 + t * .05) * 22); X.lineTo(W, 1200); X.fill();
    tunes(T, x, y - 120, 5, 300, 2); rodeo(T, x, y, 290, { mood: T % (BAR * 2) < BAR ? "shock" : "shout", turn: lerp(-.35, .3, slow) + sin(T * 3) * .05 }); say(won.cheer, 800, 805, min(150, 2100 / won.cheer.length), T, 9.6, 14.3);
  }
  function falling(T) { // what goes up
    const t = T - 8 * BAR - .1, L = 16.12, v = clamp(t / (L - 8 * BAR - .1)); if (T < L) { night(T, -v * 900); X.strokeStyle = "rgba(255,255,255,.6)"; X.lineCap = "round"; for (let i = 0; i < 34; i++) { X.lineWidth = 3 + noise(i) * 4; const x = noise(i * 7) * W, y = 1000 - (noise(i * 3) * 1200 + T * 2600) % 1200; X.beginPath(); X.moveTo(x, y); X.lineTo(x, y + 130); X.stroke(); } rodeo(T, 800 + sin(T * 9) * 50, 470 + sin(T * 17) * 16, 400, { mood: "shock", turn: sin(T * 8) * .35 }); say("BAAAAAA...", 800, 800, 130, T, 14.95, L, { fill: "#fff" }); }
    else landed(T);
  }
  const LAND = 16.12;
  function landed(T) { // BOOM: the softest landing on the mountain
    const t = T - LAND, L = 21.72, hit = T - L, half = Math.ceil(crowd.length / 2); shake(t, 46, .9); shake(hit, 20); foot(T, .5); if (t < 1.4) burst(t, 1240, 700, 70, 1100, 40); confetti(T);
    if (T > L - .45) flat(() => { X.fillStyle = "#12305f"; X.globalAlpha = .55 * clamp((T - L + .45) / .4); X.fillRect(0, 0, W, H); X.globalAlpha = 1; const u = clamp((T - L + .45) / .45), sq = hit > 0 ? exp(-hit * 8) * .14 * cos(hit * 24) : 0; at(800, lerp(-300, 330, u * u), () => logo(0, -140, 640), { sx: 1 + sq, sy: 1 - sq }); }); else say(won.cheer, 800, 150, min(180, 2100 / won.cheer.length), T, 17.2, L - .4);
    drift(640, 2, 1); const u = spring((t - .55) / .35); if (t > .55) flat(() => { shadow(800, 760, 190); rodeo(T, 800, lerp(1000, 640, u) - hop(T) * 12, 300, { mood: T < 18.4 ? "shock" : T < 20.2 ? "scowl" : "sulk", turn: twist(T) * .05 }); }); drift(752, 5, 1);
    flat(() => { const side = (l, x0, gap) => l.forEach((i, k) => { const a = LAND + .35 + k * .12, v = spring((T - a) / .3), x = x0 + k * gap, y = 800 - (k % 2) * 36; if (T < a) return; chip(i, x, lerp(1050, y, v) - hop(T, k) * 46, 142, { turn: twist(T, k) * .2 }); }); side(crowd.slice(0, half), 95, 150); side(crowd.slice(half), 1505, -150); tunes(T, 260, 650, 4, 380, 1); tunes(T, 1340, 650, 4, 380, 8); }); drift(868, 8, 1); veil("#fff", 1 - t / .25); say("BOOM!", 800, 330, 320, T, LAND, 16.95, { turn: sin(T * 60) * .02 });
  }

  const SCENES = won ? [[0, gotcha], [2 * BAR, slalom], [4 * BAR, moonlight], [8 * BAR + .1, falling], [LAND, landed]]
    : [[0, alone], [3.84, heave], [6.23, plug], [7.53, knob], [BOOM, boom], [C, rumble], [C + 2 * BAR, surf], [C + 4 * BAR, tricks], [C + 6 * BAR, charge], [DOWN, buried]];
  const len = won ? WINLEN : LEN;
  return (T) => {
    X.setTransform(X.canvas.width / W, 0, 0, X.canvas.height / H, 0, 0); X.globalAlpha = 1; X.imageSmoothingQuality = "high"; X.fillStyle = "#7fb2e6"; X.fillRect(0, 0, W, H);
    const [, scene] = SCENES.findLast(([a]) => T >= a) || SCENES[0]; X.save(); scene(T); X.restore(); X.globalAlpha = 1;
    veil("#16345f", max(1 - T / .25, (T - len + .35) / .3));
  };
}
