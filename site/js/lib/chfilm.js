// Chess's two films. LEG_FILM, before the first game: 13 seconds and nobody talks (Kevin 2026-12-26). Two kings, one last goose leg, and very polite smiles. Then their eyes narrow, two
// armies charge, a king leaps one mighty, mighty square, and a pawn has gone off with the leg. chairFilm(winner, side), for the winner, is The Royal Chair: their army carries them to the
// greatest prize in the land, which is a bare bone. The pawn burps. lib/film.js plays them; the sound is one soundtrack each (tools/sounds/shortintros.py gooseleg and chessfilm.py),
// the pictures come from tools/chess/medieval/filmpack.py.
// TO CHANGE A FILM: edit the scenes, then film the slow TVs' copy again (tools/chess/medieval/film.mjs) and its still (tools/films/stills.py).
import { castOf } from "./film.js";
// The corners of the squares on the painted table: back left, back right, front right, front left.
const Q = [[487.5, 333.6], [1114.8, 333.6], [1275, 732.8], [319.5, 732.8]];
const M = (() => { // from squares (0 to 8 each way) to the stage
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = Q, dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, d = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / d, k = (dx1 * sy - sx * dy1) / d;
  return [x1 - x0 + g * x1, x3 - x0 + k * x3, x0, y1 - y0 + g * y1, y3 - y0 + k * y3, y0, g, k];
})();
/** From squares (0 to 8 each way) to the stage. */
const square = (u, v) => { const a = u / 8, b = v / 8, w = M[6] * a + M[7] * b + 1; return [(M[0] * a + M[1] * b + M[2]) / w, (M[3] * a + M[4] * b + M[5]) / w]; };

const W = 1600, H = 900, S = 3.9, C = 15.9; // S, C: when the song starts in the intro, and its last verse in the win. The scenes after it land on the word being sung.
/** The three pieces of the song the intro uses, [seconds after S, where that is in the song]: "He rides to war, he shakes the floor", "one mighty, mighty square", "One square!" */
const SUNG = [[0, 8.1], [2.76, 16.51], [5.67, 31.77]], sung = (T) => { const [a, b] = SUNG.findLast(([a]) => T - S >= a) || SUNG[0]; return T - S - a + b; }, LONG = S + 5.67 + 2.9;
const FACE = "Pirata One", DIR = "/brand/chess/", PICS = {}; let loading = null;
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n.split("/").pop()] = i; done(true); }; i.onerror = () => done(false); i.src = `${DIR}${n}.webp`; });
const FILES = ["hall", "clash", ..."wb".split("").flatMap((a) => [..."PRNBQK"].map((p) => a + p)), ...["w-king", "b-king", "w-king-x", "b-king-x", "w-king-s", "w-pawn", "b-pawn", "w-pawn-x", "b-pawn-x", "p-leg", "p-bone", "p-throne", "p-lid", "p-plate"].map((n) => `film/${n}`)];
/** Fetch everything both films need, while people are still in the lobby. */
const load = () => (loading ||= Promise.all([...FILES.map(pic), Promise.resolve(document.fonts?.load(`60px "${FACE}"`)).catch(() => null)])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));

export const LEG_FILM = { label: "The Chess intro film", song: "gooseleg", length: LONG, video: DIR + "film/intro.mp4", busy: 10.5, load, make: async (ctx, players) => intro(ctx, await castOf(players)) };
/** The winner's film. side: "w" (the red army) or "b" (the blue one). No winner = the slow TVs' copy, which says no name because it is the same whoever wins. */
export const chairFilm = (winner, side, players = []) => ({ label: "The winner's film", song: side === "b" ? "royalchair-b" : "royalchair", length: C + 10, video: DIR + (side === "b" ? "film/win-b.mp4" : "film/win.mp4"), busy: 4.5, load,
  make: async (ctx) => chair(ctx, await castOf(winner ? [winner, ...players.filter((p) => p !== winner)] : []), side, winner?.name || "") });

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const { sin, cos, abs, floor, PI, exp } = Math;
const TALL = { P: 1.14, R: 1.3, N: 1.38, B: 1.5, Q: 1.55, K: 1.58 }; // how tall each piece stands, in squares, as on the board
const other = (a) => (a === "w" ? "b" : "w");

