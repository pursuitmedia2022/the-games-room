// Take Your Pick's intro film: 12 seconds and nobody talks (Kevin 2026-12-27: "For the rest you decide on what the premise should be"). Tonight's headliner is stuck in the loo, so the
// microphone is free. Eight acts look at it, and at each other, and stampede up the tower. lib/film.js plays it; the sound is tools/sounds/shortintros.py micisfree.
// The song runs at 132 beats a minute and comes in at S. The winner's film (lib/typwin.js) is drawn with the same props.
// TO CHANGE THE FILM: edit the scenes, then film the TVs' copy again (tools/fest-climb/film.mjs).
import { castOf, svgPic } from "./film.js";
import { RUNGS } from "./fest.js";

const W = 1600, H = 900, B = 60 / 132, IN = .019, S = 3.9, FROM = 13.656; // the song comes in at S, from FROM seconds into it. Laid out like the game's own stage, 1600 x 900
const GOLD = "#ffd23f", INK = "#3a0f4a", NIGHT = "#0c1236";
const FACE = "Shrikhand";
const DIR = "/brand/take-your-pick/", PICS = {}; let loading = null;
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n] = i; done(true); }; i.onerror = () => done(false); i.src = `${DIR}${n}.webp`; });
const logo = () => fetch("/brand/games/take-your-pick.svg").then((r) => r.text()).then((s) => svgPic(s, 1280, 720)).then((c) => { PICS.logo = c; return true; }).catch(() => false);

export const PICK_FILM = {
  label: "Take Your Pick intro film", song: "micisfree", length: 12.1, video: DIR + "film/intro.mp4", busy: S + 1.2,
  /** Fetch everything the film needs, while people are still in the lobby. */
  load: () => (loading ||= Promise.all([...["field", "field-storm", "tower", "tower-storm", "pick", "film/loo", "film/mic", "film/stage", "film/deck", "film/crowd", "film/puff"].map(pic), logo(),
    Promise.all([document.fonts?.load(`100px ${FACE}`)]).catch(() => null)])
    .then((l) => { const ok = l.slice(0, 14).every(Boolean); if (!ok) loading = null; return ok; })),
  make: async (ctx, players) => director(ctx, await castOf(players, ["shock", "flat", "sly"]), Math.floor(Math.random() * Math.min(8, players.length))),
};

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };

