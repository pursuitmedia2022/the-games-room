// The winner's film of Mine's Bigger, "The Chosen One" (Kevin 2026-12-26), set to "The Mighty Choir" with no spoken words: "simply be the pharoah choosing one, and allowing a giant sphinx
// to be built (with the players face)". lib/film.js plays it; tools/sounds/minesbigger.py makes the soundtrack, and the scenes land on its bars. The intro is lib/dropfilm.js.
// The pictures: tools/pyramid/filmart.py, the rest is drawn here. TO CHANGE IT: edit the scenes, then film the TVs' copy again (tools/pyramid/film.mjs ... win).
import { castOf } from "./film.js";

const W = 1600, H = 900, WINLEN = 23.79;
const FONT = '"Cinzel Decorative"', DIR = "/brand/pyramid/", PICS = {}; let loading = null;
const pic = ([key, src]) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[key] = i; done(true); }; i.onerror = () => done(false); i.src = src; });
const FILES = [...["hall", "sphinx"].map((n) => [n, `${DIR}film/${n}.webp`]), ["valley", DIR + "valley.webp"], ["ph", DIR + "pharaoh.webp"], ["phx", DIR + "pharaoh-cross.webp"], ["croc", DIR + "croc.webp"], ["cat", DIR + "cat.webp"], ["stone", DIR + "stone.webp"],];
/** Fetch everything the films need, while people are still in the lobby. */
const load = () => (loading ||= Promise.all([...FILES.map(pic), Promise.resolve(document.fonts?.load(`900 60px ${FONT}`)).catch(() => null)])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));

/** winner = a player. */
export const chosenFilm = (winner) => ({ look: "sands", label: "The winner's film", song: "chosenone", length: WINLEN, video: DIR + "film/win.mp4", busy: 16.4, load,
  make: async (ctx, players) => win(ctx, await castOf(players), Math.max(0, players.indexOf(winner)), !winner.name || winner.name === "You" ? "You!" : `${winner.name}!`) });

const { sin, cos, abs, PI, floor, min, max, exp } = Math;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - floor(s); };
const canvas = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d")); return c; };
const BEAT = 60 / 76, BAR = BEAT * 4, IN = 9.18; // 76 beats a minute; IN = the whole choir comes in
const GOLD = "#ffd27a", INK = "#1a1033";

/** up = the winner's place in the cast, cheer = what lights up. */
export const win = (X, stars, up, cheer) => film(X, stars, { up, cheer });

