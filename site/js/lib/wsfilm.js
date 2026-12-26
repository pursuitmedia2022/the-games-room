// Wordsmith's intro film: 13 seconds and nobody talks (Kevin 2026-12-26). Everybody sweats over the most hopeless letters there are, except one, who slowly starts to smile.
// Then "W! O! R! D!" from Spell It Out, and each giant letter comes crashing down on somebody else. It stars the chips of whoever is playing, a different one smiling every time.
// lib/film.js plays it, the sound is tools/sounds/shortintros.py hopeless; the places are painted in 3D by tools/wordsmith/props.cjs, seen by the cameras in lib/wsview.js.
// kit() is also what the winner's film draws with (lib/wswinfilm.js).
// TO CHANGE IT: edit the scenes, then film the slow TVs' copy again (tools/wordsmith/film.mjs) and its still (tools/films/stills.py).
import { castOf } from "./film.js";
import { camera, VIEWS } from "./wsview.js";
import { VAL, N, skinOf } from "./wordsmith.js";

export const W = 1600, H = 900, PICS = {};
const DIR = "/brand/wordsmith/film/", FILES = ["stage", "dance", "table", "rack", "bag", "tumble", "tile-cream", "tile-blue", "tile-olive", "tile-red", "tile-gold"];
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n] = i; done(true); }; i.onerror = () => done(false); i.src = `${DIR}${n}.webp`; });
const SMITH = () => new FontFace("Smith", "url(/fonts/cinzel-decorative.woff2)").load().then((f) => document.fonts.add(f)).catch(() => null); // the lettering of the game's logo
let loading = null;
/** Fetch everything the films need, while people are still in the lobby. */
export const load = () => (loading ||= Promise.all([...FILES.map(pic), SMITH(), Promise.resolve(document.fonts?.load("800 90px 'Open Sans'")).catch(() => null)])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));

const { sin, cos, abs, PI, exp, floor, min, max, round } = Math;
export const clamp = (v, a = 0, b = 1) => max(a, min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
export const easeIn = (t) => clamp(t) ** 3;
export const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
export const noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - floor(s); };
export const B = 60 / 125.5, beat = (n) => n * B - .01; // the song: 125.5 beats a minute
const LIGHTS = ["255,212,94", "255,90,122", "90,208,255", "168,224,90"], PARTY = ["#ffd45e", "#ff5a7a", "#5ad0ff", "#a8e05a", "#ffffff"];
export const SHELF = 2.75;
const INK = { cream: "#3b2430", blue: "#fff", olive: "#fff", red: "#fff", gold: "#5a3200" };