/** draw(T) for one cast. winner = the star of the story, who gets the headline spot (always somebody who is playing). */
export function director(X, stars, winner, win = null) { // win: the winner's film (lib/typwin.js) is given the props below, and returns its own draw(T)
  const q = X.canvas.width / W;
  const rest = [...stars.keys()].filter((i) => i !== winner);

  /* ---------- the props ---------- */
  const put = (img, ...a) => X.drawImage(img, ...a);
  const camera = (x, y, zoom) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); };
  const shake = (t, much = 14) => { if (t >= 0 && t < .4) { const k = much * (1 - t / .4); X.translate(Math.sin(t * 95) * k, Math.cos(t * 80) * k); } };
  const hop = (T, high = 10, off = 0) => -Math.abs(Math.sin(((T - IN) / B + off) * Math.PI)) * high; // on the beat
  const wash = (colour, a) => { if (a > 0) { X.save(); X.globalAlpha = clamp(a); X.fillStyle = colour; X.fillRect(-W, -H, W * 3, H * 3); X.restore(); } };
  const flash = (t, len = .22, much = .95) => { if (t >= 0 && t < len) wash("#fff", much * (1 - t / len)); };
  /** One of the stars. x, y = the middle of the chip, d = how wide it is. */
  function chip(i, x, y, d, { sx = 1, sy = 1, turn = 0, mood } = {}) {
    X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); put(stars[i][mood] || stars[i].chip, -d * .72, -d * .83, d * 1.44, d * 1.5); X.restore();
  }
  const shade = (x, y, w, a = .4) => { X.fillStyle = `rgba(24,4,36,${a})`; X.beginPath(); X.ellipse(x, y, w / 2, w * .1, 0, 0, 7); X.fill(); };
  /** Big outlined words that slam in at a moment. wide: shrink to fit. */
  function word(text, x, y, size, { fill = "#fff", edge = INK, at = 0, T, turn = 0, wide = 1440 } = {}) {
    const t = T - at; if (t < 0) return;
    const k = lerp(1.8, 1, spring(t / .2));
    X.save(); X.globalAlpha = clamp(t / .05); X.translate(x, y); X.rotate(turn); X.scale(k, k);
    X.font = `${size}px ${FACE}`; const len = X.measureText(text).width; if (len > wide) X.font = `${size = size * wide / len}px ${FACE}`;
    X.textAlign = "center"; X.textBaseline = "middle"; X.lineJoin = "round";
    X.strokeStyle = "rgba(20,4,34,.45)"; X.lineWidth = size * .2; X.strokeText(text, 0, size * .08);
    X.strokeStyle = edge; X.lineWidth = size * .17; X.strokeText(text, 0, 0); X.fillStyle = fill; X.fillText(text, 0, 0); X.restore();
  }
  function rays(x, y, T, colour = "#fff", a = .14) {
    X.save(); X.globalAlpha = a; X.fillStyle = colour; X.translate(x, y); X.rotate(T * .35);
    for (let k = 0; k < 14; k++) { X.rotate(Math.PI / 7); X.beginPath(); X.moveTo(0, 0); X.lineTo(1500, -130); X.lineTo(1500, 130); X.fill(); }
    X.restore();
  }
  function burst(a, b, T) { const g = X.createRadialGradient(800, 450, 60, 800, 450, 1000); g.addColorStop(0, a); g.addColorStop(1, b); X.fillStyle = g; X.fillRect(-60, -60, W + 120, H + 120); rays(800, 450, T * 1.6, "#fff", .15); }
  /** A guitar pick. */
  function pick(x, y, s, { turn = 0, sx = 1 } = {}) { X.save(); X.translate(x, y); X.rotate(turn); X.scale(sx, 1); put(PICS.pick, -s / 2, -s / 2, s, s); X.restore(); }
  /** A prop standing on y, h tall. */
  function prop(n, x, y, h, { turn = 0, sx = 1, sy = 1 } = {}) { const i = PICS["film/" + n], w = h * i.width / i.height; X.save(); X.translate(x, y); X.rotate(turn); X.scale(sx, sy); put(i, -w / 2, -h, w, h); X.restore(); }
  const puff = (x, y, r, turn = 0, a = 1) => { X.save(); X.globalAlpha *= clamp(a); X.translate(x, y); X.rotate(turn); put(PICS["film/puff"], -r, -r, r * 2, r * 2); X.restore(); };
  const dust = (t, x, y, big = 1) => { if (t < 0 || t > .9) return; for (let m = 0; m < 14; m++) { const g = Math.PI * (1 + m / 13), d = (60 + 330 * ease(t / .7)) * big; puff(x + Math.cos(g) * d, y + Math.sin(g) * d * .42, (34 + noise(m) * 34 + t * 60) * big, Math.sin(m) * .3, 1.15 - t / .8); } };
  const drops = (t, x, y, big = 1) => { if (t < 0 || t > .7) return; for (let m = 0; m < 26; m++) { const g = Math.PI * (1.08 + .84 * noise(m)), v = (260 + noise(m + 30) * 420) * big, dx = x + Math.cos(g) * v * t * 1.5, dy = y + Math.sin(g) * v * t * 1.9 + t * t * 1300 * big, d = (4 + noise(m + 60) * 8) * big * (1 - t / .9), f = X.createRadialGradient(dx - d * .3, dy - d * .4, 0, dx, dy, d); f.addColorStop(0, "#fff"); f.addColorStop(.5, "#a9dcff"); f.addColorStop(1, "#4a8fe0"); X.fillStyle = f; X.beginPath(); X.arc(dx, dy, d, 0, 7); X.fill(); } };
  /** Somebody in the crowd, from behind: k = which hat, x, y = the middle of the chip, r = its size. */
  const fan = (k, x, y, r, turn = 0) => { const s = r / 100; X.save(); X.translate(x, y); X.rotate(turn); X.drawImage(PICS["film/crowd"], (k % 6) * 300, 0, 300, 340, -150 * s, -215 * s, 300 * s, 340 * s); X.restore(); };
  const dim = (y, a = .75) => { const g = X.createLinearGradient(0, y, 0, y + 190); g.addColorStop(0, "rgba(24,6,40,0)"); g.addColorStop(1, `rgba(24,6,40,${a})`); X.fillStyle = g; X.fillRect(-100, y, W + 200, 400); };
  /** The little stage for the auditions, its lamps flaring on the beat. */
  function stage(T, z, tint) {
    X.save(); camera(800, 482, z); put(PICS["film/stage"], 0, 0, W, H); if (tint) { X.globalCompositeOperation = "color"; X.globalAlpha = .62; X.fillStyle = tint; X.fillRect(0, 0, W, H); X.globalCompositeOperation = "source-over"; X.globalAlpha = 1; }
    X.globalCompositeOperation = "lighter"; const hit = 1 - ((T - IN) / B % 1 + 1) % 1; for (const [x, c] of [[327, "255,130,190"], [520, "255,205,130"], [1079, "255,205,130"], [1271, "255,130,190"]]) { const g = X.createRadialGradient(x, 194, 6, x, 194, 170); g.addColorStop(0, `rgba(${c},${.35 + .6 * hit})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.fillRect(x - 170, 24, 340, 340); }
    X.restore();
  }
  const field = (storm = 0) => { put(storm < 1 ? PICS.field : PICS["field-storm"], -260, -180, 2120, 1260); if (storm > 0 && storm < 1) { X.save(); X.globalAlpha = storm; put(PICS["field-storm"], -260, -180, 2120, 1260); X.restore(); } };
  function tower(storm = 0) { shade(1186, 776, 620, .5); put(storm < 1 ? PICS.tower : PICS["tower-storm"], 840, 90, 700, 700); if (storm > 0 && storm < 1) { X.save(); X.globalAlpha = storm; put(PICS["tower-storm"], 840, 90, 700, 700); X.restore(); } }
  function rain(T, a = 1) {
    if (a <= 0) return; X.save(); X.globalAlpha = a; X.strokeStyle = "rgba(213,228,255,.5)"; X.lineWidth = 2.4; X.beginPath();
    for (let i = 0; i < 130; i++) { const v = 1500 + noise(i) * 900, y = (noise(i + 200) * 1000 + T * v) % 1000 - 60, x = (noise(i + 400) * 1900 - y * .25 + 100) % 1800, l = 34 + noise(i + 9) * 40; X.moveTo(x, y); X.lineTo(x - l * .25, y + l); }
    X.stroke(); X.restore();
  }
  /** Lightning down to x, y. */
  function bolt(t, x, y, seed = 3, w = 12) {
    if (t < 0 || t > .5 || (t > .12 && t < .19)) return;
    X.save(); X.globalAlpha = clamp((.5 - t) / .3); X.lineJoin = X.lineCap = "round"; X.shadowColor = "#a9c4ff"; X.shadowBlur = 40 * q; X.strokeStyle = "#f4f8ff";
    const x0 = x + 190, pts = [...Array(10).keys()].map((n) => { const f = n / 9, k = n && n < 9 ? 1 : 0; return [lerp(x0, x, f) + (noise(seed + n) - .5) * 120 * k, lerp(-260, y, f)]; });
    X.lineWidth = w; X.beginPath(); pts.forEach((p, n) => (n ? X.lineTo(...p) : X.moveTo(...p))); X.stroke();
    X.lineWidth = w * .45; X.beginPath(); X.moveTo(...pts[4]); X.lineTo(pts[4][0] + 70, pts[4][1] + 60); X.lineTo(pts[4][0] + 82, pts[4][1] + 130); X.lineTo(pts[4][0] + 150, pts[4][1] + 200); X.stroke(); X.restore();
  }
  function heads(T, y = 850) { // the crowd, bobbing along at the front: only round chips, no bodies (Kevin 2026-12-25)
    for (const n of [0, 1]) for (let i = 0; i < 17; i++) fan(i * 5 + n * 3 + (i >> 1), -10 + i * 102 + n * 50 + noise(i + n * 20) * 20, y + n * 66 + hop(T, 18, (i + n) % 2 ? .5 : 0), 56 + n * 6 + noise(i + 40) * 6, Math.sin(T * 6 + i) * .06);
    dim(y - 40);
  }
  function confetti(t) {
    if (t < 0) return;
    for (let i = 0; i < 80; i++) {
      const y = t * (240 + noise(i) * 200) - noise(i + 7) * 600 - 60, x = noise(i + 3) * W + Math.sin(t * 3 + i) * 34; if (y < -40 || y > H + 30) continue;
      X.save(); X.translate(x, y); X.rotate(t * 4 + i); X.scale(1, Math.sin(t * 7 + i)); X.fillStyle = [...KINDS.map((k) => k.cloth), "#fff", GOLD][i % 7]; X.fillRect(-9, -6, 18, 12); X.restore();
    }
  }
  /* ---------- the scenes ---------- */
  const song = (T) => T - S + FROM, TITLE = S + 18.2 - FROM, LEN = PICK_FILM.length;
  const stuck = (T, x, y, h) => { const u = T * 2.3 % 1, k = (T * 2.3 % 3 < 2 ? 1 : 0) * Math.max(0, 1 - u * 2.2); prop("loo", x + Math.sin(T * 60) * 10 * k, y - k * 12, h, { turn: (Math.floor(T * 2.3) % 2 ? .06 : -.06) * k }); };
  function loo(T) { // thump, thump
    X.save(); camera(800, lerp(480, 500, T / 1.4), lerp(1.12, 1.3, ease(T / 1.4))); field(); shade(800, 760, 420, .5); stuck(T, 800, 768, 520); X.restore();
  }
  const ACTS = [...stars.keys()], AT = (n) => 160 + n * 183;
  function free(T) { // one microphone, and nobody at it
    const t = T - 1.4, look = t > 1.05 && t < 2.0, plot = t > 2.0; X.save(); camera(800, lerp(470, 520, ease(t / 2)), lerp(1.02, 1.14, ease(t / 2))); put(PICS["film/stage"], 0, 0, W, H); X.save(); X.globalCompositeOperation = "screen"; const g = X.createLinearGradient(0, -40, 0, 760); g.addColorStop(0, "rgba(255,240,190,.75)"); g.addColorStop(1, "rgba(255,240,190,.08)"); X.fillStyle = g; X.beginPath(); X.moveTo(760, -60); X.lineTo(840, -60); X.lineTo(1000, 740); X.lineTo(600, 740); X.fill(); X.restore();
    shade(800, 725, 240, .55); prop("mic", 800, 735, 480); const tw = (T * 1.4) % 1; X.save(); X.translate(840, 270); X.rotate(tw); X.fillStyle = `rgba(255,255,240,${Math.sin(tw * Math.PI)})`; X.beginPath(); for (let k = 0; k < 8; k++) { const r = k % 2 ? 9 : 56, a = k * Math.PI / 4; X.lineTo(Math.cos(a) * r, Math.sin(a) * r); } X.fill(); X.restore();
    ACTS.forEach((i, n) => { const u = spring((t - .25 - n * .07) / .25), x = AT(n), toMic = (800 - x) / 640, side = n % 2 ? -1 : 1; chip(i, x, lerp(1150, 790, u) + (plot ? Math.sin(T * 60 + n) * 2 : 0), 190, { mood: plot ? "sly" : look ? "flat" : "shock", turn: look ? side * .24 * (t > 1.5 ? -1 : 1) : plot ? side * .1 : toMic * .22 }); }); X.restore();
  }
  function stampede(T) { // go!
    const t = T - S, v = ease(t / .98); X.save(); shake(t % .16, 9); camera(lerp(620, 1050, v), lerp(640, 640, v), 1.5); field(); tower(); stuck(T, 300, 800, 250);
    ACTS.forEach((i, n) => { const row = n % 2, u = clamp((t - n * .03) / 1.0), x = lerp(60 + n * 74, 900 + n * 58, u), y = (row ? 742 : 800) - Math.abs(Math.sin(T * 15 + n * 1.3)) * 44; for (let k = 1; k < 4; k++) puff(x - 40 - k * 44, (row ? 775 : 836) - k * 5, 30 - k * 3, n + k, .55 - k * .12); chip(i, x, y, 104, { mood: n % 3 ? "sly" : "chip", turn: .26 + Math.sin(T * 15 + n) * .12 }); }); X.restore();
  }
  const STEP = [[14.64, 1], [15.12, 2], [15.54, 3], [15.92, 4], [16.36, 5], [16.7, 6], [17.08, 7]]; // up, up, up, to, top, we, go
  const px = (l) => [RUNGS[l][0] - 40, RUNGS[l][1] - 30];
  function climb(T) { // over the top of each other
    const s = song(T), cam = (l) => px(clamp(l, 0, 7))[1], done = STEP.filter(([a]) => s >= a), n = done.length, at = n ? done[n - 1][0] : 0, k = n ? ease((s - at) / .3) : 0, y = lerp(cam(n - 1), cam(n), k);
    X.save(); camera(1010, clamp(y + 40, 250, 620), 1.7); field(); tower(); if (n === 7) { const g = X.createRadialGradient(975, 205, 8, 975, 205, 190); g.addColorStop(0, "rgba(255,222,110,.95)"); g.addColorStop(1, "rgba(255,200,60,0)"); X.fillStyle = g; X.fillRect(780, 10, 390, 390); }
    rest.forEach((i, r) => { // everybody in the way gets bumped off
      const l = r + 1, t = s - STEP[r][0] - .17, [x, y] = px(l), way = l % 2 ? -1 : 1; if (t > 1.2) return;
      if (t < 0) chip(i, x, y - Math.abs(Math.sin(T * 12 + r)) * 12, 72, { mood: "sly", turn: -way * .1 }); else chip(i, x + way * t * 420, y - 520 * t + 1500 * t * t, 72 + t * 80, { mood: "shock", turn: way * t * 9 });
    });
    { const [x0, y0] = px(Math.max(0, n - 1)), [x1, y1] = px(n), u = clamp((s - at) / .3), top = n === 7 && u >= 1; chip(winner, lerp(x0, x1, ease(u)), lerp(y0, y1, easeOut(u)) - (n ? Math.sin(u * Math.PI) * 60 : 0) + (top ? hop(s, 26) : 0), 92, { mood: top ? "chip" : "sly", turn: top ? Math.sin(T * 9) * .14 : n ? Math.sin(u * Math.PI) * (n % 2 ? -.35 : .35) : 0 }); if (top) prop("mic", x1 + 52, y1 + 40, 118 * spring((s - at - .3) / .2), { turn: -.06 }); }
    X.restore();
  }
  function title(T) {
    const t = T - TITLE; X.save(); shake(t, 20); burst("#e0509a", "#4b1a78", T);
    for (let i = 0; i < 10; i++) { const p = (noise(i) + t * .35) % 1; pick(noise(i + 5) * W, lerp(-100, 1000, p), 100 + noise(i + 8) * 50, { turn: T * 1.6 + i, sx: Math.cos(T * 3 + i) }); }
    stars.forEach((_, i) => { const up = i % 2, u = spring((t - i * .025) / .26); chip(i, 130 + i * 191, (up ? lerp(-200, 128, u) : lerp(1100, 778, u)) + hop(song(T), 34, i * .5), 160, { turn: Math.sin(T * 7 + i) * .14 }); });
    const k = lerp(1.7, 1, spring(t / .24)) + .012 * Math.sin(T * 8), w = 1180 * k; put(PICS.logo, 800 - w / 2, 440 - w * .29, w, w * .5625); X.restore(); flash(t, .18);
  }

  if (win) return win({ X, q, B, IN, stars, PICS, put, camera, shake, hop, flash, chip, shade, word, burst, pick, prop, drops, fan, dim, stage, tower, rain, bolt, heads, confetti });
  const SCENES = [[0, loo], [1.4, free], [S, stampede], [S + 14.62 - FROM, climb], [TITLE, title]];
  return (T) => { X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = NIGHT; X.fillRect(0, 0, W, H); SCENES.findLast(([a]) => T >= a - 1e-6)[1](T); wash("rgb(16,66,48)", (T - LEN + .5) / .45); };
}
