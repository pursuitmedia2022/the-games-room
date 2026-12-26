// Five Dice's two films. TACHE_FILM, before the first game: 12 seconds and nobody talks (Kevin 2026-12-26). The saloon goes quiet, the Sheriff turns round, and his
// moustache is gone. Everybody tries very hard not to laugh. The horse is wearing it. Then the last chorus of the song. rideFilm(best, top), for the winner: they ride that horse
// into the sunset with the whole town falling out of the saloon behind them ("2. The getaway"). Both star the chips of whoever is playing. lib/film.js plays them;
// the sound is one soundtrack each (tools/sounds/shortintros.py stolentache and fivedicefilm.py), and the pictures come from tools/five-dice/filmpack.py.
// TO CHANGE A FILM: edit the scenes, then film the slow TVs' copy again (tools/five-dice/film.mjs) and its still (tools/films/stills.py).
import { castOf } from "./film.js";

const W = 1600, H = 900, S = 4.4, IN = 17.15, LONG = S + 8.18, C = 19; // S: when the song starts in the intro, IN seconds into it; C: its last chorus in the ride. The scenes after them land on the word being sung.
const FACE = "Smokum", SANS = '"Open Sans"', DIR = "/brand/five-dice/", PICS = {}; let loading = null;
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n.split("/").pop()] = i; done(true); }; i.onerror = () => done(false); i.src = `${DIR}${n}.webp`; });
const FILES = [...["street", "desert", "wall", "doorl", "doorr", "sheriff0", "sheriff1", "sheriff2", "sheriff3", "horse", "tache", "run0", "run1"].map((n) => `film/${n}`), "saloon", "poster", "in6", "in5", "up6-rest"];
/** Fetch everything both films need, while people are still in the lobby. */
const load = () => (loading ||= Promise.all([...FILES.map(pic), Promise.resolve(document.fonts?.load(`60px ${FACE}`)).catch(() => null)])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));

export const TACHE_FILM = { label: "The Five Dice intro film", song: "stolentache", length: LONG, video: DIR + "film/intro.mp4", busy: 10, load, make: async (ctx, players) => intro(ctx, await castOf(players, ["shock", "flat"])) };
/** The winner's film. best = the players who won, top = their bounty (0 = say no names or money, for the slow TVs' copy, which is the same whoever wins). */
export const rideFilm = (best, top) => ({ label: "The winner's film", song: "getawayride", length: C + 12.6, video: DIR + "film/win.mp4", busy: 12, load,
  make: async (ctx, players) => ride(ctx, await castOf([...best, ...players.filter((p) => !best.includes(p))]), Math.min(8, best.length), top) });

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const sheet = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
const { sin, cos, abs, PI, exp } = Math;
const dollars = (n) => `$${Math.round(n).toLocaleString("en-US")}`;

