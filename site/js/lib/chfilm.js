// Chess's two films (Kevin 2026-12-26: "Lets get a fabulous intro video done up, setting the battle up", "Need a great victory video as well", then "this looks funny
// as hell. Lets do it!"). LEG_FILM, before the first game, is The Last Goose Leg: two kings are best friends until one goose leg is left. A king only moves one
// square, so neither can reach it, and they go to war. The players' own characters take command while a pawn tiptoes off with the leg. chairFilm(winner, side), for the
// winner, is The Royal Chair: their army carries them to the greatest prize in the land, which is a bare bone. The pawn burps. lib/film.js plays them; the voices,
// the effects and the song are one soundtrack each (tools/sounds/chessfilm.py), the pictures come from tools/chess/medieval/filmpack.py.
// TO CHANGE A FILM: edit the scenes, then film the slow TVs' copy again (tools/chess/medieval/film.mjs).
import { castOf } from "./film.js";
import { at as square } from "./feaststage.js";

const W = 1600, H = 900, S = 23.75, C = 15.9; // S, C: when the song starts in the intro, and its last verse in the win. The scenes after it land on the word being sung.
const FACE = "Pirata One", DIR = "/brand/chess/", PICS = {}; let loading = null;
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n.split("/").pop()] = i; done(true); }; i.onerror = () => done(false); i.src = `${DIR}${n}.webp`; });
const FILES = ["hall", "clash", ..."wb".split("").flatMap((a) => [..."PRNBQK"].map((p) => a + p)), ...["w-king", "b-king", "w-king-x", "b-king-x", "w-king-s", "w-pawn", "b-pawn", "w-pawn-x", "b-pawn-x", "p-leg", "p-bone", "p-throne", "p-lid", "p-plate"].map((n) => `film/${n}`)];
/** Fetch everything both films need, while people are still in the lobby. */
const load = () => (loading ||= Promise.all([...FILES.map(pic), Promise.resolve(document.fonts?.load(`60px "${FACE}"`)).catch(() => null)])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));

