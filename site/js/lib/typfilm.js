// Take Your Pick's intro film (Kevin 2026-12-25: "Lets do a video up for this one setting the scene for the game"): 32 seconds cut to the
// words of "Up, Up, Up", starring the chips of whoever is playing. lib/film.js plays it.
// Eight acts turn up at a festival, and only one can headline: choose a banner, get it right, climb the tower, and look out for the storm.
// The song runs at 132 beats a minute from .019 s in, so everything below lands on a beat, or on the word being sung.
// TO CHANGE THE FILM: edit the scenes, then film the slow TVs' copy again (tools/fest-climb/film.mjs).
import { castOf, svgPic } from "./film.js";
import { KINDS } from "./typ.js";
import { RUNGS } from "./fest.js";

const W = 1600, H = 900, B = 60 / 132, IN = .019; // laid out like the game's own stage, 1600 x 900
const GOLD = "#ffd23f", INK = "#3a0f4a", NIGHT = "#0c1236";
const FACE = "Shrikhand", TEXT = "Open Sans", NUM = "Anton";
const DIR = "/brand/take-your-pick/", PICS = {}; let loading = null;
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n] = i; done(true); }; i.onerror = () => done(false); i.src = `${DIR}${n}.webp`; });
const logo = () => fetch("/brand/games/take-your-pick.svg").then((r) => r.text()).then((s) => svgPic(s, 1280, 720)).then((c) => { PICS.logo = c; return true; }).catch(() => false);

export const PICK_FILM = {
  label: "Take Your Pick intro film", song: "upupup", length: 32.3, video: DIR + "film/intro.mp4", busy: 20.5,
  /** Fetch everything the film needs, while people are still in the lobby. */
  load: () => (loading ||= Promise.all([...["field", "field-storm", "tower", "tower-storm", "rig5", "pick", "film/sue"].map(pic), logo(),
    Promise.all([`100px ${FACE}`, `800 40px "${TEXT}"`, `60px ${NUM}`].map((f) => document.fonts?.load(f))).catch(() => null)])
    .then((l) => { const ok = l.slice(0, 8).every(Boolean); if (!ok) loading = null; return ok; })),
  make: async (ctx, players) => director(ctx, await castOf(players), Math.floor(Math.random() * Math.min(8, players.length))),
};

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };

