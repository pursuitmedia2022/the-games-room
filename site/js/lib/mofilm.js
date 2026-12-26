// Motive's intro film: 13 seconds and nobody talks (Kevin 2026-12-26). It's Sir Monty Grand's birthday. The lights go out, something goes thud, and there he is on the floor. Eight
// suspects look innocent, and each of them slides a weapon along to the next. Then "They did it! You did it! It wasn't me!" from It Wasn't Me, until somebody sings "All right, it was me."
// lib/film.js plays it, the sound is tools/sounds/shortintros.py itwasthem. moKit() is also what the winner's film draws with (lib/mowinfilm.js).
// TO CHANGE THE FILM: edit the scenes, then film the slow TVs' copy again (tools/motive/film.mjs) and its still (tools/films/stills.py).
import { castOf } from "./film.js";
import { ART } from "../data/motiveart.js";

const W = 1600, H = 900, B = .3947, DOWN = 22.37; // a beat, and one of the strong ones
const DIR = "/brand/motive/", P = {}; let loading = null;
const LOT = ["flambe", "ida", "donna", "fiasco", "quackett", "weeds", "bags", "dottie"], WHO = [...LOT, "hunch", "monty"];
const FILES = [...WHO, ...WHO.map((w) => w + "-t"), ...Object.keys(ART.weapon), "r-lobby", "film/cake", "film/teacup", ...["m", "o", "t", "i", "v", "e", "white", "pupil"].map((n) => "/brand/hubs/games/fx/motive-" + n)];
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { P[n.replace("film/", "").replace(/.*\//, "")] = i; done(true); }; i.onerror = () => done(false); i.src = `${n[0] === "/" ? "" : DIR}${n}.webp`; });

const C = 3.9, FIRST = 19.14, SAD = C + 25.34 - FIRST, END = SAD + 3.1; // C: when the song comes in, FIRST seconds into it. At SAD it jumps to the quiet end, "All right, it was me"
export const PARTY_FILM = {
  label: "Motive intro film", song: "itwasthem", length: END, video: DIR + "film/intro.mp4", busy: 10,
  /** Fetch everything the film needs, while people are still in the lobby. */
  load: () => (loading ||= Promise.all([...FILES.map(pic), Promise.all(["60px Limelight", '700 40px "Open Sans"'].map((f) => document.fonts?.load(f))).then(() => true, () => true)])
    .then((l) => { const ok = l.every(Boolean); if (!ok) loading = null; return ok; })),
  make: async (ctx, players) => director(ctx),
};

const { sin, cos, abs, PI, exp, floor } = Math;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, easeOut = (t) => 1 - (1 - clamp(t)) ** 3, easeIn = (t) => clamp(t) ** 3;
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - floor(s); };
const sheet = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };

/** The cast, the words and the lights: everything the scenes are made with. The winner's film (lib/mowinfilm.js) uses it too. */
export function moKit(X, stars) {
  const q = X.canvas.width / W;
  const beat = (T) => (T - DOWN) / B, hop = (T, high, off = 0) => abs(sin((beat(T) + off) * PI)) * high, sway = (T, much, off = 0) => sin((beat(T) / 2 + off) * PI * 2) * much;
  /** Look at (x, y). It never looks past the edge of the room. */
  const camera = (x, y, zoom, turn = 0) => { const w = W / 2 / zoom, h = H / 2 / zoom, m = abs(turn) * W / 2 / zoom; x = clamp(x, w, W - w); y = m ? H / 2 : clamp(y, h, H - h); if (m) zoom *= 1.01; X.translate(W / 2, H / 2); X.scale(zoom, zoom); if (turn) X.rotate(turn); X.translate(-x, -y); };
  const shake = (t, much = 16) => { if (t >= 0 && t < .45) { const k = much * (1 - t / .45) ** 2; X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const fill = (c, a = 1) => { if (a <= 0) return; X.globalAlpha = clamp(a); X.fillStyle = c; X.fillRect(-W, -H, W * 3, H * 3); X.globalAlpha = 1; };
  const flash = (t, len = .25, c = "#fff4dc") => { if (t >= 0 && t < len) fill(c, .9 * (1 - t / len) ** 2); };
  const talks = (T, a, b) => T >= a && T < b && (T - a) % .24 < .15; // is the mouth open?
  const scene = (paint) => { X.save(); paint(); X.restore(); };

  /* ---------- pictures in another colour, made once each ---------- */
  const TINT = {};
  const tinted = (n, c, a) => (TINT[n + c + a] ||= (() => { const i = P[n], [s, g] = sheet(i.width, i.height); g.drawImage(i, 0, 0); g.globalCompositeOperation = "source-atop"; g.globalAlpha = a; g.fillStyle = c; g.fillRect(0, 0, s.width, s.height); return s; })());
  const NIGHT = "#0c1030";
  const room = (n, dark = 0) => { X.drawImage(P[n], 0, 0, W, H); if (dark) fill(NIGHT, dark); };

  /* ---------- people and things ---------- */
  const shadow = (x, y, w, a = .42) => { X.save(); X.translate(x, y); X.scale(1, .17); const g = X.createRadialGradient(0, 0, 0, 0, 0, w * .62); g.addColorStop(0, `rgba(10,4,12,${a})`); g.addColorStop(.6, `rgba(10,4,12,${a * .7})`); g.addColorStop(1, "rgba(10,4,12,0)"); X.fillStyle = g; X.beginPath(); X.arc(0, 0, w * .62, 0, 7); X.fill(); X.restore(); };
  /** One of the cast. x = the middle, foot = the floor under the chip, z = how wide the chip is. turn is about the chip's middle, unless low. */
  function man(id, x, foot, z, { up = 0, turn = 0, sx = 1, sy = 1, open = false, tint = null, a = .8, ground = true, flip = false } = {}) {
    const [l, t, w, h] = ART.who[id], n = id + (open ? "-t" : ""), i = tint ? tinted(n, tint, a) : P[n]; if (ground) shadow(x, foot, z * 1.15 * (1 - clamp(up / 400) * .5), .42 * (1 - clamp(up / 500)));
    X.save(); X.translate(x, foot - up); X.scale(sx * (flip ? -1 : 1), sy); X.translate(0, -z / 2); X.rotate(turn); X.drawImage(i, (l - .5) * z, (t - .5) * z, w * z, h * z); X.restore();
  }
  function thing(n, x, y, w, turn = 0, { flip = false, sy = 1 } = {}) { const i = P[n], h = w * i.height / i.width; X.save(); X.translate(x, y); X.rotate(turn); X.scale(flip ? -1 : 1, sy); X.drawImage(i, -w / 2, -h / 2, w, h); X.restore(); }
  /** One of the players: x, foot, d = how wide the chip is. */
  function star(i, x, foot, d, { up = 0, turn = 0, ground = true } = {}) { if (ground) shadow(x, foot, d * 1.1, .4); X.save(); X.translate(x, foot - up - d / 2); X.rotate(turn); X.drawImage(stars[i].chip, -d * .72, -d * .83, d * 1.44, d * 1.5); X.restore(); }

  /* ---------- words ---------- */
  function write(text, x, y, size, T, from, { to = 1e9, by = "", wide = 1480, turn = 0, slam = 1.3, color = "#fff", align = "center", font = "Limelight" } = {}) {
    const t = T - from, gone = clamp((to - T) / .14); if (t < 0 || gone <= 0) return; const k = lerp(slam, 1, easeOut(t / .22)), lines = text.split("\n");
    X.save(); X.globalAlpha = clamp(t / .08) * gone; X.translate(x, y); if (turn) X.rotate(turn); X.scale(k, k); X.font = `${size}px ${font}`; X.textAlign = align; X.textBaseline = "alphabetic"; X.lineJoin = "round";
    const len = Math.max(...lines.map((l) => X.measureText(l).width)); if (len > wide) X.scale(wide / len, wide / len);
    lines.forEach((l, i) => { const at = i * size * 1.1; X.strokeStyle = "rgba(24,5,16,.72)"; X.lineWidth = size * .2; X.strokeText(l, 0, at + size * .035); X.fillStyle = "rgba(24,5,16,.9)"; X.fillText(l, 0, at + size * .07); X.fillStyle = color; X.fillText(l, 0, at); });
    if (by) { const at = (lines.length - 1) * size * 1.1 + size * .3 + 34; X.font = '700 30px "Open Sans"'; X.lineWidth = 9; X.strokeStyle = "rgba(24,5,16,.8)"; X.strokeText(by, 0, at); X.fillStyle = "#ffd98c"; X.fillText(by, 0, at); }
    X.restore();
  }
  /** A comic burst with a word in it, for things that go bump in the dark. */
  function bang(text, x, y, r, t, c, turn = 0) {
    if (t < 0 || t > .62) return; const k = spring(t / .16) * (1 + t * .15); X.save(); X.globalAlpha = clamp((.62 - t) / .14); X.translate(x, y); X.rotate(turn); X.scale(k, k);
    for (const [m, f] of [[1.12, "#2a0814"], [1, c], [.78, "#fff3cf"]]) { X.fillStyle = f; X.beginPath(); for (let i = 0; i < 28; i++) { const a = i / 28 * 6.283, d = r * m * (i % 2 ? .72 : 1 + noise(i + r) * .18); X[i ? "lineTo" : "moveTo"](cos(a) * d * 1.3, sin(a) * d * .82); } X.closePath(); X.fill(); }
    X.font = `${r * .56}px Limelight`; X.textAlign = "center"; X.textBaseline = "middle"; X.fillStyle = "#8e1230"; X.fillText(text, 0, r * .03); X.restore();
  }
  const SOFT = {};
  function soft(x, y, r, c, a) { const s = SOFT[c] ||= (() => { const [e, g] = sheet(128, 128), k = g.createRadialGradient(64, 64, 4, 64, 64, 64); k.addColorStop(0, `rgba(${c},1)`); k.addColorStop(.5, `rgba(${c},.6)`); k.addColorStop(1, `rgba(${c},0)`); g.fillStyle = k; g.fillRect(0, 0, 128, 128); return e; })(); const o = X.globalAlpha; X.globalAlpha = o * clamp(a); X.drawImage(s, x - r, y - r, r * 2, r * 2); X.globalAlpha = o; }
  const puffs = (x, y, r, t, c, n = 10, long = .9) => { if (t < 0 || t > long) return; for (let i = 0; i < n; i++) { const a = noise(i + x) * 6.283, u = easeOut(t / long), d = r * u * (.5 + noise(i + 7)); soft(x + cos(a) * d * 1.4, y + sin(a) * d - u * r * .3, r * (.35 + .45 * u) * (.7 + noise(i + 3) * .6), c, .8 * (1 - t / long)); } };
  /** A cone of light from above. */
  function beam(x, foot, w, a = .5, from = x) { X.save(); X.globalCompositeOperation = "screen"; const g = X.createLinearGradient(0, -20, 0, foot); g.addColorStop(0, `rgba(255,236,190,${a})`); g.addColorStop(1, `rgba(255,226,170,${a * .35})`); X.fillStyle = g; X.beginPath(); X.moveTo(from - 26, -20); X.lineTo(from + 26, -20); X.lineTo(x + w / 2, foot); X.ellipse(x, foot, w / 2, w * .1, 0, 0, PI); X.lineTo(from - 26, -20); X.fill(); X.restore(); }
  function rain(T, a = .4) { X.strokeStyle = `rgba(200,220,255,${a})`; X.lineWidth = 2; X.beginPath(); for (let i = 0; i < 90; i++) { const p = (T * (1.5 + noise(i)) + noise(i + 5)) % 1, x = noise(i + 9) * 1800 - p * 160, y = p * 1000 - 60; X.moveTo(x, y); X.lineTo(x - 8, y + 40); } X.stroke(); }
  function bunting() { const C = ["#e0527e", "#f2b632", "#3f8f7a", "#4a6fc0"]; for (const [x0, x1, y] of [[-40, 800, 96], [800, 1640, 96]]) { const at = (u) => [lerp(x0, x1, u), y + sin(u * PI) * 74]; X.strokeStyle = "#fff0d0"; X.lineWidth = 4; X.beginPath(); for (let i = 0; i <= 20; i++) X[i ? "lineTo" : "moveTo"](...at(i / 20)); X.stroke(); for (let i = 0; i < 12; i++) { const [a, b] = at((i + .15) / 12), [c, d] = at((i + .85) / 12); X.fillStyle = C[i % 4]; X.beginPath(); X.moveTo(a, b); X.lineTo(c, d); X.lineTo((a + c) / 2, (b + d) / 2 + 62); X.fill(); } } }

  /** The logo with somebody hiding in it (its pieces and places: tools/motive/logo/pack.py). up = how far down the eyes are, look = to the side, lid = how open. */
  function title(x, y, k, up = 0, look = 0, lid = 1) {
    X.save(); X.translate(x, y); X.scale(k, k); X.translate(-800, -254); for (const [n, x, y] of [["m", 73, 95], ["t", 758, 130], ["i", 984, 133], ["v", 1081, 131], ["e", 1320, 132], ["o", 422, 66]]) X.drawImage(P["motive-" + n], x, y);
    X.beginPath(); X.arc(600, 244.5, 117, 0, 7); X.clip(); for (const s of [-47, 47]) { X.save(); X.translate(600 + s, 244.5 + up); X.scale(1, lid); X.drawImage(P["motive-white"], -47, -54.5); X.drawImage(P["motive-pupil"], -26 + look, -26); X.restore(); } X.restore();
  }
  return { q, beat, hop, sway, camera, shake, fill, flash, talks, scene, NIGHT, room, shadow, man, thing, star, write, bang, soft, puffs, beam, rain, bunting, title };
}

export function director(X) {
  const { q, hop, sway, camera, shake, fill, flash, scene, room, shadow, man, thing, soft, beam, bunting, title } = moKit(X, []);
  const DARK = 1.05, LIT = 2.3, SPOT = [120, 314, 508, 702, 898, 1092, 1286, 1480]; // where the guests stand
  const ORDER = ["flambe", "weeds", "dottie", "donna", "fiasco", "ida", "bags", "quackett"], ARMS = [["salmon", 190], ["cigar", 150], ["trifle", 96], ["swordfish", 230], ["chandelier", 130], ["piano", 170]];
  const monty = (x, y, z, open = false, lift = 0) => { shadow(x, y, z * 2.2, .5); X.save(); X.translate(x, y); X.rotate(-PI / 2 + lift); man("monty", 0, z / 2, z, { ground: false, open }); X.restore(); };

  function party(T) { // happy birthday, Sir Monty
    scene(() => { camera(800, 470, lerp(1.02, 1.12, ease(T / DARK))); room("r-lobby"); bunting(); ORDER.forEach((id, i) => man(id, SPOT[i], 740 + (i % 2) * 24, 138, { up: abs(sin(T * 7 + i)) * 10, turn: i < 4 ? .06 : -.06 })); man("monty", 800, 826, 235, { up: abs(sin(T * 7)) * 14, open: true, turn: sin(T * 5) * .04 }); thing("cake", 800, 822, 200); });
    if (T > DARK - .16) fill("#0a1142", .5 * (floor(T * 30) % 2)); }
  function dark(T) { // nothing but eyes
    const u = T - DARK, thud = T - 1.85; scene(() => { shake(thud, 26); fill("#070b2c"); ORDER.forEach((id, i) => { const x = SPOT[i], y = 660 + (i % 2) * 24 - (thud > 0 ? sin(clamp(thud / .25) * PI) * 40 : 0), wide = thud > 0 ? 1.35 : 1; if (thud < 0 && (u + i * .17) % .8 < .07) return; for (const s of [-1, 1]) { X.fillStyle = "#fff"; X.beginPath(); X.ellipse(x + s * 21, y, 16 * wide, 20 * wide, 0, 0, 7); X.fill(); X.fillStyle = "#0c0508"; X.beginPath(); X.arc(x + s * 21 + (thud > 0 ? (800 - x) / 90 : sin(u * 7 + i) * 7), y + (thud > 0 ? 9 : 2), 8.5, 0, 7); X.fill(); } });
      if (thud < 0) { const drop = easeIn((T - 1.6) / .25) * 260; X.fillStyle = "#fff"; for (const s of [-1, 1]) { X.beginPath(); X.ellipse(800 + s * 31, 640 + drop, 25, T > 1.45 ? 35 : 27, 0, 0, 7); X.fill(); } X.fillStyle = "#0c0508"; for (const s of [-1, 1]) { X.beginPath(); X.arc(800 + s * 31, 642 + drop, 11, 0, 7); X.fill(); } } }); }

  /* the weapons go along the row. [when, how many places along they are from then on] */
  const MOVES = [[3.25, 1], [C + .06, 2], [C + .85, 1], [C + 1.62, 2], [C + 2.02, 1], [C + 2.42, 0], [C + 2.8, 1]], beats = Array.from({ length: 5 }, (_, i) => [C + 3.1 + i * B, i % 2 ? 1 : 2]), ALL = [...MOVES, ...beats], PILE = C + 23.84 - FIRST;
  const along = (T) => { const n = ALL.findLastIndex(([t]) => T >= t); if (n < 0) return [0, 0]; const from = n ? ALL[n - 1][1] : 0, u = clamp((T - ALL[n][0]) / .3); return [lerp(from, ALL[n][1], ease(u)), sin(u * PI)]; };
  function row(T, song, { up = 0, open = () => false, look = 0, low = 0 } = {}) {
    const [go, air] = along(T), heap = ease((T - PILE) / .4), at = (n) => { const p = clamp(n, 0, 7), i = Math.min(6, floor(p)); return lerp(SPOT[i], SPOT[i + 1], p - i); };
    ORDER.forEach((id, i) => { const d = i % 2 ? 1 : -1, shove = air * .16; man(id, SPOT[i] + (up ? sway(song, 18) : 0), 738 + (i % 2) * 18, 172, { up: up ? hop(song, up, i % 2 ? .5 : 0) : 0, open: open(i), turn: look * d + shove + (up ? sway(song, .06) : sin(T * 2 + i) * .015), sx: air > .1 ? 1 + shove * .3 : 1 }); });
    if (!low) monty(800, 846, 140);
    ARMS.forEach(([n, w], i) => { const [lw, lh] = [w, w * P[n].height / P[n].width], x = at(i + go), y = 822 - lh / 2 - air * 24, px = 1405 + (i % 2) * 110 - 40, py = 830 - lh * .3 - Math.floor(i / 2) * 82; shadow(lerp(x, px, heap), 824, lw * .9, .35 * (1 - heap)); thing(n, lerp(x, px, heap), lerp(y, py, heap) - sin(heap * PI) * 260, lw, air * .22 + heap * (noise(i) - .5) * 5); });
  }
  function innocent(T) { // who, me?
    const t = T - LIT, w = clamp((t - .5) / .3); scene(() => { shake(t, 16); camera(lerp(800, 560, ease((t - .55) / .9)), lerp(500, 640, ease((t - .55) / .9)), lerp(1.03, 1.5, ease((t - .55) / .9))); room("r-lobby"); bunting(); row(T, 0, { open: () => t < .5, look: w * .13 }); });
    flash(t, .25); }
  /* ---------- the song: s = where it is ---------- */
  function them(T, s) { // "They did it! You did it!"
    const you = s >= 20.72, t = s - (you ? 20.72 : FIRST); scene(() => { shake(t, 10); camera(you ? 1150 : 480, 640, 1.62 + t * .05); room("r-lobby"); bunting(); row(T, s, { up: 14, open: (i) => t % .42 < .24 && (you ? i > 3 : i < 4), look: .06 }); }); flash(t, .16); }
  function chorus(T, s) { // "It wasn't me! It wasn't me!"
    const pile = T - PILE - .35; scene(() => { shake(pile, 24); camera(pile > 0 ? lerp(800, 1010, ease(pile / .5)) : 800, 560, 1.06 + (pile > 0 ? .18 * ease(pile / .5) : 0)); room("r-lobby"); bunting(); for (let i = 0; i < 5; i++) beam(200 + i * 300 + sin(T * 2 + i) * 130, 760, 230, .3, 160 + i * 320); row(T, s, { up: 52, open: () => (s > 22.24 && s < 23.2) || (s > 23.84 && s < 24.8) }); });
    for (let i = 0; i < 46; i++) { const p = ((s - 22.2) * (.3 + noise(i) * .25) + noise(i + 2)) % 1; X.save(); X.translate(noise(i + 6) * 1600 + sin(T * 2 + i) * 30, p * 960 - 30); X.rotate(T * 4 + i); X.fillStyle = ["#e0527e", "#f2b632", "#3f8f7a", "#8fb2f0", "#fff3cf"][i % 5]; X.fillRect(-8, -5 * abs(cos(T * 6 + i)), 16, 10 * abs(cos(T * 6 + i)) + 1); X.restore(); } flash(s - 22.2, .2); }
  function sorry(T) { // "All right, it was me."
    const t = T - SAD; scene(() => { camera(800, 640, 1.35 + t * .1); room("r-lobby", .72); beam(800, 880, 620, .5); monty(850, 765, 250, t > .12 && t < 1.35 && t % .3 < .18, .22 * ease((t - .05) / .3)); }); }
  function logo(T, t) {
    const g = X.createRadialGradient(800, 430, 40, 800, 450, 1050); g.addColorStop(0, "#8a2238"); g.addColorStop(.55, "#54101f"); g.addColorStop(1, "#22060f"); X.fillStyle = g; X.fillRect(0, 0, W, H); shake(t, 18);
    ORDER.forEach((id, i) => { const p = t - .1 - i * .03; if (p > 0) man(id, 205 + i * 170, 852, 138, { up: 150 * (spring(p / .3) - 1) + abs(sin(t * 8 + i)) * 6, sy: clamp(p / .1), open: t < .55 }); });
    const look = 17 * (ease((t - .7) / .12) - 2 * ease((t - 1.05) / .14)), lid = Math.min(1, .06 + abs(t - .98) / .08); title(800, 330, spring(t / .25) * .86, 200 * (1 - easeOut((t - .25) / .25)), look, lid); flash(t, .22); }

  return (T) => {
    const s = T - C + FIRST; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#0a0716"; X.fillRect(0, 0, W, H); X.save();
    if (T < DARK) party(T); else if (T < LIT) dark(T); else if (T < C) innocent(T); else if (s < 22.2) them(T, s); else if (T < SAD) chorus(T, s); else if (T < SAD + 1.6) sorry(T); else logo(T, T - SAD - 1.6);
    X.restore(); const out = clamp((T - END + .4) / .35); if (out) { X.fillStyle = `rgba(16,66,48,${out})`; X.fillRect(0, 0, W, H); }
  };
}
