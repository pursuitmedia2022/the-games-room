// The Last Million's two films. GOLDIE_FILM, before the first game: 11 seconds and nobody talks (Kevin 2026-12-27: "For the rest you decide on what the premise should be"). The family is in
// floods of tears for Great Aunt Goldie. The case opens on one last bag of money, the tears stop, and the fight starts. winFilm(best, top), when somebody walks out with money: the winner goes
// shopping, and Goldie finds them. They star the chips of whoever is playing. lib/film.js plays them; the sound is tools/sounds/shortintros.py dearauntgoldie and tools/sounds/lastmillion.py (the winner's).
// TO CHANGE A FILM: edit the scenes, then film the TVs' copy again (tools/million/film.mjs).
import { castOf } from "./film.js";
import { money } from "./vault.js";

const W = 1600, H = 900, S = 4.5, FROM = 16.42, V = 1.2; // S: when the song comes in, from FROM seconds into it. V: when it starts in the win film
const FACE = '"Big Shoulders Display"', DIR = "/brand/last-million/", PICS = {}; let loading = null;
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n.split("/").pop().split(".")[0]] = i; done(true); }; i.onerror = () => done(false); i.src = n[0] === "/" ? n : `${DIR}${n}.webp`; });
const FILES = [...["room", "beach", "goldie", "solicitor", "castle", "stable", "limo", "bath", "bouncy"].map((n) => `film/${n}`), "vault", "tank0", "tank12", "note0", "note1", "note2", "note5", "/brand/games/last-million.svg"];
/** Fetch everything both films need, while people are still in the lobby. */
const load = () => (loading ||= Promise.all([...FILES.map(pic), Promise.resolve(document.fonts?.load(`900 60px ${FACE}`)).catch(() => null)])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));

export const GOLDIE_FILM = { label: "The Last Million intro film", song: "dearauntgoldie", length: S + 7, video: DIR + "film/intro.mp4", busy: S + 1, load, make: async (ctx, players) => intro(ctx, await castOf(players, ["shock", "flat", "sly"])) };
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
  const chip = (i, x, y, d, o) => at(x, y, () => X.drawImage(stars[i][o?.mood] || stars[i].chip, -d * 0.72, -d * 0.83, d * 1.44, d * 1.5), o);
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

