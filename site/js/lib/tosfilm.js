// Truth or Sip's two films. The intro is a music video of Kevin's song "Bless Me, Father Pint" (2026-12-26: "just get into the song", "no talking and scene setting",
// "have father pint get the point across visually during the song"): truth gets you a halo, a sip gets you horns, and Father Pint sings his way through the verse.
// The winner's film, "Too Much Halo" (his pick of three, then "more music and fun"), is at the bottom. The people are the chips of whoever is playing.
// lib/film.js plays them. The intro's sound is the song itself; the winner's is a shorter cut of it (tools/sounds/confessionfilm.py). The pictures come from tools/confession/filmpack.py.
// TO CHANGE ONE: edit the scenes, then film the slow TVs' copy again (tools/confession/film.mjs).
import { castOf } from "./film.js";

const W = 1600, H = 900, LEN = 30.77, WLEN = 20.4;
const DIR = "/brand/confession/film/", FACE = "Grenze", PICS = {}; let loading = null;
const FILES = [...["chapel", "village", "doors", "booth-left", "booth-right", "f-pint", "cake", "bitten", "pint", "chair", "bloomers", "hat", "bell"].map((n) => `${DIR}${n}.webp`), "/brand/hubs/games/truth-or-sip.webp"];
const pic = (src) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[src.split("/").pop().split(".")[0]] = i; done(true); }; i.onerror = () => done(false); i.src = src; });
const load = () => (loading ||= Promise.all([...FILES.map(pic), Promise.resolve(document.fonts?.load(`800 60px "${FACE}"`)).catch(() => null)])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));

export const SONG_FILM = { label: "The Truth or Sip intro film", song: "fatherpint", length: LEN, video: DIR + "intro.mp4", busy: 11, load,
  make: async (ctx, players) => blessMe(ctx, await castOf(players), players.length) };

/** The winner's film, "Too Much Halo" (Kevin's pick of three, 2026-12-26). best = the players with the most halos. */
export const haloFilm = (best) => ({ label: "The winner's film", song: "toomuchhalo", length: WLEN, video: DIR + "win.mp4", busy: 17.2, load,
  make: async (ctx, players) => { const rest = players.filter((p) => !best.includes(p)); return tooMuchHalo(ctx, await castOf([...best, ...rest]), Math.min(8, best.length) || 1, Math.min(7, rest.length)); } });

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const { sin, cos, abs, PI, exp } = Math;
const GOLD = "#ffd45c", BEAT = PI / 0.42857; // the song is 140 beats a minute: abs(sin(T * BEAT)) is one hop a beat
// the dark cottage windows in the village picture: [x, y, width, height]
const PANES = [[53, 462, 30, 60], [199, 514, 25, 44], [334, 575, 17, 32], [184, 611, 44, 50], [332, 640, 16, 24], [1545, 527, 21, 43], [1441, 564, 18, 33], [1369, 577, 16, 33], [1373, 644, 20, 29]];

/** Every picture starts clean, and the last half second fades to felt green. */
const reel = (X, scenes, length) => (T) => {
  const q = X.canvas.width / W, [, scene] = scenes.findLast(([a]) => T >= a) || scenes[0]; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#1a0830"; X.fillRect(0, 0, W, H); X.save(); scene(T); X.restore();
  const out = clamp((T - length + 0.5) / 0.45); if (out) { X.fillStyle = `rgba(16,66,48,${out})`; X.fillRect(0, 0, W, H); } };

