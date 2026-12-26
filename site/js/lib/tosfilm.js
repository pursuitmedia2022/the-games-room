// Truth or Sip's two films. The intro is short, and nobody talks (Kevin 2026-12-26: "the videos being shorter using the chorus with no words"): the first player whispers a confession to Father Pint, whose eyes
// get wider and wider. His halo pops off, he downs a whole pint, and the pub goes wild, to the chorus of Bless Me, Father Pint.
// The winner's film, "Too Much Halo" (his pick of three, then "more music and fun"), is at the bottom. The people are the chips of whoever is playing.
// lib/film.js plays them. Each has one soundtrack, cut from the song (tools/sounds/shortintros.py and confessionfilm.py). The pictures come from tools/confession/filmpack.py.
// TO CHANGE ONE: edit the scenes, then film the slow TVs' copy again (tools/confession/film.mjs).
import { castOf } from "./film.js";

const W = 1600, H = 900, LEN = 12, WLEN = 20.4, POP = 2.7, C = 3.6, NAME = C + 3.75; // POP: his halo goes. C: the chorus. NAME: the logo
/** Only the one who confesses pulls faces. */
export const FACES = (i) => (i ? [] : ["flat", "sly"]);
const DIR = "/brand/confession/film/", FACE = "Grenze", PICS = {}; let loading = null;
const FILES = [...["chapel", "village", "doors", "booth-left", "booth-right", "f-pint", "f-wide1", "f-wide2", "f-wide3", "f-shock", "f-sly", "f-halo", "pint", "chair"].map((n) => `${DIR}${n}.webp`), "/brand/hubs/games/truth-or-sip.webp"];
const pic = (src) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[src.split("/").pop().split(".")[0]] = i; done(true); }; i.onerror = () => done(false); i.src = src; });
const load = () => (loading ||= Promise.all([...FILES.map(pic), Promise.resolve(document.fonts?.load(`800 60px "${FACE}"`)).catch(() => null)])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));

export const SONG_FILM = { label: "The Truth or Sip intro film", song: "confess", length: LEN, video: DIR + "intro.mp4", busy: 6.2, load,
  make: async (ctx, players) => blessMe(ctx, await castOf(players, FACES)) };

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
  const chip = (i, x, y, d, o) => at(x, y, () => X.drawImage((o?.mood && stars[i][o.mood]) || stars[i].chip, -d * 0.72, -d * 0.83, d * 1.44, d * 1.5), o);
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

