// The Last Million's two films (Kevin 2026-12-25: "Make a fun video for last million... and a funny video for the win").
// GOLDIE_FILM, before the first game: rich Great Aunt Goldie "has left us. For Barbados." She spent nearly all of it, there is one million left,
// and the family is told to fight over it. winFilm(best, top), when somebody walks out with money: the winner goes shopping, and Goldie finds them.
// They star the chips of whoever is playing. lib/film.js plays them. The voices, the effects and the song are one soundtrack each (tools/sounds/lastmillion.py).
// TO CHANGE A FILM: edit the scenes, then film the slow TVs' copy again (tools/million/film.mjs).
import { castOf } from "./film.js";
import { money } from "./vault.js";

const W = 1600, H = 900, S = 24.7, V = 1.2; // S, V: when the song starts in the intro and in the win film. The scenes after it land on the word being sung.
const SPENT = 8.4, MILLION = 16, CALL = 20.3;
const FACE = '"Big Shoulders Display"', DIR = "/brand/last-million/", PICS = {}; let loading = null;
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n.split("/").pop().split(".")[0]] = i; done(true); }; i.onerror = () => done(false); i.src = n[0] === "/" ? n : `${DIR}${n}.webp`; });
const FILES = [...["room", "beach", "goldie", "solicitor", "yacht", "castle", "stable", "limo", "bath", "bouncy"].map((n) => `film/${n}`), "vault", "tank0", "tank12", "note0", "note1", "note2", "note5", "/brand/games/last-million.svg"];
/** Fetch everything both films need, while people are still in the lobby. */
const load = () => (loading ||= Promise.all([...FILES.map(pic), Promise.resolve(document.fonts?.load(`900 60px ${FACE}`)).catch(() => null)])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));

export const GOLDIE_FILM = { label: "The Last Million intro film", song: "goldiesgone", length: S + 22.9, video: DIR + "film/intro.mp4", busy: S + 15, load, make: async (ctx, players) => intro(ctx, await castOf(players)) };
/** The winner's film. best = the players who won, top = how much each walked out with, all = everybody. */
export const winFilm = (best, top) => ({ label: "The winner's film", song: "goldieslunch", length: V + 29.6, video: DIR + "film/win.mp4", busy: V + 6.6, load,
  make: async (ctx, players) => win(ctx, await castOf([...best, ...players.filter((p) => !best.includes(p))]), Math.min(8, best.length), top, players.length < 2) });

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const sheet = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
const { sin, cos, abs, PI, exp } = Math;
const NOTES = ["note0", "note1", "note2", "note5"];

