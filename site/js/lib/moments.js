// The big right and wrong answer moments (Kevin 2026-12-25: "make them dynamic, fun, dramatic, exciting, visual"): short films over
// the whole screen, starring the chips of whoever got it right or wrong. Five of each. fx.js deals them out.
// Each one is { id, word, T, pics, sound, make(k) -> draw(t) }: a picture painted from the time alone, on a 1600 x 900 stage, so it
// looks the same at any speed. The sets and props are 3D renders (tools/moments/props.py -> site/brand/moments/).
// To see or film one: tools/moments/film.mjs.
import { svgPic } from "./film.js";
import { playerChipSvg } from "./chips.js";

const W = 1600, H = 900, TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const rnd = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const between = (n, a, b) => a + rnd(n) * (b - a);
const PARTY = ["#ffcf3d", "#ff4fa0", "#35d8ff", "#7a5cff", "#4be08a", "#ff7a3a", "#fff3c9"];

/* ---------- pictures ---------- */
const DIR = "/brand/moments/", PICS = {};
const pic = (n) => (PICS[n] ||= new Promise((done) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}).then(() => done(i)) : done(i)); i.onerror = () => { delete PICS[n]; done(null); }; i.src = `${DIR}${n}.webp`; }));
const CAST = new Map();
/** A player's chip as a picture: 432 x 450, the chip itself 300 wide with its middle at 216, 249; the rest is room for the hats. */
function chipPic(p) {
  const key = `${p.color || "--p4"}|${p.icon}`;
  if (!CAST.has(key)) {
    if (CAST.size > 24) CAST.clear();
    const t = document.createElement("template"); t.innerHTML = playerChipSvg(p.color || "--p4", p.icon);
    t.content.firstElementChild.setAttribute("viewBox", "-22 -33 144 150");
    CAST.set(key, svgPic(t.innerHTML, 432, 450).catch(() => null));
  }
  return CAST.get(key);
}
/** Fetch a moment's pictures, and drop the ones neither it nor the other one waiting needs (a TV hasn't much memory). */
export async function ready(m, keep = []) {
  const want = new Set([...m.pics, ...keep.flatMap((x) => x.pics)]);
  for (const n of Object.keys(PICS)) if (!want.has(n)) delete PICS[n];
  document.fonts?.load("80px 'Montserrat Black'").catch(() => {});
  const list = await Promise.all(m.pics.map(pic));
  if (list.some((i) => !i)) return null;
  return Object.fromEntries(m.pics.map((n, i) => [n, list[i]]));
}