/* ---------- before the first confession: nobody says a word out loud ---------- */
export function blessMe(X, stars) {
  const all = [...stars.keys()], many = all.length; // stars[0] does the confessing
  const { at, camera, shake, veil, shadow, put, chip, father, glow, rays, row, hop, stage, horns } = kit(X, stars, []);
  /** Father Pint with another face, and without his halo: wide1 to wide3, shock or sly. halo: he still has it. */
  const pint = (mood, x, y, d, o = {}) => at(x, y, () => { const k = d / 328; X.drawImage(PICS["f-" + mood], -197 * k, -272 * k, 398 * k, 484 * k); if (o.halo) ring(0, 0, d); }, o);
  const ring = (x, y, d, o) => at(x, y, () => { const k = d / 328; X.drawImage(PICS["f-halo"], -197 * k, -272 * k, 398 * k, 116 * k); }, o);
  /** The glass with nothing left in it but a bit of froth, h tall. */
  const empty = (x, y, h, o) => at(x, y, () => { const a = h * 0.29, b = h * 0.21, shape = () => { X.beginPath(); X.moveTo(-a, -h / 2); X.lineTo(-b, h / 2); X.lineTo(b, h / 2); X.lineTo(a, -h / 2); }; shape(); X.closePath(); X.fillStyle = "rgba(214,228,250,.26)"; X.fill(); X.fillStyle = "rgba(255,248,228,.9)"; X.beginPath(); X.moveTo(-b * 1.09, h * 0.36); X.lineTo(-b, h / 2); X.lineTo(b, h / 2); X.lineTo(b * 1.09, h * 0.36); X.fill(); X.lineJoin = "round"; X.lineWidth = 9; X.strokeStyle = "rgba(240,247,255,.9)"; shape(); X.stroke(); X.beginPath(); X.ellipse(0, -h / 2, a, a * 0.2, 0, 0, 7); X.lineWidth = 6; X.stroke(); X.lineWidth = 12; X.strokeStyle = "rgba(255,255,255,.55)"; X.beginPath(); X.moveTo(-a * 0.66, -h * 0.36); X.lineTo(-b * 0.7, h * 0.26); X.stroke(); }, o);
  const GASPS = [0.75, 1.4, 2.05]; // each thing he hears is worse than the last

  function whisper(T) { // in the booth: psst, and his eyes get wider and wider
    const n = GASPS.filter((a) => T >= a).length, last = GASPS[n - 1] ?? -9, jolt = exp(-(T - last) * 8), into = ease(T / POP), half = (right, fn) => { X.save(); X.beginPath(); X.moveTo(850, 0); X.lineTo(right ? W + 400 : -400, 0); X.lineTo(right ? W + 400 : -400, H); X.lineTo(750, H); X.clip(); fn(); X.restore(); };
    camera(lerp(800, 640, into), lerp(450, 470, into), lerp(1, 1.28, into));
    half(0, () => { X.drawImage(PICS["booth-left"], -120, -330, 1000, 1571); const o = { turn: 0.1 - jolt * 0.06, halo: true }; if (n) pint(`wide${n}`, 470, 500 - jolt * 26, 380, o); else father(470, 500, 380, { turn: 0.12 }); });
    half(1, () => { X.drawImage(PICS["booth-right"], 720, -330, 1000, 1571); const talks = sin(T * 23) > -0.2 && T < POP - 0.15; chip(0, 1120 + sin(T * 11) * 5, 540 + sin(T * 7) * 5, 350, { turn: -0.2, mood: talks ? "" : "flat" }); });
    X.strokeStyle = "#2b0f45"; X.lineWidth = 26; X.beginPath(); X.moveTo(852, -20); X.lineTo(748, H + 20); X.stroke(); X.strokeStyle = GOLD; X.lineWidth = 9; X.stroke();
    if (T < POP - 0.15) for (let i = 0; i < 3; i++) { const u = (T * 1.5 + i / 3) % 1; X.strokeStyle = `rgba(255,236,190,${sin(u * PI) * 0.85})`; X.lineWidth = 7; X.lineCap = "round"; X.beginPath(); X.arc(930, 560, 60 + u * 150, PI * 0.86, PI * 1.12); X.stroke(); } // whisper, whisper
  }
  function pops(T) { // that was the worst one. There goes his halo
    const t = T - POP; camera(560, 440, 1.7); shake(t, 18); X.drawImage(PICS["booth-left"], -60, -560, 1240, 1948); pint("shock", 520, 520 - exp(-t * 6) * 34, 380, { turn: sin(t * 40) * 0.05 * exp(-t * 3), sy: 1 + exp(-t * 9) * 0.12 }); glow(530, 260, 260, "255,226,130", 0.5 * exp(-t * 4));
    ring(520 + t * 240, 520 - 1150 * t + 1050 * t * t, 380, { turn: t * 7 });
  }
  function down(T) { // "Truth or sip, truth or sip": he needs a drink
    const t = T - C, tip = ease((t - 0.1) / 0.35), done = t - 1.55, d = 400; camera(800, 450, 1.05 + t * 0.03); stage(T, 0.35); rays(800, 430, T, 0.12); glow(800, 430, 620, "255,190,80", 0.3);
    pint(done > 0 ? "sly" : tip > 0.6 ? "wide1" : "wide3", 760, 500 - (done > 0 ? exp(-done * 7) * 46 : abs(sin(t * 15)) * 9 * tip), d, { turn: done > 0 ? sin(T * BEAT / 2) * 0.1 : -0.14 * tip });
    if (done < 0) { put("pint", lerp(1500, 965, tip), lerp(720, 520, tip) + sin(t * 15) * 5, 250, { turn: -1.15 * tip - clamp(t - 0.4) * 0.55 }); if (tip > 0.9) for (let i = 0; i < 16; i++) { const u = (T * 2.4 + noise(i)) % 1; X.fillStyle = i % 3 ? `rgba(255,196,80,${1 - u})` : `rgba(255,250,232,${1 - u})`; X.beginPath(); X.arc(850 + noise(i * 3) * 60 - u * 40, 600 + u * u * 330, 7 + noise(i * 7) * 11, 0, 7); X.fill(); } }
    else empty(1000 + done * 1500, 480 - 900 * done + 1700 * done * done, 380, { turn: done * 15 }); // over the shoulder
  }
  /** Everybody dancing: two rows, with Father Pint in the middle. */
  function mob(T, y, k = 1) {
    const back = all.slice(4), [d, gap] = row(4, 1180, 220 * k); back.forEach((i, n) => { const x = 800 + (n - (back.length - 1) / 2) * 330; chip(i, x, y - 190 * k - hop(T, n) * 50, d * 0.86, { turn: sin(T * BEAT / 2 + n) * 0.14 }); });
    [1, 0, 2, 3].forEach((i, n) => { const x = 800 + (n - 1.5) * 330 + (n > 1 ? 60 : -60), yy = y - hop(T, n + 1) * 60, o = { turn: sin(T * BEAT / 2 + n) * 0.14, mood: i ? "" : "sly" }; shadow(x, y + d * 0.56, d * 0.42); chip(i, x, yy, d, o); put("pint", x + d * 0.52, yy + d * 0.12 - hop(T, n) * 20, d * 0.4, { turn: 0.1 + sin(T * BEAT + n) * 0.14 }); });
  }
  function wild(T) { // "Let it out, or wet your lip": the whole pub
    const t = T - C - 2.1; camera(800, 470, lerp(1.3, 1.04, easeOut(t / 0.5))); shake(t, 20); X.drawImage(PICS.doors, -80, -45, 1760, 990); rays(800, 330, T, 0.16); mob(T, 660); const x = 800 + sin(T * BEAT / 2) * 60, y = 560 - hop(T) * 90; pint("sly", x, y, 270, { turn: sin(T * BEAT / 2) * 0.2 }); horns(x, y - 270 * 0.62, 250, spring(t / 0.3));
    for (let i = 0; i < 34; i++) { const u = (T * (0.5 + noise(i) * 0.5) + noise(i * 7)) % 1, a = -PI * (0.1 + 0.8 * noise(i * 3)); X.fillStyle = i % 3 ? "rgba(255,196,80,.9)" : "rgba(255,250,232,.9)"; X.beginPath(); X.arc(800 + cos(a) * u * 1000, 700 + sin(a) * u * 900 + u * u * 700, 5 + noise(i * 5) * 9, 0, 7); X.fill(); }
  }
  function title(T) { // "Truth or sip!"
    const t = T - NAME; X.drawImage(PICS.doors, -160, -90, 1920, 1080); veil("rgba(36,8,62,.58)"); rays(800, 420, T, 0.13); glow(800, 420, 640, "255,190,90", 0.3); shake(t - 0.13, 16); const [d, gap] = row(many + 1, 1500, 190);
    for (let i = 0; i <= many; i++) { const x = 800 + gap(i), y = 800 - hop(T, i) * 34, o = { turn: sin(T * BEAT / 2 + i) * 0.1 }; if (i === 4) { pint("sly", x, y - 10, d * 0.84, o); horns(x, y - 10 - d * 0.52, d * 0.8); } else chip(i === 3 ? 0 : i > 4 ? i - 1 : i + 1, x, y, d * 0.92, { ...o, mood: i === 3 ? "sly" : "" }); }
    const z = t < 0.14 ? lerp(2.2, 1, easeIn(t / 0.14)) : 1 + exp(-(t - 0.14) * 7) * sin((t - 0.14) * 30) * 0.05; put("truth-or-sip", 800, 325, 690, { sx: z, sy: z });
  }

  return reel(X, [[0, whisper], [POP, pops], [C, down], [C + 2.1, wild], [NAME, title]], LEN);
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