/* ---------- what both films draw with ---------- */
function kit(X, stars) {
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  const camera = (x, y, zoom) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); };
  const shake = (t, much = 16) => { if (t >= 0 && t < 0.45) { const k = much * (1 - t / 0.45); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const shadow = (x, y, w, a = 0.35) => { X.fillStyle = `rgba(10,12,10,${a})`; X.beginPath(); X.ellipse(x, y, w, w * 0.13, 0, 0, 7); X.fill(); };
  /** One of the players. x, y = the middle of the chip, d = how wide it is. */
  const chip = (i, x, y, d, o) => at(x, y, () => X.drawImage(stars[i].chip, -d * 0.72, -d * 0.83, d * 1.44, d * 1.5), o);
  /** A picture by its middle, w wide. foot: x, y is the middle of its bottom edge instead. */
  const put = (n, x, y, w, o = {}) => { const p = PICS[n], h = w * p.height / p.width; at(x, y, () => X.drawImage(p, -w / 2, o.foot ? -h : -h / 2, w, h), o); };
  const wall = (n) => X.drawImage(PICS[n], 0, 0, W, H);
  /** The vault, with the tank full or empty. */
  const vault = (full = true) => { X.drawImage(PICS.vault, -200, -180); if (full) X.drawImage(PICS.tank12, 970, 160, 560, 620); };
  const note = (k, x, y, w, turn) => put(NOTES[k & 3], x, y, w, { turn });
  /** Notes in the air. n of them, falling at speed. */
  const rain = (T, n = 34, speed = 420, seed = 0) => { for (let i = 0; i < n; i++) { const f = 0.7 + noise(i + seed) * 0.7, y = ((noise(i * 3 + seed) * 1200 + T * speed * f) % 1200) - 150; note(i, noise(i * 7 + seed) * 1760 - 80 + sin(T * 2 + i) * 40, y, 80 + f * 45, T * (noise(i) - 0.5) * 6 + i); } };
  /** Notes thrown out of a spot, t seconds ago. */
  const burst = (x, y, t, n = 26, power = 900, seed = 0) => { if (t < 0 || t > 2.6) return; for (let i = 0; i < n; i++) { const a = -PI / 2 + (noise(i + seed) - 0.5) * 2.6, v = power * (0.45 + noise(i * 5 + seed) * 0.75); note(i, x + cos(a) * v * t, y + sin(a) * v * t + 760 * t * t, 100, t * (noise(i * 9 + seed) - 0.5) * 16 + i); } };
  const heap = (() => { const [c, g] = sheet(1600, 330); g.scale(1, 1); for (let i = 0; i < 560; i++) { const u = noise(i + 40) * 2 - 1, top = 60 + 190 * u * u, y = lerp(top, 330, (i / 560) ** 0.8), p = PICS[NOTES[i & 3]], w = 120 + noise(i + 3) * 30; g.save(); g.translate(800 + u * 830, y); g.rotate((noise(i + 9) - 0.5) * 1.6); g.filter = "none"; g.drawImage(p, -w / 2, -w / 2 * p.height / p.width, w, w * p.height / p.width); g.restore(); } return c; })();
  /** Bright rays turning behind something. */
  const rays = (x, y, T, a = 0.16, n = 14) => { X.fillStyle = `rgba(255,232,160,${a})`; for (let i = 0; i < n; i++) { const b = i / n * 2 * PI + T * 0.35; X.beginPath(); X.moveTo(x, y); X.lineTo(x + cos(b) * 1900, y + sin(b) * 1900); X.lineTo(x + cos(b + PI / n) * 1900, y + sin(b + PI / n) * 1900); X.fill(); } };
  const glow = (x, y, r, c = "255,226,140", a = 0.8) => { const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); };
  const letters = (g, size, gap = 0.015) => { g.font = `900 ${size}px ${FACE}`; g.letterSpacing = `${size * gap}px`; g.textAlign = "center"; g.textBaseline = "middle"; };
  /** The biggest size up to `size` at which the words are no wider than w. */
  const fits = (text, size, w) => { letters(X, size); const m = Math.max(...text.split("\n").map((s) => X.measureText(s).width)); return m > w ? size * w / m : size; };
  /** What somebody says or the song sings, in big letters with a dark edge. */
  function say(text, x, y, size, T, from, to = 1e9, { turn = 0, fill = "#fff" } = {}) {
    const t = T - from; if (t < 0 || T > to) return; const k = lerp(0.6, 1, spring(t / 0.22));
    X.save(); X.globalAlpha = clamp(t / 0.06) * clamp((to - T) / 0.1); X.translate(x, y); X.rotate(turn); X.scale(k, k); letters(X, size); X.lineJoin = "round";
    text.split("\n").forEach((s, i, l) => { const v = (i - (l.length - 1) / 2) * size * 1.02; X.strokeStyle = "rgba(6,26,22,.4)"; X.lineWidth = size * 0.3; X.strokeText(s, 0, v + 4); X.strokeStyle = "rgba(6,30,26,.95)"; X.lineWidth = size * 0.17; X.strokeText(s, 0, v + 1); X.fillStyle = fill; X.fillText(s, 0, v); }); X.restore();
  }
  /** The same, but it stays put while the camera moves. */
  const flat = (...a) => { X.save(); const q = X.canvas.width / W; X.setTransform(q, 0, 0, q, 0, 0); say(...a); X.restore(); };
  /** Tears: two little fountains, t = the film's time, on = how hard (0 to 1). */
  const tears = (x, y, d, T, on, seed) => { if (on <= 0) return; X.fillStyle = "#8fd8ff"; for (const s of [-1, 1]) for (let i = 0; i < 9; i++) { const u = (T * 1.7 + i / 9 + seed * 0.13) % 1, px = x + s * (d * 0.17 + u * d * (0.5 + noise(i + seed) * 0.2)), py = y - d * 0.05 - sin(u * PI * 0.86) * d * 0.42 + u * u * d * 0.62; X.globalAlpha = on * 0.95; X.beginPath(); X.ellipse(px, py, d * 0.034, d * 0.05, s * (0.9 - u), 0, 7); X.fill(); } X.globalAlpha = 1; };
  /** A placard on a stick, its bottom end at x, y. */
  const placard = (text, x, y, w, turn, len = 120) => at(x, y, () => { X.fillStyle = "#8a5a2c"; X.fillRect(-7, -len - 30, 14, len + 30); const hh = w * 0.5; X.fillStyle = "rgba(0,0,0,.25)"; X.fillRect(-w / 2 + 6, -len - hh + 8, w, hh); X.fillStyle = "#fffaf0"; X.fillRect(-w / 2, -len - hh, w, hh); X.strokeStyle = "#1c4a40"; X.lineWidth = 6; X.strokeRect(-w / 2 + 9, -len - hh + 9, w - 18, hh - 18); const l = text.split("\n"), z = fits(text, l.length > 1 ? hh * 0.4 : hh * 0.52, w - 40); letters(X, z); X.fillStyle = "#c0212f"; l.forEach((s, i) => X.fillText(s, 0, -len - hh / 2 + 3 + (i - (l.length - 1) / 2) * z)); }, { turn });
  /** A sack of cash. x, y = the middle of its bottom. */
  const sack = (x, y, w, turn = 0) => at(x, y, () => { for (let i = 0; i < 5; i++) note(i, (i - 2) * w * 0.12, -w * 0.98 - (i % 2) * w * 0.06, w * 0.42, (i - 2) * 0.35 + 1.2); const g = X.createRadialGradient(-w * 0.15, -w * 0.5, 0, 0, -w * 0.4, w * 0.62); g.addColorStop(0, "#e9c78c"); g.addColorStop(1, "#a87738"); X.fillStyle = g; X.beginPath(); X.moveTo(-w * 0.2, -w * 0.9); X.bezierCurveTo(-w * 0.7, -w * 0.5, -w * 0.55, 0, -w * 0.3, 0); X.lineTo(w * 0.3, 0); X.bezierCurveTo(w * 0.55, 0, w * 0.7, -w * 0.5, w * 0.2, -w * 0.9); X.closePath(); X.fill(); X.fillStyle = "#c0212f"; X.beginPath(); X.roundRect(-w * 0.23, -w * 0.88, w * 0.46, w * 0.09, 6); X.fill(); }, { turn });
  /** The start and end of every film: the picture is cleared, and the last half second fades to felt green. */
  const reel = (scenes, length) => (T) => { const q = X.canvas.width / W, [from, scene] = scenes.findLast(([a]) => T >= a) || scenes[0]; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#1d3a35"; X.fillRect(0, 0, W, H); X.save(); scene(T, T - from); X.restore(); const out = clamp((T - length + 0.5) / 0.45); if (out) { X.fillStyle = `rgba(16,66,48,${out})`; X.fillRect(0, 0, W, H); } };
  return { X, at, camera, shake, shadow, chip, put, wall, vault, note, rain, burst, heap, rays, glow, letters, fits, say, flat, tears, placard, sack, reel };
}

/* ---------- before the game: Goldie's gone ---------- */
export function intro(X, stars) {
  const k = kit(X, stars), { at, camera, shake, shadow, chip, put, wall, vault, rain, burst, heap, rays, glow, say, flat, tears, sack } = k;
  const all = [...stars.keys()], loser = 3 % stars.length, runner = 5 % stars.length;
  const grey = (() => { const p = PICS.goldie, [c, g] = sheet(p.width, p.height); g.filter = "grayscale(1) sepia(.25) brightness(.92)"; g.drawImage(p, 0, 0); return c; })();
  const rowX = (i) => 156 + i * 184;

  /** The portrait over the desk: in mourning, then in the sun. */
  function portrait(sunny) {
    X.save(); X.beginPath(); X.rect(668, 74, 266, 292); X.clip();
    if (sunny < 1) { X.fillStyle = "#3a3f38"; X.fillRect(660, 60, 290, 320); glow(800, 200, 220, "190,190,175", 0.6); X.drawImage(grey, 676, 128, 250, 250 * grey.height / grey.width); }
    if (sunny > 0) { X.beginPath(); X.rect(668, 74, 266, 292 * sunny); X.clip(); X.drawImage(PICS.beach, 300, 60, 560, 660, 660, 60, 290, 320); put("goldie", 800, 236, 262); }
    X.restore();
  }
  function room(T, { sunny = 0, x = 1120, y = 372, w = 236, hop = 0 } = {}) {
    wall("room"); portrait(sunny); put("solicitor", x, y - hop, w, { turn: sin(T * 2.2) * 0.02 });
    X.drawImage(PICS.room, 270 * 0.8, 464 * 0.8, 1070 * 0.8, 230 * 0.8, 270, 464, 1070, 230); // the desk again, in front of the solicitor
  }
  function reading(T) { // 0 to 8.4
    const sob = clamp((T - 4.55) / 0.2), dry = T > 6.6, lean = ease((T - 6.7) / 0.5); shake(T - 6.88, 9);
    camera(800, lerp(470, 450, ease(T / 4)), lerp(1.12, 1, ease(T / 4.4)) + (dry ? lean * 0.04 : 0)); const talk = (T > 0.5 && T < 4.9 && !(T > 1.95 && T < 2.4) && !(T > 3.7 && T < 4.2)) || (T > 6.55 && T < 7.5);
    room(T, { sunny: easeOut((T - 6.85) / 0.22), hop: talk ? abs(sin(T * 9)) * 9 : 0 });
    all.forEach((i, n) => { const sad = dry ? 0 : lerp(0.35, 1, sob), x = rowX(n) + (sad ? sin(T * (9 + n % 3) + n) * 5 * sad : 0), y = 770 - (sad ? abs(sin(T * (6.5 + n % 3 * 0.6) + n)) * 20 * sad : 0), d = 158;
      X.fillStyle = `rgba(143,216,255,${0.5 * clamp((T - 4.6) / 1.6)})`; X.beginPath(); X.ellipse(rowX(n), 858, 82 * clamp((T - 4.6) / 1.4), 12 * clamp((T - 4.6) / 1.4), 0, 0, 7); X.fill(); shadow(rowX(n), 852, 62);
      chip(i, x, y, d, { turn: dry ? (n < 4 ? 0.09 : -0.09) * lean : sin(T * 5 + n) * 0.07 * sad, sy: dry && T < 6.75 ? 1.07 : 1 }); if (!dry) tears(x, y, d, T, T > 0.8 ? sad : 0, n); });
    say("Waaaah!", 800, 600, 110, T, 4.72, 6.5, { turn: sin(T * 40) * 0.015 }); say("For Barbados.", 800, 594, 92, T, 6.55, 7.62, { fill: "#ffd76a" }); say("BARBADOS?!", 800, 594, 140, T, 7.64, SPENT);
  }
  const SHOTS = [["THE YACHT", 11.0, 300, -0.07, 61e6], ["THE CASTLE", 12.14, 800, 0.04, 23e6], ["THE HORSE’S CASTLE", 13.9, 1300, -0.03, 1e6]];
  const photo = SHOTS.map(([words], n) => { // Goldie's holiday snaps
    const [c, g] = sheet(920, 940); g.scale(2, 2); g.fillStyle = "#fffdf6"; g.fillRect(0, 0, 460, 470); g.save(); g.beginPath(); g.rect(22, 22, 416, 352); g.clip();
    const pic = (n, x, y, w) => { const p = PICS[n]; g.drawImage(p, x, y, w, w * p.height / p.width); };
    if (n === 0) { g.drawImage(PICS.beach, 330, 130, 400, 320, 22, 22, 416, 352); pic("yacht", 40, 140, 380); pic("goldie", 24, 236, 190); }
    else { const s = g.createLinearGradient(0, 22, 0, 374); s.addColorStop(0, "#58a9ea"); s.addColorStop(0.7, "#cdebfb"); g.fillStyle = s; g.fillRect(22, 22, 416, 352); g.fillStyle = "#6fb653"; g.beginPath(); g.ellipse(230, 400, 380, 110, 0, 0, 7); g.fill(); g.fillStyle = "#5aa343"; g.beginPath(); g.ellipse(380, 420, 300, 100, 0, 0, 7); g.fill(); if (n === 1) { pic("castle", 128, 34, 280); pic("goldie", 26, 232, 194); } else { pic("castle", 40, 170, 110); pic("stable", 168, 32, 212); pic("goldie", 26, 246, 176); } }
    g.restore(); g.font = `900 46px ${FACE}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = "#23302c"; g.fillText(words, 230, 424); return c;
  });
  function spent(T, t) { // 8.4 to 16
    X.save(); camera(800, 450, 1.25 + t * 0.01); X.drawImage(PICS.room, 0, 0, W, H); X.restore(); X.fillStyle = "rgba(10,26,22,.62)"; X.fillRect(0, 0, W, H);
    const hit = SHOTS.findLast((s) => T >= s[1]), last = hit ? T - hit[1] : -1; shake(last - 0.1, 12);
    let n = 90e6; for (const s of SHOTS) n = lerp(n, s[4], ease((T - s[1] - 0.1) / 0.75)); n = Math.round(n / 1e5) * 1e5;
    say("GOLDIE’S FORTUNE", 800, 84, 58, T, SPENT + 0.15, 1e9, { fill: "#ffd76a" }); say(money(n), 800, 172, 120 + (last > 0 && last < 0.8 ? sin(last * 60) * 4 : 0), T, SPENT + 0.35);
    put("solicitor", 800, lerp(1100, 610, spring(t / 0.4)) + ease((T - 11.0) / 0.35) * 520 - (T > SPENT + 0.2 && T < 10.6 ? abs(sin(T * 9)) * 12 : 0), 360, { turn: sin(T * 2) * 0.03 });
    SHOTS.forEach(([, from, x, turn], i) => { const v = T - from + 0.12; if (v < 0) return; const z = lerp(2.3, 1, easeIn(v / 0.14)); at(x, 560, () => { X.globalAlpha = clamp(v / 0.08); X.fillStyle = "rgba(0,0,0,.35)"; X.fillRect(-222, -221, 460, 470); X.drawImage(photo[i], -230, -235, 460, 470); }, { turn: turn + exp(-v * 6) * sin(v * 30) * 0.05, sx: z, sy: z }); });
  }
  function oneLeft(T, t) { // 16 to 20.3
    const near = ease((T - 16.2) / 1.2), gasp = T - 19.75; camera(800, lerp(450, 420, near), lerp(1, 1.12, near)); room(T, { sunny: 1, x: 1110, hop: (T > 16.2 && T < 17.1) || (T > 17.5 && T < 18.8) || (T > 19.2 && T < 19.7) ? abs(sin(T * 8)) * 9 : 0 });
    all.forEach((i, n) => { const x = lerp(rowX(n), 800 + (n - 3.5) * 172, near), up = T > 17.5 && T < 18.9 ? 18 + sin(T * 30 + n) * 2 : 0, s = n % 2 ? -1 : 1, look = ease(gasp / 0.18); shadow(x, 826, 60); chip(i, x + look * s * -8, 750 - up - (gasp > 0 ? exp(-gasp * 7) * 60 : 0), 154, { turn: gasp > 0 ? s * 0.24 * look : (n < 4 ? 0.08 : -0.08) * near, sy: up ? 1.05 : 1 }); });
    say("ONE MILLION", 800, 530, 132, T, 17.5, 19.12, { fill: "#ffd76a" }); say("LEFT.", 800, 530, 132, T, 19.18, 20.0);
  }
  function call(T, t) { // 20.3 to the song: Goldie rings from the beach
    const talk = (T > 20.6 && T < 22.2) || (T > 22.85 && T < 24.5), fuzz = noise(Math.floor(T * 9)) > 0.86; at(fuzz ? 14 : 0, 0, () => { X.save(); camera(760, 450, 1.08); wall("beach"); put("goldie", 760, 500 + (1 - spring(t / 0.35)) * 600 - (talk ? abs(sin(T * 10)) * 22 : 0), 660, { turn: sin(T * 5) * 0.05 }); X.restore(); });
    if (fuzz) { X.fillStyle = "rgba(255,255,255,.16)"; for (let i = 0; i < 6; i++) X.fillRect(0, noise(i + Math.floor(T * 9)) * 900, W, 9); }
    X.fillStyle = "rgba(6,30,26,.72)"; X.beginPath(); X.roundRect(56, 46, 440, 84, 42); X.fill(); X.fillStyle = sin(T * 8) > 0 ? "#ff4a4a" : "#8a2a2a"; X.beginPath(); X.arc(104, 88, 14, 0, 7); X.fill(); k.letters(X, 46); X.fillStyle = "#fff"; X.fillText("AUNT GOLDIE, LIVE", 300, 92);
    const px = 1196, py = 60; at(px, py, () => { X.save(); X.beginPath(); X.roundRect(0, 0, 344, 216, 22); X.clip(); X.drawImage(PICS.room, 300, 380, 660, 414, 0, 0, 344, 216); all.slice(0, 3).forEach((i, n) => chip(i, 66 + n * 106, 142 - (talk ? 0 : abs(sin(T * 9 + n)) * 10), 98, { turn: sin(T * 3 + n) * 0.06 })); X.restore(); X.strokeStyle = "#fff"; X.lineWidth = 7; X.beginPath(); X.roundRect(0, 0, 344, 216, 22); X.stroke(); });
    say("Fight over it, darlings!", 800, 800, 92, T, 20.6, 22.7); say("The clever one gets the lot!", 800, 800, 92, T, 22.85, S, { fill: "#ffd76a" });
  }
  /* ---------- the song: s = seconds into it ---------- */
  function stampede(T, s) { // the brass band strikes up: out of the door, over the solicitor
    camera(800, 470, 1.05); shake((s * 2.2) % 0.45, 7); wall("room"); portrait(1); X.drawImage(PICS.room, 216, 371, 856, 184, 270, 464, 1070, 230); const spun = s - 0.55;
    put("solicitor", 800, 640 - (spun > 0 ? abs(sin(spun * 7)) * 50 : 0), 210, { turn: spun > 0 ? spun * 14 * exp(-spun * 0.3) : 0 }); all.forEach((i, n) => { const x = -160 - n * 215 + s * 1750 - (n % 3) * 30, y = 742 + (n % 2) * 54; if (x > 1900) return; X.fillStyle = "rgba(235,215,190,.5)"; for (let j = 1; j < 5; j++) { X.beginPath(); X.arc(x - 60 - j * 42, y + 66 - noise(n * 5 + j) * 26, 26 - j * 4, 0, 7); X.fill(); } shadow(x, y + 86, 60); chip(i, x, y - abs(sin(s * 15 + n)) * 46, 160, { turn: s * 9 + n }); });
    say("MINE!", 420, 300, 120, T, S + 0.35, S + 1.15, { turn: -0.08 }); say("NO, MINE!", 1140, 330, 120, T, S + 0.95, S + 1.95, { turn: 0.07, fill: "#ffd76a" });
  }
  function lastMillion(T, s) { // "One last million! (One last million!)"
    const t = s - 2.02, crowd = s > 3.84, beat = abs(sin(s * PI * 2)); camera(lerp(1210, 830, ease((t - 0.1) / 1.1)), lerp(470, 470, 1), lerp(1.55, 1, ease((t - 0.1) / 1.1))); vault(); X.save(); X.globalCompositeOperation = "screen"; glow(1250, 480, 520, "255,214,110", 0.35 + beat * 0.15); X.restore();
    all.forEach((i, n) => { const x = 105 + n * 114, y = 742 + (n % 2) * 40, u = clamp((t - 0.3 - n * 0.07) / 0.5); shadow(x, y + 74, 50); chip(i, lerp(x - 1000, x, easeOut(u)), y - (crowd ? beat * 74 : beat * 22), 128, { turn: u < 1 ? (u - 1) * 7 : 0.1 + sin(s * 6 + n) * 0.07 }); });
    flat("ONE LAST MILLION!", 800, 112, 142, T, S + 2.06, S + 3.8); flat("ONE LAST MILLION!", 800, 118, 168, T, S + 3.84, S + 5.9, { fill: "#ffd76a", turn: sin(s * 12) * 0.012 });
  }
  function noses(T, s) { // "Sitting in the vault!"  from inside the tank, looking out
    const t = s - 5.95; X.save(); X.filter = "none"; at(800, 450, () => X.drawImage(PICS.vault, 0, 200, 900, 506, -900, -506, 1800, 1012)); X.restore(); X.fillStyle = "rgba(16,50,46,.45)"; X.fillRect(0, 0, W, H);
    all.forEach((i, n) => { const back = n % 2, x = 170 + n * 180, y = back ? 300 : 470, press = spring((t - n * 0.07) / 0.3), d = lerp(120, 285, press); X.fillStyle = `rgba(235,250,248,${0.13 * press})`; X.beginPath(); X.ellipse(x + sin(T + n) * 4, y + 10, d * 0.68 + sin(T * 5 + n) * 10, d * 0.62, 0, 0, 7); X.fill(); chip(i, x + sin(T * 3 + n) * 7, y, d, { sx: 1.06 + 0.05 * sin(T * 6 + n), sy: 0.95 - 0.04 * sin(T * 6 + n), turn: sin(T * 2.3 + n) * 0.12 }); });
    X.fillStyle = "rgba(255,255,255,.13)"; for (const [x, w] of [[150, 90], [300, 34], [1220, 130]]) { X.beginPath(); X.moveTo(x + 260, 0); X.lineTo(x + 260 + w, 0); X.lineTo(x + w - 160, 900); X.lineTo(x - 160, 900); X.fill(); } X.drawImage(heap, -60, 590, 1720, 355);
    say("SITTING IN THE VAULT!", 800, 770, 124, T, S + 6.02);
  }
  function fault(T, s) { // "And if you lose it, honey, it's your own fault!"
    const wrong = s - 9.4, drop = s - 10.3; camera(620, 470, 1.18); shake(wrong, 12); vault(); const x0 = 620, open = ease(drop / 0.12), by = lerp(-330, 218, spring((s - 7.95) / 0.35));
    X.fillStyle = "#0a1614"; X.beginPath(); X.ellipse(x0, 806, 150, 34 * open, 0, 0, 7); X.fill(); X.strokeStyle = "#caa24a"; X.lineWidth = open ? 8 : 0.01; X.stroke();
    all.filter((i) => i !== loser).forEach((i, n) => { const l = n < 4, x = l ? 178 + (n % 2) * 40 + Math.floor(n / 2) * 118 : 800 + (n - 4) * 128, y = 742 + (l ? (n % 2) * 66 : 20), look = ease((drop - 0.25) / 0.3); shadow(x, y + 60, 46); chip(i, x, y - abs(sin(s * PI * 2 + n)) * 8 - look * 8, 108, { turn: (l ? 1 : -1) * (0.06 + look * 0.3) }); });
    X.save(); X.beginPath(); X.rect(-300, -900, 2300, 900 + 806); X.clip(); const f = Math.max(0, drop - 0.32); shadow(x0, 802, open ? 0 : 60); chip(loser, x0, 716 - abs(sin(s * 9)) * 10 * (wrong < 0) - (drop > 0 && f === 0 ? 10 : 0) + f * 300 + f * f * 2300, 168, { turn: drop > 0 && f === 0 ? sin(drop * 60) * 0.08 : 0, sy: drop > 0.1 && f === 0 ? 1.1 : 1 }); X.restore();
    at(x0, by, () => { X.fillStyle = "#0f3b34"; X.beginPath(); X.roundRect(-310, -110, 620, 220, 24); X.fill(); X.strokeStyle = "#e0b54a"; X.lineWidth = 9; X.stroke(); });
    if (s > 7.95) { k.letters(X, 128); X.fillStyle = "#fff"; X.fillText(`7 × 8 = ${s > 8.8 ? "54" : "?"}`, x0, by + 8); } if (s > 8.8 && wrong < 0) say("Easy!", x0 + 250, 560, 74, T, S + 8.8, S + 9.38); if (wrong > 0) at(x0 + 196, by + 40, () => { X.strokeStyle = "rgba(255,51,70,.88)"; X.lineWidth = 24; X.lineCap = "round"; X.beginPath(); X.moveTo(-62, -62); X.lineTo(62, 62); X.moveTo(62, -62); X.lineTo(-62, 62); X.stroke(); }, { sx: lerp(2.4, 1, spring(wrong / 0.2)), sy: lerp(2.4, 1, spring(wrong / 0.2)), turn: 0.08 });
    say("IT’S YOUR OWN FAULT!", x0, 470, 104, T, S + 9.86, S + 12.5, { fill: "#ffd76a" });
  }
  function run(T, s) { // "Take your share and run"
    const go = s - 13.82, t = s - 12.6; camera(800, 470, 1.04); vault(); const hop = [12.78, 13.04, 13.26, 13.56].reduce((a, b) => { const v = (s - b) / 0.24; return a + (v > 0 && v < 1 ? sin(v * PI) * 36 : 0); }, 0), x = 420 + t * 150 + (go > 0 ? go * go * 3600 - easeOut(go / 0.2) * 60 : 0), y = 716;
    all.filter((i) => i !== runner && i !== loser).forEach((i, n) => { const px = 1010 + (n % 3) * 180, py = 660 + Math.floor(n / 3) * 130; shadow(px, py + 60, 50); chip(i, px, py - (go > 0 ? exp(-go * 5) * 60 : 0), 118, { turn: go > 0.1 ? 0.28 : -0.05 + sin(s * 6 + n) * 0.06 }); });
    if (go > 0) { X.fillStyle = "rgba(240,245,242,.65)"; for (let j = 0; j < 12; j++) { X.beginPath(); X.arc(560 + j * 70 + noise(j) * 30, y + 60 - noise(j + 3) * 60 - go * 30, (22 + noise(j) * 36) * clamp(1.2 - go) * (560 + j * 70 < x ? 1 : 0), 0, 7); X.fill(); } }
    shadow(x, y + 98, 80); sack(x - 118, y + 88 - hop, 190, -0.12 + (go > 0 ? -0.35 : 0)); chip(runner, x, y - hop, 185, { turn: go > 0 ? 0.35 : 0.06, sx: go > 0 ? 1.12 : 1 }); if (go > 0) for (let i = 0; i < 9; i++) k.note(i, x - 260 - i * 90, y - 40 - noise(i) * 160 + go * 60, 96, s * 5 + i);
    say(go > 0 ? "BYE!" : "Take your share...", 800, 190, go > 0 ? 170 : 110, T, S + (go > 0 ? 13.82 : 12.8), 1e9, { fill: go > 0 ? "#ffd76a" : "#fff" });
  }
  function fun(T, s) { // "or stay and have some fun"
    const t = s - 14.5; camera(800, 450, 1 + t * 0.03); vault(false); X.fillStyle = "rgba(70,20,90,.42)"; X.fillRect(-100, -100, 1900, 1200); X.save(); X.globalCompositeOperation = "screen"; ["255,80,160", "90,200,255", "255,214,90", "120,255,150"].forEach((c, n) => { X.fillStyle = `rgba(${c},.2)`; const a = sin(s * 3 + n * 1.7) * 0.5; X.beginPath(); X.moveTo(260 + n * 360, -40); X.lineTo(260 + n * 360 + a * 900 - 170, 940); X.lineTo(260 + n * 360 + a * 900 + 170, 940); X.fill(); }); X.restore(); rain(s, 26, 380);
    X.drawImage(heap, -40, 600, 1680, 346); all.filter((i) => i !== runner && i !== loser).forEach((i, n) => { const x = 300 + n * 200, u = (n - 2.5) / 2.5, y = 600 + u * u * 70; chip(i, x + sin(s * PI * 2 + n) * 22, y - abs(sin(s * PI * 2 + n * 0.5)) * 92, 176, { turn: sin(s * PI * 2 + n * PI) * 0.36, sy: 1 + 0.05 * sin(s * PI * 4) }); });
    say("STAY AND HAVE SOME FUN!", 800, 150, 122, T, S + 14.72, 1e9, { turn: sin(s * 6) * 0.015 });
  }
  function round(T, s) { // "'Cause it's the last million, baby"  round and round the tank
    const t = s - 16.42; camera(1180, 500, 1.3); vault(false); X.save(); X.globalCompositeOperation = "screen"; glow(1250, 460, 620, "255,214,110", 0.4 + 0.15 * sin(s * PI * 4)); X.restore(); const ring = all.map((i, n) => { const a = t * 3.1 + n / all.length * 2 * PI; return { i, n, a, z: sin(a) }; }).sort((a, b) => a.z - b.z), one = ({ i, n, a, z }) => { const x = 1250 + cos(a) * 470, y = 684 + z * 84, d = 132 + z * 26; shadow(x, y + d * 0.52, d * 0.4); chip(i, x, y - abs(sin(s * PI * 2 + n)) * 34, d, { turn: -sin(a) * 0.3 }); };
    ring.filter((r) => r.z < 0).forEach(one); X.save(); X.beginPath(); X.rect(998, 160, 504, 620); X.clip(); X.drawImage(PICS.tank12, 970, 160, 560, 620); X.restore(); ring.filter((r) => r.z >= 0).forEach(one);
    flat("THE LAST MILLION, BABY!", 800, 120, 128, T, S + 17.04);
  }
  function onlyOne(T, s) { // "and there's only one!"  the logo, with Goldie on top of the joke
    const t = s - 19.75, stab = s - 20.84; X.fillStyle = "#17463c"; X.fillRect(0, 0, W, H); glow(800, 340, 900, "70,150,120", 0.75); rays(800, 340, T, 0.1); shake(stab, 12); if (stab > 0) rain(s, 30, 340, 5); burst(800, 420, stab, 26, 950, 3);
    const z = lerp(0.2, 1, spring(t / 0.35)) * (stab > 0 ? 1 + exp(-stab * 6) * 0.08 : 1); at(800, 330, () => X.drawImage(PICS["last-million"], -560, -315, 1120, 630), { sx: z, sy: z });
    all.forEach((i, n) => { const x = 116 + n * 152, up = spring((t - 0.1 - n * 0.04) / 0.35); chip(i, x, lerp(1050, 768, up) - abs(sin(s * PI * 2 + n * 0.4)) * 24, 134, { turn: 0.06 + sin(s * 5 + n) * 0.07 }); });
    put("goldie", 1420, lerp(1300, 700, spring((s - 20.75) / 0.4)) - abs(sin(s * 5)) * 8, 340, { turn: -0.08 + sin(s * 3) * 0.05 });
  }
  const song = (fn) => (T) => fn(T, T - S);
  return k.reel([[0, reading], [SPENT, spent], [MILLION, oneLeft], [CALL, call], [S, song(stampede)], [S + 2.02, song(lastMillion)], [S + 5.95, song(noses)], [S + 7.95, song(fault)], [S + 12.55, song(run)], [S + 14.5, song(fun)], [S + 16.42, song(round)], [S + 19.75, song(onlyOne)]], GOLDIE_FILM.length);
}

/* ---------- after the game: the winner goes shopping ---------- */
/** winners: how many of the stars (from the front) won, top: how much each of them has. top = 0 is the slow TVs' copy, which names nobody. */
export function win(X, stars, winners, top, alone) {
  const k = kit(X, stars), { at, camera, shake, shadow, chip, put, wall, vault, rain, burst, heap, rays, glow, say, flat, placard } = k;
  const best = [...stars.keys()].slice(0, winners), rest = [...stars.keys()].slice(winners), LUNCH = V + 22.6;
  const title = !top ? "WINNER!" : alone ? "YOU DID IT!" : winners > 3 ? `${winners} WINNERS!` : best.map((i) => stars[i].name.toUpperCase()).join(", ").replace(/, ([^,]*)$/, " AND $1") + (winners > 1 ? " WIN!" : " WINS!");
  /** The winners side by side round x. fn moves each one: (place, i) -> [dx, dy, options]. */
  const gang = (x, y, d, fn = () => []) => { const s = d * Math.min(1, 2.1 / (1 + (winners - 1) * 0.62)), gap = s * 0.98; best.forEach((i, n) => { const [dx = 0, dy = 0, o] = fn(n); chip(i, x + (n - (winners - 1) / 2) * gap + dx, y + (d - s) / 2 + dy, s, o); }); };
  const WORDS = ["LOTS", "SOME", "NOT MUCH", "HARDLY ANY", "NOTHING"], SPEND = [[V + 12.7, 0.58, "LIMO"], [V + 14.6, 0.27, "GOLD BATH"], [V + 17.7, 0.08, "A CASTLE"], [LUNCH + 3.2, 0, "LUNCH"]];
  /** What is left of the money, across the top, with what it just went on. */
  function purse(T) {
    let n = 1, step = 0, last = null; for (const [i, [from, to, what]] of SPEND.entries()) if (T > from) { n = lerp(n, to, ease((T - from) / 1.1)); step = i + 1; last = [from, what]; } const show = top ? money(T > SPEND[3][0] + 1.1 ? 0 : Math.max(100, Math.round(top * n / 100) * 100)) : WORDS[step], v = last ? T - last[0] : 9;
    X.fillStyle = "rgba(6,30,26,.82)"; X.beginPath(); X.roundRect(500, 34, 600, 122, 61); X.fill(); X.strokeStyle = "#e0b54a"; X.lineWidth = 6; X.stroke(); k.letters(X, 96); X.fillStyle = step === 4 && v > 1.1 ? "#ff5a5a" : v < 0.9 ? "#ffb3a8" : "#fff"; X.fillText(show, 800 + (v < 0.7 ? sin(v * 80) * 5 : 0), 100);
    if (last && v < 1.7) { X.save(); X.globalAlpha = clamp((1.7 - v) / 0.3); say(`− ${last[1]}`, 1290, 98, 72, T, last[0], 1e9, { fill: "#ffd76a", turn: -0.05 }); X.restore(); }
  }
  const DOOR = [800, 248, 340];
  function burstOut(T, t) { // to the end of the band's first bar
    const s = T - V, open = ease((s + 0.05) / 0.35); camera(800, lerp(430, 450, open), lerp(1.3, 1.06, easeOut(s / 0.5))); if (s < 0) X.translate(sin(T * 90) * 5 * T, cos(T * 77) * 4 * T); shake(s, 24); vault(false); const [x, y, r] = DOOR;
    if (s > -0.05) { X.save(); X.beginPath(); X.arc(x, y, r * 0.93, 0, 7); X.fillStyle = "#6b4a12"; X.fill(); X.clip(); glow(x, y, 420, "255,236,160", 1); rays(x, y, T, 0.35); X.restore(); X.save(); X.beginPath(); X.arc(x - r * 1.5 * open, y, r * 0.93, 0, 7); at(x - r * open, y, () => { X.beginPath(); X.arc(0, 0, r * 0.93, 0, 7); X.clip(); X.drawImage(PICS.vault, 1000 - 340, 428 - 340, 680, 680, -340, -340, 680, 680); }, { sx: lerp(1, 0.16, open) }); X.restore(); X.save(); X.globalCompositeOperation = "screen"; glow(x, y, 900, "255,226,140", 0.7 * clamp(1.4 - s)); X.restore(); }
    else { X.save(); X.globalCompositeOperation = "screen"; X.strokeStyle = `rgba(255,220,120,${0.3 + 0.6 * T / V})`; X.lineWidth = 10 + 12 * T / V; X.beginPath(); X.arc(x, y, r * 0.95, 0, 7); X.stroke(); X.restore(); }
    burst(x, y + 60, s, 60, 1250, 1); burst(x, y + 60, s - 0.45, 40, 1100, 70); if (s > 0.05) { const u = clamp((s - 0.05) / 1.1); shadow(800, 838, 190 * u); gang(800, lerp(y, 640, u) - sin(u * PI) * 210, lerp(80, 330, easeOut(u)), () => [0, 0, { turn: (1 - u) * -12 }]); }
  }
  function hero(T) { // "One last million! (One last million!)  Sitting in the vault!"
    const s = T - V, beat = abs(sin(s * PI * 2)); camera(800, 450, 1.02 + 0.015 * beat); vault(false); X.fillStyle = "rgba(20,60,50,.45)"; X.fillRect(-100, -100, 1900, 1200); rays(800, 520, T, 0.17); rain(s, 46, 460, 9); X.drawImage(heap, -40, 650, 1680, 346); shadow(800, 740, 170, 0.3); gang(800, 622, 270, (n) => [0, -abs(sin(s * PI + n)) * 46, { turn: sin(s * PI * 2 + n) * 0.1 }]);
    flat(title, 800, 108, k.fits(title, 168, 1400), T, V + 2.06); if (top) say(winners > 1 ? `${money(top)} EACH` : money(top), 800, 252, 132, T, V + 3.84, 1e9, { fill: "#ffd76a" }); else say("RICH AT LAST!", 800, 252, 118, T, V + 3.84, 1e9, { fill: "#ffd76a" });
    rest.slice(0, 6).forEach((i, n, l) => { const t = s - 6.0 - n * 0.08, left = n < l.length / 2, x = left ? 130 + n * 170 : 1470 - (l.length - 1 - n) * 170; if (t > 0) chip(i, x, lerp(1050, 790, spring(t / 0.35)), 150, { turn: (left ? 1 : -1) * 0.22 }); }); // here they come
  }
  const SIGNS = ["BEST\nFRIEND!", "COUSIN?", "I ALWAYS\nLIKED YOU", "REMEMBER\nME?", "WE MET\nONCE", "LEND US\nA BIT?", "SAME\nHAIRDO!"];
  function friends(T) { // "And if you lose it, honey, it's your own fault!"  everybody loves a winner
    const s = T - V, t = s - 7.95, x = lerp(-240, 1900, ease((s - 8.1) / 4.6)); camera(800, 450, 1); vault(false); X.fillStyle = "rgba(16,50,44,.35)"; X.fillRect(0, 0, W, H); X.fillStyle = "#a91d2c"; X.beginPath(); X.moveTo(0, 742); X.lineTo(W, 742); X.lineTo(W, 868); X.lineTo(0, 868); X.fill(); X.fillStyle = "#e0b54a"; X.fillRect(0, 742, W, 7); X.fillRect(0, 861, W, 7);
    const crowd = [...rest.map((i, n) => [i, SIGNS[n]]), ["solicitor", "YOUR\nLAWYER!"], ["stable", "NEIGH!"]].slice(-8), gap = 1500 / crowd.length;
    crowd.forEach(([i, words], n) => { const px = 800 + (n - (crowd.length - 1) / 2) * gap, near = exp(-(((x - px) / 260) ** 2)), up = spring((t - n * 0.07) / 0.35), y = lerp(1000, 610, up) - abs(sin(s * PI * 2 + n * 1.3)) * (14 + near * 40), w = Math.min(196, gap * 0.98); placard(words, px + (n % 2 ? 30 : -30), y - 10, w, sin(s * 7 + n) * 0.1, 104 + (n % 2) * 108); if (i === "solicitor") put(i, px, y - 10, 150, { turn: near * 0.1 }); else if (i === "stable") put(i, px, y + 75, 150, { foot: true, turn: sin(s * 6) * 0.05 }); else chip(i, px, y, 148, { turn: clamp((x - px) / 300, -1, 1) * 0.2 }); });
    shadow(x, 846, 110); gang(x, 716 - abs(sin(s * PI * 2)) * 14, 230, () => [0, 0, { turn: sin(s * 5) * 0.08 }]); for (let i = 0; i < 8; i++) k.note(i, x - 190 - i * 74, 806 + sin(i * 9) * 26, 88, i * 2.2);
  }
  /** The longest limo there is, its back at x. */
  function limo(x, y, h, len) { const p = PICS.limo, z = h / p.height, end = 150 * z, mid = 96; X.drawImage(p, 0, 0, 150, p.height, x, y - h, end + 1, h); let a = x + end; const step = mid * z; for (let i = 0; i < len; i++, a += step) X.drawImage(p, 212, 0, mid, p.height, a, y - h, step + 1, h); X.drawImage(p, p.width - 150, 0, 150, p.height, a, y - h, end, h); }
  function longLimo(T) { // "Take your share and run"
    const s = T - V, t = s - 12.55, g = X.createLinearGradient(0, 0, 0, 640); g.addColorStop(0, "#23306b"); g.addColorStop(1, "#f29a6b"); X.fillStyle = g; X.fillRect(0, 0, W, H); glow(1250, 560, 500, "255,214,140", 0.7); for (const [f, c, base] of [[0.3, "#3b3a72", 330], [0.7, "#262650", 250]]) { X.fillStyle = c; for (let i = 0; i < 24; i++) { const w = 120 + noise(i) * 60, hh = base * (0.5 + noise(i + 7)), x = ((i * 150 - t * 900 * f) % 2400 + 2400) % 2400 - 300; X.fillRect(x, 640 - hh, w, hh + 10); X.fillStyle = "rgba(255,224,140,.5)"; for (let j = 0; j < 9; j++) if (noise(i * 9 + j) > 0.45) X.fillRect(x + 18 + (j % 3) * 32, 660 - hh + Math.floor(j / 3) * 44, 14, 20); X.fillStyle = c; } }
    X.fillStyle = "#3a3d44"; X.fillRect(0, 640, W, 260); X.fillStyle = "#ffe9a8"; for (let i = 0; i < 9; i++) X.fillRect(((i * 260 - t * 1900) % 2340 + 2340) % 2340 - 260, 812, 130, 12);
    const back = 560 - t * 820 + easeIn(t / 2) * 200, bob = sin(s * 30) * 2, front = back + 3140; gang(back + 900, 520 + bob - abs(sin(s * 6)) * 12, 190, () => [0, 0, { turn: 0.1 + sin(s * 6) * 0.07 }]); X.fillStyle = "rgba(0,0,0,.35)"; X.fillRect(back + 20, 740, front - back, 18); limo(back, 752 + bob, 178, 13); for (let i = 0; i < 7; i++) k.note(i, back + 620 - i * 120 - noise(i) * 60, 430 - noise(i + 4) * 130 + sin(s * 7 + i) * 20, 96, s * 6 + i); purse(T);
  }
  function bath(T) { // "or stay and have some fun"
    const s = T - V, t = s - 14.5; X.fillStyle = "#7fc6c0"; X.fillRect(0, 0, W, H); X.strokeStyle = "rgba(255,255,255,.5)"; X.lineWidth = 5; for (let x = 0; x < W; x += 110) { X.beginPath(); X.moveTo(x, 0); X.lineTo(x, 700); X.stroke(); } for (let y = 40; y < 700; y += 110) { X.beginPath(); X.moveTo(0, y); X.lineTo(W, y); X.stroke(); } X.fillStyle = "#e8dcc4"; X.fillRect(0, 700, W, 200); X.fillStyle = "#c9b891"; X.fillRect(0, 700, W, 10); glow(800, 420, 640, "255,250,220", 0.55); rays(800, 470, T, 0.12);
    const w = 700, hh = w * PICS.bath.height / PICS.bath.width, top0 = 830 - hh, slip = abs(sin(s * PI * 2)) * 26; shadow(800, 826, 310); X.save(); X.beginPath(); X.rect(0, 0, W, top0 + hh * 0.42); X.clip(); gang(770, top0 + hh * 0.14 - slip + (1 - spring(t / 0.3)) * -500, 250, (n) => [0, 0, { turn: sin(s * PI * 2 + n) * 0.13 }]); X.restore();
    X.save(); X.beginPath(); X.rect(0, top0 + hh * 0.27, W, hh); X.clip(); put("bath", 800, 830, w, { foot: true }); X.restore(); for (let i = 0; i < 26; i++) { const u = (s * 0.5 + noise(i)) % 1, r = 10 + noise(i + 5) * 30; X.strokeStyle = `rgba(255,255,255,${0.9 * (1 - u)})`; X.lineWidth = 4; X.fillStyle = `rgba(255,255,255,${0.35 * (1 - u)})`; X.beginPath(); X.arc(430 + noise(i * 3) * 700 + sin(s * 2 + i) * 20, 520 - u * 480, r, 0, 7); X.fill(); X.stroke(); } for (let i = 0; i < 16; i++) k.note(i, 540 + i * 34, top0 + hh * 0.3 + sin(s * 5 + i) * 7, 96, noise(i) * 2 - 1); burst(800, top0 + 90, t - 0.12, 22, 760, 21); purse(T);
  }
  function castle(T) { // "'Cause it's the last million, baby"  the castle is not quite the one in the brochure
    const s = T - V, t = s - 16.42, real = s - 17.72, g = X.createLinearGradient(0, 0, 0, 700); g.addColorStop(0, "#58a9ea"); g.addColorStop(1, "#d6effc"); X.fillStyle = g; X.fillRect(0, 0, W, H); X.fillStyle = "#6fb653"; X.beginPath(); X.ellipse(800, 1010, 1300, 330, 0, 0, 7); X.fill();
    if (real < 0) { camera(800, 520, 1 + t * 0.06); glow(800, 420, 600, "255,246,200", 0.8); put("castle", 800, 800, 490, { foot: true }); gang(290, 740, 190, () => [0, -abs(sin(s * 8)) * 26, { turn: 0.12 }]); X.fillStyle = "#8a5a2c"; X.fillRect(1254, 640, 18, 190); X.fillStyle = "#fffaf0"; X.fillRect(1090, 560, 350, 130); k.letters(X, 74); X.fillStyle = "#c0212f"; X.fillText("FOR SALE", 1265, 628); if (s > 17.1) at(1265, 628, () => { X.strokeStyle = "#1f7a3f"; X.lineWidth = 8; X.fillStyle = "#fff"; X.beginPath(); X.rect(-150, -44, 300, 88); X.fill(); X.stroke(); k.letters(X, 84); X.fillStyle = "#1f7a3f"; X.fillText("SOLD!", 0, 4); }, { turn: -0.14, sx: lerp(2, 1, spring((s - 17.1) / 0.2)), sy: lerp(2, 1, spring((s - 17.1) / 0.2)) }); }
    else { shake(real, 14); const w = 520, up = abs(sin(s * PI)); shadow(800, 826, 330); put("bouncy", 800, 832, w, { foot: true, sx: 1 + (1 - up) * 0.05, sy: spring(real / 0.3) * (1 - (1 - up) * 0.08) }); gang(800, 700 - up * 330, 190, (n) => [sin(s * 2 + n * 2) * 60, 0, { turn: s * 4 + n }]); say("NOT THAT\nONE.", 270, 420, 120, T, V + 17.85, V + 18.9); }
    X.setTransform(X.canvas.width / W, 0, 0, X.canvas.width / W, 0, 0); purse(T);
  }
  function barbados(T) { // "and there's only one!"  then lunch
    const s = T - V, t = s - 19.7, l = T - LUNCH, talk = (l > 0.2 && l < 2.3) || (l > 3 && l < 4.3), x0 = 440, land = clamp((s - 19.8) / 1.0), hit = s - 20.84, over = l - 4.9; shake(hit, 14); camera(800, 450, 1); wall("beach"); put("stable", 330, 560, 120, { foot: true });
    put("goldie", 1370, 490 - (talk ? abs(sin(T * 10)) * 16 : 0), l > -0.35 ? lerp(230, 380, spring((l + 0.35) / 0.35)) : 230, { turn: sin(T * 2.4) * 0.05 + (l > 0 ? -0.08 : 0) });
    const fallen = ease(over / 0.25); shadow(x0, 806, 150 * land); if (hit > 0 && hit < 0.7) { X.fillStyle = `rgba(250,232,200,${1 - hit / 0.7})`; for (let i = 0; i < 18; i++) { X.beginPath(); X.arc(x0 + (i - 9) * 30 * (0.5 + hit * 2), 800 - sin(hit / 0.7 * PI) * (40 + noise(i) * 110), 16, 0, 7); X.fill(); } } gang(x0, lerp(-200, 690, land * land) - (hit > 0 ? exp(-hit * 4) * abs(sin(hit * 9)) * 90 : 0) - (l > 0 && l < 2.6 ? abs(sin(T * 8)) * 16 : 0), 250, (n) => [0, fallen * 34, { turn: (1 - land) * -9 + fallen * 1.35 + (over < 0 && hit > 0.6 ? sin(T * 3 + n) * 0.06 : 0), sy: hit > 0 && hit < 0.16 ? 0.84 : l > 3.2 && over < 0 ? 1.05 : 1 }]);
    const b = l - 3.0; if (b > 0) { const long = easeOut(b / 1.0) * 610, bx = 950, by = 236; X.save(); X.beginPath(); X.rect(bx - 200, by - 10, 400, long + 12); X.clip(); X.fillStyle = "#fffdf4"; X.fillRect(bx - 150, by, 300, 640); k.letters(X, 56); X.fillStyle = "#c0212f"; X.fillText("LUNCH", bx, by + 52); ["Lobster", "Another lobster", "Lobster for horse", "Cocktails", "More cocktails", "Parrot (damage)", "Tip"].forEach((r, i) => { X.font = '700 29px "Open Sans"'; X.letterSpacing = "0px"; X.fillStyle = "#2b2b2b"; X.fillText(r, bx, by + 122 + i * 54); }); X.fillStyle = "#23302c"; X.fillRect(bx - 130, by + 484, 260, 5); k.letters(X, 40); X.fillText("TOTAL: ALL OF IT", bx, by + 540); X.restore(); X.fillStyle = "#e4dcc6"; X.beginPath(); X.roundRect(bx - 158, by + long - 14, 316, 30, 15); X.fill(); }
    say("Darling! You won!", 1130, 800, 100, T, LUNCH + 0.25, LUNCH + 2.7); say("Lunch is on you.", 1350, 800, 70, T, LUNCH + 3.0, LUNCH + 4.75, { fill: "#ffd76a" }); say("Worth it.", x0, 430, 120, T, LUNCH + 5.7); purse(T);
  }
  return k.reel([[0, burstOut], [V + 2.02, hero], [V + 7.95, friends], [V + 12.55, longLimo], [V + 14.5, bath], [V + 16.42, castle], [V + 19.7, barbados]], V + 29.6);
}