/** What both films draw with. Places are given in squares: at(x, y, z), see lib/wsview.js. */
export function kit(X, stars) {
  const eyes = { stage: camera(VIEWS.stage), dance: camera(VIEWS.dance), table: camera(VIEWS.table) };
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  /** Move in on x, y (on the picture). It never looks past the picture's edge. */
  const look = (x, y, zoom) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-clamp(x, W / 2 / zoom + 14, W - W / 2 / zoom - 14), -clamp(y, H / 2 / zoom + 14, H - H / 2 / zoom - 14)); };
  const shake = (t, much = 14) => { if (t >= 0 && t < .45) { const k = much * (1 - t / .45); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const room = (n) => X.drawImage(PICS[n], 0, 0, W, H);
  const flat = (fn) => { const q = X.canvas.width / W; X.save(); X.setTransform(q, 0, 0, q, 0, 0); fn(); X.restore(); };
  const flash = (t, a = .5) => { if (t >= 0 && t < .22) flat(() => { X.fillStyle = `rgba(255,246,220,${a * (1 - t / .22)})`; X.fillRect(0, 0, W, H); }); };
  const shadow = (x, y, w, a = .34) => { X.fillStyle = `rgba(20,14,30,${a})`; X.beginPath(); X.ellipse(x, y, w, w * .16, 0, 0, 7); X.fill(); };
  /** One of the players. x, y = where they touch the ground, d = how wide the chip is. flat: squashed towards the ground, 1 = not at all. */
  const chip = (i, x, y, d, { turn = 0, sy = 1, sx = 1 } = {}) => at(x, y, () => { X.translate(0, -d * .5); X.rotate(turn); X.drawImage(stars[i].chip, -d * .72, -d * .83, d * 1.44, d * 1.5); }, { sx, sy });
  /** A letter tile standing on x, y, w wide. */
  function tile(l, x, y, w, { turn = 0, sx = 1, sy = 1, skin = skinOf(l), value = VAL[l] ?? "" } = {}) {
    at(x, y, () => { X.translate(0, -w / 2); X.rotate(turn); X.drawImage(PICS[`tile-${skin}`], -w / 2, -w / 2, w, w * 1.008); X.fillStyle = INK[skin]; X.textAlign = "center"; X.textBaseline = "middle"; X.font = `800 ${w * .6}px "Open Sans", sans-serif`; X.fillText(l, -w * .03, w * .02); if (value !== "") { X.font = `800 ${w * .19}px "Open Sans", sans-serif`; X.fillText(value, w * .32, w * .31); } }, { sx, sy });
  }
  /** One of the eight tumbling tiles, a = how far round it has gone. */
  const tumble = (n, a, x, y, w) => { const f = (floor(a * 12) % 12 + 12) % 12; X.drawImage(PICS.tumble, f * 160, (n % 8) * 160, 160, 160, x - w * .83, y - w * .83, w * 1.66, w * 1.66); };
  const glow = (x, y, r, c, a) => { const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); };
  /** Spotlights from above the picture, swinging in time. */
  function beams(T, a = .3, list = [[250, .34], [1350, -.34], [620, .08], [980, -.08]]) {
    X.save(); X.globalCompositeOperation = "lighter";
    list.forEach(([x, turn], i) => at(x, -40, () => { const g = X.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, `rgba(${LIGHTS[(i + floor(T / B / 4)) % 4]},${a})`); g.addColorStop(1, `rgba(${LIGHTS[(i + floor(T / B / 4)) % 4]},0)`); X.fillStyle = g; X.beginPath(); X.moveTo(-16, 0); X.lineTo(16, 0); X.lineTo(150, 900); X.lineTo(-150, 900); X.fill(); }, { turn: -turn + sin(T / B * PI / 2 + i * 1.7) * .16 }));
    X.restore();
  }
  /** The footlights chase each other along the front of the stage. */
  function footlights(T) { X.save(); X.globalCompositeOperation = "lighter"; for (let i = -14; i <= 14; i++) { if ((i + 30 + floor(T / B * 2)) % 3) continue; const [x, y] = eyes.stage(i * 1.15, -.62, 5.3); glow(x, y, 46, "255,205,110", .8); } X.restore(); }
  /** Dust thrown up along a landing, w wide. t: seconds since. */
  function puff(x, y, w, t, seed = 0) { if (t < 0 || t > .7) return; const u = easeOut(t / .7); for (let i = 0; i < 18; i++) { const side = i % 2 ? 1 : -1; X.fillStyle = `rgba(255,240,214,${.42 * (1 - u)})`; X.beginPath(); X.arc(x + side * (w * .4 + u * w * (.15 + .5 * noise(i + seed))), y - u * w * .16 * noise(i * 3 + seed), w * (.04 + .07 * noise(i * 7 + seed)) * (.5 + u), 0, 7); X.fill(); } }
  function confetti(T, n, a = 1) { flat(() => { X.globalAlpha = a; for (let i = 0; i < n; i++) { const u = (T * (.14 + noise(i) * .14) + noise(i * 7)) % 1; at(noise(i * 3) * 1700 - 50 + sin(T * 2 + i) * 40, u * 1000 - 50, () => { X.fillStyle = PARTY[i % 5]; X.fillRect(-8, -5, 16, 10); }, { turn: T * 3 + i, sy: cos(T * 5 + i) }); } X.globalAlpha = 1; }); }
  /** Rays turning behind something. */
  function rays(T, x, y, c, a) { X.save(); X.globalCompositeOperation = "lighter"; for (let i = 0; i < 14; i++) { const r = i * PI / 7 + T * .35, g = X.createRadialGradient(x, y, 40, x, y, 1000); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.beginPath(); X.moveTo(x, y); X.lineTo(x + cos(r - .09) * 1100, y + sin(r - .09) * 1100); X.lineTo(x + cos(r + .09) * 1100, y + sin(r + .09) * 1100); X.fill(); } X.restore(); }
  /** Coloured squares of the board, a new lot on every beat. */
  function squares(T, much = .3) { const step = floor(T / B + .02), u = (T / B + .02) % 1; for (let i = 0; i < N * N; i++) { const v = noise(i * 13 + step * 71); if (v > much) continue; const x = i % N - 7, z = floor(i / N) - 7, q = [[-.47, -.47], [.47, -.47], [.47, .47], [-.47, .47]].map(([a, b]) => eyes.dance(x + a, 0, z + b)); X.fillStyle = `rgba(${LIGHTS[floor(v * 997) % 4]},${.92 - .5 * u})`; X.beginPath(); q.forEach(([a, b]) => X.lineTo(a, b)); X.fill(); } }
  const hop = (T, i = 0, much = 1) => abs(sin(PI * (T / B + i * .5))) * much; // up and down once a beat
  const sway = (T, i = 0) => sin(PI * (T / B + i));
  /** A tile that drops onto the shelf at the back of the stage, w squares wide. t: seconds since it landed, up: how far it has hopped. */
  const hang = (l, x, w, t, { turn = 0, up = 0, ...o } = {}) => { if (t < -.24) return; const [a, b, k] = eyes.stage(x, SHELF + up + (t < 0 ? 9 * (1 - easeIn(1 + t / .24)) : 0), -3.6), wob = t > 0 ? exp(-t * 7) * cos(t * 24) : 0; tile(l, a, b, w * k, { turn, sx: 1 + wob * .12, sy: 1 - wob * .16, ...o }); puff(a, b, w * k, t, x * 9); };
  const shelf = () => { const [x, y, k] = eyes.stage(0, SHELF, -3.6), w = 19.4 * k; X.drawImage(PICS.rack, x - w / 2, y - 12, w, w * PICS.rack.height / PICS.rack.width); };
  const FLOOR = [[-4.6, 3.6], [0, 5], [4.6, 3.6], [-6.4, 0], [6.4, 0], [-3.6, -3.4], [3.6, -3.4], [0, 1]];
  /** Everybody dancing on the board. who: which players. solo: somebody in the middle as well, [[player, x, z, height, what they stand on]]. */
  function partners(T, who, solo) {
    // the dancers change squares on every second beat
    const s = T / (2 * B), n = floor(s), u = ease((s - n) / .45); const Q = eyes.dance, spot = (i, n) => { const a = n * .55, [x, z] = FLOOR[i]; return i === 7 && !solo ? [round(sin(n * 2.1) * 1.4), 1] : [clamp(round(x * cos(a) - z * sin(a) * 1.25), -6.5, 6.5), clamp(round(x * sin(a) * .75 + z * cos(a)) + 1, -4, 5.5)]; };
    who.map((i, j) => { const a = spot(j, n), b = spot(j, n + 1); return [i, lerp(a[0], b[0], u), lerp(a[1], b[1], u), sin(u * PI) * 1.3 + hop(T, i, .3)]; }).concat(solo || []).sort((a, b) => a[2] - b[2]).forEach(([i, x, z, up, under]) => { const [a, b, k] = Q(x, 0, z), y = Q(x, up, z)[1]; under?.(a, b, k); shadow(a, b, 1.9 * k * .42 * (1 - min(.5, up * .3)), .45); chip(i, a, y, 1.9 * k, { turn: sway(T, i) * .16 + (i === n % 8 ? ease((s - n) / .8) * 2 * PI : 0) }); });
  }
  return { hang, shelf, partners, eyes, at, look, shake, room, flat, flash, shadow, chip, tile, tumble, glow, beams, footlights, puff, confetti, rays, squares, hop, sway };
}

