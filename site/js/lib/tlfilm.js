// Timeline's intro film (Kevin 2026-12-25: "a small intro video setting the premise of the game up"): 38 seconds cut to the words of
// "Back to Today", starring the chips of whoever is playing. You Broke History (Kevin's pick): a tour of the museum, somebody touches the one
// thing marked DO NOT TOUCH, history shatters, and everyone has to put it back in order to get home. lib/film.js plays it.
// The song is the theme with eight bars taken out of the middle (tools/sounds/timeline.py). A beat is .4918 s, the first one at .49.
// Pictures: tools/timeline-past (worlds.py museum, plinth, relic, egypt, shipb, shipf, moon; filmpack.py) and tools/trivia-stories/hosts.js.
// TO CHANGE THE FILM: edit the scenes, then film the slow TVs' copy again (tools/timeline-past/film.mjs).
import { castOf, svgPic } from "./film.js";
import { answerChipSvg } from "./chips.js";

const W = 1600, H = 900, B = .4918, IN = .49, at = (n) => IN + n * B; // at(n) = when beat n falls
const FACE = "DM Serif Display", TEXT = "Open Sans", PLUM = "#5a1f8e", INK = "#1d0a44", GOLD = "#ffd08a";
const DIR = "/brand/timeline/film/", PICS = {}; let loading = null;
const NAMES = ["museum", "plinth", "relic", "egypt", "shipb", "shipf", "moon", "swirl", "letters", "pharaoh", "viking", "gudrun", "norman", "wig", "spaceman"];
const pic = (n, src = `${DIR}${n}.webp`) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n] = i; done(true); }; i.onerror = () => done(false); i.src = src; });