/* ---------- what both films draw with ---------- */
/** stars: castOf's chips. pew: which of them sit in the pew. */
function kit(X, stars, pew) {
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  const camera = (x, y, zoom) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); };
  const shake = (t, much = 16) => { if (t >= 0 && t < 0.45) { const k = much * (1 - t / 0.45); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const veil = (c) => { X.save(); const q = X.canvas.width / W; X.setTransform(q, 0, 0, q, 0, 0); X.fillStyle = c; X.fillRect(0, 0, W, H); X.restore(); };
  const shadow = (x, y, w, a = 0.42) => { X.fillStyle = `rgba(12,4,22,${a})`; X.beginPath(); X.ellipse(x, y, w, w * 0.13, 0, 0, 7); X.fill(); };
  const put = (n, x, y, w, o = {}) => { const p = PICS[n], h = w * p.height / p.width; at(x, y, () => X.drawImage(p, -w / 2, o.foot ? -h : -h / 2, w, h), o); };
  /** One of the players, by the middle of the chip, d wide. */
  const chip = (i, x, y, d, o) => at(x, y, () => X.drawImage(stars[i].chip, -d * 0.72, -d * 0.83, d * 1.44, d * 1.5), o);
  /** Father Pint, by the middle of his chip, d wide, halo and all. */
  const father = (x, y, d, o) => at(x, y, () => { const k = d / 328; X.drawImage(PICS["f-pint"], -197 * k, -272 * k, 398 * k, 484 * k); }, o);
  const glow = (x, y, r, c = "255,206,120", a = 0.8) => { const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); };
  const rays = (x, y, T, a = 0.14, n = 14) => { X.save(); X.globalCompositeOperation = "overlay"; X.fillStyle = `rgba(255,214,120,${a * 3})`; for (let i = 0; i < n; i++) { const b = i / n * 2 * PI + T * 0.3; X.beginPath(); X.moveTo(x, y); X.lineTo(x + cos(b) * 1900, y + sin(b) * 1900); X.lineTo(x + cos(b + PI / n) * 1900, y + sin(b + PI / n) * 1900); X.fill(); } X.restore(); };
  /** Where n people stand in a row: gap apart, a little smaller when there are many. */
  const row = (n, wide, most) => { const d = Math.min(most, wide / n), gap = d * 1.06; return [d, (i) => (i - (n - 1) / 2) * gap]; };
  /** The village at night. lit: how many windows have their lamp on. */
  function village(lit) {
    X.drawImage(PICS.village, 0, 0, W, H); X.save(); X.globalCompositeOperation = "screen"; PANES.forEach(([x, y, w, h], i) => { if (i >= lit) return; X.fillStyle = "rgba(255,196,84,.92)"; X.fillRect(x, y, w, h); glow(x + w / 2, y + h / 2, 95, "255,180,80", 0.6); }); X.restore();
    PANES.forEach(([x, y, w, h], i) => { if (i >= lit) return; X.strokeStyle = "rgba(50,26,14,.85)"; X.lineWidth = 2.4; X.beginPath(); X.moveTo(x + w / 2, y); X.lineTo(x + w / 2, y + h); X.moveTo(x, y + h * 0.36); X.lineTo(x + w, y + h * 0.36); X.moveTo(x, y + h * 0.68); X.lineTo(x + w, y + h * 0.68); X.stroke(); });
  }
  /** Everybody in the pew. how(who, n) gives each person { x, up, turn }. */
  function pewful(T, how, wide = 1360) {
    X.drawImage(PICS.chapel, 0, 0, W, H); const [d, gap] = row(pew.length, wide, 250); pew.forEach((who, n) => { const o = how(who, n); chip(who, 800 + gap(n) + (o.x || 0), 660 - d * 0.44 - (o.up || 0), d, { turn: o.turn || 0 }); });
    X.drawImage(PICS.chapel, 0, H * 0.683, W, H * 0.317, 0, H * 0.683, W, H * 0.317);
    return [d, gap];
  }
  const hop = (T, i = 0) => abs(sin(T * BEAT / 2 + (i % 2) * PI / 2));
  const stage = (T, dim = 0.3) => { X.drawImage(PICS.chapel, -400, -330, 2400, 1350); veil(`rgba(28,4,50,${dim})`); };
  /** A gold ring by its middle, w wide. */
  const halo = (x, y, w, o) => at(x, y, () => { const z = Math.max(9, w * 0.075); glow(0, 0, w * 0.75, "255,226,130", 0.4); X.lineWidth = z * 1.5; X.strokeStyle = "#a86c12"; X.beginPath(); X.ellipse(0, z * 0.35, w / 2, w * 0.15, 0, 0, 7); X.stroke(); X.lineWidth = z; X.strokeStyle = "#ffcf4a"; X.beginPath(); X.ellipse(0, 0, w / 2, w * 0.15, 0, 0, 7); X.stroke(); X.lineWidth = z * 0.3; X.strokeStyle = "#fff6cf"; X.beginPath(); X.ellipse(0, -z * 0.15, w / 2, w * 0.15, 0, 0, 7); X.stroke(); }, o);
  const HORN = new Path2D("M-20 16C-54 8 -62 -22 -50 -50C-44 -24 -30 -12 -6 -6Z");
  /** Devil horns for a head d wide. k: how far they are out. */
  const horns = (x, y, d, k = 1, o = {}) => at(x, y, () => { for (const m of [1, -1]) at(0, 0, () => { const s = d / 190 * k; X.scale(s, s); const g = X.createLinearGradient(-50, -50, -10, 16); g.addColorStop(0, "#ff7a5c"); g.addColorStop(0.5, "#e3203c"); g.addColorStop(1, "#8f0d22"); X.fillStyle = g; X.fill(HORN); X.strokeStyle = "#5d0614"; X.lineWidth = 2.5; X.stroke(HORN); }, { sx: m }); }, o);
  return { at, camera, shake, veil, shadow, put, chip, father, glow, rays, row, village, pewful, hop, stage, halo, horns };
}