/* ---------- before the game: dear Aunt Goldie ---------- */
export function intro(X, stars) {
  const k = kit(X, stars), { at, camera, shake, shadow, chip, put, wall, note, rain, burst, rays, glow, tears, sack } = k, all = [...stars.keys()], rowX = (n) => 156 + n * 184;
  const CREAK = 1.75, STOP = 2.5, LOGO = S + 3.33, CASE = [560, 470], song = (T) => T - S + FROM;
  const grey = (() => { const p = PICS.goldie, [c, g] = sheet(p.width, p.height); g.filter = "grayscale(1) sepia(.25) brightness(.92)"; g.drawImage(p, 0, 0); return c; })();
  /** The portrait over the desk: in mourning, and then on the beach, where she really is. */
  function portrait(sunny) {
    X.save(); X.beginPath(); X.rect(668, 74, 266, 292); X.clip(); X.fillStyle = "#3a3f38"; X.fillRect(660, 60, 290, 320); glow(800, 200, 220, "190,190,175", 0.6); X.drawImage(grey, 676, 128, 250, 250 * grey.height / grey.width);
    if (sunny > 0) { X.beginPath(); X.rect(668, 74, 266, 292 * sunny); X.clip(); X.drawImage(PICS.beach, 300, 60, 560, 660, 660, 60, 290, 320); put("goldie", 800, 236, 262); } X.restore();
  }
  const desk = () => X.drawImage(PICS.room, 216, 371, 856, 184, 270, 464, 1070, 230); // again, in front of the solicitor
  /** The solicitor's case. open: 0 shut, 1 wide open. */
  function box(open, T, full = true) {
    const [x, y] = CASE, w = 250, h = 92; shadow(x, y + 4, 140, 0.4); const lid = lerp(26, -118, open); if (open > 0) { X.save(); X.globalCompositeOperation = "screen"; glow(x, y - 90, Math.max(1, 330 * open + sin(T * 6) * 14 * open), "255,220,120", 0.9 * open); X.restore(); }
    X.fillStyle = "#5a2f14"; X.beginPath(); X.roundRect(x - w / 2, y - h + Math.min(0, lid), w, abs(lid) + 14, 10); X.fill(); if (open > 0.2) { X.fillStyle = "#b03a4a"; X.beginPath(); X.roundRect(x - w / 2 + 14, y - h + lid + 12, w - 28, Math.max(1, abs(lid) - 14), 6); X.fill(); }
    if (full && open > 0) sack(x, y - h + 60, 170 * spring(open), sin(T * 3) * 0.03); const g = X.createLinearGradient(0, y - h, 0, y); g.addColorStop(0, "#8f5226"); g.addColorStop(1, "#5c3013"); X.fillStyle = g; X.beginPath(); X.roundRect(x - w / 2, y - h + 14, w, h - 14, 12); X.fill(); X.fillStyle = "#e0b54a"; for (const s of [-1, 1]) { X.beginPath(); X.roundRect(x + s * 74 - 13, y - h + 8, 26, 30, 4); X.fill(); }
  }
  function reading(T) { // sob, sob, sob. Creak
    const open = ease((T - CREAK) / 0.55), dry = clamp((T - STOP) / 0.14), greed = T > 3.55, near = ease((T - CREAK) / 0.7) * (1 - ease((T - 3.45) / 0.3)); camera(lerp(800, 690, near), lerp(490, 505, near), lerp(1.04, 1.15, near)); wall("room"); portrait(0); put("solicitor", 1120, 372, 236, { turn: sin(T * 2.2) * 0.02 }); desk(); box(open, T);
    all.forEach((i, n) => { const sad = 1 - dry, x = rowX(n) + sin(T * (9 + n % 3) + n) * 5 * sad, y = 770 - abs(sin(T * (6.5 + n % 3 * 0.6) + n)) * 22 * sad, d = 164, to = clamp((CASE[0] - rowX(n)) / 700, -1, 1); X.fillStyle = `rgba(143,216,255,${0.5 * clamp(T / 1.2)})`; X.beginPath(); X.ellipse(rowX(n), 862, 84 * clamp(0.3 + T / 1.6), 12 * clamp(0.3 + T / 1.6), 0, 0, 7); X.fill(); shadow(rowX(n), 854, 62);
      chip(i, x, y, d, { mood: greed ? "sly" : "shock", turn: greed ? (n % 2 ? -1 : 1) * 0.17 * ease((T - 3.55) / 0.15) * (T > 4.0 ? -1 : 1) : dry ? to * 0.2 : sin(T * 5 + n) * 0.08, sy: T > STOP && T < STOP + 0.2 ? 1.08 : 1 }); tears(x, y, d, T, sad, n); });
  }
  const puffs = (T, x, y, rx, ry, n, seed, r) => { for (let i = 0; i < n; i++) { const a = i * 2.4 + T * 2, u = Math.sqrt((i + 0.5) / n), px = x + cos(a) * rx * u, py = y + sin(a) * ry * u, s = r * (0.8 + 0.25 * sin(T * 11 + i * 1.7)); const g = X.createRadialGradient(px - s * 0.3, py - s * 0.4, 0, px, py, s); g.addColorStop(0, "#fffaf0"); g.addColorStop(0.7, "#ecd9bd"); g.addColorStop(1, "rgba(214,188,150,.9)"); X.fillStyle = g; X.beginPath(); X.arc(px, py, s, 0, 7); X.fill(); } };
  function fight(T) { // "'Cause it's the last million, baby"
    const t = T - S, b = song(T), wide = ease(t / 0.5); camera(800, lerp(500, 475, wide), lerp(1.2, 1.02, wide)); shake(t % 0.4, 9); wall("room"); portrait(easeOut((t - 0.35) / 0.3)); const spun = t - 0.3; put("solicitor", lerp(1120, 1330, ease(spun / 0.6)), 372 - (spun > 0 ? abs(sin(spun * 7)) * 60 : 0), 220, { turn: spun > 0 ? spun * 12 : 0 }); desk(); box(1, T, t < 0.18);
    const cx = 800, cy = 660, grow = spring(t / 0.35); shadow(cx, 850, 520 * grow, 0.4); all.forEach((i, n) => { const a = n * 0.785 + t * 3, r = 1 + 0.14 * sin(T * 17 + n * 2), to = [cx + cos(a) * 470 * r, cy + sin(a) * 175 * r]; chip(i, lerp(rowX(n), to[0], clamp(t / 0.3)), lerp(770, to[1], clamp(t / 0.3)) - sin(clamp(t / 0.3) * PI) * 160, 168, { mood: n % 2 ? "shock" : "sly", turn: T * (n % 2 ? 8 : -7) + n }); });
    puffs(T, cx, cy, 400 * grow, 150 * grow, 26, 0, 96 * grow); for (let i = 0; i < 3; i++) { const c = Math.floor(T * 4 + i * 0.33) + i * 11, u = (T * 4 + i * 0.33) % 1, a = noise(c + 3) * 6.283; chip(Math.floor(noise(c) * 8), cx + cos(a) * 290, cy + sin(a) * 100, 210 * sin(u * PI), { mood: noise(c + 9) > 0.5 ? "shock" : "flat", turn: (noise(c + 5) - 0.5) * 2.4 }); }
    puffs(-T, cx, cy + 40, 330 * grow, 100 * grow, 9, 5, 84 * grow); sack(cx + sin(b * PI * 2) * 210, cy - 130 - abs(sin(b * PI * 2)) * 190 * grow, 190, sin(T * 9) * 0.4); for (let i = 0; i < 12; i++) { const u = (t * 1.3 + noise(i)) % 1, a = -PI * noise(i + 20); note(i, cx + cos(a) * u * 900, cy + sin(a) * u * 620 + u * u * 260, 100, T * 7 + i); }
  }
  function onlyOne(T) { // "and there's only one!"
    const t = T - LOGO, s = song(T), stab = s - 20.84; X.fillStyle = "#17463c"; X.fillRect(0, 0, W, H); glow(800, 340, 900, "70,150,120", 0.75); rays(800, 340, T, 0.1); shake(stab, 12); if (stab > 0) rain(s, 30, 340, 5); burst(800, 420, stab, 26, 950, 3);
    const z = lerp(0.2, 1, spring(t / 0.35)) * (stab > 0 ? 1 + exp(-stab * 6) * 0.08 : 1); at(800, 330, () => X.drawImage(PICS["last-million"], -560, -315, 1120, 630), { sx: z, sy: z });
    all.forEach((i, n) => { const up = spring((t - 0.1 - n * 0.04) / 0.35); chip(i, 116 + n * 152, lerp(1050, 768, up) - abs(sin(s * PI * 2 + n * 0.4)) * 24, 134, { turn: 0.06 + sin(s * 5 + n) * 0.07 }); });
    put("goldie", 1420, lerp(1300, 700, spring((s - 20.75) / 0.4)) - abs(sin(s * 5)) * 8, 340, { turn: -0.08 + sin(s * 3) * 0.05 });
  }
  return k.reel([[0, reading], [S, fight], [LOGO, onlyOne]], GOLDIE_FILM.length);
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
