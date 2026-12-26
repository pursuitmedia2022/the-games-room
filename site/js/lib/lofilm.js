// Last Orders' two films. The intro is short, and nobody talks (Kevin 2026-12-26: "the videos being shorter using the chorus with no words"): the first player walks into a silent pub for one quiet beer and
// lifts the glass. A single drip lands on his nose. He looks up, and a giant wave of beer takes out the whole pub, to the chorus of What a Crazy Pub.
// They star the chips of whoever is playing. lib/film.js plays them; the effects and the song are one soundtrack each (tools/sounds/shortintros.py and beerfloodfilm.py), and the pictures
// come from tools/last-orders/filmpack.py and paint.py.
// winFilm, for the winner ("Drinks Are on the Winner", picked 2026-12-26): the winner goes through the roof on a jet of beer, and it rains free pints.
// TO CHANGE A FILM: edit the scenes, then film the slow TVs' copy again (tools/last-orders/film.mjs).
import { castOf } from "./film.js";

const W = 1600, H = 900, C = 3.25; // C = when the song reaches "Hey! Hey!" in the winner's film. Its scenes land on the word being sung.
/** The intro. BEER: closer, and he lifts the glass. DRIP: on his nose. LOOK: up. WAVE: here it comes. SING: the chorus. NAME: the logo, on "Last orders!" */
const BEER = 1.7, DRIP = 2.75, LOOK = 3.15, WAVE = 3.75, SING = 4.7, NAME = SING + 3;
/** The faces they pull. */
export const FACES = ["flat", "shock"];
const FACE = '"Lilita One"', DIR = "/brand/last-orders/", PICS = {}; let loading = null;
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n.split("/").pop()] = i; done(true); }; i.onerror = () => done(false); i.src = `${n[0] === "/" ? "" : DIR}${n}.webp`; });
const FILES = [...["outside", "doorl", "doorr", "room", "wave", "goat", "wide", "jet", "chute", "moon", "bit0", "bit1", "bit2", "bit3", "bit4", "bit5"].map((n) => `film/${n}`), "flood", "front", "mug", "seat", "legs", "len", "/brand/hubs/games/last-orders"];
const load = () => (loading ||= Promise.all([...FILES.map(pic), Promise.resolve(document.fonts?.load(`60px ${FACE}`)).catch(() => null)])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));
export const PUB_FILM = { label: "The Last Orders intro film", look: "pub", song: "crazynight", length: 11.9, video: DIR + "film/intro.mp4", busy: 6.4, load, make: async (ctx, players) => pub(ctx, await castOf(players, FACES)) };
/** best = whoever has the top score. Their name goes on the pub sign (the slow TVs' copy has no name). */
export const winFilm = (best) => ({ label: "The winner's film", song: "onthewinner", length: C + 19.4, video: DIR + "film/win.mp4", busy: C + 7.8, load,
  make: async (ctx, players) => win(ctx, await castOf([...best, ...players.filter((p) => !best.includes(p))]), Math.min(8, best.length), best.length === 1 ? best[0].name : "") });

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const { sin, cos, abs, PI, exp } = Math;

