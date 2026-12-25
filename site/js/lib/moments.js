// The big right and wrong answer moments (Kevin 2026-12-25: "make them dynamic, fun, dramatic, exciting, visual"): short films over
// the whole screen, starring the chips of whoever got it right or wrong. Five of each. fx.js deals them out.
// Each one is { id, word, T, pics, sound, make(k) -> draw(t) }: a picture painted from the time alone, on a 1600 x 900 stage, so it
// looks the same at any speed. The sets and props are 3D renders (tools/moments/props.py -> site/brand/moments/).
// To see or film one: tools/moments/film.mjs.
import { playerChipCanvas } from "./chips.js";

const W = 1600, H = 900, TAU = Math.PI * 2;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const rnd = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const between = (n, a, b) => a + rnd(n) * (b - a);

/* ---------- pictures ---------- */
const DIR = "/brand/moments/", PICS = {};
const pic = (n) => (PICS[n] ||= new Promise((done) => { const i = new Image(); i.onload = () => (i.decode ? i.decode().catch(() => {}).then(() => done(i)) : done(i)); i.onerror = () => { delete PICS[n]; done(null); }; i.src = `${DIR}${n}.webp`; }));
const CAST = new Map();
/** A player's chip as a picture: CW x CH, the chip itself 300 wide with its middle at 228, 306; the rest is room for the hats. */
const CW = 456, CH = 513;
function chipPic(p) {
  const key = `${p.color || "--p4"}|${p.icon}`;
  if (!CAST.has(key)) {
    if (CAST.size > 24) CAST.clear();
    CAST.set(key, playerChipCanvas(p.color || "--p4", p.icon, CW, CH, [-26, -52, 152, 171]).catch(() => null));
  }
  return CAST.get(key);
}
/** Fetch a moment's pictures, and drop the ones neither it nor the other one waiting needs (a TV hasn't much memory). */
export async function ready(m, keep = []) {
  const want = new Set([...m.pics, ...keep.flatMap((x) => x.pics)]);
  for (const n of Object.keys(PICS)) if (!want.has(n)) delete PICS[n];
  { const L = lettersFor(m.id); document.fonts?.load(`${L.weight || 400} 80px ${L.font}`).catch(() => {}); }
  const list = await Promise.all(m.pics.map(pic));
  if (list.some((i) => !i)) return null;
  return Object.fromEntries(m.pics.map((n, i) => [n, list[i]]));
}

