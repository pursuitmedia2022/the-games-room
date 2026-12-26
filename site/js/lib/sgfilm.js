// The two films of Sum of the Gods (Kevin 2026-12-26: "coming up into the clouds, mount olympus, clouds parting etc", "grand buildings, etc", and for the winner "showered in god
// gifts in olympus"). BORED_FILM, before the first game: from a tiny village up past waterfalls and through the clouds to the grandest place there is, where everybody is bored stiff. Somebody
// says "sums", so Zeus zaps up some mortals: the players, who turn into the gods. giftsFilm(winner), for the winner: a present from every god, and the worst one is from Zeus.
// lib/film.js plays them; the voices, the effects and the song are one soundtrack each (tools/sounds/godsfilm.py), the pictures come from tools/gods-maths/filmpack.py.
// TO CHANGE A FILM: edit the scenes, then film the slow TVs' copy again (tools/gods-maths/film.mjs).
import { castOf } from "./film.js";
import { godOf, HEADS } from "./gods.js";

const W = 1600, H = 900, FACE = "Caesar Dressing", G = "/brand/gods/", F = G + "film/", PICS = {}; let loading = null;
/** When things happen. S: the song starts. UP: we take off. HALL: it stops dead, in the throne hall. END: it comes back for its last line. */
export const S = 4.2, UP = 4.9, HALL = 26.3, ZAP = 47.2, END = 56.2, LEN = 65.2;
const GODS = ["zeus", "ares", "poseidon", "dionysus", "athena", "hades", "hermes", "aphrodite", "hera", "hercules"], GIFTS = "lyre tuna sandals shield grapes chest owl vase laurel roses sheep abacus".split(" ");
const FILES = [...[...GODS, "cap", "shaft", "foot", "hy-body", ...HEADS.map(([n]) => `hy-${n}`)].map((n) => [n, G]), ...["village", "olympus", "hall", "cloud0", "cloud1", "cloud2", "cloud3", ...GIFTS].map((n) => [n, F]), ["sum-of-the-gods", "/brand/games/"]];
const pic = ([n, dir]) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n] = i; done(true); }; i.onerror = () => done(false); i.src = `${dir}${n}.webp`; });
// The flight up to Olympus is a real film (tools/gods-maths/flight.py), drawn like any other picture. [from, to, where that is in the file]: the long way up, and again in a hurry.
const FLIGHT = [[UP, HALL, 0], [49, 51, HALL - UP]]; let flight = null;
/** Fetched in one piece, because jumping about in a video that is still arriving doesn't work everywhere. */
const loadFlight = async () => {
  flight = Object.assign(document.createElement("video"), { muted: true, playsInline: true, preload: "auto" });
  const ready = new Promise((done) => { flight.onloadeddata = flight.onerror = done; });
  const get = fetch(F + "flight.mp4").then((r) => (r.ok ? r.blob() : null)).then((b) => { if (b) flight.src = URL.createObjectURL(b); return b && ready; }).catch(() => null);
  await Promise.race([get, new Promise((done) => setTimeout(done, 4000))]);
};
/** Keeps the flight in step with the film: waiting at the start of its next part, or running, and a touch faster or slower when it drifts. */
function keepUp(T) {
  if (!flight?.duration || flight.dataset.still) return;
  const part = FLIGHT.find(([a, b]) => T >= a && T < b), next = part || FLIGHT.find(([a]) => a > T);
  if (!part) { if (!flight.paused) flight.pause(); if (next && !flight.seeking && abs(flight.currentTime - next[2]) > 0.05) flight.currentTime = next[2]; return; }
  const want = T - part[0] + part[2], late = want - flight.currentTime;
  if (abs(late) > 1.2 && !flight.seeking) flight.currentTime = want;
  flight.playbackRate = abs(late) < 0.07 ? 1 : late > 0 ? 1.2 : 0.85;
  if (flight.paused) flight.play().catch(() => {});
}
/** For filming the film (tools/gods-maths/film.mjs): puts the flight exactly at T and leaves it there. */
export async function flightAt(T) {
  const part = FLIGHT.find(([a, b]) => T >= a && T < b); flight.dataset.still = "1"; if (!part) return;
  const want = T - part[0] + part[2] + 0.01; if (abs(flight.currentTime - want) > 0.005) await new Promise((done) => { flight.onseeked = () => requestAnimationFrame(() => requestAnimationFrame(done)); flight.currentTime = want; }); // two more goes, so that the new picture is really there
}
/** Fetch everything both films need, while people are still in the lobby. */
const load = () => (loading ||= Promise.all([...FILES.map(pic), Promise.resolve(document.fonts?.load(`60px "${FACE}"`)).catch(() => null)])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));

