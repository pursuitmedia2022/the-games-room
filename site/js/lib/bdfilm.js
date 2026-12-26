// Balls Deep's intro film, "Just a Few Quiet Friends" (Kevin's pick 2026-12-26). It is the song from start to finish, with nobody talking (Kevin: "more... music and fun intro.
// Doesnt need much of a premise"): Mum and Dad go off on holiday, seven guests have been behind the sofas all along, the front door comes off, and the song lists
// everything that gets broken. Headlights in the driveway! Everybody act normal.
// It stars the chips of whoever is playing. lib/film.js plays it; the song and the effects are one soundtrack (tools/sounds/housepartyfilm.py), and the pictures
// come from tools/balls-deep/filmpack.py. TO CHANGE IT: edit the scenes, then film the slow TVs' copy again (tools/balls-deep/film.mjs).
import { castOf } from "./film.js";

const W = 1600, H = 900, LEN = 40.6, BANG = 3.95, LAST = 37.3; // the scenes land on the words being sung. LAST: one more line of the song, with the logo
const MARK = '"Permanent Marker"', DIR = "/brand/balls-deep/", PICS = {}; let loading = null;
const pic = (n, key = n.split("/").pop()) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[key] = i; done(true); }; i.onerror = () => done(false); i.src = `${n[0] === "/" ? "" : DIR}${n}.webp`; });
// what breaks, and where it sits in the painting (the game's own pictures, 24 units lower than on its stage)
const BROKEN = { cat: [238, 112, 198, 220], lamp: [78, 108, 158, 290], vase: [0, 404, 176, 296], curtainl: [434, 72, 128, 330], gnome: [598, 362, 118, 78], sofal: [126, 384, 522, 200], palm: [1152, 194, 330, 240], sofar: [972, 392, 528, 220] };
const FILES = [...["tidy", "party", "house", "mum", "dad", "ref", "chad", "tina", "nanagin", "bouncer", "steve", "door", "keg", "horse", "cases", "car", "pizza", "fish", "fluff", "shard", "book", "fishbowl"].map((n) => `film/${n}`), "cup", ...Object.keys(BROKEN).map((n) => `x-${n}`)];
/** Fetch everything the film needs, while people are still in the lobby. */
const load = () => (loading ||= Promise.all([...FILES.map((n) => pic(n)), pic("/brand/hubs/games/balls-deep", "logo"), Promise.resolve(document.fonts?.load(`60px ${MARK}`)).catch(() => null)])
  .then((l) => { const ok = l.slice(0, FILES.length + 1).every(Boolean); if (!ok) loading = null; return ok; }));

export const PARENTS_FILM = { label: "Balls Deep intro film", song: "quietfriends", length: LEN, video: DIR + "film/intro.mp4", busy: 4.9, load, make: async (ctx, players) => intro(ctx, await castOf(players)) };

const { sin, cos, abs, PI, exp, floor, min, max } = Math;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - floor(s); };
const during = (T, ...spans) => spans.some(([a, b]) => T > a && T < b);
const BEAT = 60 / 85, beat = (s) => (((s - .05) / BEAT) % 1 + 1) % 1, hop = (s, i = 0) => abs(sin(PI * ((s - .05) / BEAT + (i % 2) * .5))); // the song goes at 170, and nobody can jump that fast

