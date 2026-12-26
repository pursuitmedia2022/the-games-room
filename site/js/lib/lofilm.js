// Last Orders' two films. The intro (Kevin 2026-12-26, on the song: "Lets just do entering a pub and its crazy", then "great lets get the video").
// Somebody walks in for one quiet beer: goat on the bar, Granny on the table, the band on the floor, and Leaky Len at the wrong tap. The pub floods and the
// highest stool stays dry, which is the game. Both films are music videos with nobody talking (Kevin the same day: "more... music and fun intro. Doesnt need much of a premise").
// They star the chips of whoever is playing. lib/film.js plays them; the effects and the song are one soundtrack each (tools/sounds/beerfloodfilm.py), and the pictures
// come from tools/last-orders/filmpack.py and paint.py.
// winFilm, for the winner ("Drinks Are on the Winner", picked 2026-12-26): the winner goes through the roof on a jet of beer, and it rains free pints.
// TO CHANGE A FILM: edit the scenes, then film the slow TVs' copy again (tools/last-orders/film.mjs).
import { castOf } from "./film.js";
import { playerChipCanvas } from "./chips.js";

const W = 1600, H = 900, S = 0, C = 3.25, AGAIN = 25.45; // S = when the song starts in the intro, C = when it reaches "Hey! Hey!" in the winner's film, AGAIN = where in the song both go round the last chorus once more. The scenes land on the word being sung.
const FACE = '"Lilita One"', DIR = "/brand/last-orders/", PICS = {}; let loading = null;
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n.split("/").pop()] = i; done(true); }; i.onerror = () => done(false); i.src = `${DIR}${n}.webp`; });
const FILES = [...["outside", "doorl", "doorr", "room", "fiddle", "bow", "accordion", "banjo", "drum", "table", "wave", "goat", "wide", "jet", "chute", "moon", "bit0", "bit1", "bit2", "bit3", "bit4", "bit5"].map((n) => `film/${n}`), "flood", "front", "mug", "seat", "legs", "len"];
const load = () => (loading ||= Promise.all([...FILES.map(pic), Promise.resolve(document.fonts?.load(`60px ${FACE}`)).catch(() => null)])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));
export const PUB_FILM = { label: "The Last Orders intro film", look: "pub", song: "crazynight", length: S + 33.2, video: DIR + "film/intro.mp4", busy: S + 17.6, load, make };
/** best = whoever has the top score. Their name goes on the pub sign (the slow TVs' copy has no name). */
export const winFilm = (best) => ({ label: "The winner's film", song: "onthewinner", length: C + 19.4, video: DIR + "film/win.mp4", busy: C + 7.8, load,
  make: async (ctx, players) => win(ctx, await castOf([...best, ...players.filter((p) => !best.includes(p))]), Math.min(8, best.length), best.length === 1 ? best[0].name : "") });
/** Granny on the table is MC Nana. If she is already one of the eight she goes last, where the scenes with Granny in them don't show her twice. */
async function make(ctx, players) {
  const stars = await castOf(players), i = stars.findIndex((p, n) => n && p.icon === "gauntlet"), nana = i > 0 ? stars.splice(i, 1)[0] : null; if (nana) stars.push(nana);
  return pub(ctx, stars, nana ? nana.chip : await playerChipCanvas("--p5", "gauntlet", 720, 750, [-22, -33, 144, 150]));
}

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const { sin, cos, abs, PI, exp } = Math;

