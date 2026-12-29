// The intro film of Snakes Alive! (Kevin 2026-12-27: "get the rest of the intro videos and winner videos just done... you decide on what the premise should be"). Nobody talks.
// "That Isn't a Log", the intro: everybody sits on a log looking at the treasure map. The log opens its eyes. The march: run!
// The players are whoever is playing. lib/film.js plays them; the sounds are notalog() in tools/sounds/shortintros.py; the pictures come from Blender (tools/double-bill/jungle/closepack.py).
// The winner's film is lib/junglewin.js.
// TO CHANGE IT: edit, then film the TVs' copy again (tools/double-bill/jungle/film.mjs) and its still (tools/films/stills.py double-bill).
import { castOf } from "./film.js";
import { CLOSE, FILM } from "../data/jungleclose.js";

const W = 1600, H = 900, LEN = 10.9, DIR = "/brand/double-bill/", PICS = {}; let loading = null;
const fetchAll = (list) => Promise.all(list.map(([key, src]) => (PICS[key] ? true : new Promise((done) => { const i = new Image(); i.onload = () => { PICS[key] = i; done(true); }; i.onerror = () => done(false); i.src = (src[0] === "/" ? src : DIR + src) + ".webp"; })))).then((l) => l.every(Boolean));
const SNAKE = ["neck", "h0", "h1", "h2", "h3", "h4", "h5", "h6"].map((n) => [n, "close/snake-" + n]); // the king cobra (Kevin 2026-12-28): his neck, and his head with the mouth from shut (h0) to wide open (h6)
const load = () => (loading ||= fetchAll([["glade", "close/snake"], ...SNAKE, ["leaves", "close/snake-front"], ["bench", "film/bench-bench"], ["map", "board/plate"], ["logo", "/brand/games/double-bill"]]).then((ok) => { if (!ok) loading = null; return ok; }));
export const LOG_FILM = { look: "gorge", label: "Snakes Alive! intro film", song: "notalog", length: LEN, video: DIR + "film/intro.mp4", busy: 5.4, load, make: async (ctx, players) => intro(ctx, await castOf(players, ["shock", "flat"])) };

const { sin, cos, abs, PI, floor, min, max } = Math;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t, part = (t, a, b) => clamp((t - a) / (b - a));
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3, easeIn = (t) => clamp(t) ** 3, ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, arc = (u) => 4 * u * (1 - u);
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - floor(s); };
const canvas = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d")); return c; };
const BEAT = 60 / 126; // Gerald's Gold

