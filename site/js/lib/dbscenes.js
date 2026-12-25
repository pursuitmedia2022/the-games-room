// Double Bill's scenes inside the game (Kevin 2026-12-25): Gerald eating whoever fell in, the players talking on the bridge, and the winner with the
// treasure. Each one is drawn on a canvas in stage units, 1600 x 900, from the players' own chips. Pictures: tools/double-bill/scenepack.py.
import { W, H, PICS, FACE, pic, clamp, lerp, easeOut, easeIn, ease, spring, noise, kit } from "./dbkit.js";
import { h, clock } from "./util.js";
import { soundSet } from "./fx.js";
import { filmSong } from "./music.js";
import { navBar } from "./remote.js";
import { castOf } from "./film.js";

const GAME = "/brand/double-bill/", DIR = GAME + "scenes/", FILM = GAME + "film/"; let loading = null;
/** Fetch every picture the scenes need. Resolves to false when one is missing. */
export const scenesReady = () => (loading ||= Promise.all([...["stuffed", "burpface", "inside", "chamber", "bridgeside", "heap", "treasure"].map((n) => pic(n, `${DIR}${n}.webp`)), pic("swamp", FILM + "swamp.webp"), pic("hat", FILM + "hat.webp"),
  ...["gerald", "geraldopen", "kernel"].map((n) => pic(n, `${GAME}${n}.webp`)), Promise.resolve(document.fonts?.load(`100px "${FACE}"`)).then(() => true, () => true)]).then((l) => { const ok = l.every(Boolean); if (!ok) loading = null; return ok; }));

/** How long a line stays up, and when each line of a chat starts. */
const reading = (words) => clamp(1.15 + words.length * .04, 1.5, 3), starts = (script) => script.map((_, j) => .5 + script.slice(0, j).reduce((a, s) => a + reading(s[1]), 0));

