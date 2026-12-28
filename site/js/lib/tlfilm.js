// Timeline's two films. The intro: 14 seconds and nobody talks. Somebody's in their garage with a homemade time travel remote control, and nobody else is
// impressed, until it works (Kevin 2026-12-28: "one of the players is experimenting in their garage and accidentally sends them back in time... electricity
// each time he tries to use his time travelling remote control"). HOME_FILM is the homecoming, back in the garage, for whoever got back to today.
// They star the chips of whoever is playing. lib/film.js plays them; the sound is tools/sounds/shortintros.py zapped and tools/sounds/timeline.py (the homecoming). A beat is .4918 s.
// Pictures: tools/timeline-past (worlds.py, filmpack.py: the guests and the swirl). garage and gadget are painted: concepts/timeline/portal-interface/src/garage.png, remote.png.
// TO CHANGE ONE: edit the scenes, then film the TVs' copy again (tools/timeline-past/film.mjs).
import { castOf } from "./film.js";
import { filmWords, drawStrikes, jagged, glowLine } from "./stormlogo.js";

const W = 1600, H = 900, B = .4918, IN = .49, at = (n) => IN + n * B; // at(n) = when beat n falls
const FACE = "DM Serif Display", TEXT = "Open Sans", PLUM = "#5a1f8e", GOLD = "#ffd08a";
const DIR = "/brand/timeline/film/", PICS = {}; let loading = null;
const NAMES = ["garage", "gadget", "telly", "swirl", "pharaoh", "viking", "gudrun", "norman", "wig", "spaceman"];
const pic = (n, src = `${DIR}${n}.webp`) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n] = i; done(true); }; i.onerror = () => done(false); i.src = src; });

export const PAST_FILM = {
  label: "Timeline intro film", song: "zapped", length: 14, video: DIR + "intro.mp4", busy: 5.4,
  /** Fetch everything the film needs, while people are still in the lobby. */
  load: () => (loading ||= Promise.all([...NAMES.map((n) => pic(n)), filmWords([0, 2, 5]).then((l) => { PICS.words = l; return !!l; }), // Egypt, medieval, neon
    Promise.all([document.fonts?.load(`400 100px "${FACE}"`), document.fonts?.load(`700 40px "${TEXT}"`)]).then(() => true, () => true)])
    .then((l) => { const ok = l.every(Boolean); if (!ok) loading = null; return ok; }, () => { loading = null; return false; })),
  make: async (ctx, players) => director(ctx, await castOf(players, ["shock", "flat"]), Math.floor(Math.random() * Math.max(1, Math.min(8, players.length)))),
};

/** The homecoming, once somebody makes it (Kevin 2026-12-25: "a cool finish/win video or scene for getting home. Make it funny"). It's the end of the song
 *  and then the sounds of things going wrong, all in one file (tools/sounds/timeline.py). players: whoever has p.home set is home. */
