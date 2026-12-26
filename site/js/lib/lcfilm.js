// LAST CARD!'s two films (Kevin 2026-12-25: "a fun comic book, action hero vs villain style intro package", "We also need a victory scene as well"; he picked "The Last Cape").
// LAST_CAPE_FILM, before the first game: 13 seconds and nobody talks (Kevin 2026-12-27: "For the rest you decide on what the premise should be"). Heroes in tea-towel capes pose on a
// rooftop. A golden cape floats past and every one of them leaps for it. Nobody checked whether they can fly. The sound is tools/sounds/shortintros.py canwefly.
// winFilm(best), when a player wins the table: they fly over the city in it, and the Smug One wants a refund.
// They star the chips of whoever is playing. lib/film.js plays them. The winner's sound is tools/sounds/lastcardfilm.py.
// TO CHANGE A FILM: edit the scenes, then film the slow TVs' copy again (tools/last-card/film.mjs).
import { castOf, svgPic } from "./film.js";
import { COL, icon } from "./lastcard.js";

const W = 1600, H = 900, { sin, cos, abs, PI, exp, min, max } = Math;
const S = 4.2, END = S + 9.3, V = 5.2, FROM = 16.3; // when the song starts in the intro, how long that is, when the song starts in the win film, and the moment of the song that the win film starts from
const DIR = "/brand/last-card/film/", FACE = "Bangers", INK = "#111", PICS = {}; let loading = null;
const COLOURS = ["#e0262f", "#1f6fe5", "#18a04a", "#8a3fe0", "#f26b12", "#ec3c96"];
const img = async (src) => { const i = new Image(); i.src = src; await i.decode(); return i; };
/** Fetch everything both films need, while people are still in the lobby. */
const load = () => (loading ||= (async () => {
  const [cards, logo, smug, ...icons] = await Promise.all([img(DIR + "cards.webp"), img("/brand/games/last-card.svg"), img(DIR + "smug.webp"), ...Object.keys(COL).map((k) => svgPic(icon(k, 104), 520, 520)), document.fonts.load(`60px ${FACE}`)]);
  const [c, g] = sheet(1200, Math.round(1200 * logo.height / logo.width)); g.drawImage(logo, 0, 0, c.width, c.height);
  Object.assign(PICS, { cards, logo: c, smug }); Object.keys(COL).forEach((k, i) => { PICS[k] = icons[i]; }); return true;
})().catch((e) => { console.warn("film", e); loading = null; return false; }));

export const LAST_CAPE_FILM = { label: "LAST CARD! intro film", look: "comic", song: "canwefly", length: END, video: DIR + "intro.mp4", busy: S + 6, load, make: async (ctx, players) => intro(ctx, await castOf(players, ["shock", "flat", "sly"])) };
/** The winner's film. best = the players who won. */
export const winFilm = (best) => ({ label: "The winner's film", look: "comic", song: "goldencape", length: V + 23.8, video: DIR + "win.mp4", busy: V + 6, load,
  make: async (ctx, players) => win(ctx, await castOf([...best, ...players.filter((p) => !best.includes(p))]), min(8, best.length)) });

const clamp = (v, a = 0, b = 1) => max(a, min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const sheet = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };

