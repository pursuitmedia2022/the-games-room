// Balls Deep's two films: PARENTS_FILM, before the first game, and blastFilm(best), "Blast Off", for whoever won: Nana Gin taps the keg too hard, and the whole house goes round the moon on a jet of beer
// with the winners on the roof. The intro is short and nobody talks (Kevin 2026-12-26: "the videos being shorter using the chorus with no words"): Mum and Dad leave with their suitcases, the first player waves
// them off like an angel, the door shuts, and slowly he grins. Then the chorus, and the whole party comes in through the front door, horse included.
// They star the chips of whoever is playing. lib/film.js plays them; the song and the effects are one soundtrack each (tools/sounds/shortintros.py and housepartyfilm.py), and the pictures
// come from tools/balls-deep/filmpack.py. TO CHANGE ONE: edit the scenes, then film the slow TVs' copy again (tools/balls-deep/film.mjs).
import { castOf } from "./film.js";

const W = 1600, H = 900, LEN = 11.9, WIN = 20.4, SHUT = 2.1, GRIN = 3.45, BANG = 4.45, RODEO = 6.3, NAME = 7.75, SONG = BANG; // the chorus starts at BANG, and NAME is where it sings the name
const MARK = '"Permanent Marker"', DIR = "/brand/balls-deep/", PICS = {}; let loading = null;
const pic = (n, key = n.split("/").pop()) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[key] = i; done(true); }; i.onerror = () => done(false); i.src = `${n[0] === "/" ? "" : DIR}${n}.webp`; });
// what breaks, and where it sits in the painting (the game's own pictures, 24 units lower than on its stage)
const BROKEN = { cat: [238, 112, 198, 220], lamp: [78, 108, 158, 290], vase: [0, 404, 176, 296], curtainl: [434, 72, 128, 330], gnome: [598, 362, 118, 78], sofal: [126, 384, 522, 200], palm: [1152, 194, 330, 240], sofar: [972, 392, 528, 220] };
const FILES = [...["tidy", "party", "mum", "dad", "ref", "chad", "tina", "nanagin", "bouncer", "steve", "door", "keg", "horse", "cases", "pizza", "fish", "shard", "fishbowl", "flyhouse", "moon", "foam", "yard"].map((n) => `film/${n}`), "cup", ...Object.keys(BROKEN).map((n) => `x-${n}`)];
/** Only the first player pulls faces. */
export const FACES = (i) => (i ? [] : ["flat", "sly", "shock"]);
/** Fetch everything the film needs, while people are still in the lobby. */
const load = () => (loading ||= Promise.all([...FILES.map((n) => pic(n)), pic("/brand/hubs/games/balls-deep", "logo"), Promise.resolve(document.fonts?.load(`60px ${MARK}`)).catch(() => null)])
  .then((l) => { const ok = l.slice(0, FILES.length + 1).every(Boolean); if (!ok) loading = null; return ok; }));

export const PARENTS_FILM = { label: "Balls Deep intro film", song: "quietfriends", length: LEN, video: DIR + "film/intro.mp4", busy: 4.9, load, make: async (ctx, players) => intro(ctx, await castOf(players, FACES)) };
/** best = the players who won. They ride on the roof. */
export const blastFilm = (best) => ({ label: "The winner's film", song: "blastoff", length: WIN, video: DIR + "film/win.mp4", busy: 7.6, load,
  make: async (ctx, players) => intro(ctx, await castOf([...best, ...players.filter((p) => !best.includes(p))]), min(8, best.length || 1), !best.length) });

const { sin, cos, abs, PI, exp, floor, min, max } = Math;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - floor(s); };
const BEAT = 60 / 85, beat = (s) => (((s - .05) / BEAT) % 1 + 1) % 1, hop = (s, i = 0) => abs(sin(PI * ((s - .05) / BEAT + (i % 2) * .5))); // the song goes at 170, and nobody can jump that fast