/** What both films draw with. */
function kit(X, stars) {
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  const camera = (x, y, zoom) => { const mx = W / 2 / zoom, my = H / 2 / zoom; if (zoom >= 1) { x = clamp(x, mx, W - mx); y = clamp(y, my, H - my); } X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); };
  const shake = (t, much = 16) => { if (t >= 0 && t < .45) { const k = much * (1 - t / .45); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const shadow = (x, y, w, a = .38) => { X.fillStyle = `rgba(30,10,2,${a})`; X.beginPath(); X.ellipse(x, y, w, w * .15, 0, 0, 7); X.fill(); };
  const face = (c, x, y, d, o) => at(x, y, () => X.drawImage(c, -d * .72, -d * .83, d * 1.44, d * 1.5), o);
  /** One of the players. x, y = the middle of the chip, d = how wide it is. */
  const chip = (i, x, y, d, o) => face((o?.mood && stars[i][o.mood]) || stars[i].chip, x, y, d, o);
  const goat = (x, y, d, o) => at(x, y, () => { const k = d / 367; X.drawImage(PICS.goat, -320 * k, -347 * k, 640 * k, 653 * k); }, o);
  const len = (x, y, d, o) => at(x, y, () => { const k = d / 262; X.drawImage(PICS.len, -156 * k, -330 * k, 312 * k, 503 * k); }, o);
  /** A picture by its middle, w wide. foot: x, y is the middle of its bottom edge instead. */
  const put = (n, x, y, w, o = {}) => { const p = PICS[n], h = w * p.height / p.width; at(x, y, () => X.drawImage(p, -w / 2, o.foot ? -h : -h / 2, w, h), o); };
  const wall = (n) => X.drawImage(PICS[n], 0, 0, W, H);
  const glow = (x, y, r, c = "255,206,120", a = .8) => { const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); };
  const letters = (size) => { X.font = `400 ${size}px ${FACE}, sans-serif`; X.letterSpacing = "0px"; X.textAlign = "center"; X.textBaseline = "middle"; };
  /** Big words with a dark edge. They stay put while the camera moves. */
  function say(text, x, y, size, T, from, to = 1e9, { turn = 0, fill = "#fff6dc" } = {}) {
    const t = T - from; if (t < 0 || T > to) return; const q = X.canvas.width / W, k = lerp(.55, 1, spring(t / .22));
    X.save(); X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = clamp(t / .05) * clamp((to - T) / .1); X.translate(x, y); X.rotate(turn); X.scale(k, k); letters(size); X.lineJoin = "round";
    text.split("\n").forEach((s, i, l) => { const v = (i - (l.length - 1) / 2) * size * 1.02; X.strokeStyle = "rgba(40,14,2,.4)"; X.lineWidth = size * .28; X.strokeText(s, 0, v + 5); X.strokeStyle = "#4a1406"; X.lineWidth = size * .17; X.strokeText(s, 0, v + 1); X.fillStyle = fill; X.fillText(s, 0, v); }); X.restore();
  }
  const beat = (s, n = 0) => abs(sin((s - 13.6) / .75 * PI + n)); // everybody hops with the drum
  const confetti = (T, n = 46, a = 1) => { X.globalAlpha = a; for (let i = 0; i < n; i++) { const y = ((noise(i) * 980 + T * (150 + noise(i * 3) * 130)) % 980) - 40, x = noise(i * 7) * W + sin(T * 2 + i) * 30; at(x, y, () => { X.fillStyle = ["#e8412f", "#f7b52c", "#3f8fe0", "#46b04a", "#a44cc4"][i % 5]; X.fillRect(-8, -5, 16, 10); }, { turn: T * 4 + i, sy: cos(T * 7 + i) }); } X.globalAlpha = 1; };
  const drops = (t, x, y, n, power, seed = 0, up = 1) => { if (t < 0) return; for (let i = 0; i < n; i++) { const a = PI * (1.08 + .84 * noise(i + seed)), v = power * (.4 + noise(i * 3 + seed) * .8), px = x + cos(a) * v * t, py = y + sin(a) * v * t * up + 900 * t * t, r = 4 + noise(i * 5 + seed) * 13; if (py > H + 30) continue; X.fillStyle = i % 3 ? "rgba(247,178,38,.92)" : "rgba(255,250,232,.96)"; X.beginPath(); X.arc(px, py, r, 0, 7); X.fill(); } };

  const all = [...stars.keys()];
  const row = (n) => 180 + [4, 0, 1, 2, 3, 5, 6, 7][n] * 177; // where each player floats: the first one near the middle
  const rise = (T) => sin(T * 1.9) * 7;
  const sea = (T, up = 0) => { X.drawImage(PICS.flood, -400, -200, 2296, 1372); X.save(); X.globalCompositeOperation = "multiply"; X.fillStyle = "rgb(58,78,140)"; X.beginPath(); X.moveTo(-60, -20); X.lineTo(50, 28); X.lineTo(50, 330); X.lineTo(-60, 330); X.fill(); X.fillRect(946, 190, 40, 150); X.restore(); if (up) X.drawImage(PICS.flood, 0, 1000, 2755, 646, -400, 634 - up, 2296, 538 + up); };
  const front = (T, up = 0) => { X.drawImage(PICS.front, 0, 468 + rise(T) - up, W, 432 + up); };
  const bubbles = (T, n = 30, top = 500) => { for (let i = 0; i < n; i++) { const y = 900 - ((noise(i) * 460 + T * (60 + noise(i * 3) * 90)) % (900 - top)), x = noise(i * 7) * W + sin(T * 3 + i) * 8, r = 3 + noise(i * 5) * 9; X.fillStyle = "rgba(255,226,130,.3)"; X.strokeStyle = "rgba(255,240,190,.75)"; X.lineWidth = 1.6; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill(); X.stroke(); } };
  const board = (text, small) => { X.fillStyle = "#4a130b"; let z = 104; letters(z); const m = X.measureText(text).width; if (m > 540) letters(z *= 540 / m); X.fillText(text, 454, small ? 180 : 212); if (small) { letters(41); X.fillStyle = "#a81b2a"; X.fillText(small, 454, 268); } };

  /** Everybody on a bar stool. y(n) = where the seat is. */
  const stool = (T, i, n, v) => { const x = row(n); X.drawImage(PICS.legs, x - 62, v + 24, 124, 350); X.drawImage(PICS.seat, x - 62, v - 9, 124, 42); chip(i, x, v - 52, 112, { turn: sin(T * 3 + n) * .07 }); };
  const stools = (T, y) => all.forEach((i, n) => stool(T, i, n, y(n)));
  return { at, camera, shake, shadow, chip, goat, len, put, wall, glow, letters, say, beat, confetti, drops, row, rise, sea, front, bubbles, board, stool, stools };
}