/** The logo's gold SMITH, x, y = its middle. */
export function smith(X, x, y, size, turn = 0) {
  X.save(); X.translate(x, y); X.rotate(turn); X.font = `900 ${size}px Smith, serif`; X.textAlign = "center"; X.textBaseline = "middle"; if ("letterSpacing" in X) X.letterSpacing = `${size * .05}px`;
  X.fillStyle = "rgba(20,10,20,.45)"; X.fillText("SMITH", 0, size * .06); X.lineWidth = size * .035; X.strokeStyle = "#6b4312"; X.lineJoin = "round"; X.strokeText("SMITH", 0, 0);
  const g = X.createLinearGradient(0, -size * .42, 0, size * .42); for (const [k, c] of [[0, "#fff1c8"], [.44, "#efc877"], [.54, "#b67e30"], [1, "#ffe3a0"]]) g.addColorStop(k, c); X.fillStyle = g; X.fillText("SMITH", 0, 0); X.restore();
}

const C = 3.3, IN = 14.62, LEN = C + 23.88 - IN; // C: when the song starts, IN seconds into it. In the scenes after it, s is where the song is
export const SPELL_FILM = { label: "Wordsmith intro film", song: "hopeless", length: LEN, video: DIR + "intro.mp4", busy: 10, load, make: async (ctx, players) => spell(ctx, await castOf(players, ["flat", "sly", "shock"])) };