/* ---------- what both films draw with ---------- */
function kit(X, stars) {
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  /** Look at x, y from nearer, never past the top or the bottom of the picture. */
  const camera = (x, y, zoom) => { zoom = Math.max(1, zoom); y = clamp(y, H / 2 / zoom, H - H / 2 / zoom); X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); };
  const shake = (t, much = 16) => { if (t >= 0 && t < 0.45) { const k = much * (1 - t / 0.45); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const shadow = (x, y, w, a = 0.4) => { X.fillStyle = `rgba(12,4,2,${a})`; X.beginPath(); X.ellipse(x, y, w, w * 0.16, 0, 0, 7); X.fill(); };
  /** One of the players. x, y = the middle of the chip, d = how wide it is. */
  const chip = (i, x, y, d, o) => at(x, y, () => X.drawImage(stars[i].chip, -d * 0.72, -d * 0.83, d * 1.44, d * 1.5), o);
  /** A picture by its middle, h tall. foot: x, y is the middle of its bottom edge instead. */
  const put = (n, x, y, h, o = {}) => { const p = PICS[n], w = h * p.width / p.height; at(x, y, () => X.drawImage(p, -w / 2, o.foot ? -h : -h / 2, w, h), o); };
  /** A piece with its rider standing at x, y. hop: how far off the table it is. */
  const man = (n, x, y, h, { hop = 0, ...o } = {}) => { shadow(x, y - h * 0.02, h * 0.23 * (1 - Math.min(0.5, hop / 500))); put(n, x, y - hop, h, { foot: true, ...o }); };
  /** The hall with the board on its table, in the board's own places. */
  const hall = () => { X.drawImage(PICS.hall, -297.8, -40, 2195.6, 980); X.drawImage(PICS.hall, -257.8, 0, 2115.6, 900); }; // the bigger one behind fills the edges when the camera shakes
  /** The room by the fire, close to the table. slide: moved along, for a chase (then only the part without the goose, and its mirror image). */
  const room = (slide = 0) => { X.drawImage(PICS.clash, -50, -40, 1700, 980); if (!slide) return X.drawImage(PICS.clash, 0, 0, 1600, 900); const p = PICS.clash, k = p.width / 1600, w = 1180, x = -(slide % (w * 2)); for (let d = 0; d < 5; d++) { const l = x + d * w; if (l > W + 300 || l < -w - 300) continue; at(d % 2 ? l + w : l, 0, () => X.drawImage(p, 0, 0, w * k, p.height, 0, 0, w + 1, 900), { sx: d % 2 ? -1 : 1 }); } };
  /** A piece on the board, u along the ranks from the red side, v towards you, both in squares. */
  const stand = (n, u, v, o = {}) => { const [x, y] = square(u, v), w = square(u + 0.5, v)[0] - square(u - 0.5, v)[0]; man(n, x, y + w * 0.16, w * TALL[n[1]], { ...o, hop: (o.hop || 0) * w }); };
  const glow = (x, y, r, c = "255,196,110", a = 0.8) => { const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); };
  const rays = (x, y, T, a = 0.14, n = 14) => { X.fillStyle = `rgba(255,214,130,${a})`; for (let i = 0; i < n; i++) { const b = i / n * 2 * PI + T * 0.3; X.beginPath(); X.moveTo(x, y); X.lineTo(x + cos(b) * 1900, y + sin(b) * 1900); X.lineTo(x + cos(b + PI / n) * 1900, y + sin(b + PI / n) * 1900); X.fill(); } };
  const tint = (c) => { X.fillStyle = c; X.fillRect(-900, -600, W + 1800, H + 1200); };
  const letters = (size) => { X.font = `400 ${size}px "${FACE}", serif`; X.letterSpacing = `${size * 0.02}px`; X.textAlign = "center"; X.textBaseline = "middle"; };
  /** The biggest size up to `size` at which the words are no wider than w. */
  const fits = (text, size, w) => { letters(size); const m = X.measureText(text).width; return m > w ? size * w / m : size; };
  /** What somebody says or the song sings, in big letters with a dark edge. It stays put while the camera moves. */
  function say(text, x, y, size, T, from, to = 1e9, { turn = 0, fill = "#fff0cf" } = {}) {
    const t = T - from; if (t < 0 || T > to) return; const q = X.canvas.width / W, k = lerp(0.6, 1, spring(t / 0.22));
    X.save(); X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = clamp(t / 0.06) * clamp((to - T) / 0.1); X.translate(x, y); X.rotate(turn); X.scale(k, k); letters(size); X.lineJoin = "round";
    text.split("\n").forEach((s, i, l) => { const v = (i - (l.length - 1) / 2) * size * 1.02; X.strokeStyle = "rgba(30,6,2,.4)"; X.lineWidth = size * 0.3; X.strokeText(s, 0, v + 4); X.strokeStyle = "rgba(42,13,6,.97)"; X.lineWidth = size * 0.17; X.strokeText(s, 0, v + 1); X.fillStyle = fill; X.fillText(s, 0, v); }); X.restore();
  }
  const dust = (x, y, r, a, seed = 0, n = 6) => { for (let i = 0; i < n; i++) glow(x + (noise(i * 3 + seed) - 0.5) * r * 2.4, y - noise(i * 7 + seed) * r * 0.7, r * (0.5 + noise(i * 5 + seed) * 0.6), "232,196,150", clamp(a * (0.5 + noise(i + seed) * 0.5))); };
  /** Crumbs flying out of a mouth, t seconds after the bite. */
  const crumbs = (x, y, t, seed = 0) => { if (t < 0 || t > 0.9) return; for (let i = 0; i < 9; i++) { const a = noise(i + seed) * 2 * PI, v = 120 + noise(i * 3 + seed) * 220; X.fillStyle = i % 3 ? "#a5531f" : "#e9c78d"; X.beginPath(); X.arc(x + cos(a) * v * t, y + sin(a) * v * t - 120 * t + 620 * t * t, 9 - i * 0.6, 0, 7); X.fill(); } };
  /** Somebody on the golden chair. x, y = the bottom of it, h = how tall. who(x, y, d) draws them in it. */
  const throne = (x, y, h, who, o = {}) => at(x, y, () => { put("p-throne", 0, 0, h, { foot: true }); who(0, -h * 0.4, h * 0.5); }, o);
  /** The start and end of every film: the picture is cleared, and the last half second fades to felt green. */
  const reel = (scenes, length) => (T) => { const q = X.canvas.width / W, [from, scene] = scenes.findLast(([a]) => T >= a) || scenes[0]; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#26100c"; X.fillRect(0, 0, W, H); X.save(); scene(T, T - from); X.restore(); const out = clamp((T - length + 0.5) / 0.45); if (out) { X.fillStyle = `rgba(16,66,48,${out})`; X.fillRect(0, 0, W, H); } };
  return { X, at, camera, shake, shadow, chip, put, man, hall, room, stand, glow, rays, tint, fits, say, dust, crumbs, throne, reel };
}
/** Off the floor in time with the song: 0 to 1, twice a bar. */
const beat = (s, lag = 0) => abs(sin((s - 0.07 - lag) / 0.7 * PI));
/** A hop from `from` that takes `long`: [how far along, how high]. */
const jump = (t, long = 0.45) => { const u = clamp(t / long); return [ease(u), sin(u * PI)]; };
const BACK = ["R", "N", "B", "Q", "K", "B", "N", "R"];

/* ---------- before the game: the last goose leg ---------- */
export function intro(X, stars) {
  const { at, camera, shake, shadow, chip, put, man, hall, room, stand, glow, rays, tint, say, dust, reel } = kit(X, stars);
  /** The silver plate on the table, and all that is left on it. */
  const plate = (x, y, w) => { const h = w * PICS["p-plate"].height / PICS["p-plate"].width; shadow(x, y + 8, w * 0.52, 0.5); X.drawImage(PICS["p-plate"], x - w / 2, y - h / 2, w, h); const g = X.createLinearGradient(x - w / 2, 0, x + w / 2, 0); g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.3, "rgba(255,246,226,.75)"); g.addColorStop(0.55, "rgba(255,255,255,.05)"); g.addColorStop(1, "rgba(60,40,30,.4)"); X.fillStyle = g; X.beginPath(); X.ellipse(x, y - h * 0.1, w * 0.46, h * 0.36, 0, 0, 7); X.fill(); shadow(x, y - h * 0.05, w * 0.2, 0.35); put("p-leg", x, y - w * 0.3, w * 0.62, { turn: 0.24 }); };

  /** A king whose eyes have gone very narrow. on: 0 not yet, 1 all the way. */
  const glare = (a, x, y, h, on, o = {}) => at(x, y, () => { put(a === "w" ? "w-king-s" : "b-king", 0, 0, h); const k = h / 600, [lx, rx, ey, skin, line] = a === "w" ? [-50, 42, 38, "#e6bd9f", "#a87556"] : [-50, 38, 24, "#b58559", "#6e4526"]; for (const [ex, d] of [[lx, 1], [rx, -1]]) { const low = lerp(-16, 1, on); X.fillStyle = skin; X.strokeStyle = line; X.lineWidth = 3.4 * k; X.lineCap = "round"; X.beginPath(); X.moveTo((ex - d * 19) * k, (ey + low - 6) * k); X.quadraticCurveTo((ex - d * 14) * k, (ey - 18) * k, ex * k, (ey - 18) * k); X.quadraticCurveTo((ex + d * 14) * k, (ey - 17) * k, (ex + d * 18) * k, (ey + low + 5) * k); X.closePath(); if (on > 0.05) { X.fill(); X.beginPath(); X.moveTo((ex - d * 19) * k, (ey + low - 6) * k); X.lineTo((ex + d * 18) * k, (ey + low + 5) * k); X.stroke(); } } }, o);
  function polite(T) { // after you. No, no, after you
    camera(800, 470, lerp(1.0, 1.1, ease(T / 2.3))); room(); const slide = (a) => ease((T - a) / 0.32), x = 800 + 170 * (slide(0.75) - 2 * slide(1.55)), nod = (a) => sin(clamp((T - a) / 0.42) * PI); glow(800, 640, 300, "255,206,120", 0.35);
    man("wK", 370, 800, 560, { turn: 0.04 + nod(0.55) * 0.2 + sin(T * 3) * 0.015 }); man("bK", 1230, 800, 540, { turn: -0.04 - nod(1.35) * 0.2 - sin(T * 3 + 1) * 0.015 }); plate(x, 790, 300); }
  function stare(T) { // and then nobody is smiling
    const c = T < 2.8 ? 0 : 1, t = T - (c ? 2.8 : 2.3); X.save(); camera(c ? 1200 : 380, 420, 2.1); room(); X.restore(); tint("rgba(70,14,4,.34)"); glare(c ? "b" : "w", 800, 455, 1060 * (1 + t * 0.12), ease((t - 0.12) / 0.2), { turn: c ? 0.03 : -0.03 }); X.fillStyle = "#26100c"; X.fillRect(0, 0, W, 90); X.fillRect(0, 810, W, 90); }
  function nose(T) { // nose to nose over it
    const t = T - 3.3, near = easeIn(t / 0.6), q = sin(T * 60) * 4 * near; camera(800, 470, 1.05 + t * 0.12); room(); tint("rgba(40,8,2,.3)"); rays(800, 560, T, 0.12 * near); glare("w", lerp(270, 480, near) + q, 440, 590, 1, { turn: 0.1 }); glare("b", lerp(1330, 1120, near) - q, 440, 590, 1, { turn: -0.1 }); plate(800, 770, 320); }

  /* ---------- the song: s = where it is ---------- */
  function armies(T, s, { rush = 0 } = {}) { // everybody on the board
    const men = []; for (let v = 0; v < 8; v++) for (const a of ["w", "b"]) { const f = a === "w" ? (r) => r - 0.5 : (r) => 8.5 - r; men.push([a + BACK[v], f(1), v + 0.5]); men.push([a + "P", f(2), v + 0.5]); }
    men.forEach((m, i) => { const go = clamp(rush * 1.5 - noise(i * 5) * 0.5) * (m[0][1] === "P" ? 1.9 : 2.4 + noise(i) * 0.9); m[1] += (m[0][0] === "w" ? 1 : -1) * go; m[3] = go && rush < 1 ? abs(sin(rush * 9 + i)) * 0.5 : 0; });
    men.sort((p, q) => p[2] - q[2] || p[1] - q[1]).forEach(([n, u, v, up = 0], i) => { stand(n, u, v, { hop: up, turn: up * (n[0] === "w" ? 0.3 : -0.3) }); }); }
  function charge(T, s) { // "He rides to war"
    const t = s - 8.1; camera(800, 520, lerp(1.0, 1.22, ease(t / 1.4))); shake((t % 0.35) * 1.2, 10); hall(); armies(T, s, { rush: t / 1.35 }); for (let i = 0; i < 10; i++) { const [x, y] = square(4 + (noise(i) - 0.5) * 1.6, noise(i * 3) * 8); dust(x, y, 60, clamp((t - 0.6) * 1.4) * 0.8, i + floor(T * 9), 3); } }
  function clash(T, s) { // "he shakes the floor"
    const t = s - 9.5; camera(800, 480, 1.08); shake(t % 0.7, 22); room(); tint("rgba(60,10,2,.25)"); rays(800, 520, T, 0.13); const all = "PRNBQ";
    for (let i = 0; i < 9; i++) { const a = i % 2 ? "b" : "w", u = (t * 1.05 + noise(i * 3) * 1.2) % 1.2, d = i % 2 ? 1 : -1; at(800 + d * (60 + u * 620 * (0.6 + noise(i))), 640 - sin(clamp(u / 1.1) * PI) * 430 * (0.7 + noise(i * 7) * 0.4), () => put(a + all[i % 5], 0, 0, 250), { turn: d * u * 7 + i }); }
    dust(800, 730, 260, 1, floor(T * 10), 16); for (const [a, x, d] of [["w", 300, 1], ["b", 1300, -1]]) put(`${a}-king-x`, x + d * abs(sin(T * 9)) * 60, 520 - abs(sin(T * 9)) * 40, 430, { turn: d * (0.12 + sin(T * 9) * 0.08) }); }
  /** Tiptoe, tiptoe. */
  const thief = (T, x, y, h) => { const tip = abs(sin(T * 9)); man("bP", x, y, h, { hop: tip * 26, turn: 0.07 + sin(T * 9) * 0.05 }); put("p-leg", x + h * 0.44, y - h * 0.72 - tip * 26, h * 0.74, { turn: 0.6 + sin(T * 9) * 0.06 }); };
  function epic(T, s) { // "one mighty, mighty square", while a pawn thinks of its stomach
    const t = s - 16.51, u = ease(t / 1.9), land = s - 18.42; shake(land, 26); X.save(); camera(800, 470, 1.25); room(t * 90); X.restore(); tint("rgba(60,12,2,.35)"); rays(800, 400, T, 0.24, 18); const x = lerp(330, 1010, u), y = 760 - sin(u * PI) * 210; if (land > 0) dust(x, 760, 90 * easeOut(land / 0.3), 1 - land, 3, 10); man("wK", x, 780, 430, { hop: 780 - y, turn: lerp(-0.3, 0.12, u) * (land > 0 ? exp(-land * 5) : 1), sy: land > 0 ? 1 - exp(-land * 9) * 0.16 : 1.03 }); thief(T, lerp(150, 1290, t / 2.9), 880, 190); }
  function title(T, s) { // the last chord
    const t = s - 31.77, end = s - 32.6; camera(800, 470, 1.04 + t * 0.008); hall(); tint("rgba(30,8,2,.52)"); rays(800, 380, T, 0.16); shake(end, 18); chip(0, 185, 400 - beat(s) * 22, 230, { turn: 0.05 }); chip(1, 1415, 400 - beat(s, 0.35) * 22, 230, { turn: -0.05 }); say("The King’s Feast", 800, 310, 158, t, 0.05); say("CHESS", 800, 470, 130, t, 0.4, 1e9, { fill: "#ffcf5a" });
    const [u, up] = jump(s - 32.6, 0.4), x = 640 + u * 260; man("bP", x, 860, 250, { hop: up * 90, turn: end > 0.4 ? 0.04 : 0 }); put("p-leg", x + 105, 730 - up * 90, 190, { turn: 0.5 }); if (end > 0.42) dust(x, 850, 40, 1 - (end - 0.42) * 2, 2); }
  const at0 = (fn) => (T) => fn(T, sung(T));
  return reel([[0, polite], [2.3, stare], [3.3, nose], [S, at0(charge)], [S + 1.4, at0(clash)], [S + 2.76, at0(epic)], [S + 5.67, at0(title)]], LONG);
}

