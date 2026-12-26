// Roulette's intro film, "One spin, then home" (Kevin 2026-12-26: "Lets do a fun video", and his pick of three stories). Everyone arrives at the casino with one very
// sensible plan. Monsieur Gaston gives them eight seconds. Then the song: the house goes on number nine, the car on red, the ball picks the green, and they have the best night
// of their lives in barrels. Sunrise at the bus stop, one chip left in the puddle... The players are the chips of whoever is playing, one to eight. lib/film.js plays it; the
// voices, the effects and the song are one soundtrack (tools/sounds/roulettefilm.py), and the pictures come from tools/roulette/filmpack.py.
// TO CHANGE IT: edit the scenes, then film the slow TVs' copy again (tools/roulette/film.mjs).
import { castOf } from "./film.js";

const W = 1600, H = 900, S = 11.2, LEN = 51.6, BEAT = 0.4; // S: when the song starts, as in roulettefilm.py
const FACE = "Marcellus", DIR = "/brand/roulette/"; export const PICS = {}; let loading = null;
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n.startsWith("/") ? "logo" : n.split("/").pop()] = i; done(true); }; i.onerror = () => done(false); i.src = n.startsWith("/") ? n : `${DIR}${n}.webp`; });
const FILES = [...["front", "palace", "stop", "house", "car", "barrel", "case", "host", "layout"].map((n) => `film/${n}`), "rotor", "turretA", "ball", "chips", "/brand/hubs/games/roulette.webp"];
export const load = () => (loading ||= Promise.all([...FILES.map(pic), Promise.resolve(document.fonts?.load(`700 60px "${FACE}"`)).catch(() => null), Promise.resolve(document.fonts?.load('800 60px "Open Sans"')).catch(() => null)])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));

export const HOME_FILM = { label: "The Roulette intro film", song: "straighthome", length: LEN, video: DIR + "film/intro.mp4", busy: S + 22.4, load,
  make: async (ctx, players) => intro(ctx, await castOf(players), Math.max(1, Math.min(8, players.length))) };

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const { sin, cos, abs, PI, exp, min, max, floor } = Math;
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
  const chip = (i, x, y, d, o) => at(x, y, () => X.drawImage(stars[i].chip, -d * 0.72, -d * 0.83, d * 1.44, d * 1.5), o);
  /** The same, wearing a barrel. */
  const tub = (i, x, y, d, o) => at(x, y, () => { X.drawImage(stars[i].chip, -d * 0.72, -d * 0.83, d * 1.44, d * 1.5); const w = d * 0.98, p = PICS.barrel; X.drawImage(p, -w / 2 - d * 0.02, d * 0.02, w, w * p.height / p.width); }, o);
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
  const corners = (T, d = 172, how = () => ({})) => flat(() => { for (const i of [...all].sort((a, b) => (b >> 2) - (a >> 2))) { const k = (i >> 1) % 2, left = i % 2 === 0, o = how(i); chip(i, left ? 130 + k * 188 : 1470 - k * 188, (i < 4 ? 775 : 560) + (o.y || 0), d, { turn: (o.turn || 0) + (left ? 0.1 : -0.1) }); } });
  // the layout, lying on the table: L wide, seen a little from the front. Number nine and the red diamond, in the picture's own measures
  const NINE = [763 / 3000, 168 / 1533], REDS = [1286 / 3000, 1378 / 1533], LW = 3600, LH = LW * 971 / 1900 * 0.66;
  const lay = (cx, cy) => { X.fillStyle = "#0c2450"; X.fillRect(-400, -400, 2400, 1700); X.drawImage(PICS.layout, 800 - cx * LW, 560 - cy * LH, LW, LH); };
  /** Something heavy lands. t = time since it hit. */
  const land = (n, x, y, w, t, from = 900) => { const up = t < 0 ? easeIn(-t / 0.38) : 0, q = t > 0 ? exp(-t * 8) * cos(t * 26) * 0.12 : 0; if (t < -0.38) return; shadow(x, y - 8, w * lerp(0.5, 0.2, up), 0.5); at(x, y - up * from, () => put(n, 0, 0, w, { foot: true }), { sx: 1 + q, sy: 1 - q }); };
  const heart = (x, y, r, a) => { X.save(); X.globalAlpha = a; X.fillStyle = "#ff6f9c"; X.beginPath(); X.moveTo(x, y + r); X.bezierCurveTo(x - r * 1.7, y - r * 0.2, x - r * 0.8, y - r * 1.4, x, y - r * 0.45); X.bezierCurveTo(x + r * 0.8, y - r * 1.4, x + r * 1.7, y - r * 0.2, x, y + r); X.fill(); X.restore(); };
  const drip = (x, y, d, T) => { X.fillStyle = "rgba(150,205,255,.9)"; for (let k = 0; k < 6; k++) { const u = (T * 0.9 + k * 0.37) % 1; X.beginPath(); X.ellipse(x + (noise(k * 11) - 0.5) * d * 0.95, y - d * 0.3 + u * u * d * 1.3, d * 0.022, d * 0.036, 0, 0, 7); X.fill(); } };
  return { all, other, at, flat, camera, shake, veil, shadow, put, chip, tub, host, spots, glow, rays, say, plate, twinkle, token, rain, room, bowlPic, wheel, ball, corners, NINE, REDS, LW, LH, lay, land, heart, drip };
}