/** What both films draw with. */
function kit(X, stars, granny) {
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  const camera = (x, y, zoom) => { const mx = W / 2 / zoom, my = H / 2 / zoom; if (zoom >= 1) { x = clamp(x, mx, W - mx); y = clamp(y, my, H - my); } X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); };
  const shake = (t, much = 16) => { if (t >= 0 && t < .45) { const k = much * (1 - t / .45); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const shadow = (x, y, w, a = .38) => { X.fillStyle = `rgba(30,10,2,${a})`; X.beginPath(); X.ellipse(x, y, w, w * .15, 0, 0, 7); X.fill(); };
  const face = (c, x, y, d, o) => at(x, y, () => X.drawImage(c, -d * .72, -d * .83, d * 1.44, d * 1.5), o);
  /** One of the players. x, y = the middle of the chip, d = how wide it is. */
  const chip = (i, ...a) => face(stars[i].chip, ...a);
  const nan = (...a) => face(granny, ...a);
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
  return { at, camera, shake, shadow, chip, nan, goat, len, put, wall, glow, letters, say, beat, confetti, drops, row, rise, sea, front, bubbles, board, stool, stools };
}

export function pub(X, stars, granny) {
  const { at, camera, shake, shadow, chip, nan, goat, len, put, wall, glow, letters, say, beat, confetti, drops, row, rise, sea, front, bubbles, board, stool, stools } = kit(X, stars, granny);
  const all = [...stars.keys()], pals = all.slice(1); // the first player is the one who only wanted a quiet beer
  function outside(T) { // the band strikes up: "I walked in the pub"
    const near = easeIn((T - 1.05) / .95), open = clamp((T - 1.5) / .25); camera(lerp(800, 804, near), lerp(450, 400, near), lerp(1.03, 3.1, near)); wall("outside");
    letters(58); X.fillStyle = "#5c1a10"; X.fillText("THE QUIET PINT", 805, 121);
    if (open) { X.save(); X.beginPath(); X.rect(690, 252, 229, 312); X.clip(); X.drawImage(PICS.room, 420, 40, 960, 860, 640, 236, 330, 330); glow(804, 400, 300, "255,214,120", .75); X.restore();
      const c = cos(open * 1.25); at(690, 408, () => X.drawImage(PICS.doorl, 0, -156, 111, 312), { sx: c, sy: 1 + open * .07 }); at(919, 408, () => X.drawImage(PICS.doorr, -118, -156, 118, 312), { sx: c, sy: 1 + open * .07 }); glow(804, 600, 420 * open, "255,206,110", .55 * open); }
    const go = ease(T / .95), step = clamp((T - .95) / .55), hop = T < .95 ? abs(sin(T * 9.9)) * 60 : step < 1 ? abs(sin(step * PI * 2)) * 34 : 0, x = lerp(-140, 800, go), y = lerp(690, 498, ease(step)), d = lerp(210, 118, ease(step));
    shadow(x, y + d * .52, d * .5); chip(0, x, y - hop, d, { turn: T < .95 ? .16 * sin(T * 9.9) : sin(T * 8) * .06 });
    const f = clamp((T - 1.84) / .2); if (f) { X.save(); const q = X.canvas.width / W; X.setTransform(q, 0, 0, q, 0, 0); X.fillStyle = `rgba(255,226,150,${f})`; X.fillRect(0, 0, W, H); X.restore(); }
  }

  /* ---------- the song: s = seconds into it ---------- */
  const SPOT = [[250, 640], [470, 590], [1130, 590], [1370, 640], [330, 770], [1290, 770], [690, 560]]; // the last place stays empty when Granny is up on the table
  const crowd = (s, o = {}) => pals.map((i, n) => [i, ...SPOT[n]]).filter((a) => !o.skip?.includes(a[1])).sort((a, b) => a[2] - b[2]).forEach(([i, x, y], n) => { const d = 150 + (y - 560) * .28; shadow(x, y + d * .53, d * .5); chip(i, x, y - beat(s, n * .5) * 58, d, { turn: sin(s * 4.2 + n * 2) * .2 }); });
  const bar = (s) => goat(610, 262 - beat(s) * 30, 118, { turn: sin(s * 8.4) * .14 });
  const table = (s, x = 800, y = 660, w = 520) => { shadow(x, y - 4, w * .5); put("table", x, y, w, { foot: true }); nan(x, y - w * .31 - w * .19 - beat(s, .3) * w * .1, w * .34, { turn: sin(s * 8.4) * .2 }); };
  const playing = (s, x, y, k = 1) => { // the instruments, playing themselves
    const j = beat(s) * 14 * k; put("accordion", x - 330 * k, y - j, 210 * k, { turn: sin(s * 8.4) * .08, sx: 1 + sin(s * 8.4) * .14 }); put("banjo", x - 130 * k, y - 20 * k - j, 116 * k, { turn: .4 + sin(s * 17) * .05 }); put("drum", x + 90 * k, y, 180 * k, { sx: 1 + beat(s) * .05, sy: 1 + beat(s) * .05 }); put("fiddle", x + 290 * k, y - 10 * k - j, 100 * k, { turn: -.5 }); put("bow", x + 290 * k + sin(s * 17) * 40 * k, y - 14 * k - j, 26 * k, { turn: .95 }); };

  function party(T, s0) { // the door opens on this
    const s = s0 - 2.05;
    camera(800, 460, lerp(1.35, 1.02, easeOut(s / .9))); shake(s, 14); wall("room"); bar(s0); crowd(s0, { skip: [690] }); table(s0, 800, 720, 420); confetti(T);
    const f = 1 - clamp(s / .3); if (f) { X.fillStyle = `rgba(255,226,150,${f})`; X.fillRect(-200, -200, 2000, 1300); }
  }
  function quiet(T, s) { // "I walked in the pub for a quiet beer"
    const t = s - 2.9; X.save(); camera(800, 430, 1.3 + t * .03); wall("room"); bar(s); crowd(s, { skip: [690, 330, 1290] }); X.restore(); X.fillStyle = "rgba(60,20,4,.22)"; X.fillRect(0, 0, W, H); confetti(T, 30);
    const u = (n, a, long) => clamp((t - a) / long), fly = (n, a, y, d, back) => { const q = u(n, a, .8); if (q > 0 && q < 1) chip(all[n % all.length], back ? lerp(1750, -150, q) : lerp(-150, 1750, q), y - sin(q * PI) * 190, d, { turn: (back ? -1 : 1) * q * 8 }); };
    fly(3, -.1, 380, 170); fly(5, .5, 420, 190, true);
    shadow(800, 830, 210); const lean = T > S + 3.5 ? .05 : -.04; chip(0, 800, 590 + (1 - spring(t / .3)) * 420, 410, { turn: lean + sin(T * 2) * .01, sy: t % 1.3 > .62 && t % 1.3 < .7 ? .97 : 1 });
    const q = u(0, .2, .7); if (q > 0 && q < 1) put("banjo", lerp(-120, 1720, q), 430 - sin(q * PI) * 230, 150, { turn: q * 12 });
    say("ONE. QUIET. BEER.", 800, 120, 120, T, S + 2.96, S + 4.08);
  }
  function goats(T, s) { // "There's a goat on the bar and it's grinning ear to ear"
    const t = s - 4.1, z = ease((s - 5.5) / .5); camera(lerp(560, 612, z), lerp(290, 258, z), lerp(1.75, 3.3, z) + t * .02); shake(s - 5.95, 7); wall("room"); const kick = clamp((s - 4.9) * 1.6); if (kick > 0 && kick < 1) put("mug", 760 + kick * 260, 300 - sin(kick * PI) * 130, 62, { turn: kick * 9 });
    [[360, 1], [860, 2]].forEach(([x, n]) => chip(all[n], x, 385 - beat(s, n) * 40, 104, { turn: sin(s * 8.4 + n) * .16 })); shadow(612, 334, 66, .5); goat(610, 262 - beat(s) * lerp(34, 10, z), 126, { turn: sin(s * 8.4) * lerp(.16, .07, z) });
    say("THERE’S A GOAT\nON THE BAR!", 520, 730, 118, T, S + 4.35, S + 5.55, { turn: -.04 }); say("GRINNING EAR TO EAR!", 800, 800, 118, T, S + 6.1, S + 7.25, { fill: "#ffd45e" });
  }
  function grannys(T, s) { // "Granny's on the table"
    const t = s - 7.35; camera(800, 470, 1.25 + t * .05); wall("room"); [[385, 590, 4], [1215, 590, 5], [290, 770, 6], [1310, 770, 1]].forEach(([x, y, n]) => { shadow(x, y + 84, 80); chip(all[n], x, y - beat(s, n) * 60, 160, { turn: (x < 800 ? .18 : -.18) }); });
    table(s, 800, 800, 640); say("GO ON, GRANNY!", 800, 150, 120, T, S + 7.55, S + 8.7, { turn: .02, fill: "#ffb3d6" });
  }
  function band(T, s) { // "the band's on the floor"
    const t = s - 8.75; camera(800, 640, 1.42 - t * .05); shake(t - .1, 14); wall("room"); [[430, 590, 1.3, 3], [700, 560, -1.45, 4], [960, 575, 1.6, 5], [1210, 600, -1.2, 6]].forEach(([x, y, r, n]) => { const k = easeOut((t - .02 * n) / .22); shadow(x, y + 82, 88); chip(all[n], x, lerp(y - 380, y, k) + abs(sin(s * 8.4 + n)) * -12, 172, { turn: r * k + sin(s * 12 + n) * .07 }); });
    playing(s, 810, 790, 1.05); say("STILL PLAYING.", 800, 130, 104, T, S + 9.2, S + 10.1);
  }
  function tap(T, s) { // Leaky Len turns the wrong one
    const t = s - 10.15, pop = s - 10.95; camera(1240, 330, 1.75 + t * .1); shake(pop, 18); if (pop < 0) shake(t % .4, 5 * t); wall("room");
    const turn = Math.min(t, .8) * 9; at(1052, 330, () => { X.strokeStyle = "#d6362b"; X.lineWidth = 15; X.beginPath(); X.arc(0, 0, 50, 0, 7); X.stroke(); X.lineWidth = 11; for (let i = 0; i < 3; i++) { X.beginPath(); X.moveTo(cos(i * PI / 3) * 50, sin(i * PI / 3) * 50); X.lineTo(-cos(i * PI / 3) * 50, -sin(i * PI / 3) * 50); X.stroke(); } X.fillStyle = "#f0b93c"; X.beginPath(); X.arc(0, 0, 13, 0, 7); X.fill(); }, { turn });
    if (pop > 0) for (const [x, y, n] of [[1290, 130, 1], [1415, 205, 2], [1500, 275, 3]]) { // the pipes burst
      const l = easeOut(pop / .3), ex = x - 330 * l, ey = y + 540 * l * l;
      for (let i = 0; i < 34; i++) { // a jet is many thin strands, foam on the outside
        const o = noise(i + n * 40) * 2 - 1, w = sin(T * 23 + i * 2.1) * 5; X.lineCap = "round"; X.lineWidth = 3 + noise(i * 3) * 9; X.strokeStyle = abs(o) > .72 ? "rgba(255,248,226,.8)" : ["rgba(247,176,34,.7)", "rgba(222,138,14,.65)", "rgba(255,214,110,.7)"][i % 3];
        X.beginPath(); X.moveTo(x + o * 9, y + o * 12); X.quadraticCurveTo(x - 220 * l + o * 34 + w, y - 34 + o * 26, ex + o * 66 + w, ey + noise(i * 7) * 60 * l); X.stroke();
      }
      for (let i = 0; i < 16; i++) { const a = noise(i * 9 + n) * 7, d = 8 + ((noise(i) + T * 3) % 1) * 46; X.fillStyle = `rgba(255,248,228,${.85 * (1 - d / 56)})`; X.beginPath(); X.arc(x + cos(a) * d, y + sin(a) * d, 9 + noise(i * 2) * 12, 0, 7); X.fill(); }
      drops(pop % .5, x, y, 9, 420, n * 20 + Math.floor(pop / .5) * 9); drops((pop + .2) % .4, ex, ey, 10, 380, n * 31);
    }
    shadow(1235, 480, 80); len(1235, 398 - (pop > 0 ? abs(sin(T * 16)) * 26 : 0), 168, { turn: pop > 0 ? sin(T * 24) * .1 : sin(turn) * .12 });
    say("WRONG TAP!", 800, 790, 150, T, S + 11, S + 11.75, { turn: sin(T * 40) * .01, fill: "#ffd45e" });
  }
  function wave(T, s) { // "a wave of beer came through the door"
    const t = s - 11.75, k = easeIn(t / 1.75), x = lerp(1900, -500, t / 1.85); camera(800, 460, 1.05); shake(t % .45, 9); wall("room"); bar(s);
    all.slice(0, 7).forEach((i, n) => { const px = 160 + n * 185, hit = clamp((px - x + 60) / 420), y = 690 - (n % 2) * 70; if (hit <= 0) { shadow(px, y + 78, 78); chip(i, px - ease(t / 1.6) * 60, y - abs(sin(T * 13 + n)) * 30, 150, { turn: -.18 }); } else chip(i, px - hit * 560, y - 60 - sin(hit * PI) * 280, 150, { turn: -hit * 7 }); });
    const g = PICS.wave, w = lerp(1300, 2300, k), hh = w * g.height / g.width; const b = X.createLinearGradient(0, 420, 0, 920); b.addColorStop(0, "#f3a915"); b.addColorStop(1, "#8d4a02"); X.fillStyle = b; X.fillRect(x + w * .42, 900 - hh * .55, 3000, 1000);
    for (let i = 0; i < 26; i++) { X.fillStyle = "#fff7e4"; X.beginPath(); X.arc(x + w * .5 + i * 80, 900 - hh * .55 + sin(i * 2 + T * 6) * 14, 56, 0, 7); X.fill(); } X.drawImage(g, x - w * .1, 930 - hh, w, hh); drops(t % .6, x + w * .2, 900 - hh * .8, 16, 520, Math.floor(t / .6) * 20);
    const f = clamp((s - 13.3) / .25); if (f) { X.fillStyle = `rgba(255,246,222,${f})`; X.fillRect(-200, -200, 2000, 1400); }
  }

  /* ---------- afloat ---------- */
  function hey(T, s, at0, line) { // "Hey! Hey!": up they come
    const t = s - at0, a = s - at0 - .1, b = s - at0 - .74; camera(800, 470, 1.06 + t * .015); shake(a, 10); shake(b, 12); sea(T); board("QUIZ NIGHT");
    all.forEach((i, n) => { const x = row(n), one = n % 2 ? b : a, j = clamp(one / .8), again = t > 1.55 ? beat(s, n * .7) * 70 : 0; if (one < 0) return; const y = 590 - sin(j * PI) * 330 - 105 * j - again; chip(i, x, y, 172, { turn: j < 1 ? (n % 2 ? 1 : -1) * j * 6.283 : sin(T * 4 + n) * .15 }); });
    front(T); all.forEach((i, n) => drops((n % 2 ? b : a), row(n), 510, 12, 430, n * 30)); bubbles(T);
    say("HEY!", 440, 740, 210, T, S + at0 + .02, S + at0 + .62, { turn: -.08 }); say("HEY!", 1160, 740, 230, T, S + at0 + .66, S + at0 + 1.35, { turn: .07, fill: "#ffd45e" }); if (line) say(line, 800, 770, 138, T, S + at0 + 1.45, S + at0 + 2.85, { turn: -.02 });
  }
  function swim(T, s) { // "Everybody's swimming in the rub-a-dub-dub"
    const t = s - 16.45, x = t * 150; camera(800, 470, 1.12); X.save(); X.translate(-90 + sin(T) * 6, 0); sea(T); board("QUIZ NIGHT"); X.restore();
    const place = (n) => 1240 - n * 190 + x - 40; put("table", place(2) - 40, 545 + rise(T) - 6, 430, { turn: sin(T * 3) * .05 }); nan(place(2) - 40, 398 + rise(T) - beat(s) * 26, 150, { turn: sin(T * 6) * .16 });
    goat(place(0) + 70, 440 + sin(T * 5) * 14, 180, { turn: -.12 + sin(T * 5) * .08 }); [0, 1, 2, 3, 4].forEach((i, n) => { const p = place([1, 3.45, 4.4, 5.3, 6.2][n]); chip(all[i], p, 470 + sin(T * 6 - n * 1.1) * 34, 156, { turn: sin(T * 6 - n * 1.1 + 1) * .28 }); }); front(T);
    [0, 1, 3, 4, 5].forEach((n) => { const k = (T * 1.9 + n * .37) % 1; drops(k * .5, place(n) - 80, 520, 5, 230, n * 9); }); bubbles(T);
    say("RUB-A-DUB-DUB!", 800, 780, 150, T, S + 17.8, S + 19.3, { turn: sin(T * 8) * .02, fill: "#ffd45e" });
  }
  function glasses(T, s) { // "Hold up your glass"
    const t = s - 21.0, clink = s - 21.72; camera(800, 440, 1.1 + t * .02); shake(clink, 14); sea(T); board("QUIZ NIGHT"); const up = spring(t / .4);
    all.forEach((i, n) => { const x = row(n), y = 478 - beat(s, n) * 20, lean = clink > 0 ? exp(-clink * 5) * (n % 2 ? -26 : 26) : 0; chip(i, x, y, 160, { turn: sin(T * 4 + n) * .1 }); put("mug", x + 14 + lean, lerp(620, y - 172, up), 108, { turn: (n % 2 ? -.18 : .18) * up }); }); front(T);
    for (let n = 0; n < 4; n++) drops(clink, 268 + n * 354, 300, 12, 330, n * 17); bubbles(T); say("CHEERS!", 800, 800, 150, T, S + 21.72, S + 22.55);
  }
  function orders(T, s) { // "Last orders! We're going down fast!"
    const drop = s - 24.35; camera(800, 450, 1.0); shake(drop, 16); sea(T); board("LAST ORDERS!"); stools(T, (n) => 470 + sin(T * 2 + n) * 5 + easeIn((drop - noise(n) * .2) / .55) * 420); front(T); bubbles(T, 46);
    if (drop > .3) all.forEach((i, n) => drops(drop - .3 - noise(n) * .2, row(n), 510, 9, 420, n * 11)); say("GOING DOWN FAST!", 800, 800, 132, T, S + 24.2, S + 25.35, { fill: "#ffd45e" });
  }
  const TOPS = [410, 560, 480, 590, 520, 470, 580, 540];
  function up(T, s) { // once more round the chorus: up they all come, and the highest stool wins
    const t = s - AGAIN, a = t - .15, b = t - .79, glass = spring((t - 1.65) / .35), win = ease((t - 3.35) / .5), last = t - 5.55; camera(800, 450, 1 + win * .02); shake(a, 10); shake(b, 10); shake(last, 14); sea(T); board("LAST ORDERS!", win > .2 ? "The highest stool stays dry" : "");
    all.forEach((i, n) => { const v = lerp(1040, TOPS[n] + sin(T * 5 + n * 2) * 46 * (1 - win) - beat(s, n * .7) * 12 - (n ? 0 : win * 26), spring((n % 2 ? b : a) / .45)); stool(T, i, n, v); if (glass > 0) put("mug", row(n) + 58, v - lerp(20, 104, glass) - beat(s, n) * 14, 66, { turn: .12 }); });
    len(1420, 215 - beat(s, .4) * 24, 165, { turn: sin(T * 5) * .12 }); front(T); all.forEach((i, n) => drops(n % 2 ? b : a, row(n), 510, 12, 480, n * 13)); bubbles(T); if (last > 0) { confetti(T, 60, clamp(last * 4)); }
    say("HEY!", 420, 770, 210, T, S + AGAIN + .15, S + AGAIN + .74, { turn: -.08 }); say("HEY!", 1180, 770, 230, T, S + AGAIN + .79, S + AGAIN + 1.5, { turn: .07, fill: "#ffd45e" }); say("HOLD UP YOUR GLASS!", 800, 800, 128, T, S + AGAIN + 1.65, S + AGAIN + 3.2); say("HIGHEST ONE STAYS DRY!", 800, 800, 120, T, S + AGAIN + 3.35, S + AGAIN + 7.4, { fill: "#ffd45e" });
  }

  const song = [[0, outside], [2.05, party], [2.9, quiet], [4.1, goats], [7.35, grannys], [8.75, band], [10.15, tap], [11.75, wave], [13.5, (T, s) => hey(T, s, 13.5, "WHAT A CRAZY PUB!")], [16.45, swim], [19.5, (T, s) => hey(T, s, 19.5)], [21.0, glasses], [22.65, orders], [AGAIN, up]];
  return (T) => {
    const q = X.canvas.width / W, s = T - S; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#1c0e07"; X.fillRect(0, 0, W, H); X.save(); song.findLast(([a]) => s >= a)[1](T, s); X.restore();
    const out = clamp((T - PUB_FILM.length + .5) / .45); if (out) { X.fillStyle = `rgba(16,66,48,${out})`; X.fillRect(0, 0, W, H); }
  };
}

/** The winner's film. The first n of the eight stars are the winners; name goes on the sign. */
export function win(X, stars, n, name) {
  const { at, camera, shake, shadow, chip, goat, len, put, wall, glow, letters, say, beat, drops, row, sea, front, bubbles, board } = kit(X, stars, null);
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
