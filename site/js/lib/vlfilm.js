// The two films of Seven's Up (id "craps"), Kevin's picks 2026-12-26, both music videos for He's Gonna Blow: no talking, no scene setting, straight into the song.
// "Beach Party", the intro: the players hold the loudest beach party in the world next to somebody who only wants to sleep. One eye opens, they run for the canoe, and up he goes.
// "Blast Off", the winner's film: the winner sits on the crater on a surfboard, is blown all the way round the moon, plays a guitar solo up there and lands in the hammock.
// They star the chips of whoever is playing. lib/film.js plays them; the song and a few effects are one soundtrack each (tools/sounds/volcanofilm.py) and the scenes land on the
// words being sung. Pictures: tools/craps/filmpack.py. TO CHANGE ONE: edit the scenes, then film the slow TVs' copy again (tools/craps/film.mjs).
import { castOf } from "./film.js";

const W = 1600, H = 900, LEN = 29.6, WINLEN = 26.74;
const FONT = '"Lilita One"', DIR = "/brand/volcano/", LOGO = "/brand/hubs/games/fx/craps-", PICS = {}; let loading = null;
const pic = (n) => new Promise((done) => { const i = new Image(), key = n.split("/").pop().replace("craps-", ""); i.onload = () => { PICS[key] = i; done(true); }; i.onerror = () => done(false); i.src = `${n[0] === "/" ? "" : DIR}${n}.webp`; });
const FILES = ["asleep", "awake", "canoe", "coconut", "film/sea", "film/seamad", "film/space", "film/guitar", "film/drums", "film/board", "film/hammock", "/brand/five-dice/in4", "/brand/five-dice/in3", `${LOGO}top`, `${LOGO}tophot`, `${LOGO}p`, `${LOGO}phot`, `${LOGO}a`, `${LOGO}ahot`];
/** Fetch everything the films need, while people are still in the lobby. */
const load = () => (loading ||= Promise.all([...FILES.map(pic), Promise.resolve(document.fonts?.load(`60px ${FONT}`)).catch(() => null)])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));

export const PARTY_FILM = { look: "beach", label: "Seven’s Up intro film", song: "beachparty", length: LEN, video: DIR + "film/intro.mp4", busy: 25.1, load, make: async (ctx, players) => intro(ctx, await castOf(players)) };
/** winners are players. */
export const blastOffFilm = (winners) => ({ look: "beach", label: "The winner's film", song: "volcanoexpress", length: WINLEN, video: DIR + "film/win.mp4", busy: 23, load,
  make: async (ctx, players) => win(ctx, await castOf(players), winners.map((p) => players.indexOf(p)), winners.length > 1 ? "WINNERS!" : winners[0].name === "You" || !winners[0].name ? "YOU WIN!" : `${winners[0].name.toUpperCase()} WINS!`) });

const { sin, cos, abs, PI, floor, min, max, exp } = Math;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - floor(s); };
const canvas = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d")); return c; };
const BEAT = 5 / 14, BAR = 10 / 7; // 168 beats a minute
const GOLD = "#ffc94d", INK = "#4a1206";

export const intro = (X, stars) => film(X, stars);
/** up = the places in the cast of whoever won, cheer = what it says about them. */
export const win = (X, stars, up, cheer) => film(X, stars, { up, cheer });