/** draw(T) for one cast. winner = the star of the story (always somebody who is playing). */
export function director(X, stars, winner) {
  const q = X.canvas.width / W, loser = winner ? 0 : 1; // the loser is the one the lightning gets
  const rest = [...stars.keys()].filter((i) => i !== winner);

  /* ---------- the props ---------- */
  const put = (img, ...a) => X.drawImage(img, ...a);
  const camera = (x, y, zoom) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); };
  const shake = (t, much = 14) => { if (t >= 0 && t < .4) { const k = much * (1 - t / .4); X.translate(Math.sin(t * 95) * k, Math.cos(t * 80) * k); } };
  const hop = (T, high = 10, off = 0) => -Math.abs(Math.sin(((T - IN) / B + off) * Math.PI)) * high; // on the beat
  const wash = (colour, a) => { if (a > 0) { X.save(); X.globalAlpha = clamp(a); X.fillStyle = colour; X.fillRect(-W, -H, W * 3, H * 3); X.restore(); } };
  const flash = (t, len = .22, much = .95) => { if (t >= 0 && t < len) wash("#fff", much * (1 - t / len)); };
  /** One of the stars. x, y = the middle of the chip, d = how wide it is. */
  function chip(i, x, y, d, { sx = 1, sy = 1, turn = 0 } = {}) {
    X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); put(stars[i].chip, -d * .72, -d * .83, d * 1.44, d * 1.5); X.restore();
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
  function label(text, x, y, size, fill = "#fff", align = "center", wide = 0) {
    X.font = `800 ${size}px "${TEXT}"`; const len = wide && X.measureText(text).width; if (len > wide) X.font = `800 ${size * wide / len}px "${TEXT}"`;
    X.textAlign = align; X.textBaseline = "middle"; X.fillStyle = fill; X.fillText(text, x, y);
  }
  function rays(x, y, T, colour = "#fff", a = .14) {
    X.save(); X.globalAlpha = a; X.fillStyle = colour; X.translate(x, y); X.rotate(T * .35);
    for (let k = 0; k < 14; k++) { X.rotate(Math.PI / 7); X.beginPath(); X.moveTo(0, 0); X.lineTo(1500, -130); X.lineTo(1500, 130); X.fill(); }
    X.restore();
  }
  function burst(a, b, T) { const g = X.createRadialGradient(800, 450, 60, 800, 450, 1000); g.addColorStop(0, a); g.addColorStop(1, b); X.fillStyle = g; X.fillRect(-60, -60, W + 120, H + 120); rays(800, 450, T * 1.6, "#fff", .15); }
  /** A guitar pick with its points on it. */
  function pick(x, y, s, { turn = 0, sx = 1, points = "", ink = "#c81f2a" } = {}) {
    X.save(); X.translate(x, y); X.rotate(turn); X.scale(sx, 1); put(PICS.pick, -s / 2, -s / 2, s, s);
    if (points) { X.font = `${s * .34}px ${NUM}`; X.textAlign = "center"; X.textBaseline = "middle"; X.fillStyle = ink; X.fillText(points, 0, -s * .1); } X.restore();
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
    X.fillStyle = "#1d0830"; X.fillRect(0, y + 8, W, 300);
    for (let i = 0; i < 25; i++) { const x = -20 + i * 68 + noise(i) * 26, r = 40 + noise(i + 40) * 12; X.beginPath(); X.arc(x, y + hop(T, 15, i % 2 ? .5 : 0), r, 0, 7); X.fill(); }
  }
  function confetti(t) {
    if (t < 0) return;
    for (let i = 0; i < 80; i++) {
      const y = t * (240 + noise(i) * 200) - noise(i + 7) * 600 - 60, x = noise(i + 3) * W + Math.sin(t * 3 + i) * 34; if (y < -40 || y > H + 30) continue;
      X.save(); X.translate(x, y); X.rotate(t * 4 + i); X.scale(1, Math.sin(t * 7 + i)); X.fillStyle = [...KINDS.map((k) => k.cloth), "#fff", GOLD][i % 7]; X.fillRect(-9, -6, 18, 12); X.restore();
    }
  }
  const FX = (n) => 800 + (n - 2) * 236, TOP = 184; // the five banners hanging from their truss
  /** One banner, unrolling (k 0 to 1) and moving in the breeze. */
  function banner(n, T, k = 1) {
    if (k <= 0) return; const kind = KINDS[n], w = 210, h = 468 * k, x0 = FX(n) - w / 2;
    const sway = Math.sin(T * 2.3 + n * 1.3) * 5, foot = (u) => TOP + h - 34 * (1 - Math.abs(u - .5) * 2) + Math.sin(T * 2.3 + n * 1.3 + u * 5) * 6;
    X.beginPath(); X.moveTo(x0, TOP); X.lineTo(x0 + w, TOP); for (let s = 20; s >= 0; s--) X.lineTo(x0 + w * s / 20 + sway, foot(s / 20)); X.closePath(); X.fillStyle = kind.cloth; X.fill();
    const g = X.createLinearGradient(x0, 0, x0 + w, 30); // the folds: light and shadow drifting across
    for (let s = 0; s <= 12; s++) { const light = Math.sin(T * 2.3 + n * 1.3 + s * .6); g.addColorStop(s / 12, light > 0 ? `rgba(255,255,255,${(light * .15).toFixed(3)})` : `rgba(20,0,40,${(-light * .28).toFixed(3)})`); }
    X.fillStyle = g; X.fill();
    if (k > .6) label(kind.name, FX(n), TOP + 38, 25, "#fff", "center", 184);
    for (let v = 0; v < 4; v++) if (h > 130 + v * 94) pick(FX(n) + Math.sin(T * 2.3 + n * 1.3 + v * .4) * 3, TOP + 106 + v * 94, 92, { points: String((v + 1) * 100), ink: kind.ink });
  }
  const truss = () => put(PICS.rig5, 140, 60, 1320, 680);

  /* ---------- the scenes ---------- */
  const DROP = [.04, .5, .88, 1.84, 2.52]; // Five, big, flags, summer, breeze
  function flags(T) {
    X.save(); camera(800, lerp(430, 450, ease(T / 3.6)), lerp(1.22, 1.02, ease(T / 3.4))); field(); DROP.forEach((at, n) => banner(n, T, spring((T - at) / .34))); truss(); X.restore();
    word("Five kinds of music", 800, 800, 118, { at: 1.84, T, turn: -.02 });
  }
  const LOOK = [[3.68, 0], [4.2, 2], [4.58, 4], [5.44, 1], [5.8, 3], [6.14, 2]]; // the star can't decide
  function choose(T) {
    const [at, n] = LOOK.findLast(([a]) => T >= a - .05) || LOOK[0], prev = LOOK[Math.max(0, LOOK.findIndex(([a]) => a === at) - 1)][1], k = spring((T - at) / .22), eye = lerp(FX(prev), FX(n), k), sure = T > 6.14;
    X.save(); camera(lerp(800, eye, .22), 378, lerp(1.08, 1.16, (T - 3.6) / 3.7)); field(); [0, 1, 2, 3, 4].forEach((b) => banner(b, T)); truss();
    for (let b = 0; b < 5; b++) if (b !== n) { X.fillStyle = "rgba(38,6,48,.58)"; X.fillRect(FX(b) - 118, TOP - 4, 236, 484); }
    X.restore();
    // the others, waiting not very patiently
    if (T > 5.5) [[rest[0], 150, 0], [rest[1], 370, .2], [rest[2], 1230, .1], [rest[3], 1450, .3]].forEach(([i, x, d], m) => { const u = spring((T - 5.5 - d) / .3); if (T > 5.5 + d) chip(i, x, lerp(1060, 770, u) + hop(T, 22, m * .5), 190, { turn: (x < 800 ? 1 : -1) * .16 }); });
    chip(winner, 800 + (eye - 800) * .1, 745 + (sure ? hop(T, 40) : 0), 300, { turn: (eye - 800) / 2300 });
    if (T < 5.4) word("Which one?", 800, 84, 124, { at: 3.68, T, turn: -.03 }); else word("Choose one, please!", 800, 84, 124, { at: 5.44, T, fill: GOLD, turn: .02 });
  }
  // everybody turns up under the tower, then we look all the way up it
  function acts(T) {
    const t = T - 7.29, k = ease((t - 1.62) / .85);
    X.save(); camera(lerp(1186, 1090, k), lerp(610, 262, k), lerp(1.42, 2.15, k)); field(); tower();
    if (t > 2) { const g = X.createRadialGradient(990, 215, 8, 990, 215, 150); g.addColorStop(0, "rgba(255,222,110,.95)"); g.addColorStop(1, "rgba(255,200,60,0)"); X.save(); X.globalAlpha = clamp((t - 2) / .3) * (.8 + .2 * Math.sin(T * 9)); X.fillStyle = g; X.fillRect(840, 65, 300, 300); X.restore(); label("HEADLINER", 991, 247, 20, "#fff"); }
    stars.forEach((_, i) => { const at = i * B / 2, u = t - at; if (u < 0) return; const x = 1186 + (i - 3.5) * 118, y = 826 - 52; shade(x, 828, 100); chip(i, x, y - (u < .3 ? Math.sin(u / .3 * Math.PI) * 70 : 0) + (u > .3 ? hop(T, 14, i % 2 ? .5 : 0) : 0), lerp(20, 88, spring(u / .22))); });
    X.restore();
    if (T < 9.05) word("Eight acts.", 800, 120, 150, { at: 7.29, T, turn: -.02 }); else word("One headliner.", 1060, 760, 140, { at: 9.11, T, fill: GOLD, turn: -.02, wide: 960 });
  }
  function takeIt(T) {
    const t = T - 10.26; X.save(); shake(t, 18); burst("#ff9a4d", "#a3276f", T);
    const u = easeOut(t / .5); for (let i = 0; i < 7; i++) { const a = i * .9 + T * .7, r = lerp(0, 640, u) + 40 * Math.sin(T * 3 + i); pick(800 + Math.cos(a) * r, 450 + Math.sin(a) * r * .62, 130, { turn: T * 2 + i }); }
    pick(800, 470, lerp(200, 900, spring(t / .3)), { sx: t < .4 ? Math.cos(t / .4 * Math.PI * 2) : 1, turn: Math.sin(T * 4) * .05 });
    chip(winner, 800, 330 + hop(T, 26), lerp(120, 330, spring(t / .3)), { turn: Math.sin(T * 6) * .08 });
    word("Take your pick!", 800, 640, 200, { at: 10.3, T, fill: GOLD, turn: -.04 }); X.restore(); flash(t, .16);
  }
  const ANSWERS = ["Tina Turner", "Aretha Franklin", "Diana Ross", "Whitney Houston"], KEYS = ["#1c1a24", "#e0262f", "#1f6fe5", "#18a04a"], RIGHT = 1;
  function question(T) {
    const t = T - 12.04, u = spring(t / .3), mine = T > 13.1, ok = T > 13.655, kind = KINDS[2];
    X.save(); camera(800, 450, 1.08); field(); X.restore(); wash("#2a0a3c", .35);
    X.save(); X.translate(0, lerp(760, 0, u)); X.fillStyle = "rgba(42,10,62,.94)"; X.strokeStyle = "rgba(255,210,150,.5)"; X.lineWidth = 3; X.beginPath(); X.roundRect(480, 130, 1010, 640, 34); X.fill(); X.stroke();
    pick(570, 214, 118, { points: "400", ink: kind.ink, turn: -.1 }); label("Soul & Jazz for 400", 650, 214, 38, GOLD, "left");
    label("Which singer was known", 985, 318, 48); label("as the Queen of Soul?", 985, 380, 48);
    ANSWERS.forEach((text, i) => {
      const x = 520 + (i % 2) * 474, y = i < 2 ? 464 : 604, good = i === RIGHT && ok, my = i === RIGHT && mine;
      X.globalAlpha = ok && !good ? .4 : 1; X.fillStyle = good ? "#1c9c50" : my ? "#fff" : "rgba(255,255,255,.13)"; X.beginPath(); X.roundRect(x, y, 454, 112, 56); X.fill(); X.strokeStyle = good ? "#fff" : "rgba(255,255,255,.4)"; X.stroke();
      // a poker chip for the letter, like the game's
      X.fillStyle = KEYS[i]; X.beginPath(); X.arc(x + 58, y + 56, 40, 0, 7); X.fill(); X.strokeStyle = "#fff"; X.lineWidth = 9; X.setLineDash([13.4, 18]); X.beginPath(); X.arc(x + 58, y + 56, 35, 0, 7); X.stroke(); X.setLineDash([]); X.lineWidth = 3;
      label("ABCD"[i], x + 58, y + 58, 34); label(text, x + 116, y + 57, 36, my && !good ? "#4a1c6e" : "#fff", "left", 310); X.globalAlpha = 1;
    });
    X.restore();
    chip(winner, lerp(-200, 245, u), 500 + (ok ? hop(T, 90) : 0), 280, { turn: ok ? Math.sin(T * 9) * .12 : .08 });
    if (ok) word("+400", 245, 230, 130, { at: 13.655, T, fill: "#8df7b0", turn: -.06 });
  }
  const STEP = [[14.64, 1], [15.12, 2], [15.54, 3], [15.92, 4], [16.36, 5], [16.7, 6], [17.08, 7]]; // up, up, up, to, top, we, go
  const px = (l) => [RUNGS[l][0] - 40, RUNGS[l][1] - 30];
  /** Somebody's place on the tower while the star goes past them: they drop back a rung as they are overtaken. */
  function climb(T) {
    const cam = (l) => px(clamp(l, 0, 7))[1], done = STEP.filter(([a]) => T >= a), n = done.length, at = n ? done[n - 1][0] : 0, k = n ? ease((T - at) / .3) : 0, y = lerp(cam(n - 1), cam(n), k);
    X.save(); camera(1010, clamp(y + 40, 250, 620), 1.5); field(); tower();
    rest.forEach((i, r) => { const l = r + 1, a = STEP[r][0], u = ease((T - a) / .3), [x0, y0] = px(l), [x1, y1] = px(l - 1); chip(i, lerp(x0, x1, u) + (l % 2 ? 0 : 40 * Math.sin(u * Math.PI)), lerp(y0, y1, u) + (u > 0 && u < 1 ? 0 : hop(T, 8, r * .5)), 66, { turn: u > 0 && u < 1 ? Math.sin(u * 9) * .4 : 0 }); });
    { const [x0, y0] = px(Math.max(0, n - 1)), [x1, y1] = px(n), u = clamp((T - at) / .3); chip(winner, lerp(x0, x1, ease(u)), lerp(y0, y1, easeOut(u)) - (n ? Math.sin(u * Math.PI) * 60 : 0), 84, { turn: n ? Math.sin(u * Math.PI) * (n % 2 ? -.35 : .35) : 0 }); }
    X.restore();
    word("Up,", 270, 690, 150, { at: 14.64, T, turn: -.05 }); word("up,", 270, 510, 170, { at: 15.12, T, turn: -.05 }); word("up", 270, 320, 190, { at: 15.54, T, turn: -.05 });
    word("to the top!", 330, 140, 140, { at: 16.1, T, fill: GOLD, turn: -.03, wide: 580 });
  }
  // top of the bill, until the weather turns
  const LAMPS = [996, 1059, 1121, 1244, 1310, 1374];
  function top(T) {
    const t = T - 18.16, dark = ease((T - 21.1) / .5), [x, y] = px(7);
    X.save(); shake(T - 21.84, 16); camera(1040, lerp(290, 250, ease(t / 3)), lerp(1.75, 2, ease(t / 3.4))); field(dark); tower(dark);
    if (dark < 1) { X.save(); X.globalCompositeOperation = "screen"; LAMPS.forEach((lx, i) => { const ly = 142, sway = Math.sin(T * 3.4 + i) * 160, g = X.createLinearGradient(0, ly, 0, 700); g.addColorStop(0, ["#7fe9ff", "#ffe08a", "#ff9ddb"][i % 3]); g.addColorStop(1, "#00000000"); X.globalAlpha = .4 * (1 - dark); X.fillStyle = g; X.beginPath(); X.moveTo(lx - 13, ly); X.lineTo(lx + 13, ly); X.lineTo(lerp(lx, 1000, .5) + sway + 90, 700); X.lineTo(lerp(lx, 1000, .5) + sway - 90, 700); X.fill(); }); X.restore(); }
    chip(rest[6], ...px(6), 66); chip(rest[5], ...px(5), 66); chip(winner, x, y - 8 + (dark ? 0 : hop(T, 34)), 96, { turn: dark ? -.14 * dark : Math.sin(T * 7) * .12 });
    X.restore(); if (!dark) confetti(t); heads(T, lerp(840, 1010, dark)); flash(t, .16); flash(T - 21.84, .3, .8);
    if (T < 21.1) { word("You’re the headliner!", 800, 720, 150, { at: 18.66, T, fill: GOLD, turn: -.03 }); } else word("Uh-oh.", 1150, 690, 170, { at: 21.38, T, turn: .03 });
  }
  function sue(T) {
    const t = T - 22.2, u = spring(t / .3); X.save(); camera(700, 430, 1.1); field(1); X.restore(); bolt(T - 22.75, 1330, 420, 11, 7); flash(T - 22.75, .2, .35);
    put(PICS["film/sue"], 80, lerp(960, 190, u) + hop(T, 14), 720, 720 * PICS["film/sue"].height / PICS["film/sue"].width); rain(T);
    word("Rain’s", 1170, 280, 170, { at: 22.3, T, turn: -.03 }); word("coming", 1170, 450, 170, { at: 22.76, T, turn: -.03 }); word("down!", 1170, 630, 190, { at: 23.2, T, fill: "#9fd0ff", turn: -.03 });
  }
  function flat(T) {
    const t = T - 23.66, s = T - 25.24, sq = s > 0 ? lerp(1, .5, spring(s / .22)) : 1 - .06 * clamp(t / 1.5), wide = s > 0 ? lerp(1, 1.34, spring(s / .22)) : 1, d = 440, base = 740;
    X.save(); shake(s, 20); X.save(); camera(900, 380, 1.5 + t * .05); field(1); X.restore(); X.fillStyle = "rgba(150,190,255,.35)"; X.beginPath(); X.ellipse(800, base + 6, lerp(200, 480, clamp(t / 1.8)), lerp(24, 54, clamp(t / 1.8)), 0, 0, 7); X.fill();
    chip(winner, 800, base - d / 2 * sq, d, { sx: wide, sy: sq, turn: s > 0 ? 0 : Math.sin(T * 14) * .03 });
    X.fillStyle = "#cfe2ff"; for (let i = 0; i < 16; i++) { const p = (noise(i) + T * 1.3) % 1, a = (i / 15 - .5) * 2; X.globalAlpha = 1 - p * .5; X.beginPath(); X.ellipse(800 + a * 250 * wide, base - d * sq * .9 + Math.abs(a) * 120 + p * 330 * sq, 7, 13, 0, 0, 7); X.fill(); } X.globalAlpha = 1;
    if (s > 0 && s < .5) { X.fillStyle = "#cfe2ff"; for (let i = 0; i < 18; i++) { const a = Math.PI * (1 + i / 17), r = 260 + s * 900; X.beginPath(); X.arc(800 + Math.cos(a) * r, base - 20 + Math.sin(a) * r * .5 + s * s * 900, 13 * (1 - s), 0, 7); X.fill(); } }
    X.restore(); rain(T);
    word("And my hair’s gone…", 800, 120, 120, { at: 23.9, T, turn: -.02 }); word("flat.", 800, 300, 190, { at: 25.24, T, fill: "#9fd0ff" });
  }
  // climb for double, or hold on: and what happens to whoever is highest and wrong
  const UPS = [[winner, 3, 4], [loser, 6, 7], [rest.find((i) => i !== loser), 4, 5]];
  function storm(T) {
    const zap = 28.66, z = T - zap, drop = T - 29.02, ups = new Map(UPS.map(([i, a, b]) => [i, [a, b]])), hang = [...stars.keys()].filter((i) => !ups.has(i)), spots = [0, 1, 2];
    const [lx, ly] = px(7), fy = drop > 0 ? Math.min(752, ly + 1100 * drop * drop - 120 * drop) : ly, land = drop > 0 && fy >= 752;
    const close = ease((T - 27.75) / .7), fall = drop > 0 ? ease(drop / .6) : 0;
    X.save(); shake(z, 22); camera(lerp(1010, 1000 - 90 * fall, close), lerp(lerp(385, 260, close), 590, fall), lerp(lerp(1.08, 1.75, close), 1.35, fall)); field(1); tower(1);
    hang.slice(0, 3).forEach((i, m) => chip(i, ...px(spots[m]), 66, { turn: Math.sin(T * 30 + m) * .06 }));
    for (const [i, [a, b]] of ups) {
      const at = 26.38 + (i === loser ? .3 : i === winner ? 0 : .6), u = clamp((T - at) / .32), [x0, y0] = px(a), [x1, y1] = px(b); let x = lerp(x0, x1, ease(u)), y = lerp(y0, y1, easeOut(u)) - Math.sin(u * Math.PI) * 50;
      if (i === loser && z > 0) { if (drop < 0) { X.save(); X.shadowColor = "#dfe9ff"; X.shadowBlur = 60 * q; chip(i, x + Math.sin(T * 110) * 7, y, 78, { turn: Math.sin(T * 90) * .2 }); X.restore(); continue; }
        x = lx - 215 * easeOut(drop / .6); y = fy; shade(x, 790, 110 * clamp(drop / .7)); chip(i, x, land ? 758 : y, 78, { turn: land ? .2 : -drop * 13, sy: land ? .8 : 1, sx: land ? 1.12 : 1 });
        if (land) { const s = drop - .84; X.fillStyle = "#6a3f7c"; if (s < .5) for (let m = 0; m < 14; m++) { const g = Math.PI * (1 + m / 13); X.beginPath(); X.arc(x + Math.cos(g) * (40 + s * 300), 785 + Math.sin(g) * (30 + s * 260) + s * s * 700, 9 * (1 - s), 0, 7); X.fill(); } } continue; }
      chip(i, x, y + (u >= 1 ? hop(T, 6) : 0), i === winner ? 78 : 72);
    }
    bolt(z, lx, ly - 40, 5, 11); X.restore(); rain(T); flash(z, .3);
    if (T < 27.75) { word("Climb for double…", 800, 92, 124, { at: 26.38, T, fill: GOLD, turn: -.02 }); word("or hold on tight.", 800, 780, 120, { at: 27.05, T, turn: .02 }); }
    else if (z < 0) word("Get it wrong, though…", 860, 760, 120, { at: 27.8, T, turn: -.02 }); else if (drop < .75) word("ZAP!", 1130, 660, 260, { at: zap, T, fill: GOLD, turn: -.06 }); else word("Back to the bottom.", 800, 130, 130, { at: 29.77, T, turn: -.02 });
  }
  function title(T) {
    const t = T - 30.4; X.save(); shake(t, 20); burst("#e0509a", "#4b1a78", T);
    for (let i = 0; i < 10; i++) { const p = (noise(i) + t * .35) % 1; pick(noise(i + 5) * W, lerp(-100, 1000, p), 100 + noise(i + 8) * 50, { turn: T * 1.6 + i, sx: Math.cos(T * 3 + i) }); }
    stars.forEach((_, i) => { const up = i % 2, u = spring((t - i * .025) / .26); chip(i, 130 + i * 191, (up ? lerp(-200, 128, u) : lerp(1100, 778, u)) + hop(T, 34, i * .5), 160, { turn: Math.sin(T * 7 + i) * .14 }); });
    const k = lerp(1.7, 1, spring(t / .24)) + .012 * Math.sin(T * 8), w = 1180 * k; put(PICS.logo, 800 - w / 2, 440 - w * .29, w, w * .5625); X.restore(); flash(t, .18);
  }

  const SCENES = [[0, flags], [3.62, choose], [7.27, acts], [10.24, takeIt], [12.04, question], [14.54, climb], [18.16, top], [22.2, sue], [23.66, flat], [26.34, storm], [30.4, title]];
  return (T) => { X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = NIGHT; X.fillRect(0, 0, W, H); SCENES.findLast(([a]) => T >= a - 1e-6)[1](T); };
}