export function intro(X, stars) {
  const all = [...stars.keys()], CREW = ["chad", "tina", "steve", "ref", "bouncer"];
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  /** Look at x, y; it never looks past the edge of the painting. */
  const camera = (x, y, zoom) => { const hw = W / 2 / zoom, hh = H / 2 / zoom; X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-clamp(x, hw, W - hw), -clamp(y, hh, H - hh)); };
  const shake = (t, much = 16) => { if (t >= 0 && t < .45) { const k = much * (1 - t / .45); X.translate(W / 2, H / 2); X.scale(1 + k / 300, 1 + k / 300); X.translate(-W / 2 + sin(t * 95) * k, -H / 2 + cos(t * 80) * k * .8); } };
  const shadow = (x, y, w, a = .35) => { X.fillStyle = `rgba(18,4,14,${a})`; X.beginPath(); X.ellipse(x, y, w, w * .14, 0, 0, 7); X.fill(); };
  const tint = (c) => { X.fillStyle = c; X.fillRect(-400, -400, W + 800, H + 800); };
  /** One of the players. x, y = the middle of the chip, d = how wide it is. */
  const chip = (i, x, y, d, o) => at(x, y, () => X.drawImage(stars[i].chip, -d * .72, -d * .83, d * 1.44, d * 1.5), o);
  /** Mum, Dad or one of the guests, measured the same way. */
  const guest = (n, x, y, d, o) => at(x, y, () => { const k = d / 330; X.drawImage(PICS[n], -280 * k, -357 * k, 560 * k, 536 * k); }, o);
  const put = (n, x, y, w, o = {}) => { const p = PICS[n], h = w * p.height / p.width; at(x, y, () => X.drawImage(p, -w / 2, -h / 2, w, h), o); };
  const glow = (x, y, r, c, a) => { const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); };
  const lit = (fn) => { X.save(); X.globalCompositeOperation = "lighter"; fn(); X.restore(); };
  const flash = (t, a = .9) => { if (t >= 0 && t < .3) { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = `rgba(255,236,250,${a * (1 - t / .3)})`; X.fillRect(0, 0, X.canvas.width, X.canvas.height); X.restore(); } };
  const ball = (x, y, r) => { X.fillStyle = "#fff"; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill(); X.fillStyle = "rgba(170,120,170,.35)"; X.beginPath(); X.arc(x + r * .12, y + r * .16, r * .84, .2, 2.6); X.fill(); };
  const cup = (x, y, w, o) => put("cup", x, y - w * .63, w, o); // stands on y

  const room = (n = "party", broken = []) => { X.drawImage(PICS[n], 0, 0, W, H); broken.forEach((b) => X.drawImage(PICS[`x-${b}`], ...BROKEN[b])); };
  /** The table again, over whoever stands behind it. */
  const table = (n = "party") => { X.save(); X.beginPath(); X.moveTo(138, 636); X.lineTo(150, 618); X.lineTo(262, 550); X.lineTo(1372, 550); X.lineTo(1470, 618); X.lineTo(1486, 640); X.lineTo(1476, 692); X.lineTo(150, 692); X.closePath(); X.clip(); X.drawImage(PICS[n], 0, 0, W, H); X.restore(); };
  /** The two sofas again, over whoever hides behind them. */
  const sofas = (n) => { X.save(); X.beginPath(); X.moveTo(132, 600); X.lineTo(128, 440); X.quadraticCurveTo(140, 402, 200, 400); X.quadraticCurveTo(390, 384, 560, 396); X.quadraticCurveTo(584, 410, 580, 446); X.lineTo(640, 462); X.lineTo(640, 600); X.closePath(); X.moveTo(982, 600); X.lineTo(980, 462); X.lineTo(1072, 446); X.quadraticCurveTo(1070, 404, 1100, 396); X.quadraticCurveTo(1290, 384, 1490, 402); X.quadraticCurveTo(1526, 410, 1528, 450); X.lineTo(1540, 600); X.closePath(); X.clip(); X.drawImage(PICS[n], 0, 0, W, H); X.restore(); };
  /** The disco lights, in time with the song. */
  const COL = ["255,60,170", "90,120,255", "255,170,60", "150,70,255", "60,220,230"];
  const disco = (s, a = 1) => lit(() => {
    const p = 1 - beat(s * 2); for (let i = 0; i < 6; i++) { const dir = PI / 2 + sin(s * 1.3 + i * 1.9) * .95, L = 1300; X.save(); X.translate(150 + i * 260, -60); X.rotate(dir); const g = X.createLinearGradient(0, 0, L, 0); g.addColorStop(0, `rgba(${COL[i % 5]},${(.2 + p * .16) * a})`); g.addColorStop(1, `rgba(${COL[i % 5]},0)`); X.fillStyle = g; X.beginPath(); X.moveTo(0, -8); X.lineTo(L, -120); X.lineTo(L, 120); X.lineTo(0, 8); X.fill(); X.restore(); }
    for (let i = 0; i < 26; i++) { const x = (noise(i) * 1900 + s * 90 * (i % 2 ? 1 : -1) + 9000) % 1900 - 150, y = noise(i * 7) * 860; X.fillStyle = `rgba(${COL[i % 5]},${.2 * a})`; X.beginPath(); X.ellipse(x, y, 24, 14, .5, 0, 7); X.fill(); }
  });
  const confetti = (t, n = 60, seed = 0) => { if (t < 0) return; for (let i = 0; i < n; i++) { const u = noise(i + seed), x = u * W + sin(t * 2 + i) * 40, y = -60 + ((t * (190 + noise(i * 3) * 170) + noise(i * 5) * 700) % (H + 120)); at(x, y, () => { X.fillStyle = `rgb(${COL[i % 5]})`; X.fillRect(-9, -5, 18, 10); }, { turn: t * 4 + i, sy: cos(t * 7 + i) }); } };
  /** Bits flying off something that has just broken, t seconds ago. */
  const bits = (x, y, t, n, colours, size = 16, far = 420, round = false) => { if (t < 0 || t > 1.3) return; for (let i = 0; i < n; i++) { const a = -PI * noise(i * 3 + n), v = far * (.4 + noise(i * 7)), px = x + cos(a) * v * t * 1.5, py = y + sin(a) * v * t * 1.7 + 760 * t * t * (round ? .5 : 1); X.globalAlpha = clamp((1.3 - t) / .4); at(px, py, () => { const z = size * (.5 + noise(i * 11)); X.fillStyle = colours[i % colours.length]; X.beginPath(); if (round) X.arc(0, 0, z, 0, 7); else { X.moveTo(-z, z * .5); X.lineTo(z * .2, -z); X.lineTo(z, z * .7); } X.fill(); }, { turn: t * 9 * (i % 2 ? 1 : -1) + i }); } X.globalAlpha = 1; };
  /** The same with a picture: sofa stuffing floats, china does not. */
  const fling = (n, x, y, t, many, size, far, fall) => { if (t < 0 || t > 1.4) return; for (let i = 0; i < many; i++) { const a = -PI * noise(i * 3 + many), v = far * (.4 + noise(i * 7)); X.globalAlpha = clamp((1.4 - t) / .4); put(n, x + cos(a) * v * t * 1.5, y + sin(a) * v * t * 1.7 + fall * t * t, size * (.5 + noise(i * 11)), { turn: t * (fall > 500 ? 8 : 2) * (i % 2 ? 1 : -1) + i }); } X.globalAlpha = 1; };
  const sweat = (x, y, d, t) => { for (let i = 0; i < 3; i++) { const u = (t * .9 + i * .37) % 1; X.globalAlpha = 1 - u; at(x + d * (.42 + i * .07) * (i % 2 ? -1 : 1), y - d * .3 + u * d * .5, () => { X.fillStyle = "#8fdcff"; X.beginPath(); X.moveTo(0, -d * .075); X.quadraticCurveTo(d * .05, 0, 0, d * .035); X.quadraticCurveTo(-d * .05, 0, 0, -d * .075); X.fill(); }); } X.globalAlpha = 1; };
  const notes = (x, y, s) => { X.fillStyle = "#ffd9f2"; X.font = "700 54px sans-serif"; X.textAlign = "center"; for (let i = 0; i < 6; i++) { const u = (s * .55 + i / 6) % 1; X.globalAlpha = sin(u * PI); X.fillText(i % 2 ? "♪" : "♫", x + (noise(i) - .5) * 240 + sin(u * 6 + i) * 30, y - u * 260); } X.globalAlpha = 1; };

  /** Words in big marker pen with a dark edge. They stay put while the camera moves. */
  function say(text, x, y, size, T, from, to, { turn = 0, fill = "#fffbf2", edge = "#23071c" } = {}) {
    const t = T - from; if (t < 0 || T > to) return; const k = lerp(.7, 1, spring(t / .2)), q = X.canvas.width / W;
    X.save(); X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = clamp(t / .05) * clamp((to - T) / .08); X.translate(x, y); X.rotate(turn); X.scale(k, k); X.font = `400 ${size}px ${MARK}`; X.textAlign = "center"; X.textBaseline = "middle"; X.lineJoin = "round";
    X.strokeStyle = edge; X.lineWidth = size * .24; X.strokeText(text, 0, 0); X.fillStyle = fill; X.fillText(text, 0, 0); X.restore();
  }
  /** What the song sings, along the bottom. */
  const sing = (text, s, from, to) => say(text, 800, 824, 66, s, from, to, { fill: "#ffe15a" });

  /* ---------- drawn things ---------- */
  /** A pizza from above, r = half its width. */
  const pizza = (x, y, r, o) => put("pizza", x, y, r * 2, o);
  /** A very dull book held up in front of somebody, w wide. */
  const BOOKS = ["SOUP", "GRAVEL", "TAX LAW", "MOSS", "FOG", "BEIGE", "FONTS", "SOCKS"], BIND = ["#8c2f3d", "#2f5d8c", "#3d7a4a", "#8a6a24", "#5d3d8a", "#a5562a", "#2b7478", "#6b6b72"];
  const book = (i, x, y, w, o) => at(x, y, () => { const h = w * .8; X.drawImage(bound(i), -w / 2, -h / 2, w, h); }, o);
  const covers = []; const bound = (i) => (covers[i % 8] ||= (() => { // the same painted book in eight colours, with a title
    const c = document.createElement("canvas"), g = c.getContext("2d"); c.width = 400; c.height = 320; g.drawImage(PICS.book, 0, 0, 400, 320); g.globalCompositeOperation = "color"; g.globalAlpha = .8; g.fillStyle = BIND[i % 8]; g.fillRect(0, 0, 400, 320); g.globalAlpha = 1; g.globalCompositeOperation = "destination-in"; g.drawImage(PICS.book, 0, 0, 400, 320);
    g.globalCompositeOperation = "source-over"; g.fillStyle = "#ffe9b0"; g.font = `400 84px ${MARK}`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(BOOKS[i % 8], 204, 164, 290); return c;
  })());
  /* ---------- before the party ---------- */
  function goodbye(T) { // off on holiday, and nobody is to touch anything
    const go = easeIn((T - 1.75) / 1.1), out = go * 1500; camera(800, 480, 1.16 - T * .03); room("tidy"); hiders(T, "tidy"); for (const i of [6, 7]) low(T, i);
    const scold = T < 1.7 ? abs(sin(T * 8.9)) * 16 : 0; at(830 + out, 0, () => { shadow(0, 716, 125); guest("mum", 0, 560 - scold, 270, { turn: sin(T * 8.9) * .07 }); });
    at(1140 + out * .9, 0, () => { shadow(20, 716, 125); put("cases", 100, 650, 190, { turn: sin(T * 8.9) * .03 }); guest("dad", -10, 575 - hop(T) * 16, 215, { turn: sin(T * 4.45) * .08 }); });
    const party = T > 3.15, glee = party ? sin(clamp((T - 3.15) / .5) * PI) * 100 : 0; shadow(420, 722, 95); chip(0, 420, 610 - hop(T, 1) * 14 - glee, 200, { turn: sin(T * 8.9) * .1 }); sing("The parents are away!", T, 1.6, 3.12); say("HEY!", 800, 190, 210, T, 3.15, BANG, { turn: -.05, fill: "#ff7cc4" });
  }
  /** The first player and the seven who were hiding the whole time. */
  const HIDE = [null, [250, 372, 3.05], [500, 372, 3.12], [1190, 372, 3.08], [1420, 372, 3.16], [1015, 330, 3.2], [610, 590, 3.1], [1010, 590, 3.18]];
  const hiders = (T, n) => { const up = (i) => spring((T - HIDE[i][2]) / .32) * (T > HIDE[i][2]), one = (i, d, far) => { const [x, y] = HIDE[i], u = up(i); if (u) chip(i, x, y + (1 - u) * far, d, { turn: sin(T * 3 + i) * .04 }); }; for (const i of [1, 2, 3, 4]) one(i, 112, 130); X.save(); X.beginPath(); X.rect(940, 100, 200, 340); X.clip(); one(5, 104, 190); X.restore(); sofas(n); };
  const low = (T, i) => { const u = spring((T - HIDE[i][2]) / .3) * (T > HIDE[i][2]); if (u) { X.save(); X.beginPath(); X.rect(0, 0, W, 560); X.clip(); chip(i, HIDE[i][0], 505 + (1 - u) * 170, 118); X.restore(); } }; // these two were under the table
  function bang(T) {
    const t = T - BANG; shake(t, 40); shake(t - .5, 22); camera(800, 470, 1.1); room("party"); disco(T, .8); hiders(T, "party"); lit(() => { const g = X.createLinearGradient(1600, 0, 500, 0); g.addColorStop(0, "rgba(255,70,190,.75)"); g.addColorStop(1, "rgba(150,60,255,0)"); X.fillStyle = g; X.beginPath(); X.moveTo(1600, 60); X.lineTo(300, 380); X.lineTo(300, 900); X.lineTo(1600, 900); X.fill(); });
    for (const i of [6, 7]) chip(i, HIDE[i][0], 470 - exp(-t * 4) * 60, 118); table(); chip(0, 470, 600 - sin(clamp(t / .5) * PI) * 90, 200, { turn: -.12 });
    CREW.forEach((n, i) => { const u = easeOut((t - .22 - i * .06) / .35); guest(n, lerp(1900, [1010, 1500, 1330, 1170, 1420][i], u), [520, 470, 330, 330, 660][i] - abs(sin(T * 10 + i)) * 16, [150, 160, 150, 145, 190][i], { turn: sin(T * 7 + i) * .06 }); });
    const h = easeOut((t - .6) / .4); if (h > 0) put("horse", lerp(2000, 1490, h), 300, 430, { sx: -1 });
    const u = easeOut((t - .3) / .35); at(lerp(2000, 860, u), 0, () => { shadow(0, 806, 120, .45); put("keg", 0, 700, 150); guest("nanagin", 0, 520 - abs(sin(T * 10)) * 14, 230, { turn: sin(T * 6) * .08 }); });
    if (t < .95) { const a = t / .42, z = t < .42 ? lerp(120, 620, a * a) : 620 + (t - .42) * 900; put("door", t < .42 ? lerp(1500, 760, a) : 760 - (t - .42) * 260, t < .42 ? lerp(330, 430, a) - sin(a * PI) * 130 : 430 + easeIn((t - .42) / .5) * 1300, z, { turn: t * -7 }); }
    bits(1420, 380, t, 26, ["#1f5a36", "#d8b98a", "#163f26"], 20, 620); flash(t); say("BANG!", 420, 210, 210, T, BANG, BANG + .8, { turn: -.12, fill: "#ff5fb4" });
  }

  /* ---------- the song ---------- */
  const STAND = [250, 405, 560, 715, 885, 1040, 1195, 1350];
  /** The whole party: the players behind the table, and the guests in front of it. */
  function crowd(s, up = 0, broken = []) {
    room("party", broken); disco(s); all.forEach((i) => chip(i, STAND[i], 482 - hop(s, i) * 42 - up * 70, 122, { turn: sin(s * 4.45 + i) * .12 })); table();
    lit(() => glow(800, 640, 520, "255,70,190", .12 * (1 - beat(s))));
  }
  const keggy = (s, x, up = 0) => { shadow(x, 838, 110, .45); put("keg", x, 750, 132); guest("nanagin", x, 580 - hop(s) * 20 - up * 50, 205, { turn: sin(s * 4.45) * .1 }); };
  const front = (s, up = 0) => { [["chad", 200, 700], ["tina", 470, 742], ["steve", 1130, 742], ["ref", 1400, 700]].forEach(([n, x, y], i) => { shadow(x, y + 92, 78, .4 - hop(s, i) * .15); guest(n, x, y - hop(s, i) * 46 - up * 80, 164, { turn: sin(s * 4.45 + i * 2) * .12 }); }); };
  const hey = (s, ...ts) => max(0, ...ts.map((t) => (s > t && s < t + .45 ? sin((s - t) / .45 * PI) : 0)));
  function away2(T, s) { // down the front with the guests
    const up = hey(s, 5.75); camera(800, 520, 1.45 + sin(s * 2) * .03 + up * .06); crowd(s, up); put("horse", 1190, 420, 330, { sx: -1, turn: sin(s * 4.45) * .03 });
    [["steve", 480, 560, 200], ["tina", 1110, 600, 200], ["chad", 640, 640, 220], ["ref", 960, 640, 200]].forEach(([n, x, y, d], i) => guest(n, x + sin(s * 2.2 + i) * 22, y - hop(s, i) * 44 - up * 60, d, { turn: sin(s * 4.45 + i * 2) * .16 }));
    confetti(s, 50, 9); say("THE PARENTS ARE AWAY!", 800, 130, 112, s, 5.0, 6.3, { fill: "#ffe15a", turn: .02 }); say("HEY!", 270, 290, 150, s, 5.75, 6.3, { turn: -.14 });
  }
  function pizzas(T, s) {
    const t = s - 6.3; camera(1130, 250, 1.62); room(); disco(s, .6); const THROW = [[900, 6.55, 1], [1090, 6.95, 2], [1250, 7.4, 3], [1010, 7.75, 4]];
    THROW.forEach(([x, from, i]) => { const u = (s - from) / .42; if (u < 0) return; const y = lerp(470, 42, easeOut(u)); if (u < 1) return pizza(x, y, 52, { turn: u * 9, sy: lerp(1, .4, u) }); const drip = clamp((u - 1) / 2.5); X.strokeStyle = "#ffd873"; X.lineCap = "round"; for (let k = -1; k < 2; k++) { X.lineWidth = 9 - abs(k) * 2; X.beginPath(); X.moveTo(x + k * 26, 50); X.lineTo(x + k * 26, 58 + drip * (50 + noise(i * 5 + k) * 60)); X.stroke(); } const w = 1 + exp(-(u - 1) * 5) * .3; pizza(x, 42, 58, { sy: .3 / w, sx: w }); });
    [1, 2, 3, 4].forEach((i, k) => { const [x, from] = THROW[k], j = clamp(1 - abs(s - from) / .22); chip(i, x, 452 - j * 46 - hop(s, i) * 12, 112, { turn: sin(s * 4.45 + i) * .08, sy: 1 + j * .1 }); }); bits(1010, 60, s - 8.17, 8, ["#ffcf5a", "#c2321f"], 12, 160, true); sing("There's pizza on the ceiling", s, 6.4, 8.15);
  }
  function goldfish(T, s) {
    const t = s - 8.2; camera(976, 380, 2.1); room(); X.setTransform(X.canvas.width / W, 0, 0, X.canvas.width / W, 0, 0); tint("rgba(40,6,50,.34)"); disco(s, .7); const w = 690 * (1 + (1 - beat(s)) * .02), y = 395; X.fillStyle = "rgba(20,4,18,.4)"; X.beginPath(); X.ellipse(800, y + 300, 250, 34, 0, 0, 7); X.fill();
    put("fishbowl", 800, y, w); at(800 + sin(s * 4.45) * 50, y + 55 - hop(s) * 60, () => put("fish", 0, 0, 330, { sx: 1 + sin(s * 18) * .04 }), { turn: sin(s * 8.9) * .18 });
    for (let i = 0; i < 9; i++) { const u = (s * .7 + i / 9) % 1; X.strokeStyle = `rgba(255,255,255,${.8 * (1 - u)})`; X.lineWidth = 4; X.beginPath(); X.arc(985 + sin(u * 9 + i) * 24, y + 90 - u * 190, 6 + i % 3 * 4, 0, 7); X.stroke(); } if (t > .1) sing("and the goldfish wants to stay", s, 8.3, 10.05);
  }
  function outside(T, s) { // the whole house is jumping
    const t = s - 10.1, h = hop(s), sq = 1 + h * .035; camera(800, 470, 1.1 + t * .04); at(0, 760, () => X.drawImage(PICS.house, 0, -760, W, H), { sy: sq });
    lit(() => { const n = floor(s / BEAT * 2); [[600, 270, 130], [955, 270, 120], [600, 490, 170], [944, 520, 80]].forEach(([x, y, r], i) => glow(x, y, r * 1.5, COL[(n + i) % 5], .5 * (1 - beat(s * 2)) + .15)); }); notes(480, 180, s);
    [["star", 1], ["bouncer"], ["star", 3], ["horse"], ["tina"], ["star", 5], ["steve"], ["star", 7]].forEach(([n, i], k) => { const u = (t + 1.5 - k * .42) / 1.9; if (u < 0 || u > 1) return; const z = lerp(1, .3, u), x = lerp(1120, 946, u ** .8), y = lerp(950, 545, u ** .75) - hop(s * 1.5, k) * 26 * z; X.globalAlpha = clamp((1 - u) / .08); shadow(x, lerp(1020, 580, u ** .75), 60 * z); if (n === "star") chip(i, x, y, 150 * z); else if (n === "horse") put("horse", x, y - 40 * z, 300 * z, { sx: -1, turn: sin(s * 9) * .05 }); else guest(n, x, y, 160 * z); X.globalAlpha = 1; });
    if (t > 1.2) { const u = (t - 1.2) / 1.1; pizza(lerp(955, 1500, u), 270 - sin(clamp(u) * PI) * 170 + u * u * 420, 34, { turn: u * 11, sy: .7 }); }
  }
  function sofa(T, s) {
    const HIT = 14.12, b = s - HIT; shake(b, 26); camera(400, 430, 1.95); room("party", b > 0 ? ["sofal"] : []); disco(s, .5);
    [["g", "chad", 250], ["s", 2, 390], ["s", 6, 520]].forEach(([k, n, x], i) => { const y = b < 0 ? 380 - abs(sin(s * 6.4 + i * .5)) * 120 : lerp(300, 440, clamp(b / .15)) - (b > .15 ? sin(clamp((b - .15) / .4) * PI) * 20 : 0); (k === "g" ? guest : chip)(n, x, y, 116, { turn: b > 0 ? [-.35, .1, .4][i] : sin(s * 6 + i) * .2 }); });
    fling("fluff", 390, 450, b, 19, 66, 520, 330); sing("Sorry 'bout the sofa!", s, 13.1, 14.68);
  }
  function vase(T, s) {
    const HIT = 15.62, b = s - HIT; shake(b, 24); camera(250, 480, 2.15); room("party", b > 0 ? ["sofal", "vase"] : ["sofal"]); disco(s, .4); const u = (s - 14.95) / (HIT - 14.95);
    chip(0, lerp(720, 330, easeOut((s - 15.0) / .75)), 520 - sin(clamp((s - 15.0) / .75) * PI) * 80, 170, { turn: b > 0 ? -.5 : -.3 }); if (u > 0 && u < 1) ball(lerp(620, 80, u), 330 + u * u * 200 - sin(u * PI) * 60, 15); else if (b > 0) ball(80 + b * 260, 530 - sin(clamp(b / .6) * PI) * 150 + b * 90, 15);
    fling("shard", 82, 530, b, 15, 46, 430, 760); sing("Sorry 'bout the vase!", s, 14.85, 16.45); say("NOOO!", 1090, 300, 170, s, 15.7, 16.45, { turn: .1, fill: "#bdf0ff" });
  }
  function gallop(T, s) { // nobody knows whose horse it is
    const t = s - 16.5, x = lerp(-330, 1930, t / 1.72); camera(800, 480, 1.08); room("party", ["sofal", "vase"]); disco(s, .7); all.forEach((i) => chip(i, STAND[i], 486 - clamp(1 - abs(STAND[i] - x) / 260) * 60, 120, { turn: clamp((x - STAND[i]) / 500, -.22, .22) })); table();
    at(x, 520 - abs(sin(s * 10)) * 26, () => { put("horse", 0, 60, 600); guest("nanagin", -60, -165, 180, { turn: sin(s * 10) * .1 }); }, { turn: sin(s * 10) * .03 }); say("GIDDY UP!", 800, 96, 112, s, 16.75, 18.15, { fill: "#dcc4ff", turn: -.03 });
  }
  function gnome(T, s) {
    const HIT = 20.75, b = s - HIT, gone = b > 0; shake(b, 22); camera(660, 400, 2.5 + ease((s - 18.2) / 2.4) * .3); room("party", gone ? ["sofal", "vase", "gnome"] : ["sofal", "vase"]); disco(s, .35);
    [[18.75, 540, 330], [19.5, 760, 350]].forEach(([f, to, y]) => { const u = (s - f) / .5; if (u > 0 && u < 1) ball(to > 650 ? lerp(480, 860, u) : lerp(860, 420, u), y - sin(u * PI) * 40, 9); }); const u = (s - 20.4) / .35; if (u > 0 && u < 1) ball(lerp(880, 648, u), lerp(300, 362, u), 9);
    if (gone && b < 1) { const k = 1 + b * 5; at(632 + b * 90, 356 - sin(clamp(b / .8) * PI) * 60 + b * b * 130, () => { X.beginPath(); X.moveTo(-22, 16); X.lineTo(0, -34); X.lineTo(22, 16); X.lineTo(12, 26); X.lineTo(-12, 26); X.closePath(); X.clip(); X.drawImage(PICS.party, -632, -372, W, H); }, { turn: b * 9, sx: k, sy: k }); }
    bits(632, 372, b, 16, ["#d8362e", "#f4e6d0", "#fff"], 7, 150); if (s > 21.55) { const c = spring((s - 21.55) / .3); put("cup", 634, lerp(250, 366, c), 46, { sy: -1 }); }
    const r = easeOut((s - 21.0) / .3); if (r > 0) guest("ref", lerp(980, 800, r), 420 - abs(sin(s * 9)) * 8, 120, { turn: -.08 });
    sing("Sorry 'bout the gnome", s, 18.75, 19.95); sing("who's gone and lost his face", s, 20.0, 22.5);
  }
  function conga(T, s) {
    const t = s - 22.6, up = hey(s, 25.05); camera(800, 470, 1.07); room("party", ["sofal", "vase", "gnome", "cat", "lamp"]); disco(s); const line = [["s", 0], ["g", "tina"], ["s", 1], ["s", 2], ["g", "chad"], ["s", 3], ["s", 4], ["g", "steve"], ["s", 5], ["s", 6], ["g", "bouncer"], ["s", 7]];
    X.save(); X.globalAlpha = .96; for (let i = 0; i < 5; i++) guest(["ref", "tina", "steve", "chad", "bouncer"][i], 330 + i * 235, 486 - hop(s, i) * 40, 104); X.restore(); table();
    line.forEach(([k, n], i) => { const x = lerp(700, 2350, t / 3.4) - i * 168, y = 690 - hop(s, i) * 48 - up * 70; if (x < -200 || x > 1800) return; shadow(x, 800, 70, .4); (k === "g" ? guest : chip)(n, x, y, 146, { turn: (i % 2 ? .16 : -.16) * cos(s * 4.45) }); }); confetti(s, 50, 4);
    say("THE PARENTS", 800, 120, 112, s, 22.85, 25.85, { fill: "#ffe15a", turn: .02 }); say("ARE AWAY!", 800, 244, 132, s, 23.7, 25.85, { fill: "#ff7cc4", turn: .02 });
  }
  const rack = (side) => { for (let row = 0; row < 3; row++) for (let i = 0; i < 3 - row; i++) cup(800 + side * (470 - row * 62), 596 + (i - (2 - row) / 2) * 34, 62); };
  function pong(T, s) { // what it's all for
    const t = s - 25.9, HIT = 28.15; camera(800, 500, 1.32 + t * .02); room("party", ["sofal", "vase", "gnome", "cat", "lamp"]); disco(s); all.forEach((i) => chip(i, i < 4 ? 330 + i * 118 : 916 + (i - 4) * 118, 470 - hop(s, i) * 34 - hey(s, HIT) * 50, 104, { turn: sin(s * 4.45 + i) * .12 })); table(); rack(-1); rack(1);
    for (let i = 0; i < 6; i++) { const f = 26.1 + i * .36, u = (s - f) / .75, d = i % 2 ? 1 : -1; if (u > 0 && u < 1) ball(800 - d * 380 * (1 - 2 * u), 540 - sin(u * PI) * 260, 13); }
    const u = (s - 27.3) / (HIT - 27.3); if (u > 0 && u < 1) ball(lerp(300, 1184, u), 540 - sin(u * PI) * 330, 16); bits(1190, 520, s - HIT, 30, ["#ffc23d", "#fff3c8", "#ffb01f"], 13, 420, true);
    if (s > 28.25) for (let i = 0; i < 46; i++) { const v = s - 28.25 - noise(i) * .9; if (v < 0) continue; const fall = v * 900, y = fall < 640 ? fall - 40 : 600 - abs(sin((v - .71) * 5)) * 150 * exp(-(v - .71) * 1.4); ball(260 + noise(i * 7) * 1080 + v * 30 * (noise(i * 3) - .5), y, 13); }
    say("BALLS DEEP", 800, 150, 170, s, 26.15, 29.85, { fill: "#ff5fb4", turn: -.03 }); sing("till the break of day!", s, 26.95, 29.8);
  }
  function lights(T, s) { // headlights in the driveway
    const t = s - 29.9, u = clamp((s - 30.2) / 3.3), k = u ** 2.2; shake(s - 33.35, 10); camera(800, 340, 1.9 + u * .1); room("party", ["sofal", "vase", "gnome"]); disco(s, .5 * (1 - u)); X.save(); X.beginPath(); X.rect(662, 128, 276, 294); X.clip(); const w = 12 + k * 190, y = 370 + k * 30; put("car", 797, y - w * .28, w); lit(() => { for (const d of [1, -1]) glow(797 + d * w * .36, y - w * .3, 16 + w * .42, "255,246,210", .8); }); X.fillStyle = "#2b1a2a"; X.fillRect(796, 128, 9, 294); X.fillRect(655, 296, 290, 5); X.restore(); lit(() => glow(800, 360, 260 + k * 700, "255,240,200", .1 + k * .16));
    const shock = s > 31.1; [["s", 2, 455], ["g", "tina", 560], ["s", 0, 678], ["s", 4, 800], ["g", "chad", 925], ["s", 5, 1040], ["s", 7, 1140]].forEach(([g, n, x], i) => { const up = easeOut((s - 30.9 - i * .07) / .3); (g === "g" ? guest : chip)(n, x, lerp(690, 508, up) - (shock ? 0 : hop(s, i) * 10) + (s > 32 ? sin(s * 50 + i) * 1.6 : 0), 108, { turn: (x - 800) / 2600 }); if (s > 31.6 && i % 2) sweat(x, 508, 108, s + i); });
    say("HEADLIGHTS IN THE DRIVEWAY!", 800, 100, 84, s, 30.0, 33.6, { fill: "#ffe15a" });
  }

  /* ---------- act normal ---------- */
  const SEATS = [[230, 402], [350, 396], [470, 402], [1140, 402], [1260, 396], [1380, 402], [690, 480], [915, 480]], ALL_BROKEN = Object.keys(BROKEN);
  /** Book club. */
  function club(T, { sweep = 0, books = true, fallen = 0, jump = 0 } = {}) {
    room("party", ALL_BROKEN); put("horse", 1010, 330, 300, { sx: -1 }); const back = SEATS.slice(1).concat([SEATS[0]]);
    [1, 2, 3, 4, 5, 6, 7].forEach((i) => { const [x, y] = SEATS[i - 1]; chip(i, x, y - jump * 30, 108); if (books) book(i, x, y + 48, 116, i === 3 ? { sy: -1, sx: -1 } : {}); }); if (books) book(5, 885, 330, 110, { turn: -.12 });
    table(); [["steve", 170, 640], ["tina", 400, 690], ["bouncer", 1230, 690], ["chad", 1450, 640]].forEach(([n, x, y], i) => { shadow(x, y + 86, 72, .4); guest(n, x, y - jump * 40, 146); if (books) book(i + 1, x, y + 62, 150, i === 1 ? { sy: -1, sx: -1 } : {}); });
    shadow(800, 792, 90, .45); chip(0, 800, 680 - jump * 30, 186); if (books) book(0, 800, 762, 190); tint("rgba(20,8,40,.2)"); if (sweep) lit(() => { const g = X.createLinearGradient(sweep - 330, 0, sweep + 330, 0); g.addColorStop(0, "rgba(255,240,200,0)"); g.addColorStop(.5, "rgba(255,240,200,.5)"); g.addColorStop(1, "rgba(255,240,200,0)"); X.fillStyle = g; X.fillRect(sweep - 330, 0, 660, H); });
    if (fallen > 0) { const u = clamp(fallen / .3); if (u < 1) pizza(1450, lerp(-40, 560, u * u), 60, { sy: .6 }); else { X.fillStyle = "#ffcf5a"; pizza(1450, 552, 74, { sy: .42, turn: .1 }); X.strokeStyle = "#ffd873"; X.lineCap = "round"; for (let k = -1; k < 2; k++) { X.lineWidth = 9; X.beginPath(); X.moveTo(1450 + k * 40, 566); X.lineTo(1450 + k * 42, 580 + clamp((fallen - .3) / 1.4) * (30 + noise(k + 4) * 40)); X.stroke(); } } }
  }
  function normal(T, s) { // and in comes Mum
    const b = s - 33.75, m = easeOut((s - 35.75) / .3); camera(800, 480, 1.08 + clamp(b / 6) * .06); club(T, { sweep: during(s, [34.9, 35.9]) ? lerp(-400, 2000, s - 34.9) : 0, fallen: s - 36.35, jump: b < .25 ? 1 - clamp(b / .25) : 0 });
    if (m > 0) guest("mum", lerp(1950, 1270, m), 430, 380, { turn: -.1 }); if (s > 35.8) sweat(800, 680, 186, s); flash(b, .5); sing("Everybody act NORMAL!", s, 33.95, 35.75);
  }
  function finale(T) { // caught. Oh well
    const f = T - LAST, s = f + 26.05, L = PICS.logo, w = 640, k = spring(f / .4) || .01; camera(800, 460, 1.07); room("party", ALL_BROKEN); disco(s); all.forEach((i) => chip(i, STAND[i], 482 - hop(s, i) * 42, 122, { turn: sin(s * 4.45 + i) * .12 })); table(); lit(() => glow(800, 330, 640, "255,70,190", .3));
    front(s, 0); [["mum", 690], ["dad", 910]].forEach(([n, x], i) => { shadow(x, 836, 90, .45); guest(n, x, 735 - hop(s, i) * 46, 176, { turn: sin(s * 4.45 + i * 2) * .16 }); }); confetti(f + 1, 70, 2); X.setTransform(X.canvas.width / W, 0, 0, X.canvas.width / W, 0, 0); at(800, 262, () => X.drawImage(L, -w / 2, -w * L.height / L.width / 2, w, w * L.height / L.width), { sx: k, sy: k, turn: sin(s * 4.45) * .015 }); flash(f, .7);
  }

  const SCENES = [[0, goodbye], [BANG, bang], [4.95, away2], [6.3, pizzas], [8.2, goldfish], [10.1, outside], [12.95, sofa], [14.75, vase], [16.5, gallop], [18.2, gnome], [22.6, conga], [25.9, pong], [29.9, lights], [33.75, normal], [LAST, finale]];
  return (T) => {
    const q = X.canvas.width / W, [, scene] = SCENES.findLast(([a]) => T >= a) || SCENES[0]; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#2a0d26"; X.fillRect(0, 0, W, H); X.save(); scene(T, T); X.restore();
    const out = clamp((T - LEN + .5) / .45); if (out) { X.fillStyle = `rgba(16,66,48,${out})`; X.fillRect(0, 0, W, H); } // to the felt
  };
}
