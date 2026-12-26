// Roulette's intro film: 12 seconds and nobody talks (Kevin 2026-12-27: "For the rest you decide on what the premise should be"). The ball slows down and teeters between two numbers. All eyes
// go left. All eyes go right. It hops onto the green, and everybody is dancing in barrels. lib/film.js plays it, the sound is tools/sounds/shortintros.py onthegreen, and the pictures come from
// tools/roulette/filmpack.py. rlKit is shared with the winner's film (lib/rlwinfilm.js). TO CHANGE IT: edit the scenes, then film the TVs' copy again (tools/roulette/film.mjs).
import { castOf } from "./film.js";

const W = 1600, H = 900, S = 4.3, LEN = 12.3, BEAT = 0.4; // S: when the song starts
const FACE = "Marcellus", DIR = "/brand/roulette/"; export const PICS = {}; let loading = null;
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n.startsWith("/") ? "logo" : n.split("/").pop()] = i; done(true); }; i.onerror = () => done(false); i.src = n.startsWith("/") ? n : `${DIR}${n}.webp`; });
const FILES = [...["front", "palace", "house", "car", "barrel", "host", "layout"].map((n) => `film/${n}`), "rotor", "turretA", "ball", "chips", "/brand/hubs/games/roulette.webp"];
export const load = () => (loading ||= Promise.all([...FILES.map(pic), Promise.resolve(document.fonts?.load(`700 60px "${FACE}"`)).catch(() => null), Promise.resolve(document.fonts?.load('800 60px "Open Sans"')).catch(() => null)])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));

export const HOME_FILM = { label: "The Roulette intro film", song: "onthegreen", length: LEN, video: DIR + "film/intro.mp4", busy: S + 1.5, load,
  make: async (ctx, players) => intro(ctx, await castOf(players, ["shock", "flat"])) };

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const { sin, cos, abs, PI, exp, min } = Math;
const GOLD = "#ffd76a", CREAM = "#fff6e2", SEG = 2 * PI / 37;