export function intro(X, stars, many = 1) {
  const { all, other, at, flat, camera, shake, veil, shadow, put, chip, tub, host, spots, glow, rays, say, plate, twinkle, token, rain, room, bowlPic, wheel, ball, corners, NINE, REDS, LW, LH, lay, land, heart, drip } = rlKit(X, stars, many);
  const hop = (T, i = 0, much = 18) => abs(sin((T - S) / BEAT / 2 * PI + i * 0.001)) * much; // up and down on every beat
  const sway = (T, much = 0.09) => sin((T - S) / BEAT / 2 * PI) * much; // left on one beat, right on the next

  /* ---------- 8 PM: one very sensible plan ---------- */
  const carpet = (z, x, y) => { camera(x, y, z); X.drawImage(PICS.front, 0, 0, W, H); };
  function arrive(T) { // 0 to 2.55
    const k = easeOut(T / 1.7); carpet(lerp(1.02, 1.1, ease(T / 2.5)), 800, 465); const walk = T < 1.75 ? abs(sin(T * 14)) : 0; host(800, 392, 86, { turn: T > 1.35 && T < 2.2 ? sin(T * 9) * 0.07 : 0 });
    const line = spots(many, 800, lerp(1100, many > 4 ? 750 : 690, k), 1180, lerp(260, many > 4 ? 180 : 200, k)); for (const [i, x, y, d] of line) { shadow(x, y + d * 0.55, d * 0.42); chip(i, x, y - walk * 22, d, { turn: walk ? sin(T * 14 + i) * 0.06 : 0 }); } const [, x, y, d] = line.at(-1); put("case", x + d * 0.86, y + d * 0.36 - walk * 12, d * 0.55, { turn: walk ? sin(T * 14) * 0.1 : 0 });
    say("Bonsoir!", 800, 200, 92, T, 1.35, 2.5, { fill: GOLD }); plate("8 PM", T, 0.15); }
  /** Somebody steps forward to say something, with the others behind. */
  const forward = (who, T, talk, z = 1.55) => { carpet(z, 800, 430); veil("rgba(8,8,32,.38)"); const rest = all.filter((i) => i !== who); const PLACE = [[320, 520], [130, 420], [320, 290], [130, 190]]; flat(() => rest.forEach((i, k) => { const left = k % 2 === 0, [x, y] = PLACE[k >> 1]; chip(i, left ? x : W - x, y - (talk ? 0 : abs(sin(T * 8)) * 8), rest.length > 4 ? 148 : 170, { turn: (left ? 0.08 : -0.08) + sin(T * 3 + i) * 0.02 }); })); const b = talk ? abs(sin(T * 9)) * 12 : 0; chip(who, 800, 460 - b, 285, { turn: talk ? sin(T * 5) * 0.04 : 0 }); };
  function plan(T) { X.save(); forward(0, T, T < 3.45 || (T > 3.95 && T < 5.05), 1.5 + (T - 2.55) * 0.02); X.restore(); say("One spin.", 800, 790, 124, T, 2.68, 3.85); say("Then straight home.", 800, 790, 106, T, 3.95); }
  function agree(T) { X.save(); forward(other, T, T < 6.1 || (T > 6.5 && T < 7.15), 1.5 + (T - 5.25) * 0.02); X.restore(); say("Straight home.", 800, 790, 112, T, 5.4, 6.4); say("Definitely.", 800, 790, 124, T, 6.5); }
  function eight(T) { // 7.25 to the song: Gaston has heard this before
    const near = ease((T - 8.45) / 0.55), bow = T < 8.2 ? sin(clamp((T - 7.35) / 0.8) * PI) : 0; X.save(); carpet(lerp(1.25, 1.85, near), 800, lerp(440, 350, near)); X.restore(); veil(`rgba(8,6,30,${lerp(0.18, 0.6, near)})`);
    all.forEach((i) => { const u = (T - 7.3 - (i >> 1) * 0.17) / 0.8, side = i % 2 ? 1 : -1; if (u > 0 && u < 1) chip(i, 800 + side * lerp(620, 200, u), lerp(860, 420, u) - abs(sin(T * 15 + i)) * 24, lerp(240, 90, u), { turn: sin(T * 15 + i) * 0.07 }); });
    host(800, lerp(400, 405, near) + bow * 26, lerp(330, 480, near), { turn: bow * 0.05 + (T > 8.9 ? -0.05 * ease((T - 8.9) / 0.3) : 0), sy: 1 - bow * 0.07 }); say("But of course.", 800, 800, 104, T, 7.4, 8.45, { fill: GOLD }); say("I give them…", 800, 800, 100, T, 8.8, 9.7); say("eight seconds.", 800, 800, 122, T, 9.72, 1e9, { fill: GOLD }); }

  /* ---------- the song ---------- */
  function wheels(T) { // "I put my house on number nine": in it comes
    const t = T - S, k = easeOut((t - 0.3) / 1.9), x = lerp(2000, 500, k), moving = t < 2.1; camera(800, 455, 1.02 + t * 0.015); room(); host(170, 430 - hop(T, 0, 8), 130, { turn: sway(T, 0.04) }); shadow(x - 10, 812, 260);
    put("house", x, 820 + (moving ? sin(T * 40) * 3 : 0), 460, { foot: true, turn: moving ? sin(T * 23) * 0.012 : 0 }); const line = spots(many, x + 640, 640, 680, 220, { gap: 1.1, up: 0.8 }); for (const [i, a, b, d] of line) { shadow(a, b + d * 0.62, d * 0.42); chip(i, a, b - hop(T, i, 24), d, { turn: moving ? -0.16 : sway(T) }); } plate("8 PM AND EIGHT SECONDS", T, S + 0.1); }
  function bets(T) { // "...number nine. I put my car on red"
    const t = T - S, pan = ease((t - 4.75) / 0.75), cx = lerp(NINE[0], REDS[0], pan), cy = lerp(NINE[1], REDS[1], pan), hx = 800 - (cx - NINE[0]) * LW, hy = 560 - (cy - NINE[1]) * LH; camera(800, 450, 1.02 + t * 0.006); shake(t - 4.0, 26); shake(t - 5.95, 26); lay(cx, cy); veil("rgba(4,6,24,.12)");
    glow(800, 560, 420, "255,220,130", 0.32); land("house", hx, hy - 25, 330, t - 4.0); land("car", 800, 690, 520, t - 5.95); corners(T, 172, (i) => ({ y: -hop(T, i, 26), turn: sway(T) })); say("NUMBER NINE!", 800, 130, 128, T, S + 4.0, S + 5.1, { fill: GOLD }); say("ON RED!", 800, 130, 150, T, S + 5.95, 1e9, { fill: GOLD }); }
  function round(T) { // "The little ball went round and round"
    const t = T - S - 6.4, a = -PI / 2 + t * 7.2 + 0.4, r = 415, bx = 800 + cos(a) * r * 0.835, by = 452 + sin(a) * r * 0.835; camera(800, 450, 1.03 + t * 0.03); X.fillStyle = "#0c2450"; X.fillRect(-100, -100, 1800, 1100); glow(800, 450, 900, "60,110,210", 0.55); wheel(800, 452, r, -t * 2.2); for (let i = 9; i > 0; i--) { const b = a - i * 0.055; X.fillStyle = `rgba(255,248,225,${0.24 * (1 - i / 10)})`; X.beginPath(); X.arc(800 + cos(b) * r * 0.835, 452 + sin(b) * r * 0.835, 26 * (1 - i * 0.06), 0, 7); X.fill(); }
    ball(bx, by, 62, { happy: 1, turn: sin(t * 8) * 0.2 }); const both = [all.filter((i) => i % 2 === 0), all.filter((i) => i % 2)]; both.forEach((g, s) => g.forEach((i, k) => { const x = s ? 1420 : 180, y = 480 + (k - (g.length - 1) / 2) * (g.length > 3 ? 208 : 275), d = g.length > 3 ? 146 : 190; chip(i, x + cos(a) * 14, y + sin(a) * 12, d, { turn: atan(by - y, bx - x, s) }); })); }
  const atan = (dy, dx, s) => clamp(Math.atan2(dy, abs(dx)) * (s ? -1 : 1), -0.4, 0.4) * 0.6;
  function green(T) { // "...and picked the green instead!"
    const t = T - S - 8.2, rot = lerp(-3.05 * SEG, 0, easeOut(t / 0.75)), R = 1430, cy = 1370, hit = t - 0.68, hops = [[-0.2, 0.1], [0.1, 0.32], [0.32, 0.5], [0.5, 0.68]], k = hops.findIndex(([, b]) => t < b), u = k < 0 ? 1 : (t - hops[k][0]) / (hops[k][1] - hops[k][0]), off = k < 0 ? 0 : lerp([-0.42, -0.24, -0.12, -0.05][k], [-0.24, -0.12, -0.05, 0][k], u), up = k < 0 ? 0 : sin(u * PI) * [190, 150, 90, 50][k], z = lerp(1, 1.22, ease(hit / 0.5));
    camera(800, 470, z); shake(hit, 20); X.fillStyle = "#4a1b0a"; X.fillRect(-200, -200, 2000, 1400); wheel(800, cy, R, rot); if (hit > 0) { X.save(); X.globalCompositeOperation = "screen"; glow(800, 560, 620, "60,255,130", 0.5 * exp(-hit * 1.6) + 0.12); X.restore(); }
    const br = R * 0.505 + up; ball(800 + sin(off) * br, cy - cos(off) * br + (hit > 0 ? exp(-hit * 9) * abs(sin(hit * 22)) * -18 : 0), 130, hit > 0 ? { happy: 1, turn: sin(T * 6) * 0.08 } : { wide: 1, turn: off * 2 }); if (hit > 0.15) corners(T, 172, (i) => ({ y: 560 * (1 - spring((hit - 0.15 - i * 0.02) / 0.3)) })); }
  function merci(T) { // Gaston tidies up
    const t = T - S - 9.55; camera(800, 450, 1.03 + t * 0.02); room(1.25, 480); veil("rgba(10,6,30,.35)"); const go = easeIn((t - 0.75) / 0.95) * 1500; put("house", 330 - go, 800, 330, { foot: true, turn: go ? sin(T * 30) * 0.015 : 0 }); put("car", 1260 + go, 800, 520, { foot: true }); host(800, 420 - (t > 1.0 ? sin(clamp((t - 1.0) / 0.5) * PI) * 40 : 0), 400, { turn: sin(T * 5) * 0.04 }); say("Zero!", 800, 800, 150, T, S + 9.6, S + 10.48); say("Merci!", 800, 800, 150, T, S + 10.52, 1e9, { fill: GOLD }); }
  /** The best night of their lives. */
  const stage = (T, a = 0.13) => { room(1.06, 450); veil("rgba(30,8,40,.3)"); rays(800, 330, T, a, 12); glow(800, 700, 760, "255,210,120", 0.42); };
  const dance = (T, y, most, span = 1320, how = {}) => { for (const [i, x, yy, d] of spots(many, 800, y, span, most, { gap: 1.3, up: 0.85, ...how })) { const h = hop(T, i, d * 0.16); shadow(x, yy + d * 1.27, d * 0.46); tub(i, x, yy - h, d, { turn: sway(T, 0.1) * (i % 2 ? 1 : -1) }); } };
  function chorus(T) { // "So spin that wheel one more time!"
    const t = T - S - 11.2, inn = 1 - spring(t / 0.45); camera(800, 465, t > 2.5 && t < 4 ? 1.12 : 1.02 + (t % 1.6) * 0.02); stage(T); X.save(); X.translate(0, -inn * 900); dance(T, many > 4 ? 590 : 480, many > 4 ? 222 : 250); X.restore(); const g = spring((t - 2.45) / 0.3); if (t > 2.45) { host(1390, lerp(1250, 690, g) - hop(T, 0, 22), 250, { turn: -0.12 + sway(T, 0.06) }); } say("One more time!", 800, 115, 118, T, S + 12.35, S + 13.6); say("One more time!", 800, 115, 118, T, S + 13.65, S + 15.4, { fill: GOLD }); }
  function shirt(T) { // "I've lost my shirt..."
    const t = T - S - 15.85; camera(800, 450, 1.02 + t * 0.02); room(1.5, 520); veil("rgba(10,6,30,.4)"); const cold = sin(T * 46) * 3; shadow(560, 880, 170); tub(0, 560 + cold, 400, 330, { turn: sin(T * 3) * 0.03 }); const drop = lerp(-420, 0, spring((t - 0.25) / 0.4));
    at(1130, 420 + drop, () => { X.strokeStyle = "#c98f2b"; X.lineWidth = 7; for (const s of [-1, 1]) { X.beginPath(); X.moveTo(s * 190, -150); X.lineTo(s * 190, -620); X.stroke(); } X.fillStyle = "rgba(0,0,0,.4)"; X.beginPath(); X.roundRect(-280, -140, 568, 312, 22); X.fill(); const g = X.createLinearGradient(0, -150, 0, 160); g.addColorStop(0, "#ffe9a8"); g.addColorStop(1, "#c98a22"); X.fillStyle = g; X.beginPath(); X.roundRect(-284, -150, 568, 312, 22); X.fill(); X.fillStyle = "#0d1c4a"; X.beginPath(); X.roundRect(-268, -134, 536, 280, 14); X.fill(); X.textAlign = "center"; X.textBaseline = "middle"; X.fillStyle = GOLD; X.font = `700 72px "${FACE}", serif`; X.fillText("Barrel hire", 0, -62); X.fillStyle = CREAM; X.font = '800 74px "Open Sans", sans-serif'; X.fillText("$500", 0, 26); X.font = '700 32px "Open Sans", sans-serif'; X.fillText("(no refunds)", 0, 98); }, { turn: sin(t * 7) * 0.03 * exp(-t) }); }
  function divine(T) { // "...but I look divine"
    const t = T - S - 17.45; camera(800, 450, lerp(1.16, 1.04, easeOut(t / 0.4))); stage(T, 0.2); dance(T, many > 4 ? 585 : 460, many > 4 ? 228 : 290, 1400); for (let i = 0; i < 16; i++) twinkle(80 + noise(i * 5) * 1440, 90 + noise(i * 9) * 640, 34 + noise(i) * 34, abs(sin(T * 5 + i * 1.9)) ** 3); say(many > 1 ? "But we look divine!" : "But I look divine!", 800, 100, 104, T, S + 17.6, S + 19.55, { fill: GOLD }); }
  function handsome(T) { // "(He looks divine!)"
    const t = T - S - 19.6; camera(800, 450, 1.05 + t * 0.03); const g = X.createRadialGradient(800, 420, 60, 800, 450, 1000); g.addColorStop(0, "#c23a6a"); g.addColorStop(1, "#3a0d38"); X.fillStyle = g; X.fillRect(-100, -100, 1800, 1100); rays(800, 420, T, 0.2); for (let i = 0; i < 14; i++) heart(noise(i * 3) * 1600, 950 - ((noise(i * 7) * 1000 + t * 420) % 1100), 26 + noise(i) * 26, 0.85); host(800, 410 - hop(T, 0, 14), 430, { turn: -0.08 + sway(T, 0.05) }); const w = t > 0.5 ? sin(clamp((t - 0.5) / 0.6) * PI) : 0; twinkle(955, 330, 110 * w, 1);
    corners(T, 172, (i) => ({ y: -hop(T, i, 20) })); }
  function finale(T) { // "Spin that wheel one more time!" and everyone is on it
    const t = T - S - 20.95, last = t - 3.4, a = t * 1.5 + t * t * 0.28, z = lerp(1.25, 1, easeOut(t / 0.8)) + hop(T, 0, 0.03); camera(800, 450, z); shake(last, 18); X.fillStyle = "#0c2450"; X.fillRect(-200, -200, 2000, 1300); rays(800, 450, T, 0.16, 16); wheel(800, 450, 600, a); rain(t, 28); const n = max(many, 1), d = n > 5 ? 128 : 160; const put8 = all.map((i) => { const b = -a * 0.8 + i / n * 2 * PI + PI / 2; return [i, 800 + cos(b) * 425, 485 + sin(b) * 225]; }).sort((p, q) => p[2] - q[2]);
    const mid = () => host(800, 470 - hop(T, 0, 16), 190, { turn: sway(T, 0.1) }); let done = false; for (const [i, x, y] of put8) { if (!done && y > 485) { mid(); done = true; } tub(i, x, y - 30 - hop(T, i, 24) - (last > 0 ? sin(clamp(last / 0.5) * PI) * 60 : 0), d, { turn: sway(T, 0.12) }); } if (!done) mid(); say("One more time!", 800, 110, 124, T, S + 22.7, 1e9, { fill: GOLD }); }

  /* ---------- sunrise ---------- */
  const dawn = (z, x, y) => { camera(x, y, z); X.drawImage(PICS.stop, 0, 0, W, H); };
  const bench = spots(many, 330, 440, 600, 185, { gap: 1.12, up: 0.72 });
  const sit = (T, how = () => ({})) => { for (const [i, x, y, d] of bench) { const o = how(i) || {}; if (o.off) continue; shadow(x, y + d * 1.28, d * 0.44, 0.3); tub(i, x + (o.x || 0), y - (o.up || 0), d, { turn: (i % 2 ? 0.05 : -0.05) + (o.turn || 0) }); } };
  function quiet(T) { // 37 to 40.4
    dawn(lerp(1.55, 1.38, ease((T - 37) / 3)), lerp(530, 590, ease((T - 37) / 3)), 480); sit(T, (i) => ({ up: i === 0 && T > 38.5 && T < 40.3 ? abs(sin(T * 7)) * 5 : 0 })); plate("SUNRISE", T, 37.15); say("Well.", 1080, 660, 110, T, 38.55, 39.25); say("That went well.", 1080, 660, 96, T, 39.45); }
  function past(T) { // 40.4 to 43.4: Gaston drives home, in their car, with their house
    const t = T - 40.4, x = lerp(-480, 2900, clamp((t - 0.55) / 3.05)), wet = T - 42.25, bump = sin(T * 34) * 3; dawn(1.0, 800, 450); sit(T, () => ({ turn: clamp((x - 330) / 1400, -0.12, 0.12), up: wet > 0 ? exp(-wet * 6) * 26 : 0 })); const hx = x - 640; X.strokeStyle = "#5a3a1a"; X.lineWidth = 8; X.beginPath(); X.moveTo(hx + 120, 790); X.quadraticCurveTo(x - 380, 830, x - 230, 760); X.stroke();
    shadow(hx, 862, 190); put("house", hx, 868 + bump, 330, { foot: true, turn: sin(T * 19) * 0.03 }); shadow(x, 858, 300); host(x + 6, 560 + bump, 170, { turn: 0.05 + sin(T * 6) * 0.05 }); put("car", x, 866 + bump, 620, { foot: true });
    if (wet > 0 && wet < 1.1) { X.lineCap = "round"; const hh = sin(clamp(wet / 0.75) * PI) * 430; if (hh > 0) { const g = X.createLinearGradient(0, 790 - hh, 0, 790); g.addColorStop(0, "rgba(235,244,255,.62)"); g.addColorStop(1, "rgba(150,185,225,.12)"); X.fillStyle = g; for (const [x, k, w] of [[-190, 0.62, 90], [-95, 0.9, 105], [10, 1, 120], [115, 0.84, 105], [205, 0.55, 90]]) { const px = 330 + x * (1 + wet * 0.7), lean = x * wet * 0.9; X.beginPath(); X.moveTo(330 + x * 0.8 - w, 792); X.quadraticCurveTo(px + lean - w * 0.5, 790 - hh * k * 1.5, px + lean + w * 0.2, 790 - hh * k * 0.75); X.quadraticCurveTo(px + w * 0.7, 790 - hh * k * 0.5, 330 + x * 0.8 + w, 792); X.fill(); } } for (let i = 0; i < 150; i++) { const a = -PI / 2 + (noise(i) - 0.5) * 1.7, v = 520 + noise(i * 3) * 1050, vx = cos(a) * v, vy = sin(a) * v + 2400 * wet, px = 330 + (noise(i * 7) - 0.5) * 260 + vx * wet, py = 775 + sin(a) * v * wet + 1200 * wet * wet; if (py > 800) continue; X.strokeStyle = `rgba(${i % 3 ? "205,228,250" : "255,225,205"},${0.9 * (1 - wet / 1.1)})`; X.lineWidth = 6 + noise(i * 5) * 9; X.beginPath(); X.moveTo(px, py); X.lineTo(px - vx * 0.012, py - vy * 0.012); X.stroke(); } } say("Bonne nuit!", 1120, 230, 112, T, 41.78, 43.1, { fill: GOLD }); }
  /** One of them, close, dripping. */
  const near = (who, T, talk, turn = 0) => { dawn(1.9, 560, 420); veil("rgba(30,10,40,.28)"); flat(() => { const b = talk ? abs(sin(T * 9)) * 10 : 0; tub(who, 800, 370 - b, 330, { turn: turn + (talk ? sin(T * 4) * 0.02 : 0) }); drip(800, 330, 330, T); }); };
  function mine(T) { X.save(); near(other, T, T > 43.5 && T < 44.7, 0.07); X.restore(); say("Is that my house?", 800, 800, 106, T, 43.52); }
  function lucky(T) { // 44.9 to 45.9: one last chip
    const t = T - 44.9, z = lerp(1.1, 1.9, ease(t / 0.8)); dawn(z, lerp(700, 480, ease(t / 0.8)), lerp(520, 655, ease(t / 0.8))); sit(T); glow(382, 790, 170, "255,226,140", 0.55 * ease(t / 0.4)); token(3, 382, 790, 92, { sy: 0.5 }); const w = sin(clamp((t - 0.1) / 0.8) * PI); twinkle(396, 779, 70 * w); }
  function tempt(T) { X.save(); near(0, T, T > 46 && T < 46.8, 0.1 * ease((T - 45.95) / 0.4)); X.restore(); say("…One more time?", 800, 800, 112, T, 46.0); }
  function off(T) { // 47 to 49.6: and they're gone
    const t = T - 47.0, shout = t < 0.85; dawn(shout ? 1.32 : lerp(1.32, 1, easeOut((t - 0.85) / 0.5)), shout ? 610 : lerp(610, 800, easeOut((t - 0.85) / 0.5)), shout ? 470 : 450); shake(t - 0.05, 10); if (t < 0.85) sit(T, (i) => ({ up: abs(sin(t * 12 + i * 0.4)) * 60, turn: sin(t * 12 + i) * 0.12 })); else for (const [i, x, y, d] of bench) { const u = (t - 0.85 - (many - 1 - i) * 0.05) / 0.95; if (u > 1) continue; const k = clamp(u), far = lerp(1, 0.3, k); if (k > 0.02) { X.fillStyle = `rgba(225,190,180,${0.4 * (1 - k)})`; X.beginPath(); X.arc(x + 60, y + d * 1.1, 60 + k * 90, 0, 7); X.fill(); } tub(i, lerp(x, 1420, k), lerp(y, 465, k) - abs(sin(k * PI * 4)) * 110 * far, d * far, { turn: k * 13 }); }
    if (t > 1.95) { const u = t - 1.95; twinkle(1398, 455, 60 * sin(clamp(u / 0.5) * PI)); } say("ONE MORE TIME!", 800, 760, 138, T, 47.05, 48.4, { fill: GOLD }); }
  function title(T) { // the wheel, and the name of the game
    const t = T - 49.6, g = X.createRadialGradient(800, 450, 60, 800, 450, 1000); g.addColorStop(0, "#1c4f9c"); g.addColorStop(1, "#071633"); X.fillStyle = g; X.fillRect(0, 0, W, H); X.save(); X.globalAlpha = 0.28; wheel(800, 450, 860, T * 1.4); X.restore(); glow(800, 450, 620, "8,18,52", 0.9); shake(t - 0.15, 16); const z = t < 0.15 ? lerp(2.2, 1, easeIn(t / 0.15)) : 1 + exp(-(t - 0.15) * 7) * sin((t - 0.15) * 30) * 0.05; put("logo", 800, 440, 1180, { sx: z, sy: z }); }

  const scenes = [[0, arrive], [2.55, plan], [5.25, agree], [7.25, eight], [S, wheels], [S + 3.2, bets], [S + 6.4, round], [S + 8.2, green], [S + 9.55, merci], [S + 11.2, chorus], [S + 15.85, shirt], [S + 17.45, divine], [S + 19.6, handsome], [S + 20.95, finale], [37, quiet], [40.4, past], [43.4, mine], [44.9, lucky], [45.9, tempt], [47, off], [49.6, title]];
  return (T) => { const q = X.canvas.width / W, [, scene] = scenes.findLast(([a]) => T >= a) || scenes[0]; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#0a1330"; X.fillRect(0, 0, W, H); X.save(); scene(T); X.restore();
    const out = clamp((T - LEN + 0.5) / 0.45); if (out) { X.fillStyle = `rgba(16,66,48,${out})`; X.fillRect(0, 0, W, H); } };
}