const WORD = [["W", 14.82], ["O", 16.73], ["R", 18.64], ["D", 20.55]]; // when each letter is sung

export function spell(X, stars) {
  const K = kit(X, stars), { eyes, at, look, shake, room, flash, shadow, chip, tile, beams, footlights, puff, confetti, rays, hop, sway, glow } = K, P = eyes.stage;
  const all = [...stars.keys()], me = stars.length > 3 ? floor(Math.random() * min(4, stars.length)) : 0, rest = all.filter((i) => i !== me); // me: the one with the good letters
  const face = (i, mood, ...a) => { const c = stars[i].chip; stars[i].chip = stars[i][mood] || c; chip(i, ...a); stars[i].chip = c; };
  /** A chip on the stage: x, z in squares, up = how high it is. */
  const star = (i, x, z, d, up = 0, { mood, ...o } = {}) => { const [a, b, k] = P(x, 0, z), [c, e] = P(x, up, z); shadow(a, b, d * k * .42 * (1 - min(.6, up * .16))); face(i, mood, c, e, d * k, o); };
  /** A tile on the stage. t: seconds since it landed (or until it does, below 0). */
  const drop = (l, x, z, w, t, turn = 0, fall = .24) => {
    if (t < -fall - .6) return; const [a, b, k] = P(x, 0, z), h = t < 0 ? 11 * (1 - easeIn(1 + t / fall)) : 0, wob = t > 0 ? exp(-t * 7) * cos(t * 24) : 0; shadow(a, b, w * k * (t < 0 ? lerp(.12, .5, clamp(1 + t / (fall + .5))) : .52), t < 0 ? .3 : .4); if (t < -fall) return;
    const [c, e] = P(x, h, z); tile(l, c, e, w * k, { turn: t < 0 ? turn * 3 : turn, sx: 1 + wob * .12, sy: 1 - wob * .16 }); puff(a, b, w * k, t, x * 9);
  };

  /* ---------- the letters nobody wants ---------- */
  /** Somebody behind a rack of letters. x: the middle, y: where the rack stands. */
  function player(T, i, letters, x, y, d, mood, sweat, lift = () => 0) {
    const w = d * 1.75, one = w / (letters.length + .6); face(i, mood, x + (sweat ? sin(T * 31 + i) * 1.6 : 0), y - d * .16, d, { turn: sweat ? sin(T * 1.6 + i) * .05 : sin(T * 3) * .04 });
    if (sweat) for (let k = 0; k < 5; k++) { const u = (T * .55 + noise(k * 5 + i)) % 1, side = k % 2 ? 1 : -1, px = x + side * d * (.3 + .13 * noise(k + i * 3)), py = y - d * (.86 - u * .62), r = d * .032; X.globalAlpha = sin(u * PI); X.fillStyle = "#9fdcff"; X.beginPath(); X.moveTo(px, py - r * 2.1); X.quadraticCurveTo(px + r * 1.5, py, px, py + r); X.quadraticCurveTo(px - r * 1.5, py, px, py - r * 2.1); X.fill(); X.fillStyle = "#fff"; X.beginPath(); X.arc(px - r * .3, py, r * .3, 0, 7); X.fill(); X.globalAlpha = 1; }
    X.drawImage(PICS.rack, x - w * .53, y - 10, w * 1.06, w * 1.06 * PICS.rack.height / PICS.rack.width); [...letters].forEach((l, k) => tile(l, x + (k - (letters.length - 1) / 2) * one, y + 4 - lift(k), one * .97, { turn: (noise(k + i * 7) - .5) * .06 }));
  }
  function sweating(T) { room("stage"); X.fillStyle = "rgba(10,16,40,.5)"; X.fillRect(0, 0, W, H); K.flat(() => glow(800, 380, 900, "255,214,140", .3)); look(lerp(700, 900, T / 1.9), 470, 1.1); const [a, b, c] = [rest[0], rest[1] ?? me, rest[2] ?? me]; player(T, a, "VVXQJ", 250, 680, 285, "flat", true); player(T, b, "IIIII", 800, 700, 305, "flat", true); player(T, c, "ZUUKQ", 1350, 680, 285, "flat", true); }
  function smiling(T, t) { room("stage"); X.fillStyle = "rgba(10,16,40,.42)"; X.fillRect(0, 0, W, H); const on = clamp((t - .55) / .3); if (on) rays(T, 800, 400, "255,214,120", .3 * on); look(800, 470, 1 + t * .05); player(T, me, "RWDO", 800, 720, 430, t > .55 ? "sly" : "flat", false, (k) => (t > .7 ? max(0, sin(clamp((t - .7 - k * .09) / .3) * PI)) * 46 : 0));
    if (t > .75 && t < 1.2) { const q = (t - .75) / .45; at(905, 400, () => { X.fillStyle = `rgba(255,255,255,${sin(q * PI)})`; for (let i = 0; i < 4; i++) { X.rotate(PI / 2); X.beginPath(); X.moveTo(0, -60 * sin(q * PI)); X.lineTo(8, 0); X.lineTo(-8, 0); X.fill(); } }, { turn: t * 3 }); } }

  /* ---------- "W! O! R! D! Spell it out!" ---------- */
  const WX = [-5.7, -1.9, 1.9, 5.7], BIG = 3.6, END = 21.12;
  function crash(s) {
    const n = max(0, WORD.findLastIndex(([, t]) => s > t - .95)), wide = ease((s - 20.35) / .3), t = s - END, go = ease(t / .3), x0 = P(WX[max(0, n - 1)], 0, -1)[0], x1 = P(WX[n], 0, -1)[0], cx = lerp(n ? lerp(x0, x1, ease((s - WORD[n][1] + .95) / .55)) : x1, 800, wide);
    look(cx, lerp(500, 440, wide), lerp(1.36, 1.03, wide)); WORD.forEach(([, a], i) => shake(s - a, i === 3 ? 30 : 20)); shake(t - .28, 16); room("stage"); beams(s, .3); footlights(s); if (t > 0) rays(s, 800, 330, "255,214,120", .34 * go);
    const jolt = max(...WORD.map(([, a]) => sin(clamp((s - a) / .4) * PI) * .6));
    WORD.forEach(([l, a], i) => { // each letter, and whoever is underneath
      const u = s - a, [gx, gy, k] = P(WX[i], 0, -1), w = BIG * k, turn = [.025, -.03, .03, -.03][i], who = rest[i % rest.length], again = rest.length < 4 && i >= rest.length;
      if (t > 0) { const v = spring((t - i * .03) / .4), lx = 800 + (i - 1.5) * 188, ly = [345, 330, 342, 326][i]; return tile(l, lerp(gx, lx, v), lerp(gy, ly, v), lerp(w, 178, v), { turn: lerp(turn, [-.1, .05, -.05, .08][i], v) + sway(s, i) * .02 * go }); }
      if (u < 0 && !again) star(who, WX[i], -.9, 1.7, u < -.5 ? hop(s, i, .12) : 0, { mood: u > -.55 ? "shock" : "flat", turn: u > -.5 ? sin(s * 50) * .03 : sway(s, i) * .06 });
      drop(l, WX[i], -1, BIG, u, turn);
      if (u >= 0 && !again) { const out = clamp((u - .7) / .45), [fx, fy, fk] = P(WX[i], 0, lerp(.15, 1.7, ease(out))); shadow(fx, fy, 1.7 * fk * .6, .4); face(who, out < 1 || u < 1.5 ? "shock" : "flat", fx, fy - sin(out * PI) * 60, 1.7 * fk, { sy: lerp(.12, 1, spring(out)), sx: lerp(1.3, 1, out), turn: out ? sin(u * 20) * .16 * (1.4 - out) : 0 }); }
    });
    if (t <= 0) { // the clever one skips along the top
      const k = P(0, 0, -1)[2], top = P(0, BIG - .05, -1)[1], m = WORD.findLastIndex(([, a]) => s > a - .1), j = m < 0 ? 0 : clamp((s - WORD[m][1] + .1) / .42), to = P(WX[max(0, m)], 0, -1)[0], from = m > 0 ? P(WX[m - 1], 0, -1)[0] : -120, y0 = m > 0 ? top : top - 160; if (m >= 0) face(me, j < 1 ? "" : "sly", lerp(from, to, ease(j)), lerp(y0, top, j) - sin(j * PI) * 170 - (j === 1 ? hop(s, 0, .22) * k : 0), 1.5 * k, { turn: j < 1 ? ease(j) * 2 * PI : sway(s, 0) * .13 });
      rest.slice(4).forEach((i, q) => star(i, [-7.6, 7.6, 0][q], 3.2, 1.35, max(hop(s, i, .18), jolt), { mood: "shock", turn: sway(s, i) * .1 }));
    } else {
      const v = clamp((t - .26) / .3); if (v > 0) smith(X, 800, 440, 168 * lerp(2.1, 1, easeIn(v)) * (1 + .05 * exp(-(t - .56) * 6) * (t > .56)), 0); if (t > .56) glow(800, 440, 520, "255,226,150", .35 * exp(-(t - .56) * 4));
      [...rest.slice(0, 3), me, ...rest.slice(3)].forEach((i, q, l) => { const x = (q - (l.length - 1) / 2) * 2.02, f = clamp(t / .4); star(i, x, 2.6 + (q % 2) * .5, i === me ? 1.75 : 1.5, sin(f * PI) + hop(s, q, t > 1.7 ? .22 : .42), { mood: i === me ? "sly" : t < .9 ? "flat" : "", turn: sway(s, q) * .14 }); }); }
    if (s > END) confetti(s, 90, clamp((s - END) / .3)); if (t > .56) flash(t - .56, .4);
  }

  /** The film T seconds in, on a canvas 16 to 9. */
  return function draw(T) {
    X.save(); X.setTransform(X.canvas.width / W, 0, 0, X.canvas.height / H, 0, 0); X.fillStyle = "#0f2c58"; X.fillRect(0, 0, W, H); X.save();
    if (T < 1.9) sweating(T); else if (T < C) smiling(T, T - 1.9); else crash(T - C + IN);
    X.restore(); flash(T - C, .4); const out = max(1 - T / .15, (T - LEN + .4) / .35); if (out > 0) { X.fillStyle = `rgba(16,66,48,${clamp(out)})`; X.fillRect(0, 0, W, H); } X.restore();
  };
}