/* ---------- before the first confession: the music video ---------- */
export function blessMe(X, stars, players = 1) {
  const many = clamp(players, 4, 8), pew = [...Array(many).keys()].slice(1); // at least four, so there is always somebody to sing along; stars[0] does the confessing
  const { at, camera, shake, veil, shadow, put, chip, father, glow, rays, row, village, pewful, hop, stage, halo, horns } = kit(X, stars, pew);
  const pop = (T, a) => (T < a ? 0 : spring((T - a) / 0.22));
  /** Somebody with a halo popping on over their head, or a pair of horns and a pint. k: how far it has popped. */
  const saint = (i, x, y, d, k, o) => { if (k > 0) glow(x, y - d * 0.3, d * 1.1, "255,214,120", 0.55 * k); chip(i, x, y, d, o); if (k > 0) halo(x, y - d * 0.86, d * 0.85 * k); };
  const sinner = (i, x, y, d, k, o) => { if (k > 0) glow(x, y - d * 0.2, d * 1.1, "255,60,60", 0.5 * k); chip(i, x, y, d, o); if (k > 0) { horns(x, y - d * 0.66, d * 0.95, k); put("pint", x + d * 0.62, y + d * 0.24 + (1 - k) * 300, d * 0.4, { turn: -0.12 }); } };

  /** "Truth or sip, truth or sip": Father Pint swings from one to the other. a, b: who gets which. on: when each word is sung. */
  const choice = (a, b, start, on) => (T) => {
    const t = T - start, w = on.findLastIndex((q) => T >= q), side = w < 0 ? 0 : w % 2 ? 1 : -1, u = w < 0 ? 0 : ease((T - on[w]) / 0.16), lean = w < 0 ? 0 : lerp(w ? -side : 0, side, u); camera(800 + lean * 26, 450, 1.03 + t * 0.012); stage(T, 0.2);
    X.save(); X.globalCompositeOperation = "soft-light"; for (const m of [-1, 1]) { X.fillStyle = m < 0 ? `rgba(255,205,70,${side < 0 ? 0.95 : 0.4})` : `rgba(255,20,50,${side > 0 ? 0.95 : 0.4})`; X.beginPath(); X.moveTo(850, -100); X.lineTo(800 + m * 1000, -100); X.lineTo(800 + m * 1000, 1000); X.lineTo(750, 1000); X.fill(); } X.restore();
    const hit = (q) => (T > q ? exp(-(T - q) * 7) * 34 : 0); saint(a, 330, 540 - hit(on[0]) - (on[2] ? hit(on[2]) : 0), 270, pop(T, on[0]), { turn: 0.05 + sin(T * BEAT / 2) * 0.05 }); sinner(b, 1230, 540 - hit(on[1]) - (on[3] ? hit(on[3]) : 0), 270, pop(T, on[1]), { turn: -0.05 - sin(T * BEAT / 2) * 0.05 }); father(800 + lean * 95, 455 - hop(T) * 18, 330, { turn: lean * 0.24 }); };
  function letOut(T) { // "let it out": into the booth, a word in his ear, and there's your halo
    const t = T - 2.12, k = pop(T, 2.5), half = (x, fn) => { X.save(); X.beginPath(); X.moveTo(850, 0); X.lineTo(x ? W + 40 : -40, 0); X.lineTo(x ? W + 40 : -40, H); X.lineTo(750, H); X.clip(); fn(); X.restore(); };
    half(0, () => { X.drawImage(PICS["booth-left"], -120, -330, 1000, 1571); father(440, 480 - exp(-t * 6) * 40, 350, { turn: 0.16 }); }); half(1, () => { X.drawImage(PICS["booth-right"], 720, -330, 1000, 1571); saint(0, 1165, 540 - abs(sin(T * 14)) * 12, 340, k, { turn: -0.16 }); }); X.strokeStyle = "#2b0f45"; X.lineWidth = 26; X.beginPath(); X.moveTo(852, -20); X.lineTo(748, H + 20); X.stroke(); X.strokeStyle = GOLD; X.lineWidth = 9; X.stroke(); }
  function wetLip(T) { // "or wet your lip": down in one, and out come the horns
    const t = T - 2.75, tip = ease(t / 0.35), k = pop(T, 3.4); camera(860, 440, 1.05 + t * 0.03); stage(T, 0.3); glow(860, 430, 620, "255,60,60", 0.15 + 0.25 * k); father(330, 520 - hop(T) * 16, 270, { turn: 0.12 }); chip(1, 900, 500, 390, { turn: 0.16 * tip - 0.16 * k }); if (k) horns(900 - 20, 500 - 390 * 0.66, 360, k); put("pint", lerp(1500, 1120, tip) + k * 60, lerp(700, 480, tip) + k * 120, 200, { turn: -0.9 * tip * (1 - k) }); if (tip > 0.8 && t < 0.75) for (let i = 0; i < 12; i++) { const u = (T * 2.4 + noise(i)) % 1; X.fillStyle = `rgba(255,205,96,${1 - u})`; X.beginPath(); X.arc(1010 - u * 60 + noise(i * 3) * 50, 480 + u * u * 260, 6 + noise(i * 7) * 8, 0, 7); X.fill(); } }
  function round(T) { // "one more round, and let it slip": pints all along the pew, and the last one doesn't stop
    const t = T - 5.2, [d, gap] = row(pew.length, 1000, 190); camera(800, 500, 1.06); X.drawImage(PICS.chapel, 0, 0, W, H); pew.forEach((who, n) => { const a = 5.32 + n * 0.1; chip(who, 900 + gap(n), 660 - d * 0.44 - (T > a ? exp(-(T - a) * 6) * 40 : 0) - hop(T, n) * 14, d, { turn: sin(T * BEAT / 2 + n) * 0.07 }); }); X.drawImage(PICS.chapel, 0, H * 0.683, W, H * 0.317, 0, H * 0.683, W, H * 0.317);
    father(235, 450 - hop(T) * 16, 270, { turn: 0.1 + exp(-((t * 5) % 1) * 5) * 0.14 }); for (let n = pew.length - 1; n >= 0; n--) { const a = 5.32 + (pew.length - 1 - n) * 0.1, u = easeOut((T - a) / 0.4); if (T > a) put("pint", lerp(200, 900 + gap(n) + d * 0.2, u), 655, d * 0.42, { foot: true, turn: (1 - u) * -0.25 }); }
    const s = T - 6.0; if (s > 0) put("pint", lerp(200, 1900, easeIn(s / 0.8) * 0.4 + clamp(s / 0.8) * 0.6), 662, 120, { foot: true, turn: -0.2 }); }
  function swing(T) { // the fiddles: Father Pint rings his own bell
    const a = sin((T - 6.9) * BEAT / 2) * 0.46; camera(800, 450, 1.03); X.drawImage(PICS.village, -160, -350, 2240, 1260); at(800, -345, () => { X.strokeStyle = "#5b3a1c"; X.lineWidth = 16; X.beginPath(); X.moveTo(0, -80); X.lineTo(0, 260); X.stroke(); put("bell", 0, 440, 400); X.strokeStyle = "#d9b36a"; X.lineWidth = 9; X.beginPath(); X.moveTo(0, 620); X.lineTo(0, 740); X.stroke(); father(0, 850, 290, { turn: -a * 0.4 }); }, { turn: a });
    for (const s of [-1, 1]) for (let n = 0; n < 3; n++) { const u = ((T - 6.9) * 1.17 + n / 3) % 1; X.strokeStyle = `rgba(255,224,138,${(1 - u) * 0.8})`; X.lineWidth = 9 * (1 - u) + 2; X.beginPath(); X.arc(800, 100, 260 + u * 330, s > 0 ? -0.4 : PI - 0.4, s > 0 ? 0.4 : PI + 0.4); X.stroke(); } const [d, gap] = row(many, 1450, 150); for (let i = 0; i < many; i++) { const x = 800 + gap(i), y = 815 - hop(T, i) * 40; shadow(x, 880, d * 0.4); chip(i, x, y, d * 0.9, { turn: sin(T * BEAT / 2 + i) * 0.1 }); } }
  /** A jig down the front: halos and horns swap heads on every other beat. */
  function jig(T) {
    const n = Math.floor((T - 9.57) / 0.857), k = spring((T - 9.57 - n * 0.857) / 0.2); camera(800, 460, 1.02 + sin(T * BEAT / 4) * 0.012); X.drawImage(PICS.doors, -80, -45, 1760, 990); rays(800, 330, T, 0.14); const [d, gap] = row(many, 1450, 230); father(800 + sin(T * BEAT / 4) * 190, 320 - hop(T) * 34, 270, { turn: sin(T * BEAT / 2) * 0.13 });
    for (let i = 0; i < many; i++) { const x = 800 + gap(i) + sin(T * BEAT / 2) * 18, y = 680 - hop(T, i) * 44; shadow(x, 680 + d * 0.56, d * 0.42); ((i + n) % 2 ? sinner : saint)(i, x, y, d * 0.86, k, { turn: sin(T * BEAT / 2 + i) * 0.1 }); } }
  /** Everybody in the pew, singing at us, with their pints. */
  const singers = (T, wide) => pewful(T, (who, n) => ({ up: hop(T, n) * 34, turn: sin(T * BEAT / 2 + n) * 0.09 }), wide);
  function sinned(T) { // "Bless me, Father Pint, for I have sinned"
    const t = T - 11.28; camera(800, lerp(520, 470, ease(t / 2)), lerp(1.16, 1.03, ease(t / 2))); singers(T, 960); const up = spring((t - 0.2) / 0.5); X.save(); X.globalCompositeOperation = "screen"; glow(188, 340, 300, "255,214,120", 0.4 * up); X.restore();
    father(188, lerp(900, 372, up) - hop(T) * 16, 170, { turn: 0.07 + sin(T * BEAT / 2) * 0.06 }); chip(0, 1412, lerp(900, 385, up) - hop(T, 1) * 16, 185, { turn: -0.07 - sin(T * BEAT / 2) * 0.06 }); }
  const HEART = new Path2D("M0 30C-60 -8 -34 -50 0 -22C34 -50 60 -8 0 30Z");
  function kissed(T) { // "I kissed the groom"
    const t = T - 15.36, m = T - 16.10, k = easeIn(t / 0.7); camera(800, 450, 1.03); stage(T); rays(800, 430, T, 0.1); const back = m > 0 ? easeOut(m / 0.4) : 0, d = 330;
    at(1040 + back * 60, 480, () => { chip(1, 0, 0, d); put("hat", 14, -d * 0.56, 260, { turn: 0.06 }); if (m > 0) for (const [a, b, q] of [[-62, 30, 0.2], [48, 62, -0.3]]) { X.fillStyle = "rgba(226,20,60,.92)"; at(a, b, () => { X.beginPath(); X.ellipse(-12, 0, 17, 9, 0.35, 0, 7); X.ellipse(12, 0, 17, 9, -0.35, 0, 7); X.fill(); X.beginPath(); X.ellipse(0, 11, 23, 9, 0, 0, 7); X.fill(); X.strokeStyle = "rgba(110,0,24,.8)"; X.lineWidth = 3; X.beginPath(); X.moveTo(-25, 4); X.quadraticCurveTo(0, 9, 25, 4); X.stroke(); }, { turn: q }); } }, { turn: m > 0 ? 0.16 * exp(-m * 3) * cos(m * 18) + 0.08 : 0.03 });
    father(210, 560 - (m > 0 ? exp(-m * 5) * 60 : 0), 230, { turn: 0.1 + (m > 0 ? sin(T * 24) * 0.05 : 0) }); chip(0, lerp(300, 760, k) - back * 160, 500 - sin(clamp(t / 0.7) * PI) * 90, d, { turn: m > 0 ? 0.05 : 0.22 * k }); if (m > 0) for (let i = 0; i < 9; i++) { const u = clamp(m / 0.8), a = -PI / 2 + (i - 4) * 0.36; at(900 + cos(a) * u * 420, 420 + sin(a) * u * 380, () => { X.fillStyle = "#ff3d6e"; X.fill(HEART); }, { sx: 1.1 * (1 - u * 0.4), sy: 1.1 * (1 - u * 0.4), turn: (i - 4) * 0.12 }); } }
  /** A bottle of gin, drawn here. */
  const gin = (x, y, h, o) => at(x, y, () => { const k = h / 400; X.scale(k, k); const g = X.createLinearGradient(-80, 0, 80, 0); g.addColorStop(0, "#1d7a58"); g.addColorStop(0.3, "#8fe6bd"); g.addColorStop(0.5, "#38a87c"); g.addColorStop(1, "#0f4d38"); X.fillStyle = g; X.beginPath(); X.moveTo(-28, -170); X.lineTo(28, -170); X.lineTo(28, -105); X.quadraticCurveTo(82, -80, 82, -30); X.lineTo(82, 180); X.quadraticCurveTo(82, 200, 62, 200); X.lineTo(-62, 200); X.quadraticCurveTo(-82, 200, -82, 180); X.lineTo(-82, -30); X.quadraticCurveTo(-82, -80, -28, -105); X.closePath(); X.fill(); X.fillStyle = "#b98a3a"; X.beginPath(); X.roundRect(-33, -204, 66, 44, 8); X.fill(); X.fillStyle = "#fff6de"; X.beginPath(); X.roundRect(-70, -20, 140, 150, 10); X.fill(); X.strokeStyle = "#a81f38"; X.lineWidth = 6; X.beginPath(); X.roundRect(-60, -10, 120, 130, 6); X.stroke(); X.fillStyle = "#3b0f5c"; X.font = `800 76px "${FACE}", serif`; X.textAlign = "center"; X.textBaseline = "middle"; X.fillText("GIN", 0, 58); X.fillStyle = "rgba(255,255,255,.5)"; X.beginPath(); X.roundRect(-66, -60, 12, 36, 6); X.fill(); }, o);
  function blamed(T) { // "and I blamed the gin"
    const t = T - 16.46; camera(800, 450, 1.03); stage(T, 0.45); X.save(); X.globalCompositeOperation = "screen"; X.fillStyle = "rgba(255,240,190,.3)"; X.beginPath(); X.moveTo(760, -50); X.lineTo(840, -50); X.lineTo(1080, 800); X.lineTo(520, 800); X.fill(); X.restore(); shadow(800, 690, 170); gin(800, lerp(-300, 480, spring(t / 0.25)), 430, { turn: sin(T * 40) * 0.02 }); const j = hop(T) * 14; chip(0, 270, 470 - j, 300, { turn: 0.16 }); father(1320, 480 - j, 290, { turn: -0.14 }); }
  function ate(T) { // "I ate your cake"
    const t = T - 17.30, bite = T > 17.73, m = T - 17.73; camera(800, 450, 1.03); shake(m, 12); stage(T); father(330, 560 - (bite ? exp(-m * 5) * 70 : hop(T) * 12), 260, { turn: 0.08 }); glow(800, 430, 600, "255,150,190", 0.25); shadow(860, 745, 260); put(bite ? "bitten" : "cake", 860, 745, bite ? 540 : 480, { foot: true, sy: bite ? 1 + exp(-m * 8) * sin(m * 30) * 0.08 : 1 }); const u = ease(t / 0.4); chip(0, lerp(1650, bite ? 1290 : 1090, bite ? 1 : u) + (bite ? sin(T * 26) * 6 : 0), 430, 330, { turn: -0.14, sx: bite ? 1 + sin(T * 26) * 0.05 : 1, sy: bite ? 1 - sin(T * 26) * 0.05 : 1 });
    if (bite) for (let i = 0; i < 26; i++) { const a = noise(i) * 2 * PI, v = 300 + noise(i * 3) * 700; X.fillStyle = ["#fff2f5", "#ffb3c7", "#e8b56a"][i % 3]; X.beginPath(); X.arc(1000 + cos(a) * v * m, 400 + sin(a) * v * m + 900 * m * m, 9 + noise(i * 7) * 13, 0, 7); X.fill(); } }
  function broke(T) { // "and I broke your chair"
    const t = T - 18.24, m = T - 18.60, u = clamp(t / 0.36); camera(800, 450, 1.03); shake(m, 26); stage(T); shadow(800, 735, 290); if (m > 0) for (let i = 0; i < 9; i++) { const a = PI + i / 8 * PI, r = easeOut(m / 0.6); X.fillStyle = `rgba(235,220,200,${0.5 * (1 - r)})`; X.beginPath(); X.arc(800 + cos(a) * r * 460, 720 + sin(a) * r * 130, 50 + r * 60, 0, 7); X.fill(); }
    father(1330, 540 - (m > 0 ? exp(-m * 5) * 90 : 0), 250, { turn: -0.08 }); put("chair", 830, 750, 540, { foot: true, sy: m < 0 ? 1 : 1 - exp(-m * 9) * 0.15 }); chip(0, 770, m < 0 ? lerp(-260, 400, easeIn(u)) : 420 - abs(sin(m * 9)) * exp(-m * 4) * 80, 350, { turn: m < 0 ? 0 : 0.14 * sin(m * 14) * exp(-m * 3) }); }
  function undies(T) { // "and I'm wearing me sister's underwear": swinging on the church bell
    const t = T - 19.08; camera(800, 450, 1.03); X.drawImage(PICS.village, -160, -350, 2240, 1260); veil("rgba(20,4,40,.2)"); const a = sin((T - 19.08) * BEAT / 2) * 0.42, ring = T > 19.83; at(800, -245, () => { X.strokeStyle = "#5b3a1c"; X.lineWidth = 16; X.beginPath(); X.moveTo(0, -80); X.lineTo(0, 260); X.stroke(); put("bell", 0, 440, 400); X.strokeStyle = "#d9b36a"; X.lineWidth = 9; X.beginPath(); X.moveTo(0, 620); X.lineTo(0, 720); X.stroke(); chip(0, 0, 850, 290, { turn: -a * 0.3 }); put("bloomers", 0, 708, 350, { turn: -a * 0.3, sy: -1 }); }, { turn: a });
    if (ring) for (const s of [-1, 1]) for (let n = 0; n < 3; n++) { const u = ((T - 19.83) * 1.6 + n / 3) % 1; X.strokeStyle = `rgba(255,224,138,${(1 - u) * 0.8})`; X.lineWidth = 9 * (1 - u) + 2; X.beginPath(); X.arc(800, 200, 260 + u * 330, s > 0 ? -0.4 : PI - 0.4, s > 0 ? 0.4 : PI + 0.4); X.stroke(); father(270, 660 - hop(T) * 20, 250, { turn: 0.1 + sin(T * BEAT / 2) * 0.06 }); }
    }
  function judged(T) { // the fiddles again: he goes down the line. Halo, horns, halo, horns
    const [d, gap] = row(many, 1450, 230), step = 3.4 / many, w = (T - 21.6) / step, n = Math.floor(clamp(w, 0, many - 1)); camera(800, 460, 1.03); stage(T, 0.15); rays(800, 330, T, 0.1); const done = T > 25.1, x = done ? lerp(800 + gap(many - 1), 800, ease((T - 25.1) / 0.4)) : lerp(800 + gap(Math.max(0, n - 1)), 800 + gap(n), n ? ease((w - n) / 0.45) : 1);
    for (let i = 0; i < many; i++) { const a = 21.6 + (i + 0.4) * step, k = pop(T, a), y = 680 - (T > a ? exp(-(T - a) * 6) * 60 : 0) - (done ? hop(T, i) * 40 : 0); shadow(800 + gap(i), 680 + d * 0.56, d * 0.42); (i % 2 ? sinner : saint)(i, 800 + gap(i), y, d * 0.86, k, { turn: done ? sin(T * BEAT / 2 + i) * 0.1 : 0 }); } father(x, 300 - hop(T) * 26 + (done ? 0 : exp(-(((w % 1) + 1 - 0.4) % 1) * 6) * 46), 260, { turn: sin(T * BEAT / 2) * 0.08 }); }
  function cheers(T) { // "Cheers, Father!"
    const t = T - 26.6, clink = T - 27.1; camera(800, 470, 1.03 + t * 0.012); shake(clink, 12); singers(T); father(800, 250 - hop(T) * 22, 225, { turn: sin(T * BEAT / 2) * 0.06 }); const [d, gap] = row(pew.length + 1, 1300, 215); [...pew, 0].forEach((_, i) => { const up = spring((t - 0.05) / 0.4), x = 800 + gap(i) * lerp(1.1, 0.92, clink > 0 ? 1 : ease((t - 0.3) / 0.2)); put("pint", x, lerp(1100, 665, up) - (i % 2) * 26, d * 0.62, { turn: (i - pew.length / 2) * -0.05 + (clink > 0 ? exp(-clink * 5) * sin(clink * 26) * 0.12 : 0) }); });
    if (clink > 0) for (let i = 0; i < 30; i++) { const a = -PI * noise(i), v = 300 + noise(i * 3) * 700; X.fillStyle = `rgba(255,248,225,${clamp(1.1 - clink)})`; X.beginPath(); X.arc(800 + (noise(i * 9) - 0.5) * 1100 + cos(a) * v * clink * 0.4, 520 + sin(a) * v * clink + 800 * clink * clink, 6 + noise(i * 7) * 12, 0, 7); X.fill(); } }
  function title(T) { // the last big chord
    const t = T - 28.3; X.drawImage(PICS.doors, -160, -90, 1920, 1080); veil("rgba(36,8,62,.62)"); rays(800, 420, T, 0.13); glow(800, 420, 640, "255,190,90", 0.3); shake(t - 0.13, 16); const [d, gap] = row(many + 1, 1500, 190); for (let i = 0; i <= many; i++) { const x = 800 + gap(i), y = 800 - hop(T, i) * 34, o = { turn: sin(T * BEAT / 2 + i) * 0.1 }; if (i === many >> 1) father(x, y - 10, d * 0.84, o); else chip(i > many >> 1 ? i - 1 : i, x, y, d * 0.92, o); }
    const z = t < 0.14 ? lerp(2.2, 1, easeIn(t / 0.14)) : 1 + exp(-(t - 0.14) * 7) * sin((t - 0.14) * 30) * 0.05; put("truth-or-sip", 800, 325, 690, { sx: z, sy: z }); }

  return reel(X, [[0, choice(0, 1, 0, [0.3, 0.86, 1.3, 1.75])], [2.12, letOut], [2.75, wetLip], [3.85, choice(2, 3, 3.85, [3.95, 4.3, 4.7, 5.0])], [5.2, round], [6.9, swing], [9.57, jig], [12.5, sinned], [15.36, kissed], [16.46, blamed], [17.3, ate], [18.24, broke], [19.08, undies], [21.5, judged], [26.6, cheers], [28.3, title]], LEN);
}

