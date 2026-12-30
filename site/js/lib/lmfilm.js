// The Last Million's two films (his picks, 2026-12-30). GOLDIE_FILM, before the first game, "The worst deal ever": the last million is up for auction, two of them can't stop bidding, and it is sold for
// exactly one million. winFilm(best, top), after it, "The private collection": the winner strolls past the losers, hung in a gallery, to one enormous curtain. It drops: the winner on a throne in a storm of cash,
// with the real name and money on the plate. Nobody talks. They star the chips of whoever is playing. lib/film.js plays them; the sound is tools/sounds/shortintros.py dearauntgoldie goldieslunch.
// TO CHANGE A FILM: edit the scenes, then film the TVs' copy again (tools/million/film.mjs).
import { castOf } from "./film.js";
import { cash } from "./vault.js";

const W = 1600, H = 900, S = 4.8, FROM = 16.42, V = 1, FROM2 = 7.95; // S, V: when the song comes in, from FROM and FROM2 seconds into it
const SERIF = '"Playfair Display"', DIR = "/brand/last-million/", PICS = {}; let loading = null;
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n.split("/").pop()] = i; done(true); }; i.onerror = () => done(false); i.src = `${DIR}${n}.webp`; });
const FILES = [...["frame", "square", "throne"].map((n) => `film/${n}`), ...["room", "pile3", "case", "gavel", "auct", "auct-sly"].map((n) => `gallery/${n}`), ...["tag", "tassel"].map((n) => `logo/${n}`), "note0", "note1", "note2", "note5"];
/** Fetch everything both films need, while people are still in the lobby. */
const load = () => (loading ||= Promise.all([...FILES.map(pic), ...[`900 60px ${SERIF}`, `700 60px ${SERIF}`, '800 60px "Open Sans"'].map((f) => Promise.resolve(document.fonts?.load(f)).catch(() => null))])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));

export const GOLDIE_FILM = { label: "The Last Million intro film", song: "dearauntgoldie", length: S + 7, video: DIR + "film/intro.mp4", busy: S + 4.6, load, make: async (ctx, players) => intro(ctx, await castOf(players, ["shock", "flat", "sly"])) };
/** The winner's film. best = the players who won, top = how much each has, players = everybody. */
export const winFilm = (best, top) => ({ label: "The winner's film", song: "goldieslunch", length: V + 15.5, video: DIR + "film/win.mp4", busy: V + 13.2, load,
  make: async (ctx, players) => { const n = Math.min(8, best.length); return win(ctx, await castOf([...best, ...players.filter((p) => !best.includes(p))], (i) => (i < n ? ["sly"] : ["shock", "flat"])), n, top); } });

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const sheet = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
const { sin, cos, abs, PI, exp } = Math;
const NOTES = ["note0", "note1", "note2", "note5"], FLOOR = 744; // where the wall meets the floor
const PADDLE = "M22 2H164A20 20 0 0 1 184 22V62A20 20 0 0 1 164 82H134C118 82 108 92 107 108L111 176A18 18 0 0 1 75 176L79 108C78 92 68 82 52 82H22A20 20 0 0 1 2 62V22A20 20 0 0 1 22 2Z"; // as in the game
const RIMS = ["#e2272e", "#1a9d4b", "#1f6fe0", "#f3b414", "#8b3fe0", "#f36c16", "#ee3f94", "#17a7a0"];