/** What Roulette's films draw with: this one and the winner's (lib/rlwinfilm.js). many = how many of the stars are playing. */
export function rlKit(X, stars, many = 1) {
  const all = [...Array(many).keys()], other = many > 1 ? 1 : 0, big = (W2) => { const c = document.createElement("canvas"); c.width = c.height = W2; return c; };
  /* ---------- what it draws with ---------- */
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  const flat = (fn) => { const q = X.canvas.width / W; X.save(); X.setTransform(q, 0, 0, q, 0, 0); fn(); X.restore(); };
  const camera = (x, y, zoom) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); };
  const shake = (t, much = 16) => { if (t >= 0 && t < 0.45) { const k = much * (1 - t / 0.45); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const veil = (c) => flat(() => { X.fillStyle = c; X.fillRect(0, 0, W, H); });
  const shadow = (x, y, w, a = 0.42) => { X.fillStyle = `rgba(14,4,4,${a})`; X.beginPath(); X.ellipse(x, y, w, w * 0.14, 0, 0, 7); X.fill(); };
  const put = (n, x, y, w, o = {}) => { const p = PICS[n], hh = w * p.height / p.width; at(x, y, () => X.drawImage(p, -w / 2, o.foot ? -hh : -hh / 2, w, hh), o); };
  /** One of the players, by the middle of the chip, d wide. */
  const chip = (i, x, y, d, o) => at(x, y, () => X.drawImage(stars[i][o?.mood] || stars[i].chip, -d * 0.72, -d * 0.83, d * 1.44, d * 1.5), o);
  /** The same, wearing a barrel. */
  const tub = (i, x, y, d, o) => at(x, y, () => { X.drawImage(stars[i][o?.mood] || stars[i].chip, -d * 0.72, -d * 0.83, d * 1.44, d * 1.5); const w = d * 0.98, p = PICS.barrel; X.drawImage(p, -w / 2 - d * 0.02, d * 0.02, w, w * p.height / p.width); }, o);
  const host = (x, y, d, o) => at(x, y, () => X.drawImage(PICS.host, -d * 0.55, -d * 0.635, d * 1.1, d * 1.279), o);
  /** Places for everybody, side by side, in two rows from five up: [player, x, y, size]. gap: how far apart, in chips; up: how much higher the back row stands. */
  const spots = (n, x, y, span, most, { gap = 1.28, up = 0.95 } = {}) => { const front = n > 4 ? Math.ceil(n / 2) : n, back = n - front, d = min(most, span / front / gap), row = (from, k, yy, dd) => Array.from({ length: k }, (_, i) => [from + i, x + (i - (k - 1) / 2) * d * gap, yy, dd]); return [...row(front, back, y - d * up, d * 0.92), ...row(0, front, y, d)]; };
  const glow = (x, y, r, c = "255,206,120", a = 0.8) => { const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); };
  const rays = (x, y, T, a = 0.14, n = 14) => { X.fillStyle = `rgba(255,226,150,${a})`; for (let i = 0; i < n; i++) { const b = i / n * 2 * PI + T * 0.3; X.beginPath(); X.moveTo(x, y); X.lineTo(x + cos(b) * 1900, y + sin(b) * 1900); X.lineTo(x + cos(b + PI / n) * 1900, y + sin(b + PI / n) * 1900); X.fill(); } };
  /** What somebody says, in big letters with a dark edge. It stays put while the camera moves. */
  const say = (text, x, y, size, T, from, to = 1e9, { turn = 0, fill = CREAM } = {}) => { const t = T - from; if (t < 0 || T > to) return; const k = lerp(0.6, 1, spring(t / 0.22)) * 1.1; // Marcellus is a small, light letter
    flat(() => { X.globalAlpha = clamp(t / 0.06) * clamp((to - T) / 0.1); X.translate(x, y); X.rotate(turn); X.scale(k, k); X.font = `700 ${size}px "${FACE}", serif`; X.textAlign = "center"; X.textBaseline = "middle"; X.lineJoin = "round"; X.strokeStyle = "rgba(6,10,34,.4)"; X.lineWidth = size * 0.3; X.strokeText(text, 0, 5); X.strokeStyle = "rgba(8,14,44,.97)"; X.lineWidth = size * 0.19; X.strokeText(text, 0, 1); X.fillStyle = fill; X.fillText(text, 0, 0); }); };
  /** The time, on a gold plate. */
  const plate = (text, T, from, to = 1e9) => { const t = T - from; if (t < 0 || T > to) return; flat(() => { X.globalAlpha = clamp((to - T) / 0.15); X.font = '800 46px "Open Sans", sans-serif'; const w = X.measureText(text).width + 64, x = lerp(-w - 20, 48, easeOut(t / 0.35)); X.fillStyle = "rgba(0,0,0,.4)"; X.beginPath(); X.roundRect(x + 3, 53, w, 78, 12); X.fill(); const g = X.createLinearGradient(0, 46, 0, 124); g.addColorStop(0, "#ffe9a8"); g.addColorStop(1, "#d99b2b"); X.fillStyle = g; X.beginPath(); X.roundRect(x, 46, w, 78, 12); X.fill(); X.fillStyle = "#0b1a45"; X.textAlign = "left"; X.textBaseline = "middle"; X.fillText(text, x + 32, 87); }); };
  const twinkle = (x, y, r, a = 1, c = "#fffbe0") => { if (a <= 0) return; X.save(); X.globalAlpha *= a; X.fillStyle = c; X.beginPath(); for (let i = 0; i < 8; i++) { const q = i * PI / 4, k = i % 2 ? r * 0.16 : r; X.lineTo(x + cos(q) * k, y + sin(q) * k); } X.fill(); X.restore(); };
  const token = (c, x, y, d, o) => at(x, y, () => X.drawImage(PICS.chips, c * 120, 0, 120, 120, -d / 2, -d / 2, d, d), o);
  /** Chips in the air. t = where they are in their fall. */
  const rain = (t, n = 30) => { for (let i = 0; i < n; i++) { const x = noise(i * 3) * 1700 - 50, y = ((noise(i * 7) * 1300 + t * (420 + noise(i) * 380)) % 1300) - 180; token(i % 8, x, y, 78, { turn: t * 3 + i, sy: 0.35 + abs(sin(t * 5 + i)) * 0.65 }); } };
  const room = (z = 1, y = 450) => at(800, y, () => X.drawImage(PICS.palace, -800, -450, W, H), { sx: z, sy: z });
  /** The wooden bowl of the wheel, drawn once. */
  let bowl = null; const bowlPic = () => { if (bowl) return bowl; bowl = big(1000); const g = bowl.getContext("2d"), ring = (r, stops) => { const k = g.createRadialGradient(430, 400, r * 60, 500, 500, r * 500); stops.forEach(([a, c]) => k.addColorStop(a, c)); g.fillStyle = k; g.beginPath(); g.arc(500, 500, r * 498, 0, 7); g.fill(); };
    ring(1, [[0, "#3a1206"], [0.86, "#6b2509"], [0.93, "#c2622a"], [0.97, "#8a3611"], [1, "#3c1405"]]); ring(0.9, [[0, "#2a0c04"], [0.86, "#54200b"], [0.95, "#9a4a1d"], [1, "#f1bd62"]]); ring(0.885, [[0, "#3a1508"], [0.8, "#4a1b0a"], [0.93, "#a4521f"], [1, "#6d2c0f"]]);
    for (let i = 0; i < 8; i++) { g.save(); g.translate(500, 500); g.rotate(i * PI / 4 + 0.2); g.fillStyle = "#f3cd7a"; g.beginPath(); g.moveTo(0, -418); g.lineTo(9, -400); g.lineTo(0, -382); g.lineTo(-9, -400); g.fill(); g.restore(); } return bowl; };
  /** The wheel from above, r to the edge of the wood. turn 0: the zero is at the top. */
  const wheel = (x, y, r, turn) => at(x, y, () => { X.drawImage(bowlPic(), -r, -r, r * 2, r * 2); X.save(); X.rotate(turn); X.drawImage(PICS.rotor, -r * 0.71, -r * 0.71, r * 1.42, r * 1.42); X.restore(); const k = r * 0.24; X.fillStyle = "rgba(20,6,2,.55)"; X.beginPath(); X.arc(0, 0, r * 0.2, 0, 7); X.fill(); X.drawImage(PICS.turretA, 54, 82, 146, 147, -k, -k, k * 2, k * 2); });
  /** The little ball, with a face. */
  const ball = (x, y, d, { happy = 0, turn = 0, wide = 0 } = {}) => at(x, y, () => { X.fillStyle = "rgba(0,0,0,.4)"; X.beginPath(); X.ellipse(d * 0.08, d * 0.12, d * 0.5, d * 0.48, 0, 0, 7); X.fill(); X.drawImage(PICS.ball, -d / 2, -d / 2, d, d); X.fillStyle = "#20140c"; for (const s of [-1, 1]) { X.beginPath(); X.ellipse(s * d * 0.16, -d * 0.06, d * (0.045 + wide * 0.02), d * (0.06 + wide * 0.03), 0, 0, 7); X.fill(); }
    X.strokeStyle = "#20140c"; X.lineWidth = d * 0.035; X.lineCap = "round"; X.beginPath(); if (wide) X.ellipse(0, d * 0.16, d * 0.05, d * 0.06, 0, 0, 7); else X.arc(0, d * 0.04, d * lerp(0.14, 0.19, happy), 0.35, PI - 0.35); X.stroke(); }, { turn });
  /** Everybody else in the two bottom corners, whatever the camera does. up(i): how far off their mark. */
  const corners = (T, d = 172, how = () => ({})) => flat(() => { for (const i of [...all].sort((a, b) => (b >> 2) - (a >> 2))) { const k = (i >> 1) % 2, left = i % 2 === 0, o = how(i); chip(i, left ? 130 + k * 188 : 1470 - k * 188, (i < 4 ? 775 : 560) + (o.y || 0), d, { mood: o.mood, turn: (o.turn || 0) + (left ? 0.1 : -0.1) }); } });
  // the layout, lying on the table: L wide, seen a little from the front. Number nine and the red diamond, in the picture's own measures
  const NINE = [763 / 3000, 168 / 1533], REDS = [1286 / 3000, 1378 / 1533], LW = 3600, LH = LW * 971 / 1900 * 0.66;
  const lay = (cx, cy) => { X.fillStyle = "#0c2450"; X.fillRect(-400, -400, 2400, 1700); X.drawImage(PICS.layout, 800 - cx * LW, 560 - cy * LH, LW, LH); };
  /** Something heavy lands. t = time since it hit. */
  const land = (n, x, y, w, t, from = 900) => { const up = t < 0 ? easeIn(-t / 0.38) : 0, q = t > 0 ? exp(-t * 8) * cos(t * 26) * 0.12 : 0; if (t < -0.38) return; shadow(x, y - 8, w * lerp(0.5, 0.2, up), 0.5); at(x, y - up * from, () => put(n, 0, 0, w, { foot: true }), { sx: 1 + q, sy: 1 - q }); };
  const heart = (x, y, r, a) => { X.save(); X.globalAlpha = a; X.fillStyle = "#ff6f9c"; X.beginPath(); X.moveTo(x, y + r); X.bezierCurveTo(x - r * 1.7, y - r * 0.2, x - r * 0.8, y - r * 1.4, x, y - r * 0.45); X.bezierCurveTo(x + r * 0.8, y - r * 1.4, x + r * 1.7, y - r * 0.2, x, y + r); X.fill(); X.restore(); };
  const drip = (x, y, d, T) => { X.fillStyle = "rgba(150,205,255,.9)"; for (let k = 0; k < 6; k++) { const u = (T * 0.9 + k * 0.37) % 1; X.beginPath(); X.ellipse(x + (noise(k * 11) - 0.5) * d * 0.95, y - d * 0.3 + u * u * d * 1.3, d * 0.022, d * 0.036, 0, 0, 7); X.fill(); } };
  return { all, other, at, flat, camera, shake, veil, shadow, put, chip, tub, host, spots, glow, rays, say, plate, twinkle, token, rain, room, bowlPic, wheel, ball, corners, NINE, REDS, LW, LH, lay, land, heart, drip };
}