function kit(X, stars) {
  const K = {};
  K.scene = (t, fn, { x = 800, y = 450, z = 1, shake = 0 } = {}) => { const q = X.canvas.width / W; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.save(); X.translate(W / 2 + sin(t * 95) * shake, H / 2 + cos(t * 80) * shake); X.scale(z, z); X.translate(-clamp(x, 800 / z, W - 800 / z), -clamp(y, 450 / z, H - 450 / z)); fn(); X.restore(); };
  K.at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  /** One of the players. x, y = the middle of the chip, d = how wide it is. */
  K.chip = (k, x, y, d, { face = "chip", ...o } = {}) => K.at(x, y, () => X.drawImage(stars[k][face] || stars[k].chip, -d * .72, -d * .83, d * 1.44, d * 1.5), o);
  K.shadow = (x, y, w, a = .34) => { X.fillStyle = `rgba(12,18,4,${a})`; X.beginPath(); X.ellipse(x, y, max(1, w), max(1, w * .16), 0, 0, 7); X.fill(); };
  K.veil = (color, a) => { if (a > 0) { X.globalAlpha = clamp(a); X.fillStyle = color; X.fillRect(0, 0, W, H); X.globalAlpha = 1; } };
  const coin = canvas(64, 64, (g) => { const f = g.createLinearGradient(8, 4, 52, 60); f.addColorStop(0, "#fff3b0"); f.addColorStop(.45, "#f2b92e"); f.addColorStop(1, "#a8650c"); g.fillStyle = f; g.beginPath(); g.arc(32, 32, 30, 0, 7); g.fill(); g.strokeStyle = "#8a4f08"; g.lineWidth = 2; g.stroke(); g.strokeStyle = "rgba(140,80,10,.75)"; g.lineWidth = 3.5; g.beginPath(); g.arc(32, 32, 21, 0, 7); g.stroke(); });
  K.coin = (x, y, r, t, n = 0) => K.at(x, y, () => X.drawImage(coin, -r, -r, r * 2, r * 2), { turn: noise(n) * 6 + t * (noise(n + 3) - .5) * 8, sx: max(.12, abs(cos(t * (5 + noise(n + 1) * 7) + n))) });
  /** A burst of coins from one spot, u from 0. */
  K.burst = (x, y, u, many, far, seed = 0) => { if (u <= 0 || u > 1.6) return; for (let i = 0; i < many; i++) { const a = -PI * (.08 + .84 * noise(i + seed)), v = far * (.45 + noise(i * 3 + seed)); K.coin(x + cos(a) * v * u, y + sin(a) * v * 1.5 * u + far * 1.5 * u * u, 13 + noise(i * 7) * 13, u * 2, i + seed); } };
  const ball = canvas(128, 128, (g) => { const f = g.createRadialGradient(64, 64, 0, 64, 64, 64); f.addColorStop(0, "rgba(246,236,208,.8)"); f.addColorStop(.5, "rgba(222,206,166,.42)"); f.addColorStop(1, "rgba(200,180,140,0)"); g.fillStyle = f; g.fillRect(0, 0, 128, 128); });
  K.poof = (x, y, u, w, seed = 0, many = 12) => { if (u <= 0 || u >= 1) return; X.globalAlpha = (1 - u) * .9; for (let i = 0; i < many; i++) { const a = noise(i + seed) * 7, v = easeOut(u) * w * (.35 + .65 * noise(i * 3 + seed)), r = w * (.2 + .25 * noise(i * 7 + seed)) * (.6 + u); X.drawImage(ball, x + cos(a) * v - r, y + sin(a) * v * .45 - r, r * 2, r * 2); } X.globalAlpha = 1; };
  const lamp = canvas(256, 256, (g) => { const f = g.createRadialGradient(128, 128, 0, 128, 128, 128); f.addColorStop(0, "rgba(255,248,214,1)"); f.addColorStop(.3, "rgba(255,222,130,.6)"); f.addColorStop(1, "rgba(255,180,60,0)"); g.fillStyle = f; g.fillRect(0, 0, 256, 256); });
  K.glow = (x, y, r, a = 1) => { if (a <= 0) return; X.save(); X.globalAlpha = clamp(a); X.globalCompositeOperation = "lighter"; X.drawImage(lamp, x - r, y - r, r * 2, r * 2); X.restore(); };
  /** Beams of light turning behind something. */
  K.rays = (x, y, r, t, a) => { if (a <= 0) return; X.save(); X.globalCompositeOperation = "lighter"; X.globalAlpha = clamp(a); X.translate(x, y); X.rotate(t * .25); const f = X.createRadialGradient(0, 0, 0, 0, 0, r); f.addColorStop(0, "rgba(255,232,150,.7)"); f.addColorStop(1, "rgba(255,200,80,0)"); X.fillStyle = f; for (let i = 0; i < 12; i++) { X.rotate(PI / 6); X.beginPath(); X.moveTo(0, 0); X.lineTo(r, -r * .1); X.lineTo(r, r * .1); X.fill(); } X.restore(); };
  /** The snake's head, looking left. x, y: moves it from its place in the picture; open 0 to 1. */
  const P = CLOSE.snake.parts, HX = 1236, HY = 402; // the middle of its head: it turns and grows about that point
  K.snake = (x, y, { size = 1, open = 0, turn = 0, sx = 1, sy = 1 } = {}) => K.at(HX + x, HY + y, () => { for (const n of ["neck", "h" + Math.round(clamp(open) * 6)]) X.drawImage(PICS[n], P[n][0] - HX, P[n][1] - HY, P[n][2], P[n][3]); }, { turn, sx: size * sx, sy: size * sy });
  return K;
}