export const BORED_FILM = { label: "The Sum of the Gods intro film", song: "boredgods", length: LEN, video: F + "intro.mp4", busy: S + 10, load, stop: () => flight?.pause(),
  make: async (ctx, players) => { if (!flight) await loadFlight(); const draw = intro(ctx, await castOf(players)); return (T) => { keepUp(T); draw(T); }; } };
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
  /** A god or one of the Hydra's heads, the same way. */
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
  /** The Hydra: x, y = the middle of its bottom edge, k = its size (1 = 900 wide), talk(head) = 1 while that head speaks, look(head) = its own [x, y, turn] on top. */
  const hydra = (x, y, k, T, talk = () => 0, look = () => [0, 0, 0]) => at(x, y, () => {
    const q = 900 / 2048, pic = (n, x0, y0, x1, y1) => X.drawImage(PICS[`hy-${n}`], x0, y0, x1 - x0, y1 - y0); X.scale(q, q); X.translate(-1024, -1536); pic("body", 0, 0, 2048, 1536);
    HEADS.forEach(([n, x0, y0, x1, y1, rx, ry], i) => { const [dx, dy, r] = look(n, i), b = talk(n), up = abs(sin(T * 13)) * b; at(rx + dx + sin(T * 1.3 + i * 2) * 5, ry + dy - up * 34 + sin(T * 1.7 + i) * 6, () => pic(n, x0 - rx, y0 - ry, x1 - rx, y1 - ry), { turn: r + sin(T * 1.6 + i * 1.9) * 0.05 + sin(T * 17) * 0.05 * b, sx: 1 + b * 0.08, sy: 1 + b * 0.08 + up * 0.06 }); });
  }, { sx: k, sy: k });
  const bolt = (x0, y0, x1, y1, T, w = 14) => { X.lineJoin = "round"; for (const [c, k] of [["rgba(120,170,255,.45)", 3.4], ["#9fd0ff", 1.7], ["#fff", 0.8]]) { X.strokeStyle = c; X.lineWidth = w * k; X.beginPath(); X.moveTo(x0, y0); for (let i = 1; i < 9; i++) { const u = i / 9, j = (noise(i * 9 + Math.floor(T * 24)) - 0.5) * 130; X.lineTo(lerp(x0, x1, u) + j, lerp(y0, y1, u) + j * 0.3); } X.lineTo(x1, y1); X.stroke(); } };
  /** A puff of gold where somebody has just changed, t seconds ago. */
  const poof = (x, y, r, t) => { if (t < 0 || t > 0.8) return; glow(x, y, r * (0.8 + t), "255,240,180", 0.95 * (1 - t / 0.8)); for (let i = 0; i < 14; i++) { const b = i / 14 * 2 * PI + noise(i), v = r * (0.4 + easeOut(t / 0.7) * (0.8 + noise(i * 3))); X.globalAlpha = 1 - t / 0.8; at(x + cos(b) * v, y + sin(b) * v, () => { X.fillStyle = i % 3 ? "#ffd75a" : "#fff"; X.beginPath(); for (let j = 0; j < 8; j++) { const c = j * PI / 4, q = (j % 2 ? 5 : 17) * (1 - t * 0.6); X.lineTo(cos(c) * q, sin(c) * q); } X.fill(); }, { turn: t * 5 + i }); X.globalAlpha = 1; } };
  const coins = (T, n, seed = 0, a = 1) => { for (let i = 0; i < n; i++) { const v = 420 + noise(i + seed) * 420, y = (noise(i * 3 + seed) * 1100 + T * v) % 1080 - 90, x = noise(i * 7 + seed) * 1660 - 30; X.globalAlpha = a; at(x, y, () => { X.fillStyle = "#b87a12"; X.beginPath(); X.ellipse(0, 3, 17, 17, 0, 0, 7); X.fill(); X.fillStyle = i % 4 ? "#ffd04a" : "#fff0b0"; X.beginPath(); X.ellipse(0, 0, 16, 16, 0, 0, 7); X.fill(); X.fillStyle = "#e9a823"; X.beginPath(); X.ellipse(0, 0, 9, 9, 0, 0, 7); X.fill(); }, { turn: 0.4, sx: abs(cos(T * 6 + i)) * 0.9 + 0.1 }); X.globalAlpha = 1; } };
  /** The start and end of every film: the picture is cleared, and the last half second fades to felt green. */
  const reel = (scenes, length) => (T) => { const q = X.canvas.width / W, [from, fn] = scenes.findLast(([a]) => T >= a) || scenes[0]; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#fbeed6"; X.fillRect(0, 0, W, H); X.save(); fn(T, T - from); X.restore(); const out = clamp((T - length + 0.5) / 0.45); if (out) { X.fillStyle = `rgba(16,66,48,${out})`; X.fillRect(0, 0, W, H); } };
  return { at, camera, shake, shadow, chip, god, me, put, scene, glow, rays, tint, cloud, curtains, rush, fits, say, column, hydra, bolt, poof, coins, reel };
}
/** Up and down in time with the song, 0 to 1. */
const beat = (s, lag = 0) => abs(sin((s - lag) * PI / 0.96));
/** Zeus on his throne, in the painting's own places. */
const SEAT = [800, 352, 196];

