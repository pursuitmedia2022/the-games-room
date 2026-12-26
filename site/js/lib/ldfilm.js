// Never Have I Ever's two films.
// The intro is short, and nobody talks (Kevin 2026-12-26: "the videos being shorter using the chorus with no words"): everybody is in heaven, bored stiff, listening to a harp. The lift goes ding, and its doors
// open on the devil's party in the basement. They look at each other, all pile in and drop, to the chorus of Come On Down.
// The players are the chips of whoever is playing; one or two get friends from the stand-ins. lib/film.js plays it; the voices, the effects
// and the song (Come On Down) are one soundtrack, tools/sounds/shortintros.py and liftdownfilm.py, and the pictures come from tools/lift-down/filmpack.py. Old Nick is a chip like the rest (tools/profile-chips).
// The winner's film, prizeFilm(best), is further down: Old Nick has a prize for the naughtiest guest, then it is the song again with the winner at the front of it.
// TO CHANGE IT: edit the scenes, then film the slow TVs' copy again (tools/lift-down/film.mjs).
import { castOf } from "./film.js";

const S = 4.9, WIN = 37.6; // the winner's film: when the song starts, and how long it all is
const W = 1600, H = 900, BEAT = 60 / 112, LEN = 11.2;
/** The intro. DING: the lift. LOOK: at each other. C: the chorus, from 23.59 in the song. */
const DING = 2.3, LOOK = 3.25, C = 3.9;
/** The faces they pull. */
export const FACES = ["flat", "shock", "sly"];
const DIR = "/brand/liftdown/", PICS = {}; let loading = null;
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n.startsWith("/") ? "logo" : n.split("/").pop()] = i; done(true); }; i.onerror = () => done(false); i.src = n.startsWith("/") ? n : `${DIR}${n}.webp`; });
const FILES = [...["heaven", "basement", "doors", "harp", "mirror", "sax", "trombone", "bass", "drums", "drink", "nick", "grape", "stand"].map((n) => `film/${n}`), "hotel", "cage", "/brand/hubs/games/never-have-i-ever.webp"];
const load = () => (loading ||= Promise.all([...FILES.map(pic), ...["60px Limelight", '800 60px "Open Sans"'].map((f) => Promise.resolve(document.fonts?.load(f)).catch(() => null))])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));

export const BORING_FILM = { label: "The Never Have I Ever intro film", song: "heavenisboring", length: LEN, video: DIR + "film/intro.mp4", busy: 8.5, look: "lift", load,
  make: async (ctx, players) => intro(ctx, await castOf(players, FACES), Math.max(1, Math.min(8, players.length))) };

/** The winner's film, before the cashier. best = whoever has the most sins (none = say no names, for the slow TVs' copy). */
export const prizeFilm = (best) => ({ label: "The winner's film", song: "goldengrape", length: WIN, video: DIR + "film/win.mp4", busy: 33.5, look: "lift", load,
  make: async (ctx, players) => intro(ctx, await castOf([...best, ...players.filter((p) => !best.includes(p))]), Math.max(1, Math.min(8, players.length)), Math.min(8, best.length || 1), best.map((p) => p.name || "You")) });

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const { sin, cos, abs, PI, exp, floor, max, min } = Math;
const GOLD = "#ffd76a", CREAM = "#fff6e2";