/* ---------- for the winner: too much halo ---------- */
export function tooMuchHalo(X, stars, winners = 1, losers = 0) {
  const best = [...Array(winners).keys()], rest = [...Array(losers).keys()].map((i) => i + winners);
  const { at, camera, shake, veil, shadow, put, chip, father, glow, rays, row, village, pewful, hop, stage, halo, horns } = kit(X, stars, rest);
  /** Whoever won, side by side when they tied, in about the space of one chip d wide. Returns how wide that is. */
  const span = (d) => (winners > 1 ? d * Math.min(2.4, 0.72 * winners + 0.1) : d);
  const champs = (x, y, d, o) => at(x, y, () => { const w = span(d), e = winners > 1 ? w / (winners * 0.96) : d; best.forEach((i, n) => chip(i, (n - (winners - 1) / 2) * e, 0, e)); }, o);
  const one = winners < 2, HEAD = 0.8; // how far over the middle of the chip a halo floats
  const sinners = (T, how = () => ({})) => rest.length ? pewful(T, how) : (X.drawImage(PICS.chapel, 0, 0, W, H), [200, () => 0]);

  function award(T) { // the chorus: here's your halo. And a bigger one. And a bigger one
    const pops = [0.35, 1.0, 1.86], n = pops.filter((a) => T >= a).length, last = pops[n - 1] ?? 0, size = n ? lerp([0, 0.62, 0.95][n - 1], [0.62, 0.95, 1.5][n - 1], spring((T - last) / 0.22)) : 0, kick = n ? exp(-(T - last) * 7) : 0; camera(800, 455, 1.03 + T * 0.015 + kick * 0.03); stage(T, 0.2); rays(1000, 420, T, 0.13 * n / 3); glow(1000, 380, 560, "255,214,120", 0.12 + n * 0.12);
    father(400, 520 - hop(T) * 26, 330, { turn: 0.05 + sin(T * BEAT / 2) * 0.08 }); const y = 540 - hop(T, 1) * 26 + kick * 14; champs(1000, y, 340, { turn: sin(T * BEAT / 2) * 0.05 }); if (n) halo(1000, y - 340 * HEAD, 340 * size * (one ? 1 : 1.35), { turn: sin(T * 3) * 0.03 }); }
  function rise(T) { // up they go, and the others grab on
    const t = T - 2.7, up = ease(t / 4), y = lerp(430, -110, easeIn(up) * 0.5 + up * 0.5) + sin(T * 5) * 8, d = 230, hang = rest.slice(0, 2), jump = (n) => clamp((T - 3.7 - n * 0.4286) / 0.35); camera(800, 455, 1.03); shake(T - 6.45, 18);
    const [e, gap] = sinners(T, (who, n) => ({ up: hop(T, n) * 34 + (hang.includes(who) && jump(n) > 0 ? -600 : 0), turn: sin(T * BEAT / 2 + n) * 0.09 })); rays(800, y, T, 0.12); glow(800, y, 460, "255,226,140", 0.4); father(188, 390 - hop(T) * 24, 165, { turn: sin(T * BEAT / 2) * 0.1 });
    let below = y + d * 0.98; hang.forEach((who, n) => { const j = jump(n), off = clamp((T - 6.45) / 0.5); if (j <= 0) return; const x = lerp(800 + gap(n), 800 + sin(T * 4 + n * 0.9) * 26 * (n + 1), ease(j)), z = lerp(660 - e * 0.44, below, ease(j)) - sin(j * PI) * 60 + off * off * 700; chip(who, x, z, 165, { turn: sin(T * 4 + n) * 0.16 + off * (n ? 2 : -2) }); horns(x, z - 165 * 0.62, 150); below += 158; });
    champs(800, y, d, { turn: sin(T * 6) * 0.07 }); halo(800, y - d * HEAD, d * lerp(1.5, 2.1, up) * (one ? 1 : 1.3)); }
  function over(T) { // the fiddles: out through the roof, and everybody dances underneath
    const t = T - 6.86, out = easeOut(t / 1.2), x = lerp(985, 1130, out) + sin(t * BEAT / 4) * 70 * out, y = lerp(430, 250, out) - hop(T) * 24; camera(800, 450, 1.02 + t * 0.012); shake(t, 20); village(Math.floor(t * 4)); if (t < 0.9) for (let i = 0; i < 22; i++) { const a = -PI * noise(i * 3), v = 300 + noise(i) * 600; X.save(); X.translate(985 + cos(a) * v * t, 430 + sin(a) * v * t + 900 * t * t); X.rotate(t * 9 + i); X.fillStyle = ["#5b4a52", "#3f343c", "#7a6456"][i % 3]; X.fillRect(-15, -9, 30, 18); X.restore(); }
    X.fillStyle = "#170a22"; X.beginPath(); for (let i = 0; i < 12; i++) { const a = i / 12 * 2 * PI, q = i % 2 ? 26 : 46; X.lineTo(985 + cos(a) * q * 1.2, 436 + sin(a) * q * 0.62); } X.fill();
    father(300, 720 - hop(T) * 36, 175, { turn: sin(T * BEAT / 2) * 0.12 }); const [d, gap] = row(Math.max(1, rest.length), 880, 145); rest.forEach((who, n) => { const a = 930 + gap(n), b = 775 - hop(T, n) * 40; shadow(a, 775 + d * 0.55, d * 0.42); chip(who, a, b, d * 0.95, { turn: sin(T * BEAT / 2 + n) * 0.1 }); horns(a, b - d * 0.6, d * 0.85); }); glow(x, y, 330, "255,226,140", 0.55); champs(x, y, 150, { turn: sin(T * BEAT / 2) * 0.12 }); halo(x, y - 150 * HEAD, 310 * (one ? 1 : 1.35), { turn: sin(T * 3) * 0.05 }); }
  const sky = () => { X.fillStyle = "#1c1250"; X.fillRect(-200, -200, 2000, 1300); X.drawImage(PICS.village, 0, 0, 760, 330, 0, -120, 2350, 1020); };
  function sip(T) { // by the moon: just the one. That's a sip, so that's the end of the halo
    const t = T - 10.4, gone = T - 12.99, x = 940, y = 510 - (gone < 0 ? hop(T) * 24 : 0), tip = ease((T - 12.0) / 0.35), come = ease(t / 1.4); camera(800, 450, 1.02 + t * 0.018); shake(gone, 14); sky(); if (gone < 0) glow(x, y - 100, 620, "255,226,140", 0.45); champs(x, y, 330, { turn: gone < 0 ? sin(T * BEAT / 2) * 0.07 * (1 - tip) + 0.14 * tip : 0 });
    put("pint", lerp(1750, 1300, come) + (span(330) - 330) / 3 - tip * 130 + Math.max(0, gone) * 200, 560 + sin(T * 3) * 20 - tip * 60 + Math.max(0, gone) ** 2 * 1800, 170, { turn: 0.1 - tip * 1.0 });
    if (gone < 0) halo(x, y - 330 * HEAD, 560 * (one ? 1 : 1.45), { turn: sin(T * 3) * 0.03 + tip * sin(T * 70) * 0.05 }); else for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI, q = 280 + easeOut(gone / 0.5) * 380; X.fillStyle = `rgba(255,${200 + i * 3},90,${clamp(1.2 - gone * 2)})`; X.beginPath(); X.arc(x + cos(a) * q, y - 264 + sin(a) * q * 0.55, 20 * (1 - gone), 0, 7); X.fill(); } }
  function drop(T) { // and down again
    const t = T - 13.6; sky(); X.strokeStyle = "rgba(255,255,255,.35)"; X.lineWidth = 6; for (let i = 0; i < 26; i++) { const x = noise(i) * W, y = ((noise(i * 5) * 1300 - T * 3400) % 1300 + 1300) % 1300 - 200; X.beginPath(); X.moveTo(x, y); X.lineTo(x, y + 170); X.stroke(); } champs(lerp(940, 800, ease(t / 0.5)) + sin(T * 40) * 8, lerp(510, 450, ease(t / 0.8)), 330, { turn: t * 7 }); }
  function crash(T) { // the last good chair. Here come the horns
    const m = T - 14.71, sprout = spring((T - 15.56) / 0.25), y = m < 0 ? lerp(-260, 420, clamp((T - 14.59) / 0.12)) : 420 - abs(sin(m * 9)) * exp(-m * 4) * 80; camera(800, 450, 1.03 + clamp(m) * 0.03); shake(m, 30); stage(T); if (m > 0 && m < 0.8) for (let i = 0; i < 9; i++) { const a = PI + i / 8 * PI, q = easeOut(m / 0.6); X.fillStyle = `rgba(235,220,200,${0.5 * (1 - q)})`; X.beginPath(); X.arc(800 + cos(a) * q * 460, 720 + sin(a) * q * 130, 50 + q * 60, 0, 7); X.fill(); }
    shadow(800, 735, 290); put("chair", 830, 750, 540, { foot: true, sy: m < 0 ? 1 : 1 - exp(-m * 9) * 0.15 }); champs(770, y, 330, { turn: m < 0 ? 0 : 0.14 * sin(m * 14) * exp(-m * 3) }); if (T > 15.56) horns(770, y - 330 * 0.66, 300, sprout); father(1330, 500 - (m > 0 ? exp(-m * 5) * 90 : 0), 270, { turn: -0.08 }); put("pint", 1130, 580, 110, { turn: -0.08 }); }
  function finale(T) { // "Cheers, Father!"
    const t = T - 16.29, clink = T - 16.9; X.drawImage(PICS.doors, -160, -90, 1920, 1080); veil("rgba(36,8,62,.62)"); rays(800, 380, T, 0.13); glow(800, 380, 640, "255,190,90", 0.3); shake(t - 0.13, 16); shake(clink, 10); const all = [...best, ...rest], [d, gap] = row(all.length + 1, 1480, 200), z = t < 0.14 ? lerp(2.2, 1, easeIn(t / 0.14)) : 1 + exp(-(t - 0.14) * 7) * sin((t - 0.14) * 30) * 0.05; put("truth-or-sip", 800, 300, 630, { sx: z, sy: z });
    const place = (n) => [800 + gap(n), 725 - hop(T, n) * 30]; all.forEach((who, n) => { const [x, y] = place(n); chip(who, x, y, d * 0.9, { turn: sin(T * BEAT / 2 + n) * 0.08 }); horns(x, y - d * 0.58, d * 0.8); }); const [fx, fy] = place(all.length); father(fx, fy, d * 0.8);
    const up = spring((T - 16.45) / 0.35); if (T > 16.45) for (let n = 0; n <= all.length; n++) put("pint", 800 + gap(n) + d * 0.36, lerp(1050, 790, up), d * 0.36, { turn: 0.1 + (clink > 0 ? exp(-clink * 5) * sin(clink * 26) * 0.16 : 0) }); if (clink > 0) for (let i = 0; i < 24; i++) { const a = -PI * noise(i), v = 300 + noise(i * 3) * 600; X.fillStyle = `rgba(255,248,225,${clamp(1.1 - clink)})`; X.beginPath(); X.arc(800 + (noise(i * 9) - 0.5) * 1200 + cos(a) * v * clink * 0.4, 720 + sin(a) * v * clink + 800 * clink * clink, 6 + noise(i * 7) * 11, 0, 7); X.fill(); } }
  return reel(X, [[0, award], [2.7, rise], [6.86, over], [10.4, sip], [13.6, drop], [14.59, crash], [16.29, finale]], WLEN);
}
