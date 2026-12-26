// The two films of Sum of the Gods. BORED_FILM, before the first game, is short and has no words (Kevin 2026-12-26: "I think the intros all got a bit hectic", "just have the gates of olympus opening....
// zeus on his throne... you dare to challenge me", "No talking.... lets just do some facial expressions", "zeus could be shocked some mortals are there"): the gates open, Zeus is asleep, he wakes up
// and gets the shock of his life, the players stand there, he dares them, and the chorus of the theme song sings the name. giftsFilm(winner), for the winner ("showered in god gifts in olympus"):
// a present from every god, and the worst one is from Zeus.
// lib/film.js plays them; the effects and the song are one soundtrack each (tools/sounds/godsfilm.py), the pictures come from tools/gods-maths/filmpack.py.
// TO CHANGE A FILM: edit the scenes, then film the slow TVs' copy again (tools/gods-maths/film.mjs).
import { castOf } from "./film.js";
import { godOf } from "./gods.js";

const W = 1600, H = 900, FACE = "Caesar Dressing", G = "/brand/gods/", F = G + "film/", PICS = {}; let loading = null;
/** The intro. DOZE: Zeus, asleep. SHOCK: he isn't any more, and the chorus starts. FOLK: what he saw. DARE: he thinks about it. NAME: the logo. */
export const DOZE = 2.5, SHOCK = 4.4, FOLK = 5.85, DARE = 7.15, NAME = 8.95, LEN = 11.6;
const GODS = ["zeus", "ares", "poseidon", "dionysus", "athena", "hades", "hermes", "aphrodite", "hera", "hercules"], GIFTS = "lyre tuna sandals shield grapes chest owl vase laurel roses sheep abacus".split(" ");
const FILES = [...[...GODS, "cap", "shaft", "foot"].map((n) => [n, G]), ...["doors", "olympus", "hall", "cloud0", "cloud1", "cloud2", "cloud3", ...GIFTS].map((n) => [n, F]), ...Array.from({ length: 24 }, (_, i) => [`z${i}`, F]), ["sum-of-the-gods", "/brand/games/"]];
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
/** The winner's film. No winner = the slow TVs' copy, which says no name because it is the same whoever wins. */
export const giftsFilm = (winner, players = []) => ({ label: "The winner's film", song: "godgifts", length: WIN, video: F + "win.mp4", busy: 16, load,
  make: async (ctx) => gifts(ctx, await castOf(winner ? [winner, ...players.filter((p) => p !== winner)] : []), winner?.name || "") });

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
  const me = (i, x, y, d, o) => god(godOf(stars[i].color), x, y, d, o);
  /** A picture by its middle, h tall. foot: x, y is the middle of its bottom edge instead. */
  const put = (n, x, y, h, o = {}) => { const p = PICS[n], w = h * p.width / p.height; at(x, y, () => X.drawImage(p, -w / 2, o.foot ? -h : -h / 2, w, h), o); };
  /** A painting that fills the screen, with a bit over at the edges for when the camera shakes. */
  const scene = (n) => X.drawImage(PICS[n], -32, -18, W + 64, H + 36);
  const glow = (x, y, r, c = "255,232,170", a = 0.8) => { const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); };
  const rays = (x, y, T, a = 0.14, n = 14, c = "255,240,190") => { X.fillStyle = `rgba(${c},${a})`; for (let i = 0; i < n; i++) { const b = i / n * 2 * PI + T * 0.16; X.beginPath(); X.moveTo(x, y); X.lineTo(x + cos(b) * 1900, y + sin(b) * 1900); X.lineTo(x + cos(b + PI / n) * 1900, y + sin(b + PI / n) * 1900); X.fill(); } };
  const tint = (c) => { X.fillStyle = c; X.fillRect(-900, -600, W + 1800, H + 1200); };
  const cloud = (k, x, y, w, a = 1, o) => { const p = PICS[`cloud${k % 4}`], h = w * p.height / p.width; X.globalAlpha = clamp(a); at(x, y, () => X.drawImage(p, -w / 2, -h / 2, w, h), o); X.globalAlpha = 1; };
  /** A wall of cloud that opens like curtains. u: 0 shut, 1 gone. */
  const curtains = (u, T) => { if (u >= 1) return; const v = easeIn(u) * 0.35 + ease(u) * 0.65; tint(`rgba(255,244,222,${clamp(1 - u * 2.4)})`);
    for (let i = 0; i < 22; i++) { const d = i % 2 ? 1 : -1, row = Math.floor(i / 2), x = 800 + d * (120 + noise(i) * 620 + v * (1500 + noise(i * 3) * 500)), y = 40 + row * 84 + sin(T * 0.8 + i) * 8; cloud(i, x, y, (1150 + noise(i * 5) * 400) * (1 + v * 0.9), 1.15 - u * 0.5, { sx: d }); } };
  /** Clouds going past, down the screen because we are going up. v: how fast, a: how thick. */
  const rush = (T, v, a = 1, n = 9, seed = 0) => { for (let i = 0; i < n; i++) { const deep = 0.5 + noise(i * 3 + seed) * 0.9, u = (noise(i + seed) + T * v * deep) % 1, x = noise(i * 7 + seed + Math.floor(noise(i + seed) + T * v * deep) * 1.7) * 1900 - 150; cloud(i, x, lerp(-320, H + 320, u), 700 * deep + 300, a * (0.55 + deep * 0.3), { sx: i % 2 ? 1 : -1 }); } };
  const letters = (size) => { X.font = `400 ${size}px "${FACE}", serif`; X.letterSpacing = `${size * 0.02}px`; X.textAlign = "center"; X.textBaseline = "middle"; };
  /** The biggest size up to `size` at which the words are no wider than w. */
  const fits = (text, size, w) => { letters(size); const m = X.measureText(text).width; return m > w ? size * w / m : size; };
  /** What somebody says or the song sings, in big letters with a dark edge. It stays put while the camera moves. */
  function say(text, x, y, size, T, from, to = 1e9, { turn = 0, fill = "#fff6dc" } = {}) {
    const t = T - from; if (t < 0 || T > to) return; const q = X.canvas.width / W, k = lerp(0.6, 1, spring(t / 0.22));
    X.save(); X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = clamp(t / 0.06) * clamp((to - T) / 0.1); X.translate(x, y); X.rotate(turn); X.scale(k, k); letters(size); X.lineJoin = "round";
    text.split("\n").forEach((s, i, l) => { const v = (i - (l.length - 1) / 2) * size * 1.04; X.strokeStyle = "rgba(10,22,80,.35)"; X.lineWidth = size * 0.32; X.strokeText(s, 0, v + 5); X.strokeStyle = "#101c54"; X.lineWidth = size * 0.19; X.strokeText(s, 0, v + 1); X.fillStyle = fill; X.fillText(s, 0, v); }); X.restore();
  }
  /** A marble column with its top at y, going down out of the picture. */
  const column = (x, y, w, foot = H + 60) => { const h = w * 304 / 137, c = w * 78 / 137; X.drawImage(PICS.cap, x - w / 2, y, w, c); for (let v = y + c - 1; v < foot; v += h - 1) X.drawImage(PICS.shaft, x - w / 2, v, w, h); };
  /** A puff of gold where somebody has just changed, t seconds ago. */
  const poof = (x, y, r, t) => { if (t < 0 || t > 0.8) return; glow(x, y, r * (0.8 + t), "255,240,180", 0.95 * (1 - t / 0.8)); for (let i = 0; i < 14; i++) { const b = i / 14 * 2 * PI + noise(i), v = r * (0.4 + easeOut(t / 0.7) * (0.8 + noise(i * 3))); X.globalAlpha = 1 - t / 0.8; at(x + cos(b) * v, y + sin(b) * v, () => { X.fillStyle = i % 3 ? "#ffd75a" : "#fff"; X.beginPath(); for (let j = 0; j < 8; j++) { const c = j * PI / 4, q = (j % 2 ? 5 : 17) * (1 - t * 0.6); X.lineTo(cos(c) * q, sin(c) * q); } X.fill(); }, { turn: t * 5 + i }); X.globalAlpha = 1; } };
  const coins = (T, n, seed = 0, a = 1) => { for (let i = 0; i < n; i++) { const v = 420 + noise(i + seed) * 420, y = (noise(i * 3 + seed) * 1100 + T * v) % 1080 - 90, x = noise(i * 7 + seed) * 1660 - 30; X.globalAlpha = a; at(x, y, () => { X.fillStyle = "#b87a12"; X.beginPath(); X.ellipse(0, 3, 17, 17, 0, 0, 7); X.fill(); X.fillStyle = i % 4 ? "#ffd04a" : "#fff0b0"; X.beginPath(); X.ellipse(0, 0, 16, 16, 0, 0, 7); X.fill(); X.fillStyle = "#e9a823"; X.beginPath(); X.ellipse(0, 0, 9, 9, 0, 0, 7); X.fill(); }, { turn: 0.4, sx: abs(cos(T * 6 + i)) * 0.9 + 0.1 }); X.globalAlpha = 1; } };
  /** The start and end of every film: the picture is cleared, and the last half second fades to felt green. */
  const reel = (scenes, length) => (T) => { const q = X.canvas.width / W, [from, fn] = scenes.findLast(([a]) => T >= a) || scenes[0]; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#fbeed6"; X.fillRect(0, 0, W, H); X.save(); fn(T, T - from); X.restore(); const out = clamp((T - length + 0.5) / 0.45); if (out) { X.fillStyle = `rgba(16,66,48,${out})`; X.fillRect(0, 0, W, H); } };
  return { at, camera, shake, shadow, chip, god, me, put, scene, glow, rays, tint, cloud, curtains, rush, fits, say, column, poof, coins, reel };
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

/* ---------- for the winner: a present from every god ---------- */
export const WIN = 33.4, BIG = 20.6, LAST = 25.0;
// [when it lands, picture, who it is from, where it ends up x, y, how tall, turn]
const DROPS = [[8.6, "lyre", "hermes", 560, 700, 190, -0.3], [9.8, "vase", "dionysus", 1050, 690, 220, 0.24], [11.0, "roses", "aphrodite", 640, 765, 190, 0.4], [12.1, "shield", "ares", 960, 775, 190, -0.2], [13.2, "sandals", "hermes", 460, 800, 170, 0.1], [14.2, "sheep", "hera", 1180, 770, 220, 0], [15.4, "owl", "athena", 800, 190, 150, 0]];
export function gifts(X, stars, name = "") {
  const { camera, shake, shadow, god, me, put, scene, glow, rays, tint, curtains, rush, fits, say, column, poof, coins, reel } = kit(X, stars);
  const who = name.toUpperCase(), you = who === "YOU", heap = (T, all) => { for (const [t, n, , x, y, h, r] of DROPS) if (n !== "owl" && (all || T >= t)) put(n, x, y, h, { turn: r }); };
  function rise(T) { // 0 to 4.6: a column through the clouds, with the winner on it
    const line = !who ? "THE GODS HAVE A WINNER!" : you ? "YOU RULE OLYMPUS!" : `${who} RULES OLYMPUS!`, up = easeOut((T - 0.2) / 1.5); camera(800, lerp(520, 420, ease(T / 4)), lerp(1.16, 1.03, ease(T / 4))); scene("olympus"); rays(800, 380, T, 0.22, 18); glow(800, 380, 560, "255,240,185", 0.6);
    const y = lerp(1100, 500, up); column(800, y, 190); me(0, 800, y - 100 - beat(T) * 26 * up, 250, { turn: sin(T * 5) * 0.06 }); for (let i = 1; i < 8; i++) { const x = 800 + (i < 5 ? -1 : 1) * (210 + ((i - 1) % 4) * 168), v = lerp(1300, 690 + ((i - 1) % 4) * 36, easeOut((T - 0.3 - i * 0.05) / 1.3)); column(x, v, 92); me(i, x, v - 48 - beat(T, i * 0.07) * 18, 116); }
    rush(T, 0.45, clamp(1.6 - T) * 0.9, 7, 2); curtains(T / 1.4, T); say(line, 800, 800, fits(line, 130, 1440), T, 1.2, 4.6, { fill: "#ffe08a" }); }
  function crowned(T) { // 4.6 to 8: on Zeus's own throne
    const t = T - 4.6, c = ease((t - 0.7) / 1.5); camera(800, 400, lerp(1.0, 1.25, ease(t / 3.4))); scene("hall"); rays(800, 330, T, 0.16, 16); glow(800, 330, 420, "255,238,180", 0.5); me(0, SEAT[0], SEAT[1] - 6 - beat(T) * 8, 220); put("laurel", 800, lerp(-160, 172, c), 120, { turn: sin(T * 3) * 0.04 * (1 - c) }); poof(800, 200, 120, t - 2.2); }
  const sitter = (T, d = 220) => { me(0, SEAT[0], SEAT[1] - 6 - beat(T) * 6, d, { turn: sin(T * 3) * 0.03 }); if (T < 15.4) put("laurel", 800, 172 - beat(T) * 6, 120); };
  function shower(T) { // 8 to 17.4: presents, from everybody
    const t = T - 8; DROPS.forEach(([a]) => shake(T - a, 7)); camera(800, 450, 1.0 + t * 0.004); scene("hall"); rays(800, 330, T, 0.12, 16); sitter(T); if (T > 15.4) put("owl", 800, 196 - abs(sin((T - 15.4) * 3)) * 6, 170, { foot: false }); coins(T, Math.floor(clamp(t / 3) * 34), 0, clamp(t / 0.6)); heap(T);
    DROPS.forEach(([a, n, from, x, y, h, r], i) => { const g = from === godOf(stars[0].color) ? "hades" : from, u = (T - a + 0.55) / 0.55; if (u > 0 && u < 1) { const l = i % 2; put(n, lerp(l ? 1500 : 100, x, u), lerp(120, y, u * u) - sin(u * PI) * 60, h, { turn: r + (1 - u) * 5 }); } const v = (T - a + 0.75) / 1.5; if (v > 0 && v < 1) { const s = sin(v * PI), l = i % 2; god(g, l ? lerp(1740, 1440, s) : lerp(-140, 160, s), 250, 190, { turn: (l ? -1 : 1) * 0.12 }); say(`From ${g[0].toUpperCase() + g.slice(1)}`, l ? 1240 : 370, 80, 62, T, a - 0.5, a + 0.62); } }); }
  function fish(T) { // 17.4 to 20.6: from Poseidon
    const t = T - 17.4, slap = t - 0.75; shake(slap, 30); camera(800, 340, 1.5); scene("hall"); me(0, SEAT[0] + (slap > 0 ? exp(-slap * 5) * 60 : 0), SEAT[1] - 6, 220, { turn: slap > 0 ? exp(-slap * 3) * 0.7 * cos(slap * 11) : 0, sx: slap > 0 && slap < 0.12 ? 0.82 : 1 }); put("owl", 800 + (slap > 0 ? slap * 320 : 0), 196 - (slap > 0 ? slap * 900 : 0), 170, { turn: slap > 0 ? slap * 7 : 0 }); coins(T, 20);
    if (slap < 0) put("tuna", lerp(-100, 660, (t - 0.25) / 0.5), lerp(180, 330, clamp((t - 0.25) / 0.5)), 250, { turn: (t - 0.75) * 7 }); else if (slap < 0.35) { put("tuna", 690, 340, 270, { turn: 0.2 + sin(T * 50) * 0.1 }); } else { const u = slap - 0.35, y = 340 + 700 * u * u; put("tuna", 690 - u * 110, Math.min(560, y), 230, { turn: 0.2 - u * 1.2 + (y > 560 ? sin(T * 26) * 0.25 : 0) }); }
    say("SLAP!", 1130, 230, 170, T, 18.15, 18.95, { turn: 0.1, fill: "#ffe08a" }); say("From Poseidon", 800, 800, 90, T, 19.0, 20.55); }
  function big(T) { // 20.6 to 25: and one from Zeus
    const t = T - BIG, fall = clamp((t - 2.55) / 0.3), hit = t - 2.85; shake(hit, 46); camera(800, lerp(420, 450, t), hit > 0 ? 1.02 : 1.12); scene("hall"); tint(`rgba(20,30,90,${0.42 * (1 - clamp(hit * 4))})`); rays(800, 100, T, 0.24, 14); glow(800, 60, 520, "255,240,180", 0.8 * (1 - clamp(hit * 3)));
    if (hit < 0) sitter(17, 220); heap(T, 1); put("tuna", 660, 800, 210, { turn: sin(T * 9) * 0.1 }); const zy = lerp(-240, 250, spring(t / 0.45)); god("zeus", 1310, zy - abs(sin(T * 12)) * 12 * (t < 2.4 ? 1 : 0), 250, { turn: -0.06 }); if (fall) put("abacus", 800, lerp(-500, 535, fall * fall), 440, { turn: hit > 0 ? exp(-hit * 6) * 0.06 * sin(hit * 40) : 0.05 });
    if (hit > 0.5) { const p = spring((hit - 0.5) / 0.3); me(0, 800, lerp(500, 232, p), 190, { turn: sin(T * 4) * 0.1 }); }
    say("And from me, the\ngreatest gift of all…", 330, 200, 60, T, BIG + 0.35, BIG + 2.6, { fill: "#fff6dc" }); say("MORE SUMS!", 800, 770, 180, T, BIG + 2.9, LAST, { fill: "#ffe08a" }); }
  function party(T) { // 25 to the end: "Multiply! Multiply! We are the Sum of the Gods!"
    const s = T - LAST, title = s > 3.55, gulp = s - 6.7; camera(800, 450, 1.02); scene("hall"); rays(800, 330, T, 0.18, 18); heap(T, 1); put("abacus", 800, 535 - beat(s) * 10, 440, { turn: sin(s * PI / 0.96) * 0.05 }); for (let i = 1; i < 8; i++) { const l = i % 2, r = Math.floor((i - 1) / 2); me(i, l ? 420 - r * 118 : 1180 + r * 100, 560 + r * 60 - beat(s, i * 0.06) * 50, 142, { turn: sin(s * 3 + i) * 0.12 }); }
    me(0, 800, 232 - beat(s) * 34, 200, { turn: sin(s * PI / 0.96) * 0.14 }); put("laurel", 800, 96 - beat(s) * 34, 100); coins(T, 46); const eat = gulp > 0; const full = eat ? spring(gulp / 0.35) : 0; god("hercules", 1330, lerp(1250, 742, easeOut((s - 0.2) / 0.5)) - beat(s) * 34, 285 * (1 + full * 0.14), { turn: s > 5.6 && !eat ? -0.2 * ease((s - 5.6) / 0.3) : sin(s * 3) * 0.06 });
    if (!eat) { const u = clamp((s - 5.9) / 0.8); put("tuna", lerp(620, 1330, u), lerp(800, 760, u) - sin(u * PI) * 360, 210 * (1 - u * 0.45), { turn: sin(T * 9) * 0.12 + u * 5.6 }); } if (gulp > 0 && gulp < 0.5) poof(1330, 760, 130, gulp); say("Multiply!", 400, 160, 120, T, LAST + 0.15, LAST + 1.7, { turn: -0.05 }); say("MULTIPLY!", 1220, 160, 140, T, LAST + 1.75, LAST + 3.4, { turn: 0.04, fill: "#ffe08a" }); const line = !who ? "SUM OF THE GODS!" : you ? "YOU RULE!" : `${who} RULES!`; if (title) say(line, 600, 800, fits(line, 150, 1000), T, LAST + 3.55, LAST + 6.6, { fill: "#ffe08a" }); say("BUUURP!", 1290, 340, 130, T, LAST + 7.35, 1e9, { turn: 0.08 }); }
  return reel([[0, rise], [4.6, crowned], [8, shower], [17.4, fish], [BIG, big], [LAST, party]], WIN);
}