export const HOME_FILM = {
  label: "Back to today", song: "timelinehome", length: 17.4, video: DIR + "home.mp4", busy: 6.8, load: PAST_FILM.load,
  make: async (ctx, players) => { const won = players.filter((p) => p.home), l = [...won, ...players.filter((p) => !p.home)]; return director(ctx, await castOf(l), 0, Math.max(1, won.length)); },
};

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join()})`;
const TONES = [[255, 214, 140], [255, 150, 74], [240, 82, 96], [186, 44, 150], [104, 34, 178], [62, 30, 150], [44, 22, 118]]; // the tunnel's colours, from the light outwards
const tone = (u) => { u = clamp(u) * (TONES.length - 1); const i = Math.min(TONES.length - 2, Math.floor(u)); return [TONES[i], TONES[i + 1], u - i]; };

/** won = how many of them got home: then it's the homecoming instead of the intro. stars = eight chips (the players first; in the homecoming, the winners first). hero = the one with the hat. */
export function director(X, stars, hero, won = 0) {
  const q = X.canvas.width / W, rest = [...stars.keys()].filter((i) => i !== hero);
  const put = (img, ...a) => X.drawImage(img, ...a);
  const camera = (x, y, zoom, turn = 0) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); if (turn) X.rotate(turn); X.translate(-x, -y); };
  const shake = (t, much = 14) => { if (t >= 0 && t < .4) { const k = much * (1 - t / .4) ** 2; X.translate(Math.sin(t * 95) * k, Math.cos(t * 80) * k); } };
  const hop = (T, high = 10, off = 0) => -Math.abs(Math.sin(((T - IN) / B + off) * Math.PI)) * high; // on the beat
  const sway = (T, much = .06, off = 0) => Math.sin(((T - IN) / B / 2 + off) * Math.PI * 2) * much;
  const flash = (t, len = .3, c = "255,246,226") => { if (t >= 0 && t < len) { X.fillStyle = `rgba(${c},${.95 * (1 - t / len) ** 2})`; X.fillRect(0, 0, W, H); } };
  const dim = (a, c = "20,6,52") => { if (a > 0) { X.fillStyle = `rgba(${c},${a})`; X.fillRect(0, 0, W, H); } };

  /* ---------- words: the logo's letters ---------- */
  function word(text, x, y, size, T, from, { to = 1e9, wide = 1440, turn = 0, align = "center", slam = 1.35 } = {}) {
    const t = T - from, out = clamp((to - T) / .16); if (t < 0 || out <= 0) return;
    const k = lerp(slam, 1, easeOut(t / .26));
    X.save(); X.globalAlpha = clamp(t / .1) * out; X.translate(x, y); if (turn) X.rotate(turn); X.scale(k, k);
    X.font = `400 ${size}px "${FACE}"`; X.textAlign = align; X.textBaseline = "alphabetic"; X.lineJoin = "round";
    const len = X.measureText(text).width; if (len > wide) X.scale(wide / len, wide / len);
    const d = Math.max(3, size * .045), s = Math.max(1.5, size * .014);
    X.strokeStyle = "rgba(26,8,64,.62)"; X.lineWidth = size * .16; X.strokeText(text, 0, d * .6);
    X.fillStyle = X.strokeStyle = PLUM; X.lineWidth = s; for (let i = d; i > 0; i -= 1.5) { X.fillText(text, 0, i); X.strokeText(text, 0, i); }
    const g = X.createLinearGradient(0, -size * .74, 0, size * .1); g.addColorStop(0, "#fffdf6"); g.addColorStop(.5, "#ffe9c4"); g.addColorStop(1, "#ffb978");
    X.fillStyle = X.strokeStyle = g; X.strokeText(text, 0, 0); X.fillText(text, 0, 0); X.restore();
  }

  /* ---------- people ---------- */
  // x, y = the middle of the chip, d = how wide it is. The chip picture is 720 x 750 with a 500 wide chip at 360, 415
  function chip(i, x, y, d, { turn = 0, sx = 1, sy = 1, mood } = {}) { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); put(stars[i][mood] || stars[i].chip, -d * .72, -d * .83, d * 1.44, d * 1.5); X.restore(); }
  // somebody from the past: a chip is 2 of its 5 units high, its middle .656 of the way down
  const FIG = { cx: .5, cy: .656 };
  function guest(n, x, y, d, { turn = 0, sx = 1, sy = 1 } = {}) { const g = PICS[n], h = d * 2.5, w = h * g.width / g.height; X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); put(g, -w * FIG.cx, -h * FIG.cy, w, h); X.restore(); }
  /** One star flying: x, y = the middle of the chip, d = how wide it is, tail = how long the light behind it is (0 = just the glow). */
  function fly(i, x, y, d, T, { turn = 0, tail = 1, tip = 0 } = {}) {
    X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.save(); X.globalCompositeOperation = "lighter";
    for (let n = 8; tail > 0 && n > 0; n--) { const u = n / 8, w = d * .5 * (1 - u * .8) * (1 + .08 * Math.sin(T * 40 + n)); soft(Math.sin(T * 13 - n * .8 + i) * d * .05 * n * .5, d * (.25 + u * 1.15 * tail), w, u < .4 ? "255,214,120" : u < .75 ? "255,130,90" : "230,70,170", .55 * (1 - u * .7)); }
    X.restore(); soft(0, 0, d * .86, "255,214,150", .75); chip(i, 0, 0, d, { turn: tip }); X.restore();
  }
  /** One star standing on something: foot = the ground under it. up = how far off it. */
  function stand(i, x, foot, d, { up = 0, turn = 0, sq = 1, a = .35, mood } = {}) { shade(x, foot, d * 1.05 * (1 - clamp(up / 500) * .5), a * (1 - clamp(up / 600))); chip(i, x, foot - up - d * .5 * sq, d, { turn, sx: 2 - sq, sy: sq, mood }); }
  const SOFT = {}; // round soft puffs, one picture for each colour
  function soft(x, y, r, c, a) { const s = SOFT[c] ||= (() => { const e = document.createElement("canvas"); e.width = e.height = 128; const g = e.getContext("2d"), k = g.createRadialGradient(64, 64, 4, 64, 64, 64); k.addColorStop(0, `rgba(${c},1)`); k.addColorStop(.45, `rgba(${c},.72)`); k.addColorStop(1, `rgba(${c},0)`); g.fillStyle = k; g.fillRect(0, 0, 128, 128); return e; })(); const o = X.globalAlpha; X.globalAlpha = o * clamp(a); put(s, x - r, y - r, r * 2, r * 2); X.globalAlpha = o; }
  const shade = (x, y, w, a = .35) => { X.fillStyle = `rgba(24,4,44,${a})`; X.beginPath(); X.ellipse(x, y, w / 2, w * .13, 0, 0, 7); X.fill(); };
  function puff(x, y, r, t, c = "255,214,170") { if (t < 0 || t > .8) return; for (let i = 0; i < 9; i++) { const a = Math.PI * (1 + i / 8), u = easeOut(t / .8); soft(x + Math.cos(a) * r * u * 1.5, y + Math.sin(a) * r * u * .5, r * (.34 + .36 * u) * (.7 + noise(i) * .6), c, .75 * (1 - t / .8)); } }

  /* ---------- the time tunnel, moving ---------- */
  const N = 27;
  /** go = how far along it we are (rings passed), lx, ly = where the light is, light = how big it is. */
  function tunnel(go, { lx = 800, ly = 420, light = 70, bend = 1, spin = 0, dark = 0 } = {}) {
    X.fillStyle = "#100536"; X.fillRect(-W, -H, W * 3, H * 3); const f = go - Math.floor(go), id0 = Math.floor(go);
    const mid = (u) => [lerp(lx, 800, u) + Math.sin(go * .13 + u * 4) * 60 * bend * u * (1 - u) * 4, lerp(ly, 450, u) + Math.cos(go * .1 + u * 3) * 38 * bend * u * (1 - u) * 4];
    let g = X.createRadialGradient(lx, ly, light * .5, lx, ly, light * 9); g.addColorStop(0, "rgba(255,170,90,.95)"); g.addColorStop(.25, "rgba(226,60,120,.6)"); g.addColorStop(1, "rgba(90,20,168,0)"); X.fillStyle = g; X.fillRect(-W, -H, W * 3, H * 3);
    for (let n = N; n >= 0; n--) {
      const s = 1 - (n - f) / N, id = id0 + n, thick = id % 3 === 0; if (s <= 0) continue; // s = 0 at the light, 1 as it goes past us
      const r = light * .96 + 1080 * s ** 1.65, [x, y] = mid(s ** .8), [a, b, c] = tone(s * 1.18 + .06), w = (thick ? 10 + 62 * s : 3 + 17 * s);
      X.globalAlpha = clamp(s * 9); X.lineWidth = w; X.strokeStyle = mix(a, b, c); X.beginPath(); X.arc(x, y, r, 0, 7); X.stroke();
      if (w > 4) { X.lineWidth = w * .3; X.strokeStyle = mix(a.map((v) => Math.min(255, v + 62)), b.map((v) => Math.min(255, v + 62)), c); X.beginPath(); X.arc(x, y, r - w * .12, 0, 7); X.stroke(); }
    }
    X.globalAlpha = 1; X.lineCap = "round";
    for (let i = 0; i < 34; i++) { const p = (noise(i) + go * (.055 + noise(i + 5) * .03)) % 1, a = noise(i + 50) * 6.283 + spin, d0 = light + 30 + p ** 2.6 * 1150, d1 = d0 + 16 + p * p * 190; X.strokeStyle = ["#ffd98a", "#ff8a5a", "#ff7ad0", "#ffe9bd"][i % 4]; X.globalAlpha = clamp(p * 4) * .9; X.lineWidth = 1.5 + p * p * 7; X.beginPath(); X.moveTo(lx + Math.cos(a) * d0, ly + Math.sin(a) * d0 * .9); X.lineTo(lx + Math.cos(a + .05) * d1, ly + Math.sin(a + .05) * d1 * .9); X.stroke(); }
    X.globalAlpha = 1; g = X.createRadialGradient(lx, ly, 0, lx, ly, light * 1.5); g.addColorStop(0, "#fffaf0"); g.addColorStop(.6, "#fff1d4"); g.addColorStop(.72, "rgba(255,214,140,.8)"); g.addColorStop(1, "rgba(255,160,90,0)"); X.fillStyle = g; X.beginPath(); X.arc(lx, ly, light * 1.5, 0, 7); X.fill();
    dim(dark);
  }
  const vortex = (x, y, d, turn, a = 1) => { X.save(); X.globalAlpha = a; X.translate(x, y); X.rotate(turn); put(PICS.swirl, -d / 2, -d / 2, d, d); X.restore(); };

  /* ---------- the garage ---------- */
  const MX = 620, MY = 460; // MX, MY = the stool that the remote stands on
  // the homemade remote, h high, standing on x, y (the picture has .087 of its height empty under the foot, and the glass itself is .7875 of it)
  function relic(x, y, h, T, turn = 0) { const k = h / .7875; X.save(); X.globalCompositeOperation = "lighter"; soft(x, y - h * .45, h * (.95 + .05 * Math.sin(T * 3)), "130,140,255", .5); X.restore(); X.save(); X.translate(x, y); X.rotate(turn); put(PICS.gadget, -k * .375, -k * .9135, k * .75, k); X.restore(); }
  const BITS = []; { const C = 4, R = 6, p = (i, j) => [clamp((i + (i % C ? (noise(i * 7 + j) - .5) * .7 : 0)) / C) * .62 + .19, clamp((j + (j % R ? (noise(i + j * 11 + 3) - .5) * .7 : 0)) / R) * .8 + .12]; for (let i = 0; i < C; i++) for (let j = 0; j < R; j++) { const a = p(i, j), b = p(i + 1, j), c = p(i, j + 1), d = p(i + 1, j + 1); BITS.push([a, b, c], [b, d, c]); } }
  /** What's left of it. u = seconds since it broke, k = the picture's height, blow = how far the bits go. */
  function shards(x, y, k, u, blow = 900, a = 1) { BITS.forEach((b, n) => { const cx = (b[0][0] + b[1][0] + b[2][0]) / 3, cy = (b[0][1] + b[1][1] + b[2][1]) / 3, w = Math.atan2(cy - .5 + (noise(n) - .5) * .3, (cx - .5) * .75 + (noise(n + 40) - .5) * .3), v = 1 - Math.exp(-u * 2.6), far = blow * (.35 + noise(n + 7) * .75) * v; X.save(); X.globalAlpha = a; X.translate(x + (cx - .5) * k * .75 + Math.cos(w) * far, y + (cy - .5) * k + Math.sin(w) * far); X.rotate((noise(n + 90) - .5) * 9 * u); X.scale(1 + v * noise(n + 3) * .9, 1 + v * noise(n + 3) * .9); X.beginPath(); b.forEach(([p, q], j) => X[j ? "lineTo" : "moveTo"]((p - cx) * k * .75, (q - cy) * k)); X.closePath(); X.fillStyle = "rgba(255,214,240,.34)"; X.fill(); X.save(); X.clip(); put(PICS.gadget, -cx * k * .75, -cy * k, k * .75, k); X.restore(); X.strokeStyle = "rgba(255,244,250,.75)"; X.lineWidth = 2; X.stroke(); X.restore(); }); }
  const YEARS = ["776 BC", "1215", "44 BC", "1492", "AD 79", "1789", "1912", "1066", "1666", "1969", "2560 BC", "1989"];
  const loose = (y, x0, y0, size, turn, a) => { X.save(); X.globalAlpha = clamp(a); X.translate(x0, y0); X.rotate(turn); X.font = `400 ${size}px "${FACE}"`; X.textAlign = "center"; X.textBaseline = "middle"; X.lineJoin = "round"; X.strokeStyle = "rgba(40,12,90,.7)"; X.lineWidth = size * .12; X.strokeText(y, 0, 0); X.fillStyle = "#ffe9c4"; X.fillText(y, 0, 0); X.restore(); };
  const HOLE = [800, 340]; // the hole in time
  const zap = (x0, y0, x1, y1, seed, w = 3, a = 1, rough = .18) => glowLine(X, jagged(x0, y0, x1, y1, rough, seed, 6), w, a);
  const spit = (x, y, r, T, n, a = 1) => { const sd = Math.floor(T * 16); for (let i = 0; i < n; i++) { const g = noise(sd + i * 3.1) * 6.283, l = r * (.6 + noise(sd * 1.7 + i) * .8); zap(x + Math.cos(g) * r * .3, y + Math.sin(g) * r * .3, x + Math.cos(g) * l, y + Math.sin(g) * l, sd * 7 + i, 1.8, a, .28); } }; // sparks

  function beams(T, x, y) { X.save(); X.globalCompositeOperation = "screen"; for (let i = 0; i < 6; i++) { const a = Math.PI * .5 + (i - 2.5) * .36 + Math.sin(T * 2.1 + i) * .22, c = ["255,90,190", "120,110,255", "60,220,255", "255,190,70", "255,90,190", "140,255,160"][(i + Math.floor((T - IN) / B)) % 6], g = X.createLinearGradient(x, y, x + Math.cos(a) * 900, y + Math.sin(a) * 900); g.addColorStop(0, `rgba(${c},.5)`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.beginPath(); X.moveTo(x, y); X.lineTo(x + Math.cos(a - .09) * 950, y + Math.sin(a - .09) * 950); X.lineTo(x + Math.cos(a + .09) * 950, y + Math.sin(a + .09) * 950); X.fill(); } X.restore(); }
  function mirror(x, y, r, T) { // Pharaoh's disco ball
    X.strokeStyle = "#ffe9c4"; X.lineWidth = 3; X.beginPath(); X.moveTo(x, -20); X.lineTo(x, y - r); X.stroke(); X.save(); X.beginPath(); X.arc(x, y, r, 0, 7); X.clip();
    for (let j = -5; j < 5; j++) for (let i = -8; i < 8; i++) { const la = (j + .5) * .3, yy = Math.sin(la) * r, lo = ((i + (T * 1.6) % 1) * .2), xx = Math.sin(lo) * Math.cos(la) * r, l = noise(i - Math.floor(T * 1.6) + j * 17); if (Math.abs(lo) > 1.57) continue; X.fillStyle = mix([92, 60, 170], [255, 246, 230], l * (.55 + .45 * Math.cos(lo - .5))); X.fillRect(x + xx - r * .11 * Math.cos(lo) - .5, y + yy - r * .15, r * .22 * Math.cos(lo), r * .28 * Math.max(.3, Math.cos(la))); } X.restore();
  }
  /* ---------- home again (HOME_FILM) ---------- */
  const S0 = 28.35, JUMP = 3.37, LAND = 4.3, GUESTS = [["pharaoh", 1150, 806, 215, 5.12, 0], ["viking", 1345, 812, 180, 5.62, .5], ["gudrun", 1500, 800, 180, 5.72, 0], ["spaceman", 262, 792, 205, 6.06, .5]], SHUT = 6.55, STUCK = 8.02, TEETER = 9.75, PHEW = 12.1, FLAKE = 12.7, TOUCHED = 14.35, SMASH = 15.35;
  const home1 = [...stars.keys()].slice(0, won), left = [...stars.keys()].slice(won), AT = [590, 985, 435, 1130, 285, 1285, 135, 1440];
  function arrive(T) {
    const s = T + S0, leap = T - JUMP, light = lerp(80, 150, ease(T / 3)) + easeIn(leap / .95) * 1700, lx = 800, ly = 350, up = easeIn(leap / .9);
    X.save(); if (leap > 0) { const k = 8 * clamp(leap * 2); X.translate(Math.sin(T * 70) * k, Math.cos(T * 62) * k); } tunnel(T * 9 + Math.max(0, leap) ** 2 * 14, { lx, ly, light });
    [["1989", -.3], ["1999", .7], ["2009", 1.7], ["2019", 2.6]].forEach(([y, when], i) => { const p = (T - when) / 1.15; if (p > 0 && p < 1) loose(y, lerp(lx, 800 + (i % 2 ? 1000 : -1000), p ** 2), lerp(ly, 300, p), 24 + p ** 2.4 * 480, 0, Math.min(p * 6, (1 - p) * 5)); });
    home1.forEach((i, n) => { const x = won === 1 ? 800 : 800 + (n - (won - 1) / 2) * Math.min(300, 1300 / won), d = Math.min(240, 1500 / won); fly(i, lerp(x + Math.sin(s * 2 + n) * 26, lx, up), lerp(600 + (n % 2) * 40 + Math.cos(s * 2.4 + n) * 16, ly, up), lerp(d, 14, up), T, { tail: leap > 0 ? 1.8 : 1.1, turn: Math.sin(s * 1.7 + n) * .09 * (1 - up), tip: sway(s, .07, n * .5) }); });
    X.restore(); word("Back to today", 800, 862, 128, T, .1, { to: JUMP - .15 }); word("One more jump", 800, 862, 128, T, JUMP, { to: LAND - .1 }); flash(T, .25); if (leap > .6) dim(ease((leap - .6) / .32), "255,247,230");
  }
  const scrap = (x, y, w, turn, flip, c) => { X.save(); X.translate(x, y); X.rotate(turn); X.scale(1, Math.cos(flip)); X.fillStyle = c; X.fillRect(-w / 2, -w * .32, w, w * .64); X.restore(); };
  function back(T) {
    const s = T + S0, t = T - LAND, calm = T > TEETER - .2, near = ease((T - TEETER + .45) / .6), wide = ease((T - SMASH) / .4), u = T - SMASH, dance = (off) => (calm ? 0 : hop(s, 1, off)), look = T >= STUCK && T < TEETER - .45 && left.length;
    X.save(); shake(T - LAND - .5, 12); shake(u, 26); if (u > 0) { const k = 5 * clamp(u); X.translate(Math.sin(T * 71) * k, Math.cos(T * 63) * k); }
    if (look) camera(475, 343, 9 + (T - STUCK) * .1); else camera(800, lerp(450, 456, near * (1 - wide)), lerp(1, 1.1, near * (1 - wide)));
    put(PICS.garage, 0, 0, W, H);
    // whoever didn't make it is on the telly, still stuck at the pyramids
    X.save(); X.beginPath(); X.roundRect(432, 305, 87, 67, 9); X.clip(); put(PICS.telly, 432, 305, 87, 68); left.forEach((i, n) => { const row = left.length > 4 && n % 2, d = left.length > 4 ? 15 : 19, x = 475 + (n - (left.length - 1) / 2) * Math.min(19, 72 / left.length), y = (row ? 347 : 360) + (look ? Math.abs(Math.sin(T * 9 + n * 1.3)) * -3 : 0); chip(i, x, y, d, { turn: Math.sin(T * 7 + n * 2) * .1 }); });
    X.fillStyle = "rgba(120,190,255,.16)"; X.fillRect(432, 305, 87, 67); X.fillStyle = "rgba(10,10,40,.16)"; for (let y = 305; y < 372; y += 2.4) X.fillRect(432, y, 87, .9); X.restore();
    // the hole they come through, and the remote putting itself back together
    const open = t < 0 ? 0 : easeOut(t / .3) * (1 - easeIn((T - SHUT) / .38)); if (open > 0) { const d = 820 * open; X.save(); X.globalCompositeOperation = "screen"; const g = X.createRadialGradient(...HOLE, 20, ...HOLE, d + 1); g.addColorStop(0, "rgba(255,150,90,.7)"); g.addColorStop(.4, "rgba(220,60,170,.4)"); g.addColorStop(1, "rgba(90,30,180,0)"); X.fillStyle = g; X.fillRect(-100, -100, W + 200, H + 200); X.restore(); vortex(...HOLE, d, -T * 5); }
    const whole = SHUT + .05; if (T > 5 && T < whole) shards(MX, MY - 130, 333, 1.1 * (1 - ease((T - 5) / (whole - 5))), 1150, clamp((T - 5) * 3));
    const wob = (when, much) => { const v = T - when; return v > 0 && v < .62 ? Math.sin(v / .62 * Math.PI * 2) * much * (1 - v * .7) : 0; }, tip = wob(TEETER, .07) + wob(TEETER + .62, -.13) + wob(TEETER + 1.24, .2) + wob(TEETER + 1.86, -.06) + easeIn((T - TOUCHED - .5) / (SMASH - TOUCHED - .5)) * 1.15;
    if (T >= whole && u < 0) relic(MX + clamp(tip - .2) * 60, MY, 262, T, tip); flash(T - whole, .22);
    if (u > 0) { const d = 900 * easeOut(u / .9); vortex(...HOLE, d, -T * 5); shards(MX + 60, MY - 60, 333, u, 1150, clamp(3 - u * 1.4)); YEARS.forEach((y, i) => { const p = clamp((u - i * .03) / 1.6), a = i * .5236 + .3; if (p > 0) loose(y, 800 + Math.cos(a) * 1050 * easeOut(p), 360 + Math.sin(a) * 620 * easeOut(p), 30 + p * 90, (noise(i) - .5) * 2 * p, Math.min(p * 9, (1 - p) * 3)); }); }
    // friends from the past, who came along for the ride
    if (T > SHUT) mirror(1150, lerp(-90, 96, easeOut((T - SHUT) / .4)), 54, calm ? TEETER - .2 : T); if (T > SHUT && !calm) beams(s, 1150, 130);
    const jolt = u > 0 ? Math.abs(Math.sin(u * 9)) * 60 * clamp(1 - u * .6) : 0, stare = calm && u < 0;
    GUESTS.forEach(([n, x, foot, d, when, off], j) => { const v = T - when; if (v < 0) return; const p = ease(v / .42), y = foot - d * .5, float = n === "spaceman" ? 34 + Math.sin(T * 2.4) * (stare ? 3 : 20) : 0, up = float - dance(off) * 40 + jolt; shade(x, foot, d * .9 * p, .3); guest(n, lerp(HOLE[0], x, p), lerp(HOLE[1], y, p) - Math.sin(p * Math.PI) * 170 - up * p, lerp(14, d, p), { turn: (1 - p) * 6 + (stare ? (x < 800 ? .1 : -.1) : sway(s, .13, off)) }); });
    // the ones who made it
    home1.map((i, n) => [i, n]).sort((a, b) => b[1] - a[1]).forEach(([i, n]) => { const when = LAND + .06 + n * .06, v = T - when; if (v < 0) return; const d = won === 1 ? 188 : 134, x = AT[n], foot = 862 - (n % 4 > 1 ? 14 : 0), p = ease(v / .5); if (v < .5) { fly(i, lerp(HOLE[0], x, p), lerp(HOLE[1], foot - d / 2, p) - Math.sin(p * Math.PI) * 190, lerp(16, d, p), T, { turn: p * 6.283, tail: 1 - p }); return; }
      const sq = 1 - .22 * Math.exp(-(v - .5) * 8) * Math.cos((v - .5) * 24); stand(i, x, foot, d, { up: Math.max(0, -dance(n % 2 ? .5 : 0) * 46 * clamp((v - .7) * 3)) + jolt, turn: stare ? (x < 800 ? .14 : -.14) : sway(s, .12, n * .5) * clamp(v - .6), sq }); puff(x, foot, d * .7, v - .5); });
    if (T > LAND + .5) for (let i = 0; i < 60; i++) { const v = T - LAND - .5 - noise(i) * 2.6, y = -30 + v * (190 + noise(i + 3) * 130), x = noise(i + 7) * 1600 + Math.sin(v * 3 + i) * 40; if (v > 0 && y < 890) scrap(x, y, 15, v * 2 + i, v * 7 + i, ["#ffc23f", "#ff5a8e", "#60d0ff", "#fff1d4", "#9a6aff"][i % 5]); }
    // one last scrap of confetti
    if (T > FLAKE && u < 0) { const p = clamp((T - FLAKE) / (TOUCHED - FLAKE)), fall = p < 1, topx = MX + Math.sin(tip) * 262, topy = MY - Math.cos(tip) * 262; scrap(fall ? topx + Math.sin(p * 13) * 90 * (1 - p) : topx, fall ? lerp(40, topy - 4, p) : topy - 4, 24, fall ? Math.sin(p * 13 + 1) * .6 : tip, fall ? Math.sin(p * 13) * 1.1 : 0, "#ffd23f"); }
    X.restore();
    const n = home1.map((i) => stars[i].name || "You"), who = won > 3 ? (won === 8 ? "Everybody" : `${["Four", "Five", "Six", "Seven"][won - 4]} of you`) : n.length > 1 ? `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}` : n[0], C = { wide: 1360 };
    word(`${who} made it home`, 800, 172, 112, T, LAND + .55, { ...C, to: SHUT - .02 }); word("And brought some friends", 800, 172, 112, T, SHUT + .06, { ...C, to: left.length ? STUCK - .02 : TEETER - .3 });
    if (look) { flash(T - STUCK, .14); word("Everyone else is still back there", 800, 850, 104, T, STUCK + .06, C); } else flash(T - TEETER + .45, .14);
    word("Nobody move", 800, 150, 100, T, TEETER + .15, { to: PHEW - .1 }); word("Phew", 800, 150, 100, T, PHEW, { to: PHEW + 1.1, slam: 1.05 }); word("Oh no", 800, 178, 150, T, SMASH + .5);
    flash(t, .4); flash(u, .34); if (T > 16.95) dim(ease((T - 16.95) / .4));
  }
  if (won) return (T) => { X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.imageSmoothingQuality = "high"; if (T < LAND) arrive(T); else back(T); };

  /* ---------- it works ---------- */
  const S = 4.4, PRESS = 2.62, AGAIN = 3.08, RACE = S + 8 * B, TITLE = S + 12 * B, LEN = PAST_FILM.length, dance = (T, high, off = 0) => hop(T - S + IN, high, off), lean = (T, much, off = 0) => sway(T - S + IN, much, off); // the song starts on a beat
  function tinker(T) { // a bit of tinkering, press... nothing. Press it again
    const t = T - PRESS, u = T - AGAIN, hot = clamp(u / 1.1), near = ease((T - .3) / 2.2), jab = (v) => (v > -.14 && v < .16 ? Math.sin((v + .14) / .3 * Math.PI) : 0), push = Math.max(jab(t), jab(u)), x = 800, y = 720, jit = hot ? Math.sin(T * 78) * 7 * hot : Math.sin(T * 3) * 2, wake = T > 3.62;
    X.save(); camera(lerp(800, 770, near), lerp(450, 500, near), lerp(1.02, 1.16, near) + hot * .05, hot * Math.sin(T * 44) * .004); put(PICS.garage, 0, 0, W, H);
    rest.map((i, n) => [i, n]).sort((a, b) => a[1] % 2 - b[1] % 2).forEach(([i, n]) => { const jump = wake ? Math.exp(-(T - 3.62) * 5) * Math.abs(Math.sin((T - 3.62) * 11)) * 46 : 0; stand(i, 955 + n * 80, n % 2 ? 806 : 716, n % 2 ? 158 : 146, { mood: wake ? "shock" : "flat", up: jump, turn: wake ? .12 : Math.sin(T * 1.1 + n) * .03 - (T > 1.9 && T < PRESS + .3 ? .07 : 0) }); });
    const work = T < 2 ? Math.sin(T * 9) * .05 : 0; stand(hero, 545, 850, 330, { turn: .05 + work + push * .16 - (t > .16 && u < -.1 ? .1 : 0), up: T < 2 ? Math.abs(Math.sin(T * 4.5)) * 8 : 0, mood: wake ? "shock" : t > .16 && u < -.1 ? "flat" : "chip", sq: 1 - push * .05 });
    relic(x + jit - push * 6, y + push * 10, 330, T, jit * .008 + .04); if (T < 2.1 && (T * 2.2) % 1 < .45) spit(x + 60, y - 270, 46, T, 2, .8); // still fiddling with it
    if (t > 0 && t < .3) soft(x - 6, y - 160, 90 * (1 - t / .3), "255,120,110", .7);
    if (u > .05) { spit(x - 60, y - 300, 70 + hot * 90, T, 2 + Math.round(hot * 6)); const sd = Math.floor(T * 15); [[475, 335, .3], [980, 352, .45], [1090, 515, .55], [1245, 290, .65], [300, 505, .72], [780, 110, .8], [370, 90, .88]].forEach(([a, b, when], n) => { if (hot > when) { zap(x - 60, y - 310, a, b, sd * 3 + n, 2.6); soft(a, b, 70, "170,190,255", .7); } }); }
    X.restore(); if (hot > .85) dim(ease((hot - .85) / .15) * .8, "235,240,255");
  }
  const PAST = [["norman", 330, 640, 200, .12], ["spaceman", 1290, 560, 200, .24], ["wig", 560, 590, 180, .36], ["viking", 1080, 600, 185, .48], ["gudrun", 1470, 640, 180, .6], ["pharaoh", 800, 570, 250, .74]];
  const ROW = [hero, ...rest].map((i, n) => [i, 130 + [3, 4, 2, 5, 1, 6, 0, 7][n] * 191]);
  function pour(T) { // "Back to today, take me back to today": history comes in, and everybody goes out
    const t = T - S, d = 900 * easeOut(t / .8) * (1 + .02 * Math.sin(T * 12)), suck = t - 3.05; X.save(); shake(t, 30); PAST.forEach(([, , , , w]) => shake(t - w - .42, 8)); camera(800, 450, lerp(1.12, 1.01, easeOut(t / .7))); put(PICS.garage, 0, 0, W, H);
    X.save(); X.globalCompositeOperation = "screen"; const h = X.createRadialGradient(...HOLE, 40, ...HOLE, d + 1); h.addColorStop(0, "rgba(255,150,90,.8)"); h.addColorStop(.4, "rgba(220,60,170,.5)"); h.addColorStop(1, "rgba(90,30,180,0)"); X.fillStyle = h; X.fillRect(-100, -100, W + 200, H + 200); X.restore(); vortex(...HOLE, d * .8, -T * 5);
    const sd = Math.floor(T * 15), beat = ((T - S) / B) % 1; for (let i = 0; i < 5; i++) { const a = i * 1.257 + Math.floor((T - S) / B) * .7; zap(HOLE[0] + Math.cos(a) * 180, HOLE[1] + Math.sin(a) * 150, HOLE[0] + Math.cos(a) * 900, HOLE[1] + Math.sin(a) * 560, sd * 5 + i, 3.4, 1 - beat * .85); } // lightning on every beat
    YEARS.forEach((y, i) => { const p = clamp(((t - i * .03) % 1.97) / 1.6), a = i * .5236 + .3; if (t > 0 && p > 0) loose(y, 800 + Math.cos(a) * 1050 * easeOut(p), 360 + Math.sin(a) * 620 * easeOut(p), 30 + p * 80, (noise(i) - .5) * 2 * p, Math.min(p * 9, (1 - p) * 3)); });
    PAST.forEach(([n, x, y, w, when], j) => { const v = t - when; if (v < 0) return; const p = ease(v / .42), float = n === "spaceman" ? 60 + Math.sin(T * 2.4) * 24 : 0; shade(x, y + w * .55, w * .9 * p, .3); guest(n, lerp(HOLE[0], x, p), lerp(HOLE[1], y, p) - Math.sin(p * Math.PI) * 190 - (float - dance(T, 44, j % 2 ? .5 : 0)) * p, lerp(14, w, p), { turn: (1 - p) * 6 + lean(T, .13, j * .5) }); });
    ROW.forEach(([i, x], n) => { // off the floor, and then one after the other into the hole
      const p = easeIn((suck - n * .035) / .6), up = clamp((t - .5 - n * .05) / 1.4) * (90 + 40 * Math.sin(T * 2.6 + n * 1.7)); if (p >= 1) return;
      const y0 = 866 - up - 75 - Math.exp(-t * 4) * Math.abs(Math.sin(t * 14)) * 60; if (!p) shade(x, 872, 150 * (1 - up / 260), .3); const cx = lerp(x, HOLE[0], p) + Math.sin(p * Math.PI) * (n % 2 ? 120 : -120), cy = lerp(y0, HOLE[1], p), k = lerp(150, 16, p); if (p) fly(i, cx, cy, k, T, { turn: p * 7, tail: 1 }); else chip(i, cx, cy, k, { turn: lean(T, .16, n * .5), mood: t < 1.4 + n * .1 ? "shock" : "chip" }); if (!n && !p) relic(cx + 105, cy + 75, 130, T, lean(T, .3)); });
    X.restore(); flash(t, .4, "235,240,255");
  }
  const LANE = ROW.map(([i], n) => [i, 170 + n * 180, [640, 545, 665, 560, 672, 548, 650, 552][n], n]).sort((a, b) => a[2] - b[2]);
  function race(T) { // home, through the hole
    const t = T - RACE, rush = easeIn((t - 1.45) / .52); tunnel(T * 8, { lx: 800, ly: 330, light: lerp(56, 90, ease(t / 2)) + rush * 900 });
    LANE.forEach(([i, x, y, n]) => { const u = easeOut((t - n * .03) / .4), push = Math.sin(T * 1.7 + n * 2.1) * 40; fly(i, lerp(x, 800, rush), lerp(lerp(1250, y, u) - push, 340, rush), (152 - push * .14) * (1 - rush * .9), T, { turn: (x - 800) * -.00018 + Math.sin(T * 5 + n) * .03, tip: lean(T, .06, n % 2 ? .5 : 0) }); }); flash(t, .2);
  }
  let stage = null;
  function title(T) { // "Back to today"
    const t = T - TITLE, beat = 1 + .05 * Math.exp(-((t % (2 * B))) * 6), turn = -t * .5 - 2.4 * (1 - easeOut(t / 1.2)); tunnel(T * 2.4, { lx: 800, ly: 400, light: 60, dark: .5 });
    [...stars.keys()].forEach((i) => { const a = i / 8 * 6.283 + t * .42 - .8, u = easeOut((t - .1) / .9); fly(i, 800 + Math.cos(a) * 665 * u, 440 + Math.sin(a) * 300 * u, (88 + Math.sin(a) * 22) * 1.4, T, { tail: .8, turn: Math.cos(a) * .16, tip: lean(T, .1, i * .5) }); });
    vortex(800, 440, 640 * beat * lerp(.3, 1, spring(t / .45)), turn); const s = 1230 * lerp(1.7, 1, spring((t - .02) / .3)) * (1 + (beat - 1) * .4);
    if (!stage) stage = Object.assign(document.createElement("canvas"), { width: 1280, height: 640 }); drawStrikes(stage.getContext("2d"), PICS.words, [2 * B, 4 * B], t); // struck into the next era every other beat
    X.save(); X.globalAlpha = clamp(t / .08); put(stage, 800 - s / 2, 440 - s / 4, s, s / 2); X.restore(); flash(t, .36, "255,247,230");
  }
  return (T) => { X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.imageSmoothingQuality = "high"; (T < S ? tinker : T < RACE ? pour : T < TITLE ? race : title)(T); dim(clamp((T - LEN + .5) / .45), "16,66,48"); };
}