/* ---------- for the winner: the royal chair ---------- */
export function chair(X, stars, side = "w", name = "") {
  const { at, camera, shake, shadow, chip, put, man, hall, room, stand, glow, rays, tint, fits, say, dust, throne, reel } = kit(X, stars);
  const foe = other(side), dir = side === "w" ? 1 : -1, who = name.toUpperCase(), you = who === "YOU", me = (x, y, d, o) => chip(0, x, y, d, o);
  const confetti = (T, n = 60) => { for (let i = 0; i < n; i++) { const y = ((noise(i * 3) * 1100 + T * (170 + noise(i) * 160)) % 1060) - 80, x = noise(i * 7) * 1600 + sin(T * 2 + i) * 40; at(x, y, () => { X.fillStyle = ["#ffcf5a", "#e0262f", "#2f7dff", "#fff0cf"][i % 4]; X.fillRect(-9, -5, 18, 10); }, { turn: T * 3 + i, sy: cos(T * 5 + i) }); } };

  function won(T) { // 0 to 3.3: hooray
    const line = !who ? "VICTORY!" : you ? "YOU WIN THE BATTLE!" : `${who} WINS THE BATTLE!`; camera(800, 470, 1.02 + T * 0.012); hall(); tint("rgba(30,8,2,.35)"); rays(800, 430, T, 0.2); ["R", "B", "Q", "K", "N"].forEach((p, i) => man(side + p, 250 + i * 275, 790, [380, 430, 440, 450, 420][i], { hop: beat(T, i * 0.2) * 60, turn: sin(T * 6 + i) * 0.05 }));
    me(800, lerp(-300, 400, spring((T - 0.1) / 0.45)) - beat(T) * 40, 400, { turn: sin(T * 5) * 0.06 }); [0, 1, 2, 3].forEach((i) => man(side + "P", 390 + i * 275, 870, 240, { hop: beat(T, 0.35 + i * 0.1) * 80 })); confetti(T); say(line, 800, 800, fits(line, 150, 1450), T, 0.55, 1e9, { fill: "#ffcf5a" });
  }
  function carried(T) { // 3.3 to 7: through the hall on a golden chair, and somebody is not happy
    const t = T - 3.3; camera(800, 450, 1.03); at(800, 0, () => { X.translate(-800, 0); room(t * 330); [["P", 700], ["R", 860], ["P", 1010], ["R", 1150]].forEach(([p, x], i) => man(side + p, x, 850 + (i % 2) * 10, p === "R" ? 250 : 260, { hop: abs(sin(T * 8 + i * 1.6)) * 22 })); }, { sx: dir });
    const flip = (x) => (dir > 0 ? x : W - x), lift = abs(sin(T * 8)) * 14; throne(flip(925), 640 - lift, 560, (x, y, d) => me(x, y - 10, d * 1.12, { turn: sin(T * 4) * 0.05 }), { turn: sin(T * 4) * 0.035 });
    const u = easeOut((T - 4.5) / 0.4), kx = lerp(-260, 250, u); if (u > 0) { const yell = T > 4.95 && T < 6.5; at(flip(kx), 0, () => { shadow(0, 850, 80); put(yell ? `${foe}-king-x` : `${foe}-king`, 0, 640 - abs(sin(T * 9)) * 60, 390, { turn: sin(T * 9) * 0.08 }); }); } say("THAT WAS\nMY THRONE!", flip(330), 230, 120, T, 5.0, 6.75, { turn: -0.04 * dir });
  }
  function prize(T) { // 7 to 12.1: the greatest prize in all the land
    const t = T - 7, off = easeOut((T - 10.75) / 0.45), sad = T > 11.2; camera(800, 520, lerp(1.0, 1.28, ease(t / 3.6))); room(); tint(`rgba(20,6,2,${sad ? 0.3 : 0.5})`); if (!sad) { rays(800, 560, T, 0.22); glow(800, 560, 470, "255,206,120", 0.6); }
    for (const [a, x, h] of [["Q", 330, 430], ["B", 1290, 420]]) man(side + a, x, 780, h, { hop: sad ? 0 : abs(sin(T * 5 + x)) * 14, turn: (x < 800 ? 1 : -1) * 0.06 }); shadow(800, 806, 330, 0.5); put("p-plate", 800, 760, 118); if (off > 0) put("p-bone", 800, 700, 270, { turn: 1.05 + (sad ? exp(-(T - 11.2) * 4) * sin(T * 30) * 0.2 : 0) });
    if (off < 1) put("p-lid", 800 + off * 260, 600 - off * 760, 330, { turn: sin(T * 26) * 0.012 * clamp((T - 9.4) / 0.6) + off * 0.9 }); say("Oh.", 800, 270, 170, T, 11.45, 12.1);
  }
  function who_(T) { // 12.1 to C: aha
    const t = T - 12.1, b = T - 12.95, burp = b > 0 && b < 0.95 ? sin(b / 0.95 * PI) : 0, sorry = T > 14.15; X.save(); camera(lerp(800, 860, ease(t / 0.6)), 500, lerp(1.0, 1.3, ease(t / 0.6))); shake(b, 20); room(20); shadow(860, 806, 200); const fat = 1.28 + sin(T * 6) * 0.02; put(burp > 0.12 || sorry && T < 15.6 ? `${side}-pawn-x` : `${side}-pawn`, 860, 560 - burp * 20 - (sorry ? abs(sin(T * 9)) * 18 : 0), 470, { sx: fat + burp * 0.12, sy: 1.04 - burp * 0.05, turn: sin(T * 5) * 0.04 });
    for (let i = 0; i < 4; i++) put("p-bone", 440 + i * 70, 775 - (i % 2) * 16, 100, { turn: i * 1.7 }); X.restore(); say("BUUUUUUURP!", 800, 150, 190, T, 12.98, 14.05, { turn: sin(T * 40) * 0.012, fill: "#ffcf5a" }); say("Ooh! Pardon me!", 800, 150, 120, T, 14.2, C);
  }
  function chase(T, s) { // both kings after him, one square at a time
    const t = s, n = Math.floor(t / 0.7), [u, up] = jump(t - n * 0.7, 0.42), k = n + u; camera(800, 470, 1.04); room(k * 190); const px = lerp(760, 1380, clamp(t / 2.9)); dust(px - 80, 830, 34, 0.7, Math.floor(T * 12)); man(side + "P", px, 830, 270, { hop: abs(sin(T * 16)) * 46, turn: 0.14, sx: 1.12 });
    man("wK", 300, 820, 480, { hop: up * 90, turn: 0.08 }); man("bK", 560, 800, 450, { hop: up * 90, turn: 0.08 }); say("COME BACK HERE!", 640, 130, 130, T, C + 0.25, C + 2.8); }
  function feast(T, s) { // "then he needs a little chair... One square!"
    const [u, up] = jump(s - 7.4, 0.42), land = s - 7.82, line = !who ? "THE FEAST IS WON!" : you ? "YOU RULE THE FEAST!" : `${who} RULES THE FEAST!`; camera(800, 460, 1.0 + clamp((s - 2.9) / 7) * 0.05); shake(land, 24); hall(); tint("rgba(30,8,2,.28)"); rays(800, 400, T, 0.2);
    [["R", 150], ["B", 330], ["N", 1270], ["Q", 1450]].forEach(([p, x], i) => man(side + p, x, 800, [330, 380, 370, 390][i], { hop: beat(s, i * 0.17) * 60, turn: sin(T * 6 + i) * 0.07 })); if (land > 0) dust(860, 800, 100 * easeOut(land / 0.3), 1 - land, 2, 10);
    const x = 740 + u * 130; shadow(x, 820, 190); throne(x, 830 - up * 90, 590, (cx, cy, d) => me(cx, cy - 14 - beat(s) * 14, d * 1.16, { turn: sin(T * 4.5) * 0.07 }), { sy: land > 0 ? 1 - exp(-land * 8) * 0.09 : 1 }); [430, 1160].forEach((px, i) => man(side + "P", px, 860, 230, { hop: beat(s, 0.35 + i * 0.1) * 70, sx: i ? 1 : 1.2 }));
    confetti(T, 80); say(line, 800, 105, fits(line, 150, 1450), T, C + 3.05, C + 7.3); say("ONE SQUARE!", 800, 95, 150, T, C + 7.45, 1e9, { fill: "#ffcf5a" }); }
  const at0 = (fn) => (T) => fn(T, T - C);
  return reel([[0, won], [3.3, carried], [7, prize], [12.1, who_], [C, at0(chase)], [C + 2.9, at0(feast)]], C + 10);
}