/* ---------- what both films draw with ---------- */
function kit(X, stars) {
  /* pictures made once */
  const outline = (chip) => { // every player, and every face they pull, with a thick ink line round them
    const [ink, g] = sheet(720, 750), [c, x] = sheet(720, 750); g.drawImage(chip, 0, 0); g.globalCompositeOperation = "source-in"; g.fillStyle = INK; g.fillRect(0, 0, 720, 750);
    for (let i = 0; i < 20; i++) x.drawImage(ink, cos(i / 10 * PI) * 11, sin(i / 10 * PI) * 11); x.drawImage(chip, 0, 0); return c;
  }, cut = stars.map((s) => Object.fromEntries(["chip", "shock", "flat", "sly"].filter((m) => s[m]).map((m) => [m, outline(s[m])])));
  // the Smug One, in 3D like the players (tools/last-card/smug.sh): his chip is 470 wide with its middle at 600, 850 on a 1200 x 1372 picture
  const baron = (() => { const [o, g] = sheet(1200, 1372), [c, x] = sheet(1200, 1372); g.drawImage(PICS.smug, 0, 0, 1200, 1372); g.globalCompositeOperation = "source-in"; g.fillStyle = INK; g.fillRect(0, 0, 1200, 1372); for (let i = 0; i < 20; i++) x.drawImage(o, cos(i / 10 * PI) * 10, sin(i / 10 * PI) * 10); x.drawImage(PICS.smug, 0, 0, 1200, 1372); return c; })();
  const cloth = (fn, s = 40) => { const [c, g] = sheet(s, s); fn(g, s); return X.createPattern(c, "repeat"); };
  const flat = (c) => (g, s) => { g.fillStyle = c; g.fillRect(0, 0, s, s); };
  const dot = (g, x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const CLOTHS = [ // what everybody has to make do with
    cloth((g, s) => { flat("#fff")(g, s); g.fillStyle = "rgba(224,38,47,.55)"; g.fillRect(0, 0, 20, s); g.fillRect(0, 0, s, 20); }), // a picnic cloth
    cloth((g, s) => { flat("#9fe0ff")(g, s); dot(g, 17, 24, 9, "#ffd21f"); dot(g, 26, 14, 6, "#ffd21f"); g.fillStyle = "#f26b12"; g.fillRect(31, 13, 6, 3); dot(g, 27, 13, 1.4, INK); }), // the shower curtain: it's got ducks on
    cloth((g, s) => { flat("#fff")(g, s); g.fillStyle = "#18a04a"; g.fillRect(0, 0, 20, s); }), // a deckchair
    cloth((g, s) => { flat("#ff9ad0")(g, s); dot(g, 20, 20, 9, "#fff"); }), // spotty pyjamas
    cloth((g, s) => { flat("#f1ead6")(g, s); g.fillStyle = "#777"; for (const [y, w] of [[7, 32], [17, 32], [27, 20]]) g.fillRect(4, y, w, 3.5); }), // yesterday's paper
    cloth((g, s) => { flat("#8a3fe0")(g, s); g.strokeStyle = "#ffd21f"; g.lineWidth = 5; g.beginPath(); g.moveTo(0, 0); g.lineTo(s, s); g.moveTo(s, 0); g.lineTo(0, s); g.stroke(); }), // a quilt
    cloth((g, s) => { flat("#fff")(g, s); g.fillStyle = "#1f6fe5"; g.fillRect(0, 14, s, 9); }), // a tea towel
    cloth((g, s) => { flat("#4a4a55")(g, s); g.fillStyle = "#6b6b78"; g.fillRect(6, 0, 5, s); g.fillRect(25, 0, 4, s); }), // a bin bag
  ];
  const dotty = cloth((g) => dot(g, 13, 13, 6, "rgba(0,0,0,.13)"), 26), GOLD = "#ffc21a";
  /** A row of tower blocks, W wide, which joins up with itself. */
  const towers = (fill, lit, seed, tall = 1) => { const [c, g] = sheet(W, 620); let x = 0, i = seed; g.strokeStyle = INK; g.lineWidth = 7; while (x < W) { let w = 110 + noise(i) * 110; if (W - x - w < 110) w = W - x; const h = (190 + noise(i * 3 + 1) * 330) * tall; g.fillStyle = fill; g.fillRect(x, 620 - h, w, h + 9); g.strokeRect(x, 620 - h, w, h + 9); g.fillStyle = lit; for (let a = x + 24; a < x + w - 34; a += 42) for (let b = 648 - h; b < 600; b += 56) if (noise(a * 7 + b * 13 + seed) > 0.45) g.fillRect(a, b, 20, 29); x += w; i++; } return c; };
  const CITY = { dusk: towers("#3a1f63", "#ffd21f", 3), day: towers("#2b63b8", "#ffe98a", 11), near: towers("#1c3f86", "#ffe98a", 23, 0.62), plum: towers("#8a3a6a", "#ffe15c", 37), plum2: towers("#5e2350", "#ffe15c", 51, 0.6) };

  /* the props */
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  const camera = (x, y, zoom) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); };
  const shake = (t, much = 16) => { if (t >= 0 && t < 0.45) { const k = much * (1 - t / 0.45); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const ink = (w = 8) => { X.strokeStyle = INK; X.lineWidth = w; X.lineJoin = X.lineCap = "round"; X.stroke(); };
  const wash = (a, b = a) => { const g = X.createLinearGradient(0, 0, 0, H); g.addColorStop(0, a); g.addColorStop(1, b); X.fillStyle = g; X.fillRect(-400, -400, W + 800, H + 800); };
  const dots = () => { X.fillStyle = dotty; X.fillRect(-400, -400, W + 800, H + 800); };
  const rays = (x, y, T, c, n = 18, spin = 0.12) => { X.fillStyle = c; X.beginPath(); for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + T * spin; X.moveTo(x, y); X.lineTo(x + cos(a) * 2100, y + sin(a) * 2100); X.lineTo(x + cos(a + PI / n) * 2100, y + sin(a + PI / n) * 2100); X.closePath(); } X.fill(); };
  /** A row of towers with its feet at y, slid along by x. */
  const city = (name, y, x = 0, k = 1) => { const w = W * k; for (let a = -(((x % w) + w) % w) - w; a < W + 400; a += w) X.drawImage(CITY[name], a, y - 620 * k, w, 620 * k); };
  /** A comic starburst. */
  const star = (x, y, r, fill = "#ffd21f", rim = "#ff4a2e", seed = 5, n = 13) => { if (r <= 0) return; for (const [q, c] of [[r, rim], [r * 0.78, fill]]) { X.beginPath(); for (let i = 0; i < n * 2; i++) { const a = i / n * PI, z = q * (i % 2 ? 0.64 : 1) * (0.88 + noise(i + seed) * 0.24); X.lineTo(x + z * cos(a), y + z * sin(a)); } X.closePath(); X.fillStyle = c; X.fill(); if (q === r) ink(9); } };
  /** Big comic lettering, popped in at `from`. The biggest size up to `size` at which it is no wider than w. */
  function word(text, x, y, size, T, from, to = 1e9, { fill = "#fff", under = INK, turn = -0.06, w = 1440 } = {}) {
    const t = T - from; if (t < 0 || T > to) return; X.save(); X.font = `${size}px ${FACE}`; X.textAlign = "center"; X.textBaseline = "middle"; X.lineJoin = "round"; const l = text.split("\n"), s = size * min(1, w / max(...l.map((q) => X.measureText(q).width * 1.06))), k = lerp(1.9, 1, spring(t / 0.2)) * (1 - easeIn((T - to + 0.1) / 0.1));
    X.globalAlpha = clamp(t / 0.05); X.translate(x, y); X.rotate(turn); X.transform(1, 0, -0.1, 1, 0, 0); X.scale(k, k); X.font = `${s}px ${FACE}`; X.letterSpacing = `${s * 0.03}px`;
    l.forEach((q, i) => { const v = (i - (l.length - 1) / 2) * s * 0.98; X.fillStyle = X.strokeStyle = under; X.lineWidth = s * 0.15; for (const d of [0.09, 0.05]) { X.strokeText(q, s * d, v + s * d); X.fillText(q, s * d, v + s * d); } X.strokeStyle = INK; X.lineWidth = s * 0.15; X.strokeText(q, 0, v); X.fillStyle = fill; X.fillText(q, 0, v); }); X.restore();
  }
  /** What somebody says, with a tail to their mouth at tx, ty. */
  function bubble(text, x, y, tx, ty, size, T, from, to = 1e9) {
    const t = T - from; if (t < 0 || T > to) return; const l = text.split("\n"), k = spring(t / 0.2); X.save(); X.translate(tx, ty); X.scale(k, k); X.translate(-tx, -ty); X.font = `${size}px ${FACE}`; X.letterSpacing = "1.5px"; X.textAlign = "center"; X.textBaseline = "middle";
    const w = max(...l.map((q) => X.measureText(q).width)) + 84, h = l.length * size * 1.08 + 46, a = Math.atan2(ty - y, tx - x) + PI / 2, px = cos(a) * 30, py = sin(a) * 30, tail = () => { X.beginPath(); X.moveTo(x + px, y + py); X.lineTo(tx, ty); X.lineTo(x - px, y - py); };
    tail(); ink(16); X.fillStyle = "#fff"; X.beginPath(); X.roundRect(x - w / 2, y - h / 2, w, h, min(h / 2, 66)); X.fill(); ink(8); tail(); X.fill(); X.fillStyle = INK; l.forEach((q, i) => X.fillText(q, x, y + 4 + (i - (l.length - 1) / 2) * size * 1.08)); X.restore();
  }
  /** The storyteller's yellow box. */
  const caption = (text, x, y, size, T, from, to = 1e9) => { const t = T - from; if (t < 0 || T > to) return; X.save(); X.font = `${size}px ${FACE}`; X.letterSpacing = "1.5px"; X.textAlign = "left"; X.textBaseline = "middle"; const w = X.measureText(text).width + 56, h = size * 1.6; X.translate(x - (1 - easeOut(t / 0.2)) * 900, y); X.fillStyle = INK; X.fillRect(9, 9, w, h); X.fillStyle = "#ffe15c"; X.fillRect(0, 0, w, h); X.strokeStyle = INK; X.lineWidth = 7; X.strokeRect(0, 0, w, h); X.fillStyle = INK; X.fillText(text, 28, h / 2 + 4); X.restore(); };
  /** One of the real cards (0 block, 1 +2, 2 +4, 3 boomerang, 4 a seven, 5 a three, 6 switcheroo) by its middle. */
  const card = (n, x, y, w, turn = 0, o = {}) => at(x, y, () => { X.fillStyle = "rgba(0,0,0,.35)"; X.beginPath(); X.roundRect(-w / 2 + w * 0.05, -w * 0.7 + w * 0.06, w, w * 1.4, w * 0.08); X.fill(); X.drawImage(PICS.cards, n * 320, 0, 320, 440, -w * 0.5333, -w * 0.7333, w * 1.0667, w * 1.4667); }, { turn, ...o });
  /** A cape flying from x, y towards `flow` (an angle), behind a chip d wide. */
  function cape(x, y, d, fill, T, { flow = PI - 0.35, long = 1.4, seed = 0, wind = 1 } = {}) {
    at(x, y, () => { const L = d * long, n = 9, mid = (u) => sin(T * 9 * wind + seed * 1.7 - u * 4.6) * 0.13 * u * d, half = (u) => lerp(0.36, 0.66, u ** 0.8) * d, p = (u, v) => [u * L, mid(u) + v * half(u)];
      X.beginPath(); for (let i = 0; i <= n; i++) X.lineTo(...p(i / n, -1)); for (let i = 1; i <= 3; i++) { const [a, b] = p(0.87, -1 + (i * 2 - 1) / 3), [c, e] = p(1, -1 + i * 2 / 3); X.quadraticCurveTo(a, b, c, e); } for (let i = n; i >= 0; i--) X.lineTo(...p(i / n, 1)); X.closePath(); X.fillStyle = fill; X.fill(); ink(max(4, d * 0.032));
      X.globalAlpha = 0.45; X.beginPath(); for (const v of [-0.45, 0.02, 0.5]) { X.moveTo(...p(0.4, v * 0.8)); for (let i = 5; i <= 8; i++) X.lineTo(...p(i / 9, v)); } ink(max(3, d * 0.022)); }, { turn: flow });
  }
  /** Players in capes. Each is [i, x, y, d, options]: every cape first, so nobody's cape covers somebody else's face. gold: they have the real one. bare: no cape. */
  function heroes(list, T) {
    for (const [i, x, y, d, o = {}] of list) if (!o.bare) cape(x, y + d * 0.1, d, o.gold ? GOLD : CLOTHS[i % 8], T, { seed: i, ...o });
    for (const [i, x, y, d, o = {}] of list) at(x, y, () => { X.drawImage(cut[i][o.mood || "chip"], -d * 0.72, -d * 0.83, d * 1.44, d * 1.5); if (o.bare) return; X.fillStyle = o.gold ? GOLD : CLOTHS[i % 8]; for (const s of [-1, 1]) { X.beginPath(); X.moveTo(0, d * 0.47); X.lineTo(s * d * 0.15, d * 0.4); X.lineTo(s * d * 0.13, d * 0.56); X.closePath(); X.fill(); ink(max(3, d * 0.022)); } X.beginPath(); X.arc(0, d * 0.475, d * 0.042, 0, 7); X.fill(); ink(max(3, d * 0.022)); }, o);
  }
  /** The Smug One. */
  const smug = (x, y, d, o) => at(x, y, () => { const k = d / 470; X.drawImage(baron, -600 * k, -850 * k, 1200 * k, 1372 * k); }, o);
  /** The golden cape on its hanger. pull: how far it is stretched sideways. */
  const golden = (x, y, s, T, { pull = 0, turn = sin(T * 2.2) * 0.04 } = {}) => at(x, y, () => { const w = 1 + pull;
    X.beginPath(); X.moveTo(0, -150); X.bezierCurveTo(0, -178, 34, -176, 30, -200); X.bezierCurveTo(26, -226, -14, -218, -12, -196); ink(13);
    X.beginPath(); X.moveTo(-82 * w, -132); X.quadraticCurveTo(0, -172, 82 * w, -132); X.quadraticCurveTo(112 * w, 40, 164 * w, 156 + sin(T * 3) * 6); for (const [cx, ex] of [[112, 84], [44, 4], [-36, -80], [-112, -164]]) X.quadraticCurveTo(cx * w, 136, ex * w, 166 + sin(T * 3 + ex) * 7); X.quadraticCurveTo(-112 * w, 40, -82 * w, -132); X.closePath(); X.fillStyle = GOLD; X.fill(); ink(10);
    X.strokeStyle = "#a86a00"; X.lineWidth = 7; X.beginPath(); for (const [a, b] of [[-50, -88], [0, 4], [50, 88]]) { X.moveTo(a * w, -118); X.quadraticCurveTo((a + b) / 2 * w, 20, b * w, 138); } X.stroke(); }, { turn, sx: s, sy: s });
  const twinkle = (x, y, r, T, n = 7) => { for (let i = 0; i < n; i++) { const u = (T * 0.9 + noise(i + 3)) % 1, a = i / n * 2 * PI + 0.4, z = r * (0.75 + noise(i) * 0.4), q = sin(u * PI) * r * 0.13; at(x + cos(a) * z, y + sin(a) * z * 0.9, () => { X.beginPath(); for (let j = 0; j < 8; j++) { const b = j / 4 * PI, m = j % 2 ? q * 0.28 : q; X.lineTo(cos(b) * m, sin(b) * m); } X.closePath(); X.fillStyle = "#fff"; X.fill(); }); } };
  const sun = (x, y, r, T) => { rays(x, y, T, "rgba(255,240,170,.35)", 16, 0.08); X.beginPath(); X.arc(x, y, r, 0, 7); X.fillStyle = "#fff3a8"; X.fill(); ink(8); };
  /** The penthouse. shut: how far the capes are pulled across the window, 0 to 1. torn: when they are ripped down (seconds ago). */
  function room(T, shut, torn = -1) {
    wash("#ff8a4a", "#ffd98a"); sun(800, 330, 120, T); city("plum", 800, 200, 0.75); dots();
    for (const s of [-1, 1]) for (let i = 2; i >= 0; i--) { const w = lerp(96, 240, shut), x = 800 + s * (730 - (i + 1) * w), n = i + (s > 0 ? 3 : 0), f = max(0, torn - n * 0.05); if (f > 1.2) continue;
      at(x + s * w / 2 - s * 0, 74 + f * f * 1500, () => { const h = 652, a = w / 2 + 5, z = (k) => sin(T * 2.4 + n * 2 + k) * 7; X.beginPath(); X.moveTo(-a, 0); X.lineTo(a, 0); X.quadraticCurveTo(a - 14, h / 2, a + z(0), h); for (let j = 2; j >= 0; j--) { const e = lerp(-a, a, j / 3); X.quadraticCurveTo(e + a / 3, h - 26, e + z(j), h + (j ? 4 : 0)); } X.quadraticCurveTo(-a + 14, h / 2, -a, 0); X.closePath(); X.fillStyle = COLOURS[n]; X.fill(); ink(8);
        X.globalAlpha = 0.45; X.beginPath(); for (const v of [-0.55, 0.55]) { X.moveTo(a * v, 14); X.quadraticCurveTo(a * v * 0.8, h / 2, a * v + z(1), h - 34); } ink(6); X.globalAlpha = 1; X.beginPath(); for (let j = 0; j < 10; j++) { const b = j / 5 * PI - PI / 2, r = min(46, w * 0.3) * (j % 2 ? 0.42 : 1); X.lineTo(cos(b) * r, 230 + sin(b) * r); } X.closePath(); X.fillStyle = "#ffd21f"; X.fill(); ink(6); }, { turn: f * (n - 2.5) * 0.35 }); }
    X.fillStyle = "#d4a62a"; X.beginPath(); X.roundRect(40, 52, 1520, 30, 15); X.fill(); ink(8); X.fillStyle = "#6b2140"; X.fillRect(-300, 742, W + 600, 500); X.beginPath(); X.moveTo(-300, 742); X.lineTo(W + 300, 742); ink(10);
  }
  /** Confetti and bits of card. */
  const confetti = (T, n = 46, speed = 300) => { for (let i = 0; i < n; i++) { const f = 0.6 + noise(i) * 0.8; at(noise(i * 7) * W + sin(T * 2 + i) * 34, ((noise(i * 3) * 1000 + T * speed * f) % 1000) - 50, () => { X.fillStyle = COLOURS[i % 6]; X.fillRect(-11, -7, 22, 14); X.strokeStyle = INK; X.lineWidth = 3; X.strokeRect(-11, -7, 22, 14); }, { turn: T * (noise(i) - 0.5) * 9 + i }); } };
  /** Four of them get it, one for each word: BOOM, ZAP, SPLASH and SLIME. t = seconds, hits = when each one lands. */
  function fourPanels(T, t, who, hits) {
    X.fillStyle = "#fff"; X.fillRect(0, 0, W, H);
    Object.entries(COL).forEach(([k, [base, light, name]], n) => { const v = t - hits[n]; if (v < 0) return; const x = (n % 2) * 800, y = (n >> 1) * 450, z = lerp(1.5, 1, easeOut(v / 0.12)); X.save(); X.translate(x + 400, y + 225); X.scale(z, z); X.beginPath(); X.rect(-388, -213, 776, 426); X.clip(); shake(v, 14);
      X.fillStyle = light; X.fillRect(-420, -240, 840, 480); rays(0, 0, T, base, 14, 0.5); X.fillStyle = dotty; X.fillRect(-420, -240, 840, 480); const i = who[n % who.length], b = exp(-v * 4);
      if (n === 0) star(-170, 30, 250 * spring(v / 0.18), "#ffd21f", base, 9); else X.drawImage(PICS[k], -310 + sin(T * 40) * b * 14, -225, 450, 450);
      heroes([[i, -205 + (n === 1 ? sin(v * 90) * 16 : 0), 40 + (n === 0 ? -b * 60 : 0), 205, { turn: n === 0 ? -0.35 + b : n === 1 ? sin(v * 70) * 0.12 : 0.1, sy: n === 3 ? 0.93 : 1, flow: n === 0 ? -PI / 2 - 0.5 : PI / 2 + 0.7, long: 1.1 }]], T);
      if (n === 2) for (let j = 0; j < 14; j++) { const a = j / 14 * 2 * PI, r = 60 + easeOut(v / 0.4) * (130 + noise(j) * 130); X.beginPath(); X.arc(-175 + cos(a) * r, 40 + sin(a) * r * 0.8 + v * v * 260, 13 + noise(j + 4) * 15, 0, 7); X.fillStyle = "#1fa8ff"; X.fill(); ink(5); }
      if (n === 3) { const f = easeOut(v / 0.5); X.beginPath(); X.moveTo(-420, -250); for (let j = 0; j <= 6; j++) { const a = -420 + j * 70, h = -150 + f * (60 + noise(j + 8) * 190); X.quadraticCurveTo(a + 8, h + 30, a + 30, h); X.quadraticCurveTo(a + 48, -170 + f * 50, a + 70, -160 + f * 40); } X.lineTo(80, -250); X.closePath(); X.fillStyle = base; X.fill(); ink(8); }
      word(name + "!", 178, n % 2 ? -60 : 70, 160, v, 0.02, 1e9, { fill: base, w: 320, turn: n % 2 ? 0.08 : -0.1 }); X.restore(); X.save(); X.translate(x + 400, y + 225); X.scale(z, z); X.beginPath(); X.rect(-388, -213, 776, 426); ink(10); X.restore(); });
  }
  /** The film's pages: each scene is a panel with a white edge, and the next one is pulled across it. The last half second fades to the table's green. */
  const reel = (scenes, length) => { const one = (T, n) => { X.save(); scenes[n][1](T, T - scenes[n][0]); X.restore(); };
    return (T) => { const q = X.canvas.width / W, n = max(0, scenes.findLastIndex(([a]) => T >= a)), u = n ? ease((T - scenes[n][0]) / 0.24) : 1; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1;
      if (u < 1) { one(scenes[n][0] - 0.001, n - 1); const x = lerp(W + 260, -300, u), edge = (d) => { X.beginPath(); X.moveTo(x + d + 130, -20); X.lineTo(x + d - 130, H + 20); }; X.save(); edge(0); X.lineTo(W + 400, H + 20); X.lineTo(W + 400, -20); X.closePath(); X.clip(); one(T, n); X.restore(); edge(0); ink(46); edge(0); X.strokeStyle = "#fff"; X.lineWidth = 26; X.stroke(); } else one(T, n);
      X.strokeStyle = "#fff"; X.lineWidth = 44; X.strokeRect(0, 0, W, H); X.strokeStyle = INK; X.lineWidth = 9; X.strokeRect(24, 24, W - 48, H - 48); const out = clamp((T - length + 0.5) / 0.45); if (out) { X.fillStyle = `rgba(16,66,48,${out})`; X.fillRect(0, 0, W, H); } }; };
  return { at, camera, shake, ink, wash, dots, rays, city, star, word, bubble, caption, card, cape, heroes, smug, golden, twinkle, sun, room, confetti, fourPanels, reel };
}