export function pub(X, stars) {
  const { at, camera, shake, shadow, chip, goat, len, put, wall, glow, beat, drops, row, sea, front, bubbles, board } = kit(X, stars);
  const all = [...stars.keys()], ME = 800, FLOOR = 640; // the first player is the one who only wanted a quiet beer
  // the regulars: who, x, y, how wide. None of them moves
  const SPOT = [[1, 175, 570, 138], [2, 370, 520, 122], [3, 1090, 520, 122], [4, 1290, 560, 138], [5, 200, 760, 184], [6, 1400, 745, 184], [7, 540, 505, 112]];
  /** The silent pub. o(i, x) = { turn, mood, up }. */
  const regulars = (T, o) => { SPOT.forEach(([i, x, y, d]) => { const { turn = 0, mood = "flat", up = 0 } = o(i, x); shadow(x, y + d * .55, d * .46); chip(i, x, y - up, d, { turn, mood }); }); };
  const stares = (T) => (i, x) => ({ turn: (ME - x) / 4200 + sin(T * 1.1 + i) * .012 });
  const keeper = (o) => goat(690, 268, 104, o); // the goat runs the bar
  function enter(T) { // in he comes, and nobody says a word
    const go = ease((T - .15) / 1.15), hop = go < 1 ? abs(sin(T * 9)) * 40 : 0, x = lerp(-150, ME, go); camera(800, 480, 1.02 + T * .03); wall("room"); keeper(); regulars(T, (i, px) => ({ turn: clamp((x - px) / 4200, -.16, .16) }));
    shadow(x, FLOOR + 104, 100); chip(0, x, FLOOR - hop, 190, { turn: go < 1 ? sin(T * 9) * .08 : 0 });
  }
  /** Close to: him, his beer, and the drip. */
  function beer(T) {
    const t = T - BEER, lift = spring(t / .45), wet = T - DRIP, look = ease((T - LOOK) / .3), near = 2.15 + t * .05; camera(ME + 20, 610 - look * 70, near - look * .35); wall("room"); keeper(); const dark = look * .42; regulars(T, (i, x) => (look > .3 ? { mood: "shock", turn: 0 } : stares(T)(i, x)));
    shadow(ME, FLOOR + 104, 100); chip(0, ME, FLOOR - (wet > 0 ? exp(-wet * 9) * 8 : 0), 190, { mood: look > .5 ? "shock" : wet > .08 ? "flat" : "", turn: -.05 * look, sy: wet > 0 ? 1 - exp(-wet * 14) * .06 : 1 }); put("mug", ME + 152, lerp(860, 640, lift) - (wet < 0 ? ease((t - .5) / .3) * 26 : 0) + look * 18, 124, { turn: -.12 * ease((t - .5) / .3) * (wet < 0 ? 1 : 0) + look * sin(T * 60) * .05 });
    const fall = clamp(1 + wet / .22); if (fall > 0 && wet < 0) { X.fillStyle = "#ffc23d"; X.strokeStyle = "rgba(120,60,0,.6)"; X.lineWidth = 1.5; at(ME, lerp(330, FLOOR - 6, fall * fall), () => { X.beginPath(); X.moveTo(0, -17); X.quadraticCurveTo(10, 0, 0, 9); X.quadraticCurveTo(-10, 0, 0, -17); X.fill(); X.stroke(); }); } if (wet > 0 && wet < .6) at(ME, FLOOR - 6, () => drops(wet * 1.4, 0, 0, 10, 330), { sx: .26, sy: .26 });
    if (dark) { X.fillStyle = `rgba(50,22,0,${dark})`; X.fillRect(-200, -200, 2000, 1300); X.save(); X.translate(sin(T * 70) * 4 * look, 0); X.restore(); }
  }
  /** The wave, its front edge at x. */
  const roller = (T, x, w) => {
    const g = PICS.wave, hh = w * g.height / g.width, b = X.createLinearGradient(0, 420, 0, 920); b.addColorStop(0, "#f3a915"); b.addColorStop(1, "#8d4a02"); X.fillStyle = b; X.fillRect(x + w * .42, 900 - hh * .55, 3000, 1000);
    for (let i = 0; i < 26; i++) { X.fillStyle = "#fff7e4"; X.beginPath(); X.arc(x + w * .5 + i * 80, 900 - hh * .55 + sin(i * 2 + T * 6) * 14, 56, 0, 7); X.fill(); } X.drawImage(g, x - w * .1, 930 - hh, w, hh); drops(T * 1.3 % .6, x + w * .2, 900 - hh * .8, 16, 520, Math.floor(T * 1.3 / .6) * 20);
  };
  function wave(T) { // all of it, at once
    const t = T - WAVE, u = t / (SING - WAVE), x = lerp(1700, -700, easeIn(u) * .45 + u * .55); camera(800, 460, 1.04); shake(t % .45, 12); wall("room"); const hit = (px) => clamp((px - x + 40) / 420);
    const swept = (px, y, draw) => { const k = hit(px); draw(px - k * 560, y - sin(k * PI) * 300, { turn: -k * 7, mood: "shock" }); }; if (hit(690) < 1) swept(690, 268, (a, b, o) => goat(a, b, 104, o)); SPOT.forEach(([i, px, y, d]) => { if (!hit(px)) shadow(px, y + d * .55, d * .46); swept(px, y - (hit(px) ? 0 : abs(sin(T * 30 + i)) * 10), (a, b, o) => chip(i, a, b, d, o)); });
    swept(ME, FLOOR, (a, b, o) => { chip(0, a, b, 190, o); put("mug", a + 152, b + 18, 124, o); }); roller(T, x, lerp(1700, 2400, u)); const f = clamp((T - SING + .16) / .16); if (f) { X.fillStyle = `rgba(255,246,222,${f})`; X.fillRect(-200, -200, 2000, 1400); }
  }

  /* ---------- the chorus: s = seconds into the song ---------- */
  /** The flooded pub, with its board in the middle. */
  const flooded = (T, text) => { X.save(); X.translate(346, 0); sea(T); if (text) board(text); X.restore(); };
  function hey(T, s) { // "Hey! Hey! What a crazy pub!": up they come
    const a = s - 13.6, b = s - 14.24; camera(800, 470, 1.06 + (s - 13.5) * .015); shake(a, 10); shake(b, 12); flooded(T, "QUIZ NIGHT");
    all.forEach((i, n) => { const x = row(n), one = n % 2 ? b : a, j = clamp(one / .8), again = s > 15.05 ? beat(s, n * .7) * 70 : 0; if (one < 0) return; const y = 590 - sin(j * PI) * 330 - 105 * j - again; chip(i, x, y, 172, { mood: j < 1 ? "shock" : "", turn: j < 1 ? (n % 2 ? 1 : -1) * j * 6.283 : sin(T * 4 + n) * .15 }); });
    front(T); all.forEach((i, n) => drops((n % 2 ? b : a), row(n), 510, 12, 430, n * 30)); bubbles(T); const f = 1 - clamp((s - 13.5) / .2); if (f) { X.fillStyle = `rgba(255,246,222,${f})`; X.fillRect(-200, -200, 2000, 1400); }
  }
  /** The pub's sign drops in on its chains. k: 0 up out of sight, 1 hanging. */
  const logo = (T, k) => { const L = PICS["last-orders"], w = 830; at(800, lerp(-700, -138, k), () => X.drawImage(L, -w / 2, 0, w, w * L.height / L.width), { turn: sin(T * 2.6) * .025 }); };
  function orders(T, s) { // "Last orders! We're going down fast!" And he gets his quiet beer after all
    const t = s - 22.5, k = spring(t / .5); camera(800, 450, 1.01); shake(t - .3, 10); flooded(T); all.slice(1).forEach((i, n) => { const x = [130, 300, 470, 1130, 1300, 1470][n], y = [480, 560, 610, 610, 560, 480][n]; if (n < 6) chip(i, x, y - beat(s, n * .7) * 46, 160, { turn: sin(T * 4 + n) * .15 }); }); len(1330, 330 - beat(s, 1) * 30, 92, { turn: sin(T * 5) * .1 }); goat(260, 330 - beat(s, 2) * 30, 92, { turn: sin(T * 5 + 1) * .1 });
    logo(T, k); const y = 655 + sin(T * 2.4) * 8, sip = ease((t - 1.5) / .4); front(T); chip(0, 790, y, 215, { turn: sin(T * 2.4) * .05 }); put("mug", 948 - sip * 72, y - 6 + sip * 12, 130, { turn: -.5 * sip }); bubbles(T); // everyone else is up to the neck in it
  }

  const song = (list) => (T) => { const [, scene, zero] = list.findLast(([a]) => T >= a); scene(T, T - zero); };
  const play = song([[0, enter, 0], [BEER, beer, 0], [WAVE, wave, 0], [SING, hey, SING - 13.5], [NAME, orders, NAME - 22.5]]);
  return (T) => {
    const q = X.canvas.width / W; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#1c0e07"; X.fillRect(0, 0, W, H); X.save(); play(T); X.restore();
    const out = clamp((T - PUB_FILM.length + .5) / .45); if (out) { X.fillStyle = `rgba(16,66,48,${out})`; X.fillRect(0, 0, W, H); }
  };
}