/* ---------- That Isn't a Log ---------- */
export function intro(X, stars) {
  const K = kit(X, stars), n = stars.length, C = 4, GO = C + BEAT, LOGO = C + 8 * BEAT, TA = C + 12 * BEAT; // the march starts at C, the logo lands on a beat, and TA is the last ta-daa
  const map = canvas(560, 350, (g) => { const r = (d) => { g.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 4, s = floor(a) % 4, u = a % 1, q = (noise(i * 5) - .5) * 12; const p = [[d + u * (560 - 2 * d), d + q], [560 - d + q, d + u * (350 - 2 * d)], [560 - d - u * (560 - 2 * d), 350 - d + q], [d + q, 350 - d - u * (350 - 2 * d)]][s]; g.lineTo(...p); } g.closePath(); };
    r(10); g.fillStyle = "#e9cf97"; g.fill(); g.strokeStyle = "#8a5a22"; g.lineWidth = 5; g.stroke(); g.save(); r(30); g.clip(); g.globalAlpha = .8; g.filter = "sepia(.45) saturate(1.1) brightness(1.15)"; g.drawImage(PICS.map, 20, 20, 520, 310); g.restore(); for (const x of [190, 372]) { g.fillStyle = "rgba(90,50,10,.16)"; g.fillRect(x, 14, 5, 322); } });
  const seat = (k) => 800 + (k - (n - 1) / 2) * min(176, 1330 / n), D = min(168, 1330 / n * .98), wave = (x, t) => (t > 2 ? sin(x * .006 - (t - 2) * 5) * 15 * part(t, 2, 2.5) * (1 - part(t, 3.1, 3.5)) : 0);
  const B = FILM.bench.parts.bench, LINE = [[120, 262], [196, 226], [168, 176], [262, 168], [330, 206], [392, 158], [350, 108], [436, 84]]; // the way to the gold

  function sitting(t) {
    const jump = part(t, C, C + .55), look = part(t, 2.75, 3.25);
    K.scene(t, () => {
      X.drawImage(PICS.glade, 0, 0, W, H);
      const head = easeOut(part(t, 2.35, 3.1)); if (head > 0) K.snake(lerp(620, 150, head), -118 + sin(t * 3) * 6, { size: .8, open: jump ? .75 * min(1, jump * 6) : 0 });
      X.save(); X.translate(0, 8 + (t > 2 ? -10 * part(t, 2, 2.5) : 0)); for (let i = 0; i < 80; i++) { const w = 20, sx = PICS.bench.width / 80; X.drawImage(PICS.bench, i * sx, 0, sx, PICS.bench.height, B[0] + i * (B[2] / 80) - .5, B[1] + wave(i * w, t), B[2] / 80 + 1.5, B[3]); } X.restore();
      for (let k = 0; k < n; k++) { // it goes quiet along the log, from the right
        const x = seat(k), late = (n - 1 - k) * .055, seen = t > 2.95 + late, scared = t > 3.42, u = part(t, C, C + .62), up = arc(u) * (240 + noise(k) * 110), hum = seen ? 0 : sin(t * 5 + k * 1.3) * 4;
        K.chip(k, x + (scared ? sin(t * 60 + k) * 2.5 : 0) - u * 120, 436 + wave(x, t) + hum - up, D, { face: scared ? "shock" : seen ? "flat" : "chip", turn: (seen ? look * .13 : (x < 800 ? .1 : -.1) * part(t, .5, 1)) - u * 5 * (k % 2 ? 1 : -1) * .3, sy: 1 + (jump ? .12 : 0) });
      }
      const m = t < C ? spring(part(t, .35, .85)) : 1, fly = part(t, C, C + .9); if (m > 0) K.at(800 - fly * 260, 716 - arc(fly) * 260, () => { X.shadowColor = "rgba(0,0,0,.45)"; X.shadowBlur = 24; X.shadowOffsetY = 12; X.drawImage(map, -280, -175); X.shadowColor = "transparent";
        const u = part(t, .95, 1.75) * (LINE.length - 1); X.strokeStyle = "#c81a1a"; X.lineWidth = 9; X.lineCap = "round"; X.setLineDash([16, 15]); X.beginPath(); LINE.forEach(([x, y], i) => { if (i <= u) X.lineTo(x - 280, y - 175); else if (i < u + 1) { const [a, b] = LINE[i - 1], q = u - i + 1; X.lineTo(lerp(a, x, q) - 280, lerp(b, y, q) - 175); } }); X.stroke(); X.setLineDash([]);
        const z = spring(part(t, 1.75, 2)); if (z > 0) K.at(LINE[7][0] - 280, LINE[7][1] - 175, () => { X.lineWidth = 15; X.beginPath(); X.moveTo(-23, -23); X.lineTo(23, 23); X.moveTo(23, -23); X.lineTo(-23, 23); X.stroke(); }, { sx: z, sy: z }); }, { sx: .92 * m, sy: .92 * m, turn: -.03 - fly * 2 });
      X.drawImage(PICS.leaves, ...CLOSE.snake.parts.front);
    }, { z: 1.04 + .06 * ease(part(t, 0, C)), y: 470, shake: jump > 0 ? 14 * (1 - jump) : 0 });
  }
  function running(t) {
    const q = t - GO, snap = BEAT * 2, u = (q % snap) / snap, open = u < .8 ? .2 + .8 * ease(u / .8) : 1 - part(u, .8, .88), lunge = u > .7 ? arc(part(u, .7, 1)) : 0, hit = part(t, LOGO, LOGO + .16);
    K.scene(t, () => {
      const off = (q * 1500) % 3200; for (const k of [-2, -1, 0]) { const x = k * W + off; if (x < W && x > -W) { X.save(); if (((k + 2) % 2 + 2) % 2) { X.translate(x + W, 0); X.scale(-1, 1); X.drawImage(PICS.glade, -1, 0, W + 2, H); } else X.drawImage(PICS.glade, x - 1, 0, W + 2, H); X.restore(); } }
      const away = easeIn(part(t, LOGO - .25, LOGO + .5)) * 1500, order = Array.from({ length: n }, (_, k) => k).sort((a, b) => (a % 2) - (b % 2));
      for (const k of order) { const back = k % 2, x = 170 + (k + .3) * (690 / n) + sin(t * 3 + k) * 20 - away, h = abs(sin(t * 13 + k * 1.9)), y = (back ? 690 : 600) - h * 74, last = k === n - 1 && lunge > 0; K.shadow(x, (back ? 690 : 600) + D * .52, D * .5 * (1 - h * .3)); K.chip(k, x - (last ? lunge * 90 : 0), y - (last ? lunge * 130 : 0), D * 1.04, { face: "shock", turn: -.16 + sin(t * 13 + k * 1.9) * .1 }); }
      if (!hit) K.snake(70 + sin(t * 4) * 26 - lunge * 60, 84 + sin(t * 9) * 22, { size: 1, open, sx: 1 + lunge * .26 });
      for (let i = 0; i < 9; i++) { const x = ((i * 397 + q * 2600) % 2300) - 300; X.globalAlpha = .28; X.fillStyle = "#fff"; X.fillRect(x, 60 + noise(i) * 780, 210 + noise(i * 3) * 220, 4); X.globalAlpha = 1; }
    }, { z: 1.03, shake: 4 });
  }
  function logo(t) {
    const u = part(t, LOGO - .16, LOGO), land = t - LOGO, z = lerp(3.4, 1, easeIn(u)) + (land > 0 ? .06 * Math.exp(-land * 7) * cos(land * 30) : 0), flick = t > TA ? arc(part(t, TA, TA + .5)) : 0;
    K.scene(t, () => {
      if (land > 0) { // the letters came down on its head. It comes up again for one last look
        const up = spring(part(t, TA - 3 * BEAT, TA - 2 * BEAT)); K.veil("#0c1f10", .42 * part(t, LOGO, LOGO + .3)); if (up > 0) K.snake(230 - up * 40, lerp(620, -150, up) + sin(t * 4) * 5, { size: .66, open: flick * .55, turn: -.04 + sin(t * 3) * .03 });
      }
      X.globalAlpha = clamp(u * 3); K.at(800, 465, () => { const w = 1210, h = w * 9 / 16; X.drawImage(PICS.logo, -w / 2, -h / 2, w, h); }, { sx: z, sy: z }); X.globalAlpha = 1;
      K.poof(800, 700, part(land, 0, .8), 760, 5, 22);
    }, { shake: land > 0 && land < .45 ? 20 * (1 - land / .45) : 0 });
  }
  return (t) => {
    if (t < GO) sitting(t); else running(min(t, LOGO + .5)); if (t > LOGO - .16) logo(t);
    K.scene(t, () => { K.veil("#10241a", 1 - part(t, 0, .3)); K.veil("#10241a", part(t, LEN - .55, LEN - .05)); });
  };
}
