// The two films of Sum of the Gods. BORED_FILM, before the first game, is short and has no words (Kevin 2026-12-26: "I think the intros all got a bit hectic", "just have the gates of olympus opening....
// zeus on his throne... you dare to challenge me", "No talking.... lets just do some facial expressions", "zeus could be shocked some mortals are there"): the gates open, Zeus is asleep, he wakes up
// and gets the shock of his life, the players stand there, he dares them, and the chorus of the theme song sings the name. powerFilm(winners), for whoever won ("Can the winner take the
// thunderbolt from Zeus and have lightning/power?", "just needs the chorus and 5-10 seconds of this happening.... zeus looking defeated and sad"): they pull it off his cloud while he is asleep.
// lib/film.js plays them; the effects and the song are one soundtrack each (tools/sounds/godsfilm.py), the pictures come from tools/gods-maths/filmpack.py.
// TO CHANGE A FILM: edit the scenes, then film the slow TVs' copy again (tools/gods-maths/film.mjs).
import { castOf } from "./film.js";

const W = 1600, H = 900, FACE = "Caesar Dressing", G = "/brand/gods/", F = G + "film/", PICS = {}; let loading = null;
/** The intro. DOZE: Zeus, asleep. SHOCK: he isn't any more, and the chorus starts. FOLK: what he saw. DARE: he thinks about it. NAME: the logo. */
export const DOZE = 2.5, SHOCK = 4.4, FOLK = 5.85, DARE = 7.15, NAME = 8.95, LEN = 11.6;
const FILES = [...["bolt", "doors", "olympus", "hall", "cloud0", "cloud1", "cloud2", "cloud3"], ...Array.from({ length: 24 }, (_, i) => `z${i}`), ...Array.from({ length: 16 }, (_, i) => `r${i}`)].map((n) => [n, F]).concat([["sum-of-the-gods", "/brand/games/"]]);
const pic = ([n, dir]) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n] = i; done(true); }; i.onerror = () => done(false); i.src = `${dir}${n}.webp`; });
// The gates are a real film (doors.mp4, from filmpack.py), drawn like any other picture.
let doors = null;
/** Fetched in one piece, because a video that is still arriving can stop in the middle. */
const loadDoors = async () => {
  doors = Object.assign(document.createElement("video"), { muted: true, playsInline: true, preload: "auto" });
  const ready = new Promise((done) => { doors.onloadeddata = doors.onerror = done; });
  const get = fetch(F + "doors.mp4").then((r) => (r.ok ? r.blob() : null)).then((b) => { if (b) doors.src = URL.createObjectURL(b); return b && ready; }).catch(() => null);
  await Promise.race([get, new Promise((done) => setTimeout(done, 4000))]);
};
/** Keeps the gates in step with the film. */
function keepUp(T) {
  if (!doors?.duration || doors.dataset.still) return;
  if (T >= DOZE) { if (!doors.paused) doors.pause(); return; }
  if (abs(T - doors.currentTime) > 0.4 && !doors.seeking) doors.currentTime = T;
  if (doors.paused && T > 0) doors.play().catch(() => {});
}
/** For filming the film (tools/gods-maths/film.mjs): puts the gates exactly at T and leaves them there. */
export async function doorsAt(T) {
  doors.dataset.still = "1"; if (T >= DOZE) return;
  if (abs(doors.currentTime - T - 0.01) > 0.005) await new Promise((done) => { doors.onseeked = () => requestAnimationFrame(() => requestAnimationFrame(done)); doors.currentTime = T + 0.01; }); // two more goes, so that the new picture is really there
}
/** Fetch everything both films need, while people are still in the lobby. */
const load = () => (loading ||= Promise.all([...FILES.map(pic), Promise.resolve(document.fonts?.load(`60px "${FACE}"`)).catch(() => null)])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));

export const BORED_FILM = { label: "The Sum of the Gods intro film", song: "boredgods", length: LEN, video: F + "intro.mp4", busy: FOLK + 0.6, load, stop: () => doors?.pause(),
  make: async (ctx, players) => { if (!doors) await loadDoors(); else if (!doors.dataset.still) doors.currentTime = 0; const draw = intro(ctx, await castOf(players)); return (T) => { keepUp(T); draw(T); }; } };