/* ---------- what both films draw with ---------- */
function kit(X, stars) {
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  const camera = (x, y, zoom) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); };
  const shake = (t, much = 16) => { if (t >= 0 && t < 0.45) { const k = much * (1 - t / 0.45); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const shadow = (x, y, w, a = 0.35) => { X.fillStyle = `rgba(20,8,2,${a})`; X.beginPath(); X.ellipse(x, y, w, w * 0.13, 0, 0, 7); X.fill(); };
  /** One of the players. x, y = the middle of the chip, d = how wide it is. */
  const chip = (i, x, y, d, o) => at(x, y, () => X.drawImage(stars[i].chip, -d * 0.72, -d * 0.83, d * 1.44, d * 1.5), o);
  /** A picture by its middle, w wide. foot: x, y is the middle of its bottom edge instead. */
  const put = (n, x, y, w, o = {}) => { const p = PICS[n], h = w * p.height / p.width; at(x, y, () => X.drawImage(p, -w / 2, o.foot ? -h : -h / 2, w, h), o); };
  const wall = (n) => X.drawImage(PICS[n], 0, 0, W, H);
  const saloon = () => X.drawImage(PICS.saloon, -215, -180, 2030, 1260);
  /** The Sheriff: 0 smug, 1 screaming, 2 furious, 3 overjoyed. x, y = the middle of the chip. tache: he has his moustache on. */
  const sheriff = (mood, x, y, d, o = {}) => at(x, y, () => { const k = d / 550; X.drawImage(PICS[`sheriff${mood}`], -405 * k, -561 * k, 810 * k, 850 * k); if (o.tache) put("tache", 0, 92 * k, 520 * k); }, o);
  const glow = (x, y, r, c = "255,206,120", a = 0.8) => { const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); };
  const rays = (x, y, T, a = 0.14, n = 14) => { X.fillStyle = `rgba(255,226,150,${a})`; for (let i = 0; i < n; i++) { const b = i / n * 2 * PI + T * 0.3; X.beginPath(); X.moveTo(x, y); X.lineTo(x + cos(b) * 1900, y + sin(b) * 1900); X.lineTo(x + cos(b + PI / n) * 1900, y + sin(b + PI / n) * 1900); X.fill(); } };
  // Smokum has no readable digits, so anything with a number in it is Open Sans
  const letters = (g, size, text = "") => { g.font = /\d/.test(text) ? `800 ${size * 0.8}px ${SANS}` : `400 ${size}px ${FACE}, serif`; g.letterSpacing = `${size * 0.03}px`; g.textAlign = "center"; g.textBaseline = "middle"; };
  /** The biggest size up to `size` at which the words are no wider than w. */
  const fits = (text, size, w) => { letters(X, size, text); const m = Math.max(...text.split("\n").map((s) => X.measureText(s).width)); return m > w ? size * w / m : size; };
  /** What somebody says or the song sings, in big letters with a dark edge. */
  function say(text, x, y, size, T, from, to = 1e9, { turn = 0, fill = "#fff3da" } = {}) {
    const t = T - from; if (t < 0 || T > to) return; const k = lerp(0.6, 1, spring(t / 0.22));
    X.save(); X.globalAlpha = clamp(t / 0.06) * clamp((to - T) / 0.1); X.translate(x, y); X.rotate(turn); X.scale(k, k); letters(X, size, text); X.lineJoin = "round";
    text.split("\n").forEach((s, i, l) => { const v = (i - (l.length - 1) / 2) * size * 1.02; X.strokeStyle = "rgba(24,8,2,.4)"; X.lineWidth = size * 0.28; X.strokeText(s, 0, v + 4); X.strokeStyle = "rgba(34,12,4,.96)"; X.lineWidth = size * 0.16; X.strokeText(s, 0, v + 1); X.fillStyle = fill; X.fillText(s, 0, v); }); X.restore();
  }
  /** The same, but it stays put while the camera moves. */
  const flat = (...a) => { X.save(); const q = X.canvas.width / W; X.setTransform(q, 0, 0, q, 0, 0); say(...a); X.restore(); };
  const sheets = {}; // the posters, without the money
  /** A wanted poster by its middle, w wide. who: a player, or a picture's name. tache: somebody has drawn a moustache on it. */
  const poster = (who, x, y, w, { sum = null, word = "WANTED", red = false, tache = false, ...o } = {}) => {
    const key = `${who}${word}${red}${tache}`, c = (sheets[key] ||= (() => { const [c, g] = sheet(480, 580); g.drawImage(PICS.poster, 0, 0, 480, 580); const s = word.length > 7 ? 70 : 92; letters(g, s, word); g.fillStyle = red ? "#b3261a" : "#3a1c0b"; g.fillText(word, 240, 122); g.fillRect(70, 166, 340, 5);
      if (who === "horse") { const p = PICS.horse; g.drawImage(p, 80, 176, 320, 320 * p.height / p.width); g.fillRect(150, 444, 180, 4); } else { g.drawImage(stars[who].chip, 240 - 176 * 0.72, 322 - 176 * 0.83, 176 * 1.44, 176 * 1.5); if (tache) { const p = PICS.tache; g.drawImage(p, 148, 316, 184, 184 * p.height / p.width); } } return c; })());
    at(x, y, () => { const h = w * 580 / 480; X.fillStyle = "rgba(14,4,0,.4)"; X.fillRect(-w * 0.45 + w * 0.02, -h * 0.45 + w * 0.05, w * 0.92, h * 0.92); X.drawImage(c, -w / 2, -h / 2, w, h); if (sum != null) { X.font = `800 ${w * 0.17}px ${SANS}`; X.letterSpacing = "0px"; X.textAlign = "center"; X.textBaseline = "middle"; X.fillStyle = red ? "#b3261a" : "#3a1c0b"; X.fillText(typeof sum === "number" ? dollars(sum) : sum, 0, h * 0.325); } }, o);
  };
  /** A rolling die: u = 0 to 1 through its roll, landing on n. */
  const die = (n, u, x, y, w) => { const f = clamp(Math.floor(u * 24), 0, 23); X.drawImage(PICS[`in${n}`], (f % 6) * 236, Math.floor(f / 6) * 236, 236, 236, x - w / 2, y - w / 2, w, w); };
  const dust = (x, y, r, a, seed = 0, n = 7) => { for (let i = 0; i < n; i++) { glow(x + (noise(i * 3 + seed) - 0.5) * r * 2.4, y - noise(i * 7 + seed) * r * 0.8, r * (0.55 + noise(i * 5 + seed) * 0.6), "240,204,150", clamp(a * (0.6 + noise(i + seed) * 0.5))); } };
  /** The horse at full gallop to the right, with everyone in `riders` on its back. x, y = its middle, w = how long it is. */
  const gallop = (T, x, y, w, riders, o = {}) => { const k = w / 1010, step = T * 3.4, bob = abs(sin(step * PI)) * 26 * k; at(x, y - bob, () => { put(`run${Math.floor(step) & 1}`, 0, 0, w, { sx: -1 }); const n = riders.length, d = 290 * k * (n > 1 ? 0.8 : 1); riders.forEach((i, r) => { const row = Math.floor(r / 2), side = n > 1 && !(n % 2 && r === n - 1) ? (r % 2 ? 0.46 : -0.46) : 0; chip(i, -40 * k + side * d, -(82 + 118) * k - row * d * 0.86 - abs(sin(step * PI + 0.5)) * 22 * k, d, { turn: sin(step * PI) * 0.07 }); }); }, { turn: sin(step * PI * 1.0) * 0.035, ...o }); };
  /** The saloon doorway from inside, looking out at the sunset. behind() draws what is standing outside. open: each door, -1 to 1. */
  const doorway = (T, behind, open = [0, 0]) => { X.save(); X.beginPath(); X.rect(455, 20, 690, 750); X.clip(); X.drawImage(PICS.desert, 560, 60, 1120, 900, 400, -80, 800, 860); behind?.(); X.restore(); wall("wall");
    const leaf = (n, hinge, x, a) => { const c = cos(a * 1.35), grow = 1 + sin(a * 1.35) * 0.12; at(hinge, 523, () => X.drawImage(PICS[n], x - hinge, -227, 346, 454), { sx: Math.max(0.12, c), sy: grow }); }; leaf("doorl", 456, 450, open[0]); leaf("doorr", 1138, 797, open[1]); };
  const flap = (t) => (t < 0 ? 0 : exp(-t * 1.7) * cos(t * 7)); // a swing door let go
  /** The start and end of every film: the picture is cleared, and the last half second fades to felt green. */
  const reel = (scenes, length) => (T) => { const q = X.canvas.width / W, [from, scene] = scenes.findLast(([a]) => T >= a) || scenes[0]; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#1c0e07"; X.fillRect(0, 0, W, H); X.save(); scene(T, T - from); X.restore(); const out = clamp((T - length + 0.5) / 0.45); if (out) { X.fillStyle = `rgba(16,66,48,${out})`; X.fillRect(0, 0, W, H); } };
  return { X, at, camera, shake, shadow, chip, put, wall, saloon, sheriff, glow, rays, letters, fits, say, flat, poster, die, dust, gallop, doorway, flap, reel };
}

/* ---------- before the game: where is the Sheriff's moustache? ---------- */
export function intro(X, stars) {
  const k = kit(X, stars), { at, camera, shake, shadow, chip, put, wall, saloon, sheriff, glow, rays, say, poster, die, dust, doorway, flap, gallop } = k;
  const all = [...stars.keys()], face = (i, mood, ...a) => { const s = stars[i], was = s.chip; if (mood) s.chip = s[mood]; chip(i, ...a); s.chip = was; };
  /** The Sheriff cut out of the light behind him, and the clean patch where a moustache has been for thirty years. */
  const tint = (n, colour) => { const p = PICS[n], [c, g] = sheet(p.width, p.height); g.drawImage(p, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = colour; g.fillRect(0, 0, c.width, c.height); return c; }, dark = tint("sheriff0", "#1a0a05"), pale = tint("tache", "rgba(255,238,214,.3)");
  const bare = (mood, x, y, d, o = {}) => { sheriff(mood, x, y, d, o); at(x, y, () => { const w = 470 * d / 550, h = w * pale.height / pale.width; X.drawImage(pale, -w / 2, 92 * d / 550 - h / 2, w, h); }, o); };
  /** All eight in two rows, near enough to see their faces. */
  const crowd = (T, mood, y, much, hop) => [...all.slice(4), ...all.slice(0, 4)].forEach((i, n) => { const back = n < Math.max(0, all.length - 4), m = back ? n : n - (all.length - 4), x = (back ? 385 : 250) + m * 300; face(i, mood, x + sin(T * 47 + n * 2) * much, y - (back ? 235 : 0) - hop(n), back ? 215 : 250, { turn: sin(T * 41 + n) * much * 0.006, sx: 1 + much * 0.008 * (1 + sin(T * 33 + n)), sy: 1 - much * 0.005 }); });

  function arrives(T) { // the doors swing, everybody stops, and round he comes, very pleased with himself. There is nothing under his nose
    const t = T - 1.5, near = ease((t - 0.5) / 0.4); camera(800, lerp(460, 505, near), lerp(1.02 + T * 0.02, 1.85, near)); const f = T < 0.3 ? 0 : flap(T - 0.3) * 0.95, inside = ease((T - 0.3) / 0.8); doorway(T, null, [f, f]); if (T > 0.3) glow(800, 480, 430, "255,170,70", 0.25);
    const d = lerp(200, 330, inside), y = lerp(520, 575, inside) - abs(sin(T * 8)) * 16 * (1 - inside), u = clamp(t / 0.3), w = d * 810 / 550, h = d * 850 / 550; shadow(800, y + d * 0.52, d * 0.5); if (T > 0.3 && u < 0.5) at(800, y, () => { X.globalAlpha = clamp((T - 0.3) / 0.15); X.drawImage(dark, -w / 2, -d * 561 / 550, w, h); }, { sx: cos(u * PI) || 0.02 }); else if (T > 0.3) bare(0, 800, y, d, { sx: Math.max(0.05, spring((u - 0.5) * 2)), turn: t > 0.95 ? -0.06 : 0 });
    if (t > 0.95 && t < 1.35) { const q = (t - 0.95) / 0.4; X.save(); X.translate(905, y - 95); X.rotate(t * 5); X.fillStyle = `rgba(255,255,255,${sin(q * PI)})`; for (let i = 0; i < 4; i++) { X.rotate(PI / 2); X.beginPath(); X.moveTo(0, -40 * sin(q * PI)); X.lineTo(6, 0); X.lineTo(-6, 0); X.fill(); } X.restore(); }
    for (const i of [0, 1, 2, 3]) if (all[i] != null) face(all[i], T > 0.4 ? "shock" : null, [130, 300, 1300, 1470][i], 770 - (T > 0.4 ? 40 * sin(clamp((T - 0.4) / 0.25) * PI) : 0), 180, { turn: i < 2 ? 0.12 : -0.12 }); }
  function holding(T, t) { // nobody is laughing. Nobody.
    camera(800 + sin(T * 60) * t * 2, 500, 1.02 + t * 0.09); saloon(); X.fillStyle = "rgba(24,9,2,.25)"; X.fillRect(-300, -300, 2300, 1600); crowd(T, "flat", 640, 1 + easeIn(t / 1.2) * 9, () => 0); }
  function door(T, t) { // munch, munch
    const up = spring(t / 0.3); camera(800, 330, 1.35 + t * 0.12); doorway(T, () => put("horse", 800 + sin(T * 17) * 7, lerp(700, 236, up) + abs(sin(T * 11)) * 7, 430, { turn: sin(T * 5.5) * 0.02 }), [0, 0]); }
  /* ---------- the song: s = where it is ---------- */
  function burst(T, s) { // "let the five dice roll"
    const t = s - IN; camera(800, 480, lerp(1.12, 1, easeOut(t / 0.3))); shake(t, 18); saloon(); crowd(T, null, 590, 0, (n) => abs(sin(s * PI * 2 + n * 0.9)) * 70 + 20); all.slice(0, 5).forEach((_, i) => { const u = clamp((t - i * 0.08) / 1.3), e = 1 - (1 - u) ** 2.3, x = lerp(-120, 480 + i * 160, e), y = lerp(640, 800, e); if (t > i * 0.08) { shadow(x, y + 50, 60, 0.3); die(6, u, x, y - abs(sin(e * PI * 2.4)) * (1 - e) * 170, 190); } }); }
  function slam(T, s, from, horse) { // "Wanted! Wanted!"
    const t = s - from, z = lerp(2.2, 1, easeIn(t / 0.13)); X.save(); camera(800, 450, 1.1); wall("street"); X.restore(); X.fillStyle = "rgba(70,18,4,.55)"; X.fillRect(0, 0, W, H); rays(800, 450, T, 0.13); shake(t, 20); if (horse) poster("horse", 800, 450, 660, { turn: -0.05, sx: z, sy: z }); else { const y = 520 - abs(sin(T * 14)) * 24; bare(1, 800, y, 470 * z, { turn: sin(T * 12) * 0.05, sy: 1 + sin(T * 38) * 0.03 }); } }
  function away(T, s) { // "there's a price upon my soul"
    const t = s - 20.7, x = lerp(-300, 1150, easeOut(t / 1.1)) + t * 60, far = t * 110; X.drawImage(PICS.desert, 0, 0, 2240, 960, -40 - far * 3 % 700, -60, 2380, 1020); for (let i = 0; i < 9; i++) dust(x - 230 - i * 90, 780 - noise(i + Math.floor(T * 7)) * 20, 36 + i * 8, 0.7 - i * 0.07, i + Math.floor(T * 12) * 3, 4); shadow(x, 790, 260); gallop(T, x, 610, 660, []); at(x + 268, 508 - abs(sin(T * 3.4 * PI)) * 17, () => put("tache", 0, 0, 170), { turn: 0.25 });
    const u = clamp((t - 0.35) / 0.8), sx = lerp(-240, 560, easeOut(u)) + sin(t * 3) * 40, hop = abs(sin(t * 9)) * 90; shadow(sx, 800, 110 - hop * 0.4); bare(2, sx, 690 - hop, 210, { turn: 0.16 + sin(T * 12) * 0.08 }); all.slice(0, 5).forEach((i, n) => { const px = sx - 190 - n * 130, h = abs(sin(t * 9 + n * 1.3)) * 70; shadow(px, 800, 60); face(i, null, px, 735 - h, 130, { turn: 0.14 }); }); }
  function title(T, s) { // the last chord
    const t = s - 23.2; X.drawImage(PICS.desert, 0, 0, 2240, 960, -250, 0, 2100, 900); X.fillStyle = "rgba(60,18,4,.35)"; X.fillRect(0, 0, W, H); rays(800, 438, T, 0.13); poster("horse", 1180, 450, 500, { turn: 0.06 + sin(T * 2) * 0.01, sx: lerp(1.8, 1, spring(t / 0.3)), sy: lerp(1.8, 1, spring(t / 0.3)) }); const at0 = T - t; say("FIVE DICE", 520, 330, 170, T, at0 + 0.05); say("WANTED!", 520, 520, 230, T, at0 + 0.35, 1e9, { fill: "#ffcf5a", turn: -0.03 }); }
  const sung = (fn) => (T) => fn(T, T - S + IN), when = (s) => S + s - IN;
  return k.reel([[0, arrives], [2.85, holding], [3.75, door], [S, sung(burst)], [when(19.1), sung((T, s) => slam(T, s, 19.1, true))], [when(20.1), sung((T, s) => slam(T, s, 20.1, false))], [when(20.7), sung(away)], [when(23.2), sung(title)]], LONG);
}

/* ---------- for the winner: the getaway ---------- */
export function ride(X, stars, winners, top) {
  const k = kit(X, stars), { at, camera, shake, shadow, chip, put, wall, saloon, sheriff, glow, rays, say, flat, poster, dust, gallop, doorway, flap } = k;
  const best = [...stars.keys()].slice(0, winners), rest = [...stars.keys()].slice(winners), town = rest.length ? rest : [];
  const names = best.map((i) => stars[i].name.toUpperCase()).join(", ").replace(/, ([^,]*)$/, " AND $1"), you = names === "YOU";

  function mostWanted(T) { // 0 to 4.25: the winner's poster
    camera(800, 450, 1.03 + T * 0.012); saloon(); X.fillStyle = "rgba(28,10,2,.45)"; X.fillRect(-300, -300, 2300, 1600); rays(800, 420, T, 0.12); const n = Math.min(4, winners), w = n === 1 ? 480 : n === 2 ? 420 : 1300 / n, hit = T - 1.95; shake(hit, 18);
    best.slice(0, 4).forEach((i, j) => { const z = lerp(1.9, 1, easeIn((T - 0.1) / 0.16)); poster(i, 800 + (j - (n - 1) / 2) * (w + 24), 400, w, { sum: top ? lerp(0, top, ease((T - 0.5) / 1.3)) : null, word: hit > 0 ? "MOST WANTED" : "WANTED", red: hit > 0, turn: (j % 2 ? 1 : -1) * 0.025 + sin(T * 2 + j) * 0.01, sx: z, sy: z }); }); const line = !top ? "MOST WANTED!" : you ? "YOU’RE MOST WANTED!" : `${names} ${winners > 1 ? "ARE" : "IS"} MOST WANTED!`; flat(line, 800, 800, k.fits(line, 120, 1400), T, 2.05, 1e9, { fill: "#ffcf5a" }); }
  function atTheDoor(T) { // 4.25 to 7.7: time to go
    const out = clamp((T - 4.35) / 1.0), hop = abs(sin(out * PI * 3)) * 60, horse = T - 6.05, s = 330 * Math.min(1, 1.9 / winners); camera(800, lerp(450, 360, ease(horse / 1)), lerp(1.02, 1.2, ease(horse / 1))); const f = T > 4.9 ? flap(T - 4.9) * 0.9 : ease((T - 4.6) / 0.3) * 0.9;
    const them = (y) => best.forEach((i, n) => chip(i, 800 + (n - (winners - 1) / 2) * s * 0.9, y, s * lerp(1, 0.8, out), { turn: sin(T * 8 + n) * 0.08 })); const up = spring(horse / 0.45);
    doorway(T, () => { if (T >= 4.9) { if (horse > 0) put("horse", 800, lerp(760, 246, up) + sin(T * 5) * 4, 380, { turn: sin(T * 4) * 0.03 }); if (horse > 0) best.slice(0, 3).forEach((i, n) => chip(i, 800 + (n - (Math.min(3, winners) - 1) / 2) * 84, lerp(630, 112, up) + sin(T * 5) * 4, winners > 1 ? 88 : 112, { turn: sin(T * 4 + n) * 0.05 })); else them(430 - hop * 0.3); } }, [-f, -f]); if (T < 4.9) them(lerp(690, 520, out) - hop); 
    flat("On the horse that did it", 800, 820, 84, T, 6.4, 7.65); }
  function outrage(T) { // 7.7 to 10.4: the Sheriff works it out
    const t = T - 7.7, big = T > 9.0; camera(800, 450, big ? 1.12 : 1); shake(T - 9.05, 20); saloon(); X.fillStyle = "rgba(60,16,4,.38)"; X.fillRect(-300, -300, 2300, 1600); town.slice(0, 7).forEach((i, n, l) => { const left = n < l.length / 2, x = left ? 190 + n * 128 : 1410 - (l.length - 1 - n) * 128; chip(i, x, 690 - abs(sin(T * 7 + n)) * 24, 140, { turn: left ? 0.16 : -0.16 }); });
    sheriff(1, 800, 600, (big ? 385 : 330) + sin(T * 40) * 6, { turn: sin(T * 9) * 0.05 }); flat("THE HORSE!", 800, 120, 150, T, 7.8, 8.95); flat("IT WAS THE HORSE!", 800, 120, 170, T, 9.05, 10.38, { fill: "#ffcf5a" }); }
  /** The desert going by. */
  const desert = (t, sky = 60, y = -60) => { const w = 2380, h = 1020, x = -((t * sky) % 700); X.drawImage(PICS.desert, x - 40, y, w, h); X.fillStyle = "rgba(255,206,130,.4)"; for (let i = 0; i < 16; i++) { const v = 1500 + noise(i) * 900, px = ((noise(i * 3) * 2200 - t * v) % 2200 + 2200) % 2200 - 300; X.fillRect(px, 690 + noise(i * 7) * 200, 90 + noise(i) * 190, 4); } };
  function flight(T) { // 10.4 to 14.2: hooves
    const t = T - 10.4, x = lerp(-500, 830, easeOut(t / 0.9)) + sin(t * 1.4) * 60; desert(t); for (let i = 0; i < 9; i++) dust(x - 330 - i * 105, 800 - noise(i + Math.floor(T * 7)) * 20, 40 + i * 9, 0.75 - i * 0.07, i + Math.floor(T * 12) * 3, 4); shadow(x, 810, 330, 0.35); gallop(T, x, 590, 860, best); flat("YEE-HAW!", 1240, 150, 150, T, 11.2, 12.6, { turn: 0.06, fill: "#ffcf5a" }); }
  function heap(T) { // 14.2 to 17.3: everybody after them, at once
    const t = T - 14.2, hit = t - 0.35; camera(lerp(930, 860, ease(t)), 500, 1.28); wall("street"); shake(hit, 20); X.fillStyle = "#1c0e07"; X.fillRect(836, 334, 232, 226); for (const s of [-1, 1]) at(952 + s * 116, 440, () => X.drawImage(PICS.street, s < 0 ? 836 : 952, 334, 116, 192, s < 0 ? 0 : -116, -106, 116, 192), { sx: hit < 0 ? 1 : Math.max(0.2, abs(cos(flap(hit) * 1.4))) });
    if (hit > 0) dust(900, 800, 150 * easeOut(hit / 0.6), clamp(1.6 - hit * 0.7), 3, 12); const pile = [[620, 770], [770, 785], [930, 780], [1085, 770], [700, 670], [860, 665], [1010, 670]];
    town.slice(0, 7).forEach((i, n) => { const u = clamp((hit - n * 0.13) / 0.5); if (hit < n * 0.13) return; const [x, y] = pile[n], land = hit - n * 0.13 - 0.5; shadow(x, 842, 60 * u); chip(i, lerp(952, x, u), lerp(470, y, u) - sin(u * PI) * 130 - (land > 0 ? exp(-land * 6) * abs(sin(land * 14)) * 34 : 0), 156, { turn: (1 - u) * -8 + [2.6, -0.5, 1.5, 0.6, -1.7, 3.0, -0.3][n] }); });
    const v = clamp((hit - 1.05) / 0.45); if (hit > 1.05) sheriff(2, lerp(952, 856, v), lerp(470, 560, v) - sin(v * PI) * 170, 190, { turn: (1 - v) * -6 + sin(T * 8) * 0.05 }); flat("GET ’EM!", 380, 170, 140, T, 14.75, 15.75, { turn: -0.06 }); flat("AFTER THAT HORSE!", 800, 120, 130, T, 15.8, 17.28, { fill: "#ffcf5a" }); }
  function chase(T) { // 17.3 to 19: they don't get far
    const t = T - 17.3; desert(t + 5); const x = 1010 + t * 420; for (let i = 0; i < 6; i++) dust(x - 230 - i * 90, 690, 36 + i * 8, 0.6 - i * 0.08, i + Math.floor(T * 12) * 3, 4); shadow(x, 700, 210); gallop(T, x, 560, 560, best); town.slice(0, 6).forEach((i, n) => { const px = 560 - n * 118 - t * 90, py = 740 + (n % 2) * 60; dust(px - 50, py + 60, 30, 0.6, n + Math.floor(T * 10) * 3, 4); chip(i, px, py - abs(sin(T * 12 + n)) * 34, 130, { turn: T * 9 + n }); }); sheriff(1, 640 - t * 50, 640 - abs(sin(T * 12)) * 34, 230, { turn: 0.14 + sin(T * 14) * 0.05 }); flat("COME BACK WITH\nMY MOUSTACHE!", 480, 190, 120, T, 17.4, C); }
  const dark = (() => { const [c, g] = sheet(1010, 1100); return (T) => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, 1010, 1100); const d = kit(g, stars); d.gallop(T, 505, 800, 900, best); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-atop"; g.fillStyle = "rgba(58,20,10,.78)"; g.fillRect(0, 0, 1010, 1100); return c; }; })();
  const LOOSE = C + 5.75, LAND = C + 8.0;
  function sunset(T) { // the last chorus: gone
    const t = T - C, u = t / 7, x = lerp(560, 860, u), w = lerp(560, 250, ease(u)), y = lerp(560, 520, u); X.save(); camera(800, 450, 1 + t * 0.012); X.drawImage(PICS.desert, 0, 0, 2240, 960, -250, 0, 2100, 900); X.globalCompositeOperation = "screen"; glow(800, 438, 560, "255,200,100", 0.35 + 0.1 * sin(T * 3)); X.globalCompositeOperation = "source-over"; shadow(x, y + w * 0.27, w * 0.36, 0.3); X.drawImage(dark(T), x - w / 2, y - w * 0.79, w, w * 1.089); X.restore();
    const line = !top ? "OFF INTO THE SUNSET!" : `${names} ${winners > 1 || you ? "RIDE" : "RIDES"} OFF!`; flat(line, 800, 110, k.fits(line, 130, 1400), T, C + 0.15); if (top) flat(winners > 1 ? `${dollars(top)} each` : `${dollars(top)} bounty`, 800, 235, 110, T, C + 1.2, 1e9, { fill: "#ffcf5a" });
    if (T > LOOSE) { const v = clamp((T - LOOSE) / 1.45), e = v * v; at(lerp(x + w * 0.33, 800, e), lerp(y - w * 0.12, 470, e) - sin(v * PI) * 190, () => put("tache", 0, 0, lerp(w * 0.3, 1500, e * e)), { turn: v * 13 }); } }
  function reunion(T) { // the moustache comes home by itself
    const t = T - C - 7.2, on = T > LAND, l = T - LAND; X.save(); camera(800, 470, lerp(1.03, 1.1, ease(l / 2))); if (on) shake(l, 10); wall("street"); X.fillStyle = "rgba(255,120,30,.2)"; X.fillRect(0, 0, W, H); if (on) { rays(800, 520, T, 0.16); }
    town.slice(0, 7).forEach((i, n, a) => { const left = n < a.length / 2, x = left ? 190 + n * 122 : 1410 - (a.length - 1 - n) * 122; shadow(x, 800, 56); chip(i, x, 735 - (on ? abs(sin(T * 8 + n)) * 56 : 0), 136, { turn: on ? sin(T * 8 + n) * 0.12 : left ? 0.1 : -0.1 }); }); shadow(800, 806, 190); const hop = on ? abs(sin(l * 6)) * 22 : 0, bump = on ? exp(-l * 7) * 0.16 : 0;
    if (on) sheriff(3, 800, 612 - hop, 356, { tache: true, turn: sin(l * 4.5) * 0.07, sy: 1 - bump, sx: 1 + bump }); else { sheriff(2, 800, 612, 356, { turn: sin(T * 5) * 0.03 }); const v = clamp(t / 0.78); at(lerp(1500, 800, v), lerp(-160, 671, v * v) - sin(v * PI) * 60, () => put("tache", 0, 0, 337), { turn: (1 - v) * 9 }); } X.restore();
    say("Oh, moustache!", 800, 118, 130, T, LAND + 0.4, LAND + 1.75); say("I missed you so much!", 800, 118, 130, T, LAND + 1.85, 1e9, { fill: "#ffcf5a" }); }
  return k.reel([[0, mostWanted], [4.25, atTheDoor], [7.7, outrage], [10.4, flight], [14.2, heap], [17.3, chase], [C, sunset], [C + 7.2, reunion]], C + 12.6);
}
