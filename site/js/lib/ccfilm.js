// Close Call's intro film, "Star Wanted" (Kevin 2026-12-25 picked it from three storyboards: "a funny intro video. Setting up the premise of
// why they're competing to win"). The star cannonball was fired on Tuesday and never came down, so his job is going. 40 seconds, starring the
// chips of whoever is playing. lib/film.js plays it. The story, the sound effects and the theme song are one soundtrack (tools/sounds/cannonfilm.py).
// TO CHANGE THE FILM: edit the scenes, then film the slow TVs' copy again (tools/close-call/film.mjs).
import { castOf } from "./film.js";

const W = 1600, H = 900, S = 15.6; // S: when the song starts. Everything after it lands on the word being sung.
const BOOM = 2.9, SHOT = S + 11.9, LAND = S + 18.5, CRASH = S + 19.6;
const NUM = "Ewert", FACE = "Rye", PEN = "Permanent Marker", INK = "#4a0d14", GOLD = "#ffd97a";
const DIR = "/brand/close-call/", PICS = {}; let loading = null;
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n.replace("film/", "")] = i; done(true); }; i.onerror = () => done(false); i.src = `${DIR}${n}.webp`; });
const FILES = ["ring", "hole", "muzzle", ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => `can${i}`), ...[0, 1, 2, 3].flatMap((i) => [`tgt${i}`, `tgt${i}f`]), ...["gustavo", "gustavo2", "kaboom", "kaboomo", "kaboomsad", "mum"].map((n) => `film/${n}`)];

export const STAR_FILM = {
  label: "Star Wanted intro film", song: "starwanted", length: 40.3, video: DIR + "film/intro.mp4", busy: SHOT + .15,
  /** Fetch everything the film needs, while people are still in the lobby. */
  load: () => (loading ||= Promise.all([...FILES.map(pic), Promise.all([NUM, FACE, PEN].map((f) => document.fonts?.load(`60px "${f}"`))).catch(() => null)])
    .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; })),
  make: async (ctx, players) => director(ctx, await castOf(players), Math.floor(Math.random() * Math.min(8, players.length))),
};

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const sheet = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
const { sin, cos, abs, PI } = Math;