/* ---------- before the game: can we fly? ---------- */
export function intro(X, stars) {
  const { at, camera, shake, ink, wash, dots, rays, city, star, heroes, golden, twinkle, sun, reel } = kit(X, stars), all = [...stars.keys()];
  const SPOT = 1.7, OOPS = S + 2.35, FALL = S + 3.0, BUMP = S + 4.16, LOGO = S + 6.24;
  const rowX = (n) => 190 + n * 174, rowY = (n) => (n % 2 ? 650 : 560), sky = () => wash("#1fa8ff", "#c9ecff");
  const flight = (T) => [lerp(-260, 1500, ease((T - SPOT) / 2.3)), 270 + sin(T * 2.6) * 46]; // the golden cape, on the wind
  /** On the roof: chests out, tea towels flying. Then something gold goes by. */
  function roof(T) {
    const [gx, gy] = flight(T), seen = T > SPOT + .25, crouch = ease((T - S + .5) / .4); camera(lerp(800, 830, ease(T / 4)), lerp(520, 450, ease((T - SPOT) / 1)), lerp(1.12, 1.0, ease((T - SPOT) / 1))); sky(); sun(1300, 190, 90, T); city("day", 700, 60 + T * 10); dots();
    X.fillStyle = "#8b8fa3"; X.fillRect(-300, 700, 2200, 500); X.beginPath(); X.moveTo(-300, 700); X.lineTo(1900, 700); ink(12); X.fillStyle = "#6d7187"; X.fillRect(-300, 706, 2200, 34); for (let i = 0; i < 9; i++) { X.beginPath(); X.moveTo(i * 220 - 100, 740); X.lineTo(i * 220 - 130, 940); ink(5); }
    golden(gx, gy, .8, T, { turn: PI / 2 - .5 + sin(T * 3) * .16 }); twinkle(gx, gy, 170, T);
    heroes(all.map((i, n) => { const land = clamp((T + .2 - n * .07) / .26), look = seen ? clamp((gx - rowX(n)) / 500, -1, 1) : 0; return [i, rowX(n), rowY(n) + 60 - (1 - land) * 800 + crouch * 26, 178, { mood: seen ? "shock" : "sly", turn: seen ? look * .16 : -.05 + sin(T * 2 + n) * .03, sy: (land < 1 ? 1 : 1 - .16 * exp(-max(0, T + .2 - n * .07 - .26) * 9)) * (1 - crouch * .16), sx: 1 + crouch * .08, flow: PI - .3 + sin(T * 2 + n) * .12 }]; }), T);
  }
  // where each of them is in the air: a flock behind the golden cape
  const AIR = [[930, 380], [700, 250], [720, 520], [500, 370], [480, 640], [280, 230], [260, 500], [1010, 640]];
  /** "Last card!" Every one of them jumps, and for two whole seconds it is glorious. */
  function leap(T) {
    const t = T - S, up = easeOut(t / .5), stop = T >= OOPS, v = stop ? OOPS - S : t; sky(); city("day", 1010, 200 + v * 900, 1); city("near", 1110, v * 1500); if (!stop) rays(1240, 330, T, "rgba(255,240,170,.4)", 18, .4); dots(); shake(t, 16);
    if (!stop) { X.strokeStyle = "rgba(255,255,255,.8)"; X.lineWidth = 7; X.beginPath(); for (let i = 0; i < 16; i++) { const y = 60 + noise(i) * 760, x = ((noise(i + 5) * 2400 - v * 2600) % 2400 + 2400) % 2400 - 300; X.moveTo(x, y); X.lineTo(x + 190, y); } X.stroke(); }
    golden(1280 + sin(T * 4) * 26, 330 + cos(T * 3) * 30 - (stop ? (T - OOPS) * 130 : 0), 1.0, T, { turn: PI / 2 - .5 + sin(T * 5) * .15 }); twinkle(1280, 330, 220, T);
    heroes(AIR.map(([x, y], i) => { const bob = stop ? 0 : 1, drop = max(0, T - FALL); return [i, lerp(x - 420, x, up) + bob * sin(T * 3 + i) * 24, lerp(y + 720, y, up) + bob * cos(T * 4 + i * 2) * 20 + drop * drop * 4000, 190, { mood: stop ? (T > OOPS + .3 ? "shock" : "flat") : i % 2 ? "sly" : "chip", turn: stop ? 0 : .3 + sin(T * 5 + i) * .08, flow: stop ? PI / 2 : PI - .2, wind: stop ? .15 : 1.7, long: stop ? 1.05 : 1.45 }]; }), T);
  }
  /** Oh. No, they can't. */
  function fall(T) {
    const t = T - FALL; wash("#1fa8ff", "#7fd0ff"); dots(); const slide = -T * 2300; for (const [x, w, c, k] of [[-40, 330, "#2b63b8", 1], [1310, 330, "#1c3f86", 1.25]]) { X.fillStyle = c; X.fillRect(x, -20, w, H + 40); X.beginPath(); X.rect(x, -20, w, H + 40); ink(10); X.fillStyle = "#ffe98a"; for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { const y = ((i * 150 + slide * k) % 1350 + 1350) % 1350 - 160; X.fillRect(x + 40 + j * 94, y, 60, 84); } }
    X.strokeStyle = "rgba(255,255,255,.85)"; X.lineWidth = 7; X.beginPath(); for (let i = 0; i < 18; i++) { const y = ((noise(i) * 1500 - T * 3000) % 1500 + 1500) % 1500 - 260, x = 330 + noise(i + 7) * 950; X.moveTo(x, y); X.lineTo(x, y + 200); } X.stroke();
    heroes(all.map((i, n) => { const x = 430 + (n % 4) * 246 + (n > 3 ? 70 : 0), y = n > 3 ? 640 : 330; return [i, x + sin(T * 21 + n) * 9, lerp(-300, y, easeOut(t / .3)) + sin(T * 13 + n * 2) * 22, 200, { mood: "shock", turn: sin(T * 7 + n * 1.7) * .5, flow: -PI / 2 + sin(T * 9 + n) * .2, wind: 2.4, long: 1.3 }]; }), T);
  }
  // the heap they land in: [across, up, turn]
  const HEAP = [[-330, 0, -.5], [-112, 0, .4], [112, 0, -.3], [330, 0, .5], [-215, 142, .9], [5, 150, 2.9], [222, 142, -.8], [0, 285, .16]];
  /** Ow. And down comes the cape, last of all, on the only one who wasn't looking. */
  function bump(T) {
    const t = T - BUMP, k = exp(-t * 7) * cos(t * 26), drop = clamp((t - .15) / .85); wash("#ff4a2e", "#ff9a3d"); rays(800, 600, T, "#ffd21f", 18, .5); dots(); shake(t, 34); star(800, 610, 640 * spring(t / .2), "#fff6c4", "#ff4a2e", 9, 15); X.fillStyle = "#3a2f4a"; X.fillRect(-60, 800, W + 120, 200); X.beginPath(); X.moveTo(-60, 800); X.lineTo(W + 60, 800); ink(10);
    heroes(HEAP.map(([x, y, turn], i) => [i, 800 + x, 712 - y * (1 - .2 * k), 200, { mood: i === 7 ? (drop > .9 ? "sly" : "flat") : i % 3 ? "flat" : "shock", turn, sy: 1 - .2 * k, sx: 1 + .14 * k, flow: PI / 2 + (x < 0 ? .7 : -.7), wind: .2, long: .7, gold: i === 7 && drop >= 1 }]), T);
    if (drop < 1) golden(800 + sin(t * 7) * 130 * (1 - drop), lerp(-160, 330, drop), .8, T, { turn: sin(t * 7) * .35 }); if (drop >= 1) twinkle(800, 420, 190, T); for (let i = 0; i < 5; i++) at(800 + cos(T * 4 + i * 1.26) * 560, 520 + sin(T * 4 + i * 1.26) * 60, () => { X.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 13 : 30; X.lineTo(cos(j * PI / 5) * r, sin(j * PI / 5) * r); } X.closePath(); X.fillStyle = "#ffd21f"; X.fill(); ink(5); });
  }
  function logo(T) { // "Last card!"
    const t = T - LOGO; wash("#ff4a2e", "#ff9a3d"); rays(800, 400, T, "#ffd21f", 18, 0.5); dots(); shake(t - 0.1, 30); star(800, 380, lerp(900, 560, easeOut(t / 0.2)), "#fff6c4", "#ff4a2e", 9, 15); const z = lerp(2.6, 1, easeIn(t / 0.12)) * (1 + 0.02 * abs(sin(T * PI * 1.95))), w = 850, h = w * PICS.logo.height / PICS.logo.width;
    at(800, 345, () => X.drawImage(PICS.logo, -w / 2, -h / 2, w, h), { sx: z, sy: z });
    heroes(all.map((i, n) => { const u = spring((t - 0.25 - n * 0.05) / 0.3), a = (n - 3.5) / 3.5; return [i, 800 + a * 650, lerp(1100, 770 - a * a * 210, u) - abs(sin(T * PI * 1.95 + n * 0.6)) * 26, 164, { gold: i === 7, turn: a * 0.12, flow: a < 0 ? PI - 0.4 : 0.4, long: 1.05 }]; }), T);
  }
  return reel([[0, roof], [S, leap], [FALL + .32, fall], [BUMP, bump], [LOGO, logo]], END);
}