/** The winner's film. winners = everybody tied at the top; nobody = the slow TVs' copy, which stars a stand-in. */
export const powerFilm = (winners, players = []) => ({ label: "The winner's film", song: "thunderbolt", length: WIN, video: F + "win.mp4", busy: STRIKE + 0.7, load,
  make: async (ctx) => power(ctx, await castOf([...winners, ...players.filter((p) => !winners.includes(p))]), Math.max(1, winners.length)) });

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const { sin, cos, abs, PI, exp } = Math;
/* ---------- what both films draw with ---------- */
function kit(X, stars) {
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  /** Look at x, y from nearer, never past the edge of the picture. */
  const camera = (x, y, zoom) => { zoom = Math.max(1, zoom); y = clamp(y, H / 2 / zoom, H - H / 2 / zoom); x = clamp(x, W / 2 / zoom, W - W / 2 / zoom); X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); };
  const shake = (t, much = 16) => { if (t >= 0 && t < 0.45) { const k = much * (1 - t / 0.45); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const shadow = (x, y, w, a = 0.35) => { X.fillStyle = `rgba(20,24,70,${a})`; X.beginPath(); X.ellipse(x, y, w, w * 0.16, 0, 0, 7); X.fill(); };
  /** One of the players as themselves. x, y = the middle of the chip, d = how wide it is. */
  const chip = (i, x, y, d, o) => at(x, y, () => X.drawImage(stars[i].chip, -d * 0.72, -d * 0.83, d * 1.44, d * 1.5), o);
  /** A god, the same way. */
  const god = (n, x, y, d, o) => { const p = PICS[n], k = d / 0.458, h = k * p.height / p.width; at(x, y, () => X.drawImage(p, -k / 2, -h * 0.655, k, h), o); };
  /** A picture by its middle, h tall. foot: x, y is the middle of its bottom edge instead. */
  const put = (n, x, y, h, o = {}) => { const p = PICS[n], w = h * p.width / p.height; at(x, y, () => X.drawImage(p, -w / 2, o.foot ? -h : -h / 2, w, h), o); };
  /** A painting that fills the screen, with a bit over at the edges for when the camera shakes. */
  const scene = (n) => X.drawImage(PICS[n], -32, -18, W + 64, H + 36);
  const glow = (x, y, r, c = "255,232,170", a = 0.8) => { const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); };
  const rays = (x, y, T, a = 0.14, n = 14, c = "255,240,190") => { X.fillStyle = `rgba(${c},${a})`; for (let i = 0; i < n; i++) { const b = i / n * 2 * PI + T * 0.16; X.beginPath(); X.moveTo(x, y); X.lineTo(x + cos(b) * 1900, y + sin(b) * 1900); X.lineTo(x + cos(b + PI / n) * 1900, y + sin(b + PI / n) * 1900); X.fill(); } };
  const tint = (c) => { X.fillStyle = c; X.fillRect(-900, -600, W + 1800, H + 1200); };
  const cloud = (k, x, y, w, a = 1, o) => { const p = PICS[`cloud${k % 4}`], h = w * p.height / p.width; X.globalAlpha = clamp(a); at(x, y, () => X.drawImage(p, -w / 2, -h / 2, w, h), o); X.globalAlpha = 1; };
  /** The start and end of every film: the picture is cleared, and the last half second fades to felt green. */
  const reel = (scenes, length) => (T) => { const q = X.canvas.width / W, [from, fn] = scenes.findLast(([a]) => T >= a) || scenes[0]; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#fbeed6"; X.fillRect(0, 0, W, H); X.save(); fn(T, T - from); X.restore(); const out = clamp((T - length + 0.5) / 0.45); if (out) { X.fillStyle = `rgba(16,66,48,${out})`; X.fillRect(0, 0, W, H); } };
  return { at, camera, shake, shadow, chip, god, put, scene, glow, rays, tint, cloud, reel };
}
/** Up and down in time with the song, 0 to 1. */
const beat = (s, lag = 0) => abs(sin((s - lag) * PI / 0.96));
/** Zeus on his throne, in the painting's own places. */
const SEAT = [800, 352, 196];

/* ---------- before the game: Zeus gets a shock ---------- */
export function intro(X, stars) {
  const { at, camera, shadow, chip, god, put, scene, glow, rays, tint, reel } = kit(X, stars);
  /** Zeus on his throne with one of his 24 faces (tools/gods-maths/zeusface.py): 0 to 3 asleep and breathing, 4 to 6 one eye opens, 7 to 10 the shock, 12 staring, 13 to 18 a glare, 23 "you dare?" */
  const zeus = (face, { up = 0, d = SEAT[2], turn = 0 } = {}) => god(`z${Math.round(clamp(face, 0, 23))}`, SEAT[0], SEAT[1] - up, d, { turn });
  function gates(T) { if (doors?.readyState > 1) X.drawImage(doors, 0, 0, W, H); else scene("doors"); tint(`rgba(255,250,232,${ease((T - DOZE + 0.4) / 0.4)})`); }
  function doze(T) { // a slow push in. The light from the gates finds him, and one eye opens
    const t = T - DOZE, wake = t - 1.35; camera(800, 340, lerp(1.25, 1.75, ease(t / 1.9))); scene("hall"); zeus(wake > 0 ? 4 + wake / 0.4 * 2.4 : 1.5 - cos(t * 3.4) * 1.5, { up: wake > 0 ? 0 : -4 + sin(t * 3.4 - 1.5) * 4, turn: wake > 0 ? lerp(0.12, 0, ease(wake / 0.3)) : 0.12 });
    if (wake < 0) for (let i = 0; i < 3; i++) { const u = (t * 0.55 + i / 3) % 1; X.globalAlpha = sin(u * PI) * 0.9; at(905 + u * 70 + sin(u * 7) * 10, 285 - u * 120, () => { X.font = `${26 + u * 34}px "${FACE}"`; X.textAlign = "center"; X.fillStyle = "#fff"; X.strokeStyle = "#1c2f74"; X.lineWidth = 7; X.lineJoin = "round"; X.strokeText("Z", 0, 0); X.fillText("Z", 0, 0); }, { turn: 0.2 }); X.globalAlpha = 1; }
    tint(`rgba(255,250,232,${1 - ease(t / 0.45)})`); glow(800, 620, 700, "255,244,205", ease(wake / 0.4) * 0.35); }
  function shock(T) { // his hat leaves his head, and comes back down
    const t = T - SHOCK, jump = t < 0.55 ? sin(clamp(t / 0.55) * PI) * 26 : 0; camera(800, 325, lerp(1.75, 2.25, easeOut(t / 0.25))); scene("hall"); zeus(t < 0.13 ? 7 + t / 0.13 * 3 : t < 0.35 ? 10 : 10 + clamp((t - 0.35) / 0.15) * 2, { up: jump, turn: t < 0.7 ? sin(t * 46) * 0.018 * (1 - t / 0.7) : 0 }); glow(800, 620, 700, "255,244,205", 0.35); }
  const PLACE = [[690, 720, 172], [905, 730, 176], [800, 690, 150], [560, 690, 140], [1035, 695, 142], [640, 655, 116], [955, 658, 118], [800, 640, 108]];
  function folk(T) { // the mortals, who only came to look. Then they all shuffle back a bit
    const t = T - FOLK, back = ease((t - 0.62) / 0.3); camera(800, 610, lerp(1.72, 1.55, ease(t / 1.3))); scene("doors"); glow(800, 480, 420, "255,250,225", 0.5);
    for (let i = 7; i >= 0; i--) { const [x, y, d] = PLACE[i], k = d * (1 - back * 0.1), hop = back > 0 && back < 1 ? abs(sin(back * PI * 2 + i)) * 12 : 0, v = y - back * 26; shadow(x, v + k * 0.52, k * 0.46); chip(i, lerp(x, 800, back * 0.12), v - hop, k, { turn: sin(T * 21 + i * 2) * 0.012 + (x - 800) * -0.0002 * (1 + back) }); }
    const drip = clamp((t - 0.25) / 0.7); if (drip > 0 && drip < 1) at(770, 628 + drip * drip * 60, () => { X.fillStyle = "#8fd3ff"; X.strokeStyle = "#2a78c2"; X.lineWidth = 2.5; X.beginPath(); X.moveTo(0, -17); X.quadraticCurveTo(14, 4, 0, 12); X.quadraticCurveTo(-14, 4, 0, -17); X.fill(); X.stroke(); }); }
  function dare(T) { // a glare, and then one eyebrow goes up
    const t = T - DARE; camera(800, 325, lerp(2.15, 2.7, ease(t / 1.8))); scene("hall"); tint(`rgba(16,26,88,${0.34 * ease(t / 0.5)})`); rays(800, 330, T, 0.12 * ease(t / 0.6), 14, "170,205,255");
    zeus(t < 0.95 ? 12 + ease((t - 0.15) / 0.35) * 6 : 18 + ease((t - 0.95) / 0.3) * 5, { up: -ease(t / 0.6) * 6, turn: ease((t - 0.95) / 0.35) * 0.07 }); }
  function named(T) { // "...the Sum of the Gods!"
    const t = T - NAME, u = ease(t / 0.7); camera(800, lerp(325, 450, u), lerp(2.7, 1.02, u)); scene("hall"); tint(`rgba(16,26,88,${0.34 * (1 - u)})`); rays(800, 330, T, 0.14, 16); zeus(23, { turn: 0.07 });
    const v = spring((t - 0.3) / 0.5); if (t > 0.3) { glow(800, 640, 520, "255,244,205", 0.75 * clamp(v)); put("sum-of-the-gods", 800, 668, 380 * v); } }
  return reel([[0, gates], [DOZE, doze], [SHOCK, shock], [FOLK, folk], [DARE, dare], [NAME, named]], LEN);
}

/* ---------- for the winner: Zeus's thunderbolt ---------- */
/** STRIKE: the power comes, and the chorus starts. SAD: Zeus finds out. REIGN: who sits on the throne now. */
export const STRIKE = 2.4, SAD = 4.15, REIGN = 5.95, WIN = 9.8;
export function power(X, stars, wins = 1) {
  const { at, camera, shake, shadow, chip, god, put, scene, glow, rays, tint, cloud, reel } = kit(X, stars);
  const PULL = 1.72, won = stars.slice(0, wins).map((_, i) => i), rest = stars.map((_, i) => i).slice(Math.min(wins, 4)); // a fifth winner has to dance on the floor
  /** Lightning from one place to another, with a few side branches. Another seed, another shape. */
  function lightning(x, y, tx, ty, wide, seed, kids = 3) {
    const far = Math.hypot(tx - x, ty - y), nx = (y - ty) / far, ny = (tx - x) / far, n = Math.max(4, Math.round(far / 55)), line = [];
    for (let i = 0; i <= n; i++) { const u = i / n, off = (noise(seed + i * 7.3) - 0.5) * Math.min(130, far * 0.3) * Math.min(1, sin(u * PI) * 1.8); line.push([lerp(x, tx, u) + nx * off, lerp(y, ty, u) + ny * off]); }
    X.lineJoin = X.lineCap = "round"; X.beginPath(); line.forEach(([a, b]) => X.lineTo(a, b));
    for (const [w, c] of [[5, "rgba(92,140,255,.22)"], [2.4, "rgba(150,200,255,.55)"], [1, "#fff"]]) { X.lineWidth = wide * w; X.strokeStyle = c; X.stroke(); }
    for (let k = 0; k < kids; k++) { const [a, b] = line[1 + Math.floor(noise(seed + k * 3.1) * (n - 1))], side = (noise(seed + k) > 0.5 ? 1 : -1) * 0.7, l = 0.28 * far; lightning(a, b, a + (cos(side) * (tx - x) - sin(side) * (ty - y)) / far * l, b + (sin(side) * (tx - x) + cos(side) * (ty - y)) / far * l, wide * 0.5, seed + k * 11 + 5, 0); }
  }
  const now = (T) => Math.floor(T * 13); // lightning changes shape 13 times a second
  /** The thunderbolt by its middle, glowing. */
  const thunderbolt = (x, y, h, T, turn = 0) => { glow(x, y, h * (0.95 + sin(T * 30) * 0.06), "255,226,130", 0.75); put("bolt", x, y, h, { turn: turn + sin(T * 9) * 0.03 }); };
  /** His own little cloud rains on him. k = the width of his chip */
  function rain(x, y, k, T, a = 1) { X.strokeStyle = `rgba(150,205,255,${0.9 * a})`; X.lineWidth = k * 0.022; X.lineCap = "round"; X.beginPath(); for (let i = 0; i < 16; i++) { const u = (noise(i) + T * (1.1 + noise(i * 3) * 0.5)) % 1, v = x + (((i * 7) % 16) / 15 - 0.5) * k * 1.05, w = y + lerp(-0.78, 0.95, u) * k; X.moveTo(v, w); X.lineTo(v, w + k * 0.09); } X.stroke(); }
  /** One tear, from his eye down his cheek. u: 0 to 1 */
  const tear = (x, y, k, u) => { if (u <= 0 || u >= 1) return; at(x + k * 0.2, y + k * lerp(-0.02, 0.42, u * u), () => { const q = k * 0.062 * Math.min(1, u * 5); X.fillStyle = "#8fd3ff"; X.strokeStyle = "#2a78c2"; X.lineWidth = q * 0.22; X.beginPath(); X.moveTo(0, -q * 1.4); X.quadraticCurveTo(q * 1.3, q * 0.3, 0, q); X.quadraticCurveTo(-q * 1.3, q * 0.3, 0, -q * 1.4); X.fill(); X.stroke(); }); };
  const robbed = (face, x, y, d, o) => god(`r${Math.round(clamp(face, 0, 15))}`, x, y, d, o);

  function steal(T) { // 0 to STRIKE: up beside him while he snores, a look round, a tug, and it comes off
    const got = T - PULL, tug = T > 1.3 && got < 0 ? sin(T * 42) * 0.03 : 0; camera(800, 320, lerp(1.5, 1.72, ease(T / 2.2))); scene("hall");
    if (got < 0) god(`z${Math.round(1.5 - cos(T * 3.4) * 1.5)}`, SEAT[0], SEAT[1] - 4 + sin(T * 3.4 - 1.5) * 4, SEAT[2], { turn: -0.08 + tug }); else robbed(got > 0.42 ? 1 : 0, SEAT[0], SEAT[1], SEAT[2], { turn: lerp(-0.08, 0.06, ease(got / 0.2)) });
    const up = ease((T - 0.12) / 0.3) * 0.5 + ease((T - 0.92) / 0.3) * 0.5, look = T > 0.45 && T < 0.9 ? sin((T - 0.45) / 0.45 * 2 * PI) * 0.16 : 0;
    won.slice(0, 3).reverse().forEach((i) => { const d = i ? 104 : 138, x = [1000, 1108, 600][i], y = lerp(690, [218, 330, 250][i], up); chip(i, x + (got > 0 ? exp(-got * 5) * 26 : tug * 160), y, d, { turn: look + tug * 2 + (got > 0 ? exp(-got * 5) * 0.35 : -0.08) }); });
    if (got > 0) thunderbolt(lerp(862, 905, ease(got / 0.15)), lerp(206, 172, spring(got / 0.25)), lerp(84, 150, spring(got / 0.25)), T, 0.12); }

  function charged(T) { // STRIKE to SAD: the storm is theirs
    const t = T - STRIKE, hit = [0, 0.55, 1.05, 1.4].findLast((a) => t >= a), since = t - hit, flash = exp(-since * 9), n = Math.min(wins, 4), gap = Math.min(330, 1250 / n), d = [0, 330, 270, 240, 220][n], y = lerp(640, 545, easeOut(t / 0.5)) + sin(T * 5) * 8, by = y - d * 0.72 - 130;
    shake(since, 22); camera(800, 450, lerp(1.03, 1.14, t / 1.75)); scene("olympus"); tint(`rgba(10,12,64,${0.58 - flash * 0.25})`);
    for (let i = 0; i < 6; i++) cloud(i, 800 + (i - 2.5) * 330 + sin(T + i) * 12, 40 + (i % 2) * 50, 640, 0.9); tint("rgba(12,14,70,.14)"); rays(800, by, T * 3, 0.1 + flash * 0.12, 12, "190,215,255");
    glow(800, y - 60, 620, "150,195,255", 0.55 + flash * 0.4); if (since < 0.3) lightning(800 + (noise(hit * 9) - 0.5) * 500, -60, 800, by - 90, 9, now(T) + 40, 4);
    for (let i = 0; i < 6; i++) { const a = -PI / 2 + (i + 0.5) / 6 * 2 * PI + (noise(now(T) + i) - 0.5) * 0.5; lightning(800 + cos(a) * 60, by + sin(a) * 90, 800 + cos(a) * 1050, by + sin(a) * 760, 5.4, now(T) * 3 + i * 17, 2); }
    won.slice(0, n).forEach((i) => { const x = 800 + (i - (n - 1) / 2) * gap; glow(x, y, d * 0.95, "255,240,180", 0.8); chip(i, x, y, d, { turn: sin(T * 26 + i) * 0.03 }); }); thunderbolt(800, by, 285, T, 0.08); for (let i = 0; i < 6; i++) cloud(i + 1, 800 + (i - 2.5) * 340, 905 + (i % 2) * 26, 640);
    tint(`rgba(255,255,255,${clamp(0.8 - t * 5) + flash * 0.08})`); }

  function broken(T) { // SAD to REIGN: he sees his empty cloud, and his face falls. Then it starts to rain on him
    const t = T - SAD, jump = t < 0.4 ? sin(clamp(t / 0.4) * PI) * 20 : 0, sink = ease((t - 0.75) / 0.6); camera(800, 325, lerp(1.95, 2.5, ease(t / 1.6))); scene("hall"); tint(`rgba(16,24,84,${0.42 * sink})`);
    robbed(t < 0.1 ? 2 + t * 20 : t < 0.42 ? 4 + (t - 0.1) * 9 : t < 0.8 ? 7 + (t - 0.42) * 6 : t < 1.2 ? 9.5 + (t - 0.8) * 11.5 : t > 1.42 && t < 1.54 ? 15 : 14, SEAT[0], SEAT[1] - jump + sink * 10, SEAT[2], { turn: t < 0.6 ? sin(t * 46) * 0.02 * (1 - t / 0.6) : sink * -0.05 }); if (t > 0.95) rain(SEAT[0], SEAT[1] + 10, SEAT[2], T, clamp((t - 0.95) / 0.3)); tear(SEAT[0], SEAT[1] + 10, SEAT[2], (t - 1.15) / 0.7);
    tint(`rgba(255,255,255,${clamp(0.4 - t * 4)})`); }

  function reign(T) { // REIGN to the end: "We are the Sum of the Gods!"
    const t = T - REIGN, s = T - STRIKE, u = ease(t / 0.9), pulse = 1 - beat(s), hop = beat(s), n = Math.min(wins, 4), d = [0, 214, 150, 122, 104][n]; camera(800, lerp(330, 450, u), lerp(1.8, 1.02, u)); scene("hall"); tint(`rgba(12,14,68,${0.34 - pulse * 0.12})`); rays(800, 330, T * 2, 0.13, 16, "190,215,255"); glow(800, 320, 470, "255,238,180", 0.55 + pulse * 0.25);
    for (const x of [270, 1330]) if (noise(now(T) + x) > 0.35) lightning(800 + Math.sign(x - 800) * 90, 210, x, 40 + noise(now(T) * 3 + x) * 420, 4.6, now(T) + x, 2); lightning(800, 80, 800 + (noise(now(T)) - 0.5) * 900, -60, 4, now(T) + 9, 2);
    won.slice(0, n).forEach((i) => { const x = 800 + (i - (n - 1) / 2) * d * (n > 1 ? 1.02 : 0); chip(i, x, 352 - hop * 12, d, { turn: sin(s * PI / 0.96 + i) * 0.07 }); }); thunderbolt(800, 128 - hop * 16, 190, T, 0.08);
    rest.forEach((i, k) => { const m = rest.length, x = lerp(760, 1470, m > 1 ? k / (m - 1) : 0.5), y = 735 + (k % 2) * 45, h = beat(s, k * 0.06) * 44; shadow(x, y + 66, 60, 0.4); chip(i, x, y - h, 124, { turn: sin(s * 3 + k) * 0.12 }); });
    const sigh = sin(t * 1.9) * 7, z = [330, 640, 250]; X.fillStyle = "rgba(120,180,240,.5)"; X.beginPath(); X.ellipse(z[0], 838, 190 + t * 16, 24 + t * 2, 0, 0, 7); X.fill(); robbed(t % 1.7 > 1.1 && t % 1.7 < 1.24 ? 15 : 14, z[0], z[1] + sigh, z[2], { turn: -0.07 }); rain(z[0], z[1] + sigh, z[2], T); tear(z[0] - 8, z[1] + sigh, z[2], (t % 1.7) / 0.9); }
  return reel([[0, steal], [STRIKE, charged], [SAD, broken], [REIGN, reign]], WIN);
}
