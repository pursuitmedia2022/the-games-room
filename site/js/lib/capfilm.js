// "Welcome to Greedwich": the intro film, and the drawing kit the winner's film (capwinfilm.js) uses.
// The intro is a dance number made as a video (Kevin 2026-12-28: "like our art where its sort of inside the middle of the screen not filling the page", "front on as well",
// "show off each character and their particular theme", no writing; he said "love it"). Each tycoon has a stage of their own on their own line of the theme song, with overhead
// numbers in between, and it ends on the logo. TO CHANGE IT: tools/capitalism/dance/ draws and films it; the song is tools/sounds/capitalismfilm.py.
import { TURNS } from "../data/capfilmart.js";
import { TYCOON } from "../data/capcast.js";

const W = 1600, H = 900, BEAT = 0.4;
export const SIGN = "Mr Dafoe", FACE = "Federo", DIR = "/brand/capitalism/film/", PICS = {};
export const pic = (n) => new Promise((done) => { const i = new Image(), path = n.startsWith("/"); i.onload = () => { PICS[path ? n.split("/").pop().split(".")[0] : n] = i; done(true); }; i.onerror = () => done(false); i.src = path ? n : `${DIR}${n}.webp`; });
/** Fetch pictures, and the fonts the films write with. */
export const fetchAll = async (files) => { const l = await Promise.all([...files.map((n) => (PICS[n.startsWith("/") ? n.split("/").pop().split(".")[0] : n] ? true : pic(n))), ...[`400 80px "${SIGN}"`, `400 60px "${FACE}"`, '800 40px "Open Sans"'].map((f) => Promise.resolve(document.fonts?.load(f)).catch(() => null))]); return l.slice(0, files.length).every(Boolean); };

export const TOWN_FILM = { pre: true, look: "greed", label: "The Welcome to Greedwich intro film", song: "greedwichfilm", length: 35.3, video: DIR + "intro.mp4" };

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
export const easeIn = (t) => clamp(t) ** 3;
export const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
export const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const { sin, cos, abs, PI, exp, min, max, floor } = Math;
const GOLD = "#ffd76a", CREAM = "#fff6e2";