/* ---------- after the game: the golden cape ---------- */
/** winners: how many of the stars (from the front) won. named = false is the slow TVs' copy, which names nobody. */
export function win(X, stars, winners, named = true) {
  const { at, camera, shake, ink, wash, dots, rays, city, star, word, bubble, caption, card, heroes, smug, twinkle, sun, confetti, fourPanels, reel } = kit(X, stars);
  const best = [...stars.keys()].slice(0, winners), rest = [...stars.keys()].slice(winners), losers = rest.length ? rest : best, L = V + 17.3;
  const NAME = !named ? "Super winner!" : winners > 2 ? `${winners} super heroes!` : `Super ${best.map((i) => stars[i].name).join(" & ")}!`;
  /** The winners side by side round x, in golden capes. */
  const gang = (x, y, d, o = () => ({})) => { const s = d * min(1, 2.2 / (1 + (winners - 1) * 0.72)), gap = s * 1.05; return best.map((i, n) => [i, x + (n - (winners - 1) / 2) * gap, y + sin(n * 2) * (winners > 1 ? 16 : 0), s, { gold: true, ...o(n) }]); };

  function saved(T) { // "And so, the city was saved! From what, nobody asked."
    wash("#ff7a3d", "#ffd98a"); sun(1150, 420, 130, T); city("plum", 760, 100); city("plum2", 900, 500); dots(); const what = T > 3.2;
    const u = (T - 0.9) / 1.1; if (u > 0 && u < 1.2) { const x = lerp(-300, 1900, u), y = 330 - sin(clamp(u) * PI) * 190; X.strokeStyle = "#ffd21f"; X.lineWidth = 34; X.lineCap = "round"; X.beginPath(); for (let j = 0; j < 14; j++) { const v = u - j * 0.028; X.lineTo(lerp(-300, 1900, v), 330 - sin(clamp(v) * PI) * 190); } X.stroke(); heroes(gang(x, y, 120, () => ({ turn: 0.2 })), T); }
    heroes(losers.slice(0, 7).map((i, n, l) => { const x = 800 + (n - (l.length - 1) / 2) * 200, look = clamp((u - 0.1) / 0.8) * (x / 1600 > u ? -1 : 1) * 0.2; return [i, x, 705 - (what ? abs(sin(T * 4 + n)) * 6 : 0), 158, { turn: what ? sin(T * 2 + n * 2) * 0.12 : u > 0 && u < 1 ? look : 0, flow: PI - 0.6, wind: 0.6, long: 1.1 }]; }), T);
    if (what) losers.slice(0, 7).forEach((i, n, l) => word("?", 800 + (n - (l.length - 1) / 2) * 200 + 60, 540, 110, T, 3.35 + n * 0.09, 1e9, { fill: "#ffd21f", turn: 0.12 })); caption("And so, the city was saved!", 60, 60, 62, T, 0.3, 3.15); caption("From what, nobody asked.", 60, 60, 62, T, 3.2);
  }
  function hero(T) { // "Last card! (Say it, say it!)"
    const t = T - V; wash("#ff7a3d", "#ffd98a"); rays(800, 500, T, "#fff1a6", 24, 0.4); dots(); shake(t - 0.15, 26); star(800, 540, 480 * spring(t / 0.3) + abs(sin(t * PI * 1.95)) * 24, "#fff6c4", "#ffd21f", 9, 15);
    const z = easeOut(t / 0.3); heroes(gang(800, lerp(300, 595, z) - abs(sin(t * PI * 1.95)) * 26, lerp(30, 340, z), (n) => ({ turn: sin(t * PI * 1.95) * 0.07, flow: PI - 0.35 + (n % 2) * 0.2, long: 1.6 })), T); twinkle(800, 540, 470, T, 11); word(NAME, 800, 165, 220, T, V + 0.2, 1e9, { under: "#e0262f", w: 1340, turn: -0.03 });
  }
  function flying(T, s) { // "Last card! (Don't delay it!)": the others flap and flap
    const t = s - 20.6; wash("#1fa8ff", "#c9ecff"); rays(1250, 260, T, "rgba(255,255,255,.3)", 18); city("day", 930, t * 420); city("near", 960, t * 900); dots();
    heroes(rest.map((i, n) => { const sink = max(0, t - 1.9 - n * 0.2), x = 120 + (n % 4) * 150 + (n > 3 ? 70 : 0); return [i, x - sink * 60 + sin(T * 3 + n) * 14, (n > 3 ? 560 : 300) + sin(T * 5 + n * 2) * 34 + sink * sink * 420, 138, { turn: sin(T * 22 + n) * 0.22, flow: PI - 0.3, wind: 2.6, long: 1 }]; }), T);
    heroes(gang(1130, 400 + sin(T * 2.4) * 36, 330, () => ({ turn: 0.14, flow: PI - 0.12, long: 1.5, wind: 1.3 })), T); X.strokeStyle = "rgba(255,255,255,.75)"; X.lineWidth = 7; X.beginPath(); for (let i = 0; i < 12; i++) { const y = 90 + noise(i) * 700, x = 1700 - ((T * 1900 + noise(i + 5) * 2400) % 2400); X.moveTo(x, y); X.lineTo(x + 170, y); } X.stroke(); word("Last card!", 800, 770, 180, s, 20.7, 1e9, { under: "#1f6fe5" });
  }
  function biff(T, s) { // "I get you every single time"
    const hit = s - 27.3, fly = max(0, hit - 0.05); wash("#8a3fe0", "#ec3c96"); rays(900, 450, T, "rgba(255,255,255,.18)", 20, 0.5); dots(); shake(hit, 30); const u = easeIn((s - 26.75) / 0.55);
    smug(1110 + fly * 900, 470 - fly * 620 + fly * fly * 300, 240, { turn: fly * 13 }); heroes(gang(lerp(-300, 640, u), 500, 330, () => ({ turn: 0.22, flow: PI - 0.1, long: 1.5, wind: 1.5 })), T); if (hit > 0) { star(990, 440, 270 * spring(hit / 0.14) * (1 - easeIn((hit - 1.1) / 0.3)), "#fff", "#ff4a2e", 6); word("Biff!", 990, 440, 210, s, 27.3, 28.7, { fill: "#ffd21f", w: 400 }); }
  }
  function cheers(T, s) { // "Last card!" and the brass goes home
    const b = abs(sin(s * PI * 1.95)); wash("#ff4a2e", "#ffb347"); rays(800, 480, T, "#ffd21f", 18, 0.5); dots(); shake(s - 29.05, 22); star(800, 470, 430 + b * 20, "#fff6c4", "#ff4a2e", 9, 15);
    heroes(gang(800, 540 - b * 34, 320, () => ({ turn: sin(s * PI * 1.95) * 0.1, flow: PI - 0.35, long: 1.5 })), T);
    heroes(rest.map((i, n) => { const l = n % 2 === 0, q = n >> 1; return [i, l ? 130 + q * 135 : 1470 - q * 135, 760 - (q % 2) * 110 - abs(sin(s * PI * 1.95 + n)) * 18, 140, { turn: l ? 0.12 : -0.12, flow: l ? PI - 0.4 : 0.4, long: 1.05 }]; }), T);
    confetti(T); word(NAME, 800, 150, 190, s, 29.05, 1e9, { under: "#e0262f", w: 1340, turn: 0.02 });
  }
  function refund(T) { // "Can I try it on?" "No." "I want a refund."
    const t = T - L, drop = max(0, t - 5.05), sway = sin(T * 2.1) * 0.1; wash("#ff7a3d", "#ffd98a"); sun(330, 640, 120, T); city("plum", 930, 260); dots(); shake(t - 5.65, 22);
    X.beginPath(); X.moveTo(1640, 250); X.lineTo(1130, 250 + (drop ? sin(drop * 40) * exp(-drop * 5) * 26 : 8)); ink(34); X.strokeStyle = "#c9ccd6"; X.lineWidth = 18; X.stroke(); X.beginPath(); X.arc(1126, 256, 24, 0, 7); X.fillStyle = "#ffd21f"; X.fill(); ink(8);
    at(1290, 256, () => { if (!drop) { X.beginPath(); X.moveTo(0, 0); X.lineTo(0, 170); ink(18); } X.translate(0, drop * drop * 2300); smug(0, 270, 205, { turn: PI }); COLOURS.slice(0, 2).forEach((c, i) => { const y = 146 + i * 36; X.beginPath(); X.moveTo(-118, y); X.quadraticCurveTo(0, y + 40, 118, y - 6); X.lineTo(118, y + 28); X.quadraticCurveTo(0, y + 76, -118, y + 34); X.closePath(); X.fillStyle = c; X.fill(); ink(8); }); }, { turn: sway * (drop ? 0.4 : 1) });
    heroes(gang(690, 420 + sin(T * 2) * 18, 300, () => ({ turn: t > 1.8 && t < 2.4 ? sin(t * 26) * 0.09 : 0.05, flow: PI - 0.5, long: 1.45 })), T); if (rest.length) heroes([[rest[0], 215, 640 + sin(T * 5) * 22, 190, { turn: sin(T * 19) * 0.14, flow: PI - 0.4, wind: 2.4, long: 1.05 }]], T);
    if (rest.length) bubble("Can I try it on?", 330, 200, 235, 510, 66, t, 0.35, 1.75); bubble("No.", 910, 150, 770, 280, 100, t, 1.75, 3.0); bubble("I want a refund.", 930, 790, 1190, 640, 70, t, 3.0, 5.05); word("Splat!", 1290, 770, 170, t, 5.6, 1e9, { fill: "#ff4a2e", w: 420 });
  }
  const song = (fn) => (T) => fn(T, T - V + FROM);
  return reel([[0, saved], [V, hero], [V + 4.3, song(flying)], [V + 8.4, (T) => fourPanels(T, T - V + FROM, losers.slice(-4), [24.72, 25.38, 25.82, 26.2])], [V + 10.45, song(biff)], [V + 12.7, song(cheers)], [L, refund]], V + 23.8);
}