/** won: 0 for the intro, or how many of the stars won, for the winner's film. nameless: no names in it, for the slow TVs' copy. */
export function intro(X, stars, won = 0, nameless = false) {
  const all = [...stars.keys()], CREW = ["chad", "tina", "steve", "ref", "bouncer"];
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  /** Look at x, y; it never looks past the edge of the painting. */
  const camera = (x, y, zoom) => { const hw = W / 2 / zoom, hh = H / 2 / zoom; X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-clamp(x, hw, W - hw), -clamp(y, hh, H - hh)); };
  const shake = (t, much = 16) => { if (t >= 0 && t < .45) { const k = much * (1 - t / .45); X.translate(W / 2, H / 2); X.scale(1 + k / 300, 1 + k / 300); X.translate(-W / 2 + sin(t * 95) * k, -H / 2 + cos(t * 80) * k * .8); } };
  const shadow = (x, y, w, a = .35) => { X.fillStyle = `rgba(18,4,14,${a})`; X.beginPath(); X.ellipse(x, y, w, w * .14, 0, 0, 7); X.fill(); };
  const tint = (c) => { X.fillStyle = c; X.fillRect(-400, -400, W + 800, H + 800); };
  /** One of the players. x, y = the middle of the chip, d = how wide it is. mood: another face, if the film has it. */
  const chip = (i, x, y, d, o) => at(x, y, () => X.drawImage((o?.mood && stars[i][o.mood]) || stars[i].chip, -d * .72, -d * .83, d * 1.44, d * 1.5), o);
  /** Mum, Dad or one of the guests, measured the same way. */
  const guest = (n, x, y, d, o) => at(x, y, () => { const k = d / 330; X.drawImage(PICS[n], -280 * k, -357 * k, 560 * k, 536 * k); }, o);
  const put = (n, x, y, w, o = {}) => { const p = PICS[n], h = w * p.height / p.width; at(x, y, () => X.drawImage(p, -w / 2, -h / 2, w, h), o); };
  const glow = (x, y, r, c, a) => { const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); };
  const lit = (fn) => { X.save(); X.globalCompositeOperation = "lighter"; fn(); X.restore(); };
  const flash = (t, a = .9) => { if (t >= 0 && t < .3) { X.save(); X.setTransform(1, 0, 0, 1, 0, 0); X.fillStyle = `rgba(255,236,250,${a * (1 - t / .3)})`; X.fillRect(0, 0, X.canvas.width, X.canvas.height); X.restore(); } };
  const cup = (x, y, w, o) => put("cup", x, y - w * .63, w, o); // stands on y

  const room = (n = "party", broken = []) => { X.drawImage(PICS[n], 0, 0, W, H); broken.forEach((b) => X.drawImage(PICS[`x-${b}`], ...BROKEN[b])); };
  /** The table again, over whoever stands behind it. */
  const table = (n = "party") => { X.save(); X.beginPath(); X.moveTo(138, 636); X.lineTo(150, 618); X.lineTo(262, 550); X.lineTo(1372, 550); X.lineTo(1470, 618); X.lineTo(1486, 640); X.lineTo(1476, 692); X.lineTo(150, 692); X.closePath(); X.clip(); X.drawImage(PICS[n], 0, 0, W, H); X.restore(); };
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
  /* ---------- the intro: nobody says a word ---------- */
  const STAND = [250, 405, 560, 715, 885, 1040, 1195, 1350], ALL_BROKEN = Object.keys(BROKEN);
  const hey = (s, ...ts) => max(0, ...ts.map((t) => (s > t && s < t + .45 ? sin((s - t) / .45 * PI) : 0)));
  /** Daylight through the open front door, off to the right. a: 0 shut to 1 wide open. */
  const daylight = (a, c = "255,236,190") => { if (a > 0) lit(() => { const g = X.createLinearGradient(1600, 0, 300, 0); g.addColorStop(0, `rgba(${c},${.75 * a})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.beginPath(); X.moveTo(1600, 60); X.lineTo(1600 - 1300 * a, 380); X.lineTo(1600 - 1300 * a, 900); X.lineTo(1600, 900); X.fill(); }); };
  function goodbye(T) { // Mum and Dad are off on holiday, and somebody is being an angel about it
    const out = easeIn((T - .9) / 1.15) * 1300; camera(800, 500, 1.12); room("tidy"); daylight(1);
    at(860 + out, 0, () => { shadow(0, 716, 125); guest("mum", 0, 560 - abs(sin(T * 8.9)) * 16, 270, { turn: sin(T * 8.9) * .07 }); }); at(1180 + out, 0, () => { shadow(20, 716, 125); put("cases", 100, 650, 190, { turn: sin(T * 8.9) * .03 }); guest("dad", -10, 575 - hop(T) * 16, 215, { turn: sin(T * 4.45) * .08 }); });
    shadow(420, 722, 100); chip(0, 420, 605 - abs(sin(T * 5)) * 14, 220, { turn: sin(T * 10) * .16 }); // waving
  }
  function alone(T) { // the door shuts, tick, tock, and slowly he grins
    const t = T - SHUT, u = ease((t - .25) / 1.4), g = ease((T - GRIN) / .3), look = -.06 * spring((t - .2) / .3) * (1 - g); X.save(); shake(t, 12); camera(lerp(800, 440, u), lerp(500, 560, u), lerp(1.12, 2.5, u)); room("tidy"); tint(`rgba(30,8,44,${.42 * u})`); shadow(420, 722, 100);
    const o = { turn: look + g * .1 }; chip(0, 420, 605, 220, { ...o, mood: g < .5 ? "flat" : "sly" }); X.restore();
  }
  function bang(T) { // and in comes everybody, through the front door
    const t = T - BANG; shake(t, 40); shake(t - .5, 22); camera(800, 470, 1.06); room("party"); disco(T, .8); daylight(1, "255,70,190");
    [1, 2, 3, 4, 5, 6, 7].forEach((i) => { const u = easeOut((t - .16 - (i % 4) * .08) / .5), x = STAND[i]; chip(i, lerp(1950 + i * 40, x, u), 482 - hop(T, i) * 50 - sin(u * PI) * 120, 126, { turn: (1 - u) * -1.2 + sin(T * 7 + i) * .08 }); }); table();
    CREW.forEach((n, i) => { const u = easeOut((t - .3 - i * .07) / .4); guest(n, lerp(1950, [1010, 1480, 640, 1220, 1420][i], u), [700, 470, 725, 730, 690][i] - abs(sin(T * 10 + i)) * 26, [165, 150, 160, 160, 185][i], { turn: sin(T * 7 + i) * .1 }); });
    shadow(300, 742, 100); chip(0, 300, 620 - sin(clamp(t / .5) * PI) * 110 - hop(T) * 20, 200, { turn: sin(T * 8) * .1, mood: t < .5 ? "shock" : "" });
    const h = clamp((t - .5) / .75), hx = lerp(2050, 830, easeOut(h)); at(hx, lerp(430, 500, h) - sin(h * PI) * 230 - (h === 1 ? hop(T) * 20 : 0), () => put("horse", 0, 0, 520, { sx: -1 }), { turn: sin(h * PI) * .22 + (h === 1 ? sin(T * 4.45) * .05 : 0) });
    if (t < .95) { const a = t / .42, z = t < .42 ? lerp(120, 620, a * a) : 620 + (t - .42) * 900; put("door", t < .42 ? lerp(1500, 760, a) : 760 - (t - .42) * 260, t < .42 ? lerp(330, 430, a) - sin(a * PI) * 130 : 430 + easeIn((t - .42) / .5) * 1300, z, { turn: t * -7 }); }
    bits(1420, 380, t, 26, ["#1f5a36", "#d8b98a", "#163f26"], 20, 620); flash(t);
  }
  /** Everybody at it: the players along the back, the guests in front, and the first player on the horse. */
  function revels(s, broken) {
    room("party", broken); disco(s); all.slice(1).forEach((i) => chip(i, STAND[i] - 77, 482 - hop(s, i) * 46, 124, { turn: sin(s * 4.45 + i) * .12 })); table(); lit(() => glow(800, 640, 520, "255,70,190", .12 * (1 - beat(s))));
    [["chad", 190, 690], ["tina", 430, 745], ["steve", 1170, 745], ["ref", 1410, 690]].forEach(([n, x, y], i) => { shadow(x, y + 92, 78, .4 - hop(s, i) * .15); guest(n, x, y - hop(s, i) * 46, 164, { turn: sin(s * 4.45 + i * 2) * .12 }); });
  }
  function rodeo(T) { // nobody knows whose horse it is
    const t = T - RODEO, s = T - SONG; camera(800, 480, 1.3 - t * .1); revels(s, ["cat", "lamp", "vase"]); shadow(800, 838, 170, .45); at(800, 610 - hop(s) * 34, () => { put("horse", 0, 0, 470, { sx: -1 }); chip(0, 34, -208 - hop(s, 1) * 26, 170, { turn: sin(s * 8.9) * .14, mood: "sly" }); }, { turn: sin(s * 4.45) * .1 }); confetti(t + 1, 50, 4);
  }
  function title(T) { // "Balls Deep!"
    const f = T - NAME, s = T - SONG, L = PICS.logo, w = 560, k = spring(f / .4) || .01; camera(800, 480, 1.05); revels(s, ALL_BROKEN); shadow(800, 846, 110, .45); at(800, 722 - hop(s) * 24, () => { put("horse", 0, 0, 310, { sx: -1 }); chip(0, 22, -134 - hop(s, 1) * 14, 118, { turn: sin(s * 8.9) * .14, mood: "sly" }); }, { turn: sin(s * 4.45) * .08 });
    lit(() => glow(800, 330, 640, "255,70,190", .3)); confetti(f + 2, 70, 2); X.setTransform(X.canvas.width / W, 0, 0, X.canvas.width / W, 0, 0); at(800, 222, () => X.drawImage(L, -w / 2, -w * L.height / L.width / 2, w, w * L.height / L.width), { sx: k, sy: k, turn: sin(s * 4.45) * .015 }); flash(f, .7);
  }

  /* ---------- Blast Off, the winner's film. Its times are its own: the soundtrack is the song's best bars put end to end (tools/sounds/housepartyfilm.py) ---------- */
  const champs = all.slice(0, won), others = all.slice(won), LIFT = 2.82, SPACE = 6.3, DANCE = 9.88, PLANE = 12.35, SHOW = 14.82, LAND = 18.35;
  let sky = null; const space = (T) => {
    if (!sky) { const c = document.createElement("canvas"), g = c.getContext("2d"); c.width = 1280; c.height = 720; const f = g.createLinearGradient(0, 0, 0, 720); f.addColorStop(0, "#170f45"); f.addColorStop(.6, "#48218a"); f.addColorStop(1, "#a0398f"); g.fillStyle = f; g.fillRect(0, 0, 1280, 720); for (let i = 0; i < 190; i++) { g.fillStyle = `rgba(255,255,255,${.3 + noise(i * 3) * .7})`; g.beginPath(); g.arc(noise(i) * 1280, noise(i * 7) * 720, .7 + noise(i * 5) ** 3 * 2.2, 0, 7); g.fill(); } sky = c; }
    X.drawImage(sky, 0, 0, W, H); for (let i = 0; i < 9; i++) { const a = .5 + .5 * sin(T * 4 + i * 2), x = noise(i + 60) * W, y = noise(i + 90) * 700; X.fillStyle = `rgba(255,255,255,${a})`; X.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? 2.5 : 13, b = k * PI / 4; X.lineTo(x + cos(b) * r, y + sin(b) * r); } X.fill(); }
  };
  /** The jet of beer under the house, from x, y down. */
  const jet = (x, y, w, long, T, a = 1) => { for (let i = 0; i < 26; i++) { const u = (T * 1.7 + i / 26) % 1; X.globalAlpha = a * clamp((1 - u) / .35) * clamp(u / .04); put("foam", x + (noise(i * 3) - .5) * w * (.35 + u * 1.3), y + u * long, w * (.34 + u * .6), { turn: (noise(i) - .5) * 1.2 }); } X.globalAlpha = 1; };
  /** The flying house, w wide, its middle at x, y, with the winners dancing along the roof. */
  function house(x, y, w, T, { turn = 0, up = 0, empty = false } = {}) {
    at(x, y, () => {
      const n = champs.length, d = w * min(.2, .5 / n + .05); if (!empty) champs.forEach((i) => { const u = n > 1 ? i / (n - 1) - .5 : 0; chip(i, w * (.025 + u * min(.44, n * .13)), -w * .42 - d * .44 - hop(T, i) * d * .3 - up * d, d, { turn: sin(T * 4.45 + i) * .12 }); });
      X.drawImage(PICS.flyhouse, -w / 2, -w * .4915, w, w * .983); lit(() => { const k = 1 - beat(T * 2), n2 = floor(T / BEAT * 2); [[-.27, -.21, .16], [.13, -.21, .14], [-.27, .02, .19]].forEach(([a, b, r], i) => glow(a * w, b * w, r * w, COL[(n2 + i) % 5], .15 + k * .35)); });
    }, { turn });
  }
  /** Fireworks that burst at x, y, t seconds ago. */
  const burst = (x, y, t, c, size = 260) => { if (t < 0 || t > 1.5) return; lit(() => { glow(x, y, size * .8, c, .5 * exp(-t * 5)); const r = size * (1 - exp(-t * 3.2)), a = clamp((1.5 - t) / 1); for (let ring = 0; ring < 2; ring++) for (let i = 0; i < 22 - ring * 8; i++) { const b = i * 2 * PI / (22 - ring * 8) + ring * .2, k = r * (ring ? .55 : 1) * (.9 + noise(i + x) * .2), px = x + cos(b) * k, py = y + sin(b) * k + t * t * 60; X.strokeStyle = `rgba(${c},${a * .55})`; X.lineWidth = 4; X.beginPath(); X.moveTo(x + cos(b) * k * .72, y + sin(b) * k * .72 + t * t * 42); X.lineTo(px, py); X.stroke(); X.fillStyle = `rgba(255,250,235,${a})`; X.beginPath(); X.arc(px, py, 5, 0, 7); X.fill(); } }); };
  /** Things and people drifting about in space. */
  const drift = (T, i, x, y, fn, far = 34) => at(x + sin(T * 1.1 + i * 2) * far, y + cos(T * 1.4 + i * 1.3) * far, fn, { turn: sin(T * .9 + i * 1.7) * .4 });
  const names = () => { if (nameless) return "WE HAVE A WINNER!"; const l = champs.map((i) => stars[i].name || "You"); return (l.length === 1 ? (l[0] === "You" ? "You win!" : `${l[0]} wins!`) : l.length === 2 ? `${l[0]} & ${l[1]} win!` : "The winners!").toUpperCase(); };

  function tap(T) { // one good jump on the keg
    const HIT = .74, b = T - HIT, r = clamp(b / 2), rum = b > 0 ? 3 + r * 13 : 0; X.translate(sin(T * 83) * rum, cos(T * 71) * rum * .8); camera(800, 500, 1.14 + r * .12); room("party", ALL_BROKEN); disco(T, 1);
    others.forEach((i, k) => chip(i, others.length > 1 ? 230 + k * 1140 / (others.length - 1) : 300, 486 - hop(T, i) * 34, 112, { turn: sin(T * 4.45 + i) * .12 })); table(); const n = champs.length;
    champs.forEach((i) => { const side = i % 2 ? 1 : -1, x = 800 + side * (270 + (i >> 1) * 170); shadow(x, 794, 78); chip(i, x, 690 - hop(T, i) * 40, n > 4 ? 140 : 176, { turn: sin(T * 4.45 + i) * .12 }); });
    const jump = b < 0 ? sin(clamp(T / HIT) * PI) * 230 : 0, sq = b > 0 ? exp(-b * 9) * .25 : 0, sway = b > 0 ? sin(T * 60) * r * .06 : 0; shadow(800, 842, 120, .45); if (b > 0) for (let i = 0; i < 16; i++) { const u = (b * 1.6 + i / 16) % 1; if (b * 1.6 < i / 16) continue; const a = -PI / 2 + (noise(i) - .5) * 2.2, v = 330 + r * 560; X.globalAlpha = 1 - u; put("foam", 800 + cos(a) * v * u, 620 + sin(a) * v * u + u * u * 260, 60 + u * 80, { turn: i }); } X.globalAlpha = 1;
    at(800, 840, () => { put("keg", 0, -92, 150); guest("nanagin", 0, -268 - jump, 215, { turn: sin(T * 6) * .06 }); }, { turn: sway, sy: 1 - sq, sx: 1 + sq * .6 }); flash(b, .4); say("RUMBLE", 330, 190, 150, T, 1.15, LIFT, { turn: -.1 + sin(T * 50) * .02, fill: "#ff7cc4" }); say("RUMBLE!", 1190, 220, 160, T, 1.9, LIFT, { turn: .1 + sin(T * 50) * .03, fill: "#ffe15a" });
  }
  function lift(T) { // up it goes
    const t = T - LIFT;
    if (t < 1.55) {
      const u = clamp((t - .12) / 1.4), rise = u ** 2.6 * 1500, cam = u ** 2.2 * 420; shake(t, 30); X.translate(sin(T * 80) * 5, cos(T * 90) * 5); X.save(); X.translate(W / 2, H); X.scale(1.03, 1.03); X.translate(-W / 2, -H + cam); X.drawImage(PICS.yard, 0, 0, W, H); const g = X.createLinearGradient(0, 0, 0, 220); g.addColorStop(0, "#0b1236"); g.addColorStop(1, "rgba(11,18,54,0)"); X.fillStyle = "#0b1236"; X.fillRect(-60, -500, W + 120, 501); X.fillStyle = g; X.fillRect(-60, 0, W + 120, 220); X.fillStyle = "#dfe6ff"; for (let i = 0; i < 70; i++) X.fillRect(noise(i) * W, -440 + noise(i * 7) * 560, 2 + noise(i * 3) * 2, 2 + noise(i * 3) * 2); X.restore();
      const y = 545 - rise + cam; jet(762, y + 240, 360, 620, T, clamp(t / .2)); house(762, y, 800, T, { turn: sin(T * 9) * .025 * u }); for (let i = 0; i < 18; i++) { const a = i / 17 * 2 - 1, v = 200 + easeOut(t / .9) * (420 + noise(i) * 380); X.globalAlpha = clamp(t / .1) * clamp(1.25 - t * .6); put("foam", 762 + a * v, 735 + cam - (1 - a * a) * 40 + noise(i * 3) * 80, 260 + t * 160, { turn: noise(i) - .5 }); } X.globalAlpha = 1; flash(t, .9);
    } else {
      const k = t - 1.55, up = hey(T, 5.43); space(T); X.save(); const f = X.createLinearGradient(0, 0, 0, H); f.addColorStop(0, "rgba(18,24,90,.2)"); f.addColorStop(1, "rgba(30,60,150,.9)"); X.fillStyle = f; X.fillRect(0, 0, W, H); X.restore(); for (let i = 0; i < 9; i++) { const v = (k * (1.1 + noise(i) * .7) + noise(i * 7)) % 1; X.globalAlpha = .4; put("foam", noise(i * 3) * W, -200 + v * 1300, 300 + noise(i) * 260); } X.globalAlpha = 1;
      const y = 520 - sin(k / 1.93 * PI) * 30; jet(800, y + 210, 280, 560, T); house(800 + sin(T * 5) * 14, y, 640, T, { turn: sin(T * 6) * .05, up: up * .5 });
    }
    say("THE PARENTS ARE AWAY!", 800, 812, 104, T, 3.1, 5.4, { fill: "#ffe15a" }); say("HEY!", 320, 240, 190, T, 5.43, SPACE, { turn: -.12, fill: "#ff7cc4" });
  }
  function orbit(T) { // past the moon, with everybody else floating along behind
    const t = T - SPACE, u = t / (DANCE - SPACE), hx = lerp(360, 1130, ease(u)), hy = 560 - sin(u * PI) * 90; space(T); lit(() => glow(1130, 330, 620, "255,226,150", .35)); put("moon", 1130, 330, 620, { turn: t * .04 });
    jet(hx - 60, hy + 150, 190, 420, T, .9); house(hx, hy, 470, T, { turn: .1 + sin(T * 2.2) * .06 }); drift(T, 1, lerp(1700, 1420, u), 640, () => put("horse", 0, 0, 290)); drift(T, 2, lerp(-100, 170, u), 180, () => put("pizza", 0, 0, 130)); drift(T, 3, lerp(690, 800, u), 420, () => { put("fishbowl", 0, 0, 170); put("fish", 0, 14, 84); });
    others.slice(0, 5).forEach((i, k) => drift(T, k + 4, [150, 1480, 820, 1290, 560][k] - u * 60, [620, 190, 800, 810, 690][k], () => chip(i, 0, 0, 112))); drift(T, 9, lerp(1760, 1400, u), 420, () => guest("tina", 0, 0, 120)); say("BALLS DEEP", 560, 130, 160, T, 6.42, 9.8, { fill: "#ff5fb4", turn: -.03 }); sing("till the break of day!", T, 7.15, 9.8);
  }
  function moonwalk(T) { // a slow, high, silly bounce
    const t = T - DANCE, up = hey(T, 11.55), soar = (i) => abs(sin(PI * ((T - .05) / BEAT / 2 + (i % 2) * .5))); space(T); lit(() => glow(800, 900, 1000, "255,226,150", .3)); house(1290, 330, 330, T, { turn: .16, empty: true }); put("moon", 800, 1560, 2300, { turn: t * .02 }); const ground = (x) => 1560 - Math.sqrt(1120 ** 2 - (x - 800) ** 2);
    const cast = [...others.map((i) => () => [chip, i]), () => [guest, "nanagin"], () => [guest, "chad"], () => [guest, "steve"]].slice(0, 9); cast.forEach((f, k) => { const [fn, n] = f(), x = 130 + k * 1340 / (cast.length - 1), y = ground(x) - 44; if (abs(x - 800) < 60) return; fn(n, x, y - soar(k) * 130 - up * 70, 122, { turn: sin(T * 2.2 + k) * .3 }); });
    champs.forEach((i) => { const n = champs.length, x = 800 + (i - (n - 1) / 2) * min(190, 700 / n), y = ground(x) - 60; shadow(x, y + 116, 70, .22); chip(i, x, y - soar(i + 1) * 190 - up * 90, n > 3 ? 160 : 210, { turn: sin(T * 2.2 + i) * .2 }); });
    say("THE PARENTS ARE AWAY!", 590, 100, 84, T, 10.35, 11.55, { fill: "#ffe15a", turn: -.02 }); say("HEY!", 290, 220, 190, T, 11.55, PLANE, { turn: -.06, fill: "#ff7cc4" });
  }
  function plane(T) { // meanwhile, on the way to somewhere sunny
    const t = T - PLANE, u = clamp((T - 12.75) / 1.5), see = T > 13.55, up = hey(T, 14.12); camera(800, 450, 1.02 + t * .02); const wall = X.createLinearGradient(0, 0, 0, H); wall.addColorStop(0, "#fbf6ee"); wall.addColorStop(.7, "#e3d9d2"); wall.addColorStop(1, "#b9a9b4"); X.fillStyle = wall; X.fillRect(0, 0, W, H); X.fillStyle = "#efe6de"; X.fillRect(0, 0, W, 74); X.fillStyle = "rgba(120,90,120,.25)"; X.fillRect(0, 74, W, 8);
    const holes = [150, 583, 1016, 1449]; holes.forEach((x) => { X.fillStyle = "rgba(110,80,110,.28)"; X.beginPath(); X.roundRect(x - 158, 118, 316, 420, 150); X.fill(); X.fillStyle = "#fffdf8"; X.beginPath(); X.roundRect(x - 152, 110, 304, 412, 146); X.fill(); }); X.save(); X.beginPath(); holes.forEach((x) => X.roundRect(x - 118, 144, 236, 344, 112)); X.clip(); space(T); for (let i = 0; i < 5; i++) put("foam", (noise(i) * 1900 - T * 260 + 9000) % 1900 - 150, 470 + noise(i * 3) * 50, 360);
    const hx = lerp(-330, 1930, u); jet(hx - 130, 390, 120, 200, T); house(hx, 335, 330, T, { turn: .1 + sin(T * 8) * .05 }); X.restore(); holes.forEach((x) => { X.strokeStyle = "rgba(110,80,110,.35)"; X.lineWidth = 7; X.beginPath(); X.roundRect(x - 118, 144, 236, 344, 112); X.stroke(); });
    [["dad", 480], ["mum", 1110]].forEach(([n, x], i) => { const jolt = see ? sin(clamp((T - 13.55 - i * .06) / .3) * PI) * 60 : 0; X.fillStyle = "#54307a"; X.beginPath(); X.roundRect(x - 215, 520, 430, 460, 70); X.fill(); X.fillStyle = "#6b3f97"; X.beginPath(); X.roundRect(x - 185, 548, 370, 400, 56); X.fill(); X.fillStyle = "#fff7f0"; X.beginPath(); X.roundRect(x - 120, 536, 240, 74, 20); X.fill(); guest(n, x, 660 - jolt - (see ? 0 : hop(T, i) * 10) - up * 30, 290, { turn: see ? sin(T * 30) * .02 : sin(T * 2.2 + i) * .05 }); if (see) sweat(x, 650, 290, T + i); });
    say("OI!", 800, 330, 260, T, 13.6, SHOW, { turn: -.06, fill: "#ffb3d9" });
  }
  function show(T) { // "Balls Deep till the break of day!"
    const t = T - SHOW, L = PICS.logo, w = 560, k = spring(t / .4) || .01, text = names(); space(T); put("moon", 800, 470, 940, { turn: T * .03 }); lit(() => glow(800, 470, 760, "255,226,150", .28));
    [[230, 230, .1, 0], [1380, 210, .5, 2], [180, 560, 1.0, 4], [1430, 540, 1.4, 1], [330, 140, 1.9, 3], [1270, 130, 2.3, 0], [160, 380, 2.7, 1]].forEach(([x, y, f, c]) => burst(x, y, t - f, COL[c])); jet(800, 740, 250, 330, T); house(800, 640, 560, T, { turn: sin(T * 4.45) * .04, up: hey(T, 17.4) * .4 });
    others.slice(0, 6).forEach((i, j) => drift(T, j, [170, 1430, 330, 1270, 120, 1480][j], [700, 700, 480, 470, 330, 350][j] + 60, () => chip(i, 0, 0, 116), 20)); confetti(t + 1, 60, 5); at(210, 130, () => X.drawImage(L, -w * .31, -w * .2, w * .62, w * .62 * L.height / L.width), { sx: k, sy: k, turn: sin(T * 4.45) * .02 });
    X.save(); X.font = `400 130px ${MARK}`; const wide = X.measureText(text).width; X.restore(); say(text, 800, 812, min(130, 130 * 1420 / wide), T, SHOW + .15, LAND, { fill: "#ffe15a", turn: -.015 });
  }
  function land(T) { // home again, more or less
    const t = T - LAND, HIT = .08, b = t - HIT, bounce = b > 0 ? sin(clamp(b / .35) * PI) * 40 * exp(-b) : 0; shake(b, 44); const y = b < 0 ? lerp(-500, 560, t / HIT) : 560 - bounce; X.save(); X.translate(W / 2, H); X.scale(1.03, 1.03); X.translate(-W / 2, -H); X.drawImage(PICS.yard, 0, 0, W, H); X.restore(); house(762, y, 800, T, { turn: b > 0 ? .07 : 0 }); if (b > 0) { X.save(); X.beginPath(); X.rect(0, 715, W, 185); X.clip(); X.drawImage(PICS.yard, 0, 0, W, H); X.restore(); }
    for (let i = 0; i < 20; i++) { const a = i / 19 * 2 - 1, v = 220 + easeOut(b / .8) * (520 + noise(i) * 300); if (b < 0) continue; X.globalAlpha = clamp(1.7 - b); put("foam", 762 + a * v, 735 - (1 - a * a) * 30 + noise(i * 3) * 70, 230 + b * 70, { turn: noise(i) - .5 }); } X.globalAlpha = 1;
    others.slice(0, 6).forEach((i, j) => { const u = clamp((b - .1 - j * .08) / .35); if (u <= 0) return; const x = [180, 1420, 330, 1270, 470, 1110][j]; chip(i, x, lerp(-160, 690, u * u) - (u >= 1 ? hop(T, i) * 26 : 0), 124, { turn: (1 - u) * 5 }); }); fling("shard", 700, 560, b, 12, 40, 520, 760); flash(b, .8); say("SORRY, MUM!", 800, 818, 140, T, LAND + .55, WIN, { fill: "#bdf0ff", turn: -.03 });
  }

  const END = won ? WIN : LEN, SCENES = won ? [[0, tap], [LIFT, lift], [SPACE, orbit], [DANCE, moonwalk], [PLANE, plane], [SHOW, show], [LAND, land]] : [[0, goodbye], [SHUT, alone], [BANG, bang], [RODEO, rodeo], [NAME, title]];
  return (T) => {
    const q = X.canvas.width / W, [, scene] = SCENES.findLast(([a]) => T >= a) || SCENES[0]; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#2a0d26"; X.fillRect(0, 0, W, H); X.save(); scene(T, T); X.restore();
    const out = clamp((T - END + .5) / .45); if (out) { X.fillStyle = `rgba(16,66,48,${out})`; X.fillRect(0, 0, W, H); } // to the felt
  };
}