function film(X, stars, won) {
  const all = [...stars.keys()], crowd = won ? all.filter((i) => i !== won.up) : all, START = won ? 0 : IN % BEAT;
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  const flat = (fn) => { const q = X.canvas.width / W; X.save(); X.setTransform(q, 0, 0, q, 0, 0); fn(); X.restore(); }; // stays put while the camera moves
  /** Look at x, y of a 1600 x 900 picture, never past its edges. */
  const camera = (x, y, zoom) => { zoom = max(zoom, 1.02); X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-clamp(x, 800 / zoom, W - 800 / zoom), -clamp(y, 450 / zoom, H - 450 / zoom)); };
  const shake = (t, much = 16, long = .5) => { if (t >= 0 && t < long) { const k = much * (1 - t / long); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const veil = (color, a) => { if (a > 0) flat(() => { X.globalAlpha = clamp(a); X.fillStyle = color; X.fillRect(0, 0, W, H); }); };
  const shadow = (x, y, w, a = .4) => { X.fillStyle = `rgba(10,5,20,${a})`; X.beginPath(); X.ellipse(x, y, w, w * .16, 0, 0, 7); X.fill(); };
  const place = (key) => X.drawImage(PICS[key], 0, 0, W, H);
  /** One of the players. x, y = the middle of the chip, d = how wide it is. */
  const chip = (i, x, y, d, o) => at(x, y, () => X.drawImage(stars[i].chip, -d * .72, -d * .83, d * 1.44, d * 1.5), o);
  const face = (key, x, y, d, o) => at(x, y, () => X.drawImage(PICS[key], -d / 2, -d / 2, d, d), o); // the Pharaoh, his crocodile, his cat
  const stands = (key, x, by, w, o) => at(x, by, () => { const h = w * PICS[key].height / PICS[key].width; X.drawImage(PICS[key], -w / 2, -h, w, h); }, o);
  function say(text, x, y, size, T, from, to, { turn = 0, fill = GOLD } = {}) {
    const t = T - from; if (t < 0 || T > to) return; const k = lerp(.6, 1, spring(t / .25));
    flat(() => { X.globalAlpha = clamp(t / .08) * clamp((to - T) / .12); X.font = `900 ${size}px ${FONT}`; const wide = X.measureText(text).width, fit = min(1, 1440 / wide); X.translate(x, y); X.rotate(turn); X.scale(k * fit, k * fit); X.textAlign = "center"; X.textBaseline = "middle"; X.lineJoin = "round";
      X.strokeStyle = "rgba(12,6,30,.4)"; X.lineWidth = size * .26; X.strokeText(text, 0, 7); X.strokeStyle = INK; X.lineWidth = size * .17; X.strokeText(text, 0, 0); const g = X.createLinearGradient(0, -size * .5, 0, size * .5); g.addColorStop(0, "#fff3c8"); g.addColorStop(.55, fill); g.addColorStop(1, "#d8892f"); X.fillStyle = g; X.fillText(text, 0, 0); });
  }
  const beat = (T) => (T - START) / BEAT;
  const hop = (T, i = 0) => abs(sin((beat(T) + (i % 2)) * PI)), twist = (T, i = 0) => sin((beat(T) + (i % 2)) * PI); // up and down twice a beat pair, side to side once
  /** A row of chips along the bottom, bouncing. */
  const row = (T, list, y, d, { from = 0, much = 22, x0 = 0, x1 = W } = {}) => { const n = list.length, gap = min(d * 1.35, (x1 - x0 - d) / max(1, n)), a = (x0 + x1) / 2 - gap * (n - 1) / 2; list.forEach((c, k) => { const u = spring((T - from - k * .05) / .35); if (T < from + k * .05) return; const x = a + k * gap; shadow(x, y + d * .52, d * .4); chip(c, x, lerp(y + 260, y, u) - hop(T, k) * much, d, { turn: twist(T, k) * .1 }); }); };

  /* ---------- light, sand and stars ---------- */
  const lamp = canvas(256, 256, (g) => { const f = g.createRadialGradient(128, 128, 0, 128, 128, 128); f.addColorStop(0, "rgba(255,248,214,1)"); f.addColorStop(.22, "rgba(255,226,150,.75)"); f.addColorStop(.55, "rgba(255,190,90,.26)"); f.addColorStop(1, "rgba(255,170,60,0)"); g.fillStyle = f; g.fillRect(0, 0, 256, 256); });
  const glow = (x, y, r, a = 1) => { if (a <= 0) return; X.save(); X.globalAlpha = clamp(a); X.globalCompositeOperation = "lighter"; X.drawImage(lamp, x - r, y - r, r * 2, r * 2); X.restore(); };
  const fan = canvas(1000, 1000, (g) => { g.translate(500, 500); for (let i = 0; i < 18; i++) { const a = i / 18 * PI * 2, w = .06 + noise(i) * .07; g.fillStyle = `rgba(255,232,170,${.35 + noise(i * 3) * .35})`; g.beginPath(); g.moveTo(0, 0); g.lineTo(cos(a - w) * 760, sin(a - w) * 760); g.lineTo(cos(a + w) * 760, sin(a + w) * 760); g.fill(); } g.globalCompositeOperation = "destination-in"; const f = g.createRadialGradient(0, 0, 0, 0, 0, 500); f.addColorStop(0, "#000"); f.addColorStop(.4, "rgba(0,0,0,.6)"); f.addColorStop(1, "transparent"); g.fillStyle = f; g.fillRect(-500, -500, 1000, 1000); });
  const rays = (T, x, y, r, a = .5) => { if (a <= 0) return; X.save(); X.globalAlpha = clamp(a); X.globalCompositeOperation = "lighter"; X.translate(x, y); X.rotate(T * .12); X.drawImage(fan, -r, -r, r * 2, r * 2); X.restore(); };
  const beam = (x0, y0, x1, y1, w, a = .5) => { X.save(); X.globalCompositeOperation = "lighter"; const f = X.createLinearGradient(x0, y0, x1, y1); f.addColorStop(0, `rgba(255,236,176,${a})`); f.addColorStop(1, `rgba(255,214,130,${a * .35})`); X.fillStyle = f; X.beginPath(); X.moveTo(x0 - 16, y0); X.lineTo(x1 - w / 2, y1); X.quadraticCurveTo(x1, y1 + w * .16, x1 + w / 2, y1); X.lineTo(x0 + 16, y0); X.fill(); X.restore(); };
  const dustball = canvas(256, 256, (g) => { for (let i = 0; i < 22; i++) { const a = noise(i) * 7, r = noise(i * 3) * 62, q = 34 + noise(i * 7) * 26, x = 128 + cos(a) * r, y = 128 + sin(a) * r * .9, f = g.createRadialGradient(x - q * .2, y - q * .35, 0, x, y, q); f.addColorStop(0, "rgba(255,232,186,.9)"); f.addColorStop(.5, "rgba(226,178,112,.5)"); f.addColorStop(1, "rgba(180,126,70,0)"); g.fillStyle = f; g.fillRect(0, 0, 256, 256); } });
  const puff = (x, y, r, a = 1) => { X.globalAlpha = clamp(a); X.drawImage(dustball, x - r, y - r, r * 2, r * 2); X.globalAlpha = 1; };
  const poof = (x, y, u, w, seed = 0, n = 10) => { if (u <= 0 || u >= 1) return; for (let i = 0; i < n; i++) { const a = noise(i + seed) * 7, v = easeOut(u) * w * (.3 + .6 * noise(i * 3 + seed)); puff(x + cos(a) * v, y + sin(a) * v * .4 - v * .1, w * (.2 + .28 * noise(i * 7 + seed)) * (.6 + u), (1 - u) * .9); } };
  const twinkle = (T, x, y, r, seed = 0) => { const a = max(0, sin(T * 3.2 + seed * 2.1)) ** 5; if (a < .02) return; X.globalAlpha = a; X.fillStyle = "#fffbe6"; X.beginPath(); for (let i = 0; i < 8; i++) { const b = i * PI / 4, q = i % 2 ? r * .14 : r * (.6 + a * .5); X.lineTo(x + cos(b) * q, y + sin(b) * q); } X.fill(); X.globalAlpha = 1; };
  const motes = (T, n = 34) => flat(() => { for (let i = 0; i < n; i++) { const y = H - (noise(i * 3) * H + T * (18 + noise(i) * 34)) % H, x = noise(i * 7) * W + sin(T * .7 + i) * 40; X.globalAlpha = .15 + .5 * max(0, sin(T * 1.6 + i)); X.fillStyle = "#ffe6a8"; X.beginPath(); X.arc(x, y, 1.6 + noise(i * 5) * 2.6, 0, 7); X.fill(); } X.globalAlpha = 1; });
  const gold = (T, n = 70, from = 0) => flat(() => { const t = T - from; if (t < 0) return; for (let i = 0; i < n; i++) { const s = noise(i * 3) * 1.6, v = 330 + noise(i) * 260, y = (t - s) * v - 60; if (t < s) continue; const yy = y % 1050 - 60, k = cos(t * (5 + noise(i) * 5) + i); X.save(); X.translate(noise(i * 7) * W + sin(t + i) * 20, yy); X.scale(max(.12, abs(k)), 1); X.fillStyle = "#a9691a"; X.beginPath(); X.arc(0, 0, 15, 0, 7); X.fill(); X.fillStyle = k > 0 ? "#ffd766" : "#f0b23f"; X.beginPath(); X.arc(0, 0, 12.5, 0, 7); X.fill(); X.fillStyle = "#fff3bf"; X.fillRect(-2.5, -7, 5, 14); X.restore(); } });
  const grad = (stops) => canvas(8, 900, (g) => { const f = g.createLinearGradient(0, 0, 0, 900); stops.forEach(([a, c]) => f.addColorStop(a, c)); g.fillStyle = f; g.fillRect(0, 0, 8, 900); });
  const NIGHT = grad([[0, "#0a0f38"], [.35, "#2a2262"], [.6, "#6b3a78"], [1, "#a8586a"]]), DAWN = grad([[0, "#3a3f8c"], [.25, "#a25f8e"], [.45, "#f0935c"], [.6, "#ffd58a"], [1, "#ffe9b4"]]);
  const heaven = (T, u) => { X.drawImage(NIGHT, 0, 0, W, H); for (let i = 0; i < 80; i++) { X.globalAlpha = (1 - u) * (.3 + .6 * abs(sin(T * 1.4 + i))); X.fillStyle = "#fff"; X.beginPath(); X.arc(noise(i * 7) * W, noise(i * 5) * 470, 1 + noise(i * 3) * 2.2, 0, 7); X.fill(); } X.globalAlpha = clamp(u); X.drawImage(DAWN, 0, 0, W, H); X.globalAlpha = 1; };
  /** A dune: its crest is y(x), lit from the side the sun is on. */
  const crest = (x, seed, y, k = 1) => y + sin(x * .0031 * k + seed) * 46 + sin(x * .0073 * k + seed * 2.7) * 15;
  const dune = (off, seed, y, light, dark, k = 1) => { const f = X.createLinearGradient(0, y - 60, 0, H + 40); f.addColorStop(0, light); f.addColorStop(1, dark); X.fillStyle = f; X.beginPath(); X.moveTo(-20, H + 60); for (let x = -20; x <= W + 20; x += 20) X.lineTo(x, crest(x + off, seed, y, k)); X.lineTo(W + 20, H + 60); X.fill(); X.strokeStyle = "rgba(255,226,160,.55)"; X.lineWidth = 4; X.beginPath(); for (let x = -20; x <= W + 20; x += 20) X.lineTo(x, crest(x + off, seed, y, k)); X.stroke();
    X.strokeStyle = "rgba(90,40,40,.12)"; X.lineWidth = 5; for (let r = 1; r < 6; r++) { X.beginPath(); for (let x = -20; x <= W + 20; x += 40) X.lineTo(x, crest(x + off + r * 60, seed, y, k) + r * 34 + sin(x * .02 + r) * 5); X.stroke(); } };

  const SEAT = [212, 262]; // on the throne, in the picture of the hall
  const throne = (T, key, d = 190, turn = 0) => face(key, SEAT[0], SEAT[1] + sin(T * 1.6) * 3, d, { turn });
  const valley = (T, zoom, x = 995, y = 440) => { X.save(); X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); X.drawImage(PICS.valley, -320, -200, 2240, 1300); };

  /* ================= THE CHOSEN ONE ================= */
  const PICK = 2 * BAR, RAISE = PICK + BAR, RISEN = RAISE + 2 * BAR, PARTY = RISEN + BAR;
  /** Where the beam of light is: from one to the next, right past the winner and back again. */
  const spot = (T) => { const n = all.length, w = won.up, far = (w + (n >> 1)) % n, S = [[0, 0], [.7, 0], [1.5, n - 1], [2.3, far], [3.0, (far + 1) % n], [3.7, w], [4.1, w], [4.35, (w + 1) % n], [5.1, (w + 1) % n], [5.5, w]], b = S.findIndex(([a]) => T < a); if (b < 0) return w; const [a0, v0] = S[max(0, b - 1)], [a1, v1] = S[b]; return lerp(v0, v1, ease((T - a0) / max(.01, a1 - a0))); };
  function choose(T) { // the choir holds its breath
    const u = ease(T / PICK), X0 = (k) => 420 + k * 144, s = spot(T); X.save(); camera(800, 520, lerp(1.02, 1.09, u)); place("hall"); veil("#0b0620", .5); throne(T, T > 4.1 && T < 5.4 ? "phx" : "ph", 200, sin(T * 1.6) * .06); beam(700, -60, X0(s), 880, 210, .75); glow(X0(s), 800, 210, .55);
    all.forEach((i, k) => { const lit = clamp(1 - abs(s - k) * 1.3), x = X0(k), y = 795 - lit * (18 + abs(sin(T * 9)) * 18); shadow(x, 862, 50); X.globalAlpha = 1; chip(i, x, y, 118 + lit * 34, { turn: lit * sin(T * 9) * .1 + (1 - lit) * -.05 }); if (lit < .7) { X.save(); X.globalAlpha = (1 - lit) * .42; X.filter = "none"; X.fillStyle = "#0b0620"; X.beginPath(); X.arc(x, y, 60 + lit * 17, 0, 7); X.fill(); X.restore(); } }); X.restore(); motes(T);
    say("Hmmm...", 800, 200, 130, T, .8, 2.4); say("Not you.", 800, 200, 120, T, 2.45, 3.7); say("You?", 800, 200, 130, T, 3.75, 4.45); say("...", 800, 180, 180, T, 4.6, 5.6);
  }
  function chosen(T) {
    const t = T - PICK, u = spring(t / .5); shake(t, 26, .6); X.save(); camera(860, 480, 1.2 + t * .03); place("hall"); X.restore(); veil("#1a0b2e", .3); rays(T * 2.5, 800, 500, 1300, .95); glow(800, 500, 620 + hop(T) * 60, .8); face("ph", 210, 420 - hop(T) * 16, 220, { turn: .1 }); face("cat", 1390, 420 - hop(T, 1) * 16, 190, { turn: -.1 });
    const half = Math.ceil(crowd.length / 2); row(T, crowd.slice(0, half), 800, 118, { x0: 0, x1: 560, from: PICK - 1 }); row(T, crowd.slice(half), 800, 118, { x0: 1040, x1: 1600, from: PICK - 1 }); shadow(800, 852, 190); chip(won.up, 800, lerp(860, 590, u) - hop(T) * 40, lerp(150, 400, u), { turn: twist(T) * .08 }); gold(T, 80, PICK); say(won.cheer, 800, 150, 190, T, PICK, RAISE); veil("#fff6d8", 1 - t / .3);
  }
  /** The Sphinx, carved with the winner's own face: 1100 wide, its feet at 640. */
  const SW = 1100, SH = SW * 318 / 660, FX = SW * .79 + 20, FY = 118 + SH * .37, FD = 330;
  const sphinx = won && canvas(SW + 200, 760, (g) => {
    const f = g.createLinearGradient(0, 640, 0, 740); f.addColorStop(0, "#e9b768"); f.addColorStop(1, "#8a5526"); g.fillStyle = f; g.fillRect(-10, 640, SW + 60, 100); g.fillStyle = "rgba(80,42,14,.5)"; g.fillRect(0, 686, SW + 50, 4); for (let i = 0; i < 26; i++) g.fillRect(i * 96 + 40, 640, 3, 46), g.fillRect(i * 96 - 8, 690, 3, 50); g.fillStyle = "rgba(255,236,180,.7)"; g.fillRect(0, 640, SW + 50, 5);
    g.drawImage(PICS.sphinx, 20, 118, SW, SH); const c = stars[won.up].chip, w = FD * 1.44, h = FD * 1.5, stone = canvas(720, 750, (s) => { s.drawImage(c, 0, 0); s.globalCompositeOperation = "color"; s.globalAlpha = .82; s.fillStyle = "#cf9444"; s.fillRect(0, 0, 720, 750); s.globalAlpha = .3; s.globalCompositeOperation = "multiply"; s.fillStyle = "#e0a75c"; s.fillRect(0, 0, 720, 750); s.globalAlpha = .32; s.strokeStyle = "#6d431a"; s.lineWidth = 3; for (let y = 60; y < 750; y += 74) { s.beginPath(); for (let x = 0; x <= 720; x += 30) s.lineTo(x, y + sin(x * .03 + y) * 3); s.stroke(); for (let x = (y / 74 | 0) % 2 * 60; x < 720; x += 120) { s.beginPath(); s.moveTo(x, y); s.lineTo(x + 2, y + 74); s.stroke(); } } s.globalAlpha = 1; s.globalCompositeOperation = "destination-in"; s.drawImage(c, 0, 0); });
    g.save(); g.shadowColor = "rgba(50,20,10,.6)"; g.shadowBlur = 26; g.shadowOffsetY = 10; g.drawImage(stone, FX - w / 2, FY - FD * .83, w, h); g.restore();
  });
  const COLS = 13, ROWS = 6, CW = (SW + 200) / COLS, CH = 760 / ROWS;
  const statue = (x, by, k, blocks = null) => { X.save(); X.translate(x, by); X.scale(k, k); X.translate(-(SW + 50) / 2, -740); if (!blocks) X.drawImage(sphinx, 0, 0); else blocks(); X.restore(); };
  function raise(T) { // giant stones from everywhere, on the drums, and the losers do the hard work
    const t = T - RAISE, u = t / (2 * BAR); valley(T, lerp(1.4, 1.2, ease(u)), 1000, lerp(420, 400, u)); X.restore(); veil("#0b0a2c", .22); glow(800, 560, 800, .4); shadow(800, 775, 560, .55);
    statue(800, 775, .92, () => { for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) { const up = ROWS - 1 - r, go = up * .82 + noise(r * 31 + c * 7) * .72, v = clamp((t - go) / .55); if (v <= 0) continue; const x = c * CW, y = r * CH, side = noise(c * 3 + r) < .5 ? -1 : 1, q = easeOut(v), dx = (1 - q) * side * (700 + noise(c + r * 5) * 500), dy = -(1 - q) * 260 - sin(q * PI) * 160; X.save(); X.translate(x + CW / 2 + dx, y + CH / 2 + dy); X.rotate((1 - q) * side * 3); X.drawImage(sphinx, x, y, CW, CH, -CW / 2, -CH / 2, CW + 1, CH + 1); X.restore(); } });
    for (let i = 0; i < 8; i++) poof(320 + i * 140, 775, ((t * 1.3 + noise(i)) % 1), 150, i * 3 + floor(t * 1.3 + noise(i)), 4); const n = crowd.length; crowd.forEach((i, k) => { const p = (t * .42 + k / n) % 1, right = k % 2, x = right ? lerp(1720, 1130, p) : lerp(-120, 470, p), y = 800 + (k % 3) * 20 - abs(sin(T * 8 + k)) * 16; shadow(x, 862 + (k % 3) * 12, 50); stands("stone", x, y - 72, 92, { turn: sin(T * 8 + k) * .1 }); chip(i, x, y, 112, { turn: (right ? -1 : 1) * .12 + sin(T * 8 + k) * .08 }); });
    face("phx", 130, 160 + sin(T * 3) * 6, 180, { turn: sin(T * 20) * .04 }); say("Bigger!", 800, 110, 150, T, RAISE + .2, RAISE + 2.0, { turn: -.03 }); say("No, bigger!", 860, 110, 150, T, RAISE + BAR, RAISE + BAR + 1.9, { turn: .03 }); veil("#fff6d8", max(1 - t / .25, (T - RISEN + .3) / .3));
  }
  const sunrise = (T, sx = 1060, sy = 330) => { X.drawImage(DAWN, 0, 0, W, H); rays(T, sx, sy, 1350, .95); glow(sx, sy, 700, .8); dune(300, 1.2, 640, "#f0b46c", "#a8623e"); };
  function risen(T) { // the dust clears
    const t = T - RISEN, u = easeOut(t / 2.7), z = lerp(2.5, 1.0, u); X.save(); X.translate(W / 2, H / 2); X.scale(z, z); X.translate(-lerp(1115, 800, u), -lerp(330, 450, u)); sunrise(T); statue(800, 850, 1.1); dune(900, 3.4, 800, "#dd9c58", "#8a4c34"); X.restore();
    for (let i = 0; i < 16; i++) { const v = clamp(t / 1.8), s = i % 2 ? 1 : -1; puff(800 + s * (100 + noise(i) * 700 + v * 800), 500 + noise(i * 3) * 400, 330, (1 - v) * .95); } motes(T); gold(T, 40, RISEN + .6); veil("#ffe9bd", 1 - t / .5);
  }
  function favourite(T) { // everybody comes to look
    const t = T - PARTY, END = PARTY + 2.5; sunrise(T); statue(800, 800, .98); chip(won.up, 600, 322 - hop(T) * 46, 130, { turn: twist(T) * .2 }); dune(900, 3.4, 780, "#dd9c58", "#8a4c34"); const half = Math.ceil(crowd.length / 2); row(T, crowd.slice(0, half), 800, 112, { from: PARTY + .2, x0: 250, x1: 800 }); row(T, crowd.slice(half), 800, 112, { from: PARTY + .2, x0: 800, x1: 1340 });
    const u = spring((t - .1) / .35), cross = T > END; if (t > .1) { face(cross ? "phx" : "ph", 130, lerp(1050, 760, u) - hop(T) * 14, 230, { turn: cross ? sin(T * 24) * .05 : .06 }); face("croc", 1475, lerp(1050, 770, u) - hop(T, 1) * 14, 200, { turn: -.08 }); } gold(T, 60, PARTY - 1); say("Pharaoh’s favourite!", 800, 96, 120, T, PARTY + .1, END); say("Should have been MY face!", 800, 96, 96, T, END + .1, WINLEN + 1);
  }

  const SCENES = [[0, choose], [PICK, chosen], [RAISE, raise], [RISEN, risen], [PARTY, favourite]];
  const len = WINLEN;
  return (T) => {
    X.setTransform(X.canvas.width / W, 0, 0, X.canvas.height / H, 0, 0); X.globalAlpha = 1; X.imageSmoothingQuality = "high"; X.fillStyle = "#d99a55"; X.fillRect(0, 0, W, H);
    const [, scene] = SCENES.findLast(([a]) => T >= a) || SCENES[0]; X.save(); scene(T); X.restore(); X.globalAlpha = 1;
    veil("#2a1a4e", max(1 - T / .4, (T - len + .35) / .3));
  };
}