export function scenes(X, stars) {
  const { put, camera, shake, flash, dim, word, chip, stand, gerald, motes, ring, drops } = kit(X, stars), q = X.canvas.width / W;
  const full = (n, zoom = 1, x = W / 2, y = H / 2) => { zoom = Math.max(zoom, 1.09); const m = H / 2 / zoom; X.save(); camera(x, clamp(y, m, H - m), zoom); // always covers the edges, also when the picture shakes
    put(PICS[n], 0, 0, W, H); X.restore(); };
  const kernel = (x, y, s, turn, a = 1) => { if (a <= 0) return; const k = PICS.kernel; X.save(); X.globalAlpha = a; X.translate(x, y); X.rotate(turn); put(k, -s / 2, -s / 2, s, s * k.height / k.width); X.restore(); };
  /** Popcorn bursting out of x, y: n kernels, thrown at speed v, towards us when big > 1. */
  const burst = (x, y, t, n, v, { big = 1, spread = Math.PI, up = -Math.PI / 2, fall = 1500, seed = 0 } = {}) => { if (t < 0 || t > 1.6) return; for (let i = 0; i < n; i++) { const a = up + (noise(i + seed) - .5) * spread, u = v * (.45 + noise(i + seed + 40) * .8), s = (24 + noise(i + seed + 9) * 34) * lerp(1, big, clamp(t * 1.4)); kernel(x + Math.cos(a) * u * t, y + Math.sin(a) * u * t + fall * t * t / 2, s, t * (noise(i + 5) - .5) * 14, clamp((1.6 - t) * 3)); } };
  const bubbles = (x, y, wide, T, n = 14) => { for (let i = 0; i < n; i++) { const p = (T * (.9 + noise(i) * .7) + noise(i + 3)) % 1, r = (4 + noise(i + 6) * 12) * Math.sin(p * Math.PI); X.strokeStyle = "rgba(235,255,250,.8)"; X.lineWidth = 2.5; X.fillStyle = "rgba(200,250,240,.25)"; X.beginPath(); X.arc(x + (noise(i + 9) - .5) * wide, y + (noise(i + 12) - .5) * wide * .16 - p * 14, r, 0, 7); X.fill(); X.stroke(); } };
  /** A swimmer: the bottom of the chip is under the water. */
  function swim(i, x, y, d, T, { turn = 0 } = {}) { const bob = Math.sin(T * 3.4 + i * 1.7) * 7, line = y + d * .2; X.save(); X.beginPath(); X.rect(x - d * 1.2, y - d * 1.6, d * 2.4, line - y + d * 1.6); X.clip(); chip(i, x, y + bob, d, { turn: Math.sin(T * 2.3 + i) * .1 + turn }); X.restore(); X.strokeStyle = "rgba(235,255,250,.75)"; X.lineWidth = 4; X.beginPath(); X.ellipse(x, line, d * (.62 + Math.sin(T * 3 + i) * .04), d * .13, 0, 0, 7); X.stroke(); X.fillStyle = "rgba(190,245,232,.28)"; X.beginPath(); X.ellipse(x, line + d * .05, d * .55, d * .1, 0, 0, Math.PI); X.fill(); }
  /** Where n swimmers float: one row up to four, two rows after that. */
  const pool = (n, k) => { const two = n > 4, front = two ? Math.ceil(n / 2) : n, row = k < front ? 0 : 1, m = row ? n - front : front, j = row ? k - front : k, gap = Math.min(250, 1050 / m); return [800 + (j - (m - 1) / 2) * gap + (row ? 40 : 0), row ? 560 : 690, two ? (row ? 112 : 142) : 168]; };
  /** Gerald up to his chin in the water, with the line it makes. y = the top of the water in front of him. */
  function river(face, y, up, h, { turn = 0, sx = 1, sy = 1, x = 800 } = {}) { X.save(); X.beginPath(); X.rect(-300, -900, W + 600, y + 900); X.clip(); gerald(face, x, y - up, h, turn, sx, sy); X.restore(); const w = h * .27; X.strokeStyle = "rgba(240,255,252,.85)"; X.lineWidth = 6; X.beginPath(); X.ellipse(x, y, w, w * .13, 0, 0, 7); X.stroke(); X.lineWidth = 3; X.beginPath(); X.ellipse(x, y + 6, w * 1.35, w * .2, 0, 0, 7); X.stroke(); }
  const shadow = (x, y, k, a = .5) => { const g = X.createRadialGradient(0, 0, 0, 0, 0, 420 * k); g.addColorStop(0, `rgba(4,40,38,${a})`); g.addColorStop(1, "rgba(4,40,38,0)"); X.save(); X.translate(x, y); X.scale(1, .3); X.fillStyle = g; X.beginPath(); X.arc(0, 0, 420 * k, 0, 7); X.fill(); X.restore(); };
  /** Shock rings coming out of his mouth. */
  const blast = (x, y, t) => { for (let i = 0; i < 5; i++) { const p = (t - i * .13) / .8; if (p < 0 || p > 1) continue; X.strokeStyle = `rgba(214,232,120,${.75 * (1 - p)})`; X.lineWidth = 26 * (1 - p) + 4; X.beginPath(); X.ellipse(x, y, 60 + p * 900, 45 + p * 620, 0, 0, 7); X.stroke(); } };
  const chewing = (t) => ({ turn: Math.sin(t * 13) * .035, sx: 1 + Math.sin(t * 26) * .035, sy: 1 - Math.sin(t * 26) * .045 });
  const WATER = 800, MOUTH = [800, 640];

  /** A: he comes up from underneath and takes the lot in one bite. */
  function gulp(T, who) {
    const n = who.length, UP = .95, SNAP = 1.55, GULP = 3.3, BURP = 4.0, DOWN = 5.35;
    X.save(); shake(T - UP, 20); shake(T - SNAP, 34); if (T > BURP && T < BURP + .95) X.translate(Math.sin(T * 90) * 5, Math.cos(T * 77) * 5); full("swamp", 1.04 + .05 * ease(T / 6), 800, 480);
    if (T < UP + .2) { shadow(800, 760, lerp(.3, 1.6, ease(T / UP)), .75); bubbles(800, 770, lerp(120, 760, T / UP), T, 26); }
    if (T >= UP) {
      const rise = spring((T - UP) / .4), down = easeIn((T - DOWN) / .4), up = lerp(-420, 235, rise) - 640 * down;
      if (T < SNAP) river(true, WATER, up, 960, { turn: Math.sin(T * 20) * .02 });
      else if (T < GULP) river("stuffed", WATER, up, 960, chewing(T - SNAP));
      else if (T < BURP) { const g = clamp((T - GULP) / .5); river("stuffed", WATER, up + Math.sin(g * Math.PI) * 46, 960, { sx: 1 - Math.sin(g * Math.PI) * .13, sy: 1 + Math.sin(g * Math.PI) * .12 }); }
      else if (T < BURP + 1.05) river("burpface", WATER, up + 10, 960, { turn: Math.sin(T * 60) * .012, sx: 1.03, sy: 1.02 });
      else river(false, WATER, up, 960);
      for (const [a, b, c] of [[0, 260, 300], [.08, 430, 240], [.02, 90, 380]]) { drops(800 - b, WATER, c * 1.5, T - UP - a); drops(800 + b, WATER, c * 1.5, T - UP - a); } ring(800, WATER, 700, (T - UP) / 1); ring(800, WATER, 520, (T - UP - .15) / 1);
    }
    who.forEach((i, k) => {
      const [x, y, d] = pool(n, k); if (T < UP + .04) return swim(i, x, y, d, T, { turn: Math.sin(T * 14 + k) * .1 * clamp(T * 2 - .5) });
      const p = clamp((T - UP - .04) / (SNAP - UP - .1)); if (T >= SNAP) return; const lift = 4 * p * (1 - p); chip(i, lerp(x, MOUTH[0] + (k - (n - 1) / 2) * 26, ease(p)), lerp(y, MOUTH[1], p * p) - lift * (330 + noise(k) * 130), lerp(d * 1.1, d * .5, p * p), { turn: p * (6 + k) * (k % 2 ? 1 : -1) });
    });
    burst(MOUTH[0], MOUTH[1], T - SNAP, 46, 900); flash(T - SNAP, .1);
    for (let j = 0; j < 5; j++) burst(j % 2 ? 660 : 940, 660, T - SNAP - .35 - j * .28, 5, 420, { spread: 1.6, seed: j * 20 });
    word("Chomp!", 800, 215, 230, T, SNAP + .02, { to: 2.45, turn: -.1 }); if (T > 2.45) word(n > 1 ? "Help!" : "Hello?", 420, 330, 78, T, 2.5, { to: 3.2, turn: -.2 }); word(n > 1 ? "It’s dark in here!" : "Anyone?", 1180, 300, 74, T, 2.75, { to: 3.25, turn: .12 });
    word("Gulp", 800, 200, 150, T, GULP + .05, { to: BURP - .05 });
    if (T >= BURP) { blast(815, 700, T - BURP); for (let j = 0; j < 4; j++) burst(815, 700, T - BURP - j * .16, 12, 1250, { big: 3.4, spread: Math.PI * 2, fall: 500, seed: j * 30 }); word("Buuuurp!", 800, 215, 200, T, BURP + .04, { to: DOWN + .1, turn: -.08 }); }
    X.restore();
  }
  gulp.long = () => 5.9; gulp.cues = () => [["lurk", 0], ["erupt", .92], ["crunch", 1.51], ["munch", 1.95], ["burp", 3.95], ["dive", 5.4]];

  /** B: he throws them in the air one at a time and catches them like popcorn. */
  function toss(T, who) {
    const n = who.length, FIRST = 1.15, gap = clamp(2.7 / n, .42, .85), fly = .78, last = FIRST + (n - 1) * gap + fly, END = last + 1.25;
    const k = who.findIndex((_, j) => T >= FIRST + j * gap && T < FIRST + j * gap + fly), bite = who.reduce((a, _, j) => (T >= FIRST + j * gap + fly ? j : a), -1), since = bite < 0 ? 9 : T - (FIRST + bite * gap + fly);
    const next = who.reduce((a, _, j) => { const l = FIRST + j * gap + fly; return l > T ? Math.min(a, l - T) : a; }, 9);
    X.save(); if (since < .5) shake(since, 24); full("swamp", 1.04, 800, 480); shadow(800, 780, 1.2, .5);
    const up = lerp(-520, 225, spring(T / .7)) - 640 * easeIn((T - END - .75) / .35), nod = k >= 0 ? Math.sin(clamp((T - FIRST - k * gap) / .25) * Math.PI) * 60 : 0;
    const face = T > last + .15 ? (T > END ? "burpface" : "stuffed") : next < .4 && !(since < .16) ? true : since < .16 ? false : false;
    river(face, WATER, up + nod, 900, T > last + .15 && T < END ? chewing(T) : { turn: k >= 0 ? (k % 2 ? .09 : -.09) * Math.sin(clamp((T - FIRST - k * gap) / fly) * Math.PI) : Math.sin(T * 3) * .02, sy: since < .2 ? .93 : 1, sx: since < .2 ? 1.05 : 1 });
    if (T < 1) { drops(560, WATER, 300, T - .06); drops(1040, WATER, 300, T - .06); ring(800, WATER, 620, T / .9); }
    who.forEach((i, j) => {
      const bx = 800 + (j % 2 ? 1 : -1) * (n > 4 ? 390 + Math.floor(j / 2) * 118 : 440 + Math.floor(j / 2) * 190), d = n > 4 ? 120 : 160, t0 = FIRST + j * gap, p = (T - t0) / fly;
      if (p < 0) return swim(i, bx, 740 + (Math.floor(j / 2) % 2) * 44, d, T, { turn: Math.sin(T * 14 + j) * .08 }); if (p >= 1) return; if (p < .12) drops(bx, 750, 260, (T - t0) * 2);
      chip(i, lerp(bx, 800, p), lerp(740, 640, p) - 4 * p * (1 - p) * 640, lerp(d * 1.05, d * .7, easeIn(p)), { turn: p * 11 * (j % 2 ? 1 : -1) });
    });
    who.forEach((_, j) => { const t = T - (FIRST + j * gap + fly); burst(800, 640, t, 22, 860, { seed: j * 25 }); const s = [[430, 300, -.14], [1170, 280, .1], [480, 210, -.06], [1130, 390, .12]][j % 4]; word(["Chomp!", "Crunch!", "Munch!", "Yum!"][j % 4], s[0], s[1], n > 4 ? 130 : 160, T, FIRST + j * gap + fly, { to: FIRST + j * gap + fly + Math.max(.4, gap - .08), turn: s[2] }); });
    if (since < .5) flash(since, .1);
    if (T > END) { blast(812, 690, T - END); burst(812, 690, T - END, 26, 1100, { big: 3, spread: Math.PI * 2, fall: 500 }); } word("Pardon me", 800, 190, 150, T, END + .05, { to: END + 1.1 });
    X.restore();
  }
  const TOSS = (n) => { const gap = clamp(2.7 / n, .42, .85); return [gap, 1.15 + (n - 1) * gap + .78 + 1.25]; }; // time between throws, and when he burps
  toss.long = (who) => TOSS(who.length)[1] + 1.4; toss.cues = (who) => { const [gap, end] = TOSS(who.length); return [["erupt", 0], ...who.flatMap((_, j) => [["dive", 1.15 + j * gap], ["crunch", 1.89 + j * gap]]), ["munch", end - .95], ["burp", end - .03], ["dive", end + .8]]; };

  /** C: his hat drifts by, sinks, and then we are in his mouth with them. */
  function inside(T, who) {
    const n = who.length, SINK = 1.35, UP = 1.75, IN = 2.15, BITES = [2.75, 3.35, 3.95], OUT = 4.75;
    X.save();
    if (T < IN) {
      shake(T - UP, 30); full("swamp", 1.05, 800, 480); const z = easeIn((T - UP) / (IN - UP));
      if (T < UP) { const p = ease(T / SINK), x = lerp(1720, 800, p), dip = easeIn((T - SINK) / .3) * 130; X.save(); X.beginPath(); X.rect(0, 0, W, 590); X.clip(); put(PICS.hat, x - 130, 505 + Math.sin(T * 5) * 5 + dip, 260, 260 * PICS.hat.height / PICS.hat.width); X.restore(); for (let j = 0; j < 4; j++) if (T < SINK + .2) { X.strokeStyle = `rgba(235,255,250,${.6 - j * .13})`; X.lineWidth = 4; X.beginPath(); X.moveTo(x - 140 + j * 46, 588 + j * 4); X.quadraticCurveTo(x + 60 + j * 60, 596 + j * 12, x + 260 + j * 80, 604 + j * 22); X.stroke(); } if (T > SINK) { ring(800, 592, 260, (T - SINK) / .5); bubbles(800, 720, 420, T, 20); shadow(800, 740, lerp(.4, 1.7, (T - SINK) / .4), .7); } }
      who.forEach((i, k) => { const [x, y, d] = pool(n, k); if (T < UP) swim(i, x, y + 30, d, T, { turn: T > SINK ? Math.sin(T * 26 + k) * .12 : 0 }); });
      if (T >= UP) { const h = lerp(500, 5200, z); gerald(true, 800, lerp(900, 520, clamp((T - UP) / .2)) - h * .075, h); who.forEach((i, k) => chip(i, 800 + (pool(n, k)[0] - 800) * lerp(1, .5, z), lerp(620, 430, z) + (k % 2) * 60, lerp(170, 210, z), { turn: z * 9 * (k % 2 ? 1 : -1) })); drops(500, 800, 460, T - UP); drops(1100, 800, 460, T - UP); }
      word("Nice hat", 800, 230, 150, T, .25, { to: SINK + .1 });
    } else if (T < OUT) {
      const open = BITES.reduce((a, b) => { const t = T - b; return Math.min(a, t < -.16 ? 1 : t < 0 ? 1 - ease((t + .16) / .16) : t < .1 ? 0 : b === BITES[2] ? 0 : ease((t - .1) / .22)); }, 1), hit = BITES.reduce((a, b) => (T >= b ? T - b : a), 9), g = clamp((T - 4.2) / .5);
      if (hit < .5) shake(hit, 34); X.save(); X.beginPath(); X.rect(0, 0, W, H); full("swamp", 1.25, 800, 470); X.restore();
      const drop = (1 - open) * 335, lift = (1 - open) * 300, cut = 330, m = PICS.inside, sc = m.width / W;
      
      const people = () => who.forEach((i, k) => { const gap = Math.min(230, 1050 / n), x = 800 + (k - (n - 1) / 2) * gap, y0 = 705 + (n > 4 ? (k % 2) * 60 - 20 : 0), d = n > 4 ? 150 : 210, hop = Math.abs(Math.sin(T * 9 + k)) * 60 * open; chip(i, x + Math.sin(T * 11 + k * 2) * 14 + (800 - x) * g * .8, y0 - hop - d * .4 - lift * .55 + g * 620, d * (1 + g * 1.6), { turn: Math.sin(T * 12 + k) * .16 + g * 5 * (k % 2 ? 1 : -1), sy: 1 - (1 - open) * .22, sx: 1 + (1 - open) * .16 }); });
      const lower = () => { const e = 150; put(m, 0, cut * sc, m.width, (H - cut - e) * sc, -50, cut - lift, W + 100, H - cut - e); put(m, 0, (H - e) * sc, m.width, e * sc, -50, H - e - lift - 1, W + 100, e + lift + 50); }, upper = () => { put(m, 0, 0, m.width, cut * sc, -50, drop, W + 100, cut); const g = X.createLinearGradient(0, drop - 330, 0, drop + 34); g.addColorStop(0, "#4a0d10"); g.addColorStop(.72, "#8a1c1d"); g.addColorStop(.9, "#c8453f"); g.addColorStop(1, "#7d1718"); X.fillStyle = g; X.beginPath(); X.moveTo(-90, -90); X.lineTo(W + 90, -90); X.lineTo(W + 90, drop + 10);
        for (let i = 10; i > 0; i--) { const x = (i - .5) * 178 - 89; X.quadraticCurveTo(x + 40, drop + 46, x - 89, drop + 12); } X.lineTo(-90, drop + 10); X.fill(); };
      lower(); people(); upper(); BITES.forEach((b, j) => { burst([500, 1100, 800][j], 480, T - b, 20, 900, { seed: j * 31 }); word(["Chomp!", "Chomp!", "Gulp!"][j], [560, 1040, 800][j], [330, 330, 420][j], [210, 210, 270][j], T, b, { to: b + (j === 2 ? .7 : .42), turn: [-.12, .08, -.06][j] }); if (T - b < .5) flash(T - b, .07); });
    } else {
      const t = T - OUT; full("swamp", 1.04, 800, 480); X.translate(Math.sin(T * 90) * 5 * clamp(1.2 - t), 0); river(t < 1.05 ? "burpface" : false, WATER, 235, 960, { turn: t < 1 ? Math.sin(T * 60) * .012 : 0 }); if (t < 1.4) { blast(815, 700, t); for (let j = 0; j < 4; j++) burst(815, 700, t - j * .16, 12, 1250, { big: 3.4, spread: Math.PI * 2, fall: 500, seed: j * 30 }); } word("Buuuurp!", 800, 215, 200, T, OUT + .04, { to: OUT + 1.35, turn: -.08 }); flash(t, .1);
    }
    X.restore();
  }
  inside.long = () => 6.4; inside.cues = () => [["lurk", 0], ["erupt", 1.72], ["crunch", 2.71], ["crunch", 3.31], ["crunch", 3.91], ["swallow", 4.1], ["burp", 4.7]];

  /* ---------- talking on the bridge ---------- */
  /** A line somebody says: white letters floating over their head, no box. */
  function say(text, x, y, T, from, to, size = 60) {
    const t = T - from, a = clamp(t / .12) * clamp((to - T) / .15); if (a <= 0) return; X.save(); X.globalAlpha = a; X.font = `800 ${size}px "Open Sans", sans-serif`; X.textAlign = "center"; X.textBaseline = "alphabetic"; X.lineJoin = "round";
    const wide = 760, lines = []; let row = ""; for (const w of text.split(" ")) { const next = row ? `${row} ${w}` : w; if (X.measureText(next).width > wide && row) { lines.push(row); row = w; } else row = next; } lines.push(row);
    const half = Math.max(...lines.map((l) => X.measureText(l).width)) / 2 + 80, k = lerp(.7, 1, easeOut(t / .18)); X.translate(clamp(x, half, W - half), y); X.scale(k, k);
    lines.forEach((l, i) => { const at = (i - lines.length + 1) * size * 1.18; X.strokeStyle = "rgba(28,14,4,.85)"; X.lineWidth = size * .3; X.strokeText(l, 0, at + 2); X.fillStyle = "#fff"; X.fillText(l, 0, at); }); X.restore();
  }
  /** script = [[index into the cast, words], ...], from data/bridgechat.js. */
  function chat(T, cast, script) {
    const n = cast.length, d = n > 6 ? 150 : n > 4 ? 172 : n > 1 ? 205 : 240, gap = Math.min(300, 1320 / n), spot = (k) => 800 + (k - (n - 1) / 2) * gap, at = starts(script), end = (j) => at[j + 1] ?? at[j] + reading(script[j][1]);
    const now = script.findIndex((_, j) => T < end(j)), to = spot(script[now < 0 ? script.length - 1 : now][0]);
    X.save(); camera(lerp(800, to, .06), 460 + Math.sin(T * 1.5) * 5, 1.07 + T * .003, Math.sin(T * 1.5) * .006); put(PICS.bridgeside, 0, 0, W, H);
    cast.forEach((i, k) => {
      const j = script.findIndex((s, m) => s[0] === k && T >= at[m] && T < end(m)), t = j < 0 ? -1 : T - at[j], loud = j >= 0 && /[A-Z]{4}|!/.test(script[j][1]);
      const jump = t >= 0 ? Math.abs(Math.sin(t * 9)) * (loud ? 40 : 24) * clamp(1.2 - t) : Math.abs(Math.sin(T * 2.2 + k)) * 5, look = t < 0 && now >= 0 && script[now][0] !== k ? Math.sign(script[now][0] - k) * .05 : 0; // everybody leans towards whoever is talking
      stand(i, spot(k), 712 + (k % 2) * 26, d * (t >= 0 ? 1.1 : 1), { up: jump, turn: t >= 0 ? Math.sin(t * 9) * .07 * clamp(1.6 - t) : Math.sin(T * 1.7 + k) * .035 + look });
    });
    script.forEach((s, j) => say(s[1], spot(s[0]), 712 - d * 1.5 - 44, T, at[j], end(j) - .06));
    motes(T, 14); X.restore();
  }
  chat.long = (cast, script) => starts(script).at(-1) + reading(script.at(-1)[1]) + .35;

  /* ---------- the treasure ---------- */
  const glow = (x, y, r, a) => { const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,236,150,${a})`); g.addColorStop(1, "rgba(255,210,90,0)"); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); };
  const beams = (x, y, T, a) => { X.save(); X.translate(x, y); X.rotate(T * .16); X.globalAlpha = a; for (let i = 0; i < 14; i++) { X.rotate(Math.PI / 7); const g = X.createLinearGradient(0, 0, 0, -1300); g.addColorStop(0, "rgba(255,240,170,.75)"); g.addColorStop(1, "rgba(255,226,120,0)"); X.fillStyle = g; X.beginPath(); X.moveTo(0, 0); X.lineTo(-95, -1300); X.lineTo(95, -1300); X.fill(); } X.restore(); };
  /** who = the winners, others = everybody else, title = the big words. Cut to the last 16 seconds of Gerald's Gold. */
  function treasure(T, who, others, title) {
    const NEAR = 3.05, POP = 7.62, HAT = 11.7, BITE = 13.33, END = 16, n = who.length, tub = PICS.treasure, bucket = (x, foot, w, turn = 0, sy = 1) => { const h = w * tub.height / tub.width; X.save(); X.translate(x, foot); X.rotate(turn); X.scale(2 - sy, sy); put(tub, -w / 2, -h, w, h); X.restore(); };
    X.save();
    if (T < NEAR) { // they come in, and there it is
      const z = 1 + .16 * ease(T / NEAR); X.save(); camera(800, lerp(450, 470, T / NEAR), z); put(PICS.chamber, 0, 0, W, H); beams(800, 430, T, .22); glow(800, 440, 420, .55); bucket(800, 568, 190); glow(800, 380, 190, .5);
      others.forEach((i, k) => { const m = others.length, side = k % 2 ? 1 : -1, j = Math.floor(k / 2), p = clamp((T - .5 - k * .12) / .6), x = 800 + side * lerp(980, m > 4 ? 330 + j * 125 : 430 + j * 135, easeOut(p)); stand(i, x, 800 + (j % 2) * 34, m > 4 ? 124 : 150, { up: Math.abs(Math.sin(T * 7 + k)) * 14 * (p < 1 ? 2 : .5), turn: -side * .06 }); });
      who.forEach((i, k) => { const p = clamp((T - .1) / 1.6); stand(i, 800 + (k - (n - 1) / 2) * 190, lerp(1120, 846, easeOut(p)), lerp(300, 170, p), { up: Math.abs(Math.sin(T * 7.5 + k)) * 30 * (1 - p * .7) }); }); X.restore();
      word("At last...", 800, 190, 130, T, .3, { to: NEAR - .04 }); motes(T, 40);
    } else if (T < POP) { // the winner and the bucket, close up; something in there is still popping
      const t = T - NEAR, near = ease(t / (POP - NEAR)), k = easeIn((T - 5.7) / (POP - 5.7)); X.save(); shake(((T * 1.6) % .5), 10 * k); camera(800, 396, 1.68 + near * .14); put(PICS.chamber, 0, 0, W, H); beams(800, 400, T, .3 + .3 * k); glow(800, 400, 380 + 200 * k, .5 + .3 * k);
      bucket(800, 566, 240, Math.sin(T * 34) * .035 * k, 1 + Math.sin(T * 40) * .05 * k); glow(800, 350, 170 + 80 * k, .4 + .4 * k); X.restore();
      who.forEach((i, j) => stand(i, n === 1 ? lerp(330, 400, near) : 800 + (j - (n - 1) / 2) * (n > 3 ? 260 : 900 / Math.max(1, n - 1)), 850, n > 3 ? 210 : 290, { up: Math.abs(Math.sin(T * 5 + j)) * 16, turn: .08 + Math.sin(T * 3 + j) * .04, a: .3 }));
      [[5.0, 1], [5.75, -1], [6.3, 1], [6.7, -1], [7.0, 1], [7.2, -1], [7.4, 1]].forEach(([a, s], j) => { const p = T - a; if (p > 0 && p < 1.3) kernel(800 + s * p * (240 + j * 40), 300 - p * 620 + p * p * 980, 58, p * 9 * s); });
      word("The Golden Popcorn!", 800, 128, 118, T, NEAR + .08, { to: 5.35 }); word("Still warm...", 800, 128, 118, T, 5.5, { to: POP - .05 }); motes(T, 40);
    } else {
      const t = T - POP, rise = easeOut(t / 1.5), slump = Math.sin(clamp(t - 1.5) * 1.2) * 4, top = lerp(1000, 460, rise) + slump; X.save(); shake(t, 40); shake(T - BITE, 32);
      X.save(); camera(800, 450, 1.12 - .06 * ease(t / 6)); put(PICS.chamber, 0, 0, W, H); beams(800, 430, T, .62); glow(800, 420, 800, .55); X.restore();
      for (let i = 0; i < 70; i++) { const p = (t * (.34 + noise(i) * .3) + noise(i + 3)) % 1; if (t < p * .8 - .1) continue; kernel(noise(i + 11) * W + Math.sin(T + i) * 20, p * 1080 - 90, 24 + noise(i + 7) * 36, T * (noise(i) - .5) * 7, clamp(t * 3)); }
      const back = (j) => { const m = others.length, side = j % 2 ? 1 : -1, r = Math.floor(j / 2); return [800 + side * (350 + r * (m > 4 ? 132 : 230)), 196 + r * (m > 4 ? 40 : 74)]; };
      if (T > HAT) { const p = spring((T - BITE) / .35), x = 1130; if (T < BITE) { const u = ease((T - HAT) / .7); put(PICS.hat, x - 120, top + 235 - u * 95 + Math.sin(T * 7) * 5, 240, 240 * PICS.hat.height / PICS.hat.width); } else gerald(T < BITE + .55 ? true : "stuffed", x, lerp(900, 455, p), 660, T < BITE + .55 ? .06 : .05 + Math.sin(T * 13) * .03, 1, T < BITE + .55 ? 1 : 1 - Math.sin(T * 26) * .035); }
      const wx = (j) => 800 + (j - (n - 1) / 2) * (n > 3 ? 175 : 235) - (T > BITE - .2 ? 230 * spring((T - BITE + .2) / .35) : 0); who.forEach((i, j) => { const u = clamp(t / 1.2), up = 4 * u * (1 - u) * 330 + Math.abs(Math.sin(T * 6.6 + j)) * 24 * clamp(t - 1.2); stand(i, wx(j), top + 62 + Math.abs(wx(j) - 800) * .22, n > 3 ? 170 : n > 1 ? 205 : 235, { up, turn: (1 - u) * 6 + Math.sin(T * 3.3 + j) * .1, a: 0 }); });
      others.forEach((i, j) => { if (j === 1 && T > BITE) return stand(i, 1118, lerp(660, T < BITE + .55 ? 226 : 268 + Math.sin(T * 26) * 5, spring((T - BITE) / .35)), 120, { turn: Math.sin(T * 16) * .16, a: 0 }); // whoever was above Gerald rides on his hat
        const [x, dy] = back(j), u = easeOut((t - .5 - j * .08) / .7), scared = T > BITE; if (u > 0) chip(i, x, top + dy + lerp(190, -56, u) - Math.abs(Math.sin(T * (scared ? 15 : 4) + j)) * (scared ? 20 : 9), others.length > 4 ? 142 : 170, { turn: Math.sin(T * 2.6 + j) * .14 }); });
      put(PICS.heap, -30, top - 195 + 60, W + 60, 934); X.fillStyle = "#d99a2c"; if (top + 760 < H) X.fillRect(-60, top + 760, W + 120, 300);
      burst(800, 520, t, 90, 1500, { big: 2.6, spread: 5, fall: 1200 }); burst(1130, 560, T - BITE, 40, 950); flash(t, .35); flash(T - BITE, .14); X.restore();
      word(title, 800, 128, 150, T, POP + .45, { to: BITE - .1, wide: 1380 }); word("Needs salt", 560, 128, 140, T, BITE + .6);
    }
    if (T > END - .4) dim(ease((T - END + .4) / .4), "46,26,6"); X.restore();
  }
  treasure.long = () => 16; treasure.cues = () => [["kapop", 7.6], ["erupt", 13.3], ["crunch", 13.86], ["munch", 14.0]];
  const S = { gulp, toss, inside, chat, treasure };
  return { draw(name, T, ...a) { X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.imageSmoothingQuality = "high"; S[name](T, ...a); }, long: (name, ...a) => S[name].long(...a), cues: (name, ...a) => (S[name].cues?.(...a) || []).sort((x, y) => x[1] - y[1]) };
}

/* ---------- playing them ---------- */
const sfx = soundSet({ lurk: [["g-lurk", 0, .8]], erupt: "g-erupt", crunch: "g-crunch", munch: "g-munch", swallow: "g-swallow", burp: "g-burp", kapop: "g-kapop", dive: [["splash", 0, .6]] });
/** Gets the scenes ready for one game. Resolves to play(name, ...args), which shows a scene over the whole screen and resolves to true when it has been
 *  shown; or to null on a TV that is too slow for them (or when a picture is missing), and then the game does without. */
export async function scenePlayer(players) {
  if (!await scenesReady()) return null;
  const cast = await castOf(players), canvas = h("canvas", { width: 1280, height: 720 }), X = canvas.getContext("2d"), all = players.slice(0, 8).map((_, i) => i);
  let s = null;
  for (const w of [1280, 854]) { // a slower TV gets a smaller picture
    canvas.width = w; canvas.height = Math.round(w * 9 / 16); s = scenes(X, cast); const go = (t) => { s.draw("gulp", 4.4 + t, all); X.getImageData(0, 0, 1, 1); }; go(0); const t0 = performance.now(); for (let i = 1; i < 4; i++) go(i / 30); if ((performance.now() - t0) / 3 < 40) break; s = null;
  }
  if (!s) return null;
  return (name, ...args) => new Promise((done) => {
    const long = s.long(name, ...args), cues = s.cues(name, ...args), skip = h("button", { type: "button", class: "btn film-skip" }, "Skip"), el = h("div", { class: "film db-scene", role: "dialog", "aria-label": "A scene from the jungle", "data-scene": name }, canvas, skip);
    let T = 0, was = performance.now(), next = 0, over = false, offBar = () => {};
    const key = (e) => { if (["Enter", " ", "Escape"].includes(e.key)) { e.preventDefault(); e.stopPropagation(); if (T > .5) end(); } }; // not with the press that moved the page on
    const song = name === "treasure" ? filmSong("geraldsgold", () => TREASURE + T) : null; // cut to the last part of the march
    function end() { if (over) return; over = true; window.removeEventListener("keydown", key, true); window.removeEventListener("gamesroom:leave", end); offBar(); el.classList.add("out"); setTimeout(() => el.remove(), 420); if (T < long) song?.(); done(true); }
    window.addEventListener("keydown", key, true); window.addEventListener("gamesroom:leave", end); el.addEventListener("click", end); offBar = navBar([{ id: "skip", label: "Skip" }], end);
    s.draw(name, 0, ...args); document.body.append(el); skip.focus({ preventScroll: true });
    const step = () => { if (over) return; const now = performance.now(); if (!clock.paused) T += Math.min(.25, (now - was) / 1000); was = now; if (T >= long) return end(); while (next < cues.length && cues[next][1] <= T) sfx(cues[next++][0]); s.draw(name, T, ...args); requestAnimationFrame(step); };
    requestAnimationFrame(step);
  });
}
const TREASURE = 15.2; // where in Gerald's Gold the winner's scene starts