/** The lettering of the big word. */
/** Every effect's own lettering, by its id; "right" is for any without one. */
export const LETTERS = {
  right: { font: '"Oleo Script Swash Caps"', size: 1.25, weight: 700, base: .32 },
  blastoff: { font: '"Racing Sans One"', size: 1.15, base: .32 },
  strike: { font: '"Bevan"', size: 1.05, base: .32 },
  slamdunk: { font: '"Racing Sans One"', size: 1.15, base: .32 },
  smash: { font: '"Chango"', base: .32 },
  piano: { font: '"Permanent Marker"', size: 1.15, base: .32 },
  wreckingball: { font: '"Stardos Stencil"', size: 1.2, weight: 700, caps: true },
  pie: { font: '"Chango"', base: .32 },
  kaboom: { font: '"Rubik Dirt"', size: 1.12, base: .32, caps: true },
  flushed: { font: '"Knewave"', size: 1.2, base: .32 },
};
export const lettersFor = (id) => LETTERS[id] || LETTERS.right;
/* ---------- the paintbox every moment gets ---------- */
function paintbox(X, P, won, lost) {
  const k = { X, P, won, lost, all: [...won, ...lost] };
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1, a = 1 } = {}) => { if (a <= 0) return; X.save(); X.translate(x, y); if (turn) X.rotate(turn); if (sx !== 1 || sy !== 1) X.scale(sx, sy); if (a < 1) X.globalAlpha *= a; fn(); X.restore(); };
  k.at = at;
  /** A prop, w wide, with the point (ax, ay) of its picture (0 to 1) at x, y. */
  k.prop = (n, x, y, w, { ax = .5, ay = .5, ...o } = {}) => { const i = typeof n === "string" ? P[n] : n, h = w * i.height / i.width; at(x, y, () => X.drawImage(i, -w * ax, -h * ay, w, h), o); };
  /** A chip d wide, its middle at x, y. */
  k.chip = (c, x, y, d, o = {}) => at(x, y, () => X.drawImage(o.pic || c.pic, -d * .76, -d * 1.02, d * 1.52, d * 1.71), o);
  /** The set, seen by a camera: middle at x, y, zoomed in. It has 160 spare at the sides and 90 above and below. */
  k.set = (n) => X.drawImage(P[n], -160, -90, 1920, 1080);
  k.camera = (x, y, zoom) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); };
  k.shake = (t, much = 26, len = .55) => { if (t >= 0 && t < len) { const q = much * (1 - t / len) ** 2; X.translate(Math.sin(t * 83) * q, Math.cos(t * 97) * q); } };
  k.glow = (x, y, r, colour, a = 1) => { if (a <= 0 || r <= 0) return; const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${colour},${a})`); g.addColorStop(.4, `rgba(${colour},${a * .4})`); g.addColorStop(1, `rgba(${colour},0)`); X.save(); X.globalCompositeOperation = "lighter"; X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); X.restore(); };
  k.shade = (x, y, w, a = .45) => { X.fillStyle = `rgba(0,0,0,${a})`; X.beginPath(); X.ellipse(x, y, w / 2, w * .11, 0, 0, TAU); X.fill(); };
  /** The ring of air a big hit throws out. */
  /** Bits thrown out of a point. names: props to pick from. up: how much of the throw goes upwards. */
  k.debris = (names, n, x, y, t, { power = 1100, up = 500, g = 1900, size = [40, 90], seed = 1, spread = 60, grow = 0 } = {}) => {
    if (t < 0) return;
    for (let i = 0; i < n; i++) {
      const s = seed * 97 + i * 5, q = rnd(s) * TAU, v = power * (.25 + .75 * rnd(s + 1)), dr = (1 - Math.exp(-1.5 * t)) / 1.5, px = x + Math.cos(q) * (spread + v * dr), py = y + Math.sin(q) * (spread * .5 + v * dr * .8) - up * (.4 + rnd(s + 3)) * dr * 1.6 + g * t * t * .5;
      if (py > H + 620 || px < -900 || px > W + 900) continue;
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
  /** Birds, or stars, going round a dizzy head. */
  k.dizzy = (x, y, d, t) => { for (let i = 0; i < 4; i++) { const q = t * 6 + i * TAU / 4, f = Math.sin(q); at(x + Math.cos(q) * d * .62, y - d * .5 + f * d * .13, () => { X.fillStyle = "#ffd83d"; X.strokeStyle = "#5a2a00"; X.lineWidth = 3; X.beginPath(); for (let j = 0; j < 10; j++) { const r = d * (j % 2 ? .05 : .115), z = j * Math.PI / 5 - Math.PI / 2; X.lineTo(Math.cos(z) * r, Math.sin(z) * r); } X.closePath(); X.stroke(); X.fill(); }, { a: f > -.35 ? 1 : .55, turn: Math.sin(t * 5 + i) * .4 }); } };
  /** The big word. It slams in at `from`, solid enough to stub a toe on. */
  k.word = (text, x, y, size, t, { good = true, wide = 1480, face = LETTERS.right } = {}) => {
    if (t < 0) return; const L = face; text = L.caps ? text.toUpperCase() : text; size *= L.size || 1;
    X.save(); X.font = `${L.weight || 400} ${size}px ${L.font}`; const len = X.measureText(text).width; if (len > wide) size *= wide / len;
    const q = t < .16 ? lerp(1.9, .96, (t / .16) ** 1.6) : 1 + .05 * Math.exp(-(t - .16) * 9) * -Math.cos((t - .16) * 30);
    X.translate(x, y); X.rotate(L.turn || 0); X.scale(q, q); X.font = `${L.weight || 400} ${size}px ${L.font}`; X.textAlign = "center"; X.textBaseline = "alphabetic"; X.lineJoin = "round";
    const base = size * (L.base || .35), top = base - size * .68; // as on the Outrank logo: a thick dark edge with a drop below it, and a soft gradient inside
    X.lineWidth = size * .17; X.strokeStyle = "rgba(20,2,8,.9)"; X.strokeText(text, 0, base + size * .06);
    X.lineWidth = size * .15; X.strokeStyle = good ? "#4a0d22" : "#7d0f1f"; X.strokeText(text, 0, base);
    const g = X.createLinearGradient(0, top, 0, base); (good ? [[0, "#fff3c4"], [.5, "#ffd257"], [1, "#d9962a"]] : [[0, "#fffaf0"], [1, "#ffdcae"]]).forEach((s) => g.addColorStop(...s));
    X.fillStyle = g; X.fillText(text, 0, base);
    X.restore();
  };
  /** Who it was, on a small plate under the word. */
  k.plate = (text, x, y, t) => { if (!text || t < 0) return; X.save(); X.globalAlpha = clamp(t / .15); let s = 46; X.font = `800 ${s}px "Open Sans", Arial, sans-serif`; const w0 = X.measureText(text).width; if (w0 > 1180) { s *= 1180 / w0; X.font = `800 ${s}px "Open Sans", Arial, sans-serif`; } const w = Math.min(w0, 1180) + 64; X.translate(x, y + (1 - spring(t / .25)) * 40); X.fillStyle = "rgba(16,6,28,.88)"; X.beginPath(); X.roundRect(-w / 2, -42, w, 84, 42); X.fill(); X.lineWidth = 4; X.strokeStyle = "#d4b07a"; X.stroke(); X.textAlign = "center"; X.textBaseline = "middle"; X.fillStyle = "#fff"; X.fillText(text, 0, 2); X.restore(); };
  /** Where n chips stand in a row: calls fn(chip, x, d, i). */
  k.row = (list, fn, { mid = W / 2, max = 230, wide = 1300, gap = 1.14 } = {}) => { const n = list.length, d = Math.min(max, wide / (n * gap)); list.forEach((c, i) => fn(c, mid + (i - (n - 1) / 2) * d * gap, d, i)); };
  /** A chip recoloured once: soot or whatever fn paints over it. */
  k.painted = (c, name, fn) => (c[name] ||= (() => { const s = document.createElement("canvas"); s.width = CW; s.height = CH; const x = s.getContext("2d"); x.drawImage(c.pic, 0, 0); fn(x); return s; })());
  return k;
}
/** Height (0 to 1) of something dropped in at t = 0 that bounces twice and stays down. */
const bounce = (t, len = .45) => { t /= len; if (t < 1) return 1 - t * t; t -= 1; if (t < .7) return .3 * (1 - ((t - .35) / .35) ** 2); t -= .7; return t < .4 ? .08 * (1 - ((t - .2) / .2) ** 2) : 0; };

/* ======================= RIGHT ======================= */
export const RIGHT = [
  { id: "blastoff", word: "Blast off!", T: 3.5, pics: ["rocket", "puff0", "puff1", "puff2"], sound: [["m-rocket"], ["applause", 1.7, .9]],
    make(k) { // each winner in a porthole; whoever missed it is stood too close
      const { X, won, lost } = k, n = won.length, gap = Math.min(300, 1360 / n), w = Math.min(330, gap * 1.3), h = w / .56, GO = .6, F = 850, OFF = 2.75;
      return (t) => {
        const f = Math.max(0, t - GO), up = 190 * ease(f / .8) + (t > OFF ? 5200 * (t - OFF) ** 2.2 : 0);
        X.save(); k.shake(t, 7, GO); k.shake(t - GO, 16, .7);
        for (let i = 0; i < n; i++) k.shade(W / 2 + (i - (n - 1) / 2) * gap, F, w * (1.1 - Math.min(.5, up / 500)), .45 * clamp(1 - up / 900));
        k.puffs(["puff0", "puff1", "puff2"], 44, W / 2, F - 30, t - .12, { life: 1.9, r: 330 + n * 70, from: 110, to: 330, flat: .22, rise: 70, a: .8 });
        lost.forEach((c, i) => { const s = i % 2 ? 1 : -1, b = clamp((t - GO + .1) / .8), x = W / 2 + s * ((n - 1) / 2 * gap + 260 + (i >> 1) * 130 + b * b * 620); k.shade(x, F, 130 * (1 - b * .5), .4 * (1 - b)); k.chip(c, x, F - 62 - Math.sin(b * 2.6) * 240, 130, { turn: s * b * 11, a: clamp((1 - b) * 5) }); });
        for (let i = 0; i < n; i++) {
          const x = W / 2 + (i - (n - 1) / 2) * gap + Math.sin(t * 31 + i * 2) * (t < GO ? 3 : 1), y = F - up * (1 + .06 * (i % 3)) + (f > .8 ? Math.sin(t * 4 + i) * 9 : 0), lit = clamp((t - .1) / .25), fl = lit * (f > 0 ? (t > OFF ? 1.5 : .85) : .45), nozzle = y - h * .068;
          if (lit > 0) { k.glow(x, nozzle + 50, 190 * fl, "255,150,60", .5); X.save(); X.globalCompositeOperation = "lighter"; for (let j = 0; j < 3; j++) { const L = w * (1.15 - j * .32) * fl * (1 + .16 * Math.sin(t * 63 + j * 2 + i)), b = w * (.15 - j * .04); X.fillStyle = ["rgba(210,80,20,.6)", "rgba(250,170,60,.7)", "rgba(255,246,220,.9)"][j]; X.beginPath(); X.moveTo(x - b, nozzle); X.quadraticCurveTo(x - b * 1.4, nozzle + L * .45, x + Math.sin(t * 40 + j) * 6, nozzle + L); X.quadraticCurveTo(x + b * 1.4, nozzle + L * .45, x + b, nozzle); X.fill(); } X.restore(); }
          k.prop("rocket", x, y, w, { ay: 1, turn: f > .5 ? Math.sin(t * 5 + i) * .025 : 0 });
          const cy = y - h * .485; X.save(); X.beginPath(); X.rect(x - w, cy - w, w * 2, w * 1.4); X.clip(); k.chip(won[i], x, cy, w * .325); X.restore();
        }
        X.restore();
      };
    }, at: 1.45 },

  { id: "strike", word: "Strike!", T: 3.3, pics: ["pin", "splinter"], sound: [["roulette", 0, 1.1], ["m-strike", .66], ["applause", 1.35, .8]],
    make(k) { // the winners are the bowling balls. Whoever missed it is standing with the pins
      const { X, won, lost } = k, HIT = .92, F = 800, PW = 138, D = Math.min(270, 860 / won.length + 60), pins = [];
      for (let r = 3; r >= 0; r--) for (let i = 0; i <= r; i++) pins.push({ x: 860 + (i - r / 2) * 168, y: F - r * 26, r });
      lost.forEach((c, i) => pins.push({ x: 860 + (i - (lost.length - 1) / 2) * 150 + 80, y: F + 16, c }));
      return (t) => {
        const T = t < HIT ? t : HIT + (t - HIT < .3 ? (t - HIT) * .35 : t - HIT - .195), a = T - HIT; // the hit in slow motion
        X.save(); k.shake(t - HIT, 24, .5);
        if (a < 0) for (const p of pins) { k.shade(p.x, p.y, 140, .4); p.c ? k.chip(p.c, p.x, p.y - 72 + Math.sin(t * 40) * 1.5, 144) : k.prop("pin", p.x, p.y + 6, PW, { ay: .97 }); }
        else pins.forEach((p, i) => { // they scatter, tumble and roll away
          const s = p.x + 40 < 860 ? -.35 : 1, vx = s * between(i + 3, 160, 1500), vy = between(i + 40, 500, 1500), y = p.y - 110 - vy * a + 2300 * a * a, x = p.x + vx * a, down = y > F + 40, o = { turn: a * between(i + 70, -12, 12), a: clamp(2.2 - a * 1.7) };
          if (down) return; k.shade(x, F, 100 * clamp(1 - (F - y) / 900), .3 * clamp(1 - (F - y) / 900)); p.c ? k.chip(p.c, x, y, 144, o) : k.prop("pin", x, y, PW, o);
        });
        won.forEach((c, i) => { // rolling in along the felt, then a bounce into line
          const run = 1500, x0 = 660 - i * D * .72, u = clamp(t / HIT), d = D, n = won.length, x1 = W / 2 + (i - (n - 1) / 2) * Math.min(D * 1.24, 1380 / n);
          if (a < 0) { const x = x0 - run * (1 - u ** 1.25); k.shade(x, F + 34, d, .45); k.chip(c, x, F + 34 - d / 2, d, { turn: (x - x0) / (d / 2) }); return; }
          const q = clamp((a - .02 * i) / .75), x = lerp(x0, x1, easeOut(q)), h = Math.sin(q * Math.PI) * 330 + (q >= 1 ? bounce(a - .02 * i - .75 + .45, .45) * 90 : 0), y = F + 34 - h; k.shade(x, F + 34, d * (1 - h / 900), .42); k.chip(c, x, y - d / 2, d, { turn: (1 - q) * -9 });
        });
        if (a >= 0) k.debris(["splinter"], 8, 830, F - 120, a, { size: [16, 36], power: 700 });
        X.restore();
      };
    }, at: 1.28 },

  { id: "slamdunk", word: "Slam dunk!", T: 3.3, pics: ["hoop", "board"], sound: [["boing", .12], ["m-dunk", .82], ["applause", 1.3, 1]],
    make(k) { // over the rim and through the glass. Whoever missed it was sitting on top of the board
      const { X, won, lost } = k, HIT = 1.02, BX = 800, BY = 400, BW = 690, u = BW / 5.5, RY = BY + 1.22 * u, HW = u * 2.5, d = u * 1.42;
      const shards = Array.from({ length: 64 }, (_, i) => { const x = BX + between(i, -2.35, 2.35) * u, y = BY + between(i + 90, -1.4, 1.4) * u; return { x, y, r: between(i + 200, 22, 74), vx: (x - BX) * between(i + 5, 1.2, 3.4), vy: between(i + 7, -620, 120), g: between(i + 11, .2, 1.4) }; });
      const hoop = (front) => { X.save(); X.beginPath(); X.rect(BX - HW, front ? RY : RY - HW, HW * 2, HW * 2); X.clip(); k.prop("hoop", BX, RY, HW, { ay: .232 }); X.restore(); };
      return (t) => {
        const a = t - HIT, z = t < HIT ? lerp(1, 1.42, ease((t - .1) / .8)) : lerp(1.42, 1, easeOut((a - .3) / .5));
        X.save(); k.shake(a, 36, .7); k.camera(800, 450, lerp(1, z, .35)); k.shade(BX, 880, BW * 1.1, .3 * clamp(1 - a * 2));
        if (a < 0) { X.fillStyle = "rgba(222,232,228,.14)"; X.fillRect(BX - 2.5 * u, BY - 1.6 * u, 5 * u, 3.2 * u); X.fillStyle = "rgba(255,255,255,.14)"; X.beginPath(); X.moveTo(BX - 1.7 * u, BY - 1.6 * u); X.lineTo(BX - .7 * u, BY - 1.6 * u); X.lineTo(BX - 1.5 * u, BY + 1.6 * u); X.lineTo(BX - 2.5 * u, BY + 1.6 * u); X.fill(); }
        const bend = a > 0 ? Math.sin(a * 34) * .05 * Math.exp(-a * 4) : 0;
        X.save(); X.translate(BX, BY); X.rotate(bend); X.translate(-BX, -BY); k.prop("board", BX, BY, BW);
        hoop(false);
        won.forEach((c, i) => { // up, up, hang there... down
          const tt = t - i * .13 - .1; if (tt < 0) return; const up = .55, top = RY - 300;
          if (tt < up) { const q = easeOut(tt / up); k.chip(c, lerp(230 - i * 40, BX, tt / up), lerp(1360, top, q), lerp(d * 1.5, d, q), { turn: -TAU * (1 - q) }); }
          else if (tt < up + .27) k.chip(c, BX, top - Math.sin((tt - up) / .27 * Math.PI) * 26, d * 1.02, { sy: 1 + (tt - up) * .25 });
          else { const f = tt - up - .27, y = top + 4200 * f + 2600 * f * f; if (y < H + 300) k.chip(c, BX, y, d, { sy: 1.14, sx: .93 }); }
        });
        hoop(true); X.restore();
        lost.forEach((c, i) => { const x = BX + (i - (lost.length - 1) / 2) * 118, y = BY - 1.68 * u - 50, f = Math.max(0, a), s = x < BX ? -1 : 1; k.chip(c, x + (x - BX + s * 60) * f * 2.2, y - 760 * f + 1700 * f * f, 112, { turn: s * f * 9 }); });
        if (a >= 0) { X.save(); for (const [i, p] of shards.entries()) { const s = 1 + a * p.g, x = p.x + p.vx * a, y = p.y + p.vy * a + 1300 * a * a; if (y > H + 420) continue; X.save(); X.translate(x, y); X.rotate(i + a * between(i, -9, 9)); X.scale(s, s * Math.cos(a * 8 + i)); X.fillStyle = i % 3 ? "rgba(214,230,226,.34)" : "rgba(244,250,248,.62)"; X.strokeStyle = "rgba(255,255,255,.9)"; X.lineWidth = 1.5; X.beginPath(); X.moveTo(0, -p.r * .6); X.lineTo(p.r * .5, p.r * .3); X.lineTo(-p.r * .45, p.r * .4); X.closePath(); X.fill(); X.stroke(); X.restore(); } X.restore(); }
        X.restore();
        const b = a - .55; if (b > 0) { k.row(won, (c, x, dd, i) => { const tt = b - i * .05; if (tt < 0) return; k.shade(x, 846, dd * (1 - .4 * bounce(tt)), .45); k.chip(c, x, 846 - dd / 2 - bounce(tt) * 700, dd); }, { max: 240 }); }
      };
    }, at: 1.4 },

  { id: "vault", word: "Jackpot!", T: 3.6, pics: ["vault", ...Array.from({ length: 10 }, (_, i) => "door" + i), "coin0", "coin1", "coin2", "coin3"], sound: [["m-vault", .22], ["coins", .75, 1.6], ["jackpot", 1.15, .9]],
    make(k) { // the vault bursts and the winners ride out on the gold. Whoever missed it is standing behind the door
      const { X, won, lost } = k, HIT = .52, CO = ["coin0", "coin1", "coin2", "coin3"];
      const spin = (i, x, y, s, t) => { const f = Math.floor(t * 14 + i) % 8, m = f > 4; k.prop(CO[m ? 8 - f : f % 4], x, y, s, { sx: m ? -1 : 1, turn: i }); };
      const heap = Array.from({ length: 230 }, (_, i) => { const x = (rnd(i) + rnd(i + 900) - 1) * 860, tall = 210 * (1 - (x / 880) ** 2), v = rnd(i + 300) ** 1.4; return { x: 800 + x, y: 878 - tall * v + (1 - v) * 34, s: between(i + 600, 70, 98), at: .06 + (1 - v) * .5 + rnd(i + 77) * .55, i, front: v < .32 }; }).sort((a, b) => a.y - b.y);
      return (t) => {
        const a = t - HIT, z = t < HIT ? lerp(1, 1.06, t / HIT) : lerp(1.06, .98, easeOut(a / .5));
        X.save(); k.shake(t - .06, 5, .5); k.shake(a, 24, .7); k.shade(800, 846, 700, .5); k.camera(800, 450, z); k.set("vault");
        const open = clamp(a / .42), fr = Math.round(9 * (1 - (1 - open) ** 2));
        lost.forEach((c, i) => { const y = 640 - (i % 4) * 118, x = 372 - Math.floor(i / 4) * 124, q = clamp((a - .2) / .08); k.chip(c, x - 60 - q * 60, y, 122, { sx: lerp(1, .2, q), sy: lerp(1, 1.16, q) }); });
        X.save(); if (a < 0) { X.translate(800, 450); X.rotate(Math.sin(t * 90) * .008); X.scale(1 + .03 * Math.sin(t * 60) * (t / HIT), 1 + .03 * Math.sin(t * 60) * (t / HIT)); X.translate(-800, -450); } k.set("door" + (a < 0 ? 0 : fr)); X.restore();
        X.restore();
        const gold = (front) => { for (const c of heap) if (c.front === front) { const u = clamp((a - c.at) / .55); if (u <= 0) continue; if (u >= 1) k.prop(CO[c.i % 4], c.x, c.y, c.s, { turn: c.i, sy: .72 }); else spin(c.i, lerp(800 + between(c.i, -160, 160), c.x, u), lerp(470, c.y, u * u) - Math.sin(u * Math.PI) * between(c.i + 5, 120, 420), lerp(44, c.s, u), t); } };
        k.shade(800, 900, 1500 * clamp((a - .3) / .8), .4 * clamp((a - .3) / .8)); gold(false);
        k.row(won, (c, x, d, i) => { const u = easeOut((a - .12 - i * .05) / .6); if (u <= 0) return; k.chip(c, lerp(800, x, u), lerp(450, 700, u) - Math.sin(u * Math.PI) * 190 + Math.sin(t * 5 + i) * 5 * u, lerp(40, d, u), { turn: (1 - u) * 9 + Math.sin(t * 4 + i) * .06 }); }, { max: 260 });
        gold(true);
      };
    }, at: .98 },

  { id: "smash", word: "Smashed it!", T: 3.2, pics: ["wall", "hole", "brick0", "brick1", "puff0", "puff1", "puff2"], sound: [["drum", 0, .5], ["m-smash", .8], ["applause", 1.15, 1]],
    make(k) { // thump, thump... straight through a brick wall. Whoever missed it was leaning on it
      const { X, won, lost } = k, HIT = .86, thumps = [.18, .5];
      return (t) => {
        const a = t - HIT, z = lerp(1, 1.04, clamp(t / HIT)); X.save(); for (const h of thumps) k.shake(t - h, 16, .25); k.shake(a, 44, .8); k.camera(800, 450, a < 0 ? z : lerp(1.04, 1, easeOut(a / .5)));
        k.at(800, 856, () => k.shade(0, 0, 1480, .5), { sy: .45 }); k.set(a < 0 ? "wall" : "hole");
        if (a < 0) for (const h of thumps) if (t > h) { const s = h === .5 ? 1.7 : 1; X.strokeStyle = "rgba(24,18,16,.8)"; X.lineWidth = 6 * s; X.lineJoin = "round"; X.beginPath(); for (let i = 0; i < 9; i++) { let q = i / 9 * TAU + h, x = 800, y = 450; X.moveTo(x, y); for (let j = 0; j < 4; j++) { q += between(i * 9 + j, -.6, .6); x += Math.cos(q) * 48 * s; y += Math.sin(q) * 38 * s; X.lineTo(x, y); } } X.stroke(); k.puffs(["puff0", "puff1"], 7, 800, 450, t - h, { life: .5, r: 170 * s, from: 40, to: 130 }); }
        
        X.restore();
        lost.forEach((c, i) => { const s = i % 2 ? 1 : -1, x = 800 + s * (330 + (i >> 1) * 140), f = Math.max(0, a); k.chip(c, x + s * f * 1100, 690 - 560 * f + 1500 * f * f, 132 * (1 + f), { turn: s * f * 10 }); });
        k.puffs(["puff0", "puff1", "puff2"], 30, 800, 470, a, { life: 1.3, r: 720, from: 140, to: 480, a: .8 });
        k.row(won, (c, x, d, i) => { const u = easeOut((a - i * .04) / .5); if (u <= 0) return; const pop = Math.sin(clamp((a - i * .04) / .5) * Math.PI); k.chip(c, lerp(800, x, u), lerp(430, 640, u) - pop * 130, lerp(120, d, u) * (1 + pop * .35), { turn: Math.sin(a * 8) * .1 * clamp(1 - a) }); }, { max: 290 });
        k.debris(["brick0", "brick1"], 46, 800, 440, a, { power: 1900, up: 520, size: [60, 130], grow: 3.2, spread: 210 });
      };
    }, at: 1.08 },
];

/* ======================= WRONG ======================= */
const soot = (x) => { x.globalCompositeOperation = "source-atop"; x.fillStyle = "rgba(26,22,20,.76)"; x.fillRect(0, 0, CW, CH); for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(${i % 2 ? "70,60,60" : "0,0,0"},.4)`; x.beginPath(); x.arc(rnd(i) * CW, rnd(i + 50) * CH, between(i, 8, 40), 0, TAU); x.fill(); } };
export const WRONG = [
  { id: "piano", word: "B flat!", T: 3.4, pics: ["piano", "wreckpiano", "key", "splinter", "puff0", "puff1", "puff2"], sound: [["incoming", 0, .8], ["m-piano", .84]],
    make(k) { const { X, lost } = k, HIT = .84, F = 800;
      return (t) => {
        const a = t - HIT, z = t < HIT ? lerp(1, 1.13, ease(t / HIT)) : lerp(1.13, 1.02, easeOut((a - .1) / .5)), wide = lost.length > 3 ? 1.25 : 1;
        X.save(); k.shake(a, 46, .8); k.camera(800, 600, lerp(1, z, .4));
        k.shade(800, F + 6, lerp(120, 860, clamp(t / HIT)) * wide, lerp(.1, .62, clamp(t / HIT)));
        const squash = clamp(a / .05), out = clamp((a - .55) / .3);
        k.row(lost, (c, x, d, i) => { // flat as a pancake, then pop!
          const wob = a < 0 ? Math.sin(t * 34 + i) * clamp((t - .25) * 8) * 5 : 0, flat = a > .05 ? spring(out) : 1, sy = a < 0 ? 1 : lerp(.12, 1, flat), y = F - d / 2 * sy - Math.sin(out * Math.PI) * 170;
          if (a < 0 || out <= 0) k.chip(c, x + wob, y, d, { sy: lerp(1, .12, squash), sx: lerp(1, 1.35, squash) });
        }, { max: 270, wide: 1300 });
        if (a < 0) k.prop("piano", 800 + Math.sin(t * 6) * 16, lerp(-1000, F - 235, (t / HIT) ** 2.1), 1060 * wide, { turn: lerp(-.32, .1, t / HIT), ay: .52 });
        else {
          k.prop("wreckpiano", 800, F + 54, 1120 * wide * lerp(1.12, 1, easeOut(a / .15)), { ay: .82, sy: lerp(.7, 1, spring(a / .25)) });
          k.puffs(["puff0", "puff1", "puff2"], 32, 800, F - 20, a, { life: 1.4, r: 860, from: 130, to: 430, flat: .3, a: .85 });
          k.row(lost, (c, x, d, i) => { const o = clamp((a - .55 - i * .06) / .35); if (o <= 0) return; const y = F - 200 - Math.sin(o * Math.PI) * 190 + (1 - o) * 130; k.chip(c, x, y, d, { turn: Math.sin(a * 6 + i) * .16, sy: lerp(.4, 1, spring(o)) }); if (o >= 1) k.dizzy(x, y - d * .12, d, t); }, { max: 270, wide: 1300 });
          k.debris(["key", "splinter", "key"], 40, 800, F - 160, a, { power: 1250, up: 1000, size: [24, 50], grow: 1.1, spread: 170 });
        }
        X.restore();
      };
    }, at: 1.06 },

  { id: "wreckingball", word: "Wrecked!", T: 3.3, pics: ["wall", "hole", "ball", "brick0", "brick1", "puff0", "puff1", "puff2"], sound: [["m-wreck", 0], ["incoming", 1.15, .5]],
    make(k) { const { X, lost } = k, HIT = .95; // in it swings, and out through the wall they go
      return (t) => {
        const a = t - HIT, z = a < 0 ? 1 : lerp(1.05, 1, easeOut(a / .5)); X.save(); k.shake(a, 34, .8); k.camera(800, 450, z); k.at(800, 856, () => k.shade(0, 0, 1480, .5), { sy: .45 }); k.set(a < 0 ? "wall" : "hole");
        k.row(lost, (c, x, d, i) => {
          if (a < 0) { const look = clamp((t - .5) / .1); k.shade(x, 612, d, .3); k.chip(c, x + Math.sin(t * 36 + i) * 5 * look, 600 - d / 2 - Math.abs(Math.sin(t * 5 + i)) * 16 * (1 - look), d); return; }
          const n = lost.length, s = n === 1 ? 1 : (i - (n - 1) / 2) / ((n - 1) / 2) || .3, f = Math.max(0, a - i * .02), y = 500 - 900 * f + 1500 * f * f; if (y < 1400) k.chip(c, x + s * 1150 * f, y, d * (1 + f * .35), { turn: s * f * 13 });
        }, { max: 220, wide: 1080 });
        X.restore();
        k.puffs(["puff0", "puff1", "puff2"], 28, 800, 470, a, { life: 1.3, r: 760, from: 150, to: 460, a: .75 }); k.debris(["brick0", "brick1"], 44, 800, 450, a, { power: 1700, up: 480, size: [56, 120], grow: 2.6, spread: 200, seed: 3 });
        const sw = a < 0 ? lerp(-1.02, 0, clamp((t - .12) / (HIT - .12)) ** 1.9) : -.62 * Math.sin(clamp(a / 1.05) * Math.PI / 2) * 1.6 + 0, L = 1250, s = lerp(1.2, 1, clamp(t / HIT)); // a swing on a long chain, hung well above the screen
        if (a < 1) k.prop("ball", 800 + Math.sin(sw) * L, 470 - L + Math.cos(sw) * L, 430 * (a < 0 ? s : 1 + a * .7), { ay: .871, turn: -sw });
        
      };
    }, at: 1.16 },

  { id: "pie", word: "Creamed!", T: 3.3, pics: ["pie", "splat"], sound: [["drum", 0, .35], ["m-pie", .55], ["m-pie", .67, .7], ["m-pie", .79, .6], ["m-pie", 1.32, 1.2], ["awww", 1.7, .8]],
    make(k) { const { X, lost } = k, F = 735, LAST = 1.34; // one each... and one for you
      return (t) => {
        X.save(); k.shake(t - .57, 14, .3); k.shake(t - LAST, 34, .6); k.camera(800, 480, 1 + .06 * ease(t / 1.2)); 
        k.row(lost, (c, x, d, i) => {
          const hit = .57 + (i % 3) * .12 + Math.floor(i / 3) * .05, a = t - hit, s = i % 2 ? 1 : -1, kick = a > 0 ? Math.exp(-a * 5) : 0;
          k.shade(x, F, d, .5); const y = F - d / 2 - (a < 0 ? Math.abs(Math.sin(t * 9 + i)) * 14 : 0), turn = s * kick * .5;
          k.chip(c, x + s * kick * 40, y, d, { turn });
          if (a < 0) { const u = clamp((t - hit + .42) / .42); if (u > 0) k.prop("pie", lerp(x - s * 900, x, u), lerp(300, y, u) - Math.sin(u * Math.PI) * 210, lerp(430, d * 1.15, u), { turn: s * (1 - u) * 5 + u * 1.3 * s }); }
          else { const g = spring(a / .14), sl = Math.max(0, a - .5) * 16; k.prop("splat", x + s * kick * 40, y + sl, d * 1.5 * g, { turn: i * 1.9 + turn }); if (a > .32 && !(a > 1.1 && a < 1.2)) { X.fillStyle = "#1b1216"; const o = spring((a - .32) / .15); for (const e of [-1, 1]) { X.beginPath(); X.arc(x + e * d * .13, y - d * .03, d * .05 * o, 0, TAU); X.fill(); } } }
        }, { max: 300, wide: 1400 });
        X.restore();
        const b = t - LAST, u = clamp((t - LAST + .4) / .4); if (b < 0 && u > 0) k.prop("pie", 800, lerp(640, 440, u) - Math.sin(u * Math.PI) * 150, 120 + 900 * u ** 3, { turn: u * 5 });
        if (b >= 0) { const g = lerp(.55, 1, easeOut(b / .12)), sl = Math.max(0, b - .25) ** 1.6 * 230; k.prop("splat", 800, 520 + sl * .5, 1180 * g, { turn: .7 }); k.prop("splat", 330, 330 + sl * .7, 430 * g, { turn: 2 }); k.prop("splat", 1290, 690 + sl * .4, 480 * g, { turn: 4 }); }
      };
    }, at: 1.5 },

  { id: "kaboom", word: "Kaboom!", T: 3.5, pics: ["tnt", "fire0", "fire1", "fire2", "puff0", "puff1", "puff2", "splinter"], sound: [["burn", 0, .9], ["m-kaboom", 1.04], ["boom", 1.06, .6]],
    make(k) { const { X, lost } = k, HIT = 1.06, F = 790; // a nice cosy sit round the dynamite
      const DW = 300, DH = DW * 760 / 480, tip = [800 + .62 / 2.7 * DW, F - DH * .815];
      return (t) => {
        const a = t - HIT; X.save(); k.shake(a, 60, 1); k.camera(800, 600, a < 0 ? lerp(1, 1.1, ease(t / HIT)) : lerp(1.1, 1, easeOut(a / .4)));
        const place = (fn) => { const n = lost.length, d = n > 6 ? 148 : n > 4 ? 178 : 240; lost.forEach((c, i) => { const s = i % 2 ? 1 : -1, r = i >> 1; fn(c, n === 1 ? 800 - 280 : 800 + s * ((n > 6 ? 215 : 245) + r * d * 1.02), d, i, n === 1 ? -1 : s); }); };
        if (a < 0) {
          k.shade(800, F, 260, .5); place((c, x, d, i, s) => { const sc = clamp((t - .4) / .15); k.shade(x, F + 4, d, .45); k.chip(c, x + Math.sin(t * 44 + i) * 6 * sc, F - d / 2 + 4, d, { turn: -s * .1 }); });
          k.prop("tnt", 800, F + 8, DW * (1 + .05 * Math.sin(t * t * 30) * clamp(t)), { ay: .865 });
          const b = t / HIT, fx = lerp(tip[0], 798, b ** 1.5), fy = lerp(tip[1], F - DH * .555, b); k.glow(fx, fy, 130 + 30 * Math.sin(t * 90), "255,200,90", 1); X.save(); X.globalCompositeOperation = "lighter"; X.strokeStyle = "#ffe9a8"; X.lineWidth = 3.5; X.beginPath(); for (let i = 0; i < 18; i++) { const q = rnd(i + Math.floor(t * 30) * 19) * TAU, r = between(i * 3 + Math.floor(t * 30), 18, 74); X.moveTo(fx + Math.cos(q) * r * .3, fy + Math.sin(q) * r * .3); X.lineTo(fx + Math.cos(q) * r, fy + Math.sin(q) * r); } X.stroke(); X.restore();
        } else {
          k.at(800, F, () => { const g = X.createRadialGradient(0, 0, 60, 0, 0, 480); g.addColorStop(0, "rgba(8,6,5,.85)"); g.addColorStop(.5, "rgba(14,10,7,.6)"); g.addColorStop(1, "rgba(14,10,7,0)"); X.fillStyle = g; X.beginPath(); for (let i = 0; i < 40; i++) { const q = i / 40 * TAU, r = i % 2 ? between(i, 250, 340) : between(i, 360, 480); X.lineTo(Math.cos(q) * r, Math.sin(q) * r); } X.fill(); }, { sy: .17 }); // burnt into the felt
          place((c, x, d, i, s) => { const up = clamp((a - .02) / .85), y = F - d / 2 + 4 - Math.sin(up * Math.PI) * 620, o = { turn: s * (up < 1 ? up * TAU * 2 : 0) + (up >= 1 ? Math.sin(a * 5 + i) * .05 : 0), pic: k.painted(c, "soot", soot) }; k.shade(x, F + 4, d * (1 - .5 * Math.sin(up * Math.PI)), .4); k.chip(c, x, y, d, o);
            if (up >= 1) { const bl = (a + i * .13) % .9; X.fillStyle = "#fff"; if (bl > .1) for (const e of [-1, 1]) { X.beginPath(); X.arc(x + e * d * .12, y - d * .04, d * .062, 0, TAU); X.fill(); X.fillStyle = "#111"; X.beginPath(); X.arc(x + e * d * .12, y - d * .035, d * .024, 0, TAU); X.fill(); X.fillStyle = "#fff"; } for (let j = 0; j < 3; j++) { const u = (a * .8 + j / 3) % 1; k.prop("puff" + j, x + Math.sin(u * 5 + j) * 16, y - d * .5 - u * 150, d * (.25 + u * .45), { a: .7 * (1 - u) }); } } });
          k.puffs(["puff0", "puff1", "puff2"], 30, 800, F - 190, a - .12, { life: 1.15, r: 560, from: 220, to: 480, rise: 330, a: .85 });
          k.glow(800, F - 170, 460, "255,170,80", .4 * clamp(1 - a * 3)); k.puffs(["fire0", "fire1", "fire2"], 34, 800, F - 190, a, { life: .8, r: 540, from: 260, to: 620, rise: 190, seed: 4 });
          k.debris(["splinter"], 22, 800, F - 150, a, { power: 1700, up: 700, size: [30, 90], grow: 2 });
        }
        X.restore();
      };
    }, at: 1.42 },

  { id: "flushed", word: "Flushed!", T: 3.5, pics: ["loo", "swirl"], sound: [["m-flush", 0], ["splash", .02, .6], ["m-glug", 2.42, 1]],
    make(k) { const { X, lost } = k, CX = 800, CY = 452, GONE = 2.15, EL = 1.1; // round and round and round
      return (t) => {
        const pull = clamp(t / GONE), z = lerp(.84, .98, ease(pull)) - .1 * ease((t - 2.3) / .4); X.save(); k.shake(t - .05, 12, .3); X.translate(W / 2, 590); k.shade(0, 330, 900, 0); X.scale(z, z); X.rotate(Math.sin(t * 2) * .02); X.translate(-CX, -CY);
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
    }, at: 1.5 },
];

/** Where the action goes: about 60% of the screen, in the middle of the felt (an upright phone gets nearly its full width). */
export const scaleFor = (cw, ch, small = false) => Math.min((ch > cw ? .94 : small ? .68 : .6) * cw / W, (small ? .66 : .6) * ch / H);
/** Get a moment going. Returns paint(t): the picture t seconds in, on a see-through canvas the size of the screen (the game's own background is behind it). */
export async function stageOf(m, X, { won = [], lost = [], sub = "", word = m.word, small = false }, pics) {
  const cast = async (list) => (await Promise.all(list.slice(0, 8).map(async (p) => ({ pic: await chipPic(p) })))).filter((c) => c.pic);
  const good = RIGHT.includes(m), k = paintbox(X, pics, await cast(won), await cast(lost)), draw = m.make(k);
  return (t) => {
    const cw = X.canvas.width, ch = X.canvas.height, q = scaleFor(cw, ch, small);
    X.setTransform(1, 0, 0, 1, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = "source-over"; X.clearRect(0, 0, cw, ch);
    X.setTransform(q, 0, 0, q, cw / 2 - W / 2 * q, ch / 2 - (H / 2 - 60) * q); X.save(); draw(t); X.restore();
    k.word(word, W / 2, -70, 230, t - m.at, { good, face: lettersFor(m.id) }); k.plate(sub, W / 2, 1010, t - m.at - .3);
  };
}