/** Everything the two Capitalism films draw with, on X. stars: castOf(the players), for chip(). S: when the song starts, so the steps are on its beat. */
export function kit(X, stars, S) {
  /* ---------- what it draws with ---------- */
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  const flat = (fn) => { const q = X.canvas.width / W; X.save(); X.setTransform(q, 0, 0, q, 0, 0); fn(); X.restore(); };
  const camera = (x, y, zoom) => { const mx = W / 2 / zoom, my = H / 2 / zoom; if (zoom >= 1) { x = clamp(x, mx, W - mx); y = clamp(y, my, H - my); } X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); };
  const shake = (t, much = 16) => { if (t >= 0 && t < 0.45) { const k = much * (1 - t / 0.45); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const veil = (c) => flat(() => { X.fillStyle = c; X.fillRect(0, 0, W, H); });
  const back = (n, g = X) => g.drawImage(PICS[n], 0, 0, W, H);
  const shadow = (x, y, w, a = 0.34) => { X.fillStyle = `rgba(60,20,16,${a})`; X.beginPath(); X.ellipse(x, y, w, w * 0.14, 0, 0, 7); X.fill(); };
  const put = (n, x, y, w, o = {}) => { const p = PICS[n], hh = w * p.height / p.width; at(x, y, () => X.drawImage(p, -w / 2, o.foot ? -hh : -hh / 2, w, hh), o); };
  /** One of the players, by the middle of the chip, d wide. */
  const chip = (i, x, y, d, o) => at(x, y, () => X.drawImage(stars[i].chip, -d * 0.72, -d * 0.83, d * 1.44, d * 1.5), o);
  /** Somebody from the town. f: how far round they have turned, 0 to 1. floor: how far under the chip the polished floor is, to see them in it. */
  const who = (n, x, y, d, o = {}) => { const [w, hh, cx, cy, D] = TURNS[n], k = d / D, fr = ((Math.round((o.f || 0) * 12) % 12) + 12) % 12, draw = () => X.drawImage(PICS[n], fr * w, 0, w, hh, -cx * k, -cy * k, w * k, hh * k);
    if (o.floor) { X.save(); X.globalAlpha *= 0.16; at(x, y + d * o.floor * 2 + (o.up || 0) * 2, draw, { ...o, turn: -(o.turn || 0), sy: -(o.sy || 1) }); X.restore(); } at(x, y, draw, o); };
  /** Places for everybody, side by side, in two rows from five up: [player, x, y, size]. */
  const spots = (n, x, y, span, most, { gap = 1.28, up = 0.95 } = {}) => { const front = n > 4 ? Math.ceil(n / 2) : n, behind = n - front, d = min(most, span / front / gap), row = (from, k, yy, dd) => Array.from({ length: k }, (_, i) => [from + i, x + (i - (k - 1) / 2) * d * gap, yy, dd]); return [...row(front, behind, y - d * up, d * 0.92), ...row(0, front, y, d)]; };
  const glow = (x, y, r, c = "255,214,130", a = 0.8) => { const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); };
  const rays = (x, y, T, a = 0.14, n = 14) => { X.fillStyle = `rgba(255,236,180,${a})`; for (let i = 0; i < n; i++) { const b = i / n * 2 * PI + T * 0.3; X.beginPath(); X.moveTo(x, y); X.lineTo(x + cos(b) * 1900, y + sin(b) * 1900); X.lineTo(x + cos(b + PI / n) * 1900, y + sin(b + PI / n) * 1900); X.fill(); } };
  const gold = (y0, y1) => { const g = X.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, "#fff3bf"); g.addColorStop(0.45, "#ffd35a"); g.addColorStop(0.55, "#e9a92c"); g.addColorStop(1, "#ffe08a"); return g; };
  /** What somebody says, or sings (sing: the logo's handwriting, in gold). It stays put while the camera moves. */
  const say = (text, x, y, size, T, from, to = 1e9, { turn = 0, sing = false, fill = CREAM } = {}) => { const t = T - from; if (t < 0 || T > to) return; const k = lerp(0.6, 1, spring(t / 0.22));
    flat(() => { X.globalAlpha = clamp(t / 0.06) * clamp((to - T) / 0.1); X.translate(x, y); X.rotate(turn - (sing ? 0.04 : 0)); X.scale(k, k); X.font = `400 ${size}px "${sing ? SIGN : FACE}", serif`; X.textAlign = "center"; X.textBaseline = "middle"; X.lineJoin = "round"; X.strokeStyle = "rgba(40,4,14,.45)"; X.lineWidth = size * 0.26; X.strokeText(text, 0, 6); X.strokeStyle = "#3b0714"; X.lineWidth = size * 0.16; X.strokeText(text, 0, 1); X.fillStyle = sing ? gold(-size * 0.45, size * 0.45) : fill; X.fillText(text, 0, 0); }); };
  /** Who this is, on a black glass plate with a gold edge. */
  const plate = (id, T, from, to = 1e9, right = false) => { const t = T - from; if (t < 0 || T > to) return; const name = TYCOON[id]?.name ?? id; flat(() => { X.font = `400 54px "${FACE}", sans-serif`; const w = X.measureText(name).width + 84, k = easeOut(t / 0.3), x = right ? lerp(W + 20, W - 56 - w, k) : lerp(-w - 20, 56, k); X.fillStyle = "rgba(30,4,12,.4)"; X.beginPath(); X.roundRect(x + 3, 770, w, 88, 16); X.fill(); X.fillStyle = "#0d0b12"; X.beginPath(); X.roundRect(x, 762, w, 88, 16); X.fill(); X.lineWidth = 5; X.strokeStyle = gold(762, 850); X.stroke(); X.fillStyle = gold(780, 832); X.textAlign = "left"; X.textBaseline = "middle"; X.fillText(name, x + 42, 809); }); };
  const twinkle = (x, y, r, a = 1, c = "#fffbe0") => { if (a <= 0) return; X.save(); X.globalAlpha *= a; X.fillStyle = c; X.beginPath(); for (let i = 0; i < 8; i++) { const q = i * PI / 4, k = i % 2 ? r * 0.16 : r; X.lineTo(x + cos(q) * k, y + sin(q) * k); } X.fill(); X.restore(); };
  const note = (x, y, w, turn, flip) => at(x, y, () => { X.fillStyle = "#2f7d4b"; X.fillRect(-w / 2, -w * 0.23, w, w * 0.46); X.strokeStyle = "#d9f0c8"; X.lineWidth = w * 0.03; X.strokeRect(-w * 0.45, -w * 0.18, w * 0.9, w * 0.36); X.fillStyle = "#d9f0c8"; X.beginPath(); X.arc(0, 0, w * 0.12, 0, 7); X.fill(); }, { turn, sy: flip });
  /** Money in the air. t: seconds of falling. */
  const cashfall = (t, n = 36, k = 1) => { for (let i = 0; i < n; i++) { const x = noise(i * 3) * 1700 - 50 + sin(t * 2 + i) * 50, y = ((noise(i * 7) * 1100 + t * (240 + noise(i) * 260)) % 1100) - 100; note(x, y, (60 + noise(i * 5) * 40) * k, sin(t * 2.4 + i) * 0.9, 0.3 + abs(sin(t * 3.4 + i * 2)) * 0.7); } };
  const confetti = (t, n = 90) => { const C = ["#ffd76a", "#ff5fa8", "#ffffff", "#e0163c", "#7fe3ea"]; for (let i = 0; i < n; i++) { X.fillStyle = C[i % 5]; const x = noise(i * 3) * 1700 - 50 + sin(t * 3 + i) * 30, y = ((noise(i * 7) * 1050 + t * (260 + noise(i) * 240)) % 1050) - 80; at(x, y, () => X.fillRect(-8, -5, 16, 10), { turn: t * 4 + i, sy: sin(t * 7 + i) }); } };
  /** A bottle, bursting on time: it shakes, the cork flies and out it comes. big: the size of the spray. The pictures (tools/capitalism/world/champagne.py) run for 56 frames and then go round and round the last 20. */
  const bubbly = (x, y, w, turn, t, big = 1) => { const p = PICS.bottle, hh = w * p.height / p.width * 0.985, nx = x + sin(turn) * hh, ny = y - cos(turn) * hh, n = floor(t * 30);
    const drop = (f, a) => { X.save(); X.globalAlpha *= a; at(nx, ny, () => X.drawImage(PICS.fizz, f % 8 * 280, floor(f / 8) * 320, 280, 320, -110, -600, 560, 640), { sx: (turn < 0 ? -big : big), sy: big, turn: turn - (turn < 0 ? -0.2 : 0.2) }); X.restore(); };
    if (n >= 0) { glow(nx, ny - 60, 260 * big, "255,236,180", 0.5 * exp(-t * 3) + 0.16); if (n < 56) drop(n, 1); else { const u = (n - 56) % 20; drop(36 + u, 1); if (u < 8 && n < 1e4) drop(55, 1 - u / 8); } }
    put("bottle", x, y, w, { foot: true, turn: turn + (t < 0 && t > -0.6 ? sin(t * 70) * 0.04 : 0) }); if (t > 0 && t < 0.8) at(x + sin(turn) * (hh + t * 1700), y - cos(turn) * (hh + t * 1700) + t * t * 500, () => { X.fillStyle = "#c79a62"; X.beginPath(); X.roundRect(-11, -16, 22, 32, 7); X.fill(); X.fillStyle = "#e6c08a"; X.beginPath(); X.roundRect(-14, -18, 28, 12, 6); X.fill(); }, { turn: t * 16 }); };
  const firework = (x, y, t, c, r = 230) => { if (t < 0 || t > 1.3) return; const k = easeOut(t / 0.9), a = clamp(1.3 - t); X.save(); X.globalCompositeOperation = "lighter"; for (let i = 0; i < 34; i++) { const b = i / 34 * 2 * PI + noise(i) * 0.1, q = k * r * (i % 2 ? 1 : 0.62), px = x + cos(b) * q, py = y + sin(b) * q + t * t * 60; X.strokeStyle = `rgba(${c},${a * 0.9})`; X.lineWidth = 5; X.beginPath(); X.moveTo(x + cos(b) * q * 0.72, y + sin(b) * q * 0.72 + t * t * 40); X.lineTo(px, py); X.stroke(); } glow(x, y, r * 1.1, c, 0.35 * a); X.restore(); };

  /* ---------- the steps, everybody's the same, on the beat ---------- */
  const beat = (T) => (T - S) / BEAT;
  const hop = (T, much = 18, late = 0) => abs(sin((beat(T) - late) * PI / 2)) * much;
  const sway = (T, much = 0.1) => sin(beat(T) * PI / 2) * much;
  /** Two beats of swaying, then once round on the spot; late: a wave down the line, in beats. */
  const step = (T, late = 0) => { const b = beat(T) - late, inBar = ((b % 4) + 4) % 4; return { f: inBar > 2 ? ease((inBar - 2) / 1.6) : 0, y: abs(sin(b * PI / 2)), turn: inBar > 2 ? 0 : sin(b * PI / 2) * 0.13 }; };
  /** A row of dancers from left to right. up(i): how far they are off the floor before the music starts. */
  const row = (T, names, x, y, gap, d, { late = 0.12, how = () => ({}) } = {}) => names.forEach((n, i) => { const s = step(T, abs(i - (names.length - 1) / 2) * late), o = how(i) || {}; if (o.off) return; const px = x + (i - (names.length - 1) / 2) * gap + (o.x || 0), up = s.y * d * 0.2 + (o.up || 0); shadow(px, y + d * 0.62, d * 0.42); who(n, px, y - up, d, { f: o.f ?? s.f, turn: o.turn ?? s.turn, floor: 0.62, up }); });
  const line = (n, k) => Array(k).fill(n);
  /** The boulevard after sunset, painted once. */
  let dusk = null; const evening = () => { if (!dusk) { dusk = document.createElement("canvas"); dusk.width = W; dusk.height = H; const g = dusk.getContext("2d"); back("street", g); g.globalCompositeOperation = "multiply"; const k = g.createLinearGradient(0, 0, 0, H); k.addColorStop(0, "#2c3388"); k.addColorStop(0.45, "#8c5fb0"); k.addColorStop(1, "#b98ac8"); g.fillStyle = k; g.fillRect(0, 0, W, H); g.globalCompositeOperation = "lighter"; for (const [x, y, r] of [[90, 380, 190], [240, 400, 130], [340, 440, 90], [1520, 380, 190], [1350, 410, 130], [1250, 440, 90], [800, 470, 200]]) { const q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, "rgba(255,190,90,.55)"); q.addColorStop(1, "rgba(255,190,90,0)"); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } } X.drawImage(dusk, 0, 0); };
  const show = (T, t) => { const C = ["255,120,170", "255,214,106", "127,227,234", "255,255,255", "255,80,90"]; for (let i = 0; i < 9; i++) { const u = t - i * 0.42; firework(180 + noise(i * 3 + 1) * 1240, 90 + noise(i * 7 + 2) * 180, u, C[i % 5], 170 + noise(i) * 110); } };
  return { at, flat, camera, shake, veil, back, shadow, put, chip, who, spots, glow, rays, gold, say, plate, twinkle, note, cashfall, confetti, bubbly, firework, beat, hop, sway, step, row, line, evening, show };
}