export function intro(X, stars) {
  const many = 8, { all, camera, shake, veil, shadow, put, tub, host, spots, glow, rays, twinkle, rain, room, wheel, ball, corners } = rlKit(X, stars, many);
  const hop = (T, i = 0, much = 18) => abs(sin((T - S) / BEAT / 2 * PI + i * 0.001)) * much; // up and down on every beat
  const sway = (T, much = 0.09) => sin((T - S) / BEAT / 2 * PI) * much; // left on one beat, right on the next

  const PLOP = 3.42, R = 1430, CY = 1370;
  // the ball: on its way round, then teetering on the edge of a pocket. [until, where it is, in pockets from the green, how high it hops to get there]
  const TEETER = [[1.0, -2.5, 0], [1.4, -1.5, 90], [2.0, -1.62, 0], [2.6, -1.36, 0], [2.95, -1.5, 0], [PLOP, 0, 170]];
  function where(T) { let from = -9, start = 0; for (const [end, to, up] of TEETER) { if (T < end) { const u = clamp((T - start) / (end - start)), k = up ? u : ease(u * 1.6); return [lerp(from, to, start ? k : easeOut(u)), start ? sin(u * PI) * up : abs(sin(u * PI * 3)) * 60 * (1 - u)]; } from = to; start = end; } return [0, 0]; }
  function teeter(T) { // left... right... left...
    const t = T - 1.4, hit = T - PLOP, [p, up] = where(T), off = p * SEG, look = T < 1.4 ? 0 : clamp((p + 1.5) / .12, -1, 1), near = ease(t / 1.1), z = hit > 0 ? lerp(1.35, 1.16, easeOut(hit / .3)) : lerp(1, 1.35, near); camera(lerp(800, hit > 0 ? 800 : 740, near), lerp(470, 560, near), z); shake(hit, 22);
    X.fillStyle = "#4a1b0a"; X.fillRect(-200, -200, 2000, 1400); wheel(800, CY, R, lerp(-.9, 0, easeOut(T / 1.4))); if (hit > 0) { X.save(); X.globalCompositeOperation = "screen"; glow(800, 560, 620, "60,255,130", .55 * exp(-hit * 1.6) + .12); X.restore(); }
    const r = R * .505 + up, tilt = T > 1.4 && T < 2.95 ? sin(T * 17) * .05 : 0; ball(800 + sin(off + tilt * .02) * r, CY - cos(off) * r + (hit > 0 ? exp(-hit * 9) * abs(sin(hit * 22)) * -22 : 0), 130, hit > 0 ? { happy: 1, turn: sin(T * 6) * .08 } : { wide: T > 1 ? 1 : 0, turn: (p + 1.5) * .9 + tilt });
    const inn = (i) => 620 * (1 - spring((T - .45 - i * .04) / .35)); corners(T, 186, (i) => ({ mood: T < 1.4 ? "chip" : hit > .12 ? "flat" : "shock", y: inn(i), turn: hit > 0 ? 0 : look * .2 + sin(T * 30) * .012 }));
  }
  /** The best night of their lives. */
  const stage = (T, a = 0.13) => { room(1.06, 450); veil("rgba(30,8,40,.3)"); rays(800, 330, T, a, 12); glow(800, 700, 760, "255,210,120", 0.42); };
  function barrels(T) { // "So spin that wheel one more time!"
    const t = T - S, drop = 1 - spring(t / 0.4); camera(800, 465, lerp(1.22, 1.03, easeOut(t / 0.5)) + hop(T, 0, 0.02)); shake(t - 0.12, 20); stage(T, 0.18); X.save(); X.translate(0, -drop * 500);
    for (const [i, x, y, d] of spots(many, 800, 590, 1320, 222, { gap: 1.3, up: 0.85 })) { const h = hop(T, i, d * 0.18); shadow(x, y + d * 1.27, d * 0.46); tub(i, x, y - h, d, { mood: t < 0.8 ? "shock" : "chip", turn: sway(T, 0.12) * (i % 2 ? 1 : -1) }); } X.restore();
    for (let i = 0; i < 12; i++) twinkle(80 + noise(i * 5) * 1440, 90 + noise(i * 9) * 640, 30 + noise(i) * 30, t > 0.8 ? abs(sin(T * 5 + i * 1.9)) ** 3 : 0);
  }
  const RIDE = S + 2.8, LOGO = S + 4.8;
  function ride(T) { // and everybody is on it
    const t = T - RIDE, a = t * 1.7 + t * t * 0.3; camera(800, 450, lerp(1.25, 1, easeOut(t / 0.6)) + hop(T, 0, 0.03)); X.fillStyle = "#0c2450"; X.fillRect(-200, -200, 2000, 1300); rays(800, 450, T, 0.16, 16); wheel(800, 450, 600, a); rain(t, 28);
    const line = all.map((i) => { const b = -a * 0.8 + i / many * 2 * PI + PI / 2; return [i, 800 + cos(b) * 425, 485 + sin(b) * 225]; }).sort((p, q) => p[2] - q[2]); let done = false; const mid = () => host(800, 470 - hop(T, 0, 16), 190, { turn: sway(T, 0.1) });
    for (const [i, x, y] of line) { if (!done && y > 485) { mid(); done = true; } tub(i, x, y - 30 - hop(T, i, 24), 132, { turn: sway(T, 0.12) }); }
  }
  function title(T) { // the wheel, and the name of the game
    const t = T - LOGO, g = X.createRadialGradient(800, 450, 60, 800, 450, 1000); g.addColorStop(0, "#1c4f9c"); g.addColorStop(1, "#071633"); X.fillStyle = g; X.fillRect(0, 0, W, H); X.save(); X.globalAlpha = 0.28; wheel(800, 450, 860, T * 1.4); X.restore(); glow(800, 400, 620, "8,18,52", 0.9); shake(t - 0.15, 16);
    const z = t < 0.15 ? lerp(2.2, 1, easeIn(t / 0.15)) : 1 + exp(-(t - 0.15) * 7) * sin((t - 0.15) * 30) * 0.05; put("logo", 800, 350, 1040, { sx: z, sy: z }); all.forEach((i) => tub(i, 178 + i * 178, 730 + (1 - spring((t - 0.25 - i * 0.04) / 0.3)) * 400 - hop(T, i, 20), 128, { turn: sway(T, 0.1) * (i % 2 ? 1 : -1) }));
  }

  const scenes = [[0, teeter], [S, barrels], [RIDE, ride], [LOGO, title]];
  return (T) => { const q = X.canvas.width / W, [, scene] = scenes.findLast(([a]) => T >= a) || scenes[0]; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#0a1330"; X.fillRect(0, 0, W, H); X.save(); scene(T); X.restore();
    const out = clamp((T - LEN + 0.5) / 0.45); if (out) { X.fillStyle = `rgba(16,66,48,${out})`; X.fillRect(0, 0, W, H); } };
}