/** win: the winner's film (lib/ccwin.js) is given the tent, the cannons and the rest, and returns its own draw(T). */
export function director(X, stars, winner, win = null) {
  const q = X.canvas.width / W;
  stars.forEach((s) => { s.n = +s.color.slice(3) - 1; });
  const rest = [...stars.keys()].filter((i) => i !== winner); // everybody but the winner
  const line = [...rest.slice(0, 3), winner, ...rest.slice(3)]; // left to right in the row of cannons
  const put = (img, ...a) => X.drawImage(img, ...a);

  /* ---------- pictures made once ---------- */
  const soft = (rgb) => { const [c, g] = sheet(64, 64), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, `rgba(${rgb},.95)`); r.addColorStop(.5, `rgba(${rgb},.5)`); r.addColorStop(1, `rgba(${rgb},0)`); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return c; };
  const smoke = soft("240,230,218"), fire = soft("255,176,60"), white = soft("255,248,214"), sand = soft("222,176,108");
  const front = stars.map((s) => { const [c, g] = sheet(704, 924); g.drawImage(PICS[`can${s.n}`], 0, 0); g.globalCompositeOperation = "destination-in"; g.drawImage(PICS.muzzle, 0, 0, 704, 924); return c; });
  const redFront = (() => { const [c, g] = sheet(704, 924); g.drawImage(PICS.can0, 0, 0); g.globalCompositeOperation = "destination-in"; g.drawImage(PICS.muzzle, 0, 0, 704, 924); return c; })();
  const [dark, D] = sheet(400, 225); { const r = D.createRadialGradient(200, 135, 40, 200, 135, 235); r.addColorStop(0, "rgba(20,4,12,0)"); r.addColorStop(1, "rgba(20,4,12,.88)"); D.fillStyle = r; D.fillRect(0, 0, 400, 225); }
  const poster = (() => {
    const [c, g] = sheet(560, 640), p = g.createLinearGradient(0, 0, 560, 640); p.addColorStop(0, "#fdf1d0"); p.addColorStop(1, "#efd6a0"); g.fillStyle = p; g.fillRect(0, 0, 560, 640);
    g.strokeStyle = "#b3262a"; g.lineWidth = 12; g.strokeRect(6, 6, 548, 628); g.lineWidth = 3; g.strokeRect(22, 22, 516, 596);
    g.textAlign = "center"; g.fillStyle = "#c7352c"; g.font = `62px ${FACE}`; g.fillText("★", 280, 90);
    g.fillStyle = "#5a1210"; g.font = `108px ${NUM}`; g.fillText("STAR", 280, 200); g.font = `92px ${NUM}`; g.fillText("WANTED", 280, 302); g.fillStyle = "#b3262a"; g.fillRect(70, 342, 420, 4); return c;
  })();
  const card = (() => { // the postcard
    const [c, g] = sheet(1000, 600); g.fillStyle = "#fffaf0"; g.beginPath(); g.roundRect(0, 0, 1000, 600, 16); g.fill();
    for (let i = 0; i < 40; i++) { g.fillStyle = i % 2 ? "#d3303a" : "#2a56b8"; const t = i * 50; g.save(); g.beginPath(); g.roundRect(0, 0, 1000, 600, 16); g.roundRect(18, 18, 964, 564, 8); g.clip("evenodd"); g.beginPath(); g.moveTo(t - 400, 0); g.lineTo(t - 370, 0); g.lineTo(t - 970, 600); g.lineTo(t - 1000, 600); g.fill(); g.restore(); }
    g.fillStyle = "#1c2c66"; g.font = `66px "${PEN}"`; g.textAlign = "left"; g.fillText("Still going up!", 70, 165); g.fillText("Don’t wait for tea.", 70, 290); g.font = `58px "${PEN}"`; g.fillText("Love, Gustavo", 150, 450);
    g.save(); g.translate(845, 165); g.rotate(.06); g.fillStyle = "#fff"; g.fillRect(-92, -112, 184, 224); g.fillStyle = "#7fb7ea"; g.fillRect(-80, -100, 160, 200); g.drawImage(PICS.gustavo, -140, -196, 280, 320); g.setLineDash([9, 7]); g.strokeStyle = "#cdbf9e"; g.lineWidth = 4; g.strokeRect(-92, -112, 184, 224); g.restore();
    g.strokeStyle = "rgba(30,30,60,.55)"; g.lineWidth = 5; for (const r of [62, 48]) { g.beginPath(); g.arc(735, 235, r, 0, 7); g.stroke(); } for (let k = 0; k < 3; k++) { g.beginPath(); for (let x = 0; x < 130; x += 6) g.lineTo(790 + x, 222 + k * 16 + sin(x / 11) * 5); g.stroke(); } return c;
  })();
  const [sky, K] = sheet(800, 450); { const g = K.createLinearGradient(0, 0, 0, 450); g.addColorStop(0, "#0a1034"); g.addColorStop(.6, "#27306e"); g.addColorStop(1, "#5a3f86"); K.fillStyle = g; K.fillRect(0, 0, 800, 450); }

  /* ---------- the props ---------- */
  const camera = (x, y, zoom) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); };
  const shake = (t, much = 16) => { if (t >= 0 && t < .45) { const k = much * (1 - t / .45); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const flash = (t, len = .2) => { if (t >= 0 && t < len) { X.fillStyle = `rgba(255,250,235,${.9 * (1 - t / len)})`; X.fillRect(-W, -H, W * 3, H * 3); } };
  const tent = () => put(PICS.ring, -340, -262, 2280, 1436);
  const shade = (x, y, w, a = .42) => { X.fillStyle = `rgba(50,18,2,${a})`; X.beginPath(); X.ellipse(x, y, w / 2, w * .1, 0, 0, 7); X.fill(); };
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  /** One of the players. x, y = the middle of the chip, d = how wide it is. */
  const chip = (i, x, y, d, o) => at(x, y, () => put(stars[i].chip, -d * .72, -d * .83, d * 1.44, d * 1.5), o);
  /** Kaboom, Gustavo or the mum, the same way. */
  const host = (n, x, y, d, o) => at(x, y, () => { const w = d * 2.26; put(PICS[n], -w / 2, -w * .766, w, w * 1.1431); }, o);
  /** A cannon standing at x, y. who: the chip in it ("gustavo" too), up: how far it sticks out (0 = its place, -1 = right inside), turn: tilt, sq: squash. */
  function cannon(n, x, y, k, { who = null, up = 0, turn = 0, sq = 0, wob = 0 } = {}) {
    shade(x, y + 4, 210 * k); X.save(); X.translate(x, y); X.scale(k * (1 + sq * .5), k * (1 - sq)); X.translate(0, -70); X.rotate(turn); X.translate(-160, -235);
    const back = who === "gustavo" ? PICS.can0 : PICS[`can${stars[n].n}`]; put(back, 0, 0, 320, 420);
    if (who !== null) { if (who === "gustavo") host("gustavo", 160, 73 - up * 70, 84, { turn: wob }); else chip(who, 160, 73 - up * 70, 82, { turn: wob }); put(who === "gustavo" ? redFront : front[n], 0, 0, 320, 420); }
    X.restore();
  }
  /** Where a cannon's mouth is. */
  const mouth = (x, y, k, turn) => { const a = turn - PI / 2; return [x + cos(a) * 145 * k, y - 70 * k + sin(a) * 145 * k]; };
  const target = (n, x, y, k, inside) => { const o = [x - 240 * k, y - 187 * k, 480 * k, 320 * k]; shade(x, y, (n < 2 ? 250 : 150) * k); put(PICS[`tgt${n}`], ...o); if (inside) { inside(); put(PICS[`tgt${n}f`], ...o); } };
  const hole = (x, y, w, k = 1) => { if (k > 0) put(PICS.hole, x - w * k * .77, y - w * k * .77, w * k * 1.54, w * k * 1.54); };
  /** Smoke and flame out of a cannon, t seconds after the bang. */
  function bang(x, y, t, k = 1, seed = 0, n = 16) {
    if (t < 0 || t > 1.7) return;
    for (let i = 0; i < n; i++) {
      const a = noise(i + seed) * 6.28, v = 60 + noise(i + seed + 9) * 210, go = 1 - Math.exp(-t * 3.2), life = 1 - t / (.9 + noise(i + seed + 4) * .8); if (life <= 0) continue;
      const r = (46 + noise(i + seed + 2) * 44) * k * (1 + t * 1.5); X.globalAlpha = clamp(life * 1.4) * .85; put(smoke, x + cos(a) * v * go * k - r, y + sin(a) * v * go * k * .8 - t * 70 * k - r, r * 2, r * 2);
    }
    if (t < .22) { const r = 190 * k * (1 + t * 3); X.globalAlpha = 1 - t / .22; put(fire, x - r, y - r, r * 2, r * 2); } X.globalAlpha = 1;
  }
  /** Water or tea flying up from x, y. */
  function splash(x, y, t, k = 1, tea = false, n = 54, seed = 0) {
    if (t < 0 || t > 1.5) return;
    for (let i = 0; i < n; i++) {
      const a = (noise(i + seed) - .5) * 1.9, v = (300 + noise(i + seed + 5) * 640) * k, vx = sin(a) * v * .7, vy = -cos(a) * v, px = x + (noise(i + 3) - .5) * 70 * k + vx * t, py = y + vy * t + 780 * k * t * t, r = (4 + noise(i + 8) * 10) * k; if (py > y + 60 * k && t > .3) continue;
      X.globalAlpha = clamp((1.4 - t) * 2); X.fillStyle = tea ? "#b1662c" : "#9fe2ff"; X.beginPath(); X.ellipse(px, py, r, r * 1.35, Math.atan2(vx, -(vy + 1560 * k * t)), 0, 7); X.fill(); X.fillStyle = "rgba(255,255,255,.75)"; X.beginPath(); X.arc(px - r * .3, py - r * .4, r * .3, 0, 7); X.fill();
    } X.globalAlpha = 1;
  }
  const dust = (x, y, t, k = 1) => { if (t < 0 || t > .9) return; for (let i = 0; i < 14; i++) { const r = (26 + noise(i) * 30) * k * (1 + t), a = noise(i + 2) * PI; X.globalAlpha = .8 * (1 - t / .9); put(sand, x + cos(a) * 190 * k * easeOut(t * 1.4) - r, y - sin(a) * 60 * k * easeOut(t * 1.4) - r, r * 2, r * 2); } X.globalAlpha = 1; };
  const spark = (x, y, T, k = 1) => { const r = (30 + 9 * sin(T * 47)) * k; put(fire, x - r * 1.5, y - r * 1.5, r * 3, r * 3); put(white, x - r * .6, y - r * .6, r * 1.2, r * 1.2); X.strokeStyle = "#ffe08a"; X.lineWidth = 3 * k; for (let i = 0; i < 9; i++) { const a = noise(i + Math.floor(T * 24)) * 6.28, l = (20 + noise(i + 3 + Math.floor(T * 24)) * 42) * k; X.beginPath(); X.moveTo(x + cos(a) * l * .4, y + sin(a) * l * .4); X.lineTo(x + cos(a) * l, y + sin(a) * l); X.stroke(); } };
  /** The fuse of a cannon at x, y, burning down from u = 0 to 1. */
  function fuse(x, y, k, u, T) {
    const p = (v) => [x + (70 + 90 * v) * k, y - (34 - 40 * v - sin(v * 5) * 16) * k]; if (u >= 1) return;
    X.strokeStyle = "#5a3a1c"; X.lineWidth = 7 * k; X.lineCap = "round"; X.beginPath(); for (let v = 0; v <= 1 - u; v += .05) X.lineTo(...p(v)); X.stroke(); if (u > 0) spark(...p(1 - u), T, k * .8);
  }
  const streak = (x1, y1, x2, y2, w, a = .6) => { const g = X.createLinearGradient(x1, y1, x2, y2); g.addColorStop(0, "rgba(255,243,216,0)"); g.addColorStop(1, `rgba(255,243,216,${a})`); const l = Math.hypot(x2 - x1, y2 - y1) || 1, nx = -(y2 - y1) / l * w / 2, ny = (x2 - x1) / l * w / 2; X.fillStyle = g; X.beginPath(); X.moveTo(x1, y1); X.lineTo(x2 + nx, y2 + ny); X.lineTo(x2 - nx, y2 - ny); X.fill(); };
  function beam(x, top, bottom, y, a = .5) { const g = X.createLinearGradient(0, 0, 0, y); g.addColorStop(0, `rgba(255,248,205,${a})`); g.addColorStop(1, "rgba(255,248,205,.08)"); X.fillStyle = g; X.beginPath(); X.moveTo(x - top, -40); X.lineTo(x + top, -40); X.lineTo(x + bottom, y); X.lineTo(x - bottom, y); X.fill(); }
  /** Big outlined words that pop in at a moment. */
  function word(text, x, y, size, T, from, { fill = "#fff", edge = INK, turn = 0, face = FACE, to = 1e9, align = "center" } = {}) {
    const t = T - from; if (t < 0 || T > to) return;
    const k = lerp(.5, 1, spring(t / .24)); X.save(); X.globalAlpha = clamp(t / .06) * clamp((to - T) / .12); X.translate(x, y); X.rotate(turn); X.scale(k, k); X.font = `${size}px ${face}`; X.textAlign = align; X.textBaseline = "middle"; X.lineJoin = "round";
    X.strokeStyle = "rgba(20,4,8,.45)"; X.lineWidth = size * .2; X.strokeText(text, 0, size * .07); X.strokeStyle = edge; X.lineWidth = size * .17; X.strokeText(text, 0, 0); X.fillStyle = fill; X.fillText(text, 0, 0); X.restore();
  }
  /** The day, on a sign that swings down on two ropes. */
  function day(text, x, T, from) {
    const t = T - from; if (t < 0) return; const y = lerp(-190, 118, spring(t / .4)), a = sin(t * 7) * .07 * Math.exp(-t * 2.2);
    X.save(); X.translate(x, -60); X.rotate(a); X.translate(0, y + 60); X.font = `62px ${NUM}`; const w = X.measureText(text).width + 90;
    X.strokeStyle = "#5a3a1c"; X.lineWidth = 7; for (const d of [-1, 1]) { X.beginPath(); X.moveTo(d * w * .34, -400); X.lineTo(d * w * .34, -50); X.stroke(); }
    X.fillStyle = "rgba(30,6,4,.4)"; X.beginPath(); X.roundRect(-w / 2 + 4, -44, w, 108, 14); X.fill(); X.fillStyle = "#b3262a"; X.beginPath(); X.roundRect(-w / 2, -54, w, 108, 14); X.fill(); X.fillStyle = "#fbeecb"; X.beginPath(); X.roundRect(-w / 2 + 9, -45, w - 18, 90, 8); X.fill();
    X.fillStyle = "#5a1210"; X.textAlign = "center"; X.textBaseline = "middle"; X.fillText(text, 0, 4); X.restore();
  }
  const starAt = (x, y, r, turn, fill) => { X.save(); X.translate(x, y); X.rotate(turn); X.beginPath(); for (let i = 0; i < 10; i++) { const a = -PI / 2 + i * PI / 5, R = i % 2 ? r * .44 : r; X.lineTo(cos(a) * R, sin(a) * R); } X.closePath(); X.fillStyle = fill; X.strokeStyle = "#a86a12"; X.lineWidth = r * .09; X.lineJoin = "round"; X.stroke(); X.fill(); X.restore(); };
  function confetti(t) { if (t < 0) return; for (let i = 0; i < 80; i++) { const y = t * (220 + noise(i) * 200) - noise(i + 7) * 700 - 60, x = noise(i + 3) * W + sin(t * 3 + i) * 34; if (y < -40 || y > H + 30) continue; at(x, y, () => { X.fillStyle = ["#ffd23f", "#fff", "#e0262f", "#1f6fe5", "#18a04a", "#ec3c96"][i % 6]; X.fillRect(-9, -6, 18, 12); }, { turn: t * 4 + i, sy: sin(t * 7 + i) }); } }

  if (win) return win({ X, q, stars, soft, camera, shake, flash, tent, shade, chip, cannon, mouth, bang, dust, spark, fuse, streak, word, confetti });
  /* ---------- the story ---------- */
  const HX = 1010, HY = 150; // where the roof gives way
  function tuesday(T) { // 0 to 5
    const t = T - BOOM, tilt = .34, cx = 480, cy = 820, ck = 1.75; shake(t);
    camera(lerp(760, 800, ease(T / 2.8)), lerp(480, 450, ease(T / 2.8)), lerp(1.12, 1, ease(T / 2.8)) + (t > 0 ? 0 : 0)); tent();
    hole(HX, HY, 290, spring((t - .26) / .3)); shade(1210, 800, 250);
    const [mx, my] = mouth(cx, cy, ck, tilt), look = t > .1 ? -.12 : 0;
    host(t > 0 && t < .7 ? "kaboomo" : "kaboom", 1210, 715 - abs(sin(T * 5.4)) * (t < 0 || t > .7 ? 12 : 0), 205, { turn: look });
    if (t >= 0) { // up he goes
      const u = t / .3; if (u < 1.15) { const x = lerp(mx, HX, u), y = lerp(my, HY, u), d = lerp(150, 92, u); streak(mx, my, x, y, d * .8); host("gustavo", x, y, d, { turn: tilt + u * .5 }); }
      cannon(0, cx, cy, ck, { who: null, turn: tilt, sq: t < .4 ? .16 * sin(t / .4 * PI) * (1 - t) : 0 });
      bang(mx, my, t, 1.5); for (let i = 0; i < 12; i++) { const v = t - .28; if (v > 0 && v < 1.6) at(HX + (noise(i) - .5) * 620 * v, HY + 40 + (noise(i + 4) - .9) * 300 * v + 520 * v * v, () => { X.fillStyle = i % 2 ? "#d3202c" : "#f3dcc0"; X.fillRect(-16, -9, 32, 18); }, { turn: v * 6 + i, sy: cos(v * 7 + i) }); }
      word("Bravo!", 1210, 385, 82, T, BOOM + .75, { turn: -.06 });
    } else {
      const pop = spring((T - 1) / .3); cannon(0, cx, cy, ck, { who: "gustavo", up: T < 1 ? -1.1 : lerp(-1.1, .12, pop), turn: tilt, wob: -tilt * .6 + sin(T * 9) * .04, sq: T > 2.5 ? .05 * abs(sin(T * 30)) : 0 });
      fuse(cx, cy, ck, clamp((T - 1.5) / 1.4), T); word("The Great Gustavo!", 960, 232, 80, T, 1.08, { fill: GOLD, turn: -.03 });
    } flash(t);
    day("TUESDAY", 330, T, .1);
  }
  function wednesday(T) { // 5 to 7
    const t = T - 5; camera(800, lerp(450, 470, t / 2), 1 + t * .03); tent(); X.fillStyle = "rgba(24,8,40,.42)"; X.fillRect(-400, -400, 2600, 1800); hole(HX - 210, HY - 8, 330); beam(800, 110, 330, 830);
    host("kaboom", 800, 690, 215, { turn: sin(t * 2) * .03 }); target(3, 1210, 810, 1.7); X.strokeStyle = "rgba(255,255,255,.5)"; X.lineWidth = 7; X.lineCap = "round"; for (const d of [-22, 18]) { X.beginPath(); for (let i = 0; i < 12; i++) X.lineTo(1200 + d + sin(i * .7 + T * 3) * 9, 715 - i * 8); X.globalAlpha = .7; X.stroke(); } X.globalAlpha = 1;
    shade(400, 805, 170); chip(rest[0], 400, 735, 140, { turn: -.1 + sin(t * 3) * .03 }); word("Any minute now...", 800, 345, 78, T, 5.55); day("WEDNESDAY", 330, T, 5);
  }
  function thursday(T) { // 7 to 9: he is still on his way up
    const t = T - 7, up = t * 520; put(sky, 0, 0, W, H); for (let i = 0; i < 90; i++) { const r = 1.5 + noise(i) * 3; X.fillStyle = `rgba(255,255,255,${.4 + noise(i + 5) * .6})`; X.beginPath(); X.arc(noise(i + 1) * W, (noise(i + 2) * 1100 + up * (.25 + r * .05)) % 1100 - 100, r, 0, 7); X.fill(); }
    const my = 210 + t * 60; X.globalAlpha = .55; put(white, 1230 - 330, my - 330, 660, 660); X.globalAlpha = 1; X.fillStyle = "#fff6d8"; X.beginPath(); X.arc(1230, my, 125, 0, 7); X.fill(); X.fillStyle = "rgba(214,190,140,.4)"; for (const [a, b, r] of [[-40, -30, 26], [35, 25, 34], [-25, 55, 18], [50, -50, 15]]) { X.beginPath(); X.arc(1230 + a, my + b, r, 0, 7); X.fill(); }
    for (let c = 0; c < 4; c++) { const cy = (c * 330 + up * 1.7) % 1300 - 200, cx = 200 + noise(c + 11) * 1200; for (let i = 0; i < 9; i++) { const r = 70 + noise(c * 9 + i) * 70; X.globalAlpha = .5; put(smoke, cx + (i - 4) * 58 - r, cy + (noise(i + c) - .5) * 50 - r, r * 2, r * 2); } } X.globalAlpha = 1;
    const x = 720 + sin(t * 2.4) * 30, y = lerp(600, 470, t / 2); streak(x - 60, H + 160, x, y, 200, .5); host("gustavo", x, y, 250, { turn: sin(t * 5) * .09 }); word("Wheeeee!", 1190, 600, 96, T, 7.45, { turn: -.07 }); day("THURSDAY", 330, T, 7);
  }
  function friday(T) { // 9 to 12: a postcard
    const t = T - 9; X.save(); camera(800, 460, 1.04); tent(); X.fillStyle = "rgba(24,8,40,.3)"; X.fillRect(-400, -400, 2600, 1800); hole(HX - 210, HY - 8, 330); beam(800, 110, 330, 830, .4); host("kaboomsad", 800, 690, 215, { turn: sin(t * 1.6) * .04 }); target(3, 1210, 810, 1.7);
    shade(400, 805, 170); chip(rest[0], 400, 735, 140, { turn: .1 }); X.restore(); day("FRIDAY", 330, T, 9);
    const f = clamp((t - .35) / .85), z = ease((t - 1.02) / .3); if (f > 0) { if (z) { X.fillStyle = `rgba(30,6,14,${.55 * z})`; X.fillRect(0, 0, W, H); } const k = lerp(.17, .98, z); at(lerp(800 + sin(f * 9) * 130, 800, z), lerp(lerp(120, 560, f), 460, z), () => { X.fillStyle = "rgba(20,4,8,.35)"; X.fillRect(-490, -286, 1000, 600); put(card, -500, -300); }, { turn: lerp(sin(f * 9) * .4, -.03, z), sx: k, sy: k * lerp(.7 + .3 * abs(cos(f * 10)), 1, z) }); }
  }
  function saturday(T) { // 12 to 15.6
    const t = T - 12; X.save(); camera(800, 450, 1); tent(); X.fillStyle = "rgba(24,8,20,.22)"; X.fillRect(0, 0, W, H); X.restore();
    const n = clamp(t / .22), hit = t > .3 ? Math.exp(-(t - .3) * 9) * sin((t - .3) * 50) * .02 : 0; at(800, lerp(-420, 322, easeOut(n)), () => {
      X.fillStyle = "rgba(30,6,4,.4)"; X.fillRect(-270, -300, 560, 632); put(poster, -280, -310, 560, 632); X.textAlign = "center"; X.textBaseline = "alphabetic";
      const row = (s, y, size, from, c) => { const u = T - from; if (u > 0) at(0, y, () => { X.globalAlpha = clamp(u / .05); X.fillStyle = c; X.font = `${size}px ${FACE}`; X.fillText(s, 0, 0); }, { sx: lerp(1.6, 1, easeOut(u / .16)), sy: lerp(1.6, 1, easeOut(u / .16)) }); };
      row("Must be round.", 96, 44, 13.1, "#5a1210"); row("Must be brave.", 156, 44, 13.65, "#5a1210"); row("Last one was fired.", 238, 48, 14.2, "#c7352c");
      for (const d of [-250, 250]) { X.fillStyle = "#c9a24a"; X.beginPath(); X.arc(d, -282, 11, 0, 7); X.fill(); X.fillStyle = "#fff2c0"; X.beginPath(); X.arc(d - 3, -285, 4, 0, 7); X.fill(); }
    }, { turn: -.02 + hit });
    line.forEach((i, k) => { const u = spring((t - .9 - abs(k - 3.5) * .13) / .35), x = 800 + (k - 3.5) * 190, hop = abs(sin((T - 14.3) * 6.5 + k * .8)) * (T > 14.3 ? 26 : 5); if (t < .9 + abs(k - 3.5) * .13) return; shade(x, 860, 140); chip(i, x, lerp(1080, 795, u) - hop, 122, { turn: sin(T * 4 + k) * .05 }); });
    day("SATURDAY", 268, T, 12);
  }
  /* ---------- the song ---------- */
  const X8 = (k) => 800 + (k - 3.5) * 186;
  /** All eight cannons in a row. */
  function row(T, o = () => ({}), y = 800, k = 1.02) { line.forEach((i, j) => { const { fu = 0, ...r } = o(j, i); cannon(i, X8(j), y, k, { who: i, ...r }); fuse(X8(j), y, k, fu, T); }); }
  function lightIt(s, T) { // "Light the fuse! Light the fuse!"
    if (s < 2.2) { camera(lerp(800, 800, s), 470, 1.05 - s * .02); tent(); shade(800, 566, 190); host("kaboom", 800, 470 - abs(sin(s * 7)) * 14, 175, { turn: sin(s * 3.5) * .05 }); row(T, (j) => ({ up: lerp(-1.1, 0, spring((s - .05 - j * .04) / .3)), fu: clamp((s - .5 - j * .06) / 5), wob: sin(T * 5 + j) * .06 }), 840); word("Light the fuse!", 800, 130, 104, T, S + .46, { fill: GOLD }); }
    else { const j = 3, u = (s - 2.2) / 2.1; camera(X8(j) + 90 + u * 14, 690, 2.5); tent(); row(T, (q) => ({ fu: clamp(.12 + u * .62 + q * .02), sq: .02 * abs(sin(T * 26 + q)), wob: sin(T * 8 + q) * .08 }), 840); word("Light the fuse!", X8(j) + 100, 538, 38, T, S + 2.3, { fill: GOLD }); }
  }
  function holdHat(s, T) { // "Hold your hat"
    const u = s - 4.2; camera(X8(3), 600, 2.35 + u * .08); tent(); row(T, (j) => ({ up: .1 + abs(sin(T * 9 + j)) * .1, wob: sin(T * 17 + j * 2) * .13, sq: .025 * abs(sin(T * 26 + j)), fu: .8 }), 840);
  }
  function mindShoes(s, T) { // "and mind your shoes": down they go, one after another
    const u = s - 6; camera(800, 480, 1.02); tent(); row(T, (j, i) => ({ up: i === winner ? (u < 1.55 ? 0 : 0) : -1.25 * ease((u - .1 - j * .1) / .2), wob: i === winner ? sin(u * 6) * .16 : 0, fu: .85 }), 840); word("What shoes?", X8(3), 430, 92, T, S + 7.55);
  }
  function aim(s, T) { // "A little bit left, a little bit high"
    const l = spring((s - 9.55) / .4), h = spring((s - 10.95) / .35); camera(800, 480, 1.02); tent(); const odd = line.indexOf(rest[4]), fix = spring((s - 10.35) / .3);
    row(T, (j) => { const a = j === odd ? (s < 10.35 ? .3 * l * (s > 9.55) : lerp(.3, -.24, fix)) : -.24 * l * (s > 9.55); return { up: lerp(-1.25, 0, ease((s - 9.2) / .25)), turn: s > 10.95 ? lerp(a, .3, h) : a, wob: sin(T * 12 + j) * .05, fu: clamp(.85 + (s - 9.2) * .055), sq: s > 11.4 ? .06 * abs(sin(T * 34 + j)) : 0 }; }, 840);
    word("A little bit left", 800, 170, 88, T, S + 9.44, { to: S + 10.7 }); word("A little bit high", 800, 170, 88, T, S + 10.8);
  }
  function fireAll(s, T) { // everybody goes at once
    const t = s - 11.9; shake(t, 24); camera(800, 480, 1.02); tent(); line.forEach((i, j) => { const x = X8(j), v = t - j * .02; const [mx, my] = mouth(x, 840, 1.02, .3); if (v > 0) { const px = mx + v * 1500, py = my - v * 3000; streak(mx, my, px, py, 80); chip(i, px, py, 84, { turn: v * 9 }); } cannon(i, x, 840, 1.02, { turn: .3, sq: .16 * sin(clamp(v / .35) * PI) }); }); line.forEach((i, j) => bang(...mouth(X8(j), 840, 1.02, .3), t - j * .02, 1, j * 5, 9)); flash(t);
  }
  function wave(s, T) { // "Wave to your mother, as you go by"
    const t = s - 12.3, pan = t * 420; X.save(); X.translate(W / 2, H / 2); X.scale(1.9, 1.9); X.translate(-560 - pan * .55, -330); tent(); X.restore(); X.fillStyle = "rgba(24,8,30,.25)"; X.fillRect(0, 0, W, H);
    line.forEach((i, j) => { if (i === winner) return; const x = -250 - (j % 4) * 330 - (j > 3 ? 160 : 0) + t * (1150 + (j % 3) * 60), y = 210 + (j % 3) * 120 + sin(t * 3 + j) * 40, d = 135 + (j % 3) * 26; streak(x - 330, y + 30, x, y, d * .7, .45); chip(i, x, y, d, { turn: t * (j % 2 ? 5 : -4) + j }); });
    const w = clamp(t / 2.35), wx = lerp(-260, 1900, w < .5 ? easeOut(w * 1.5) * .62 : .543 + (w - .5) * .92), wy = 330 - sin(w * PI) * 90; streak(wx - 420, wy + 60, wx, wy, 170, .5); chip(winner, wx, wy, 250, { turn: sin(t * 6) * .22 }); if (t > .35 && t < 1.75) word("Hi Mum!", clamp(wx, 330, 1270), wy + 215, 84, T, S + 12.65, { turn: -.04 });
    X.fillStyle = "#2a0a14"; X.fillRect(0, 862, W, 60); for (let i = 0; i < 24; i++) { const x = -20 + i * 71 + noise(i) * 24, r = 42 + noise(i + 40) * 12; if (abs(x - 1000) < 190) continue; X.fillStyle = ["#5a1a34", "#3d1a4a", "#6a2a18", "#1f3a2c"][i % 4]; X.beginPath(); X.arc(x, 850 - abs(sin(T * 5 + i * .9)) * 16, r, 0, 7); X.fill(); }
    const up = lerp(260, 0, spring((t - .15) / .4)), hop = abs(sin(T * 7)) * 18; at(1370, 700 + up - hop * .6, () => { X.fillStyle = "#8a5a2a"; X.fillRect(-9, 40, 18, 260); X.fillStyle = "#b3262a"; X.beginPath(); X.roundRect(-190, -92, 380, 172, 14); X.fill(); X.fillStyle = "#fbeecb"; X.beginPath(); X.roundRect(-180, -82, 360, 152, 8); X.fill(); X.fillStyle = "#5a1210"; X.textAlign = "center"; X.textBaseline = "middle"; X.font = `46px ${FACE}`; X.fillText("WEAR YOUR", 0, -40); X.fillText("HELMET!", 0, 24); }, { turn: sin(T * 6) * .06 }); host("mum", 1000, 770 + up - hop, 190, { turn: sin(T * 7) * .06 });
  }
  /** A close look at somebody coming in to land. a = where they start, n = which target. */
  function landing(s, T, from, n, k, rim, falls) { // falls: [who, when, how wide, offset, upside down]
    const y = 700; camera(800, 545, 1.3 + (s - from) * .06); X.save(); X.translate(800, 470); X.scale(1.5, 1.5); X.translate(-800, -560); tent(); X.restore();
    const wob = falls.reduce((a, f) => a + (s > f[1] ? Math.exp(-(s - f[1]) * 5) * sin((s - f[1]) * 28) * .05 : 0), 0);
    at(800, y, () => { X.translate(-800, -y); target(n, 800, y, k, () => falls.forEach(([i, when, d, off, flip]) => { const v = s - when, sit = rim * k + d * .2; if (v < -.4) return; const x = 800 + off, py = v < 0 ? lerp(-260, y - sit, (v + .4) / .4) : y - sit - abs(sin(v * 7)) * 34 * Math.exp(-v * 3); if (v < 0) streak(x - 120, py - 420, x, py, d * .7); chip(i, x - (v < 0 ? v * 320 * -1 : 0) * -.25, py, d, { turn: v < 0 ? v * 14 : (flip ? PI : 0) + sin(v * 9) * .14 * Math.exp(-v) , sy: v >= 0 && v < .14 ? .8 : 1 }); })); }, { turn: wob });
    falls.forEach(([, when, , off], j) => splash(800 + off, y - rim * k, s - when, 1.15, false, 46, j * 7));
  }
  const CUP = 3.05, CX = 800, CY = 800; // the teacup in the last scenes
  function lastOne(s, T) { // the winner, in slow motion, into the teacup, then a bow
    const t = s - 18.5, d = 215, sit = CY - 40 * CUP - d * .24; shake(t, 14); const z = t < 0 ? 1.12 : lerp(1.12, 1, ease(t / .5)); camera(800, lerp(500, 450, ease(t / .5)), z); tent(); put(dark, -200, -112, 2000, 1125); hole(HX - 210, HY - 60, 300); beam(CX, 120, 330, 850, .42);
    if (t > .2) { const k = spring((t - .2) / .3); shade(1290, 806, 220); host(t > .72 ? "kaboomo" : "kaboom", 1290, 720 - abs(sin(t * 9)) * 14, 165, { turn: t > .72 ? -.14 : 0 }); for (let i = 0; i < 3; i++) starAt(CX + (i - 1) * 170, 325 - (i === 1 ? 46 : 0), (i === 1 ? 62 : 44) * k, sin(T * 4 + i) * .14, "#ffcf3a"); }
    if (t > .55) shade(CX, CY + 24, 420 * clamp((t - .55) / .5), .5);
    target(3, CX, CY, CUP, () => { const u = clamp((s - 17.45) / 1.05), y = t < 0 ? lerp(-180, sit, u ** 1.6) : sit - abs(sin(t * 7)) * 30 * Math.exp(-t * 3); if (t < 0) streak(CX, y - 520, CX, y, 150, .5); chip(winner, CX, y, d, { turn: t < 0 ? (1 - u) * -7 : t > .72 ? -.13 : sin(t * 8) * .07, sy: t >= 0 && t < .12 ? .78 : 1 }); });
    splash(CX, CY - 46 * CUP, t, 1.2, true, 60); word("Our new star!", CX, 175, 92, T, S + 18.72, { fill: GOLD, to: S + 19.6 });
  }
  function crash(s, T) { // "Boom!"  He's back.
    const t = s - 19.6, d = 215, gd = 225, sit = CY - 40 * CUP - gd * .4; shake(t, 30); camera(800, 450, lerp(1.06, 1, ease(t / .4))); tent(); put(dark, -200, -112, 2000, 1125); hole(HX - 210, HY - 60, 300); beam(CX, 120, 330, 850, .3);
    shade(1290, 806, 220); host(t < 2.2 ? "kaboomo" : "kaboom", 1290, 720 - (t > 2.2 ? abs(sin(t * 6)) * 14 : 0), 165, { turn: -.05 });
    { const u = clamp(t / .75), x = lerp(CX, 330, u), y = u < 1 ? lerp(sit, 742, u) - sin(u * PI) * 330 : 742 - abs(sin((t - .75) * 6)) * 40 * Math.exp(-(t - .75) * 3); if (u >= 1) shade(330, 825, 190); chip(winner, x, y, 165, { turn: u < 1 ? -u * 6.28 : 0 }); dust(330, 815, t - .75, 1); if (u >= 1) for (let i = 0; i < 3; i++) { const a = T * 4 + i * 2.09; starAt(330 + cos(a) * 105, y - 135 + sin(a) * 24, 15, a, "#ffcf3a"); } }
    target(3, CX, CY, CUP, () => host("gustavo2", CX, sit - abs(sin(t * 8)) * 34 * Math.exp(-t * 3.4), gd, { turn: sin(t * 11) * .16 * Math.exp(-t * 1.6), sy: t < .12 ? .74 : 1 }));
    splash(CX, CY - 46 * CUP, t, 1.55, true, 90, 3); for (let i = 0; i < 18; i++) if (t < 1.4) at(CX + (noise(i) - .5) * 900 * t, CY - 260 + (noise(i + 4) - 1) * 640 * t + 700 * t * t, () => { X.fillStyle = "rgba(214,240,255,.9)"; X.fillRect(-9, -13, 18, 26); }, { turn: t * 8 + i }); flash(t, .16);
    word("What did I miss?", CX, 170, 96, T, S + 20.45, { to: S + 22.6 }); confetti(s - 22.6);
    if (s > 22.7) { word("Close Call", CX, 145, 142, T, S + 22.75, { fill: GOLD }); word("The Human Cannonballs", CX, 262, 56, T, S + 23.05); }
  }
  const SCENES = [[0, tuesday], [5, wednesday], [7, thursday], [9, friday], [12, saturday], [S, lightIt], [S + 4.2, holdHat], [S + 6, mindShoes], [S + 9.2, aim], [SHOT, fireAll], [S + 12.3, wave],
    [S + 14.6, (s, T) => landing(s, T, 14.6, 0, 2.3, 26, [[rest[0], 14.95, 170, -110], [rest[1], 15.4, 170, 120]])], [S + 15.75, (s, T) => landing(s, T, 15.75, 1, 2.3, 66, [[rest[2], 16.05, 190, -30]])],
    [S + 16.65, (s, T) => landing(s, T, 16.65, 2, 2.5, 60, [[rest[3], 16.95, 205, 0, true]])], [S + 17.45, lastOne], [CRASH, crash]];
  return (T) => {
    const [from, scene] = SCENES.findLast(([a]) => T >= a) || SCENES[0];
    X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#4a0d14"; X.fillRect(0, 0, W, H); X.save();
    if (from >= S) scene(T - S, T); else scene(T);
    X.restore(); const out = clamp((T - 39.8) / .45); if (out) { X.fillStyle = `rgba(74,13,20,${out})`; X.fillRect(0, 0, W, H); }
  };
}
