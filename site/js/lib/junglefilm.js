// The two films of Snakes Alive! (Kevin 2026-12-27: "get the rest of the intro videos and winner videos just done... you decide on what the premise should be"). Nobody talks.
// "That Isn't a Log", the intro: everybody sits on a log looking at the treasure map. The log opens its eyes. The march: run!
// "The Treasure Room", the winner's film, his idea: "the winner entering an aztec temple, pressing special button and a big door inside the temple opening to reveal a giant room of treasure."
// The players are whoever is playing. lib/film.js plays them; the sounds are notalog() and treasureroom() in tools/sounds/shortintros.py; the pictures come from Blender (tools/double-bill/jungle/closepack.py).
// TO CHANGE ONE: edit, then film the TVs' copy again (tools/double-bill/jungle/film.mjs, add win for the winner's) and its still (tools/films/stills.py double-bill).
import { castOf } from "./film.js";
import { CLOSE, FILM } from "../data/jungleclose.js";

const W = 1600, H = 900, LEN = 10.9, WINLEN = 14.2, DIR = "/brand/double-bill/", PICS = {}; let loading = null, loadingWin = null;
const fetchAll = (list) => Promise.all(list.map(([key, src]) => (PICS[key] ? true : new Promise((done) => { const i = new Image(); i.onload = () => { PICS[key] = i; done(true); }; i.onerror = () => done(false); i.src = (src[0] === "/" ? src : DIR + src) + ".webp"; })))).then((l) => l.every(Boolean));
const SNAKE = [["neck", "close/snake-neck"], ["low", "close/snake-low"], ["up", "close/snake-up"]];
const load = () => (loading ||= fetchAll([["glade", "close/snake"], ...SNAKE, ["leaves", "close/snake-front"], ["bench", "film/bench-bench"], ["map", "board/plate"], ["logo", "/brand/games/double-bill"]]).then((ok) => { if (!ok) loading = null; return ok; }));
const loadWin = () => (loadingWin ||= fetchAll([["vault", "film/vault"], ["door", "film/vault-door"], ["disc", "film/vault-disc"], ["button", "film/vault-button"], ["gold", "film/gold"], ["heap", "film/gold-front"], ["idol", "close/idol-idol"], ...SNAKE]).then((ok) => { if (!ok) loadingWin = null; return ok; }));
export const LOG_FILM = { look: "gorge", label: "Snakes Alive! intro film", song: "notalog", length: LEN, video: DIR + "film/intro.mp4", busy: 5.4, load, make: async (ctx, players) => intro(ctx, await castOf(players, ["shock", "flat"])) };
/** winner = a player. */
export const goldFilm = (winner) => ({ look: "gorge", label: "The winner's film", song: "treasureroom", length: WINLEN, video: DIR + "film/win.mp4", busy: 9.8, load: loadWin, make: async (ctx, players) => win(ctx, await castOf(players, ["shock", "sly"]), max(0, players.indexOf(winner))) });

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
  /** The snake's head, looking left. x, y: moves it from its place in the picture; open 0 to 1; lick: the tongue side of it bobs. */
  const P = CLOSE.snake.parts, HX = 1236, HY = 402; // where its jaws hinge
  K.snake = (x, y, { size = 1, open = 0, turn = 0, sx = 1, sy = 1, neck = true } = {}) => K.at(HX + x, HY + y, () => { X.translate(-HX, -HY); const pic = (n, rot = 0) => { X.save(); X.translate(HX, HY); X.rotate(rot); X.translate(-HX, -HY); X.drawImage(PICS[n], ...P[n]); X.restore(); }; if (neck) pic("neck"); pic("low", -open * .32); pic("up", open * .45); }, { turn, sx: size * sx, sy: size * sy });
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
      X.save(); X.translate(0, 8 + (t > 2 ? -10 * part(t, 2, 2.5) : 0)); for (let i = 0; i < 20; i++) { const w = 80, sx = PICS.bench.width / 20; X.drawImage(PICS.bench, i * sx, 0, sx, PICS.bench.height, B[0] + i * (B[2] / 20) - .5, B[1] + wave(i * w, t), B[2] / 20 + 1.5, B[3]); } X.restore();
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