/* ---------- the paintbox every moment gets ---------- */
function paintbox(X, P, won, lost) {
  const k = { X, P, won, lost, all: [...won, ...lost] };
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1, a = 1 } = {}) => { if (a <= 0) return; X.save(); X.translate(x, y); if (turn) X.rotate(turn); if (sx !== 1 || sy !== 1) X.scale(sx, sy); if (a < 1) X.globalAlpha *= a; fn(); X.restore(); };
  k.at = at;
  /** A prop, w wide, with the point (ax, ay) of its picture (0 to 1) at x, y. */
  k.prop = (n, x, y, w, { ax = .5, ay = .5, ...o } = {}) => { const i = typeof n === "string" ? P[n] : n, h = w * i.height / i.width; at(x, y, () => X.drawImage(i, -w * ax, -h * ay, w, h), o); };
  /** A chip d wide, its middle at x, y. */
  k.chip = (c, x, y, d, o = {}) => at(x, y, () => X.drawImage(o.pic || c.pic, -d * .72, -d * .83, d * 1.44, d * 1.5), o);
  /** The set, seen by a camera: middle at x, y, zoomed in. It has 160 spare at the sides and 90 above and below. */
  k.set = (n) => X.drawImage(P[n], -160, -90, 1920, 1080);
  k.camera = (x, y, zoom) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); };
  k.shake = (t, much = 26, len = .55) => { if (t >= 0 && t < len) { const q = much * (1 - t / len) ** 2; X.translate(Math.sin(t * 83) * q, Math.cos(t * 97) * q); } };
  k.flash = (t, len = .25, colour = "255,255,255") => { if (t >= 0 && t < len) { X.fillStyle = `rgba(${colour},${.95 * (1 - t / len)})`; X.fillRect(-W, -H, W * 3, H * 3); } };
  k.dim = (a, c = "10,4,30") => { if (a > 0) { X.fillStyle = `rgba(${c},${a})`; X.fillRect(-W, -H, W * 3, H * 3); } };
  k.glow = (x, y, r, colour, a = 1) => { if (a <= 0 || r <= 0) return; const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${colour},${a})`); g.addColorStop(.4, `rgba(${colour},${a * .4})`); g.addColorStop(1, `rgba(${colour},0)`); X.save(); X.globalCompositeOperation = "lighter"; X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); X.restore(); };
  k.shade = (x, y, w, a = .45) => { X.fillStyle = `rgba(10,4,20,${a})`; X.beginPath(); X.ellipse(x, y, w / 2, w * .11, 0, 0, TAU); X.fill(); };
  /** Turning rays of light from a point. */
  k.rays = (x, y, t, colour, a, n = 14) => { if (a <= 0) return; at(x, y, () => { X.globalCompositeOperation = "lighter"; X.fillStyle = colour; X.rotate(t * .4); X.beginPath(); for (let i = 0; i < n; i++) { const q = i * TAU / n; X.moveTo(0, 0); X.lineTo(Math.cos(q) * 1700, Math.sin(q) * 1700); X.lineTo(Math.cos(q + .19) * 1700, Math.sin(q + .19) * 1700); } X.fill(); }, { a }); };
  /** The ring of air a big hit throws out. */
  k.ring = (x, y, t, colour = "255,255,255", size = 1100) => { if (t < 0 || t > .6) return; const q = easeOut(t / .6); X.strokeStyle = `rgba(${colour},${.8 * (1 - q)})`; X.lineWidth = 46 * (1 - q) + 2; X.beginPath(); X.ellipse(x, y, size * q, size * q * .8, 0, 0, TAU); X.stroke(); };
  /** Speed lines rushing in from the edges. */
  k.lines = (x, y, t, a, colour = "#fff", n = 34) => { if (a <= 0) return; X.save(); X.globalAlpha *= a; X.fillStyle = colour; X.beginPath(); const f = Math.floor(t * 24); for (let i = 0; i < n; i++) { const q = (i + rnd(i + f * 7)) / n * TAU, r = between(i * 3 + f, 420, 720), c = Math.cos(q), s = Math.sin(q), w = between(i + f * 3, 5, 17); X.moveTo(x + c * r * 1.3, y + s * r * .8); X.lineTo(x + c * 1500 - s * w, y + s * 1500 + c * w); X.lineTo(x + c * 1500 + s * w, y + s * 1500 - c * w); } X.fill(); X.restore(); };
  /** Bits thrown out of a point. names: props to pick from. up: how much of the throw goes upwards. */
  k.debris = (names, n, x, y, t, { power = 1100, up = 500, g = 1900, size = [40, 90], seed = 1, spread = 60, grow = 0 } = {}) => {
    if (t < 0) return;
    for (let i = 0; i < n; i++) {
      const s = seed * 97 + i * 5, q = rnd(s) * TAU, v = power * (.25 + .75 * rnd(s + 1)), dr = (1 - Math.exp(-1.5 * t)) / 1.5, px = x + Math.cos(q) * (spread + v * dr), py = y + Math.sin(q) * (spread * .5 + v * dr * .8) - up * (.4 + rnd(s + 3)) * dr * 1.6 + g * t * t * .5;
      if (py > H + 260 || px < -300 || px > W + 300) continue;
      k.prop(names[i % names.length], px, py, between(s + 2, ...size) * (1 + grow * t * rnd(s + 4)), { turn: q + t * between(s + 4, -13, 13) });
    }
  };
  /** Smoke or fire boiling out of a point. */
  k.puffs = (names, n, x, y, t, { life = 1.3, r = 320, from = 90, to = 420, seed = 1, rise = 90, a = 1, flat = .75 } = {}) => {
    if (t < 0 || t > life * 1.35) return;
    for (let i = 0; i < n; i++) {
      const s = seed * 61 + i * 7, u = clamp((t - rnd(s) * life * .22) / life); if (u <= 0 || u >= 1) continue;
      const q = rnd(s + 1) * TAU, o = r * (.2 + .8 * rnd(s + 2)) * easeOut(u);
      k.prop(names[i % names.length], x + Math.cos(q) * o, y + Math.sin(q) * o * flat - rise * u * u * (1 + rnd(s + 3)), lerp(from, to, easeOut(u)) * between(s + 4, .7, 1.2), { turn: q + u * between(s + 5, -1, 1), a: a * Math.min(1, u * 9) * (1 - u) ** .8 });
    }
  };
  k.confetti = (t, n = 150, seed = 1) => {
    if (t < 0) return;
    for (let i = 0; i < n; i++) {
      const s = seed * 31 + i * 4, l = i % 2, q = (l ? -118 : -62) + between(s, -24, 24), v = between(s + 1, 1100, 2500), tt = t - rnd(s + 2) * .15; if (tt < 0) continue;
      const dr = (1 - Math.exp(-1.7 * tt)) / 1.7, x = (l ? W + 20 : -20) + Math.cos(q * Math.PI / 180) * v * dr, y = H + 20 + Math.sin(q * Math.PI / 180) * v * dr + 380 * tt * tt; if (y > H + 30) continue;
      X.save(); X.translate(x + Math.sin(tt * 5 + i) * 14, y); X.rotate(i + tt * between(s + 3, -9, 9)); X.scale(1, Math.cos(tt * 11 + i)); X.fillStyle = PARTY[i % 7]; X.fillRect(-11, -7, 22, 14); X.restore();
    }
  };
  /** One firework. */
  k.burst = (x, y, t, r, c1, c2, seed = 1) => {
    if (t < 0 || t > 1.5) return;
    k.glow(x, y, r * 1.3, "255,240,210", .8 * (1 - t / .3)); X.save(); X.globalCompositeOperation = "lighter"; X.lineCap = "round"; const e = 1 - Math.exp(-3.4 * t), e0 = 1 - Math.exp(-3.4 * Math.max(0, t - .09)), a = clamp(1.35 - t);
    for (const [c, m] of [[c1, 0], [c2, 1]]) { X.strokeStyle = c; X.globalAlpha = a; X.lineWidth = 5.5 * a + 1; X.beginPath(); for (let i = m; i < 64; i += 2) { const q = i / 64 * TAU + rnd(seed) * 6, v = r * (.55 + .45 * rnd(seed + i)), g = 95 * t * t; X.moveTo(x + Math.cos(q) * v * e0, y + Math.sin(q) * v * e0 + g * .85); X.lineTo(x + Math.cos(q) * v * e, y + Math.sin(q) * v * e + g); } X.stroke(); } X.restore();
  };
  /** Birds, or stars, going round a dizzy head. */
  k.dizzy = (x, y, d, t) => { for (let i = 0; i < 4; i++) { const q = t * 6 + i * TAU / 4, f = Math.sin(q); at(x + Math.cos(q) * d * .62, y - d * .5 + f * d * .13, () => { X.fillStyle = "#ffd83d"; X.strokeStyle = "#5a2a00"; X.lineWidth = 3; X.beginPath(); for (let j = 0; j < 10; j++) { const r = d * (j % 2 ? .05 : .115), z = j * Math.PI / 5 - Math.PI / 2; X.lineTo(Math.cos(z) * r, Math.sin(z) * r); } X.closePath(); X.stroke(); X.fill(); }, { a: f > -.35 ? 1 : .55, turn: Math.sin(t * 5 + i) * .4 }); } };
  /** The big word. It slams in at `from`, solid enough to stub a toe on. */
  k.word = (text, x, y, size, t, { good = true, wide = 1380, turn = -.045 } = {}) => {
    if (t < 0) return;
    X.save(); X.font = `${size}px "Montserrat Black"`; const len = X.measureText(text).width * 1.06; if (len > wide) size *= wide / len;
    const q = t < .16 ? lerp(3.2, .93, (t / .16) ** 1.6) : 1 + .07 * Math.exp(-(t - .16) * 9) * -Math.cos((t - .16) * 30);
    X.translate(x, y); X.rotate(turn); X.transform(q, 0, -.12 * q, q, 0, 0); X.font = `${size}px "Montserrat Black"`; X.textAlign = "center"; X.textBaseline = "middle"; X.lineJoin = "round";
    const deep = size * .13, side = good ? ["#7a3a00", "#b8640a"] : ["#3d0310", "#7d0a1c"];
    X.lineWidth = size * .2; X.strokeStyle = "rgba(16,6,28,.92)"; X.strokeText(text, 0, deep); X.strokeText(text, 0, 0);
    for (let i = 5; i > 0; i--) { X.fillStyle = X.strokeStyle = i > 3 ? side[0] : side[1]; X.lineWidth = size * .05; X.strokeText(text, 0, deep * i / 5); X.fillText(text, 0, deep * i / 5); }
    const g = X.createLinearGradient(0, -size * .42, 0, size * .42); (good ? [[0, "#fffbe0"], [.42, "#ffd84a"], [.52, "#ffab1a"], [1, "#ffe07a"]] : [[0, "#ffe2dc"], [.42, "#ff6a5c"], [.52, "#e3182c"], [1, "#ff7a5a"]]).forEach((s) => g.addColorStop(...s));
    X.lineWidth = size * .045; X.strokeStyle = good ? "#fffdf0" : "#ffe9e4"; X.strokeText(text, 0, 0); X.fillStyle = g; X.fillText(text, 0, 0);
    X.restore();
  };
  /** Who it was, on a small plate under the word. */
  k.plate = (text, x, y, t) => { if (!text || t < 0) return; X.save(); X.globalAlpha = clamp(t / .15); let s = 34; X.font = `800 ${s}px "Open Sans", Arial, sans-serif`; const w0 = X.measureText(text).width; if (w0 > 1180) { s *= 1180 / w0; X.font = `800 ${s}px "Open Sans", Arial, sans-serif`; } const w = Math.min(w0, 1180) + 64; X.translate(x, y + (1 - spring(t / .25)) * 40); X.fillStyle = "rgba(16,6,28,.88)"; X.beginPath(); X.roundRect(-w / 2, -32, w, 64, 32); X.fill(); X.textAlign = "center"; X.textBaseline = "middle"; X.fillStyle = "#fff"; X.fillText(text, 0, 2); X.restore(); };
  /** Where n chips stand in a row: calls fn(chip, x, d, i). */
  k.row = (list, fn, { mid = W / 2, max = 230, wide = 1300, gap = 1.14 } = {}) => { const n = list.length, d = Math.min(max, wide / (n * gap)); list.forEach((c, i) => fn(c, mid + (i - (n - 1) / 2) * d * gap, d, i)); };
  /** A chip recoloured once: soot or whatever fn paints over it. */
  k.painted = (c, name, fn) => (c[name] ||= (() => { const s = document.createElement("canvas"); s.width = 432; s.height = 450; const x = s.getContext("2d"); x.drawImage(c.pic, 0, 0); fn(x); return s; })());
  return k;
}
/** Height (0 to 1) of something dropped in at t = 0 that bounces twice and stays down. */
const bounce = (t, len = .45) => { t /= len; if (t < 1) return 1 - t * t; t -= 1; if (t < .7) return .3 * (1 - ((t - .35) / .35) ** 2); t -= .7; return t < .4 ? .08 * (1 - ((t - .2) / .2) ** 2) : 0; };

/* ======================= RIGHT ======================= */
export const RIGHT = [
  { id: "blastoff", word: "Blast off!", T: 3.5, pics: ["pad", "rocket", "puff0", "puff1", "puff2", "fire0", "fire1"], sound: [["m-rocket"], ["fireworks", 1.75], ["applause", 1.9, .8]],
    make(k) { // each winner in a porthole; whoever missed it is stood too close
      const { X, won, lost } = k, n = won.length, gap = Math.min(270, 1240 / n), w = Math.min(312, gap * 1.42), h = w / .56, GO = .55, UP = 1.62;
      const stars = Array.from({ length: 130 }, (_, i) => [rnd(i) * 1960 - 180, rnd(i + 500) * 2600, between(i + 900, 1.2, 3.8)]);
      return (t) => {
        const f = Math.max(0, t - GO), fall = 1500 * ease(f / 1.05) * (f > 0) + 60 * f; // how far the ground has dropped away
        const sky = clamp(fall / 1500), g = X.createLinearGradient(0, -80, 0, H + 80), mix = (a, b) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], sky))).join()})`;
        g.addColorStop(0, mix([38, 20, 96], [14, 8, 58])); g.addColorStop(.62, mix([196, 62, 132], [58, 26, 128])); g.addColorStop(1, mix([255, 150, 84], [120, 40, 150]));
        k.shake(t, 14, GO); k.shake(t - GO, 26, 1); k.shake(t - UP, 30, .5);
        X.fillStyle = g; X.fillRect(-300, -200, W + 600, H + 400);
        X.fillStyle = "#fff"; for (const [x, y, r] of stars) { const yy = (y + fall * .9) % 2600 - 800; if (yy < -10 || yy > H) continue; X.globalAlpha = .25 + .75 * sky; X.fillRect(x, yy, r, r + (t < UP ? Math.min(90, fall * .06 * r * (f < 1 ? f : 0)) : 0)); } X.globalAlpha = 1;
        if (fall < 1150) { X.save(); X.translate(0, fall); k.set("pad"); X.restore(); }
        const rise = -Math.sin(clamp(f / 1.1) * Math.PI) * 110, base = lerp(748, 858, ease((t - 1.1) / .6)), rx = (i) => W / 2 + (i - (n - 1) / 2) * gap;
        k.puffs(["puff0", "puff1", "puff2"], 46, W / 2, 760 + fall, t - .12, { life: 1.6, r: 900, from: 150, to: 520, flat: .2, rise: 60 });
        lost.forEach((c, i) => { const s = i % 2 ? 1 : -1, b = clamp((t - GO + .1) / .8), y = 742 + fall; if (y < H + 200) k.chip(c, W / 2 + s * (470 + (i >> 1) * 105 + b * b * 900), y - 60 - Math.sin(b * 2.6) * 260, 130, { turn: s * b * 11 }); });
        for (let i = 0; i < n; i++) {
          const x = rx(i) + Math.sin(t * 31 + i * 2) * (t < GO ? 3 : 1.5), y = base + rise + (i % 2 ? 16 : -10) * sky + Math.sin(t * 4 + i) * 10 * sky, lit = clamp((t - .1) / .25), fl = (t < UP ? 1 : .55) * lit * (f > 0 ? 1 : .55), nozzle = y - h * .068;
          if (lit > 0) { k.glow(x, nozzle + 70, 300 * fl, "255,150,50", .75); X.save(); X.globalCompositeOperation = "lighter"; for (let j = 0; j < 3; j++) { const L = w * (1.5 - j * .4) * fl * (1 + .16 * Math.sin(t * 63 + j * 2 + i)), b = w * (.17 - j * .04); X.fillStyle = ["rgba(255,90,20,.75)", "rgba(255,180,50,.85)", "rgba(255,250,220,.95)"][j]; X.beginPath(); X.moveTo(x - b, nozzle); X.quadraticCurveTo(x - b * 1.5, nozzle + L * .45, x + Math.sin(t * 40 + j) * 6, nozzle + L); X.quadraticCurveTo(x + b * 1.5, nozzle + L * .45, x + b, nozzle); X.fill(); } X.restore(); }
          k.prop("rocket", x, y, w, { ay: 1, turn: Math.sin(t * 5 + i) * .025 * sky });
          const cy = y - h * .485; X.save(); X.beginPath(); X.rect(x - w, cy - w, w * 2, w * 1.4); X.clip(); k.chip(won[i], x, cy, w * .325); X.restore();
        }
        if (t > UP) for (let i = 0; i < 9; i++) k.burst(130 + ((i * 577) % 1340), 130 + rnd(i + 3) * 400, t - UP - i * .16 + .1, between(i, 230, 400), PARTY[i % 7], PARTY[(i + 3) % 7], i + 2);
        k.lines(W / 2, H * .4, t, .5 * clamp(f / .3) * clamp((UP - t) / .3));
        k.flash(t - UP, .3, "255,236,190");
      };
    }, at: 1.62, y: 150 },

  { id: "strike", word: "Strike!", T: 3.3, pics: ["alley", "pin", "splinter"], sound: [["roulette", 0, 1.1], ["m-strike", .66], ["applause", 1.35, .8]],
    make(k) { // the winners are the bowling balls. Whoever missed it is standing with the pins
      const { X, won, lost } = k, HIT = .92, U = 42, pins = [];
      for (let r = 3; r >= 0; r--) for (let i = 0; i <= r; i++) pins.push({ x: 800 + (i - r / 2) * 52, y: 468 - r * 7, r });
      lost.forEach((c, i) => pins.push({ x: 800 + (i - (lost.length - 1) / 2) * 46, y: 474, c, r: -1 }));
      return (t) => {
        const T = t < HIT ? t : HIT + (t - HIT < .3 ? (t - HIT) * .35 : t - HIT - .195), a = T - HIT; // the hit in slow motion
        const z = t < HIT ? lerp(1, 1.75, ease(t / HIT) ** 1.5) : lerp(1.75, 1.04, easeOut((t - HIT - .25) / .55));
        X.save(); k.shake(t - HIT, 34, .7); k.camera(800, lerp(450, 430, clamp((z - 1) / .7)), z); k.set("alley");
        k.glow(800, 420, 420, "255,120,200", .35);
        if (a < 0) { for (const p of pins) p.c ? k.chip(p.c, p.x, p.y - 26 + Math.sin(t * 40) * 1.5, 52) : k.prop("pin", p.x, p.y, 46, { ay: .952 }); }
        won.forEach((c, i) => { // rolling up the lane
          const u = clamp((t - i * .05) / (HIT + .02)); if (t > HIT + .02 + i * .05) return;
          const far = 1 / lerp(1 / 5.4, 1, u ** .8), side = (i - (won.length - 1) / 2) * 62; k.shade(800 + side * far, 452 + 13 * far + 42 * far, 90 * far, .4); k.chip(c, 800 + side * far, 440 + 13 * far, 88 * far, { turn: u * 21 });
        });
        if (a >= 0) {
          k.rays(800, 430, t, "#ffd6f0", .3 * clamp(1 - a)); k.ring(800, 430, a * 1.4);
          pins.forEach((p, i) => { // everything flies, some of it straight at you
            const q = -Math.PI / 2 + between(i + 3, -1.25, 1.25), v = between(i + 40, 500, 1050), s = 1 + a * between(i + 9, 1.2, 6.5), x = p.x + Math.cos(q) * v * a * (1 + a), y = p.y - 70 + Math.sin(q) * v * a + 1150 * a * a; if (y > 1200) return;
            const o = { turn: a * between(i + 70, -15, 15) }; p.c ? k.chip(p.c, x, y, 54 * s, o) : k.prop("pin", x, y, 46 * s, o);
          });
          k.debris(["splinter"], 14, 800, 430, a, { size: [16, 44], power: 900 });
        }
        X.restore();
        k.lines(800, 440, t, .55 * clamp((t - .35) / .3) * clamp((HIT + .05 - t) / .1)); k.flash(t - HIT, .22);
        const b = t - HIT - .62; if (b > 0) { k.confetti(b, 170); k.row(won, (c, x, d, i) => { const tt = b - i * .05; if (tt < 0) return; k.shade(x, 838, d * (1 - .4 * bounce(tt)), .4); k.chip(c, x, 838 - d / 2 - bounce(tt) * 760, d, { turn: Math.sin(tt * 7) * .12 * clamp(1.4 - tt) }); }, { max: 250 }); }
      };
    }, at: 1.28, y: 300 },

  { id: "slamdunk", word: "Slam dunk!", T: 3.3, pics: ["arena", "hoop", "board"], sound: [["boing", .12], ["m-dunk", .82], ["applause", 1.3, 1]],
    make(k) { // over the rim and through the glass. Whoever missed it was sitting on top of the board
      const { X, won, lost } = k, HIT = 1.02, BX = 800, BY = 400, BW = 690, u = BW / 5.5, RY = BY + 1.22 * u, HW = u * 2.5, d = u * 1.42;
      const shards = Array.from({ length: 64 }, (_, i) => { const x = BX + between(i, -2.35, 2.35) * u, y = BY + between(i + 90, -1.4, 1.4) * u; return { x, y, r: between(i + 200, 22, 74), vx: (x - BX) * between(i + 5, 1.2, 3.4), vy: between(i + 7, -620, 120), g: between(i + 11, 1.3, 7) }; });
      const hoop = (front) => { X.save(); X.beginPath(); X.rect(BX - HW, front ? RY : RY - HW, HW * 2, HW * 2); X.clip(); k.prop("hoop", BX, RY, HW, { ay: .232 }); X.restore(); };
      return (t) => {
        const hold = t > .62 && t < HIT ? 1 : 0, a = t - HIT, z = t < HIT ? lerp(1, 1.42, ease((t - .1) / .8)) : lerp(1.42, 1, easeOut((a - .3) / .5));
        X.save(); k.shake(a, 36, .7); k.camera(800, lerp(450, 420, (z - 1) / .42), z); k.set("arena");
        for (let i = 0; i < 26; i++) { const p = (t * 2.3 + rnd(i) * 5) % 5; if (p < .12) k.glow(rnd(i + 40 + Math.floor(t)) * 1600, 340 + rnd(i + 80) * 330, 90, "255,255,255", 1 - p / .12); } // cameras going off
        for (const [x, s] of [[80, 1], [1520, -1]]) { const g = X.createLinearGradient(x, -80, 800, 420); g.addColorStop(0, "rgba(255,240,210,.5)"); g.addColorStop(1, "rgba(255,240,210,0)"); X.save(); X.globalCompositeOperation = "lighter"; X.fillStyle = g; X.beginPath(); X.moveTo(x - 16, -90); X.lineTo(x + 16, -90); X.lineTo(800 + 260, 620); X.lineTo(800 - 260, 620); X.fill(); X.restore(); }
        if (a < 0) { X.fillStyle = "rgba(190,215,255,.2)"; X.fillRect(BX - 2.5 * u, BY - 1.6 * u, 5 * u, 3.2 * u); X.fillStyle = "rgba(255,255,255,.14)"; X.beginPath(); X.moveTo(BX - 1.7 * u, BY - 1.6 * u); X.lineTo(BX - .7 * u, BY - 1.6 * u); X.lineTo(BX - 1.5 * u, BY + 1.6 * u); X.lineTo(BX - 2.5 * u, BY + 1.6 * u); X.fill(); }
        const bend = a > 0 ? Math.sin(a * 34) * .05 * Math.exp(-a * 4) : 0;
        X.save(); X.translate(BX, BY); X.rotate(bend); X.translate(-BX, -BY); k.prop("board", BX, BY, BW);
        hoop(false);
        won.forEach((c, i) => { // up, up, hang there... down
          const tt = t - i * .13 - .1; if (tt < 0) return; const up = .55, top = RY - 300;
          if (tt < up) { const q = easeOut(tt / up); k.chip(c, lerp(230 - i * 40, BX, tt / up), lerp(1050, top, q), lerp(d * 1.5, d, q), { turn: -TAU * (1 - q) }); }
          else if (tt < up + .27) k.chip(c, BX, top - Math.sin((tt - up) / .27 * Math.PI) * 26, d * 1.02, { sy: 1 + (tt - up) * .25 });
          else { const f = tt - up - .27, y = top + 4200 * f + 2600 * f * f; if (y < H + 300) k.chip(c, BX, y, d, { sy: 1.14, sx: .93 }); }
        });
        hoop(true); X.restore();
        lost.forEach((c, i) => { const x = BX + (i - (lost.length - 1) / 2) * 118, y = BY - 1.68 * u - 50, f = Math.max(0, a), s = x < BX ? -1 : 1; k.chip(c, x + (x - BX + s * 60) * f * 2.2, y - 760 * f + 1700 * f * f, 112, { turn: s * f * 9 }); });
        if (a >= 0) { X.save(); for (const [i, p] of shards.entries()) { const s = 1 + a * p.g, x = p.x + p.vx * a, y = p.y + p.vy * a + 1300 * a * a; if (y > H + 200) continue; X.save(); X.translate(x, y); X.rotate(i + a * between(i, -9, 9)); X.scale(s, s * Math.cos(a * 8 + i)); X.fillStyle = i % 3 ? "rgba(190,220,255,.5)" : "rgba(255,255,255,.8)"; X.strokeStyle = "rgba(255,255,255,.9)"; X.lineWidth = 1.5; X.beginPath(); X.moveTo(0, -p.r * .6); X.lineTo(p.r * .5, p.r * .3); X.lineTo(-p.r * .45, p.r * .4); X.closePath(); X.fill(); X.stroke(); X.restore(); } X.restore(); k.ring(BX, RY, a, "255,200,120"); }
        X.restore();
        k.lines(BX, 330, t, .5 * hold); k.flash(a, .2);
        const b = a - .55; if (b > 0) { k.confetti(b, 150, 3); k.row(won, (c, x, dd, i) => { const tt = b - i * .05; if (tt < 0) return; k.shade(x, 846, dd * (1 - .4 * bounce(tt)), .45); k.chip(c, x, 846 - dd / 2 - bounce(tt) * 700, dd); }, { max: 240 }); }
      };
    }, at: 1.4, y: 230 },

  { id: "vault", word: "Jackpot!", T: 3.6, pics: ["vault", ...Array.from({ length: 10 }, (_, i) => "door" + i), "coin0", "coin1", "coin2", "coin3"], sound: [["m-vault", .22], ["coins", .75, 1.6], ["jackpot", 1.15, .9]],
    make(k) { // the vault bursts and the winners ride out on the gold. Whoever missed it is standing behind the door
      const { X, won, lost } = k, HIT = .52, CO = ["coin0", "coin1", "coin2", "coin3"];
      const spin = (i, x, y, s, t) => { const f = Math.floor(t * 14 + i) % 8, m = f > 4; k.prop(CO[m ? 8 - f : f % 4], x, y, s, { sx: m ? -1 : 1, turn: i }); };
      const heap = Array.from({ length: 210 }, (_, i) => { const x = rnd(i) * 1760 - 80; return [x, rnd(i + 300) ** 1.3, between(i + 600, 74, 118), i]; }).sort((a, b) => b[1] - a[1]);
      return (t) => {
        const a = t - HIT, z = t < HIT ? lerp(1.35, 1.5, t / HIT) : lerp(1.5, 1.06, easeOut(a / .5));
        X.save(); k.shake(t - .06, 9, .5); k.shake(a, 38, .9); k.camera(800, 450, z); k.set("vault");
        const open = clamp(a / .42), fr = Math.round(9 * (1 - (1 - open) ** 2));
        if (a > 0) { k.glow(800, 450, 900, "255,190,60", .8 * clamp(a / .1)); k.rays(800, 450, t * 1.4, "#ffd76a", .34, 16); }
        lost.forEach((c, i) => { const y = 640 - (i % 4) * 118, x = 372 - Math.floor(i / 4) * 124, q = clamp((a - .2) / .08); k.chip(c, x - q * 60, y, 122, { sx: lerp(1, .2, q), sy: lerp(1, 1.16, q) }); });
        X.save(); if (a < 0) { X.translate(800, 450); X.rotate(Math.sin(t * 90) * .008); X.scale(1 + .03 * Math.sin(t * 60) * (t / HIT), 1 + .03 * Math.sin(t * 60) * (t / HIT)); X.translate(-800, -450); } k.set("door" + (a < 0 ? 0 : fr)); X.restore();
        X.restore();
        if (a > .04) for (let i = 0; i < 150; i++) { // gold, straight at you
          const s0 = a - .05 - rnd(i) * 1.7; if (s0 < 0 || s0 > 1) continue; const q = rnd(i + 200) * TAU, u = s0 / 1, r = 110 + 1250 * u * u + 260 * u; spin(i, 800 + Math.cos(q) * r, 450 + Math.sin(q) * r * .75 + 420 * u * u - 190 * u, 26 + 190 * u * u + 40 * u, t);
        }
        const rise = ease((a - .25) / 1.1) * 290; if (rise > 0) for (const [x, dp, s, i] of heap) { const y = H + 70 - rise + dp * -10 + dp * 330 + Math.sin(x * .004 + 1) * 30 + (rise < 289 ? Math.sin(t * 20 + i) * 5 : 0); if (y < H + 60) k.prop(CO[i % 4], x, y, s, { turn: i, sy: .75 }); }
        k.row(won, (c, x, d, i) => { const u = easeOut((a - .12 - i * .05) / .6); if (u <= 0) return; k.chip(c, lerp(800, x, u), lerp(450, 640, u) - Math.sin(u * Math.PI) * 190 + Math.sin(t * 5 + i) * 9 * u, lerp(40, d, u), { turn: (1 - u) * 9 + Math.sin(t * 4 + i) * .1 }); }, { max: 270 });
        if (rise > 0) for (const [x, dp, s, i] of heap) if (dp > .45) k.prop(CO[i % 4], x + 40, H + 130 - rise + dp * 150, s, { turn: i + 2, sy: .75 });
        k.flash(a, .3, "255,232,160");
      };
    }, at: .98, y: 210 },

  { id: "smash", word: "Smashed it!", T: 3.2, pics: ["wall", "hole", "brick0", "brick1", "puff0", "puff1", "puff2"], sound: [["drum", 0, .5], ["m-smash", .8], ["applause", 1.15, 1]],
    make(k) { // thump, thump... straight through a brick wall. Whoever missed it was leaning on it
      const { X, won, lost } = k, HIT = .86, thumps = [.18, .5];
      return (t) => {
        const a = t - HIT, z = lerp(1, 1.12, clamp(t / HIT)); X.save(); for (const h of thumps) k.shake(t - h, 16, .25); k.shake(a, 44, .8); k.camera(800, 450, a < 0 ? z : lerp(1.12, 1.03, easeOut(a / .5)));
        k.set(a < 0 ? "wall" : "hole");
        if (a < 0) for (const h of thumps) if (t > h) { const s = h === .5 ? 1.7 : 1; X.strokeStyle = "rgba(30,8,8,.8)"; X.lineWidth = 6 * s; X.lineJoin = "round"; X.beginPath(); for (let i = 0; i < 9; i++) { let q = i / 9 * TAU + h, x = 800, y = 450; X.moveTo(x, y); for (let j = 0; j < 4; j++) { q += between(i * 9 + j, -.6, .6); x += Math.cos(q) * 48 * s; y += Math.sin(q) * 38 * s; X.lineTo(x, y); } } X.stroke(); k.puffs(["puff0", "puff1"], 7, 800, 450, t - h, { life: .5, r: 170 * s, from: 40, to: 130 }); }
        if (a >= 0) { k.glow(800, 430, 760, "255,190,110", .5); k.rays(800, 440, t, "#ffe0a8", .3); }
        X.restore();
        lost.forEach((c, i) => { const s = i % 2 ? 1 : -1, x = 800 + s * (330 + (i >> 1) * 140), f = Math.max(0, a); k.chip(c, x + s * f * 1100, 690 - 560 * f + 1500 * f * f, 132 * (1 + f), { turn: s * f * 10 }); });
        k.puffs(["puff0", "puff1", "puff2"], 30, 800, 470, a, { life: 1.3, r: 720, from: 140, to: 480, a: .8 });
        k.row(won, (c, x, d, i) => { const u = easeOut((a - i * .04) / .5); if (u <= 0) return; const pop = Math.sin(clamp((a - i * .04) / .5) * Math.PI); k.chip(c, lerp(800, x, u), lerp(430, 640, u) - pop * 130, lerp(120, d, u) * (1 + pop * .35), { turn: Math.sin(a * 8) * .1 * clamp(1 - a) }); }, { max: 290 });
        k.debris(["brick0", "brick1"], 46, 800, 440, a, { power: 1900, up: 520, size: [60, 130], grow: 3.2, spread: 210 });
        k.flash(a, .2); k.confetti(a - .3, 120, 5);
      };
    }, at: 1.08, y: 215 },
];