/* ---------- before the game: the gods are bored ---------- */
export function intro(X, stars) {
  const { camera, shake, shadow, chip, god, me, put, scene, glow, rays, tint, say, column, bolt, poof, reel } = kit(X, stars);
  const PLACE = [[590, 740, 168], [830, 760, 176], [1070, 735, 166], [400, 690, 138], [705, 640, 122], [955, 632, 120], [1255, 690, 138], [1430, 770, 166]];
  /** The flight. If this screen can't play it yet: the painting of where it would be. */
  const sky = (T) => { if (flight?.readyState > 1) X.drawImage(flight, 0, 0, W, H); else if (T > 16 && T < 40) scene("olympus"); else square(); };
  const square = () => X.drawImage(PICS.village, 0, 0, W, H);
  /** The players in the square. off: 0 on the ground, then how far the camera has left them behind. */
  const folk = (T, off = 0) => { X.save(); X.translate(800, 380); X.scale(1 + off * 0.5, 1 + off * 0.5); X.translate(-800, -380 + off * 520); PLACE.forEach(([x, y, d], i) => { shadow(x, y + d * 0.5, d * 0.46); chip(i, x + sin(T * 1.1 + i * 2) * 16, y - abs(sin(T * 4 + i * 1.7)) * 16, d, { turn: sin(T * 2 + i) * 0.06 }); }); X.restore(); };
  function village(T) { square(); folk(T); }
  function fly(T, t) { // up over the roofs, past the waterfalls, under the aqueduct, and at S + 11.85 the clouds open: "Oh! We are the Sum of the Gods!"
    sky(T); if (t < 3.4) folk(T, easeIn(t / 3.4) * 1.9 + ease(t / 2) * 0.12); }

  /* the throne hall. who is talking when: [from, to, who, words, x, y, how big] */
  const TALK = [[29.0, 30.7, "zeus", "I’m bored.", 1190, 205, 104], [31.2, 32.6, "poseidon", "Flood something!", 372, 300, 78], [32.85, 34.3, "zeus", "Did that Tuesday.", 1190, 205, 82], [34.5, 35.9, "hercules", "Wrestle a lion?", 425, 392, 74],
    [36.1, 37.25, "zeus", "You’re wearing it.", 1190, 205, 82], [37.4, 38.4, "hercules", "Oh.", 560, 400, 84], [38.6, 41.1, "aphrodite", "Turn someone\ninto a swan?", 1225, 320, 82], [41.4, 42.5, "zeus", "Wednesday.", 1190, 205, 104],
    [42.7, 43.2, "athena", "Ahem.", 1000, 170, 80], [43.25, 44.0, "athena", "…Sums?", 890, 200, 120], [45.0, 46.9, "zeus", "I LOVE SUMS!", 1270, 205, 92]];
  const talking = (T, who) => (TALK.some(([a, b, w]) => w === who && T >= a && T < b - 0.25) ? 1 : 0);
  const zeus = (T, { mad = 0, d = SEAT[2], y = SEAT[1] } = {}) => { const b = talking(T, "zeus"); god("zeus", SEAT[0] + (mad ? sin(T * 40) * 4 : 0), y - abs(sin(T * 13)) * 12 * b, d * (1 + b * 0.05), { turn: mad ? sin(T * 9) * 0.05 : 0.13 + sin(T * 0.9) * 0.03 }); };
  const words = (T) => { const w = TALK.find(([a, b]) => T >= a && T < b); if (w) say(w[3], w[4], w[5], w[6], T, w[0], w[1], { fill: w[2] === "zeus" ? "#ffe08a" : "#fff6dc", turn: w[2] === "zeus" ? 0.02 : -0.03 }); };
  /** The bored ones, lying about in front of the throne: who, x, y, how wide, which way they slump. */
  const IDLE = [["poseidon", 235, 610, 176, -0.12], ["athena", 1370, 610, 172, 0.1], ["hercules", 540, 725, 190, 0.1], ["aphrodite", 1065, 730, 180, -0.1]];
  /** wake: 0 slumped, 1 sitting up straight. jolt: jumping out of their skins. */
  const court = (T, { from = 0, wake = 0, jolt = 0 } = {}) => IDLE.forEach(([n, x, y, d, slump], i) => { const u = spring((T - from - i * 0.12) / 0.4); if (T < from + i * 0.12) return; const b = talking(T, n), sad = n === "hercules" ? ease((T - 36.4) / 0.5) * (1 - wake) : 0, hop = b * abs(sin(T * 12)) * 16 + jolt * (60 + abs(sin(T * 9 + i * 2)) * 50);
    shadow(x, y + d * 0.56, d * 0.5 * u * (1 - jolt * 0.3), 0.3); god(n, x + jolt * sin(T * 47 + i) * 7, y - hop + sad * 12, d * u * (1 + b * 0.07), { turn: slump * (1 - Math.max(b, wake)) * (1 + sad) + sin(T * 1.1 + i * 2) * 0.04 + b * sin(T * 11) * 0.05 + jolt * sin(T * 31 + i) * 0.09 }); });
  function bored(T) { // 26.3 to 44: the grandest place there is, and nothing to do
    const t = T - HALL, sum = T > 42.6; if (sum) camera(1290, 560, lerp(1, 1.75, ease((T - 42.6) / 0.5))); else camera(800, 420, lerp(1.7, 1.02, ease((t - 1.4) / 1.6)));
    scene("hall"); zeus(T, { y: SEAT[1] + clamp(t / 1.2) * 10 }); court(T, { from: HALL - 1 }); words(T);
  }
  function silence(T) { // 44 to 45: everybody turns and looks
    const t = T - 44; camera(800, 380, 2.0 + t * 0.12); scene("hall"); zeus(T); court(T, { wake: 1 }); tint("rgba(20,30,90,.18)"); }
  function love(T) { // 45 to 47.2
    const t = T - 45; shake(t, 26); shake(t - 0.9, 18); camera(800, 420, 1.12); scene("hall"); tint("rgba(20,30,110,.42)"); rays(800, 350, T, 0.2, 16, "170,205,255"); for (const [a, x] of [[0, 260], [0.35, 1340], [0.9, 520], [1.3, 1120]]) if (t > a && t < a + 0.28) { bolt(x, -20, x + 40, 760, T); tint("rgba(220,235,255,.28)"); }
    zeus(T, { mad: 1, d: lerp(196, 330, spring(t / 0.3)) }); court(T, { wake: 1, jolt: easeOut(t / 0.15) }); words(T); }
  function zap(T) { // 47.2: down in the village again, where nobody is expecting this
    const t = T - ZAP, hit = t - 1.15; square(); tint(`rgba(20,30,90,${0.12 + clamp(t) * 0.25})`); shake(hit, 30); const gone = hit > 0.25;
    if (!gone) PLACE.forEach(([x, y, d], i) => { shadow(x, y + d * 0.5, d * 0.46); chip(i, x, y - (t > 0.75 ? sin(T * 50 + i) * 3 : abs(sin(T * 4 + i * 1.7)) * 14), d, { turn: sin(T * 2 + i) * 0.05 }); });
    if (hit > 0 && hit < 0.4) { PLACE.forEach(([x, y], i) => i < 8 && bolt(x + 60, -40, x, y, T + i, 9)); tint(`rgba(235,244,255,${0.75 * (1 - hit / 0.4)})`); } if (gone) PLACE.forEach(([x, y, d], i) => { glow(x, y + d * 0.4, d * 0.7, "120,160,255", 0.5 * (1 - clamp((hit - 0.25) / 0.6))); }); say("Bring me mortals!", 800, 150, 116, T, ZAP + 0.05, ZAP + 1.15, { fill: "#ffe08a" }); }
  function flung(T) { // 49 to 51: all the way up again, much faster
    const t = T - 49; sky(T); PLACE.forEach((_, i) => { const x = 800 + (i - 3.5) * 175 + sin(T * 7 + i) * 24, y = 520 + sin(i * 2.4) * 150 + lerp(500, -20, easeOut(t / 0.5)) - easeIn((t - 1.5) / 0.5) * 900; X.fillStyle = "rgba(255,240,180,.35)"; X.beginPath(); X.moveTo(x - 40, y); X.lineTo(x + 40, y); X.lineTo(x + 12, y + 420); X.lineTo(x - 12, y + 420); X.fill(); chip(i, x, y, 150, { turn: T * (i % 2 ? 7 : -6) + i }); }); say("AAAAAAAAH!", 800, 140, 150, T, 49.15, 50.9, { turn: sin(T * 40) * 0.012 }); }
  const COL = (i) => 800 + (i - 3.5) * 186;
  function landed(T) { // 51 to 56.2: on columns, and then they are gods
    const t = T - 51; camera(800, 450, 1.02); scene("olympus"); rays(800, 180, T, 0.1, 16); for (let i = 0; i < 8; i++) { const fall = clamp((t - i * 0.07) / 0.35), y = 560 + sin(i * 2.1) * 26, x = COL(i), pf = t - 1.0 - i * 0.12; column(x, y, 96); const v = lerp(-300, y - 52, easeIn(fall)) - (fall >= 1 ? exp(-(t - i * 0.07 - 0.35) * 7) * abs(sin((t - i * 0.07 - 0.35) * 14)) * 40 : 0); if (pf < 0.08) chip(i, x, v, 122, { turn: (1 - fall) * 5 }); else me(i, x, v - abs(sin(T * 4 + i)) * 8, 122 * lerp(0.6, 1, spring((pf - 0.08) / 0.3)), { turn: sin(T * 3 + i) * 0.05 }); poof(x, v, 90, pf); }
    if (T > 52.3) { const u = spring((T - 52.3) / 0.4), w = T > 55; god("zeus", 800, lerp(-260, w ? 235 : 215, u), 250, { turn: w ? 0.16 : sin(T * 8) * 0.03 }); } say("Highest column gets my throne!", 800, 800, 104, T, 52.6, 55, { fill: "#ffe08a" }); say("(until Thursday)", 1130, 330, 70, T, 55.1, 56.2); }
  function finale(T) { // "Multiply! Multiply! We are the Sum of the Gods!"
    const t = T - END, s = t, title = t > 3.55; camera(800, 450, 1.02); scene("olympus"); rays(800, 200, T, 0.16, 18);
    for (let i = 0; i < 8; i++) { const x = COL(i), jump = [0, 1.75].reduce((v, a, n) => v + spring((t - a - (i * 5 % 8) * 0.05) / 0.35) * (t > a ? 1 : 0) * (90 + ((i * 3 + n * 5) % 8) * 22), 0), low = title ? ease((t - 3.55) / 0.5) : 0, y = lerp(690 - jump * 0.72, 735 + sin(i * 2.1) * 26, low); column(x, y, 96); me(i, x, y - 52 - beat(s, i * 0.05) * 22, 122, { turn: sin(T * 5 + i) * 0.07 }); }
    say("Multiply!", 460, 790, 140, T, END + 0.15, END + 1.7, { turn: -0.05 }); say("MULTIPLY!", 1080, 790, 170, T, END + 1.75, END + 3.4, { turn: 0.04, fill: "#ffe08a" });
    if (title) { const u = spring((t - 3.55) / 0.35); shake(t - 3.8, 16); glow(800, 300, 620, "255,244,205", 0.7); put("sum-of-the-gods", 800, 300, 500 * u); if (t > 6.2) { const p = easeOut((t - 6.2) / 0.4); god("hercules", 800, lerp(1250, 868, p) - beat(s) * 18, 165, { turn: sin(T * 6) * 0.08 }); } }
    const f = clamp(1 - t / 0.25); if (f) tint(`rgba(255,250,232,${f * 0.8})`); }
  return reel([[0, village], [UP, fly], [HALL, bored], [44, silence], [45, love], [ZAP, zap], [49, flung], [51, landed], [END, finale]], LEN);
}