/** The winner's film. The first n of the eight stars are the winners; name goes on the sign. */
export function win(X, stars, n, name) {
  const { at, camera, shake, shadow, chip, goat, len, put, wall, glow, letters, say, beat, drops, row, sea, front, bubbles, board } = kit(X, stars);
  const all = [...stars.keys()], best = all.slice(0, n), rest = all.slice(n), many = n > 1, size = n < 2 ? 1 : n < 4 ? .8 : .56;
  const spread = (i, w) => (i - (n - 1) / 2) * w * size; // the winners side by side
  const sing = (T) => T - C + 13.35; // where the song is
  const seat = (i, x, y, d, { turn = 0, mug = 0, long = 1 } = {}) => at(x, y, () => { X.drawImage(PICS.legs, -d * .55, d * .2, d * 1.1, d * 3.1 * long); X.drawImage(PICS.seat, -d * .55, -d * .08, d * 1.1, d * .37); chip(i, 0, -d * .46, d); if (mug) put("mug", d * .72, -d * .5 - mug * d * .3, d * .74, { turn: .12 }); }, { turn });
  const flash = (t, long = .22) => { if (t >= 0 && t < long) { X.fillStyle = `rgba(255,246,222,${1 - t / long})`; X.fillRect(-400, -400, 2600, 1900); } };
  const rain = (T, a = 1, floor = 900) => { X.lineCap = "round"; for (let i = 0; i < 110; i++) { const v = 900 + noise(i * 3) * 500, y = ((noise(i) * 1000 + T * v) % 1000) - 60, x = noise(i * 7) * 1700 - 50; if (y > floor) continue; X.strokeStyle = i % 5 ? `rgba(250,186,48,${.75 * a})` : `rgba(255,250,232,${.85 * a})`; X.lineWidth = 3 + noise(i * 5) * 4; X.beginPath(); X.moveTo(x, y); X.lineTo(x - 5, y + 26 + noise(i) * 26); X.stroke(); } };
  const jet = (x, top, w, T, foot) => { const p = PICS.jet, h = w * p.height / p.width, k = w * (1 + sin(T * 21) * .025); X.drawImage(p, x - k * .487, top - h * .06, k, h); // the column goes on down for as long as it needs to
    for (let y = top + h * .93; y < foot; y += h * .28) X.drawImage(p, p.width * .16, p.height * (.68 + ((T * 2) % 1) * .02), p.width * .62, p.height * .28, x - k * .327, y, k * .62, h * .29); };
  const bits = (t, x, y, power, k = 1) => { if (t < 0) return; for (let i = 0; i < 12; i++) { const a = PI * (1.1 + .8 * noise(i * 5 + 2)), v = power * (.55 + noise(i * 3) * .7), px = x + cos(a) * v * t, py = y + sin(a) * v * t + 620 * k * t * t; if (py < 1000) put("bit" + (i % 6), px, py, (52 + noise(i) * 46) * k, { turn: t * (noise(i * 9) - .5) * 14 + i }); } };
  const sign = (x, y, text, w, z) => { letters(z); const m = X.measureText(text).width; if (m > w) letters(z * w / m); X.fillStyle = "#5c1a10"; X.fillText(text, x, y); };
  const moon = (x, y, r) => { glow(x, y, r * 2.1, "196,212,255", .5); put("moon", x, y, r * 2); };
  const round = name ? `${name.toUpperCase()}’S ROUND` : many ? "THE WINNERS’ ROUND" : "THE WINNER’S ROUND";
  const TOPS = [0, 560, 480, 590, 520, 470, 580, 540];
  /** Where each star's stool stands in the pub: the winners in the middle, and high. */
  const place = (i) => { const l = [...rest.slice(0, rest.length >> 1), ...best, ...rest.slice(rest.length >> 1)]; return 180 + l.indexOf(i) * 177; };

  function tank(T0) { // "A wave of beer came through the door": the tank is about to go
    const T = T0 + 6 - C, near = ease((T - 3.1) / 1.1), bx = best.reduce((a, i) => a + place(i), 0) / n, r = clamp((T - 2.75) / 2), boom = T - 4.95; camera(lerp(800, lerp(800, bx, 1 / n), near), lerp(450, 430, near), lerp(1.02, many ? 1.1 : 1.45, near)); shake((T * 3 % 1) * .4, r * 11); shake(boom, 30);
    sea(T); board("LAST ORDERS!"); const up = boom > .12 ? easeIn((boom - .12) / .42) * 1500 : 0;
    rest.forEach((i) => { const x = place(i), side = x < bx ? -1 : 1, f = Math.max(0, boom - .1); if (f) chip(i, x + side * f * 520, TOPS[i] - 52 - sin(clamp(f / .8) * PI) * 330, 112, { turn: side * f * 9 }); else { X.drawImage(PICS.legs, x - 62, TOPS[i] + 24 + sin(T * 2 + i) * 5, 124, 350); X.drawImage(PICS.seat, x - 62, TOPS[i] - 9 + sin(T * 2 + i) * 5, 124, 42); chip(i, x - side * r * 4 * sin(T * 40 + i), TOPS[i] - 52 - beat(sing(T0), i * .6) * 22, 112, { turn: side * r * .25 }); } });
    if (boom > 0) best.forEach((i) => jet(place(i), lerp(900, -500, easeOut(boom / .5)), 330, T, 1100));
    best.forEach((i) => { const x = place(i) + sin(T * 52 + i) * r * 6, y = 400 + sin(T * 2 + i) * 5 - (i % 2) * 20 - up; seat(i, x, y, 124, { mug: 1, long: up ? .5 : 1 }); });
    len(lerp(1400, clamp(bx + 345, 0, 1400), near), 215 - beat(sing(T0)) * 22, 150, { turn: T > 3.6 ? sin(T * 30) * .05 : sin(T * 2.4) * .06 }); front(T); bubbles(T, 40);
    best.forEach((i) => { X.fillStyle = "rgba(255,249,232,.92)"; for (let k = 0; k < r * 26; k++) { const u = (noise(k) + T * 1.7) % 1; X.beginPath(); X.arc(place(i) + (noise(k * 3) * 2 - 1) * 90 * r, 880 - u * 370, 5 + noise(k * 5) * 17 * r, 0, 7); X.fill(); } if (boom > 0) drops(boom, place(i), 500, 40, 980, i * 40); });
    flash(boom); const f = clamp((T0 - C + .22) / .2); if (f) { X.fillStyle = `rgba(255,246,222,${f})`; X.fillRect(-400, -400, 2600, 1900); }
  }
  const wide = (T) => { X.drawImage(PICS.wide, 0, 0, W, H); sign(787, 577, "THE QUIET PINT", 190, 27); };
  function roof(T) { // "Hey! Hey!": out through the roof
    const t = T - C, a = t - .25, b = t - .89, go = easeOut(a / .75); camera(790, lerp(640, 330, ease(a / .8)), lerp(1.75, 1.12, ease(a / .5))); shake(a, 26); shake(b, 10); if (a < 0) shake(t, 8); wide(T); moon(1180, 170, 74);
    if (a > 0) { const top = lerp(470, 175, go) + sin(T * 9) * 6; X.save(); X.beginPath(); X.rect(-400, -600, 2600, 1068); X.clip(); jet(787, top, 200, T, 520); X.restore();
      X.fillStyle = "#fff8e6"; for (let i = 0; i < 26; i++) { const u = (noise(i) + T * 2) % 1, s = noise(i * 7) * 2 - 1; X.globalAlpha = 1 - u * .8; X.beginPath(); X.arc(787 + s * (46 + u * 60), 470 - u * 34 + abs(s) * 22, 12 + noise(i * 3) * 15, 0, 7); X.fill(); } X.globalAlpha = 1;
      best.forEach((i) => seat(i, 787 + spread(i, 78), top + 12 - (i % 2) * 8, 64 * size, { turn: sin(T * 8 + i) * .12, mug: 1, long: .45 })); bits(a, 787, 440, 620, .9); drops(a, 787, 450, 50, 760, 9); drops(b, 787, 200, 30, 420, 77); }
    say("HEY!", 400, 210, 210, T, C + .25, C + .84, { turn: -.08 }); say("HEY!", 1230, 480, 230, T, C + .89, C + 1.55, { turn: .07, fill: "#ffd45e" }); flash(a, .18);
  }
  /** Up in the sky. drift = how far down we have fallen. */
  function sky(drift) {
    const o = (40 + drift) % 2032; for (const y of [-o, 2032 - o]) { X.drawImage(PICS.wide, 200, 0, 1520, 400, -120, y, 1840, 1017); at(0, y + 2032, () => X.drawImage(PICS.wide, 200, 0, 1520, 400, -120, 0, 1840, 1017), { sy: -1 }); } moon(1190, 260 - drift * .6, 190);
  }
  function crazy(T) { // "What a crazy pub!"
    const t = T - C - 1.6, k = t / 1.6, clink = T - C - 2.15; camera(860, 440, 1.05 + k * .08); shake(clink, 8); sky(0); const top = 520 + sin(T * 8) * 10; jet(760, top, 760, T, 1200);
    best.forEach((i) => seat(i, 760 + spread(i, 240) + sin(T * 5 + i) * 8, top - 10 + (i % 2) * 26, 210 * size, { turn: sin(T * 7 + i) * .1 + (many ? 0 : .06), mug: 1.1, long: .42 })); drops(T % .7, 760, top + 40, 26, 640, Math.floor(T / .7) * 30);
    if (clink > 0 && clink < .5) { X.fillStyle = `rgba(255,252,236,${1 - clink * 2})`; for (let i = 0; i < 10; i++) { const a = i * .628; X.beginPath(); X.arc(1010 + cos(a) * clink * 260, 330 + sin(a) * clink * 260, 9, 0, 7); X.fill(); } }
    say("CHEERS!", 360, 200, 150, T, C + 1.65, C + 3.15, { turn: -.06, fill: "#ffd45e" });
  }
  const street = (T, text) => { wall("outside"); sign(805, 121, text, 440, 58); };
  const FEET = [[130, 735], [330, 785], [1270, 785], [1470, 735], [470, 655], [1130, 655], [1310, 640]]; 
  const pals = rest.map((i, q) => [i, ...FEET[q]]);
  const wet = (T, y) => { X.save(); X.globalAlpha = .9; X.beginPath(); X.rect(0, y - 40, W, 300); X.clip(); X.drawImage(PICS.front, 0, y - 60 + sin(T * 2) * 5, W, 432); X.restore(); };
  function puddle(T) { // "Everybody's swimming in the rub-a-dub-dub"
    const t = T - C - 3.2, s = sing(T); camera(800, 480, 1.1 - t * .02); shake(t, 9); street(T, "THE QUIET PINT"); glow(805, 400, 300, "255,214,120", .6);
    [["l", 690, 0, 111], ["r", 919, -118, 118]].forEach(([c, x, o, w]) => at(x, 408, () => X.drawImage(PICS["door" + c], o, -156, w, 312), { sx: .25 })); rain(T);
    [...pals, [-1, 800, 660]].sort((a, b) => a[2] - b[2]).forEach(([i, x, y], q) => { const out = easeOut((t - q * .07) / .5), px = lerp(805, x, out) + sin(T * 3 + q) * 22, py = lerp(520, y, out) - beat(s, q * .6) * 54, d = lerp(90, 150, out), o = { turn: sin(T * 6 + q) * .25 }; i < 0 ? goat(px, py, d * 1.05, o) : chip(i, px, py, d, o); });
    wet(T, 800); pals.forEach(([, x], q) => drops((T * 1.6 + q * .37) % 1 * .5, x, 800, 6, 260, q * 9)); say("RUB-A-DUB-DUB!", 800, 235, 140, T, C + 4.45, C + 6.05, { turn: sin(T * 8) * .02, fill: "#ffd45e" });
  }
  const mugs = (T, s, up, fill) => pals.forEach(([i, x, y], q) => { const v = y - beat(s, q * .6) * 40; shadow(x, y + 80, 76); chip(i, x, v, 146, { turn: sin(T * 4 + q) * .1 }); put("mug", x + 16, lerp(v - 20, v - 150, up), 104, { turn: sin(T * 5 + q) * .1 }); if (fill) drops((T * 2 + q * .31) % 1 * .34, x + 6, v - 190, 5, 210, q * 13); });
  function glasses(T) { // "Hey! Hey! Hold up your glass"
    const t = T - C - 6.1, s = sing(T), z = t < 1.45 ? 1.02 : 1.16; camera(800, t < 1.45 ? 450 : 560, z + t * .01); shake(T - C - 6.25, 9); shake(T - C - 6.89, 9); street(T, "THE QUIET PINT"); rain(T);
    goat(805, 650 - beat(s) * 46, 160, { turn: sin(T * 6) * .12 }); put("mug", 815, 520 - beat(s) * 46, 100); mugs(T, s, spring((t - .15) / .35), true);
    say("HEY!", 400, 230, 190, T, C + 6.25, C + 6.84, { turn: -.08 }); say("HEY!", 1200, 230, 210, T, C + 6.89, C + 7.6, { turn: .07, fill: "#ffd45e" }); say("FREE BEER!", 800, 215, 160, T, C + 7.8, C + 9.25);
  }
  function drop(T) { // "Last orders! We're going down fast!"
    const t = T - C - 9.3, gone = T - C - 9.85, fall = T - C - 10.5, f = Math.max(0, fall); camera(800, 450, 1.05); shake(fall, 12); sky(f * f * 1500); if (f) { X.strokeStyle = "rgba(210,225,255,.5)"; X.lineWidth = 5; for (let i = 0; i < 26; i++) { const x = noise(i) * W, y = 1000 - ((noise(i * 3) * 1000 + T * 2600) % 1100); X.beginPath(); X.moveTo(x, y); X.lineTo(x, y + 120); X.stroke(); } }
    const top = 520 + easeIn(gone / .7) * 700 + (gone > -.3 && gone < 0 ? sin(T * 60) * 14 : 0); if (top < 1150) jet(760, top, 760, T, 1300);
    best.forEach((i) => seat(i, 760 + spread(i, 240) + (f ? sin(T * 23 + i) * 7 : 0), (gone < 0 ? top - 10 : 510 + sin(gone * 9) * 6) + (i % 2) * 26 + (f ? -40 * ease(f) : 0), 210 * size, { turn: f ? sin(T * 11 + i) * .3 : sin(T * 7 + i) * .08, mug: 1.1 + f * .8, long: .42 }));
    say("LAST ORDERS!", 470, 170, 112, T, C + 9.45, C + 10.4, { turn: -.05 }); say("GOING DOWN FAST!", 800, 800, 140, T, C + 10.5, C + 11.68, { fill: "#ffd45e", turn: sin(T * 30) * .01 });
  }
  function land(T) { // round the chorus once more: down on a tablecloth, and everybody dances
    const t = T - C - 11.7, s = sing(T), HIT = 2.05, y = lerp(150, 640, ease(t / HIT)), hit = t - HIT, dead = clamp((hit - .1) / .5), last = t - 5.95, close = t > 3.75 && t < 5.1, all8 = last > 0 ? easeOut(last / .25) * 60 * clamp(1.5 - last) : 0;
    camera(800, close ? 640 : 460, close ? 1.42 : 1.02 + ease(last / 1.5) * .05); shake(t - .55, 8); shake(t - 1.19, 8); shake(hit, 12); shake(last, 16); street(T, hit > .1 ? round : "THE QUIET PINT"); rain(T, clamp(1.5 - t * .4));
    const hops = (q) => beat(s, q * .6) * 50 + all8, dancer = (x, py, d, fn, q) => { const v = py - hops(q); shadow(x, py + d * .53, d * .5); fn(x + sin(s * 4.2 + q) * 16, v, d, { turn: sin(s * 4.2 + q) * .22 }); put("mug", x + 16 + sin(s * 4.2 + q) * 16, v - d, d * .7, { turn: sin(T * 5 + q) * .14 }); };
    const line = [...pals.map(([i, x, py], q) => [x, py, 146, (...a) => chip(i, ...a), q]), [n > 3 ? 150 : 640, 610, 118, len, 8], [n > 3 ? 260 : 580, 790, 150, goat, 9]].sort((a, b) => a[1] - b[1]); line.filter((l) => l[1] < 700).forEach((l) => dancer(...l));
    best.forEach((i) => { const x = 800 + spread(i, 250) * .8, sway = sin(T * 3 + i) * .12 * (1 - clamp(hit * 3)), d = 180 * size, v = y - (hit > .3 ? beat(s, i) * 40 + all8 : 0); if (hit > -.4) shadow(x, 640 + d * .95, d * .6);
      if (dead < 1) at(x, y - d * .7, () => { const w = d * 2.5, h = w * PICS.chute.height / PICS.chute.width * (1 - easeIn(dead) * .85), o = spring((t + .1) / .35); X.globalAlpha = 1 - easeIn(dead); X.drawImage(PICS.chute, -w / 2 * o, -h * o, w * o, h * o); X.globalAlpha = 1; }, { turn: sway + dead * .6 }); seat(i, x, v, d, { turn: hit > .3 ? sin(s * 4.2 + i) * .12 : sway * 1.4, mug: 1, long: .32 }); });
    line.filter((l) => l[1] >= 700).forEach((l) => dancer(...l));
    if (hit > 0) for (const go of [0, 3.9]) for (let i = 0; i < 60; i++) { const q = hit - go - noise(i) * .4; if (q < 0 || q > 3) continue; const a = PI * (1.1 + .8 * noise(i * 3)), v = 420 + noise(i * 5) * 620; at(800 + cos(a) * v * Math.min(q, 1.4), 560 + sin(a) * v * q * .9 + 320 * q * q, () => { X.fillStyle = ["#e8412f", "#f7b52c", "#3f8fe0", "#46b04a", "#a44cc4"][i % 5]; X.fillRect(-9, -6, 18, 12); }, { turn: q * 6 + i, sy: cos(q * 9 + i) }); }
    say("HEY!", 330, 250, 190, T, C + 12.25, C + 12.84, { turn: -.08 }); say("HEY!", 1270, 250, 210, T, C + 12.89, C + 13.65, { turn: .07, fill: "#ffd45e" }); say("DRINKS ARE ON THE WINNER!", 800, 250, 104, T, C + 14.25, C + 15.42, { fill: "#ffd45e" }); say("LAST ORDERS!", 800, 130, 130, T, C + 15.45, C + 16.75); say("CHEERS!", 800, 270, 190, T, C + 17.65, C + 19.4, { fill: "#ffd45e", turn: -.03 });
  }
  const film = [[0, tank], [C, roof], [C + 1.6, crazy], [C + 3.2, puddle], [C + 6.1, glasses], [C + 9.3, drop], [C + 11.7, land]];
  return (T) => {
    const q = X.canvas.width / W; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#0c1230"; X.fillRect(0, 0, W, H); X.save(); film.findLast(([a]) => T >= a)[1](T); X.restore();
    const out = clamp((T - C - 18.9) / .45); if (out) { X.fillStyle = `rgba(16,66,48,${out})`; X.fillRect(0, 0, W, H); }
  };
}