function film(X, stars, won) {
  const all = [...stars.keys()], crowd = won ? all.filter((i) => !won.up.includes(i)) : all;
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  /** Look at x, y, kept inside the painting. */
  const camera = (x, y, zoom) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-clamp(x, 800 / zoom + 26, W - 800 / zoom - 26), -clamp(y, 450 / zoom + 20, H - 450 / zoom - 20)); };
  const shake = (t, much = 16, long = .5) => { if (t >= 0 && t < long) { const k = much * (1 - t / long); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const quake = (T, k) => X.translate(sin(T * 71) * k, cos(T * 83) * k);
  const shadow = (x, y, w, a = .4) => { X.fillStyle = `rgba(20,4,8,${a})`; X.beginPath(); X.ellipse(x, y, w, w * .14, 0, 0, 7); X.fill(); };
  const veil = (color, a) => { if (a > 0) { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = clamp(a); X.fillStyle = color; X.fillRect(0, 0, X.canvas.width, X.canvas.height); X.restore(); } };
  /** One of the players. x, y = the middle of the chip, d = how wide it is. */
  const chip = (i, x, y, d, o) => at(x, y, () => X.drawImage(stars[i].chip, -d * .72, -d * .83, d * 1.44, d * 1.5), o);
  /** Words being sung, in big letters with a dark edge. They stay put while the camera moves. */
  function say(text, x, y, size, T, from, to, { turn = 0, fill = "#fff6dc" } = {}) {
    const t = T - from; if (t < 0 || T > to) return; const k = lerp(.55, 1, spring(t / .2)), q = X.canvas.width / W;
    X.save(); X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = clamp(t / .05) * clamp((to - T) / .08); X.translate(x, y); X.rotate(turn); X.scale(k, k); X.font = `400 ${size}px ${FONT}`; X.textAlign = "center"; X.textBaseline = "middle"; X.lineJoin = "round";
    X.strokeStyle = "rgba(30,4,8,.35)"; X.lineWidth = size * .28; X.strokeText(text, 0, 7); X.strokeStyle = INK; X.lineWidth = size * .2; X.strokeText(text, 0, 0); X.fillStyle = fill; X.fillText(text, 0, 0); X.restore();
  }
  /** On the beat: hops and twists. */
  const beat = (T) => T / BEAT;
  const hop = (T, i = 0) => abs(sin((beat(T) + (i % 2)) * PI / 2)), twist = (T, i = 0) => sin((beat(T) + (i % 2)) * PI);

  /* ---------- lava, smoke, notes and Zs ---------- */
  const hot = canvas(64, 64, (g) => { const f = g.createRadialGradient(32, 32, 3, 32, 32, 31); f.addColorStop(0, "#fff6b8"); f.addColorStop(.4, "#ffc42e"); f.addColorStop(.62, "#ff7410"); f.addColorStop(.72, "#d43500"); f.addColorStop(.78, "rgba(214,50,0,.35)"); f.addColorStop(1, "rgba(220,30,0,0)"); g.fillStyle = f; g.fillRect(0, 0, 64, 64); });
  const fire = canvas(64, 64, (g) => { const f = g.createRadialGradient(32, 32, 0, 32, 32, 32); f.addColorStop(0, "#fff6c8"); f.addColorStop(.4, "rgba(255,190,60,.9)"); f.addColorStop(1, "rgba(255,80,0,0)"); g.fillStyle = f; g.fillRect(0, 0, 64, 64); });
  const smoke = canvas(256, 256, (g) => { for (let i = 0; i < 16; i++) { const a = noise(i) * 7, r = noise(i * 3) * 58, q = 46 + noise(i * 7) * 22, x = 128 + cos(a) * r, y = 128 + sin(a) * r, f = g.createRadialGradient(x, y, 0, x, y, q); f.addColorStop(0, "rgba(255,240,228,.5)"); f.addColorStop(.72, "rgba(250,222,208,.42)"); f.addColorStop(1, "rgba(245,212,198,0)"); g.fillStyle = f; g.fillRect(0, 0, 256, 256); } });
  const puff = (x, y, r, a) => { X.globalAlpha = clamp(a); X.drawImage(smoke, x - r, y - r, r * 2, r * 2); X.globalAlpha = 1; };
  const cloudPic = canvas(640, 300, (g) => { for (let i = 0; i < 34; i++) { const x = 110 + noise(i) * 420, q = 40 + noise(i * 3) * 55, y = 205 - noise(i * 7) * 110 * (1 - abs(x - 320) / 330), f = g.createRadialGradient(x, y - q * .2, 0, x, y, q); f.addColorStop(0, "#fff"); f.addColorStop(.75, "rgba(255,226,222,.85)"); f.addColorStop(1, "rgba(250,205,215,0)"); g.fillStyle = f; g.fillRect(0, 0, 640, 300); } });
  /** Light behind something dark, so it stands out. */
  const halo = canvas(256, 256, (g) => { const f = g.createRadialGradient(128, 128, 0, 128, 128, 128); f.addColorStop(0, "rgba(255,214,120,.95)"); f.addColorStop(.55, "rgba(255,150,50,.6)"); f.addColorStop(1, "rgba(255,110,30,0)"); g.fillStyle = f; g.fillRect(0, 0, 256, 256); });
  const poof = (x, y, u, w, seed = 0, n = 10) => { if (u <= 0 || u >= 1) return; for (let i = 0; i < n; i++) { const a = noise(i + seed) * 7, v = easeOut(u) * w * (.3 + .6 * noise(i * 3 + seed)); puff(x + cos(a) * v, y + sin(a) * v * .5 - v * .15, w * (.22 + .3 * noise(i * 7 + seed)) * (.6 + u), 1 - u); } };
  /** Lava thrown up out of x, y without stopping. power = how high, in units. */
  const fountain = (T, x, y, n, power, size = 26, wide = .9) => { for (let i = 0; i < n; i++) { const p = .8 + noise(i) * .7, u = (T / p + noise(i * 3)) % 1, v = noise(floor(T / p + noise(i * 3)) + i * 9), h = power * (.5 + v * .6), r = size * (.5 + noise(i * 5) * .9); X.drawImage(hot, x + (noise(i * 11) - .5) * wide * power * 2 * u - r, y - h * 4 * u * (1 - u * .82) - r, r * 2, r * 2); } };
  /** One big throw at time t = 0. */
  const burst = (t, x, y, n, power, size = 26, seed = 0) => { if (t < 0 || t > 2.2) return; for (let i = 0; i < n; i++) { const a = -PI * (.08 + .84 * noise(i + seed)), v = power * (.4 + noise(i * 3 + seed)), r = size * (.5 + noise(i * 5 + seed)); X.drawImage(hot, x + cos(a) * v * t - r, y + sin(a) * v * t + 900 * t * t - r, r * 2, r * 2); } };
  const note = (x, y, k, two, color) => at(x, y, () => { X.fillStyle = X.strokeStyle = color; X.lineWidth = 7; const head = (a) => { X.beginPath(); X.ellipse(a, 0, 13, 10, -.35, 0, 7); X.fill(); X.beginPath(); X.moveTo(a + 10, -2); X.lineTo(a + 10, -52); X.stroke(); }; head(0); if (two) { head(38); X.beginPath(); X.moveTo(7, -50); X.lineTo(51, -50); X.lineWidth = 13; X.stroke(); } else { X.beginPath(); X.moveTo(10, -50); X.quadraticCurveTo(30, -42, 26, -18); X.stroke(); } }, { sx: k, sy: k, turn: sin(y * .02) * .2 });
  const COLORS = ["#fff6dc", "#ffe08a", "#7fe6ff", "#ff9ac6"];
  const tunes = (T, x, y, n = 5, w = 260, seed = 0) => { for (let i = 0; i < n; i++) { const s = T * .62 + i / n, u = s % 1, r = noise(floor(s) * 7 + i + seed); X.globalAlpha = clamp(u * 6) * clamp((1 - u) * 3); note(x + (r - .5) * w + sin(u * 7 + i) * 24, y - u * 300, .7 + r * .7, i % 2, COLORS[(i + floor(s)) % 4]); } X.globalAlpha = 1; };
  const zeds = (T, x, y, k = 1) => { for (let i = 0; i < 3; i++) { const u = (T * .42 + i / 3) % 1; at(x + u * 190 * k + sin(u * 9) * 16, y - u * 190 * k, () => { X.globalAlpha = clamp(u * 6) * clamp((1 - u) * 3); X.font = `400 90px ${FONT}`; X.textAlign = "center"; X.textBaseline = "middle"; X.lineJoin = "round"; X.lineWidth = 17; X.strokeStyle = "#3c180a"; X.strokeText("Z", 0, 0); X.fillStyle = "#fff6dc"; X.fillText("Z", 0, 0); }, { sx: k * (.4 + u * .8), sy: k * (.4 + u * .8), turn: sin(u * 8) * .2 }); } X.globalAlpha = 1; };
  const confetti = (T, n = 46) => { for (let i = 0; i < n; i++) { const y = (noise(i * 3) * 1000 + T * (150 + noise(i) * 150)) % 1000 - 50; at(noise(i * 7) * 1600 + sin(T * 2 + i) * 30, y, () => { X.fillStyle = ["#ff5fb4", "#ffe15a", "#7fd6ff", "#8be36a"][i % 4]; X.fillRect(-10, -6, 20, 12); }, { turn: T * 3 + i, sy: cos(T * 5 + i) }); } };
  const drops = (T, x, y, n, s, seed = 0) => { X.fillStyle = "#ffe9cf"; for (let i = 0; i < n; i++) { const u = (T * 1.8 + noise(i + seed)) % 1, a = -PI * (.15 + .7 * noise(i * 3 + seed)); X.globalAlpha = 1 - u; X.beginPath(); X.arc(x + cos(a) * s * u, y + sin(a) * s * u + s * .9 * u * u, 3 + noise(i * 5) * 7, 0, 7); X.fill(); } X.globalAlpha = 1; };

  /* ---------- the places ---------- */
  /** The beach: his table and the numbered stones. mad: 0 asleep to 1 going off. */
  const beach = (mad = 0) => { if (mad < 1) X.drawImage(PICS.asleep, -312.5, -24, 2225, 962.5); if (mad > 0) { X.globalAlpha = mad; X.drawImage(PICS.awake, -312.5, -24, 2225, 962.5); X.globalAlpha = 1; } };
  const HOLE = [825, 88]; // the crater, seen from the sea
  const patch = (x, y, w, h) => canvas(w * 2, h * 2, (g) => { g.drawImage(PICS.seamad, x * 1.28, y * 1.28, w * 1.28, h * 1.28, 0, 0, w * 2, h * 2); g.globalCompositeOperation = "destination-in"; g.filter = "blur(14px)"; g.beginPath(); g.roundRect(30, 30, w * 2 - 60, h * 2 - 60, 40); g.fill(); });
  const EYES = [[678, 176, 140, 122, patch(678, 176, 140, 122)], [832, 184, 144, 118, patch(832, 184, 144, 118)]];
  /** The island from the water. left and right: how far each eye is open, mad: how far he has gone off. */
  const sea = (left = 0, right = 0, mad = 0) => { if (mad < 1) { X.drawImage(PICS.sea, 0, 0, W, H); [left, right].forEach((v, i) => { if (v > 0) { const [x, y, w, h, c] = EYES[i]; X.globalAlpha = clamp(v); X.drawImage(c, x, y, w, h); } }); } if (mad > 0) { X.globalAlpha = mad; X.drawImage(PICS.seamad, -80, -45, W + 160, H + 90); X.drawImage(PICS.seamad, 0, 0, W, H); } X.globalAlpha = 1; };

  /* ---------- things ---------- */
  const coconut = (x, y, w, turn = 0) => at(x, y, () => X.drawImage(PICS.coconut, -w / 2, -w / 2, w, w), { turn });
  /** A player with a guitar. */
  const player = (i, x, y, d, T, flip = 1) => { const t = twist(T, i) * .1; chip(i, x, y, d, { turn: t }); at(x + flip * d * .06, y + d * .4, () => X.drawImage(PICS.guitar, -d * .26, -d * .98, d * .52, d * 1.45), { turn: flip * (1.02 + t + sin(beat(T) * PI * 2) * .05), sx: flip }); };
  const drums = (x, y, w, T) => { const k = 1 + .025 * max(0, cos(beat(T) * PI * 2)), h = w * PICS.drums.height / PICS.drums.width; at(x, y, () => X.drawImage(PICS.drums, -w / 2, -h, w, h), { sx: k, sy: 2 - k }); };
  const die = (n, x, y, w, frame) => X.drawImage(PICS["in" + n], (frame % 6) * 236, floor(frame / 6) * 236, 236, 236, x - w / 2, y - w / 2, w, w);
  const flat = [3, 4].map((n) => canvas(240, 240, (g) => { const f = g.createLinearGradient(0, 0, 200, 240); f.addColorStop(0, "#fff8e6"); f.addColorStop(1, "#e2c394"); g.fillStyle = "#9c7748"; g.beginPath(); g.roundRect(12, 20, 216, 214, 46); g.fill(); g.fillStyle = f; g.beginPath(); g.roundRect(12, 8, 216, 212, 46); g.fill(); g.fillStyle = "#2b1710"; for (const [x, y] of n === 3 ? [[64, 58], [120, 114], [176, 170]] : [[66, 60], [174, 60], [66, 168], [174, 168]]) { g.beginPath(); g.arc(x, y, 24, 0, 7); g.fill(); } }));
  /** Both dice bouncing on to the table, u = 0 to 1; they lie still from then on. */
  const throwDice = (v, x, y, w, from = -900) => { const u = clamp(v), e = easeOut(u), h = u < 1 ? abs(sin(PI * (u ** .8) * 2.5)) * 260 * (1 - u) : 0; [[4, -1], [3, 1]].forEach(([n, s]) => { const dx = x + s * w * .56 + from * (1 - e) * (1 + s * .15); shadow(dx, y + w * .4, w * .4 * (1 - h / 700), .4); u < .86 ? die(n, dx, y - h, w, min(23, floor(u * 27))) : at(dx, y - h, () => X.drawImage(flat[n - 3], -w * .45, -w * .45, w * .9, w * .9), { turn: s * .13 + (1 - u) * 3 }); }); };
  const canoe = (list, x, y, w, T, { turn = 0, nuts = true, wet = true } = {}) => at(x, y, () => { const h = w * PICS.canoe.height / PICS.canoe.width, d = min(w * .15, w * .8 / max(1, list.length) * 1.12);
    list.forEach((i, n) => { const cx = (n - (list.length - 1) / 2) * w * .78 / max(4, list.length), r = sin(beat(T) * PI + n * .3); chip(i, cx + r * 12, -d * .3 - abs(r) * 9, d, { turn: r * .16 }); }); X.drawImage(PICS.canoe, -w / 2, 0, w, h);
    if (nuts) list.forEach((i, n) => coconut((n - (list.length - 1) / 2) * w * .78 / max(4, list.length) + d * .42, d * .22, d * .4, sin(T * 6 + n) * .2)); if (wet) { drops(T, -w * .42, h * .85, 12, 130, 3); drops(T, w * .42, h * .85, 12, 130, 9); } }, { turn: turn + sin(T * 4.4) * .025 });
  const LINE = (n) => { const gap = min(188, 1440 / max(1, n)); return (k) => 800 + (k - (n - 1) / 2) * gap; };
  /** Everybody along the bottom of the screen, doing the twist. */
  const row = (list, T, { y = 800, d = 150, jump = 34, up = 0 } = {}) => { const q = X.canvas.width / W, x = LINE(list.length); X.save(); X.setTransform(q, 0, 0, q, 0, 0); list.forEach((i, k) => { const h = hop(T, k) * jump + up; shadow(x(k), y + d * .52, d * .42 * (1 - min(.5, h / 500)), .45); chip(i, x(k), y - h, d, { turn: twist(T, k) * .2 }); }); X.restore(); };
  /** The logo in its pieces, w wide with its middle at x, y. */
  const logo = (x, y, w, T) => at(x, y, () => { X.translate(-450, -322); const glow = .45 + .45 * sin(T * 3), breath = 1 + .02 * sin(T * 2.6); const part = (n, px, py) => { X.globalAlpha = 1; X.drawImage(PICS[n], px, py); X.globalAlpha = clamp(glow); X.drawImage(PICS[n + "hot"], ...{ p: [518, 240], a: [93, 194], top: [20, 0] }[n]); X.globalAlpha = 1; };
    part("p", 507, 241); at(286, 641, () => { X.translate(-286, -641); part("a", 91, 194); }, { sx: 2 - breath, sy: breath }); part("top", 0, 0); }, { sx: w / 900, sy: w / 900 });

  /* ================= BEACH PARTY ================= */
  const band = (T) => { chip(1 % stars.length, 800, 352 - hop(T, 1) * 26, 138, { turn: twist(T) * .16 }); drums(800, 634, 440, T); shadow(505, 640, 74); player(0, 505, 556 - hop(T) * 34, 158, T); shadow(1095, 640, 74); player(2 % stars.length, 1095, 556 - hop(T, 1) * 34, 158, T, -1); };
  function lick(T) { // one guitar lick, and the band is off
    const out = spring((T - BAR) / .45); camera(lerp(520, 800, out), lerp(570, 470, out), lerp(2.5, 1.22, out)); shake(T - BAR, 14); beach(); band(T); tunes(T, 560, 480, 5, 320); if (T > BAR) tunes(T, 1080, 470, 5, 300, 9);
    const rest = all.slice(3); if (T > BAR) { const u = spring((T - BAR) / .4); row(rest, T, { y: lerp(1080, 832, u), d: 124, jump: 24 }); }
  }
  function twisting(T) { // "Big old mountain with a face like stone"
    const t = T - 2.857; camera(lerp(800, 785, ease(t / 2.8)), lerp(360, 200, ease(t / 2.8)), lerp(1.25, 1.95, ease(t / 2.8))); beach(); zeds(T, 860, 130, .62); row(all, T); }
  function alone(T) { // "All he ever wanted was to sleep alone"
    const t = T - 5.714, late = T > 7.1, breath = 1 + .012 * sin(t * 4); camera(826, 270 + sin(t * 4) * 3, lerp(2.0, 2.35, t / 2.86) * breath); if (late) quake(T, 2.5); sea(); zeds(T, 880, 330, .55);
    const u = spring((T - 7.1) / .35); if (late) { const q = X.canvas.width / W; X.save(); X.setTransform(q, 0, 0, q, 0, 0); const y = lerp(1150, 730, u); player(0, 300, y - hop(T) * 40, 270, T); player(2 % stars.length, 1300, y - hop(T, 1) * 40, 270, T, -1); tunes(T, 420, 620, 5, 420); tunes(T, 1180, 620, 5, 420, 7); X.restore(); }
  }
  function diceAndRum(T) { // "We brought the dice and we brought the rum"
    const t = T - 8.571; camera(800, 520, lerp(1.2, 1.34, ease(t / 2.8))); shake(T - 9.45, 9, .35); beach(); if (T > 9.0) throwDice((T - 9.0) / .8, 800, 575, 176);
    const n = all.length, x = LINE(n); row(all, T, { d: 146 }); const q = X.canvas.width / W; X.save(); X.setTransform(q, 0, 0, q, 0, 0); all.forEach((i, k) => { const u = (T - 10.3 - k * .035) / .3; if (u > 0) { const up = hop(T, k) * 34, y = lerp(-120, 838, easeIn(u)); coconut(x(k) + 48, u < 1 ? y : 838 - up, 74, u < 1 ? u * 6 : twist(T, k) * .3); } }); X.restore();
  }
  function drumming(T) { // "We brought the bongos and he heard the drum"
    const b = (beat(T) % 1) * BEAT; camera(800, 470, 1.95); shake(b, 9, .3); beach(); const u = b / BEAT; X.strokeStyle = `rgba(255,224,140,${.75 * (1 - u)})`; X.lineWidth = 12 * (1 - u) + 2; for (const k of [0, .35]) { X.beginPath(); X.ellipse(800, 520, 130 + (u + k) * 330, 130 + (u + k) * 330, 0, 0, 7); X.stroke(); } band(T); }
  function oneEye(T) { // "...the drum": and one eye opens
    const t = T - 13.0, open = clamp((T - 13.42) / .12), b = (beat(T) % 1) * BEAT; camera(840, 262, lerp(2.5, 2.9, spring((T - 13.42) / .3))); if (T < 13.42) shake(b, 6, .3); else shake(T - 13.42, 7, .4); sea(0, open); if (T < 13.42) zeds(T, 880, 330, .4);
    const q = X.canvas.width / W; X.save(); X.setTransform(q, 0, 0, q, 0, 0); const still = min(T, 13.42), down = easeIn((T - 13.85) / .4) * 420, l = all.slice(0, 5); l.forEach((i, k) => chip(i, 260 + k * 270, 800 + down - hop(still, k) * 40, 190, { turn: twist(still, k) * .2 })); X.restore();
  }
  function chorus(T) { // "He's gonna blow! Hey! He's gonna blow! Hey!"
    const t = T - 14.286, second = T > 15.71, k = second ? 1 : .5; camera(830, 300, lerp(1.45, 1.75, t / 2.86)); quake(T, 3 + 4 * k); sea(1, 1); fountain(T, HOLE[0], HOLE[1] + 6, second ? 34 : 16, second ? 130 : 60, 15); for (let i = 0; i < 6; i++) { const u = (T * .5 + i / 6) % 1; puff(HOLE[0] + (noise(i) - .5) * 90 + u * 50, HOLE[1] - u * 170, 40 + u * 90, .8 * (1 - u)); } veil("#d81a00", .1 + .1 * k + .05 * sin(beat(T) * PI));
    const hey = (a) => { const u = (T - a) / .55; return u > 0 && u < 1 ? sin(u * PI) * 210 : 0; }; row(all, T, { up: hey(15.36) + hey(16.78) }); say("HE’S GONNA BLOW!", 800, 150, 150, T, 14.28, 15.34, { fill: GOLD }); say("HEY!", 800, 150, 260, T, 15.38, 15.76, { turn: -.06 }); say("HE’S GONNA BLOW!", 800, 150, 160, T, 15.72, 16.76, { fill: GOLD, turn: .02 }); say("HEY!", 800, 150, 280, T, 16.8, 17.14, { turn: .06 });
  }
  const table = (T, list, go) => { // the dice on the table with everybody round it; go = when each lot runs for it
    const spots = [[330, 560], [505, 500], [690, 470], [910, 470], [1095, 500], [1270, 560], [400, 700], [1200, 700]]; list.map((i, k) => [i, k]).sort((a, b) => spots[a[1]][1] - spots[b[1]][1]).forEach(([i, k]) => { const [x, y] = spots[k], a = go ? T - go[k % 3] : -1, s = x < 800 ? -1 : 1, u = easeIn(max(0, a) / .55), low = y > 600 ? 1 : 0; if (u >= 1) return; chip(i, x + s * u * 1100, y - (a > 0 ? abs(sin(a * 22)) * 40 : (T < 18.2 || !go ? hop(T, k) * 20 : 0)), 132, { turn: a > 0 ? s * .3 : twist(T, k) * .08 }); if (a > 0) poof(x + s * 40, y + 60, a / .6, 120, k); }); };
  function seven(T) { // "Somebody rolled a seven, go go go!"
    camera(800, 560, lerp(1.4, 1.62, spring((T - 18.2) / .3))); shake(T - 18.2, 16); beach(); table(T, all, [18.58, 18.82, 19.18]); throwDice((T - 17.2) / .98, 800, 590, 190); veil("#d81a00", .12 + (T > 18.2 ? .08 : 0));
    say("SEVEN!", 800, 790, 200, T, 18.2, 18.6, { fill: GOLD }); say("GO!", 420, 790, 190, T, 18.6, 18.84, { turn: -.1 }); say("GO!", 800, 790, 210, T, 18.84, 19.16); say("GO!", 1180, 780, 240, T, 19.18, 19.9, { turn: .1 });
  }
  const bombs = (T, n = 5) => { for (let i = 0; i < n; i++) { const s = T * .8 + i / n, u = s % 1, r = noise(floor(s) * 3 + i), x = HOLE[0] + (r - .5) * 1700 * u, y = lerp(HOLE[1], 600 + noise(i + floor(s)) * 260, u) - sin(u * PI) * 260; if (u < .86) X.drawImage(hot, x - 26 - u * 26, y - 26 - u * 26, 52 + u * 52, 52 + u * 52); else drops(T, x, y, 12, 120, i); } };
  function rowing(T) { // "Grab your coconuts and row row row!"
    const t = T - 20, x = lerp(330, 1130, ease(t / 2.86)); camera(lerp(620, 980, t / 2.86), 520, 1.22); quake(T, 3); sea(1, 1); fountain(T, HOLE[0], HOLE[1] + 6, 40, 160, 16); bombs(T); veil("#d81a00", .17); canoe(all, x, 720, 860, T, { turn: -.03 }); say("ROW!", 460, 190, 190, T, 21.42, 21.62, { turn: -.08 }); say("ROW!", 800, 190, 210, T, 21.64, 21.98); say("ROW!", 1150, 190, 240, T, 22.0, 22.8, { turn: .08 });
  }
  /** "He's gonna, he's gonna, he's gonna": a jump closer each time. */
  function closer(T, t0) { const [a, b, c] = [t0, t0 + .74, t0 + 1.42], n = T < b ? 0 : T < c ? 1 : 2, s = T - [a, b, c][n]; camera(826, [300, 268, 252][n], [1.5, 2.35, 3.5][n] + s * .25); quake(T, 4 + n * 4); sea(1, 1); fountain(T, HOLE[0], HOLE[1] + 6, 40, 180 + n * 60, 16); veil("#ff2a00", .1 + n * .09); }
  const BLOW = 24.82;
  function gonna(T) { closer(T, 22.857); say("HE’S GONNA...", 800, 790, 130, T, 22.88, 23.58); say("HE’S GONNA...", 800, 790, 155, T, 23.62, 24.26); say("HE’S GONNA...", 800, 790, 185, T, 24.3, 24.82); }
  function blow(T) { // "...BLOW!"
    const t = T - BLOW; camera(810, 420, lerp(1.45, 1.02, easeOut(t / .5))); shake(t, 40, 1.2); sea(0, 0, 1); fountain(T, HOLE[0], HOLE[1], 70, 330, 30, 1); burst(t, HOLE[0], HOLE[1] + 40, 70, 1500, 44); burst(t - .5, HOLE[0], HOLE[1] + 40, 50, 1400, 40, 40);
    const u = t / 1.1; if (u < 1.3) canoe([], 1000 + t * 330, 660 - sin(clamp(u) * PI) * 520, 620, T, { turn: t * 5, wet: false, nuts: false }); all.forEach((i, k) => { const a = -PI * (.16 + .68 * k / 7), v = 760 + noise(k) * 340; chip(i, 860 + cos(a) * v * t, 660 + sin(a) * v * t * 1.25 + 640 * t * t, 118 + t * 60, { turn: t * (k % 2 ? 9 : -9) }); }); drops(T, 900, 700, 26, 380, 5); veil("#fff3c4", 1 - t / .22); say("BLOW!", 800, 735, 300, T, BLOW, 25.75, { fill: GOLD, turn: sin(T * 50) * .015 });
  }
  function ending(T) { // down lands the logo, down land the players, and he nods off again
    const HIT = 26.43, t = T - 25.9, hit = T - HIT, calm = ease((T - 27.3) / .9), mad = 1 - calm; camera(800, 450, 1.02); if (mad > 0) quake(T, 4 * mad); shake(hit, 26); beach(mad); if (mad > .02) fountain(T, 786, 30, floor(46 * mad), 200, 20);
    X.globalAlpha = clamp(t * 2) * .95; X.drawImage(halo, 800 - 520, 432 - 400, 1040, 800); X.globalAlpha = 1; const y = lerp(-420, 432, clamp(t / (HIT - 25.9)) ** 2), sq = hit > 0 ? exp(-hit * 8) * .16 * cos(hit * 24) : 0, w = 560, foot = y + 200; at(800, foot, () => { shadow(0, 6, 290, .5 * clamp(t * 2)); logo(0, -200, w, T); }, { sx: 1 + sq, sy: 1 - sq }); if (hit > 0) { poof(560, foot, hit / .8, 260, 3); poof(1040, foot, hit / .8, 260, 9); }
    if (T > 27.9) zeds(T, 1000, 470, .8); const x = LINE(all.length); all.forEach((i, k) => { const l = 26.72 + ((k * 3) % 8) * .09, u = clamp((T - l + .4) / .4), a = T - l, up = a > 0 ? (a < .5 ? sin(a / .5 * PI) * 60 : hop(T, k) * 16 * clamp((28.6 - T) * 2)) : 0; if (u <= 0) return; shadow(x(k), 878, 62 * u); chip(i, x(k), lerp(-140, 800, u * u) - up, 146, { turn: a < 0 ? (1 - u) * 7 : (T < 28.6 ? twist(T, k) * .14 : 0) }); if (a > 0) poof(x(k), 868, a / .5, 110, k, 6); });
  }

  /* ================= BLAST OFF ================= */
  const board = canvas(560, 120, (g) => { g.translate(280, 56); g.scale(-1, 1); g.rotate(-.327); g.drawImage(PICS.board, -272, -112); }); // laid flat, nose to the right
  /** Whoever won, on the surfboard. x, y = the middle of the board, d = how wide one of them is. */
  const heroes = (T, x, y, d, { turn = 0, plank = true, guitar = false, wild = 1, flip = 1 } = {}) => at(x, y, () => { const n = won.up.length, k = d * (n < 2 ? 1 : max(.4, 1.3 / n ** .65)), gap = k * .9, bw = max(d * 2.1, gap * n * 1.35); if (plank) X.drawImage(board, -bw / 2, -bw * .1, bw, bw * 120 / 560); won.up.forEach((i, j) => { const cx = (j - (n - 1) / 2) * gap, cy = -k * .5 - hop(T, j) * 14 * wild; if (guitar) player(i, cx, cy, k, T); else chip(i, cx, cy, k, { turn: twist(T, j) * .12 * wild }); }); }, { turn, sx: flip });
  /** Fire behind the board, away from the way it is going. */
  const flame = (T, x, y, a, long, w = 40) => { for (let i = 0; i < 26; i++) { const u = (T * 2.6 + i / 26) % 1, r = w * (1 - u * .75), s = (noise(i) - .5) * w * u * 2.4; X.globalAlpha = 1 - u; X.drawImage(fire, x + cos(a) * u * long - sin(a) * s - r, y + sin(a) * u * long + cos(a) * s - r, r * 2, r * 2); } X.globalAlpha = 1; };
  function crater(T) { // "He's gonna blow! Hey! He's gonna blow! Hey!": the winner is sitting right on top
    camera(826, lerp(230, 255, T / 2.86), lerp(1.95, 1.75, ease(T / 2.8))); quake(T, 3 + T); sea(1, 1); fountain(T, HOLE[0], HOLE[1] + 8, 20 + floor(T * 8), 60 + T * 20, 13); heroes(T, HOLE[0], HOLE[1] + 50 - abs(sin(T * 21)) * (3 + T * 3), 84, { turn: sin(T * 24) * .05 }); veil("#d81a00", .1 + T * .03);
    const hey = (a) => { const u = (T - a) / .5; return u > 0 && u < 1 ? sin(u * PI) * 170 : 0; }; row(crowd, T, { up: hey(1.07) + hey(2.49), y: 815, d: 140 }); say("HE’S GONNA BLOW!", 800, 610, 140, T, .02, 1.05, { fill: GOLD }); say("HEY!", 330, 330, 210, T, 1.09, 1.42, { turn: -.1 }); say("HE’S GONNA BLOW!", 800, 610, 150, T, 1.44, 2.47, { fill: GOLD, turn: .02 }); say("HEY!", 1270, 330, 230, T, 2.51, 2.85, { turn: .1 });
  }
  function rolled(T) { // "Somebody rolled a seven"
    camera(800, 560, lerp(1.4, 1.62, spring((T - 3.91) / .3))); shake(T - 3.91, 16); beach(); table(T, crowd.slice(0, 8)); throwDice((T - 2.95) / .96, 800, 590, 190); veil("#d81a00", .15); say("SEVEN!", 800, 790, 200, T, 3.91, 4.4, { fill: GOLD }); }
  const OFF = 4.89;
  function liftOff(T) { // "go, go, go!"
    const t = T - OFF; if (t < 0) { const n = T < 4.53 ? 0 : 1; camera(826, 160 - n * 20, [2.2, 3.1][n] + (T - 4.29) * .4); quake(T, 7 + n * 4); sea(1, 1); fountain(T, HOLE[0], HOLE[1] + 8, 44, 110, 13); heroes(T, HOLE[0], HOLE[1] + 44 - abs(sin(T * 30)) * 9, 84, { turn: sin(T * 40) * .07 }); veil("#ff2a00", .16); }
    else { const u = t / .82, y = HOLE[1] - 20 - easeIn(u) * 900; camera(810, 420, lerp(1.5, 1.04, easeOut(t / .4))); shake(t, 34, .8); sea(0, 0, 1); X.save(); X.lineCap = "round"; for (const [w, c] of [[74, "#ff5a08"], [46, "#ffb42e"], [20, "#fff3c0"]]) { X.strokeStyle = c; X.lineWidth = w + sin(T * 50) * 6; X.beginPath(); X.moveTo(HOLE[0], HOLE[1] + 30); X.lineTo(HOLE[0], min(HOLE[1], y + 40)); X.stroke(); } X.restore(); heroes(T, HOLE[0], HOLE[1] - 20 - easeIn(u) * 900 + sin(u * PI) * 330, 100 + 130 * sin(clamp(u) * PI), { turn: -.5 * clamp(u * 2) }); burst(t, HOLE[0], HOLE[1] + 40, 70, 1500, 40); veil("#fff3c4", 1 - t / .2); row(crowd, T, { up: abs(sin(t * 9)) * 60, y: 815, d: 140 }); }
    say("GO!", 300, 460, 190, T, 4.3, 4.53, { turn: -.1 }); say("GO!", 1300, 460, 210, T, 4.53, 4.87); say("GO!", 1260, 250, 250, T, 4.89, 5.65, { turn: .1, fill: GOLD });
  }
  const skies = won && canvas(4, 900, (g) => { const f = g.createLinearGradient(0, 0, 0, 900); [[0, "#120a33"], [.35, "#3b1c6e"], [.62, "#a23b7c"], [.82, "#f0713c"], [1, "#ffb04a"]].forEach(([a, c]) => f.addColorStop(a, c)); g.fillStyle = f; g.fillRect(0, 0, 4, 900); });
  function climb(T) { // "Grab your coconuts and row row row!": straight up through the clouds, and the coconuts come too
    const t = T - 5.714, u = t / 2.857; X.drawImage(skies, 0, lerp(-1800, 0, ease(u)), W, 2700); X.fillStyle = "#fff"; for (let i = 0; i < 60; i++) { X.globalAlpha = clamp(u * 2.4 - 1) * (.5 + noise(i) * .5); const r = 2 + noise(i * 3) * 4; X.fillRect(noise(i * 7) * W, (noise(i * 5) * 1100 + t * 330) % 1100 - 100, r, r * (2 + 6 * u)); } X.globalAlpha = 1;
    const cloud = (a, b) => { for (let i = a; i < b; i++) { const y = -500 + ((noise(i * 3) * 1900 + t * (900 + noise(i) * 700)) % 1900); const k = .8 + noise(i * 11); X.globalAlpha = clamp(1.5 - u * 1.6); X.drawImage(cloudPic, noise(i * 7) * W - 320 * k, y, 640 * k, 300 * k); X.globalAlpha = 1; } }; cloud(0, 9); const x = 800 + sin(t * 3.2) * 130, y = lerp(760, 520, easeOut(t / .5)) + sin(t * 5) * 20; X.save(); flame(T, x - 40, y + 60, PI * .62, 560, 74); X.restore();
    for (let i = 0; i < 7; i++) { const a = T * 3.4 + i * PI * 2 / 7, k = clamp((t - i * .07) / .4); if (sin(a) < 0) coconut(x + cos(a) * 330 * k, y - 120 + sin(a) * 110 * k, 78 * k + 1, T * 5 + i); } heroes(T, x, y, 260, { turn: -.42 + sin(t * 6) * .07 }); for (let i = 0; i < 7; i++) { const a = T * 3.4 + i * PI * 2 / 7, k = clamp((t - i * .07) / .4); if (sin(a) >= 0) coconut(x + cos(a) * 330 * k, y - 120 + sin(a) * 110 * k, 104 * k + 1, T * 5 + i); } cloud(9, 13); say("WHEEEE!", 800, 790, 170, T, 7.15, 8.5, { fill: GOLD, turn: -.04 });
  }
  const MOON = [1068, 404, 334];
  const space = (x, y, zoom) => { camera(x, y, zoom); X.drawImage(PICS.space, 0, 0, W, H); };
  const streaks = (T, n = 40, a = .7) => { X.strokeStyle = `rgba(255,255,255,${a})`; X.lineCap = "round"; for (let i = 0; i < n; i++) { const y = noise(i * 7) * H, v = 1500 + noise(i) * 2200, x = 1800 - (noise(i * 3) * 2400 + T * v) % 2400; X.lineWidth = 2 + noise(i * 5) * 4; X.beginPath(); X.moveTo(x, y); X.lineTo(x + v * .08, y - v * .02); X.stroke(); } };
  function boost(T) { // "He's gonna, he's gonna, he's gonna blow!"
    const t = T - 8.571, n = T < 9.33 ? 0 : T < 10.01 ? 1 : T < 10.53 ? 2 : 3, s = T - [8.571, 9.33, 10.01, 10.53][n]; X.save(); space([500, 420, 560, 760][n], 430, n < 3 ? 1.5 : 1.35 - s * .3); X.restore(); if (n < 3) { streaks(T); const d = [330, 440, 600][n] * (1 + s * .12), y = [610, 670, 790][n]; flame(T, 800 - d * .8, y + 20, PI * .93, 620, 80); heroes(T, 800, y + sin(T * 40) * 5, d, { turn: -.12 + sin(T * 5) * .05 }); }
    else { shake(s, 20); const u = easeOut(s / .9), x = lerp(300, 830, u), y = lerp(800, 330, u); streaks(T, 30, .5 * (1 - u)); flame(T, x - 30, y + 20, PI * .78, 460 * (1.3 - u), 56 * (1.2 - u * .6)); heroes(T, x, y, lerp(330, 74, u), { turn: -.5 }); veil("#fff3c4", .8 - s / .2); }
  }
  function orbit(T) { // the guitar comes back in: twice round the moon
    const t = T - 11.429, a = -PI * .9 + t / 2.857 * PI * 4, [mx, my, r] = MOON; space(940, 420, 1.12); const x = mx + cos(a) * r * 1.5, y = my + sin(a) * r * .34 - cos(a) * 60, front = sin(a) > 0, k = 1 + sin(a) * .35, back = cos(a + PI / 2) < 0 ? -1 : 1;
    const ship = () => { for (let i = 1; i < 26; i++) { const b = a - i * .045, q = 26 * k * (1 - i / 28); if (b < -PI * .9 || (sin(b) > 0) !== front) continue; X.globalAlpha = 1 - i / 26; X.drawImage(hot, mx + cos(b) * r * 1.5 - q, my + sin(b) * r * .34 - cos(b) * 60 - q, q * 2, q * 2); } X.globalAlpha = 1; heroes(T, x, y, 128 * k, { turn: back * -.12, flip: back }); };
    ship(); if (!front) { X.save(); X.beginPath(); X.arc(mx, my, r - 1, 0, 7); X.clip(); X.drawImage(PICS.space, 0, 0, W, H); X.restore(); } tunes(T, 420, 700, 5, 500, 3); say("ROUND THE MOON!", 560, 780, 120, T, 11.9, 13.9, { fill: GOLD, turn: -.03 });
  }
  function solo(T) { // a guitar solo on top of the moon
    const b = beat(T), k = 1 + .02 * max(0, cos(b * PI * 2)), R = 700, my = 1130; X.drawImage(PICS.space, 0, 20, 700, 394, 0, 0, W, H); for (let i = 0; i < 12; i++) { const a = i * PI / 6 + T * .5; X.fillStyle = i % 2 ? "rgba(255,210,90,.2)" : "rgba(255,120,190,.2)"; X.beginPath(); X.moveTo(800, 330); X.lineTo(800 + cos(a) * 1100, 330 + sin(a) * 1100); X.lineTo(800 + cos(a + .26) * 1100, 330 + sin(a + .26) * 1100); X.fill(); }
    at(800, my, () => { X.drawImage(halo, -R * 1.3, -R * 1.3, R * 2.6, R * 2.6); X.beginPath(); X.arc(0, 0, R, 0, 7); X.clip(); const z = R / (MOON[2] - 3); X.drawImage(PICS.space, -MOON[0] * z, -MOON[1] * z, W * z, H * z); }, { sx: k, sy: k });
    const spin = T > 15.71 && T < 16.25 ? ease((T - 15.71) / .54) * PI * 2 : 0, big = hop(T) * 60 + sin(spin / 2) * 130; shadow(800, 458, 130 * (1 - big / 500), .3); at(800, 310 - big, () => heroes(T, 0, 150, 300, { plank: false, guitar: true, wild: 0 }), { turn: spin }); tunes(T, 480, 520, 5, 420, 1); tunes(T, 1120, 520, 5, 420, 8);
  }
  function comet(T) { // "Grab your coconuts and row row row!": home again, faster than planned
    const t = T - 17.143, u = t / 2.3, x = lerp(1560, 520, u), y = lerp(-60, 480, u ** 1.4), d = lerp(230, 50, u), a = -.5; camera(800, 440, 1.08); sea(); zeds(T, 880, 330, .5); const gone = u > 1; if (!gone) { flame(T, x, y, a, d * 3.4, d * .4); for (let i = 0; i < 4; i++) coconut(x + d * (.8 + i * .5) + sin(T * 9 + i) * 12, y - d * (.4 + i * .3), d * .34, T * 6 + i); heroes(T, x, y + d * .2, d, { turn: .42, flip: -1 }); } else { poof(520, 500, (u - 1) * 3.4, 210, 5, 14); } canoe(crowd, lerp(1040, 700, ease(t / 2.86)), 640, 860, T, { turn: .02 });
    say("ROW!", 460, 825, 125, T, 18.56, 18.76, { turn: -.08 }); say("ROW!", 800, 825, 140, T, 18.78, 19.12); say("ROW!", 1150, 820, 155, T, 19.14, 19.95, { turn: .08 });
  }
  const bed = (x, y, w, sag = 0) => { const h = w * 296 / 514 * (1 + sag); X.drawImage(PICS.hammock, x - w / 2, y - h * .86, w, h); };
  const LAND = 21.96;
  function catching(T) { // "He's gonna, he's gonna, he's gonna...": this way! no, that way!
    const n = T < 20.76 ? 0 : T < 21.44 ? 1 : 2, s = T - [20, 20.76, 21.44][n], dir = [1, -1, 1][n], x = n < 2 ? 800 + dir * lerp(-330, 330, s / .7) : lerp(560, 800, easeOut(s / .3)); camera(lerp(800, x, .3), 560, 1.25 + n * .06); beach(); const half = Math.ceil(crowd.length / 2), side = (l, sx) => l.forEach((i, k) => { const cx = x + sx * (330 + k * 88), cy = 690 + (k % 2) * 60; shadow(cx, cy + 70, 56); chip(i, cx, cy - abs(sin(T * 19 + k)) * 40, 128, { turn: dir * .16 }); poof(cx - dir * 60, cy + 60, (T * 3 + k * .3) % 1, 80, k, 3); }); side(crowd.slice(0, half), -1); side(crowd.slice(half), 1); bed(x, 740 - abs(sin(T * 19)) * 16, 660);
    const u = clamp((T - 20) / (LAND - 20)); shadow(x, 660, 40 + 170 * u, .15 + .4 * u); if (T > 21.55) { const v = (T - 21.55) / (LAND - 21.55); heroes(T, 800, lerp(-260, 600, v), 190, { turn: v * 6, plank: false }); } else coconut(x + 200 - s * 130, lerp(100, 640, (T * 2.2) % 1), 60, T * 8); say(["THAT WAY!", "NO, THIS WAY!", "HERE!"][n], 800, 170, [150, 150, 210][n], T, [20.02, 20.78, 21.46][n], [20.74, 21.42, 21.95][n], { fill: GOLD });
  }
  function landed(T) { // boing! And he never even woke up
    const t = T - LAND, HIT = 24.29, hit = T - HIT, dip = exp(-t * 2.4) * sin(t * 13 + .3), up = t < 2 ? max(0, sin(t * 6.5)) * 190 * exp(-t * 1.5) : 0, swing = sin(T * 2.2) * .03 * clamp(t); camera(800, 450, 1.04); shake(t, 20); shake(hit, 18); beach(); zeds(T, 900, 120, .5); confetti(T); shadow(800, 700, 260, .4);
    at(800, 380, () => { bed(0, 330 + dip * 18, 760, clamp(dip * .16, -.1, .16)); heroes(T, 0, 258 + dip * 46 - up, 186, { plank: false, wild: t > 1.5 ? 1 : 0, turn: up > 5 ? sin(t * 9) * .3 : 0 }); }, { turn: swing }); if (t > 1.2) coconut(1010, 575 + dip * 20, 74, swing * 4);
    const half = Math.ceil(crowd.length / 2), side = (l, x0, gap) => l.forEach((i, k) => { const x = x0 + k * gap, y = 790 - (k % 2) * 34, j = t < .8 ? sin(t / .8 * PI) * 90 : hop(T, k) * 44; shadow(x, y + 78, 62); chip(i, x, y - j, 142, { turn: twist(T, k) * .2 }); coconut(x + 46, y + 40 - j, 66, twist(T, k) * .3); }); side(crowd.slice(0, half), 95, 145); side(crowd.slice(half), 1505, -145);
    say(won.cheer, 800, 150, min(190, 2300 / won.cheer.length), T, 22.0, HIT, { fill: GOLD }); if (T > HIT - .4) { X.globalAlpha = clamp((T - HIT + .4) / .4); X.drawImage(halo, 800 - 470, 200 - 330, 940, 660); X.globalAlpha = 1; const u = clamp((T - HIT + .4) / .4), sq = hit > 0 ? exp(-hit * 8) * .14 * cos(hit * 24) : 0; at(800, lerp(-260, 196, u * u), () => logo(0, 0, 480, T), { sx: 1 + sq, sy: 1 - sq }); if (hit > 0) burst(hit, 800, 200, 24, 700, 20); }
  }

  const SCENES = won ? [[0, crater], [2.857, rolled], [4.29, liftOff], [5.714, climb], [8.571, boost], [11.429, orbit], [14.286, solo], [17.143, comet], [20, catching], [LAND, landed]]
    : [[0, lick], [2.857, twisting], [5.714, alone], [8.571, diceAndRum], [11.429, drumming], [13.0, oneEye], [14.286, chorus], [17.143, seven], [20, rowing], [22.857, gonna], [BLOW, blow], [25.9, ending]];
  const len = won ? WINLEN : LEN;
  return (T) => {
    X.setTransform(X.canvas.width / W, 0, 0, X.canvas.height / H, 0, 0); X.globalAlpha = 1; X.imageSmoothingQuality = "high"; X.fillStyle = "#3a1230"; X.fillRect(0, 0, W, H);
    const [, scene] = SCENES.findLast(([a]) => T >= a) || SCENES[0]; X.save(); scene(T); X.restore(); X.globalAlpha = 1;
    veil("#2a0f26", max(1 - T / .3, (T - len + .45) / .4));
  };
}