/* ---------- for the winner: a present from every god ---------- */
export const WIN = 33.4, BIG = 20.6, LAST = 25.0;
// [when it lands, picture, who it is from, where it ends up x, y, how tall, turn]
const DROPS = [[8.6, "lyre", "hermes", 560, 700, 190, -0.3], [9.8, "vase", "dionysus", 1050, 690, 220, 0.24], [11.0, "roses", "aphrodite", 640, 765, 190, 0.4], [12.1, "shield", "ares", 960, 775, 190, -0.2], [13.2, "sandals", "hermes", 460, 800, 170, 0.1], [14.2, "sheep", "hera", 1180, 770, 220, 0], [15.4, "owl", "athena", 800, 190, 150, 0]];
export function gifts(X, stars, name = "") {
  const { camera, shake, shadow, god, me, put, scene, glow, rays, tint, curtains, rush, fits, say, column, hydra, poof, coins, reel } = kit(X, stars);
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
    me(0, 800, 232 - beat(s) * 34, 200, { turn: sin(s * PI / 0.96) * 0.14 }); put("laurel", 800, 96 - beat(s) * 34, 100); coins(T, 46); const eat = gulp > 0; hydra(1330, lerp(1500, 945, easeOut((s - 0.2) / 0.5)), 0.58, T, (n) => (n === "hungry" && eat && gulp < 1.6 ? 1 : 0), (n, i) => [0, -beat(s, i * 0.08) * 44, n === "hungry" && s > 5.6 ? -0.25 * (1 - ease(gulp / 0.3)) : 0]);
    if (!eat) { const u = clamp((s - 5.9) / 0.8); put("tuna", lerp(620, 1525, u), lerp(800, 800, u) - sin(u * PI) * 330, 210 * (1 - u * 0.45), { turn: sin(T * 9) * 0.12 + u * 5.6 }); } if (gulp > 0 && gulp < 0.5) poof(1525, 800, 100, gulp); say("Multiply!", 400, 160, 120, T, LAST + 0.15, LAST + 1.7, { turn: -0.05 }); say("MULTIPLY!", 1220, 160, 140, T, LAST + 1.75, LAST + 3.4, { turn: 0.04, fill: "#ffe08a" }); const line = !who ? "SUM OF THE GODS!" : you ? "YOU RULE!" : `${who} RULES!`; if (title) say(line, 600, 800, fits(line, 150, 1000), T, LAST + 3.55, LAST + 6.6, { fill: "#ffe08a" }); say("BUUURP!", 1290, 340, 130, T, LAST + 7.35, 1e9, { turn: 0.08 }); }
  return reel([[0, rise], [4.6, crowned], [8, shower], [17.4, fish], [BIG, big], [LAST, party]], WIN);
}