/* ---------- what both films draw with ---------- */
function kit(X, stars) {
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  const camera = (x, y, zoom) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); };
  const shake = (t, much = 16) => { if (t >= 0 && t < 0.45) { const k = much * (1 - t / 0.45); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const shadow = (x, y, w, a = 0.45) => { X.fillStyle = `rgba(2,16,9,${a})`; X.beginPath(); X.ellipse(x, y, w, w * 0.12, 0, 0, 7); X.fill(); };
  /** One of the players. x, y = the middle of the chip, d = how wide it is. */
  const chip = (i, x, y, d, o) => at(x, y, () => X.drawImage(stars[i][o?.mood] || stars[i].chip, -d * 0.72, -d * 0.83, d * 1.44, d * 1.5), o);
  /** A picture by its middle, w wide. foot: x, y is the middle of its bottom edge instead. */
  const put = (n, x, y, w, o = {}) => { const p = PICS[n], h = w * p.height / p.width; at(x, y, () => X.drawImage(p, -w / 2, o.foot ? -h : -h / 2, w, h), o); };
  /** The green silk room. along = how far the camera has gone past it: every other length of wall is turned round, so the joins don't show. */
  const room = (along = 0) => { const a = Math.floor(along / W); for (const n of [a, a + 1]) { const x = n * W - along; if (x > W + 80 || x < -W - 80) continue; at(x + W / 2, 0, () => X.drawImage(PICS.room, 0, 480, 1600, 1020, -W / 2 - 1, -120, W + 2, 1020), { sx: n & 1 ? -1 : 1 }); } };
  const note = (k, x, y, w, turn) => put(NOTES[k & 3], x, y, w, { turn });
  /** Notes in the air. n of them, falling at speed. */
  const rain = (T, n = 34, speed = 420, seed = 0) => { for (let i = 0; i < n; i++) { const f = 0.7 + noise(i + seed) * 0.7, y = ((noise(i * 3 + seed) * 1200 + T * speed * f) % 1200) - 150; note(i, noise(i * 7 + seed) * 1760 - 80 + sin(T * 2 + i) * 40, y, 80 + f * 45, T * (noise(i) - 0.5) * 6 + i); } };
  /** Notes thrown out of a spot, t seconds ago. */
  const burst = (x, y, t, n = 26, power = 900, seed = 0) => { if (t < 0 || t > 2.6) return; for (let i = 0; i < n; i++) { const a = -PI / 2 + (noise(i + seed) - 0.5) * 2.6, v = power * (0.45 + noise(i * 5 + seed) * 0.75); note(i, x + cos(a) * v * t, y + sin(a) * v * t + 760 * t * t, 100, t * (noise(i * 9 + seed) - 0.5) * 16 + i); } };
  /** Bright rays turning behind something. */
  const rays = (x, y, T, a = 0.16, n = 14) => { X.fillStyle = `rgba(255,232,160,${a})`; for (let i = 0; i < n; i++) { const b = i / n * 2 * PI + T * 0.35; X.beginPath(); X.moveTo(x, y); X.lineTo(x + cos(b) * 1900, y + sin(b) * 1900); X.lineTo(x + cos(b + PI / n) * 1900, y + sin(b + PI / n) * 1900); X.fill(); } };
  const glow = (x, y, r, c = "255,226,140", a = 0.8) => { const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); };
  const font = (g, f) => { g.font = f; g.textAlign = "center"; g.textBaseline = "middle"; };
  const brassy = (() => { const g = X.createLinearGradient(-1, 0, 1, 0.3); [[0, "#b98a35"], [0.22, "#f1d68a"], [0.48, "#d9b055"], [0.7, "#f6e2a0"], [1, "#b5832e"]].forEach(([o, c]) => g.addColorStop(o, c)); return g; })();
  /** A brass plate with words on it, its middle at x, y. */
  const plate = (text, x, y, w, h, o) => at(x, y, () => {
    X.fillStyle = "rgba(0,20,10,.45)"; X.beginPath(); X.roundRect(-w / 2, -h / 2 + h * 0.1, w, h, 9); X.fill(); X.save(); X.beginPath(); X.roundRect(-w / 2, -h / 2, w, h, 9); X.save(); X.scale(w / 2, w / 2); X.fillStyle = brassy; X.fill(); X.restore(); X.strokeStyle = "#7d5716"; X.lineWidth = 3; X.stroke(); X.restore();
    let z = h * 0.56; font(X, `900 ${z}px ${SERIF}`); const m = X.measureText(text).width; if (m > w - h * 0.7) font(X, `900 ${z *= (w - h * 0.7) / m}px ${SERIF}`); X.fillStyle = "rgba(255,246,206,.8)"; X.fillText(text, 0, 1.5); X.fillStyle = "#2c1a04"; X.fillText(text, 0, 0);
  }, o);
  const shape = new Path2D(PADDLE);
  /** An auction paddle, w wide, the end of its handle at x, y. */
  const paddle = (text, x, y, w, rim, o) => at(x, y, () => { const z = w / 186; X.scale(z, z); X.translate(-93, -192); X.save(); X.translate(3, 7); X.fillStyle = "rgba(0,20,10,.4)"; X.fill(shape); X.restore(); X.fillStyle = "#faf9f5"; X.fill(shape); X.strokeStyle = rim; X.lineWidth = 4; X.stroke(shape); font(X, '800 50px "Open Sans"'); const m = X.measureText(text).width; if (m > 160) font(X, `800 ${50 * 160 / m}px "Open Sans"`); X.fillStyle = "#141414"; X.fillText(text, 93, 45); }, o);
  /** Big gold words. */
  const big = (text, x, y, size, k = 1, turn = 0) => at(x, y, () => { font(X, `900 ${size}px ${SERIF}`); X.fillStyle = "rgba(0,22,12,.55)"; X.fillText(text, 0, size * 0.07); const g = X.createLinearGradient(0, -size / 2, 0, size / 2); g.addColorStop(0, "#fff3c4"); g.addColorStop(0.55, "#ffd566"); g.addColorStop(1, "#e2a63a"); X.fillStyle = g; X.fillText(text, 0, 0); }, { sx: k, sy: k, turn });
  /** The start and end of every film: the picture is cleared, and the last half second fades to felt green. */
  const reel = (scenes, length) => (T) => { const q = X.canvas.width / W, [from, scene] = scenes.findLast(([a]) => T >= a) || scenes[0]; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#0b3323"; X.fillRect(0, 0, W, H); X.save(); scene(T, T - from); X.restore(); const out = clamp((T - length + 0.5) / 0.45); if (out) { X.fillStyle = `rgba(16,66,48,${out})`; X.fillRect(0, 0, W, H); } };
  return { X, at, camera, shake, shadow, chip, put, room, note, rain, burst, rays, glow, plate, paddle, big, reel };
}

/* ---------- before the game: the worst deal ever ---------- */
export function intro(X, stars) {
  const k = kit(X, stars), { at, camera, shake, shadow, chip, put, room, rain, burst, rays, glow, plate, paddle, big } = k, BUYER = 0, RIVAL = 1, ROW = [2, 3, 4, 1, 0, 5, 6, 7], DUEL = 2.5, LOGO = S + 3.33;
  const OPEN = ["$1", "$2", "$5", "$9", "$50", "$80", "$99", "$100"], WHEN = [3, 0, 6, 2, 5, 1, 7, 4]; // who bids first, second...
  const BIDS = [[2.5, RIVAL, "$1,000"], [2.8, BUYER, "$50K"], [3.08, RIVAL, "$200K"], [3.34, BUYER, "$700K"], [3.6, RIVAL, "$999K"], [3.98, BUYER, "$1M"]];
  /** The last million, on a cushion under glass. */
  const million = (x, y, w, T) => { shadow(x, y - 4, w * 0.56); glow(x, y - w * 1.5, w * 1.5, "255,226,140", 0.3 + 0.05 * sin(T * 4)); put("case", x, y, w, { foot: true }); put("pile3", x, y - w * 1.29, w * 0.21, { foot: true }); };
  function auction(T) { // it starts at a dollar
    camera(800, lerp(455, 440, T / 2.5), lerp(1, 1.05, ease(T / 2.5))); room();
    glow(800, 330, 520, "150,255,190", 0.13); million(690, 806, 262, T);
    X.fillStyle = "#6d1620"; X.beginPath(); X.roundRect(870, 560, 270, 250, 8); X.fill(); X.fillStyle = "#4b0c14"; for (let i = 0; i < 5; i++) X.fillRect(892 + i * 54, 574, 14, 236); X.fillStyle = "#d8b25c"; X.fillRect(862, 552, 286, 16);
    const last = Math.floor((T - 0.35) / 0.25); put("auct", 1005, 566 - abs(sin(T * 6)) * 6, 250, { foot: true, turn: last >= 0 ? sin(last * 2.1) * 0.09 : 0 });
    ROW.forEach((i, n) => { const t = T - 0.35 - WHEN.indexOf(n) * 0.25, x = 160 + n * 183, up = spring(t / 0.28), hop = t > 0 && t < 0.3 ? sin(t / 0.3 * PI) * 26 : 0; if (t > 0) paddle(OPEN[WHEN.indexOf(n)], x + 34, lerp(930, 690, up) - hop, 158, RIMS[n], { turn: (n % 3 - 1) * 0.12 + sin(T * 5 + n) * 0.03 }); shadow(x, 852, 66); chip(i, x, 768 - hop, 152, { mood: t > 0 ? "sly" : "", turn: sin(T * 3 + n) * 0.04 }); });
  }
  function duel(T) { // and then two of them can't stop
    const now = BIDS.filter(([a]) => T >= a), [bid, who] = now[now.length - 1], t = T - bid, end = T - 3.98; camera(800, 450, 1.05 + (T - DUEL) * 0.05); shake(end, 9); room(); X.fillStyle = "rgba(2,24,13,.35)"; X.fillRect(-100, -100, 1800, 1100);
    put("auct", 800, 778, 236, { foot: true, turn: (who === BUYER ? 1 : -1) * 0.16 * spring(t / 0.15) }); if (end > 0) put("gavel", 900, lerp(500, 400, easeOut(end / 0.3)), 250, { turn: lerp(0, 0.75, easeOut(end / 0.3)) + sin(T * 40) * 0.012 });
    for (const [i, x, side] of [[RIVAL, 390, -1], [BUYER, 1210, 1]]) { const mine = now.filter(([, w]) => w === i).pop(), b = mine ? T - mine[0] : -1, hop = b > 0 && b < 0.24 ? sin(b / 0.24 * PI) : 0, beaten = i === RIVAL && end > 0.12; if (mine) paddle(mine[2], x + side * 20, lerp(720, 500, spring(b / 0.2)) - hop * 20 + (beaten ? ease((end - 0.12) / 0.35) * 240 : 0), 350, RIMS[i ? 3 : 4], { turn: side * 0.09 + sin(T * 14) * 0.02 }); shadow(x, 872, 160); chip(i, x, 660 - hop * 30, 360, { mood: beaten ? "shock" : "sly", turn: side * -0.06 + sin(T * 9) * 0.02 }); }
  }
  function sold(T) { // "'Cause it's the last million, baby": sold, for one million
    const t = T - S, bought = t - 0.6, paid = t - 1.35, clear = ease((t - 0.3) / 0.25), oh = paid > 0.25; camera(800, 528, 1.0); shake(t, 26); at(800, FLOOR, () => { X.translate(-800, -FLOOR); room(); }, { sx: 1.55, sy: 1.55 }); glow(800, 380, 700, "255,236,170", 0.28);
    burst(800, 500, t, 30, 1100, 4); const pile = (x, a, words) => { if (a < 0) return; const y = lerp(-60, 702, easeIn(a / 0.22)), sq = a > 0.22 && a < 0.36 ? 0.93 : 1; shadow(x, 702, 95); put("pile3", x, y, 168, { foot: true, sx: 2 - sq, sy: sq }); plate(words, x, 757, 420, 72, { sx: spring((a - 0.15) / 0.3), sy: spring((a - 0.15) / 0.3) }); };
    pile(330, bought, "Bought: $1,000,000"); pile(1270, paid, "Paid: $1,000,000"); shadow(760, 800, 130); put("auct-sly", 1010, 800 - abs(sin(t * 7)) * 10, 240, { foot: true, turn: oh ? 0.12 : 0 });
    chip(BUYER, 745, 655 - (oh ? 0 : abs(sin(t * PI * 2.1)) * 60), 280, { mood: oh ? "flat" : "", turn: oh ? -0.05 : sin(t * 9) * 0.1, sy: oh && paid < 0.4 ? 0.94 : 1 });
    big("Sold!", 800, 238, 236, spring(t / 0.22) * (1 + 0.02 * sin(t * PI * 4)), -0.04); if (clear < 1) put("gavel", lerp(860, 1900, clear), lerp(560, 200, clear), 760, { turn: lerp(0, 0.6, clear) });
    [2, 3, 4, 5, 6, 7].forEach((i, n) => { const a = t - 2.1 - n * 0.05; if (a > 0) chip(i, [110, 265, 420, 1180, 1335, 1490][n], lerp(1140, 908, spring(a / 0.3)) - abs(sin(t * 13 + n)) * 14, 122, { mood: "sly", turn: sin(t * 13 + n) * 0.08 }); });
  }
  function onlyOne(T) { // "and there's only one!"
    const t = T - LOGO, s = T - S + FROM, stab = s - 20.84, w = 1120, x0 = 800 - w / 2, h = w * 458 / 1100, y0 = 350 - h / 2, ex = x0 + w * 0.156, ey = y0 + h * 0.34, k = Math.max(0, stab), swing = stab > 0 ? exp(-k * 1.7) * sin(k * 8.5) : exp(-t * 3) * sin(t * 11) * 0.7, lag = stab > 0 ? exp(-k * 1.1) * sin(k * 8.5 - 0.7) : exp(-t * 2.2) * sin(t * 11 - 0.8);
    room(); glow(800, 380, 900, "120,255,180", 0.22); rays(800, 380, T, 0.07); shake(stab, 12); if (stab > 0) rain(s, 26, 340, 5);
    const g = spring(t / 0.35), hit = stab > 0 ? 1 + exp(-stab * 6) * 0.07 : 1; // the tag swings from its eyelet and the tassel swings later and further, as on the menu card
    at(800, 360, () => { X.translate(-800, -360); at(ex, ey, () => { X.translate(-ex, -ey); const tw = w * 0.13832, tx = x0 + tw * 0.445, ty = y0 + h * 0.583;
      at(tx, ty, () => X.drawImage(PICS.tassel, -tw * 0.445, -h * 0.006, tw, h * 0.42303), { turn: -lag * 0.24 + sin(s * PI) * 0.03 }); X.drawImage(PICS.tag, x0, y0, w, h); }, { turn: swing * 0.045 }); }, { sx: g * hit, sy: g * hit });
    [...stars.keys()].forEach((i, n) => { const up = spring((t - 0.1 - n * 0.04) / 0.35); shadow(121 + n * 194, 850, 60 * clamp(up)); chip(i, 121 + n * 194, lerp(1050, 770, up) - abs(sin(s * PI * 2 + n * 0.4)) * 24, 142, { turn: sin(s * 5 + n) * 0.07 }); });
  }
  return k.reel([[0, auction], [DUEL, duel], [S, sold], [LOGO, onlyOne]], GOLDIE_FILM.length);
}

/* ---------- after the game: the private collection ---------- */
/** winners: how many of the stars (from the front) won, top: how much each of them has. top = 0 is the TVs' copy, which names nobody. */
export function win(X, stars, winners, top) {
  const k = kit(X, stars), { at, camera, shake, shadow, chip, put, room, rain, burst, rays, glow, plate, big } = k, song = (T) => T - V + FROM2, CURTAIN = V + 4.6, DROP = V + 8.47;
  const best = [...stars.keys()].slice(0, winners), rest = [...stars.keys()].slice(winners).slice(0, 6), names = best.map((i) => stars[i].name).join(", ").replace(/, ([^,]*)$/, " and $1");
  const TITLES = ["Broke", "Went for Double", "Still Life, No Money", "Portrait of a Guess", "So Close", "The Empty Pocket"], FIRST = 760, FAR = 3200, GAP = 2300 / Math.max(1, rest.length - 1);
  /** The winners side by side round x. fn moves each one: (place) -> [dx, dy, options]. */
  const gang = (x, y, d, fn = () => []) => { const s = d * Math.min(1, 2.1 / (1 + (winners - 1) * 0.62)), gap = s * 0.98; best.forEach((i, n) => { const [dx = 0, dy = 0, o] = fn(n); chip(i, x + (n - (winners - 1) / 2) * gap + dx, y + (d - s) / 2 + dy, s, o); }); };
  /** Somebody who lost, in a gold frame. */
  const portrait = (i, n, x, T) => { const w = 360, y = 300, seen = clamp((x - 860) / -140); at(x, y, () => { X.fillStyle = "rgba(0,18,9,.45)"; X.fillRect(-w * 0.47, -w * 0.44, w * 0.97, w * 1.0); X.save(); X.beginPath(); X.rect(-w * 0.38, -w * 0.4, w * 0.76, w * 0.79); X.clip(); const g = X.createRadialGradient(0, -30, 20, 0, 0, w * 0.55); g.addColorStop(0, "#a07b50"); g.addColorStop(0.6, "#553620"); g.addColorStop(1, "#1f130b"); X.fillStyle = g; X.fillRect(-w / 2, -w / 2, w, w); chip(i, 0, 52, 176, { mood: seen < 1 ? "shock" : "flat", turn: seen < 1 ? 0 : -0.07 }); X.restore(); put("square", 0, 0, w); }, { turn: sin(T * 1.7 + n * 2) * 0.008 }); plate(TITLES[n], x, y + w * 0.52 + 38, 320, 58); };
  /** How far along the gallery the camera is: a steady walk that slows down in front of the curtain. */
  const walk = (T) => { const u = clamp((T - 0.15) / 6), w = u - 0.8; return FAR / 0.9 * (w < 0 ? u : 0.8 + w - w * w / 0.4); };
  const gallery = (T) => { const along = walk(T); room(along); rest.forEach((i, n) => { const x = FIRST + n * GAP - along; if (x > -260 && x < W + 260) { glow(x, 290, 380, "255,236,170", 0.2); portrait(i, n, x, T); } }); return along; };
  function stroll(T) { // "And if you lose it, honey, it's your own fault!"
    const s = song(T), step = abs(sin(s * PI * 2)), x = lerp(-160, 760, easeOut(T / 1.3)); gallery(T);
    shadow(x, 874, 92 - step * 16); gang(x, 768 - step * 24, 205, (n) => [0, 0, { mood: "sly", turn: 0.06 + sin(s * PI * 2 + n) * 0.07 }]);
  }
  const FX = 800, FY = 372, FW = 1130;
  /** One enormous curtain. fall: 0 up, 1 on the floor. */
  function drape(T, fall) {
    const w = 1000, x0 = FX - w / 2, top = -30 + easeIn(fall) * 900, h = 790 * (1 - easeIn(fall) * 0.62); X.save(); X.beginPath(); X.rect(-200, -200, 2000, FLOOR + 262); X.clip(); X.fillStyle = "rgba(0,18,9,.4)"; X.fillRect(x0 + 14, top, w + 6, h + 16);
    const n = 20; for (let i = 0; i < n; i++) { const sway = sin(T * 2 + i * 0.6) * 5 * (1 + fall * 6), next = sin(T * 2 + i * 0.6 + 0.6) * 5 * (1 + fall * 6), a = x0 + i * w / n, b = w / n + 1, g = X.createLinearGradient(a, 0, a + b, 0); g.addColorStop(0, "#5a0a14"); g.addColorStop(0.45, "#b51f2f"); g.addColorStop(0.75, "#8f1420"); g.addColorStop(1, "#4a0710"); X.fillStyle = g; X.beginPath(); X.moveTo(a, top); X.lineTo(a + b, top); X.lineTo(a + b + next, top + h); X.quadraticCurveTo(a + b / 2 + sway, top + h + 16, a + sway, top + h); X.fill(); }
    X.fillStyle = "#d8b25c"; X.fillRect(x0 - 2, top + h - 26, w + 4, 9); X.restore();
    if (fall <= 0) { X.fillStyle = "#c79a3e"; X.fillRect(x0 - 40, 8, w + 80, 18); for (const e of [x0 - 40, x0 + w + 40]) { X.beginPath(); X.arc(e, 17, 20, 0, 7); X.fill(); } }
  }
  const cord = (pull) => { const x = 1392, y = 470 + pull; X.strokeStyle = "#d8b25c"; X.lineWidth = 9; X.beginPath(); X.moveTo(x, -40); X.lineTo(x, y); X.stroke(); X.fillStyle = "#e9c873"; X.beginPath(); X.arc(x, y, 20, 0, 7); X.fill(); X.fillStyle = "#c2952f"; X.beginPath(); X.moveTo(x - 13, y + 14); X.lineTo(x + 13, y + 14); X.lineTo(x + 24, y + 84); X.lineTo(x - 24, y + 84); X.fill(); };
  function curtain(T) { // "Take your share and run, or stay and have some fun"
    const t = T - CURTAIN, s = song(T), slide = FAR - gallery(T), jump = T - DROP + 0.55; X.fillStyle = `rgba(2,20,11,${0.35 * ease(t / 1.2)})`; X.fillRect(-100, -100, 1800, 1100); X.translate(slide, 0); glow(800, 380, 760, "255,240,190", 0.3); drape(T, 0); plate("The Masterpiece", 800, 380, 620, 104);
    cord(jump > 0.4 ? 60 * ease((jump - 0.4) / 0.13) : 0); X.translate(-slide, 0); const x = lerp(760, 1392, ease((t - 1.1) / 1.7)), step = abs(sin(s * PI * 2)), leap = jump > 0 ? sin(clamp(jump / 0.95) * PI) * 175 : 0;
    rest.slice(0, 4).forEach((i, n) => { const a = t - 1.5 - n * 0.14; if (a > 0) { const px = [92, 210, 328, 446][n]; shadow(px, 872, 54); chip(i, px, lerp(1050, 802, spring(a / 0.35)) - (jump > 0 ? 12 : 0), 128, { mood: "shock", turn: 0.12 }); } });
    shadow(x, 872, 92); gang(x, 768 - (jump > 0 ? leap : step * 24 * clamp((2.9 - t) * 3)), 205, (n) => [0, 0, { mood: "sly", turn: jump > 0 ? -0.05 : 0.05 + sin(s * PI * 2 + n) * 0.05 }]);
  }
  function masterpiece(T) { // "'Cause it's the last million, baby... and there's only one!"
    const t = T - DROP, s = song(T), stab = s - 20.84, beat = abs(sin(s * PI * 2)); shake(t, 16); shake(stab, 16); camera(800, 450, 1.0 + 0.03 * ease(t / 3)); room(); rays(FX, FY, T, 0.1 * clamp(t / 0.6)); glow(FX, FY, 900, "255,226,140", 0.45);
    at(FX, FY, () => { X.save(); X.beginPath(); X.rect(-FW * 0.4, -FW * 0.236, FW * 0.8, FW * 0.47); X.clip(); X.drawImage(PICS.throne, -FW * 0.41, -FW * 0.28, FW * 0.82, FW * 0.545); X.restore(); });
    const out = spring(stab / 0.35), pop = stab > 0 ? out : 0, head = () => gang(FX, lerp(FY + 28, FY + 20, pop) - (stab > 0 ? beat * 26 : 0), lerp(250, 400, pop), (n) => [0, 0, { mood: t < 0.9 ? "sly" : "", turn: sin(s * PI + n) * (stab > 0 ? 0.09 : 0.04) }]);
    if (stab <= 0) head(); put("frame", FX, FY, FW); if (stab > 0) { rain(s, 40, 460, 9); burst(FX, FY + 60, stab, 44, 1250, 11); head(); } else rain(s, 22, 420, 9);
    drape(T, clamp(t / 0.6)); [0, 1, 2].forEach((n) => rest.length > n && chip(rest[n], [96, 214, 332][n], 812 - abs(sin(s * PI * 2 + n)) * 16, 118, { mood: t < 1.6 ? "shock" : "flat", turn: 0.1 })); [3, 4, 5].forEach((n) => rest.length > n && chip(rest[n], [1268, 1386, 1504][n - 3], 812 - abs(sin(s * PI * 2 + n)) * 16, 118, { mood: t < 1.6 ? "shock" : "flat", turn: -0.1 }));
    const p = spring((t - 0.75) / 0.35), q = spring((t - 1.75) / 0.35); if (t > 0.75) plate(top ? names : winners > 1 ? "The winners" : "The winner", 800, top ? 762 : 790, 700, 86, { sx: p, sy: p }); if (top && t > 1.75) plate(winners > 1 ? `${cash(top)} each` : cash(top), 800, 848, 520, 74, { sx: q, sy: q });
  }
  return k.reel([[0, stroll], [CURTAIN, curtain], [DROP, masterpiece]], V + 15.5);
}