/** Draws the intro, or with wins (how many share first place; they come first in stars) the winner's film. */
export function intro(X, stars, playing = 1, wins = 0, names = []) {
  const cast = stars, many = max(wins ? 3 : 4, playing), all = [...Array(many).keys()];
  /* ---------- what it draws with ---------- */
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  const flat = (fn) => { const q = X.canvas.width / W; X.save(); X.setTransform(q, 0, 0, q, 0, 0); fn(); X.restore(); };
  const camera = (x, y, zoom) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); };
  const shake = (t, much = 16) => { if (t >= 0 && t < 0.45) { const k = much * (1 - t / 0.45); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const veil = (c) => flat(() => { X.fillStyle = c; X.fillRect(0, 0, W, H); });
  const shadow = (x, y, w, c = "rgba(20,4,4,.42)") => { X.fillStyle = c; X.beginPath(); X.ellipse(x, y, w, w * 0.15, 0, 0, 7); X.fill(); };
  const put = (n, x, y, w, o = {}) => { const p = PICS[n], hh = w * p.height / p.width; at(x, y, () => X.drawImage(p, -w / 2, o.foot ? -hh : -hh / 2, w, hh), o); };
  /** One of the cast, by the middle of the chip, d wide. */
  const chip = (i, x, y, d, o) => at(x, y, () => X.drawImage((o?.mood && cast[i][o.mood]) || cast[i].chip, -d * 0.72, -d * 0.83, d * 1.44, d * 1.5), o);
  /** The devil, by the middle of his chip, d wide. */
  const nick = (x, y, d, o) => at(x, y, () => X.drawImage(PICS.nick, -d * 0.573, -d * 0.818, d * 1.151, d * 1.516), o);
  /** Places for everybody, side by side, in two rows from five up: [who, x, y, size], the back row first and in the gaps, so hats do not hide faces. */
  const spots = (n, x, y, span, most, { gap = 1.28, up = 0.95 } = {}) => { const front = n > 4 ? Math.ceil(n / 2) : n, back = n - front, d = min(most, span / front / gap), side = back === front ? d * gap / 4 : 0, row = (from, k, yy, dd, off) => Array.from({ length: k }, (_, i) => [from + i, x + off + (i - (k - 1) / 2) * d * gap, yy, dd]); return [...row(front, back, y - d * up, d * 0.92, side), ...row(0, front, y, d, -side)]; };
  const glow = (x, y, r, c = "255,206,120", a = 0.8) => { const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); };
  const rays = (x, y, T, a = 0.14, n = 14, c = "255,226,150") => { X.fillStyle = `rgba(${c},${a})`; for (let i = 0; i < n; i++) { const b = i / n * 2 * PI + T * 0.3; X.beginPath(); X.moveTo(x, y); X.lineTo(x + cos(b) * 1900, y + sin(b) * 1900); X.lineTo(x + cos(b + PI / n) * 1900, y + sin(b + PI / n) * 1900); X.fill(); } };
  /** What somebody says, in big letters with a dark edge. It stays put while the camera moves. */
  const say = (text, x, y, size, T, from, to = 1e9, { turn = 0, fill = CREAM, edge = "50,14,8" } = {}) => { const t = T - from; if (t < 0 || T > to) return; const k = lerp(0.6, 1, spring(t / 0.22));
    flat(() => { X.globalAlpha = clamp(t / 0.06) * clamp((to - T) / 0.1); X.translate(x, y); X.rotate(turn); X.scale(k, k); X.font = `${size}px Limelight, serif`; X.textAlign = "center"; X.textBaseline = "middle"; X.lineJoin = "round"; X.strokeStyle = `rgba(${edge},.35)`; X.lineWidth = size * 0.3; X.strokeText(text, 0, 5); X.strokeStyle = `rgba(${edge},.97)`; X.lineWidth = size * 0.19; X.strokeText(text, 0, 1); X.fillStyle = fill; X.fillText(text, 0, 0); }); };
  const twinkle = (x, y, r, a = 1, c = "#fffbe0") => { if (a <= 0) return; X.save(); X.globalAlpha *= a; X.fillStyle = c; X.beginPath(); for (let i = 0; i < 8; i++) { const q = i * PI / 4, k = i % 2 ? r * 0.16 : r; X.lineTo(x + cos(q) * k, y + sin(q) * k); } X.fill(); X.restore(); };
  const note = (x, y, s, c, turn = 0) => at(x, y, () => { X.fillStyle = c; X.beginPath(); X.ellipse(0, 0, 17, 12, -0.35, 0, 7); X.fill(); X.fillRect(11, -66, 7, 64); X.beginPath(); X.moveTo(11, -66); X.quadraticCurveTo(44, -56, 38, -20); X.quadraticCurveTo(34, -40, 11, -44); X.fill(); }, { sx: s, sy: s, turn });
  /** The two lift doors across the whole picture. open: 0 shut, 1 gone. */
  const doors = (open) => { if (open >= 1) return; const p = PICS.doors, half = p.width / 2, k = open * 830; flat(() => { for (const s of [0, 1]) { const x = s ? 800 + k : -k; X.drawImage(p, s * half, 0, half, p.height, x, 0, 801, H); const e = s ? x : x + 800, g = X.createLinearGradient(e - (s ? 0 : 34), 0, e + (s ? 34 : 0), 0); g.addColorStop(s ? 0 : 1, "rgba(30,10,0,.75)"); g.addColorStop(s ? 1 : 0, "rgba(30,10,0,0)"); X.fillStyle = g; X.fillRect(e - (s ? 0 : 34), 0, 34, H); } }); };

  /* ---------- heaven ---------- */
  const SOFT = "rgba(110,120,170,.3)", HARP = [262, 632, 205];
  const cloud = (z, x, y) => { camera(x, min(y, H - 450 / z), z); X.drawImage(PICS.heaven, 0, 0, W, H); };
  const line = spots(many, 815, many > 4 ? 705 : 660, 1020, many > 4 ? 158 : 215, { gap: many > 4 ? 1.6 : 1.22, up: 1.02 });
  /** The harp, playing to itself. The same few notes, for ever. */
  const harp = (T, play = 1) => { shadow(HARP[0], HARP[1] - 2, 90, "rgba(90,70,40,.3)"); put("harp", HARP[0], HARP[1], HARP[2], { foot: true, turn: sin(T * 2.1) * 0.025 * play }); if (play) for (let i = 0; i < 4; i++) { const u = (T * 0.42 + i / 4) % 1; X.save(); X.globalAlpha = sin(u * PI) * 0.9; note(HARP[0] + 40 + u * 150, HARP[1] - 250 - u * 150 + sin(u * 9 + i) * 14, 0.62, "#c8912c", sin(u * 7) * 0.2); X.restore(); } };
  const stand = (T, how = () => ({})) => { for (const [i, x, y, d] of line) { const o = how(i, x, y, d) || {}; if (o.off) continue; shadow(x + (o.x || 0), y + d * 0.55, d * 0.42, SOFT); chip(i, x + (o.x || 0), y + (o.y || 0), d * (o.k || 1), { turn: o.turn || 0, sx: o.sx || 1, sy: o.sy || 1, mood: o.mood }); } };
  // the lift that is in the picture, and where its two doors meet
  const DOOR = [735, 372, 132, 232];
  /** It slides open on the party in the basement. open: 0 shut, 1 wide. */
  function way(T, open) {
    if (open <= 0) return; const [x, y, w, h] = DOOR, p = PICS.heaven, kx = p.width / W, ky = p.height / H; X.save(); X.beginPath(); X.rect(x, y, w, h); X.clip(); X.drawImage(PICS.basement, 380, 0, 512, 900 * PICS.basement.height / 1009, x - 20, y, w + 40, h);
    X.save(); X.globalCompositeOperation = "screen"; ["255,60,160", "255,170,50", "150,80,255"].forEach((c, i) => glow(x + w / 2 + sin(T * 5 + i * 2) * 40, y + 60 + i * 40, 110, c, 0.35 + 0.25 * sin(T * 11 + i))); X.restore(); nick(x + w / 2, y + 150 - abs(sin(T * 7)) * 18, 74, { turn: sin(T * 7) * 0.16 });
    for (const d of [0, 1]) { const off = open * w / 2 * (d ? 1 : -1); X.drawImage(p, (x + d * w / 2) * kx, y * ky, w / 2 * kx, h * ky, x + d * w / 2 + off, y, w / 2, h); } X.restore(); X.save(); X.globalCompositeOperation = "screen"; glow(x + w / 2, y + h * 0.7, 420, "255,90,70", 0.6 * open); X.restore();
  }
  function bored(T) { // for ever and ever: one harp
    const u = T / DING; X.save(); cloud(lerp(1.08, 1.22, ease(u)), lerp(760, 830, u), 520); harp(T); stand(T, (i, x, y, d) => ({ mood: "flat", turn: (i % 2 ? 0.1 : -0.1) + sin(T * 1.3 + i * 2) * 0.05, y: ease(sin(T * 1.6 + i * 1.7)) * d * 0.05 })); X.restore();
  }
  function ding(T) { // the lift, and what's in it. They look at it, and then at each other
    const t = T - DING, open = ease((t - 0.1) / 0.35), see = t > 0.38, eye = ease((T - LOOK) / 0.18); X.save(); cloud(lerp(1.22, 1.4, ease(t / 0.9)), lerp(830, 810, ease(t / 0.6)), lerp(520, 545, ease(t / 0.9))); way(T, open); harp(T, see ? 0 : 1);
    stand(T, (i, x, y, d) => { const jump = clamp((t - 0.38 - (i % 3) * 0.04) / 0.3); return { mood: eye > 0.5 ? "sly" : see ? "shock" : "flat", x: (x < 800 ? -70 : 70) * ease(jump), y: -sin(jump * PI) * 60, turn: lerp(see ? 0 : i % 2 ? 0.1 : -0.1, i % 2 ? -0.2 : 0.2, eye) }; }); X.restore();
  }
  function pile(t) { // "Come on down": all in at once
    X.save(); cloud(lerp(1.4, 1.75, ease(t / 1.05)), 805, 530); way(t + C, 1); harp(t, 0); const back = [...line].sort((a, b) => a[2] - b[2]);
    for (const [i, x, y, d] of back) { const u = clamp((t - (i % 4) * 0.06) / 0.72), k = easeIn(u) * 0.5 + u * 0.5, s = lerp(1, 0.3, k); if (u >= 1) continue; chip(i, lerp(x + (x < 800 ? -70 : 70), 800, k), lerp(y, 530, k) - abs(sin(t * 17 + i)) * 60 * s, d * s, { mood: "sly", turn: sin(t * 17 + i) * 0.18 }); if (u > 0.05 && u < 0.9) for (let q = 0; q < 3; q++) { X.fillStyle = `rgba(255,255,255,${0.7 * (1 - u)})`; X.beginPath(); X.arc(lerp(x, 800, k * 0.8) + (q - 1) * 36, lerp(y, 560, k * 0.8) + d * 0.55 * s, 34 * s + q * 6, 0, 7); X.fill(); } } X.restore();
  }
  function plunge(t) { // "(going down!)": the whole lot of them in one lift
    const u = clamp(t / 1.16), HH = 1220; X.save(); X.translate(sin(t * 70) * 5, cos(t * 61) * 6); camera(800, lerp(520, 1080, easeIn(u) * 0.4 + u * 0.6), 3.1); X.drawImage(PICS.hotel, 0, 0, W, HH); X.restore(); veil(`rgba(120,10,0,${0.3 * u})`);
    X.lineCap = "round"; for (let i = 0; i < 26; i++) { const v = (noise(i) + t * (2.2 + noise(i * 3) * 1.6)) % 1, x = noise(i * 7) * 1600; X.strokeStyle = `rgba(255,${lerp(240, 150, u)},${lerp(200, 70, u)},.55)`; X.lineWidth = 6 + noise(i * 5) * 8; X.beginPath(); X.moveTo(x, 1100 - v * 1300); X.lineTo(x, 1100 - v * 1300 - 230); X.stroke(); }
    glow(800, 450, 560, "255,214,120", 0.8); const w = 760, y0 = 450 + sin(t * 33) * 9, up = sin(clamp(t / 0.35) * PI / 2) * 70, h = 790; X.strokeStyle = "rgba(40,26,16,.9)"; X.lineWidth = 11; X.beginPath(); X.moveTo(800, -80); X.lineTo(800, y0 - h * 0.5); X.stroke();
    const seats = spots(many, 800, y0 + (many > 4 ? 175 : 150), 540, many > 4 ? 200 : 210, { gap: many > 4 ? 0.8 : 0.74, up: 0.95 }); for (const [i, x, y, d] of seats) chip(i, x + sin(t * 21 + i * 2) * 8, y - up - abs(sin(t * 19 + i)) * 16, d, { mood: i % 3 === 1 ? "" : "shock", turn: sin(t * 17 + i) * 0.2 }); X.drawImage(PICS.cage, 800 - w / 2, y0 - h * 0.52, w, h);
  }

  /* ---------- the best party in the world ---------- */
  const beat = (T) => (T - 0.02) / BEAT;
  const hop = (T, i = 0, much = 18) => abs(sin((beat(T) + i * 0) * PI)) * much; // up between the beats, down on them
  const sway = (T, much = 0.09) => sin(beat(T) * PI) * much;
  const club = (z = 1, x = 800, y = 450) => { camera(x, y, z); X.drawImage(PICS.basement, 0, 0, W, H); };
  /** Coloured lights, and spots of light off the mirror ball. */
  const lights = (T, a = 1) => { X.save(); X.globalCompositeOperation = "screen"; ["255,60,160", "255,170,50", "150,80,255", "255,80,50"].forEach((c, i) => { const x = 250 + i * 366, b = sin(T * 1.5 + i * 1.7) * 330; const g = X.createLinearGradient(x, 0, x + b, 860); g.addColorStop(0, `rgba(${c},${0.42 * a})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.beginPath(); X.moveTo(x - 18, 0); X.lineTo(x + 18, 0); X.lineTo(x + b + 170, 880); X.lineTo(x + b - 170, 880); X.fill(); }); X.fillStyle = "rgba(255,255,255,.4)"; for (let i = 0; i < 34; i++) { const u = (noise(i * 3) + T * 0.07) % 1; X.beginPath(); X.ellipse(u * 1700 - 50, 60 + noise(i * 7) * 800, 13, 9, 0.3, 0, 7); X.fill(); } X.restore(); };
  const ball = (T, y = 135) => { put("mirror", 800, y, 190, { turn: sin(T * 1.2) * 0.04 }); for (let i = 0; i < 4; i++) twinkle(750 + noise(i * 3) * 100, y - 10 + noise(i * 7) * 100, 34, abs(sin(T * 5 + i * 1.7)) ** 5); };
  const band = (T, y = 470, k = 1) => { const b = (i) => hop(T, i, 16) * (i % 2 ? 1 : 0.7); put("drums", 1045, y + 12, 250 * k, { foot: true, sy: 1 + sway(T, 0.03) }); put("bass", 560, y + 16 - b(0) * 0.6, 112 * k, { foot: true, turn: sway(T, 0.12) }); put("sax", 455, y - 40 - b(1), 105 * k, { turn: 0.1 + sway(T, 0.18) }); put("trombone", 1190, y - 130 - b(2), 185 * k, { turn: -0.1 - sway(T, 0.16) }); };
  const spark = (T, n = 26) => { for (let i = 0; i < n; i++) { const u = (noise(i * 7) + T * (0.25 + noise(i) * 0.25)) % 1; X.fillStyle = `rgba(255,${150 + floor(noise(i * 3) * 90)},60,${0.9 * (1 - u)})`; X.beginPath(); X.arc(noise(i * 5) * 1600 + sin(T * 2 + i) * 30, 920 - u * 800, 3 + noise(i * 9) * 4, 0, 7); X.fill(); } };
  function singer(T) { // "Heaven's got harps, but I've got the band"
    const t = T - 17.15; X.save(); club(lerp(1.5, 1.72, ease(t / 2)), 800, 350); lights(T, 0.8); ball(T, 62); band(T); glow(800, 380, 260, "255,220,140", 0.5); shadow(800, 482, 80); nick(few ? 725 : 800, 372 - hop(T, 0, 16), 185, { turn: sway(T, 0.12) }); if (few) { shadow(905, 482, 70); heroes(905, 382 - hop(T, 1, 20), 150, 230, { turn: -sway(T, 0.14) }); } X.restore(); say("Heaven’s got harps…", 800, 800, 104, T, 17.2, 18); say("but I’ve got the band!", 800, 800, 112, T, 18.02, 1e9, { fill: GOLD }); }
  function cheers(T) { // "Come on down with a glass in your hand"
    const t = T - 19.28; X.save(); club(1.15 + t * 0.03, 800, 500); lights(T); spark(T); const row = spots(many, 800, many > 4 ? 690 : 600, 1240, many > 4 ? 172 : 260, { gap: many > 4 ? 1.75 : 1.55, up: 1.1 }); for (const [i, x, y, d] of row) { const h = hop(T, i, d * 0.18); shadow(x, y + d * 0.6, d * 0.45); chip(i, x - d * 0.12, y - h, d, { turn: sway(T, 0.13) * (i % 2 ? 1 : -1) }); put("drink", x + d * 0.56, y + d * 0.08 - hop(T, i, d * 0.26), d * 0.5, { turn: 0.12 - sway(T, 0.25) }); } X.restore(); say("…a glass in your hand!", 800, 125, 104, T, 19.95, 1e9, { fill: GOLD }); }
  const LOW = [[22.52, 23.35], [24.66, 25.5]], down = (T) => max(...LOW.map(([a, b]) => ease((T - a) / 0.25) * (1 - ease((T - b) / 0.2))));
  function conga(T) { // "Come on down... (going down!)": the conga line, with Old Nick in front
    const t = T - 21.45, k = down(T), n = many + 1, gap = min(255, 1500 / n), d = min(190, gap * 0.86); X.save(); club(1.1, 800 + t * 14, 500); lights(T); ball(T, 90); band(T); spark(T); const head = lerp(gap * n * 0.35, 1500 + gap * 0.6, clamp(t / 4.3));
    if (!wins) put("harp", head - n * gap + gap * 0.1, 790 - hop(T, 0, 34) * (1 - k), min(170, gap * 0.75), { foot: true, turn: sway(T, 0.12), sy: 1 - k * 0.2 }); for (let j = n - 1; j >= 0; j--) { const x = head - j * gap, y = 690 + (j % 2 ? 8 : -8) - hop(T, 0, 34) * (1 - k) + k * d * 0.2, o = { turn: sway(T, 0.16) * (j % 2 ? 1 : -1) + 0.05, sy: 1 - k * 0.24, sx: 1 + k * 0.1 }; shadow(x, 690 + d * 0.62, d * 0.46); const who = wins ? [0, -1][j] ?? j - 1 : j - 1; if (who < 0) nick(x, y, d * 1.08, o); else chip(who, x, y, d, o); if (wins && !j) put("grape", x + d * 1.02, y + d * 0.02, d * 0.95, { turn: -sway(T, 0.2) }); } X.restore();
    for (const [a, b] of [[21.5, 22.48], [23.6, 24.62]]) say("Come on down!", 800, 125, 122, T, a, b, { fill: GOLD }); for (const [a, b] of LOW) say("(going down!)", 800, 165, 112, T, a, b, { fill: "#ff9a4a" }); }
  function everybody(T) { // "Everybody comes on down!"
    const t = T - 25.8, big = ease((T - 27.85) / 0.2), z = lerp(1.32, 1, easeOut(t / 1.2)) + big * 0.05 * exp(-(T - 27.85) * 2); X.save(); club(z, 800, 460); rays(800, 330, T, 0.13 + big * 0.1, 14); lights(T); ball(T, 70); band(T); spark(T, 40); if (few) { heroes(wins > 1 ? 740 : 760, 345 - hop(T, 0, 24) - big * 14, 190, 330, { turn: sway(T, 0.12) }); put("grape", wins > 1 ? 960 : 925, 362 - hop(T, 1, 14) - big * 20, 165, { turn: -sway(T, 0.1) }); } else nick(lerp(800, 330, big), 345 + big * 60 - hop(T, 0, 18), 180, { turn: sway(T, 0.1) }); const M = few ? crowd.length : many, row = spots(M, 800, M > 4 ? 740 : 705, 1330, M > 4 ? 165 : 235, { gap: M > 4 ? 1.75 : 1.32, up: 1 }); for (const [n, x, y, d] of row) { const i = few ? crowd[n] : n; const h = hop(T, i, d * 0.22) * (T < 55 ? 1 : 0.3); shadow(x, y + d * 0.6, d * 0.45); anyone(i, x, y - h, d, { turn: sway(T, 0.14) * (i % 2 ? 1 : -1) }); }
    if (big) for (let i = 0; i < 70; i++) { const u = T - 27.85, a = -PI / 2 + (noise(i) - 0.5) * 2.2, v = 700 + noise(i * 3) * 900, x = (i % 2 ? 120 : 1480) + cos(a) * v * u * (i % 2 ? 1 : 1), y = 860 + sin(a) * v * u + 620 * u * u; X.fillStyle = ["#ffd23f", "#ff5a3c", "#ff6fb4", "#fff6e2"][i % 4]; at(x, y, () => X.fillRect(-9, -5, 18, 10), { turn: T * 6 + i, sy: abs(sin(T * 7 + i)) }); } X.restore(); if (wins) return say("Everybody comes on down!", 800, 118, 104, T, 25.85, 1e9, { fill: GOLD }); doors(ease((T - 25.8) / 0.4)); const n = T - 27.85; if (n > 0) { const k = spring(n / 0.35), w = 560, L = PICS.logo; const g = X.createRadialGradient(800, 300, 60, 800, 300, 520); g.addColorStop(0, "rgba(24,4,4,.8)"); g.addColorStop(1, "rgba(24,4,4,0)"); X.fillStyle = g; X.fillRect(0, 0, W, H); at(800, 288, () => X.drawImage(L, -w / 2, -w * L.height / L.width / 2, w, w * L.height / L.width), { sx: k, sy: k, turn: sway(T, 0.012) }); } }
  /* ---------- the winner's film. From "Heaven's got harps" on it is the intro's own party, with the winner in front ---------- */
  const few = wins > 0 && wins < 4, best = all.slice(0, wins || 1), rest = all.slice(wins || 1), crowd = [...rest, -1]; // few: they fit on the stage. crowd: everybody else, and Old Nick
  const anyone = (i, x, y, d, o) => (i < 0 ? nick(x, y, d * 0.95, o) : chip(i, x, y, d, o));
  /** The winners, side by side round x (two rows from five up), no wider than span between them. */
  const heroes = (x, y, d, span, o = {}) => { const n = best.length, two = n > 4, front = two ? Math.ceil(n / 2) : n, D = min(two ? d * 0.6 : d, span / front * 0.95); [...best.slice(front), ...best.slice(0, front)].forEach((i, j) => { const top = j < n - front, k = top ? j : j - (n - front), m = top ? n - front : front; chip(i, x + (k - (m - 1) / 2) * D * 1.05 + (two ? D * (top ? 0.22 : -0.22) : 0), y + (d - D) * 0.3 - (top ? D * 0.95 : 0), D, { ...o, turn: (o.turn || 0) * (k % 2 ? -1 : 1) }); }); };
  const beam = (x, y, w, a = 0.5) => { X.save(); X.globalCompositeOperation = "screen"; const g = X.createLinearGradient(0, -40, 0, y); g.addColorStop(0, `rgba(255,236,180,${a})`); g.addColorStop(1, `rgba(255,220,140,${a * 0.35})`); X.fillStyle = g; X.beginPath(); X.moveTo(x - 26, -60); X.lineTo(x + 26, -60); X.lineTo(x + w, y); X.ellipse(x, y, w, w * 0.16, 0, 0, PI); X.fill(); X.restore(); };
  const confetti = (T, from, n = 60) => { const u = T - from; if (u < 0) return; for (let i = 0; i < n; i++) { const y = -60 - noise(i * 3) * 700 + u * (260 + noise(i) * 200); if (y > 940) continue; X.fillStyle = ["#ffd23f", "#ff5a3c", "#ff6fb4", "#fff6e2"][i % 4]; at(noise(i * 7) * 1600 + sin(T * 2 + i) * 40, y, () => X.fillRect(-9, -5, 18, 10), { turn: T * 5 + i, sy: abs(sin(T * 6 + i)) }); } };
  /** The people watching, left and right of the middle. */
  const sides = (T, drinks) => { const n = rest.length; rest.forEach((i, k) => { const left = k % 2 === 0, r = k >> 1, d = n > 4 ? 135 : 175, x = left ? 180 + r * d * 0.95 : 1420 - r * d * 0.95, y = 730 - (r % 2) * d * 0.62 - hop(T, i, d * 0.2); shadow(x, 730 - (r % 2) * d * 0.62 + d * 0.6, d * 0.42); chip(i, x, y, d, { turn: sway(T, 0.12) * (left ? 1 : -1) }); if (drinks) put("drink", x + (left ? 1 : -1) * d * 0.5, y + d * 0.16, d * 0.42, { turn: -sway(T, 0.25) }); }); };
  function prize(T) { // before the song: "Tonight's prize goes to the naughtiest guest in the whole hotel!"
    X.save(); club(lerp(1.42, 1.6, ease(T / 5)), 830, 380); veil("rgba(18,2,6,.5)"); beam(760, 500, 120, 0.55); beam(960, 500, 100, 0.55); shadow(760, 486, 70); nick(760, 385 - abs(sin(T * 5)) * 7, 175, { turn: sin(T * 2.4) * 0.05 }); shadow(960, 486, 60); put("grape", 960, 400, 112); for (let i = 0; i < 5; i++) twinkle(915 + noise(i * 3) * 90, 325 + noise(i * 7) * 120, 24, abs(sin(T * 4 + i * 1.9)) ** 5); X.restore(); doors(ease((T - 0.05) / 0.5));
    say("Tonight’s prize goes to", 800, 800, 100, T, 0.5, 1.93); say("the naughtiest guest", 800, 800, 116, T, 1.95, 3.17, { fill: GOLD }); say("in the whole hotel!", 800, 800, 116, T, 3.2, 1e9, { fill: GOLD }); }
  /** The winners' own lift, big, let down through the ceiling. */
  const grand = (y, T, inside = true, o = {}) => { const w = few ? 330 + (wins - 1) * 70 : 560, h = w * 362 / 268; X.strokeStyle = "rgba(40,26,16,.9)"; X.lineWidth = 9; X.beginPath(); X.moveTo(800, -80); X.lineTo(800, y - h * 0.5); X.stroke(); glow(800, y, w * 0.62, "255,214,120", 0.8); if (inside) heroes(800, y + h * 0.1, 160, w * 0.66, o); X.drawImage(PICS.cage, 800 - w / 2, y - h * 0.55, w, h); };
  function descend(T) { // "Come on down": the winner does
    const y = lerp(-420, 450, easeOut((T + 0.1) / 1.15)); X.save(); club(1.06, 800, 470); veil("rgba(18,2,6,.2)"); lights(T); shake(T - 1.02, 14); sides(T); beam(800, 700, 240, 0.45); shadow(800, 690, 190); grand(y, T, true, { turn: sin(T * 5) * 0.06 }); shadow(505, 655, 80); nick(505, 540 - hop(T, 0, 18), 180, { turn: sway(T, 0.1) }); shadow(1095, 655, 70); put("grape", 1095, 560, 130, { turn: sway(T, 0.05) }); X.restore(); say("Come on down!", 800, 800, 124, T, 0.5, 1e9, { fill: GOLD }); }
  function out(T) { // "the drinks are hot"
    const t = T - 2.3, u = ease(t / 0.4), y = lerp(470, 590, u) - sin(u * PI) * 130 - (u >= 1 ? hop(T, 0, 40) : 0); X.save(); club(lerp(1.06, 1.12, ease(t / 2)), 800, 480); rays(800, 460, T, 0.12); lights(T); spark(T); X.save(); X.translate(0, -60 * u); grand(450, T, false); X.restore(); sides(T, true); shadow(800, 735, 130); heroes(800, y, lerp(170, 240, u), 560, { turn: sway(T, 0.12) }); X.restore(); confetti(T, 2.0); say("The drinks are hot!", 800, 122, 112, T, 2.35); }
  function take(T) { // "Come on down, bring all you've got"
    const t = T - 4.75, u = spring((t - 0.1) / 0.5); X.save(); club(1.7 + t * 0.03, 800, 400); veil("rgba(40,4,10,.35)"); lights(T); X.restore(); rays(800, 480, T, 0.18); heroes(wins > 1 ? 540 : 570, 510 - hop(T, 0, 40), 330, 760, { turn: sway(T, 0.13) }); put("grape", lerp(1900, 1150, u), 500 - hop(T, 1, 26), 330, { turn: -sway(T, 0.1) }); for (let i = 0; i < 8; i++) twinkle(1000 + noise(i * 3) * 300, 280 + noise(i * 7) * 380, 44, abs(sin(T * 4 + i * 1.9)) ** 5 * clamp(t)); confetti(T, 4.8, 40); say("Come on down!", 800, 122, 124, T, 4.8, 6.55, { fill: GOLD }); say("Bring all you’ve got!", 800, 122, 112, T, 6.6); }
  function angel(T) { // "Never have you ever? Honey, that's a lie": butter wouldn't melt, until the cloud opens
    const lie = 11.7, t = T - lie, hole = ease((T - 11.45) / 0.25), fall = max(0, t); X.save(); shake(t, 12); cloud(1.12, 800, 470); harp(T, T < lie ? 1 : 0); if (hole) { const w = (few ? 190 + wins * 60 : 420) * hole; glow(850, 730, w * 1.7, "255,80,30", 0.7 * hole); X.fillStyle = "#3a0806"; X.beginPath(); X.ellipse(850, 730, w, w * 0.26, 0, 0, 7); X.fill(); X.strokeStyle = "#ff8a3c"; X.lineWidth = 9; X.stroke(); }
    X.save(); if (fall) { X.beginPath(); X.rect(-200, -200, 2000, 945); X.clip(); } else shadow(850, 742, 120, SOFT); heroes(850, 590 + (fall ? 2300 * fall * fall - 40 * sin(clamp(fall / 0.15) * PI) : sin(T * 2.4) * 8), 250, 620, { turn: fall ? sin(T * 30) * 0.12 : sin(T * 2.4) * 0.09 }); X.restore(); if (!fall) for (let i = 0; i < 6; i++) twinkle(650 + noise(i * 3) * 400, 330 + noise(i * 7) * 300, 34, abs(sin(T * 4 + i * 2)) ** 4); X.restore();
    say("Never have you ever?", 800, 130, 112, T, 8.6, 10.55, { fill: "#ffffff", edge: "60,60,120" }); say("Honey, that’s a lie!", 800, 130, 120, T, 10.65, 1e9, { fill: GOLD }); }
  const shown = !names.length ? ["THE WINNER"] : names.length > 3 ? [`ALL ${names.length} OF YOU`] : names.map((n) => n.toUpperCase()); // one line for each
  function marquee(T) { // "I've got your name, and I know why": in lights
    const t = T - 12.55, on = (k) => T > 13.1 + k * 0.07, w = 1240, h = 330, x = 180, y = 480; X.save(); club(1.25, 800, 420); veil("rgba(14,2,6,.62)"); X.restore(); rays(800, 330, T, 0.12); beam(800, 470, 240, 0.4); heroes(800, 285 - hop(T, 0, 26), 215, 900, { turn: sway(T, 0.12) }); X.save(); X.translate(0, (1 - spring(t / 0.45)) * 500); X.fillStyle = "rgba(0,0,0,.4)"; X.beginPath(); X.roundRect(x + 4, y + 14, w, h, 30); X.fill(); const g = X.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, "#7d1015"); g.addColorStop(1, "#3a0608"); X.fillStyle = g; X.strokeStyle = "#e0ab45"; X.lineWidth = 12; X.beginPath(); X.roundRect(x, y, w, h, 30); X.fill(); X.stroke();
    const nx = 26, ny = 6, step = floor(T * 7); for (let i = 0; i < 2 * (nx + ny); i++) { const [bx, by] = i < nx ? [i / nx, 0] : i < nx + ny ? [1, (i - nx) / ny] : i < 2 * nx + ny ? [1 - (i - nx - ny) / nx, 1] : [0, 1 - (i - 2 * nx - ny) / ny], px = x + 30 + bx * (w - 60), py = y + 30 + by * (h - 60), lit = (i + step) % 3 > 0; if (lit) { X.fillStyle = "rgba(255,200,90,.35)"; X.beginPath(); X.arc(px, py, 19, 0, 7); X.fill(); } X.fillStyle = lit ? "#fff3c4" : "#a8702c"; X.beginPath(); X.arc(px, py, 10, 0, 7); X.fill(); }
    X.textAlign = "center"; X.textBaseline = "middle"; X.font = "56px Limelight, serif"; X.fillStyle = GOLD; X.fillText(`THE NAUGHTIEST GUEST${wins > 1 ? "S" : ""}`, 800, y + 88); const tall = 176 / shown.length, broad = (z) => { X.font = `800 ${z}px "Open Sans", sans-serif`; return max(...shown.map((l) => X.measureText(l).width)); }; let z = min(146, tall * 0.92); while (broad(z) > w - 170 && z > 30) z -= 3; X.textAlign = "left"; X.shadowColor = "#ffb52e";
    shown.forEach((l, row) => { let px = 800 - X.measureText(l).width / 2; [...l].forEach((c, k) => { const lit = on(k * 10 / l.length); X.shadowBlur = lit ? 34 : 0; X.fillStyle = lit ? "#fff6d8" : "#5d2417"; X.fillText(c, px, y + 122 + tall * (row + 0.5)); px += X.measureText(c).width; }); }); X.shadowBlur = 0; X.restore(); if (T > 14) for (let i = 0; i < 8; i++) twinkle(260 + noise(i * 3) * 1080, 520 + noise(i * 7) * 250, 40, abs(sin(T * 4 + i * 1.7)) ** 6); }
  function gone(T) { // the last laugh: the prize is only a stand
    const t = T - 29.6; X.save(); club(1.75 + t * 0.03, 830, 400); veil("rgba(18,2,6,.5)"); beam(920, 520, 130, 0.6); shadow(920, 502, 80); put("stand", 920, 505, 150, { foot: true }); beam(720, 520, 90, 0.35); shadow(720, 502, 60); nick(720, 408, 165, { turn: 0.18 + sin(T * 2) * 0.02 }); X.restore(); say("munch munch", 800, 800, 104, T, 29.85); }
  function guilty(T) { // whoever won it has eaten it
    const b = T - 31.75, burp = b > 0, k = 1 + (burp ? 0.12 * exp(-b * 6) : 0), chew = burp ? 0 : sin(T * 22) * 0.035; X.save(); club(2.0, 800, 400); veil("rgba(40,4,10,.4)"); X.restore(); beam(800, 760, 330, 0.5); rays(800, 450, T, 0.08); shadow(800, 735, 190); heroes(800, 470, 400, 1300, { sx: k * (1 + chew), sy: k * (1 - chew) }); if (burp) for (let i = 0; i < 9; i++) twinkle(800 + cos(i * 0.7) * (200 + b * 520), 560 + sin(i * 0.7) * (60 + b * 300), 46, 1 - b, GOLD); say("BURP!", 800, 800, 170, T, 31.75, 1e9, { fill: GOLD, turn: -0.05 }); }

  // [when it starts, the scene, where its own clock is at 0]
  const sung = (from, l) => l.map(([a, scene]) => [from + a, scene, from]), PARTY = [[16.95, singer], [19.28, cheers], [21.45, conga], [25.8, everybody]];
  const scenes = wins ? [[0, prize, 0], ...sung(S, [[0, descend], [2.3, out], [4.75, take], [8.45, angel], [12.55, marquee], ...PARTY, [29.6, gone], [30.95, guilty]])]
    : [[0, bored, 0], [DING, ding, 0], [C, pile, C], [C + 1.05, plunge, C + 1.05], [C + 2.21, everybody, C - 23.59]];
  return (T) => { const q = X.canvas.width / W, [, scene, zero] = scenes.findLast(([a]) => T >= a) || scenes[0]; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#2a0a08"; X.fillRect(0, 0, W, H); X.save(); scene(T - zero); X.restore();
    const out = clamp((T - (wins ? WIN : LEN) + 0.5) / 0.45); if (out) { X.fillStyle = `rgba(16,66,48,${out})`; X.fillRect(0, 0, W, H); } };
}