/* ---------- The Treasure Room ---------- */
/** me = the winner's place in the cast. */
export function win(X, stars, me) {
  const K = kit(X, stars), V = FILM.vault, G = FILM.gold, C = 4.4, b = (k) => C + k * BEAT, PRESS = 2.72, IN = b(7), SPLASH = b(9), POP = b(11), HISS = b(15), TA = b(18), SIZE = 1.62;
  const eye = ({ cam }, x, y, z) => { const p = [x - cam[9], y - cam[10], z - cam[11]], d = (i) => p[0] * cam[i] + p[1] * cam[i + 1] + p[2] * cam[i + 2], k = cam[12] / d(6); return [800 + d(0) * k, 450 - d(3) * k, k]; };
  const stand = (scene, x, y, z, o = {}) => { const [X0, Y0, q] = eye(scene, x, y, z), d = q * SIZE; if (o.shade !== false) K.shadow(X0, eye(scene, x, y, o.floor ?? 0)[1], d * .46); K.chip(me, X0, Y0 - d * .5, d, o); };
  const [ox0, oy0] = eye(V, -2.9, 1, 5.6), [ox1, oy1] = eye(V, 2.9, 1, 0), BTN = [-4.6, -2.4, 1.27], D = V.parts.disc, dc = eye(V, 0, .85, 2.7);
  // where the winner is: [from, to, x0, y0, z0, x1, y1, z1, how high]
  const HOPS = [[.12, .52, 7.2, -2.2, 0, 4.4, -2.2, 0, .5], [.52, .92, 4.4, -2.2, 0, 1.7, -2.1, 0, .5], [.92, 1.3, 1.7, -2.1, 0, -.9, -1.9, 0, .5], [2.28, PRESS, -.9, -1.9, 0, ...BTN, 1.5], [b(4), b(5), ...BTN, -2, -2.4, 0, .9], [b(5), b(6), -2, -2.4, 0, -.2, -.2, 0, .7], [b(6), b(7), -.2, -.2, 0, 0, 2.2, 0, .7]];
  const where = (t) => { let p = HOPS[0].slice(2, 5), turn = 0; for (const [a, z, x0, y0, z0, x1, y1, z1, h] of HOPS) if (t >= a) { const u = part(t, a, z); p = [lerp(x0, x1, u), lerp(y0, y1, u), lerp(z0, z1, u) + arc(u) * h]; turn = u < 1 ? sin(u * 6.28) * .14 : 0; } return [...p, turn]; };

  function hall(t) {
    const pressed = t > PRESS, down = pressed ? 1 : 0, spin = ease(part(t, PRESS + .45, C - .1)), open = ease(part(t, C, b(4))), quake = t > PRESS + .1 && t < b(4) ? 5 + 5 * part(t, C, C + .3) * (1 - part(t, b(3), b(4))) : 0, inn = ease(part(t, b(5), IN));
    K.scene(t, () => {
      X.drawImage(PICS.vault, 0, 0, W, H); K.glow((ox0 + ox1) / 2, (oy0 + oy1) / 2 + 40, 520, open * .55);
      X.save(); X.beginPath(); X.rect(ox0 - 4, oy0 - 6, ox1 - ox0 + 8, oy1 - oy0 + 26); X.clip(); const lift = -open * (oy1 - oy0 + 60); X.translate(0, lift); X.drawImage(PICS.door, ...V.parts.door); K.glow(dc[0], dc[1], 250, .5 * part(t, PRESS + .3, PRESS + .6)); K.at(dc[0], dc[1], () => X.drawImage(PICS.disc, D[0] - dc[0], D[1] - dc[1], D[2], D[3]), { turn: spin * PI * 4 }); X.restore();
      K.rays((ox0 + ox1) / 2, oy1 - 120, 1150, t, open * .5);
      const by = down * 11, press = eye(V, ...BTN); X.save(); X.translate(0, by); X.drawImage(PICS.button, ...V.parts.button); X.restore(); K.glow(press[0], press[1] + 6, 120 + sin(t * 8) * 16, pressed ? .85 : .4 + .3 * sin(t * 8));
      const [x, y, z, turn] = where(t), squash = pressed && t < PRESS + .25 ? .3 * (1 - part(t, PRESS, PRESS + .25)) : 0, face = t > C + BEAT && t < b(4) ? "shock" : t > 1.6 && t < C ? "sly" : "chip", peer = t > 1.35 && t < 2.28 ? -.16 * ease(part(t, 1.45, 1.7)) : 0;
      stand(V, x, y, z - (pressed && t < b(4) ? .06 : 0), { turn: turn + peer + (quake && t < C ? sin(t * 70) * .02 : 0), face, floor: abs(x + 4.6) < 1 && z >= 1 ? 1.2 : 0, sx: 1 + squash, sy: 1 - squash });
      if (pressed) { for (let i = 0; i < 26; i++) { const s = (t - PRESS) * (.5 + noise(i) * .5) + noise(i * 3), u = s % 1; if (t < b(5)) { X.globalAlpha = .7 * (1 - u) * part(t, PRESS, PRESS + .3); X.fillStyle = "#cdb58a"; X.beginPath(); X.arc(ox0 - 60 + noise(i * 7) * (ox1 - ox0 + 120), oy0 - 40 + u * u * 520, 3 + noise(i) * 6, 0, 7); X.fill(); X.globalAlpha = 1; } } K.poof(800, oy1, part(t, C, C + 1.1), 420, 3, 16); }
    }, { x: lerp(lerp(860, 640, ease(part(t, .9, 1.8))), 800, ease(part(t, PRESS, C))), y: lerp(560, lerp(450, 520, inn), ease(part(t, PRESS, C))), z: lerp(lerp(1.24, 1, ease(part(t, PRESS, C))), 2.7, inn), shake: quake });
    K.scene(t, () => K.veil("#fff1c0", easeIn(part(t, b(6), IN))));
  }
  function room(t) {
    const q = t - IN, z = lerp(1.7, 1, ease(part(t, IN, b(10)))), drop = part(t, b(7.6), SPLASH), out = part(t, POP, POP + .34), top = eye(G, 0, 1.2, 2.9), hiss = easeOut(part(t, HISS, HISS + .5)), scared = t > HISS + BEAT * 1.6;
    K.scene(t, () => {
      X.drawImage(PICS.gold, 0, 0, W, H); K.rays(top[0], top[1] - 60, 1100, t, .5 * part(t, POP, POP + .4) * (1 - .6 * hiss));
      for (let i = 0; i < 30; i++) { const a = .5 + .5 * sin(t * (3 + noise(i) * 4) + i * 2); if (a > .72) K.glow(60 + noise(i * 3) * 1480, 420 + noise(i * 5) * 420, 26, (a - .72) * 3); } // it glitters
      if (hiss > 0) K.snake(lerp(560, 200, hiss), lerp(120, -70, hiss) + sin(t * 3) * 6, { size: .78, open: t > TA - .1 ? .8 : 0 });
      if (drop > 0 && t < SPLASH) K.chip(me, top[0], lerp(-160, top[1] + 40, easeIn(drop) * .4 + drop * .6), 168, { turn: drop * 9, face: "shock" });
      if (t > POP) { // up with the idol, bouncing on the beat
        const beat = ((t - POP) / BEAT) % 1, hop = t < POP + .34 ? 0 : scared ? 0 : arc(beat) * 36, y = lerp(top[1] + 160, top[1] - 62, spring(out)) - hop, d = 190; X.save(); X.beginPath(); X.rect(0, 0, W, top[1] + 44); X.clip(); K.chip(me, top[0] + (scared ? sin(t * 60) * 3 : 0), y, d, { face: scared ? "shock" : "chip", turn: scared ? .1 : sin((t - POP) / BEAT * PI) * .09 }); X.restore();
        K.glow(top[0], y - d * 1.3, 230, .8 * out * (1 - hiss)); const fall = part(t, HISS + BEAT * 1.6, HISS + BEAT * 2.6), I = CLOSE.idol.parts.idol, w = 172, h = w * I[3] / I[2]; K.at(top[0] - fall * 150, y - d * 1.32 + fall * fall * 330 - arc(fall) * 60, () => X.drawImage(PICS.idol, -w / 2, -h / 2, w, h), { turn: -fall * 2.4 + sin((t - POP) / BEAT * PI) * .06, sx: spring(out), sy: spring(out) });
      }
      K.burst(top[0], top[1] + 20, (t - SPLASH) / 1.1, 46, 640, 1); K.burst(top[0], top[1] + 20, (t - POP) / 1.1, 34, 520, 90);
      for (let i = 0; i < 34; i++) { const s = t - POP - noise(i) * 1.4; if (s > 0) K.coin(40 + noise(i * 3) * 1520, ((s * (420 + noise(i * 7) * 260)) % 1240) - 80, 12 + noise(i * 5) * 10, t, i); }
      X.drawImage(PICS.heap, ...G.parts.front);
    }, { x: 800, y: lerp(360, 450, ease(part(t, IN, b(10)))), z: t > TA ? 1 + .12 * easeOut(part(t, TA, TA + .4)) : z, shake: t > SPLASH && t < SPLASH + .4 ? 16 * (1 - (t - SPLASH) / .4) : 0 }); void q;
    K.scene(t, () => K.veil("#fff1c0", 1 - part(t, IN, IN + .55)));
  }
  return (t) => { if (t < IN) hall(t); else room(t); K.scene(t, () => { K.veil("#10241a", 1 - part(t, 0, .35)); K.veil("#10241a", part(t, WINLEN - .6, WINLEN - .05)); }); };
}