export const PAST_FILM = {
  label: "Timeline intro film", song: "backtotodaycut", length: 37.9, video: DIR + "intro.mp4", busy: 27.2,
  /** Fetch everything the film needs, while people are still in the lobby. */
  load: () => (loading ||= Promise.all([...NAMES.map((n) => pic(n)),
    ...[0, 1, 2, 3].map((i) => svgPic(answerChipSvg(i), 120, 120).then((c) => (PICS["key" + i] = c))),
    Promise.all([document.fonts?.load(`400 100px "${FACE}"`), document.fonts?.load(`700 40px "${TEXT}"`)]).then(() => true, () => true)])
    .then((l) => { const ok = l.every(Boolean); if (!ok) loading = null; return ok; }, () => { loading = null; return false; })),
  make: async (ctx, players) => director(ctx, await castOf(players), Math.floor(Math.random() * Math.max(1, Math.min(8, players.length)))),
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

/** won = how many of them got home: then it's the homecoming instead of the intro. stars = eight chips (the players first; in the homecoming, the winners first). hero = the one who can't keep off the exhibits. */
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
  function chip(i, x, y, d, { turn = 0, sx = 1, sy = 1 } = {}) { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); put(stars[i].chip, -d * .72, -d * .83, d * 1.44, d * 1.5); X.restore(); }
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
  function stand(i, x, foot, d, { up = 0, turn = 0, sq = 1, a = .35 } = {}) { shade(x, foot, d * 1.05 * (1 - clamp(up / 500) * .5), a * (1 - clamp(up / 600))); chip(i, x, foot - up - d * .5 * sq, d, { turn, sx: 2 - sq, sy: sq }); }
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

  /* ---------- the museum ---------- */
  const LOOK = at(4), LEAPT = at(8.6), TOUCH = at(10), GO = at(11), DROP = 7.76, MX = 800, MY = 489; // MX, MY = where the hourglass stands in the wide shot
  function smoke(x, y, T, n, much, c = "236,226,240") { for (let i = 0; i < n; i++) { const p = (T * (.42 + noise(i) * .2) + noise(i + 3)) % 1; soft(x + (noise(i + 8) - .5) * 170 + Math.sin(p * 5 + i) * 34, y - p * 420, 44 + p * 150 * (.6 + noise(i + 1)), c, .42 * Math.sin(p * Math.PI) * much); } }
  // the hourglass, h high, standing on x, y (the picture has .087 of its height empty under the foot, and the glass itself is .7875 of it)
  function relic(x, y, h, T, turn = 0) { const k = h / .7875; X.save(); X.globalCompositeOperation = "lighter"; soft(x, y - h * .45, h * (.95 + .05 * Math.sin(T * 3)), "255,130,110", .5); X.restore(); X.save(); X.translate(x, y); X.rotate(turn); put(PICS.relic, -k * .375, -k * .9135, k * .75, k); X.restore(); }
  const BITS = []; { const C = 4, R = 6, p = (i, j) => [clamp((i + (i % C ? (noise(i * 7 + j) - .5) * .7 : 0)) / C) * .62 + .19, clamp((j + (j % R ? (noise(i + j * 11 + 3) - .5) * .7 : 0)) / R) * .8 + .12]; for (let i = 0; i < C; i++) for (let j = 0; j < R; j++) { const a = p(i, j), b = p(i + 1, j), c = p(i, j + 1), d = p(i + 1, j + 1); BITS.push([a, b, c], [b, d, c]); } }
  /** What's left of it. u = seconds since it broke, k = the picture's height, blow = how far the bits go. */
  function shards(x, y, k, u, blow = 900, a = 1) { BITS.forEach((b, n) => { const cx = (b[0][0] + b[1][0] + b[2][0]) / 3, cy = (b[0][1] + b[1][1] + b[2][1]) / 3, w = Math.atan2(cy - .5 + (noise(n) - .5) * .3, (cx - .5) * .75 + (noise(n + 40) - .5) * .3), v = 1 - Math.exp(-u * 2.6), far = blow * (.35 + noise(n + 7) * .75) * v; X.save(); X.globalAlpha = a; X.translate(x + (cx - .5) * k * .75 + Math.cos(w) * far, y + (cy - .5) * k + Math.sin(w) * far); X.rotate((noise(n + 90) - .5) * 9 * u); X.scale(1 + v * noise(n + 3) * .9, 1 + v * noise(n + 3) * .9); X.beginPath(); b.forEach(([p, q], j) => X[j ? "lineTo" : "moveTo"]((p - cx) * k * .75, (q - cy) * k)); X.closePath(); X.fillStyle = "rgba(255,214,240,.34)"; X.fill(); X.save(); X.clip(); put(PICS.relic, -cx * k * .75, -cy * k, k * .75, k); X.restore(); X.strokeStyle = "rgba(255,244,250,.75)"; X.lineWidth = 2; X.stroke(); X.restore(); }); }
  const YEARS = ["776 BC", "1215", "44 BC", "1492", "AD 79", "1789", "1912", "1066", "1666", "1969", "2560 BC", "1989"];
  const loose = (y, x0, y0, size, turn, a) => { X.save(); X.globalAlpha = clamp(a); X.translate(x0, y0); X.rotate(turn); X.font = `400 ${size}px "${FACE}"`; X.textAlign = "center"; X.textBaseline = "middle"; X.lineJoin = "round"; X.strokeStyle = "rgba(40,12,90,.7)"; X.lineWidth = size * .12; X.strokeText(y, 0, 0); X.fillStyle = "#ffe9c4"; X.fillText(y, 0, 0); X.restore(); };
  function plinth(T) {
    const k = ease(T / 2.6); X.save(); camera(800, lerp(488, 450, k), lerp(1.1, 1, k)); put(PICS.plinth, 0, 0, W, H); relic(800, 489, 410, T);
    for (let i = 0; i < 16; i++) { const p = (T * (.12 + noise(i) * .1) + noise(i + 2)) % 1; soft(800 + (noise(i + 5) - .5) * 520 + Math.sin(T + i) * 20, 520 - p * 460, 5 + noise(i + 9) * 7, "255,226,160", Math.sin(p * Math.PI) * .9); } X.restore();
    word("All of history is in here", 800, 880, 84, T, at(0), { to: LOOK - .02 });
  }
  // the tour: x and foot of each star, how wide. The hero is the one nearest the rope
  const SPOT = []; [[455, 764, 122], [300, 792, 126], [140, 768, 118], [1150, 764, 118], [1300, 792, 126], [1460, 768, 118], [222, 704, 96], [1384, 704, 96]].forEach(([x, foot, d], n) => { SPOT[[hero, ...rest][n]] = { x, foot, d }; });
  const order = [...stars.keys()].sort((a, b) => SPOT[a].foot - SPOT[b].foot), me = SPOT[hero], HOLE = [800, 340];
  function museum(T) {
    const t = T - LOOK, z = ease((T - at(7.6)) / .8), away = ease((T - GO) / .7), u = T - GO, bump = T - TOUCH;
    X.save(); shake(T - GO, 26); if (u > 0) { const k = 5 * clamp(u); X.translate(Math.sin(T * 71) * k, Math.cos(T * 63) * k); }
    camera(800, lerp(450, 420, z * (1 - away)), Math.max(1, lerp(lerp(1, 1.04, clamp(t / 1.7)), 1.75, z * (1 - away)))); put(PICS.museum, 0, 0, W, H);
    if (u < 0) relic(MX + clamp(bump / .3) * 14, MY, 262, T, bump < 0 ? 0 : Math.sin(bump * 21) * .05 * Math.exp(-bump * 2) + easeIn(bump / .5) * .5);
    else { const g = easeOut(u / .8), d = 900 * g * (1 + .02 * Math.sin(T * 12)); X.save(); X.globalCompositeOperation = "screen"; const h = X.createRadialGradient(...HOLE, 40, ...HOLE, d + 1); h.addColorStop(0, "rgba(255,150,90,.8)"); h.addColorStop(.4, "rgba(220,60,170,.5)"); h.addColorStop(1, "rgba(90,30,180,0)"); X.fillStyle = h; X.fillRect(-100, -100, W + 200, H + 200); X.restore(); vortex(...HOLE, d, -T * 5); }
    order.forEach((i, n) => {
      const s = SPOT[i], leave = GO + .5 + (i === hero ? 0 : order.length - n) * .13, v = T - leave; if (v > .62) return; let x = s.x, foot = s.foot, up = -hop(T, 12, n % 2 ? .5 : 0), turn = sway(T, .05, n * .5), sq = 1;
      if (i === hero) { // over the rope and up beside it, then one little nudge
        const j = clamp((T - LEAPT) / .46), l = T - LEAPT - .46; x = lerp(s.x, 672, ease(j)); foot = lerp(s.foot, MY + 2, ease(j)); up = j > 0 ? Math.sin(j * Math.PI) * 190 : up; turn = j > 0 && j < 1 ? j * 6.283 : l > 0 ? lerp(0, .3, Math.sin(clamp((T - TOUCH + .14) / .3) * Math.PI)) : turn; if (l > 0) { up = 0; sq = 1 - .16 * Math.exp(-l * 9) * Math.cos(l * 26); x += Math.sin(clamp((T - TOUCH + .14) / .3) * Math.PI) * 34; }
      } else if (T > LEAPT) { turn = (x < 800 ? .16 : -.16) * clamp((T - LEAPT) / .3); if (bump > 0) up += Math.abs(Math.sin(bump * 11 + n)) * 26 * clamp(1 - bump); }
      const d = i === hero ? lerp(s.d, 96, ease((T - LEAPT) / .46)) : s.d;
      if (v < 0) { if (u > 0) { up += easeOut(u / .5) * 40; turn += Math.sin(T * 15 + i) * .12; } stand(i, x, foot, d, { up, turn, sq }); }
      else { const p = ease(v / .62), a = p * 2.4, dx = x - HOLE[0], dy = foot - 90 - HOLE[1], q = 1 - p; fly(i, HOLE[0] + (dx * Math.cos(a) - dy * Math.sin(a) * .8) * q, HOLE[1] + (dy * Math.cos(a) + dx * Math.sin(a) * .8) * q, d * lerp(1, .06, p), T, { turn: p * 6, tail: 1 }); }
    });
    if (u > 0) { shards(MX, MY - 130, 333, u, 1150, clamp(3 - u * 1.8)); YEARS.forEach((y, i) => { const p = clamp((u - i * .03) / 1.5), a = i * .5236 + .3; if (p > 0) loose(y, 800 + Math.cos(a) * 1050 * easeOut(p), 360 + Math.sin(a) * 620 * easeOut(p), 30 + p * 90, (noise(i) - .5) * 2 * p, Math.min(p * 9, (1 - p) * 3)); }); }
    X.restore();
    word("Look, but don’t touch", 800, 878, 96, T, LOOK + .06, { to: at(7.8) });
    const n = stars[hero].name || "Somebody"; word(`${n} touched it`, 800, 862, 112, T, GO + .16, { to: at(14.2), wide: 1300 });
    flash(T - LOOK, .16); flash(u, .34); if (T > 7.3) dim(easeIn((T - 7.3) / .46), "255,240,214");
  }

  /* ---------- the past ---------- */
  function beams(T, x, y) { X.save(); X.globalCompositeOperation = "screen"; for (let i = 0; i < 6; i++) { const a = Math.PI * .5 + (i - 2.5) * .36 + Math.sin(T * 2.1 + i) * .22, c = ["255,90,190", "120,110,255", "60,220,255", "255,190,70", "255,90,190", "140,255,160"][(i + Math.floor((T - IN) / B)) % 6], g = X.createLinearGradient(x, y, x + Math.cos(a) * 900, y + Math.sin(a) * 900); g.addColorStop(0, `rgba(${c},.5)`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.beginPath(); X.moveTo(x, y); X.lineTo(x + Math.cos(a - .09) * 950, y + Math.sin(a - .09) * 950); X.lineTo(x + Math.cos(a + .09) * 950, y + Math.sin(a + .09) * 950); X.fill(); } X.restore(); }
  function mirror(x, y, r, T) { // Pharaoh's disco ball
    X.strokeStyle = "#ffe9c4"; X.lineWidth = 3; X.beginPath(); X.moveTo(x, -20); X.lineTo(x, y - r); X.stroke(); X.save(); X.beginPath(); X.arc(x, y, r, 0, 7); X.clip();
    for (let j = -5; j < 5; j++) for (let i = -8; i < 8; i++) { const la = (j + .5) * .3, yy = Math.sin(la) * r, lo = ((i + (T * 1.6) % 1) * .2), xx = Math.sin(lo) * Math.cos(la) * r, l = noise(i - Math.floor(T * 1.6) + j * 17); if (Math.abs(lo) > 1.57) continue; X.fillStyle = mix([92, 60, 170], [255, 246, 230], l * (.55 + .45 * Math.cos(lo - .5))); X.fillRect(x + xx - r * .11 * Math.cos(lo) - .5, y + yy - r * .15, r * .22 * Math.cos(lo), r * .28 * Math.max(.3, Math.cos(la))); } X.restore();
  }
  function egypt(T) {
    const t = T - DROP; X.save(); [0, .1, .2, .3].forEach((d) => shake(t - .18 - d, 9)); camera(800, lerp(440, 455, ease(t / 2)), lerp(1.08, 1, ease(t / 2))); put(PICS.egypt, 0, 0, W, H); beams(T, 1120, 170);
    const X0 = [110, 262, 414, 566, 700, 1420, 1530, 190], land = [...rest.slice(0, 2), hero, ...rest.slice(2)];
    land.map((i, n) => [i, n]).sort((a, b) => (a[1] > 6 ? -1 : b[1] > 6 ? 1 : 0)).forEach(([i, n]) => { const x = X0[n], foot = (n > 6 ? 742 : 822 + (n % 2) * 26), when = .1 + n * .05, v = t - when, d = n > 6 ? 104 : 136, p = clamp(v / .16); if (v < 0) return; const sq = v > .16 ? 1 - .22 * Math.exp(-(v - .16) * 9) * Math.cos((v - .16) * 26) : 1.1; stand(i, x, foot, d, { up: v > .4 ? -hop(T, 16, n % 2 ? .5 : 0) : (1 - p * p) * 1000, turn: Math.sin(T * 9 + n) * .3 * Math.exp(-v * 1.4) + (v > .4 ? sway(T, .08, n * .5) : 0), sq }); puff(x, foot, d * .7, v - .16); });
    const u = spring((t - .12) / .4), b = (T - IN) / B, side = Math.sin(b * Math.PI) ; mirror(1120, lerp(-90, 128, easeOut(t / .4)), 66, T);
    shade(1090 + side * 46, 818, 300, .35); if (t > .12) guest("pharaoh", 1090 + side * 46, lerp(1180, 660, u) + hop(T, 46), 290, { turn: side * .2, sx: 1 - Math.abs(Math.sin(b * Math.PI)) * .05 });
    X.restore(); word("2560 BC", 470, 250, 165, T, DROP + .2); flash(t, .3);
  }
  const VIK = at(18.76); // "the Vikings"
  function longship(T) {
    const t = T - VIK, x = lerp(-700, 700, easeOut(t / .75)) + t * 40, y = 440 + Math.sin(T * 3.2) * 16, k = 1080 / 1800, roll = Math.sin(T * 3.2 + 1) * .035;
    tunnel(T * 5.5, { lx: 1290, ly: 230, light: 60 }); X.save(); X.translate(820, 1330); X.rotate(-t * .12); put(PICS.moon, -800, -800, 1600, 1600); X.restore();
    const f = [[1420, 500, 120], [1300, 700, 132], [1490, 690, 110]]; [hero, rest[0], rest[1]].forEach((i, n) => { const [a, b, d] = f[n]; fly(i, a + t * 20 + Math.sin(T * 5 + n) * 10, b + Math.cos(T * 4 + n * 2) * 14, d, T, { turn: .3 + Math.sin(T * 6 + n) * .05, tip: -.5 }); });
    X.save(); X.translate(x, y); X.rotate(roll); X.scale(k, k); put(PICS.shipb, -900, -700, 1800, 1400);
    [["viking", -330], ["gudrun", -110], ["viking", 118], ["gudrun", 345]].forEach(([n, a], j) => guest(n, a, -14 + hop(T, 38, j % 2 ? .5 : 0) + Math.abs(a) * -.05, 205, { turn: sway(T, .1, j * .5), sx: j % 3 ? 1 : -1 })); put(PICS.shipf, -900, -700, 1800, 1400); X.restore();
    for (let i = 0; i < 9; i++) { const p = (t - .5 - i * .13) / 1.1; if (p < 0 || p > 1) continue; const s = 20 + noise(i) * 26, hx = x - 260 + noise(i + 4) * 620 + p * 120, hy = y - 150 - p * 300 - noise(i + 2) * 60; X.save(); X.globalAlpha = Math.sin(p * Math.PI) ** .5; X.translate(hx, hy); X.rotate(Math.sin(T * 5 + i) * .25); X.scale(s / 16, s / 16); X.fillStyle = i % 2 ? "#ff5a8e" : "#ff8fb4"; X.beginPath(); X.moveTo(0, 14); X.bezierCurveTo(-22, -2, -14, -18, 0, -7); X.bezierCurveTo(14, -18, 22, -2, 0, 14); X.fill(); X.restore(); }
    word("Vikings. On the Moon.", 800, 850, 122, T, VIK + .1, { to: at(20.9) }); word("Call me!", 800, 850, 140, T, at(21), { turn: -.03 }); flash(t, .16);
  }
  function lost(T, from) {
    const t = T - from; tunnel(T * 1.7, { lx: 800, ly: 380, light: 44, bend: 1.6 }); X.save(); X.translate(800, 380); X.rotate(t * .16); X.translate(-800, -380); shards(800, 380, 520, .32 + t * .07, 1050, .95); X.restore();
    YEARS.slice(0, 8).forEach((y, i) => { const p = (t * .24 + noise(i + 2)) % 1, a = i * .785 + t * .35, d = 120 + p * 900; loose(y, 800 + Math.cos(a) * d, 380 + Math.sin(a) * d * .62, 28 + p * 74, Math.sin(t * 1.3 + i) * .3, Math.sin(p * Math.PI) * .9); });
    [...rest, hero].forEach((i, m) => { const n = (m + 1) % 8, a = n * .8976 + t * .3 + .5, x = 800 + (n ? Math.cos(a) * 590 : 0), y = n ? 370 + Math.sin(a) * 235 : 370, d = n ? 118 + Math.sin(a) * 22 : 210; fly(i, x, y + Math.sin(T * 1.9 + n) * 12, d, T, { tail: 0, tip: (n ? t * (n % 2 ? 1.1 : -1.1) + n : Math.sin(T * 1.6) * .35) }); });
    word("You broke history", 800, 850, 144, T, from + .06); flash(t, .16);
  }
  function muddle(T, from) { // everybody in the wrong year
    const t = T - from; X.save(); camera(800, 450, 1.03 + t * .03); put(PICS.egypt, 0, 0, W, H);
    const g = [["norman", 300, 590, 235, .5], ["spaceman", 790, 570, 250, 0], ["wig", 1300, 575, 220, .5]]; X.strokeStyle = "#f4f6fa"; X.lineWidth = 9; X.beginPath(); X.moveTo(1010, 740); X.lineTo(1010, 420); X.stroke(); X.fillStyle = "#ffb52e"; X.beginPath(); X.moveTo(1010, 420); for (let i = 0; i <= 12; i++) X.lineTo(1010 + i * 14, 420 + Math.sin(i * .7 + T * 5) * 8); for (let i = 12; i >= 0; i--) X.lineTo(1010 + i * 14, 520 + Math.sin(i * .7 + T * 5) * 8); X.fill();
    g.forEach(([n, x, y, d, off], j) => { const u = spring((t - j * .1) / .34), float = n === "spaceman" ? -Math.abs(Math.sin(t * 2.2 + .4)) * 120 : hop(T, 34, off); if (t < j * .1) return; shade(x, 738, d * .9, .3); guest(n, x, lerp(1300, y, u) + float, d, { turn: sway(T, .09, off) }); }); X.restore();
    for (let i = 0; i < 7; i++) { const p = (t * 1.05 + noise(i + 60)) % 1; arrow(lerp(1750, -200, p), lerp(20, 420, p) + (noise(i + 9) - .5) * 420, Math.PI * .92, .6); }
    word("Now it’s all in the wrong order", 800, 866, 106, T, from + .04); flash(t, .14);
  }

  /* ---------- the way home ---------- */
  const EVENTS = [["The Moon landing", "1969"], ["The Great Fire of London", "1666"], ["The Battle of Hastings", "1066"], ["The Great Pyramid", "2560 BC"]], SORT = at(32.6), MEND = at(35.6);
  const STOP = [[271, 569], [422, 605], [573, 593], [724, 605], [876, 590], [1028, 598], [1177, 572], [1319, 555], [1398, 458], [1364, 353], [1234, 308], [1099, 294], [968, 289], [800, 330]], LINE = []; // the game's own line of years (lib/tunnel.js)
  STOP.forEach((p, i) => { if (!i) return; const o = STOP[i - 1], a = STOP[i - 2] || o, b = STOP[i + 1] || p; for (let k = 0; k < 14; k++) { const u = k / 14, c = (q) => .5 * (2 * o[q] + (p[q] - a[q]) * u + (2 * a[q] - 5 * o[q] + 4 * p[q] - b[q]) * u * u + (3 * o[q] - a[q] - 3 * p[q] + b[q]) * u ** 3); LINE.push([c(0), c(1)]); } }); LINE.push(STOP[13]);
  function road(T) { // every event in its place mends a piece of the way home
    const u = ease((T - MEND - .15) / 1), head = u * (LINE.length - 1), n = Math.floor(head), inn = clamp((T - MEND) / .2); X.save(); X.globalAlpha = inn; X.lineCap = X.lineJoin = "round";
    LINE.forEach(([x, y], i) => { if (i <= n || i % 14 > 8) return; X.fillStyle = "rgba(200,170,255,.55)"; X.beginPath(); X.arc(x + (noise(i) - .5) * 26, y + (noise(i + 5) - .5) * 40, 5, 0, 7); X.fill(); });
    for (const [w, c] of [[44, "rgba(255,170,90,.25)"], [24, "rgba(255,214,140,.5)"], [11, "#fffaf0"]]) { X.strokeStyle = c; X.lineWidth = w; X.beginPath(); LINE.slice(0, n + 1).forEach(([x, y], i) => X[i ? "lineTo" : "moveTo"](x, y)); X.stroke(); }
    STOP.forEach(([x, y], i) => { if (i === 8 || i === 13) return; const v = (head - i * 14) / 8; if (v < 0) return; const k = spring(v) * (i > 7 ? .8 : 1); X.fillStyle = "#3a1470"; X.beginPath(); X.arc(x, y, 26 * k, 0, 7); X.fill(); X.strokeStyle = GOLD; X.lineWidth = 6; X.stroke(); X.fillStyle = "#fffaf0"; X.beginPath(); X.arc(x, y, 13 * k, 0, 7); X.fill(); });
    const [hx, hy] = LINE[n]; fly(hero, hx, hy - 50 * (1 - u * .6), lerp(150, 40, u ** 2), T, { turn: n < 108 ? 1.2 : -1, tip: n < 108 ? -1.2 : 1, tail: 1.2 }); X.restore();
  }
  const WHERE = [[0, 1, 2, 3], [3, 1, 2, 0], [3, 2, 1, 0]]; // slot of each tile: as dealt, after one swap, after two
  function rule(T, from) {
    const t = T - from; tunnel(T * 1.4, { lx: 800, ly: 330, light: 40, dark: .42 });
    EVENTS.forEach(([name, year], i) => {
      const u = spring((t - .08 - i * .07) / .32), s1 = ease((T - SORT) / .36), s2 = ease((T - at(33.6)) / .36), slot = lerp(lerp(WHERE[0][i], WHERE[1][i], s1), WHERE[2][i], s2), y = 262 + slot * 104, moving = (WHERE[0][i] !== WHERE[1][i] && s1 > 0 && s1 < 1) || (WHERE[1][i] !== WHERE[2][i] && s2 > 0 && s2 < 1), side = moving ? Math.sin((s2 > 0 && s2 < 1 ? s2 : s1) * Math.PI) * (i < 2 ? 46 : -46) : 0, lit = clamp((T - at(34.5) - slot * .06) / .2), out = easeIn((T - MEND - slot * .03) / .3);
      X.save(); X.translate(lerp(800, 800, u) + side + (i % 2 ? 1 : -1) * lerp(1300, 0, u) + out * -1500, y); X.fillStyle = "rgba(8,2,30,.4)"; X.beginPath(); X.roundRect(-400, -36, 800, 92, 20); X.fill(); const g = X.createLinearGradient(0, -46, 0, 46); g.addColorStop(0, "#4a2496"); g.addColorStop(1, "#28105e"); X.fillStyle = g; X.beginPath(); X.roundRect(-400, -46, 800, 92, 20); X.fill(); X.strokeStyle = lit ? "#ffe3a6" : "rgba(240,200,130,.8)"; X.lineWidth = lit ? 4 : 2.5; X.stroke();
      put(PICS["key" + i], -382, -34, 68, 68); X.textBaseline = "middle"; X.textAlign = "left"; X.font = `700 34px "${TEXT}"`; X.fillStyle = "#fff6e4"; X.fillText(name, -290, 2); if (lit) { X.globalAlpha = lit; X.textAlign = "right"; X.font = `400 44px "${FACE}"`; X.fillStyle = GOLD; X.fillText(year, 372, 4); } X.restore();
    });
    word("Put history in order", 800, 150, 112, T, from + .06, { to: MEND });
    if (T > MEND) { road(T); word("And mend the way home", 800, 800, 122, T, MEND + .1); }
    flash(t, .16); if (T > 19.2) dim(easeIn((T - 19.2) / .2), "255,240,214");
  }
  const fleet = (T, spots, o = {}) => spots.forEach(([i, x, y, d], n) => fly(i, x + Math.sin(T * 2.3 + n * 2) * 12, y + Math.cos(T * 2.9 + n) * 12, d * 1.4, T, { turn: Math.sin(T * 2.1 + n) * .07, tip: sway(T, .07, n * .3), ...o }));
  const SIX = 19.6, FIRE = 21.58, MOON = 23.56, RACE = at(52), BACK = 28.42, LEAP = 31.72, TITLE = 33.42;
  const quit = (T, when) => easeIn((T - when) / .42); // everybody clears off
  function arrow(x, y, a, s = 1) { X.save(); X.translate(x, y); X.rotate(a); X.scale(s, s); X.lineCap = "butt"; X.strokeStyle = "#e8b878"; X.lineWidth = 8; X.beginPath(); X.moveTo(-150, 0); X.lineTo(0, 0); X.stroke(); X.fillStyle = "#dfe6ee"; X.beginPath(); X.moveTo(26, 0); X.lineTo(-10, -13); X.lineTo(-10, 13); X.fill(); X.fillStyle = "#ff5a6e"; for (const d of [-1, 1]) { X.beginPath(); X.moveTo(-160, 0); X.lineTo(-108, 0); X.lineTo(-126, d * 18); X.lineTo(-172, d * 18); X.fill(); } X.restore(); }
  function hastings(T) {
    const t = T - 19.4, away = quit(T, 21.08); tunnel(T * 4, { lx: 520, ly: 300, light: 52 }); dim(.12, "20,70,40");
    for (let i = 0; i < 16; i++) { const p = ((T - 19.5) * 1.15 + noise(i)) % 1; if (T < 19.55) break; arrow(lerp(1750, -200, p) + noise(i + 4) * 300, lerp(-80, 760, p) + (noise(i + 9) - .5) * 900 + Math.sin(p * 3.1) * -160, Math.PI * .86 - .22 * (.5 - p), .55 + noise(i + 2) * .5); }
    X.save(); X.translate(-away * 1100, -away * 420); const hx = 430, hy = 520, d = 270, w = Math.sin(T * 4) * .05; fly(hero, hx, hy, d, T, { turn: w, tip: T > 20.2 ? Math.sin(T * 26) * .06 : 0 }); [[19.95, 96, -104, 2.5], [20.24, -18, -190, 2.2], [20.56, 128, 10, 2.8]].forEach(([when, ax, ay, a]) => { const v = T - when; if (v > -.18) { const p = clamp(1 + v / .18); arrow(hx + ax + (1 - p) * 900, hy + ay - (1 - p) * 420, a + (v > 0 ? Math.sin(v * 60) * .12 * Math.exp(-v * 9) : 0), .74); } }); X.restore();
    fleet(T, [[rest[2], 140 - away * 600, 720, 96], [rest[3], 800 - away * 1200, 590, 84]]);
    const u = spring((T - SIX) / .34); if (T > SIX) guest("norman", 1160, lerp(1300, 590, u) + hop(T, 22), 330, { turn: sway(T, .07) - away * .3 });
    word("1066", 1150, 250, 230, T, SIX); word("Not here!", 760, 850, 132, T, 20.9, { turn: -.03 }); flash(t, .24);
  }
  function tongue(x, y, w, h, T, i) { const s = Math.sin(T * 9 + i * 1.7) * w * .22, k = 1 + .18 * Math.sin(T * 13 + i * 2.3); for (const [a, c] of [[1, "#ff4a1c"], [.7, "#ff8a1e"], [.4, "#ffd34a"]]) { X.fillStyle = c; X.beginPath(); X.moveTo(x - w * a, y); X.bezierCurveTo(x - w * a * 1.1, y - h * a * k * .5, x - w * a * .2 + s, y - h * a * k * .55, x + s * 1.6, y - h * a * k); X.bezierCurveTo(x + w * a * .35 + s, y - h * a * k * .5, x + w * a * 1.1, y - h * a * k * .4, x + w * a, y); X.fill(); } }
  function fire(T) {
    const t = T - 21.5, away = quit(T, 23.1); tunnel(T * 4, { lx: 1080, ly: 300, light: 52 }); dim(.2, "120,20,0");
    for (let i = 0; i < 17; i++) tongue(i * 104 - 30, 930, 86, 250 + noise(i) * 170, T, i + 9);
    X.save(); X.translate(away * 1100, -away * 420); fly(hero, 1180, 470, 270, T, { turn: Math.sin(T * 4) * .05, tip: Math.sin(T * 22) * .05 }); X.restore(); fleet(T, [[rest[4], 800 + away * 900, 600, 84], [rest[5], 1470 + away * 500, 690, 96]]);
    const u = spring((T - FIRE) / .34), y = lerp(1300, 560, u) + hop(T, 22), a = sway(T, .08) + away * .3; if (T > FIRE) { X.save(); X.translate(440, y); X.rotate(a); X.translate(-440, -y); smoke(440, y - 210, T, 8, .9, "60,40,76"); X.restore(); guest("wig", 440, y, 330, { turn: a }); X.save(); X.translate(440, y); X.rotate(a); [[-66, 78], [4, 118], [70, 84]].forEach(([dx, h], i) => tongue(dx, -188 + Math.abs(dx) * .45, 30, h, T, i)); X.restore(); }
    for (let i = 0; i < 17; i++) tongue(i * 104 + 20, 960, 80, 150 + noise(i + 30) * 110, T, i); word("1666", 450, 250, 230, T, FIRE); word("Not here!", 840, 850, 132, T, 22.88, { turn: .03 }); flash(t, .24);
  }
  function luna(T) {
    const t = T - 23.48, z = ease(t / 2.6); tunnel(T * 2.2, { lx: 830, ly: 330, light: 54 }); X.save(); X.translate(1180, 900); X.rotate(-t * .09); const m = lerp(880, 960, z); put(PICS.moon, -m / 2, -m / 2, m, m); X.restore();
    X.save(); X.translate(1390, 470); X.rotate(.12); X.strokeStyle = "#f4f6fa"; X.lineWidth = 8; X.beginPath(); X.moveTo(0, 70); X.lineTo(0, -190); X.stroke(); X.fillStyle = "#ffb52e"; X.beginPath(); X.moveTo(0, -190); for (let i = 0; i <= 12; i++) X.lineTo(i * 13, -190 + Math.sin(i * .7 + T * 5) * 7); for (let i = 12; i >= 0; i--) X.lineTo(i * 13, -96 + Math.sin(i * .7 + T * 5) * 7); X.fill(); X.restore();
    const u = spring((T - MOON) / .4), y = lerp(-260, 470, u) - Math.abs(Math.sin(t * 1.7)) * 46; if (T > MOON) guest("spaceman", 1100 + t * 22, y, 300, { turn: -.2 + Math.sin(t * 1.5) * .22 });
    fleet(T, [[rest[0], 190, 760, 92], [rest[6], 735, 610, 84], [hero, 430, 560, 180]]); word("1969", 480, 270, 230, T, MOON); word("So near!", 620, 850, 132, T, 24.84); flash(t, .24);
  }
  // everybody for the light
  const LANE = [...stars.keys()].map((n) => ({ x: 170 + n * 180, y: [640, 545, 665, 560, 672, 548, 650, 552][n] })), laneOf = (i) => (i === hero ? 3 : rest.indexOf(i) + (rest.indexOf(i) >= 3 ? 1 : 0));
  function race(T) {
    const t = T - RACE; tunnel(T * 7, { lx: 800, ly: 330, light: lerp(56, 84, ease(t / 2.4)) }); word("Today", 800, 350, 58, T, RACE, { slam: 1 });
    order.slice().sort((a, b) => LANE[laneOf(a)].y - LANE[laneOf(b)].y).forEach((i) => { const l = LANE[laneOf(i)], u = easeOut((t - laneOf(i) * .03) / .5), push = Math.sin(T * 1.7 + laneOf(i) * 2.1) * 40; fly(i, l.x, lerp(1250, l.y, u) - push, 152 - push * .14, T, { turn: (l.x - 800) * -.00018 + Math.sin(T * 5 + i) * .03, tip: sway(T, .06, i % 2 ? .5 : 0) }); });
    word("First one home wins", 800, 190, 118, T, at(53)); flash(t, .2);
  }
  const GATES = [["1989", 28.44], ["1999", 29.42], ["2009", 30.4], ["2019", 31.38]];
  function home(T) {
    const t = T - BACK, near = ease(t / 3.4), leap = T - LEAP, go = T * 9 + Math.max(0, leap) ** 2 * 7, light = lerp(74, 150, near) + easeIn(leap / 1.55) * 1500, lx = 800 + Math.sin(t * 1.1) * 60 * (1 - near), ly = 350;
    X.save(); if (leap > 0) { const k = 7 * clamp(leap); X.translate(Math.sin(T * 70) * k, Math.cos(T * 62) * k); } tunnel(go, { lx, ly, light });
    GATES.forEach(([y, when]) => { const p = (T - when + .1) / 1.15; if (p < 0 || p > 1) return; const k = .16 + p ** 2.4 * 4.4, side = y === "1989" || y === "2009" ? -1 : 1; X.save(); X.globalAlpha = clamp(p * 6) * clamp((1 - p) * 5); X.translate(lerp(lx, 800 + side * 1000, p ** 2), lerp(ly, 300, p)); X.scale(k, k); X.font = `400 120px "${FACE}"`; X.textAlign = "center"; X.textBaseline = "middle"; X.lineJoin = "round"; X.strokeStyle = "rgba(40,12,90,.7)"; X.lineWidth = 14; X.strokeText(y, 0, 0); X.fillStyle = "#fff1d4"; X.fillText(y, 0, 0); X.restore(); });
    const pack = rest.slice(0, 6); pack.forEach((i, n) => { const x = [190, 1410, 330, 1270, 90, 1510][n], y = [610, 620, 480, 470, 440, 450][n], d = [120, 120, 92, 92, 76, 76][n], back = easeIn(leap / 1.1) * 500; fly(i, x + Math.sin(T * 2.2 + n) * 20 + (x - 800) * back * .001, y + Math.cos(T * 2.7 + n) * 18 + back, d * 1.35, T, { turn: (x - 800) * -.0002 + Math.sin(T * 4 + n) * .04, tip: sway(T, .07, n * .5) }); });
    const up = easeIn(leap / 1.5), crouch = leap < 0 ? ease((T - LEAP + .3) / .3) : 1 - easeOut(leap / .2); X.globalAlpha = 1; fly(hero, lerp(800 + Math.sin(t * 1.7) * 70 * (1 - ease((T - 31) / .7)), lx, up), lerp(590 + Math.cos(t * 2.2) * 14 + crouch * 34, ly + 10, up), lerp(250, 16, up), T, { tail: leap > 0 ? 1.8 : 1, turn: Math.sin(t * 1.7 + 1.2) * .09 * (1 - up), tip: sway(T, .06) }); X.restore();
    word("Back to today", 800, 862, 128, T, BACK + .08, { to: at(63.4) }); word("One more jump", 800, 862, 128, T, LEAP, { to: 32.9 }); flash(t, .22); if (leap > .9) dim(ease((leap - .9) / .7), "255,247,230");
  }
  function title(T) {
    const t = T - TITLE, beat = [TITLE, 33.95, 34.4, 34.86].reduce((k, w) => k + (T > w ? .07 * Math.exp(-(T - w) * 6) : 0), 1), turn = -t * .5 - 2.4 * (1 - easeOut(t / 1.2));
    tunnel(T * 2.4, { lx: 800, ly: 400, light: 60, dark: .5 });
    const ring = [...stars.keys()], place = (i) => { const a = i / 8 * 6.283 + t * .42 - .8, u = easeOut((t - .1) / .9); return { i, a, x: 800 + Math.cos(a) * 685 * u, y: 405 + Math.sin(a) * 285 * u, d: 88 + Math.sin(a) * 22 }; };
    ring.map(place).forEach((p) => fly(p.i, p.x, p.y, p.d * 1.4, T, { tail: .8, turn: Math.cos(p.a) * .16, tip: sway(T, .1, p.i * .5) }));
    vortex(800, 400, 640 * beat * lerp(.3, 1, spring(t / .45)), turn);
    const l = spring((t - .02) / .3), s = 1060 * lerp(1.7, 1, l) * (1 + (beat - 1) * .4); X.save(); X.globalAlpha = clamp(t / .08); put(PICS.letters, 800 - s / 2, 400 - s * .28125 , s, s * .5625); X.restore();
    word("Put it back in order", 800, 836, 74, T, 34.86, { slam: 1.12 }); flash(t, .36, "255,247,230"); if (T > 37.3) dim(ease((T - 37.3) / .55));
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
    if (look) camera(268, 288, 3 + (T - STUCK) * .03); else camera(800, lerp(450, 456, near * (1 - wide)), lerp(1, 1.1, near * (1 - wide)));
    put(PICS.museum, 0, 0, W, H);
    // the paintings have changed: whoever didn't make it is stuck in the one of the pyramids, and there's a longship on the Moon
    X.save(); X.beginPath(); X.rect(22, 162, 279, 224); X.clip(); left.forEach((i, n) => { const row = left.length > 4 && n % 2, d = left.length > 4 ? 52 : 62, x = 160 + (n - (left.length - 1) / 2) * Math.min(62, 236 / left.length), y = (row ? 306 : 346) + (look ? Math.abs(Math.sin(T * 9 + n * 1.3)) * -9 : 0); chip(i, x, y, d, { turn: Math.sin(T * 7 + n * 2) * .1 }); }); X.restore();
    { const k = .105; X.save(); X.beginPath(); X.rect(1299, 162, 279, 224); X.clip(); X.translate(1408, 236 + Math.sin(T * 2) * 3); X.rotate(-.12); X.scale(k, k); put(PICS.shipb, -900, -700, 1800, 1400); put(PICS.shipf, -900, -700, 1800, 1400); X.restore(); }
    // the hole they come through, and the hourglass putting itself together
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
    if (T > FLAKE && u < 0) { const p = clamp((T - FLAKE) / (TOUCHED - FLAKE)), fall = p < 1, topx = 800 + Math.sin(tip) * 262, topy = MY - Math.cos(tip) * 262; scrap(fall ? topx + Math.sin(p * 13) * 90 * (1 - p) : topx, fall ? lerp(110, topy - 4, p) : topy - 4, 24, fall ? Math.sin(p * 13 + 1) * .6 : tip, fall ? Math.sin(p * 13) * 1.1 : 0, "#ffd23f"); }
    X.restore();
    const n = home1.map((i) => stars[i].name || "You"), who = won > 3 ? (won === 8 ? "Everybody" : `${["Four", "Five", "Six", "Seven"][won - 4]} of you`) : n.length > 1 ? `${n.slice(0, -1).join(", ")} and ${n[n.length - 1]}` : n[0], C = { wide: 1360 };
    word(`${who} made it home`, 800, 172, 112, T, LAND + .55, { ...C, to: SHUT - .02 }); word("And brought some friends", 800, 172, 112, T, SHUT + .06, { ...C, to: left.length ? STUCK - .02 : TEETER - .3 });
    if (look) { flash(T - STUCK, .14); word("Everyone else is still back there", 800, 850, 104, T, STUCK + .06, C); } else flash(T - TEETER + .45, .14);
    word("Nobody move", 800, 150, 100, T, TEETER + .15, { to: PHEW - .1 }); word("Phew", 800, 150, 100, T, PHEW, { to: PHEW + 1.1, slam: 1.05 }); word("Oh no", 800, 178, 150, T, SMASH + .5);
    flash(t, .4); flash(u, .34); if (T > 16.95) dim(ease((T - 16.95) / .4));
  }
  if (won) return (T) => { X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.imageSmoothingQuality = "high"; if (T < LAND) arrive(T); else back(T); };

  const SLUMBER = 13.66, RULE = at(30.4), CENTURY = 11.62;
  return (T) => {
    X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.imageSmoothingQuality = "high";
    if (T < LOOK) plinth(T); else if (T < DROP) museum(T); else if (T < VIK) egypt(T); else if (T < CENTURY) longship(T); else if (T < SLUMBER) lost(T, CENTURY); else if (T < RULE) muddle(T, SLUMBER);
    else if (T < 19.4) rule(T, RULE); else if (T < 21.5) hastings(T); else if (T < 23.48) fire(T); else if (T < RACE) luna(T); else if (T < BACK) race(T); else if (T < TITLE) home(T); else title(T);
  };
}