export const LEG_FILM = { label: "The Chess intro film", song: "goosewar", length: S + 34.6, video: DIR + "film/intro.mp4", busy: S + 9.8, load, make: async (ctx, players) => intro(ctx, await castOf(players), players.length) };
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
const { sin, cos, abs, PI, exp } = Math;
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
export function intro(X, stars, real = 2) {
  const { at, camera, shake, shadow, chip, put, man, hall, room, stand, glow, rays, tint, say, dust, crumbs, throne, reel } = kit(X, stars);
  const bones = (n) => { for (let i = 0; i < n; i++) put("p-bone", 800 + (noise(i * 3) - 0.5) * 190, 742 - Math.floor(i / 3) * 24 - noise(i) * 10, 92, { turn: noise(i * 7) * 6 }); };

  function friends(T) { // 0 to 8.6: best of friends, eating
    camera(800, 450, lerp(1.12, 1.02, ease(T / 5))); room(); shadow(800, 778, 170, 0.3); bones(6 + Math.floor(clamp((T - 0.5) / 7) * 8));
    const chew = (a, on) => (on ? abs(sin(T * 13 + a)) * 13 : 0), laugh = T < 4.2, rb = T > 4.3 && T < 5.9, bb = T > 6.2 && T < 7.6, burp = clamp(1 - abs(T - 8.15) / 0.3);
    man("wK", 470, 800, 590, { hop: laugh ? abs(sin(T * 5)) * 16 : chew(0, rb), turn: 0.05 + sin(T * 5) * 0.02 }); man("bK", 1130, 800, 560, { hop: laugh ? abs(sin(T * 5 + 1.2)) * 16 : chew(1, bb), turn: -0.05 + sin(T * 5 + 1) * 0.02 - burp * 0.1, sx: 1 + burp * 0.1 });
    for (let i = 0; i < 3; i++) { const u = T * 1.05 - i * 1.15 - 0.35; if (u < 0 || u > 1) continue; const l = i % 2; at(lerp(l ? 1080 : 520, l ? 520 : 1080, u), 430 - sin(u * PI) * 240, () => put("p-leg", 0, 0, 170), { turn: u * 11 * (l ? -1 : 1) }); } // sharing
    for (const [t, x] of [[1.3, 1130], [2.45, 470], [3.55, 1130]]) crumbs(x, 470, T - t, x);
    const g = (T - 5.35) / 0.7; if (T > 4.3 && g < 1) { const u = clamp(g); at(lerp(660, 1000, ease(u)), lerp(470, 440, u) - sin(u * PI) * 130, () => put("p-leg", 0, 0, 230 * spring((T - 4.3) / 0.3)), { turn: 0.2 + u * 6.28 + sin(T * 7) * 0.08 }); }
    else if (T > 4.3 && T < 7.7) at(980, 440 + sin(T * 5) * 8, () => put("p-leg", 0, 0, 230), { turn: 0.3 + sin(T * 6) * 0.08 }); crumbs(1090, 440, T - 7.7, 4); crumbs(1090, 440, T - 7.95, 9);
    say("More goose, dear friend?", 560, 130, 92, T, 4.35, 6.1); say("Too kind, old chum!", 1060, 130, 92, T, 6.25, 7.8); say("BUUURP", 1130, 210, 120, T, 7.95, 8.55, { turn: -0.08, fill: "#ffcf5a" });
  }
  function last(T) { // 8.6 to 11.3: one goose leg
    const t = T - 8.6, on = ease((T - 9.6) / 0.5); camera(800, lerp(470, 430, on), lerp(1.05, 1.5, ease(t / 2.4))); room(); tint(`rgba(20,6,2,${0.62 * on})`); X.save(); X.globalAlpha = on; rays(800, 440, T, 0.2); glow(800, 440, 420, "255,206,120", 0.55); X.restore();
    shadow(800, 742, 130); put("p-leg", 800, 490 + sin(T * 2) * 8, 470, { turn: 0.24 + sin(T * 1.6) * 0.09, sx: 0.96 + sin(T * 2.2) * 0.04 }); for (let i = 0; i < 4; i++) { const u = (T * 1.3 + i * 0.27) % 1; const s = sin(u * PI) * 26 * on; at(800 + [-120, 105, -40, 135][i], 430 + [-90, -120, 60, 40][i], () => { X.fillStyle = "#fff6dc"; X.beginPath(); for (let j = 0; j < 8; j++) { const r = j % 2 ? s * 0.2 : s; X.lineTo(cos(j * PI / 4) * r, sin(j * PI / 4) * r); } X.fill(); }); }
  }
  function stare(T) { // 11.3 to 12.3: both of them saw it
    const c = T < 11.8 ? 0 : 1, t = T - (c ? 11.8 : 11.3); X.save(); camera(c ? 1200 : 380, 420, 2.1); room(); X.restore(); tint("rgba(70,14,4,.34)"); put(c ? "b-king" : "w-king-s", 800, 435, 1060 * (1 + t * 0.1), { sy: t > 0.22 && t < 0.28 ? 0.985 : 1, turn: c ? 0.03 : -0.03 }); X.fillStyle = "#26100c"; X.fillRect(0, 0, W, 90); X.fillRect(0, 810, W, 90);
  }
  function mine(T) { // 12.3 to 14.6
    const b = T > 13.45, t = T - (b ? 13.45 : 12.3), x = b ? 1010 : 590; camera(800, 450, 1.05 + t * 0.03); shake(t, 18); room(b ? 500 : 0); tint(b ? "rgba(10,20,90,.3)" : "rgba(110,10,4,.3)"); rays(x, 460, T, 0.12); const talk = t < 1 ? abs(sin(T * 14)) * 22 : 0;
    put(b ? "b-king-x" : "w-king-x", x, 480 - talk, lerp(430, 700, spring(t / 0.22)), { turn: (b ? -1 : 1) * 0.07 + sin(T * 11) * 0.03 }); put("p-leg", b ? 330 : 1290, 610, 300, { turn: 0.24 + sin(T * 3) * 0.06 }); say(b ? "NO, MINE!" : "THAT’S MINE!", b ? 480 : 1130, 220, 170, T, b ? 13.5 : 12.35, b ? 14.6 : 13.45, { turn: b ? -0.05 : 0.05, fill: "#ffcf5a" });
  }
  const LEG = square(4, 5.6);
  function near(T) { // 14.6 to 18.5: one square each, and not a step more
    const [u, up] = jump(T - 14.95), again = [16.35, 17.15, 17.85].map((a) => T - a).filter((t) => t >= 0 && t < 0.42).pop(), bounce = again === undefined ? 0 : sin(again / 0.42 * PI); camera(800, 545, lerp(1.35, 1.75, ease((T - 15) / 3.2))); shake(T - 15.4, 10); hall();
    for (const a of ["w", "b"]) { const s = a === "w" ? 1 : -1, x = (a === "w" ? 0.5 : 7.5) + s * u + s * bounce * 0.34; stand(`${a}K`, x, 5.5, { hop: up * 0.8 + bounce * 0.5, turn: s * (0.05 + bounce * 0.2) }); if (T > 15.35 && T < 15.9) { const [px, py] = square(x, 5.6); dust(px, py + 20, 30, 0.7 * (1 - (T - 15.35) / 0.55), a === "w" ? 1 : 5); } }
    put("p-leg", LEG[0], LEG[1] - 50 + sin(T * 3) * 4, 130, { turn: 0.24 + sin(T * 2) * 0.05 }); say("ONE SQUARE!", 800, 150, 150, T, 17.35, 18.45);
  }
  function strain(T) { // 18.5 to 20.6: so near
    const push = abs(sin(T * 9)) * 26; camera(800, 470, 1.06); room(); glow(800, 640, 260, "255,206,120", 0.5); put("p-leg", 800, 640 + sin(T * 3) * 6, 270, { turn: 0.24 }); const r = T > 18.5 && T < 19.55, b = T >= 19.55;
    put(r ? "w-king-x" : "w-king-s", 330 + push * (r ? 1.6 : 0.5), 480 - (r ? push * 0.6 : 0), 560, { turn: 0.2 + push * 0.003 }); put(b ? "b-king-x" : "b-king", 1270 - push * (b ? 1.6 : 0.5), 470 - (b ? push * 0.6 : 0), 560, { turn: -0.2 - push * 0.003 });
    say("I can’t reach it!", 480, 120, 110, T, 18.55, 19.6); say("Nor can I!", 1150, 120, 110, T, 19.6, 20.55);
  }
  function war(T) { // 20.6 to 22.85
    const b = T > 22.05, t = T - 20.6; shake(b ? T - 22.05 : t, 22); const rx = lerp(800, 400, easeOut((T - 21.75) / 0.2)); room(); tint("rgba(150,14,8,.42)"); rays(rx, 480, T, 0.14); put("w-king-x", rx, 480 - (T < 21.9 ? abs(sin(T * 13)) * 26 : 0), lerp(480, 640, spring(t / 0.25)), { turn: sin(T * 12) * 0.03 });
    if (T > 21.75) { const u = easeOut((T - 21.75) / 0.18); X.save(); X.translate((1 - u) * 900, 0); X.beginPath(); X.moveTo(860, 0); X.lineTo(1700, 0); X.lineTo(1700, 900); X.lineTo(740, 900); X.clip(); room(); tint("rgba(12,34,150,.46)"); rays(1200, 480, T, 0.14); put("b-king-x", 1210, 470 - (b ? abs(sin(T * 13)) * 26 : 0), lerp(560, 660, spring((T - 22.05) / 0.25)), { turn: sin(T * 12 + 1) * 0.03 }); X.restore(); X.save(); X.translate((1 - u) * 900, 0); X.strokeStyle = "#ffcf5a"; X.lineWidth = 12; X.beginPath(); X.moveTo(860, -10); X.lineTo(740, 910); X.stroke(); X.restore(); }
    say("THIS MEANS WAR!", 800, 800, 150, T, 20.7, 22.05, { fill: "#ffcf5a" }); say("WAAAR!", 800, 800, 210, T, 22.1, 22.85, { fill: "#ffcf5a", turn: sin(T * 50) * 0.01 });
  }
  /* ---------- the song: s = seconds into it ---------- */
  const LINE = [["N", 1.18, 640], ["R", 1.0, 500], ["B", 1.05, 360], ["Q", 1.08, 225], ["P", 0.8, 745]];
  function muster(T) { // over the trumpets: here they come
    const t = T - 22.85; camera(800, 480, lerp(1.15, 1.0, ease(t / 3))); room();
    LINE.forEach(([p, k, x], n) => { for (const a of ["w", "b"]) { const u = clamp((t - 0.15 - n * 0.42) / 0.85); if (!u) continue; const far = lerp(-260, x - 90, easeOut(u)), hop = u < 1 ? abs(sin(u * PI * 3)) * 70 : beat(T - S, n * 0.1) * 12, px = a === "w" ? far : W - far; if (u < 1) dust(px + (a === "w" ? -70 : 70), 790 + (p === "P" ? 50 : 0), 34, 0.55, n + Math.floor(T * 10)); man(a + p, px, 800 + (p === "P" ? 55 : n % 2 * 20 - 20), 400 * k, { hop, turn: (a === "w" ? 1 : -1) * (u < 1 ? 0.06 : 0.01) }); } });
  }
  function behold(T, s) { const t = s - 2.5; room(); tint("rgba(80,10,4,.3)"); rays(800, 460, T, 0.2); shake(t, 14); put("w-king-x", 800, 490, lerp(300, 690, spring(t / 0.3)), { turn: sin(T * 5) * 0.03 }); say("BEHOLD!", 800, 800, 190, T, S + 2.55, S + 4.05, { fill: "#ffcf5a" }); }
  function mighty(T, s) { // "the mighty king, the bravest king of all"
    if (s < 5.25) { const t = s - 4.1; camera(640, 420, 1.35 + t * 0.06); room(); glow(560, 400, 520, "255,200,110", 0.45); man("wK", 560, 800, 640, { turn: sin(T * 4) * 0.03, sy: 1 + beat(s) * 0.02 }); return; }
    const t = s - 5.25, boo = s - 6.45, fright = boo > 0 ? exp(-boo * 2.4) * abs(sin(boo * 8)) * 260 : 0; camera(800, lerp(470, 400, ease(boo / 0.3)), 1.08); shake(boo - 0.38, 14); room(); glow(860, 400, 480, "150,180,255", 0.3); man("bK", 900 + (boo > 0 ? sin(T * 55) * 7 * exp(-boo * 0.8) : 0), 800, 600, { hop: fright, turn: boo > 0 ? 0.12 : -0.03 + sin(T * 4) * 0.02 });
    if (boo > -0.35) man("wP", lerp(-120, 520, easeOut((boo + 0.35) / 0.35)), 815, 270, { hop: abs(sin(T * 9)) * (boo < 0.7 ? 40 : 8), turn: 0.1 }); say("Boo.", 430, 420, 110, T, S + 6.45, S + 7.95); }
  function parade(T, s) { // "rides to war"
    const t = s - 8.05; camera(800, 470, 1.04); room(t * 620); [["wP", 170, 235], ["wP", 330, 235], ["wB", 520, 410], ["wR", 830, 420], ["wN", 1220, 470]].forEach(([n, x, h], i) => { const y = 810, hop = abs(sin(T * 11 + i * 1.3)) * (n === "wR" ? 14 : 58); dust(x - 90, y, 36, 0.6, i * 7 + Math.floor(T * 12)); man(n, x + sin(T * 3 + i) * 14, y, h, { hop, turn: sin(T * 11 + i * 1.3) * 0.06 }); if (n === "wR") put("w-king-x", x + 4, y - h * 1.24 - hop, 330, { turn: sin(T * 11) * 0.05 }); }); }
  function armies(T, s, { king = [7, 0], kingAt = {}, bounce = 0, skip = "", knight = null } = {}) { // everybody on the board
    const men = []; for (let v = 0; v < 8; v++) for (const a of ["w", "b"]) { const f = a === "w" ? (r) => r - 0.5 : (r) => 8.5 - r; men.push([a + BACK[v], f(1), v + 0.5]); men.push([a + "P", f(2), v + 0.5]); }
    men.forEach((m) => { if (kingAt[m[0]]) [m[1], m[2], m[3]] = [...kingAt[m[0]]]; }); if (knight) men.push(["bN", ...knight]);
    men.sort((p, q) => p[2] - q[2] || p[1] - q[1]).forEach(([n, u, v, up = 0], i) => { if (skip.includes(n)) return; stand(n, u, v, { hop: up + bounce * (0.4 + noise(i) * 0.6), turn: bounce * (noise(i * 3) - 0.5) * 0.5 }); }); }
  function floor(T, s) { // "and shakes the floor"
    const t = s - 9.5, hits = [0.35, 1.0].map((a) => t - a), h = hits.filter((x) => x >= 0).pop(); camera(800, 500, 1.1 + t * 0.03); hits.forEach((x) => shake(x, 26)); hall(); armies(T, s, { bounce: h === undefined ? 0 : sin(clamp(h / 0.5) * PI) * 0.75 }); }
  function drums(T, s) { // "he hears the drum beat"
    room(); tint("rgba(30,8,2,.35)"); rays(800, 520, T, 0.1); for (let i = 0; i < 7; i++) { const a = i % 2 ? "b" : "w", b = beat(s * 2, i * 0.35), x = 110 + i * 230; put(`${a}-pawn${b > 0.55 ? "-x" : ""}`, x, 590 - b * 90, 300, { turn: (i % 2 ? -1 : 1) * 0.08 + sin(T * 6 + i) * 0.04 }); } }
  function moves(T, s) { // "and he moves one square": first one king, then the other
    const [u, up] = jump(s - 13.35, 0.5), [u2, up2] = jump(s - 15.15, 0.5), sec = s > 14.95, [fx, fy] = square(sec ? 6.4 : 1.6, 4.5); camera(lerp(800, fx, 0.55), lerp(500, fy, 0.5) - 70, 1.45); shake(s - (sec ? 15.65 : 13.85), 12); hall();
    armies(T, s, { kingAt: { wK: [0.5 + 2 + u, 4.5, up * 1.1], bK: [5.5 - u2, 4.5, up2 * 1.1] } }); say(sec ? "ONE SQUARE!" : "He moves…", 800, 95, 120, T, S + (sec ? 15.2 : 12.8), S + (sec ? 16.45 : 13.7)); if (!sec) say("ONE SQUARE!", 800, 95, 120, T, S + 13.75, S + 14.95, { fill: "#ffcf5a" }); }
  function epic(T, s) { // "one mighty, mighty square"
    const t = s - 16.45, u = ease(t / 2.0), land = s - 18.45; shake(land, 26); X.save(); camera(800, 470, 1.25); room(t * 90); X.restore(); tint("rgba(60,12,2,.35)"); rays(800, 430, T, 0.24, 18); const x = lerp(380, 1130, u), y = 830 - sin(u * PI) * 210; if (land > 0) dust(x, 830, 90 * easeOut(land / 0.3), 1 - land, 3, 10); man("wK", x, 850, 450, { hop: 850 - y, turn: lerp(-0.3, 0.12, u) * (land > 0 ? exp(-land * 5) : 1), sy: land > 0 ? 1 - exp(-land * 9) * 0.16 : 1.03 });
    say("One mighty,", 800, 130, 120, T, S + 16.6, S + 17.55); say("MIGHTY", 800, 130, 180, T, S + 17.6, S + 18.35, { fill: "#ffcf5a" }); say("SQUARE!", 800, 130, 200, T, S + 18.45, S + 19.2, { fill: "#ffcf5a" }); }
  function away(T, s) { // "he'd run away"
    const t = s - 19.2; camera(800, 470, 1.05); room(t * 900); const k = abs(sin(T * 13)); dust(980, 810, 40, 0.7, Math.floor(T * 12)); dust(270, 810, 46, 0.7, 9 + Math.floor(T * 12)); man("wK", 1100 + sin(T * 5) * 20, 810, 500, { hop: k * 80, turn: 0.2 }); at(430 + t * 60, 810 - abs(sin(T * 10)) * 90, () => put("bN", 0, 0, 520, { foot: true }), { sx: -1, turn: sin(T * 10) * 0.08 }); }
  function sad(T, s) { // "but sad to say"
    const t = s - 20.75; X.save(); camera(500, 330, 1.7); room(); X.restore(); tint("rgba(14,20,50,.5)"); put("w-king-s", 800, 500 + sin(T * 2) * 6, 780 + t * 30, { turn: -0.09 + sin(T * 1.8) * 0.03, sy: 0.98 }); for (const d of [-1, 1]) for (let i = 0; i < 3; i++) { const u = (t * 0.9 + i / 3 + (d > 0 ? 0.16 : 0)) % 1; X.fillStyle = `rgba(150,214,255,${0.95 * (1 - u * u)})`; at(800 + d * (76 + u * 34), 470 + u * 330, () => { X.beginPath(); X.moveTo(0, -24); X.quadraticCurveTo(18, 4, 0, 14); X.quadraticCurveTo(-18, 4, 0, -24); X.fill(); }, { sx: 1.7, sy: 1.7 }); } }
  function caught(T, s) { // "he only moves one square"
    const [u, up] = jump(s - 23.0, 0.5), [k, kup] = jump(s - 23.8, 0.5); camera(690, 540, 1.6); shake(s - 24.3, 14); hall(); stand("bN", lerp(5.5, 4.5, k), lerp(2.5, 4.5, k), { hop: kup * 1.3 }); stand("wK", 2.5 + u, 5.5, { hop: up * 0.9, turn: s > 24.3 ? sin(T * 45) * 0.035 : 0 }); say("Phew!", 560, 160, 110, T, S + 23.5, S + 24.15); say("Oh.", 500, 160, 130, T, S + 24.35, S + 24.88, { fill: "#ffcf5a" }); }
  function command(T, s) { // the players take over
    const t = s - 24.9; camera(800, 470, lerp(1.12, 1.02, ease(t / 2))); hall(); X.save(); X.globalAlpha = 0.55; tint("rgba(20,6,2,.6)"); X.restore(); const crowd = Math.max(0, Math.min(8, real) - 2);
    for (let i = 0; i < crowd; i++) chip(i + 2, 800 + (i - (crowd - 1) / 2) * 150, 330 - beat(s, i * 0.1) * 26 + (1 - spring((t - 0.5 - i * 0.08) / 0.3)) * -400, 130, { turn: sin(T * 5 + i) * 0.08 });
    for (const [a, sd] of [["w", -1], ["b", 1]]) ["R", "N", "P"].forEach((p, i) => man(a + p, 800 + sd * (150 + i * 150 - (p === "P" ? 210 : 0)), 850 - (p === "P" ? 0 : 40), [260, 290, 200][i], { hop: beat(s, i * 0.12) * 30 })); [[0, 330, "w"], [1, 1270, "b"]].forEach(([i, x], n) => { const u = spring((t - n * 0.3) / 0.35); if (t > n * 0.3) chip(i, x, lerp(1300, 480, u) - beat(s, n * 0.35) * 34, 380, { turn: (n ? -1 : 1) * 0.06 + sin(T * 4 + n) * 0.03 }); }); say("LEAD YOUR ARMY!", 800, 140, 150, T, S + 25.5, S + 27.5, { fill: "#ffcf5a" }); }
  function puffed(T, s) { // "then he needs a little chair", and the pawn has a plan
    const t = s - 27.55, puff = abs(sin(T * 6)); camera(800, 470, 1.04); room(); const x = lerp(1240, 330, clamp((t - 0.5) / 2.3)), tip = abs(sin(T * 9)); 
    for (const [a, px, n] of [["w", 420, 0], ["b", 1180, 1]]) { const drop = (1 - spring((t - n * 0.12) / 0.3)) * -500; shadow(px, 760, 150); throne(px, 770 + drop, 520, (cx, cy) => put(`${a}-king${puff > 0.5 ? "-x" : ""}`, cx, cy - 40, 330, { sy: 1 + puff * 0.05, turn: sin(T * 3 + n) * 0.05 })); }
    if (t > 0.4) { at(x, 850 - tip * 26, () => { put("bP", 0, 0, 240, { foot: true }); }, { turn: -0.06 + sin(T * 9) * 0.05 }); put("p-leg", x - 95, 650 - tip * 26, 170, { turn: -0.7 + sin(T * 9) * 0.06 }); } say("Tiptoe… tiptoe…", 800, 120, 90, T, S + 28.4, S + 30.2); }
  function title(T, s) { // the last chord
    const t = s - 30.3, end = s - 32.05; camera(800, 470, 1.04 + t * 0.008); hall(); tint("rgba(30,8,2,.52)"); rays(800, 380, T, 0.16); shake(end, 18); chip(0, 185, 400 - beat(s) * 22, 230, { turn: 0.05 }); chip(1, 1415, 400 - beat(s, 0.35) * 22, 230, { turn: -0.05 }); say("The King’s Feast", 800, 310, 158, T, S + 30.35); say("CHESS", 800, 470, 130, T, S + 30.7, 1e9, { fill: "#ffcf5a" });
    const [u, up] = jump(s - 32.05, 0.4), x = 640 + u * 260; man("bP", x, 860, 250, { hop: up * 90, turn: end > 0.4 ? 0.04 : 0 }); put("p-leg", x + 105, 730 - up * 90, 190, { turn: 0.5 }); if (end > 0.42) dust(x, 850, 40, 1 - (end - 0.42) * 2, 2); say("ONE SQUARE!", 1240, 780, 110, T, S + 32.1, 1e9, { turn: -0.04 }); }
  const at0 = (fn) => (T) => fn(T, T - S);
  return reel([[0, friends], [8.6, last], [11.3, stare], [12.3, mine], [14.6, near], [18.5, strain], [20.6, war], [22.85, muster], [S + 2.5, at0(behold)], [S + 4.1, at0(mighty)], [S + 8.05, at0(parade)], [S + 9.5, at0(floor)], [S + 10.95, at0(drums)], [S + 12.7, at0(moves)], [S + 16.45, at0(epic)],
    [S + 19.2, at0(away)], [S + 20.75, at0(sad)], [S + 22.25, at0(caught)], [S + 24.9, at0(command)], [S + 27.55, at0(puffed)], [S + 30.3, at0(title)]], S + 34.6);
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
