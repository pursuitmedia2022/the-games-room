// Last Orders' intro film (Kevin 2026-12-26, on the song: "Lets just do entering a pub and its crazy", then "great lets get the video").
// Somebody wants one quiet beer. Behind the door: a goat on the bar, Granny on the table, the band on the floor, and Leaky Len at the wrong tap.
// The pub floods, and the highest stool stays dry, which is the game. It stars the chips of whoever is playing. lib/film.js plays it; the voices, the
// effects and the song are one soundtrack (tools/sounds/beerfloodfilm.py), and the pictures come from tools/last-orders/filmpack.py and paint.py.
// TO CHANGE IT: edit the scenes, then film the slow TVs' copy again (tools/last-orders/film.mjs).
import { castOf } from "./film.js";
import { playerChipCanvas } from "./chips.js";

const W = 1600, H = 900, S = 6.1; // S = when the song starts. The scenes after it land on the word being sung.
const FACE = '"Lilita One"', DIR = "/brand/last-orders/", PICS = {}; let loading = null;
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n.split("/").pop()] = i; done(true); }; i.onerror = () => done(false); i.src = `${DIR}${n}.webp`; });
const FILES = [...["outside", "doorl", "doorr", "room", "fiddle", "bow", "accordion", "banjo", "drum", "table", "wave", "goat"].map((n) => `film/${n}`), "flood", "front", "mug", "seat", "legs", "len"];
const load = () => (loading ||= Promise.all([...FILES.map(pic), Promise.resolve(document.fonts?.load(`60px ${FACE}`)).catch(() => null)])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));
export const PUB_FILM = { label: "The Last Orders intro film", look: "pub", song: "quietbeer", length: S + 33.4, video: DIR + "film/intro.mp4", busy: S + 17.6, load, make };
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