/* ======================= WRONG ======================= */
const soot = (x) => { x.globalCompositeOperation = "source-atop"; x.fillStyle = "rgba(14,10,12,.86)"; x.fillRect(0, 0, 432, 450); for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(${i % 2 ? "70,60,60" : "0,0,0"},.4)`; x.beginPath(); x.arc(rnd(i) * 432, rnd(i + 50) * 450, between(i, 8, 40), 0, TAU); x.fill(); } };
export const WRONG = [
  { id: "piano", word: "B flat!", T: 3.4, pics: ["street", "piano", "wreckpiano", "key", "splinter", "puff0", "puff1", "puff2"], sound: [["incoming", 0, .8], ["m-piano", .84]],
    make(k) { const { X, lost } = k, HIT = .84, F = 720; // the pavement
      return (t) => {
        const a = t - HIT, z = t < HIT ? lerp(1, 1.13, ease(t / HIT)) : lerp(1.13, 1.02, easeOut((a - .1) / .5)), wide = lost.length > 3 ? 1.35 : 1;
        X.save(); k.shake(a, 46, .8); k.camera(800, 470, z); k.set("street");
        k.shade(800, F + 6, lerp(120, 860, clamp(t / HIT)) * wide, lerp(.1, .62, clamp(t / HIT)));
        const squash = clamp(a / .05), out = clamp((a - .55) / .3);
        k.row(lost, (c, x, d, i) => { // flat as a pancake, then pop!
          const wob = a < 0 ? Math.sin(t * 34 + i) * clamp((t - .25) * 8) * 5 : 0, flat = a > .05 ? spring(out) : 1, sy = a < 0 ? 1 : lerp(.12, 1, flat), y = F - d / 2 * sy - Math.sin(out * Math.PI) * 170;
          if (a < 0 || out <= 0) k.chip(c, x + wob, y, d, { sy: lerp(1, .12, squash), sx: lerp(1, 1.35, squash) });
        }, { max: 200, wide: 1050 });
        if (a < 0) k.prop("piano", 800 + Math.sin(t * 6) * 16, lerp(-560, F - 235, (t / HIT) ** 2.1), 900 * wide, { turn: lerp(-.32, .1, t / HIT), ay: .52 });
        else {
          k.prop("wreckpiano", 800, F + 54, 940 * wide * lerp(1.12, 1, easeOut(a / .15)), { ay: .82, sy: lerp(.7, 1, spring(a / .25)) });
          k.puffs(["puff0", "puff1", "puff2"], 32, 800, F - 20, a, { life: 1.4, r: 860, from: 130, to: 430, flat: .3, a: .85 }); k.ring(800, F - 60, a, "255,240,220");
          k.row(lost, (c, x, d, i) => { const o = clamp((a - .55 - i * .06) / .35); if (o <= 0) return; const y = F - 175 - Math.sin(o * Math.PI) * 190 + (1 - o) * 130; k.chip(c, x, y, d, { turn: Math.sin(a * 6 + i) * .16, sy: lerp(.4, 1, spring(o)) }); if (o >= 1) k.dizzy(x, y - d * .12, d, t); }, { max: 200, wide: 1050 });
          k.debris(["key", "splinter", "key"], 40, 800, F - 160, a, { power: 1250, up: 1000, size: [24, 50], grow: 1.1, spread: 170 });
        }
        X.restore(); k.lines(800, 520, t, .4 * clamp((t - .3) / .3) * (a < 0)); k.flash(a, .16);
      };
    }, at: 1.06, y: 190 },

  { id: "wreckingball", word: "Wrecked!", T: 3.3, pics: ["wall", "hole", "ball", "brick0", "brick1", "puff0", "puff1", "puff2"], sound: [["m-wreck", 0], ["incoming", 1.15, .5], ["climb", 2.2, 2]],
    make(k) { const { X, lost } = k, HIT = .95; // in it swings, and out through the wall they go
      return (t) => {
        const a = t - HIT, z = a < 0 ? 1 : lerp(1.16, 1, easeOut(a / .5)); X.save(); k.shake(a, 46, .8); k.camera(800, 450, z); k.set(a < 0 ? "wall" : "hole"); if (a >= 0) k.rays(800, 440, t, "#ffd0b0", .16);
        k.row(lost, (c, x, d, i) => {
          if (a < 0) { const look = clamp((t - .5) / .1); k.shade(x, 612, d, .3); k.chip(c, x + Math.sin(t * 36 + i) * 5 * look, 600 - d / 2 - Math.abs(Math.sin(t * 5 + i)) * 16 * (1 - look), d); return; }
          const u = clamp((a - i * .03) / 1.15), q = easeOut(u), gx = 800 + between(i + 3, -230, 230) * (lost.length > 1), gy = 255 + between(i + 8, -40, 60); if (u < 1) k.chip(c, lerp(x, gx, q), lerp(500, gy, q) - Math.sin(u * Math.PI) * 70, lerp(d, 5, q), { turn: u * 24 });
          else { const s = a - i * .03 - 1.15, g = Math.sin(clamp(s / .4) * Math.PI); if (g > 0) { k.glow(gx, gy, 130 * g, "255,255,255", 1); X.fillStyle = "#fff"; k.at(gx, gy, () => { X.beginPath(); for (let j = 0; j < 8; j++) { const r = j % 2 ? 6 : 62 * g; X.lineTo(Math.cos(j * Math.PI / 4) * r, Math.sin(j * Math.PI / 4) * r); } X.fill(); }, { turn: s * 3 }); } } // a last little twinkle
        }, { max: 220, wide: 1080 });
        X.restore();
        k.puffs(["puff0", "puff1", "puff2"], 28, 800, 470, a, { life: 1.3, r: 760, from: 150, to: 460, a: .75 }); k.debris(["brick0", "brick1"], 44, 800, 450, a, { power: 1700, up: 480, size: [56, 120], grow: 2.6, spread: 200, seed: 3 });
        const sw = a < 0 ? lerp(-1.02, 0, clamp((t - .12) / (HIT - .12)) ** 1.9) : -.62 * Math.sin(clamp(a / 1.05) * Math.PI / 2) * 1.6 + 0, L = 1120, s = lerp(1.5, 1, clamp(t / HIT)); // a swing on a long chain, hung well above the screen
        if (a < 1) k.prop("ball", 800 + Math.sin(sw) * L, 470 - L + Math.cos(sw) * L, 430 * (a < 0 ? s : 1 + a * .7), { ay: .871, turn: -sw });
        k.lines(800, 450, t, .4 * (a < 0) * clamp((t - .5) / .3)); k.flash(a, .2);
      };
    }, at: 1.16, y: 205 },

  { id: "pie", word: "Creamed!", T: 3.3, pics: ["curtain", "pie", "splat"], sound: [["drum", 0, .35], ["m-pie", .55], ["m-pie", .67, .7], ["m-pie", .79, .6], ["m-pie", 1.32, 1.2], ["awww", 1.7, .8]],
    make(k) { const { X, lost } = k, F = 735, LAST = 1.34; // one each... and one for you
      return (t) => {
        X.save(); k.shake(t - .57, 14, .3); k.shake(t - LAST, 34, .6); k.camera(800, 480, 1 + .06 * ease(t / 1.2)); k.set("curtain");
        k.row(lost, (c, x, d, i) => {
          const hit = .57 + (i % 3) * .12 + Math.floor(i / 3) * .05, a = t - hit, s = i % 2 ? 1 : -1, kick = a > 0 ? Math.exp(-a * 5) : 0;
          k.glow(x, F - d * .4, d * 1.5, "255,220,170", .35); k.shade(x, F, d, .5); const y = F - d / 2 - (a < 0 ? Math.abs(Math.sin(t * 9 + i)) * 14 : 0), turn = s * kick * .5;
          k.chip(c, x + s * kick * 40, y, d, { turn });
          if (a < 0) { const u = clamp((t - hit + .42) / .42); if (u > 0) k.prop("pie", lerp(x - s * 900, x, u), lerp(300, y, u) - Math.sin(u * Math.PI) * 210, lerp(430, d * 1.15, u), { turn: s * (1 - u) * 5 + u * 1.3 * s }); }
          else { const g = spring(a / .14), sl = Math.max(0, a - .5) * 16; k.prop("splat", x + s * kick * 40, y + sl, d * 1.5 * g, { turn: i * 1.9 + turn }); if (a > .32 && !(a > 1.1 && a < 1.2)) { X.fillStyle = "#1b1216"; const o = spring((a - .32) / .15); for (const e of [-1, 1]) { X.beginPath(); X.arc(x + e * d * .13, y - d * .03, d * .05 * o, 0, TAU); X.fill(); } } }
        }, { max: 250, wide: 1250 });
        X.restore();
        const b = t - LAST, u = clamp((t - LAST + .4) / .4); if (b < 0 && u > 0) k.prop("pie", 800, lerp(640, 440, u) - Math.sin(u * Math.PI) * 150, 120 + 1500 * u ** 3, { turn: u * 5 });
        if (b >= 0) { const g = lerp(.55, 1, easeOut(b / .12)), sl = Math.max(0, b - .25) ** 1.6 * 230; k.prop("splat", 800, 470 + sl, 2050 * g, { turn: .7 }); k.prop("splat", 260, 210 + sl * 1.3, 620 * g, { turn: 2 }); k.prop("splat", 1390, 640 + sl * .8, 700 * g, { turn: 4 }); }
        k.flash(b, .12, "255,246,230");
      };
    }, at: 1.5, y: 430 },

  { id: "kaboom", word: "Kaboom!", T: 3.5, pics: ["desert", "tnt", "fire0", "fire1", "fire2", "puff0", "puff1", "puff2", "splinter"], sound: [["burn", 0, .9], ["m-kaboom", 1.04], ["boom", 1.06, .6]],
    make(k) { const { X, lost } = k, HIT = 1.06, F = 730; // a nice cosy sit round the dynamite
      const DW = 300, DH = DW * 760 / 480, tip = [800 + .62 / 2.7 * DW, F - DH * .815];
      return (t) => {
        const a = t - HIT; X.save(); k.shake(a, 60, 1); k.camera(800, a < 0 ? 520 : 480, a < 0 ? lerp(1.02, 1.3, ease(t / HIT)) : lerp(1.3, 1.02, easeOut(a / .4))); k.set("desert");
        const place = (fn) => { const n = lost.length, d = n > 6 ? 116 : n > 4 ? 148 : 200; lost.forEach((c, i) => { const s = i % 2 ? 1 : -1, r = i >> 1; fn(c, n === 1 ? 800 - 250 : 800 + s * ((n > 6 ? 195 : 225) + r * d * 1.02), d, i, n === 1 ? -1 : s); }); };
        if (a < 0) {
          k.shade(800, F, 260, .5); place((c, x, d, i, s) => { const sc = clamp((t - .4) / .15); k.shade(x, F + 4, d, .45); k.chip(c, x + Math.sin(t * 44 + i) * 6 * sc, F - d / 2 + 4, d, { turn: -s * .1 }); });
          k.prop("tnt", 800, F + 8, DW * (1 + .05 * Math.sin(t * t * 30) * clamp(t)), { ay: .865 });
          const b = t / HIT, fx = lerp(tip[0], 798, b ** 1.5), fy = lerp(tip[1], F - DH * .555, b); k.glow(fx, fy, 130 + 30 * Math.sin(t * 90), "255,200,90", 1); X.save(); X.globalCompositeOperation = "lighter"; X.strokeStyle = "#ffe9a8"; X.lineWidth = 3.5; X.beginPath(); for (let i = 0; i < 18; i++) { const q = rnd(i + Math.floor(t * 30) * 19) * TAU, r = between(i * 3 + Math.floor(t * 30), 18, 74); X.moveTo(fx + Math.cos(q) * r * .3, fy + Math.sin(q) * r * .3); X.lineTo(fx + Math.cos(q) * r, fy + Math.sin(q) * r); } X.stroke(); X.restore();
        } else {
          X.fillStyle = "rgba(20,8,10,.6)"; X.beginPath(); X.ellipse(800, F, 430, 56, 0, 0, TAU); X.fill();
          place((c, x, d, i, s) => { const up = clamp((a - .02) / .85), y = F - d / 2 + 4 - Math.sin(up * Math.PI) * 620, o = { turn: s * (up < 1 ? up * TAU * 2 : 0) + (up >= 1 ? Math.sin(a * 5 + i) * .05 : 0), pic: k.painted(c, "soot", soot) }; k.shade(x, F + 4, d * (1 - .5 * Math.sin(up * Math.PI)), .4); k.chip(c, x, y, d, o);
            if (up >= 1) { const bl = (a + i * .13) % .9; X.fillStyle = "#fff"; if (bl > .1) for (const e of [-1, 1]) { X.beginPath(); X.arc(x + e * d * .12, y - d * .04, d * .062, 0, TAU); X.fill(); X.fillStyle = "#111"; X.beginPath(); X.arc(x + e * d * .12, y - d * .035, d * .024, 0, TAU); X.fill(); X.fillStyle = "#fff"; } for (let j = 0; j < 3; j++) { const u = (a * .8 + j / 3) % 1; k.prop("puff" + j, x + Math.sin(u * 5 + j) * 16, y - d * .5 - u * 150, d * (.25 + u * .45), { a: .7 * (1 - u) }); } } });
          k.puffs(["puff0", "puff1", "puff2"], 34, 800, F - 190, a - .12, { life: 1.55, r: 640, from: 240, to: 560, rise: 330, a: .85 });
          k.glow(800, F - 200, 1100, "255,150,40", clamp(1 - a * 1.6)); k.puffs(["fire0", "fire1", "fire2"], 34, 800, F - 190, a, { life: .8, r: 540, from: 260, to: 620, rise: 190, seed: 4 });
          k.debris(["splinter"], 22, 800, F - 150, a, { power: 1700, up: 700, size: [30, 90], grow: 2 }); k.ring(800, F - 170, a, "255,240,200", 1500);
        }
        X.restore(); k.flash(a, .34, "255,250,225");
      };
    }, at: 1.42, y: 200 },

  { id: "flushed", word: "Flushed!", T: 3.5, pics: ["loo", "swirl"], sound: [["m-flush", 0], ["splash", .02, .6], ["m-glug", 2.42, 1]],
    make(k) { const { X, lost } = k, CX = 800, CY = 452, GONE = 2.15, EL = 1.1; // round and round and round
      return (t) => {
        const pull = clamp(t / GONE), z = lerp(1.02, 1.5, ease(pull)) - .42 * ease((t - 2.3) / .4); X.save(); k.shake(t - .05, 12, .3); X.translate(W / 2, H / 2); X.scale(z, z); X.rotate(Math.sin(t * 2) * .02); X.translate(-CX, -CY);
        const high = lerp(262, 152, ease((t - .25) / (GONE - .3))), R = Math.max(high, t > 2.55 ? lerp(152, 178, ease((t - 2.55) / .5)) : 0), sp = 7 * t + 9 * t * t * clamp(2.3 - t, 0, 1);
        // the water sits under the set, which has a round hole in it, and climbs the bowl when it's full
        X.fillStyle = "#1f8fb8"; X.beginPath(); X.ellipse(CX, CY, 150, 160, 0, 0, TAU); X.fill(); const water = (r) => k.at(CX, CY, () => { X.beginPath(); X.ellipse(0, 0, r, r * EL, 0, 0, TAU); X.clip(); X.scale(1, EL); X.rotate(-sp); X.drawImage(k.P.swirl, -r * 1.02, -r * 1.02, r * 2.04, r * 2.04); });
        k.set("loo"); X.save(); X.beginPath(); X.ellipse(CX, CY, 268, 300, 0, 0, TAU); X.clip(); water(R); X.strokeStyle = "rgba(255,255,255,.75)"; X.lineWidth = 7; X.beginPath(); X.ellipse(CX, CY, R, R * EL, 0, 0, TAU); X.stroke();
        const hole = 46 * clamp((t - .4) / .8) * clamp((2.75 - t) / .3); if (hole > 0) { const g = X.createRadialGradient(CX, CY, 0, CX, CY, hole * 1.6); g.addColorStop(0, "rgba(4,24,40,1)"); g.addColorStop(.6, "rgba(6,50,80,.85)"); g.addColorStop(1, "rgba(6,60,90,0)"); X.fillStyle = g; X.fillRect(CX - 90, CY - 90, 180, 180); } X.restore();
        lost.forEach((c, i) => { // dropped in from above, then round the bend
          const n = lost.length, d0 = clamp((t - i * .03) / .22), u = clamp((t - .22 - i * .06) / (GONE - .3)), q = i / n * TAU + sp * .9 + u * 5, r = (n === 1 ? 120 : 165) * (1 - u ** 1.7), d = Math.min(190, 430 / Math.sqrt(n)) * lerp(1, .12, u ** 2.2) * lerp(2.6, 1, d0); if (u >= 1) return;
          k.chip(c, CX + Math.cos(q) * r, CY + Math.sin(q) * r * EL, d, { turn: q * 1.5 + 2, a: d0 });
        });
        for (let i = 0; i < 26; i++) { const s = t - .14 - rnd(i) * .1; if (s < 0 || s > .7) continue; const q = rnd(i + 30) * TAU, v = between(i, 260, 900); X.fillStyle = "rgba(190,235,255,.9)"; X.beginPath(); X.arc(CX + Math.cos(q) * (90 + v * s), CY + Math.sin(q) * (90 + v * s), between(i + 5, 6, 19) * (1 - s / .7), 0, TAU); X.fill(); }
        const b = t - 2.45; if (b > 0) for (let i = 0; i < 3; i++) { const u = clamp((b - i * .13) / .42); if (u > 0 && u < 1) { X.strokeStyle = `rgba(255,255,255,${1 - u})`; X.fillStyle = `rgba(220,245,255,${.6 * (1 - u)})`; X.lineWidth = 5; X.beginPath(); X.arc(CX + between(i, -34, 34), CY + between(i + 4, -20, 20), 16 + 52 * u, 0, TAU); X.fill(); X.stroke(); } }
        X.restore();
      };
    }, at: 1.5, y: 700 },
];

/** Get a moment going. Returns paint(t, ctx): the whole picture t seconds in, on a canvas of any wide shape. */
export async function stageOf(m, X, { won = [], lost = [], sub = "", word = m.word }, pics) {
  const cast = async (list) => (await Promise.all(list.slice(0, 8).map(async (p) => ({ pic: await chipPic(p) })))).filter((c) => c.pic);
  const good = RIGHT.includes(m), k = paintbox(X, pics, await cast(won), await cast(lost)), draw = m.make(k), text = word.toUpperCase();
  return (t) => {
    const cw = X.canvas.width, ch = X.canvas.height, q = cw / ch >= W / H ? ch / H : Math.max(cw / W, ch / 1080); // wider: more of the sides shows; squarer: more above and below
    X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = "source-over"; X.fillStyle = "#160a26"; X.fillRect(0, 0, cw, ch); X.setTransform(q, 0, 0, q, (cw - W * q) / 2, (ch - H * q) / 2); X.save(); draw(t); X.restore();
    k.word(text, W / 2, m.y, 190, t - m.at, { good }); k.plate(sub, W / 2, m.y + 158, t - m.at - .3);
  };
}