export function pub(X, stars, granny) {
  const all = [...stars.keys()], pals = all.slice(1); // the first player is the one who only wanted a quiet beer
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

  /* ---------- outside: 0 to S ---------- */
  function outside(T) {
    const near = easeIn((T - 4.3) / 1.8), open = clamp((T - 5.25) / .32); camera(lerp(800, 804, near), lerp(450, 400, near), lerp(1.02 + T * .008, 3.1, near)); wall("outside");
    letters(58); X.fillStyle = "#5c1a10"; X.fillText("THE QUIET PINT", 805, 121);
    if (open) { X.save(); X.beginPath(); X.rect(690, 252, 229, 312); X.clip(); X.drawImage(PICS.room, 420, 40, 960, 860, 640, 236, 330, 330); glow(804, 400, 300, "255,214,120", .75); X.restore();
      const c = cos(open * 1.25); at(690, 408, () => X.drawImage(PICS.doorl, 0, -156, 111, 312), { sx: c, sy: 1 + open * .07 }); at(919, 408, () => X.drawImage(PICS.doorr, -118, -156, 118, 312), { sx: c, sy: 1 + open * .07 }); glow(804, 600, 420 * open, "255,206,110", .55 * open); }
    const go = ease(T / 1.9), step = clamp((T - 4.35) / .75), hops = T < 1.9 ? abs(sin(T * 8.3)) * 34 : step > 0 && step < 1 ? abs(sin(step * PI * 2)) * 30 : 0, x = lerp(-140, 800, go), y = lerp(676, 498, ease(step)), d = lerp(190, 118, ease(step));
    shadow(x, y + d * .52, d * .5); chip(0, x, y - hops - (T > 1.9 && T < 4.3 ? abs(sin(T * 3)) * 6 : 0), d, { turn: T < 1.9 ? .12 * sin(T * 8.3) : sin(T * 2) * .03 });
    say("What a day.", 800, 842, 84, T, 1.2, 2.75); say("One quiet beer…", 800, 842, 84, T, 2.95, 4.2); say("…and then straight home.", 800, 842, 84, T, 4.3, 5.65);
    const f = clamp((T - 5.72) / .36); if (f) { X.save(); const q = X.canvas.width / W; X.setTransform(q, 0, 0, q, 0, 0); X.fillStyle = `rgba(255,226,150,${f})`; X.fillRect(0, 0, W, H); X.restore(); }
  }

  /* ---------- the song: s = seconds into it ---------- */
  const SPOT = [[250, 640], [470, 590], [1130, 590], [1370, 640], [330, 770], [1290, 770], [690, 560]]; // the last place stays empty when Granny is up on the table
  const crowd = (s, o = {}) => pals.map((i, n) => [i, ...SPOT[n]]).filter((a) => !o.skip?.includes(a[1])).sort((a, b) => a[2] - b[2]).forEach(([i, x, y], n) => { const d = 150 + (y - 560) * .28; shadow(x, y + d * .53, d * .5); chip(i, x, y - beat(s, n * .5) * 58, d, { turn: sin(s * 4.2 + n * 2) * .2 }); });
  const bar = (s) => goat(610, 262 - beat(s) * 30, 118, { turn: sin(s * 8.4) * .14 });
  const table = (s, x = 800, y = 660, w = 520) => { shadow(x, y - 4, w * .5); put("table", x, y, w, { foot: true }); nan(x, y - w * .31 - w * .19 - beat(s, .3) * w * .1, w * .34, { turn: sin(s * 8.4) * .2 }); };
  const playing = (s, x, y, k = 1) => { // the instruments, playing themselves
    const j = beat(s) * 14 * k; put("accordion", x - 330 * k, y - j, 210 * k, { turn: sin(s * 8.4) * .08, sx: 1 + sin(s * 8.4) * .14 }); put("banjo", x - 130 * k, y - 20 * k - j, 116 * k, { turn: .4 + sin(s * 17) * .05 }); put("drum", x + 90 * k, y, 180 * k, { sx: 1 + beat(s) * .05, sy: 1 + beat(s) * .05 }); put("fiddle", x + 290 * k, y - 10 * k - j, 100 * k, { turn: -.5 }); put("bow", x + 290 * k + sin(s * 17) * 40 * k, y - 14 * k - j, 26 * k, { turn: .95 }); };

  function party(T, s) { // the door opens on this
    camera(800, 460, lerp(1.35, 1.02, easeOut(s / .9))); shake(s, 14); wall("room"); bar(s); crowd(s, { skip: [690] }); table(s, 800, 720, 420); confetti(T);
    const f = 1 - clamp(s / .3); if (f) { X.fillStyle = `rgba(255,226,150,${f})`; X.fillRect(-200, -200, 2000, 1300); }
  }
  function quiet(T, s) { // "I walked in the pub for a quiet beer"
    const t = s - 1.3; X.save(); camera(800, 430, 1.3 + t * .03); wall("room"); bar(s); crowd(s, { skip: [690, 330, 1290] }); X.restore(); X.fillStyle = "rgba(60,20,4,.22)"; X.fillRect(0, 0, W, H); confetti(T, 30);
    const u = (n, a, long) => clamp((t - a) / long), fly = (n, a, y, d, back) => { const q = u(n, a, .8); if (q > 0 && q < 1) chip(all[n % all.length], back ? lerp(1750, -150, q) : lerp(-150, 1750, q), y - sin(q * PI) * 190, d, { turn: (back ? -1 : 1) * q * 8 }); };
    fly(3, .15, 380, 170); fly(5, 1.05, 420, 190, true);
    shadow(800, 830, 210); const lean = T > S + 2.7 ? .05 : -.04; chip(0, 800, 590 + (1 - spring(t / .3)) * 420, 410, { turn: lean + sin(T * 2) * .01, sy: t % 1.3 > .62 && t % 1.3 < .7 ? .97 : 1 });
    const q = u(0, 1.85, .7); if (q > 0 && q < 1) put("banjo", lerp(-120, 1720, q), 430 - sin(q * PI) * 230, 150, { turn: q * 12 });
    say("ONE. QUIET. BEER.", 800, 120, 120, T, S + 2.62, S + 4.05);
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
  const row = (n) => 180 + [4, 0, 1, 2, 3, 5, 6, 7][n] * 177; // where each player floats: the first one near the middle
  const rise = (T) => sin(T * 1.9) * 7;
  const sea = (T, up = 0) => { X.drawImage(PICS.flood, -400, -200, 2296, 1372); X.save(); X.globalCompositeOperation = "multiply"; X.fillStyle = "rgb(58,78,140)"; X.beginPath(); X.moveTo(-60, -20); X.lineTo(50, 28); X.lineTo(50, 330); X.lineTo(-60, 330); X.fill(); X.fillRect(946, 190, 40, 150); X.restore(); if (up) X.drawImage(PICS.flood, 0, 1000, 2755, 646, -400, 634 - up, 2296, 538 + up); };
  const front = (T, up = 0) => { X.drawImage(PICS.front, 0, 468 + rise(T) - up, W, 432 + up); };
  const bubbles = (T, n = 30, top = 500) => { for (let i = 0; i < n; i++) { const y = 900 - ((noise(i) * 460 + T * (60 + noise(i * 3) * 90)) % (900 - top)), x = noise(i * 7) * W + sin(T * 3 + i) * 8, r = 3 + noise(i * 5) * 9; X.fillStyle = "rgba(255,226,130,.3)"; X.strokeStyle = "rgba(255,240,190,.75)"; X.lineWidth = 1.6; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill(); X.stroke(); } };
  const board = (text, small) => { X.fillStyle = "#4a130b"; let z = 104; letters(z); const m = X.measureText(text).width; if (m > 540) letters(z *= 540 / m); X.fillText(text, 454, small ? 180 : 212); if (small) { letters(41); X.fillStyle = "#a81b2a"; X.fillText(small, 454, 268); } };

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
  /** Everybody on a bar stool. y(n) = where the seat is. */
  const stools = (T, y, mugs) => all.forEach((i, n) => { const x = row(n), v = y(n); X.drawImage(PICS.legs, x - 62, v + 24, 124, 350); X.drawImage(PICS.seat, x - 62, v - 9, 124, 42); chip(i, x, v - 52, 112, { turn: sin(T * 3 + n) * .07 }); });
  function orders(T, s) { // "Last orders! We're going down fast!"
    const drop = s - 24.35; camera(800, 450, 1.0); shake(drop, 16); sea(T); board("LAST ORDERS!"); stools(T, (n) => 470 + sin(T * 2 + n) * 5 + easeIn((drop - noise(n) * .2) / .55) * 420); front(T); bubbles(T, 46);
    if (drop > .3) all.forEach((i, n) => drops(drop - .3 - noise(n) * .2, row(n), 510, 9, 420, n * 11)); say("GOING DOWN FAST!", 800, 800, 132, T, S + 24.2, S + 25.35, { fill: "#ffd45e" });
  }
  function oops(T, s) { // nobody left but Len
    const t = s - 25.4, talk = s > 25.6 && s < 27.5; camera(lerp(800, 1000, ease(t)), 400, lerp(1, 1.4, ease(t / .8))); sea(T); board("LAST ORDERS!"); [[690, 2], [1300, 4]].forEach(([x, n]) => { X.save(); X.beginPath(); X.rect(0, 0, W, 545); X.clip(); chip(all[n], x, 640 + sin(T * 2 + n) * 14, 170); X.restore(); });
    len(1010, 425 + (1 - spring((t - .1) / .4)) * 260 + rise(T) - (talk ? abs(sin(T * 11)) * 12 : 0), 210, { turn: sin(T * 2.4) * .08 }); front(T); drops(t - .1, 1010, 510, 14, 340, 5); bubbles(T, 40);
    say("Oh no.", 800, 800, 100, T, S + 25.65, S + 26.5); say("Wrong tap.", 800, 800, 118, T, S + 26.75, S + 27.6, { fill: "#ffd45e" });
  }
  const TOPS = [410, 560, 480, 590, 520, 470, 580, 540];
  function up(T, s) { // "Get on a stool! Highest one stays dry!"
    const t = s - 27.7, win = ease((s - 29.1) / .5); camera(800, 450, 1.0); sea(T); board("LAST ORDERS!", s > 29.0 ? "The highest stool stays dry" : ""); stools(T, (n) => lerp(960, TOPS[n] + sin(T * 5 + n * 2) * 16 * (1 - win) - (n ? 0 : win * 26), spring((t - .1 - n * .05) / .5))); front(T); all.forEach((i, n) => drops(t - .15 - n * .05, row(n), 510, 9, 420, n * 13)); bubbles(T);
    if (win > 0) { put("mug", row(0) + 98, 300 - sin(T * 3) * 5, 96 * spring((s - 29.1) / .3)); } len(1390, 262 + sin(T * 3) * 6 - (s < 31.1 ? abs(sin(T * 11)) * 12 : 0), 190, { turn: sin(T * 2.4) * .06 });
    say("GET ON A STOOL!", 960, 810, 122, T, S + 27.95, S + 29.15); say("HIGHEST ONE STAYS DRY!", 800, 810, 116, T, S + 29.25, S + 31.6, { fill: "#ffd45e" }); say("One quiet beer.", 800, 810, 104, T, S + 31.6, S + 33.4);
  }

  const song = [[0, party], [1.3, quiet], [4.1, goats], [7.35, grannys], [8.75, band], [10.15, tap], [11.75, wave], [13.5, (T, s) => hey(T, s, 13.5, "WHAT A CRAZY PUB!")], [16.45, swim], [19.5, (T, s) => hey(T, s, 19.5)], [21.0, glasses], [22.65, orders], [25.4, oops], [27.7, up]];
  return (T) => {
    const q = X.canvas.width / W, s = T - S; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#1c0e07"; X.fillRect(0, 0, W, H); X.save(); if (s < 0) outside(T); else song.findLast(([a]) => s >= a)[1](T, s); X.restore();
    const out = clamp((T - PUB_FILM.length + .5) / .45); if (out) { X.fillStyle = `rgba(16,66,48,${out})`; X.fillRect(0, 0, W, H); }
  };
}
