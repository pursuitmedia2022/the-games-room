// The two films of Mine's Bigger, both Kevin's own ideas (2026-12-26), set to "The Mighty Choir" with no spoken words.
// "The Golden City", the intro: "introduce a shining giant city in the desert. A pharoah asking his most trusted advisors to build him the biggest to get his favour... Really make it a
// special introduction". The advisors are whoever is playing. "The Chosen One", the winner's: "simply be the pharoah choosing one, and allowing a giant sphinx to be built (with the
// players face)". lib/film.js plays them; tools/sounds/minesbigger.py makes the soundtracks, and the scenes land on their bars.
// The pictures: tools/pyramid/filmart.py, the rest is drawn here. TO CHANGE ONE: edit the scenes, then film the slow TVs' copy again (tools/pyramid/film.mjs).
import { castOf } from "./film.js";

const W = 1600, H = 900, LEN = 36.12, WINLEN = 23.79;
const FONT = '"Cinzel Decorative"', DIR = "/brand/pyramid/", PICS = {}; let loading = null;
const pic = ([key, src]) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[key] = i; done(true); }; i.onerror = () => done(false); i.src = src; });
const STEPS = [0, 4, 8, 12, 16, 20, 24, 27, 30];
const FILES = [...["desert", "city", "hall", "big", "sphinx"].map((n) => [n, `${DIR}film/${n}.webp`]), ["valley", DIR + "valley.webp"], ["ph", DIR + "pharaoh.webp"], ["phx", DIR + "pharaoh-cross.webp"], ["croc", DIR + "croc.webp"], ["cat", DIR + "cat.webp"], ["stone", DIR + "stone.webp"],
  ...STEPS.map((n) => ["p" + n, `${DIR}full-${n}.webp`]), ["logo", "/brand/hubs/games/mines-bigger.webp"]];
/** Fetch everything the films need, while people are still in the lobby. */
const load = () => (loading ||= Promise.all([...FILES.map(pic), Promise.resolve(document.fonts?.load(`900 60px ${FONT}`)).catch(() => null)])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));

export const CITY_FILM = { look: "sands", label: "Mine's Bigger intro film", song: "goldencity", length: LEN, video: DIR + "film/intro.mp4", busy: 29.5, load, make: async (ctx, players) => intro(ctx, await castOf(players)) };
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
const BEAT = 60 / 76, BAR = BEAT * 4, IN = 9.18; // 76 beats a minute; IN = the whole choir comes in (intro)
const GOLD = "#ffd27a", INK = "#1a1033";

export const intro = (X, stars) => film(X, stars);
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

  /* ================= THE GOLDEN CITY ================= */
  function dawn(T) { // endless empty dunes, a very small caravan, and something shining behind the last one
    const u = ease((T - 1) / 7), up = ease((T - 6.6) / 2.6), sx = 1060; X.save(); X.translate(W / 2, H * .6); X.scale(1 + up * .35, 1 + up * .35); X.translate(-W / 2, -H * .6 + up * -40);
    heaven(T, u); rays(T, sx, 560, 900, u * .75); glow(sx, 570, lerp(200, 760, u), .25 + u * .8); if (up) { for (let i = 0; i < 9; i++) { const w = 60 + noise(i * 3) * 90, h = up * (60 + noise(i * 5) * 150), x = 820 + i * 62; X.fillStyle = "rgba(255,238,184,.75)"; X.beginPath(); if (i % 3 === 1) { X.moveTo(x - 9, 600); X.lineTo(x - 5, 580 - h); X.lineTo(x, 566 - h); X.lineTo(x + 5, 580 - h); X.lineTo(x + 9, 600); } else { X.moveTo(x - w, 620); X.lineTo(x, 610 - h * .9); X.lineTo(x + w, 620); } X.fill(); twinkle(T, x, 575 - h, 34, i); } }
    const c = (a, b) => { const p = a.map((v, i) => floor(lerp(v, b[i], u))); return `rgb(${p})`; };
    dune(T * 14, 1.2, 600, c([92, 52, 98], [246, 190, 112]), c([48, 26, 70], [186, 112, 70])); dune(T * 34, 4.1, 690, c([74, 40, 88], [232, 164, 90]), c([36, 20, 62], [150, 82, 58]));
    all.forEach((i, k) => { const x = 150 + T * 86 - k * 82, y = crest(x + T * 34, 4.1, 690); if (x < -60) return; X.globalAlpha = .35; shadow(x, y + 4, 30); X.globalAlpha = 1; chip(i, x, y - 30 - abs(sin(T * 5 + k * .9)) * 9, 58, { turn: sin(T * 5 + k * .9) * .12 }); });
    dune(T * 74, 2.6, 830, c([44, 24, 66], [196, 122, 72]), c([22, 12, 44], [96, 48, 44])); X.restore(); motes(T, 26);
    say("Egypt", 800, 250, 190, T, 1.0, 5.6); say("quite a while ago", 800, 372, 62, T, 2.6, 5.6, { fill: "#ffe7b4" }); veil("#fff6d8", (T - 8.75) / .43);
  }
  const TIPS = [[215, 185], [655, 190], [1090, 95], [1445, 200], [170, 335], [640, 325], [1290, 330], [950, 445], [1210, 470], [350, 480]];
  function reveal(T) { // and there it is
    const t = T - IN, u = easeOut(t / 3.4); X.save(); camera(lerp(1000, 860, u), lerp(260, 420, u), lerp(1.55, 1.04, u)); place("desert"); rays(T, 1135, 105, 1150, .8); glow(1135, 105, 620 + sin(T * 3) * 30, .8); TIPS.forEach(([x, y], i) => twinkle(T, x, y, 46, i)); X.restore();
    const low = easeIn(t / 2.6) * 420; X.save(); X.translate(0, low); dune(690 + t * 30, 2.6, 740, "#e2a35f", "#7a4430"); all.forEach((i, k) => { const x = 240 + k * 160, y = crest(x + 690 + t * 30, 2.6, 740); chip(i, x, y - 44 - hop(T, k) * 26, 104, { turn: twist(T, k) * .12 }); }); X.restore(); motes(T); veil("#fff6d8", 1 - t / .7);
  }
  const birds = (T) => { X.strokeStyle = "rgba(60,50,80,.7)"; X.lineWidth = 4; X.lineCap = "round"; for (let i = 0; i < 7; i++) { const x = (T * 130 + i * 74 - 500) % 2000, y = 190 + abs(i - 3) * 26 + sin(T * 2 + i) * 14, w = 16 + sin(T * 9 + i) * 8; X.beginPath(); X.moveTo(x - 17, y - w * .5); X.quadraticCurveTo(x - 6, y - w * .7, x, y); X.quadraticCurveTo(x + 6, y - w * .7, x + 17, y - w * .5); X.stroke(); } };
  function flyover(T) { // over the waterfalls, up to the palace
    const t = T - IN - BAR, u = ease(t / 3.3); X.save(); camera(lerp(460, 1010, u), lerp(640, 130, u), lerp(1.55, 2.3, easeIn(t / 3.2) * .75 + u * .25)); place("city"); [[330, 160], [560, 150], [895, 90], [1300, 170], [200, 340], [540, 345], [1190, 370], [860, 430]].forEach(([x, y], i) => twinkle(T, x, y, 40, i)); X.restore(); birds(T);
    for (let i = 0; i < 7; i++) { const x = 1900 - ((noise(i * 3) * 2400 + t * (520 + noise(i) * 420)) % 2500), y = 120 + noise(i * 7) * 760, r = 190 + noise(i * 5) * 190; X.globalAlpha = .34; X.drawImage(mist, x - r * 1.6, y - r * .6, r * 3.2, r * 1.2); X.globalAlpha = 1; } rays(T, 1150, -40, 1200, .5); motes(T); veil("#fff6d8", max(1 - t / .25, (t - 2.85) / .3));
  }
  const mist = canvas(300, 140, (g) => { for (let i = 0; i < 16; i++) { const x = 50 + noise(i) * 200, y = 55 + noise(i * 3) * 34, r = 24 + noise(i * 5) * 28, f = g.createRadialGradient(x, y, 0, x, y, r); f.addColorStop(0, "rgba(255,255,255,.6)"); f.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = f; g.fillRect(0, 0, 300, 140); } });
  /** Two golden doors, sliding open. */
  const leaf = canvas(800, 900, (g) => { let f = g.createLinearGradient(0, 0, 800, 900); f.addColorStop(0, "#c98a2e"); f.addColorStop(.4, "#f6cf73"); f.addColorStop(.6, "#d79a3a"); f.addColorStop(1, "#7d4a14"); g.fillStyle = f; g.fillRect(0, 0, 800, 900); for (const [x, y, w, h] of [[50, 50, 700, 230], [50, 320, 700, 260], [50, 620, 700, 230]]) { g.fillStyle = "rgba(90,48,10,.55)"; g.fillRect(x, y, w, h); g.fillStyle = "#1f3f8f"; g.fillRect(x + 14, y + 14, w - 28, h - 28); g.strokeStyle = "#ffdf8c"; g.lineWidth = 6; g.strokeRect(x + 26, y + 26, w - 52, h - 52); g.drawImage(PICS.logo, 238, 594, 486, 66, x + 40, y + h / 2 - 42, w - 80, 84); } g.fillStyle = "rgba(50,20,0,.5)"; g.fillRect(790, 0, 10, 900); });
  const doors = (u) => flat(() => { const x = easeIn(u) * 840; if (u >= 1) return; X.drawImage(leaf, -x, 0); X.save(); X.translate(W, 0); X.scale(-1, 1); X.drawImage(leaf, -x, 0); X.restore(); const w = x * 2; if (w > 0) { X.fillStyle = "rgba(255,244,200,.8)"; X.fillRect(800 - x - 6, 0, 6, H); X.fillRect(800 + x, 0, 6, H); } });
  const SEAT = [212, 262]; // on the throne, in the picture of the hall
  const throne = (T, key, d = 190, turn = 0) => face(key, SEAT[0], SEAT[1] + sin(T * 1.6) * 3, d, { turn });
  const HUSH = IN + 2 * BAR, BOAST = HUSH + 2 * BAR; // the doors open; the drums come back
  function court(T) { // his most trusted advisors
    const t = T - HUSH, near = ease((T - HUSH - 2.0) / 1.1), swell = clamp((T - BOAST + 1.9) / 1.9); X.save(); camera(lerp(800, 330, near), lerp(450, 330, near), lerp(lerp(1.16, 1.04, easeOut(t / 1.6)), 1.75, near)); place("hall"); beam(120, -40, SEAT[0], 420, 420, .5); throne(T, "ph", 190, sin(T * 1.2) * .04);
    const bow = clamp((t - 1.05) / .3) * clamp((2.1 - t) / .3); all.forEach((i, k) => { const x = 480 + k * 134, y = 790 + (k % 2) * 16; shadow(x, y + 58, 48); chip(i, x, y + bow * 16, 112, { turn: bow * (k < 4 ? -.42 : -.36), sy: 1 - bow * .1 }); }); X.restore(); motes(T);
    if (near > .3) flat(() => { const a = clamp((near - .3) / .5), n = T < 19.75 ? 0 : 1, s = spring((T - (n ? 19.75 : 17.9)) / .45), w = (n ? 660 : 290) * s; X.globalAlpha = a; rays(T, 1120, 380, 520 + swell * 240, .8 * a); glow(1120, 380, 420 + swell * 200, .5 * a); X.globalAlpha = a; stands("big", 1120, 380 + (n ? 270 : 120) + sin(T * 2) * 8, max(1, w)); twinkle(T, 1120, 380 - (n ? 300 : 130), 90, 1); });
    say("Build me a pyramid.", 900, 760, 96, T, 17.75, 19.65); say("The biggest", 860, 715, 130, T, 19.8, BOAST); say("wins my favour.", 860, 815, 84, T, 20.45, BOAST); doors((t - .12) / .95); veil("#fff6d8", 1 - t / .2);
  }
  function boast(T) { // everybody at once
    const t = T - BOAST, n = min(3, floor(t / BEAT)), s = t - n * BEAT; shake(s, 12, .3); X.save(); camera(1120, 520, 1.32 + t * .02); place("hall"); X.restore(); veil("#0b0620", .28); rays(T, 200 + n * 400, 330, 640, .5);
    for (let q = 0; q <= n; q++) { const i = q % stars.length, u = spring((t - q * BEAT) / .35), x = 200 + q * 400, w = 150 + q * 95; stands("big", x, lerp(760, 610, u) + sin(T * 3 + q) * 6, w * u); twinkle(T, x, 610 - w * .9, 60, q); }
    [0, 1, 2, 3].forEach((q) => { const i = q % stars.length, x = 200 + q * 400, on = q === n; shadow(x, 838, 82); chip(i, x, 730 - (on ? hop(T) * 34 : q > n ? 0 : hop(T, q) * 10), on ? 196 : 168, { turn: on ? sin(T * 22) * .06 : q > n ? -.08 : .1 }); });
    say(["Mine’s big!", "Mine’s bigger!", "Mine’s BIGGER!", "No, mine is!"][n], [430, 640, 960, 1010][n], 120 + (n % 2) * 26, [100, 112, 128, 146][n], T, BOAST + n * BEAT, BOAST + (n + 1) * BEAT + (n === 3 ? 0 : .02), { turn: n % 2 ? .03 : -.03 });
  }
  const RUSH = BOAST + BAR, BUILD = RUSH + BAR, LAST = BUILD + BAR;
  function rush(T) { // out of the doors, all of them, all at once
    const t = T - RUSH; shake(t, 14, .4); X.save(); X.translate(sin(T * 31) * 4, cos(T * 27) * 5); camera(800, 520, 1.04); place("hall"); throne(T, "phx", 200 + hop(T) * 16, sin(T * 26) * .06); X.restore();
    all.forEach((i, k) => { const d = 150 + (k % 3) * 24, x = -140 - (k * 7 % 8) * 120 + t * (900 + (k % 3) * 60) + (t < .5 ? 330 : 330), y = 640 + (k % 3) * 80 - abs(sin(T * 11 + k)) * 56; for (let q = 0; q < 4; q++) puff(x - 90 - q * 52, 730 + (k % 3) * 78, 52 - q * 7 + noise(q + k + floor(T * 12)) * 16, .75 - q * .16); shadow(x, 722 + (k % 3) * 84, d * .4); if (k % 3 === 0) stands("stone", x + 4, y - d * .74, 84, { turn: sin(T * 11 + k) * .2 }); chip(i, x, y, d, { turn: .2 + sin(T * 11 + k) * .16 }); });
    const cx = -1500 + t * 1010; for (let q = 0; q < 5; q++) puff(cx - 120 - q * 60, 800, 76 - q * 9, .8 - q * .14); shadow(cx, 838, 110); face("croc", cx, 720 - abs(sin(T * 9)) * 50, 270, { turn: .16 + sin(T * 9) * .12 }); say("Hurry up!", 960, 150, 170, T, RUSH + .1, RUSH + 1.7, { turn: -.03 }); say("Snap! Snap!", 1040, 170, 130, T, RUSH + 1.85, BUILD, { turn: .04 }); veil("#fff6d8", 1 - t / .15);
  }
  const PLOTS = [...[632, 886, 1137, 1390].map((x) => [x, 442, 186]), ...[588, 888, 1188, 1474].map((x) => [x, 612, 250])]; // the sites in the game (lib/pyramidstage.js), and how wide a picture is on each
  const SIZE = (k) => 1 - ((k * 5) % 8) * .055; // nobody's is quite the same
  const valley = (T, zoom, x = 995, y = 440) => { X.save(); X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); X.drawImage(PICS.valley, -320, -200, 2240, 1300); };
  function sites(T, u, stones = true) { // u = how far they have got, 0 to 1
    PLOTS.forEach(([x, y, w], k) => { const p = clamp(u * 1.12 - ((k * 3) % 8) * .014) * (STEPS.length - 1), n = floor(p), f = p - n, h = w * 500 / 520, q = SIZE(k) * w / 520; glow(x, y - 30, w * .8, .3 + .1 * sin(T * 6 + k)); const land = f < .3 && n > 0 ? (1 - f / .3) * .06 : 0; at(x, y, () => X.drawImage(PICS["p" + STEPS[n]], -260 * q, -440 * q, 520 * q, 500 * q), { sx: 1 + land, sy: 1 - land }); if (n === STEPS.length - 1) twinkle(T, x, y - h * .8 * SIZE(k), 60, k);
      if (stones && n < STEPS.length - 1) for (let j = 0; j < 3; j++) { const v = (T * 2.2 + j / 3 + noise(k * 3 + j)) % 1, side = j % 2 ? 1 : -1, sx = x + side * w * .8 * (1 - v), sy = y - (n + 1) * h * .085 - sin(v * PI) * w * .5; X.globalAlpha = min(1, (1 - v) * 6); stands("stone", sx, sy, w * .17, { turn: v * 5 * side }); X.globalAlpha = 1; }
      if (land) poof(x, y - 6, f / .3 * .9 + .05, w * .7, k + n, 5); if (stones && all[k] != null) chip(all[k], x - w * .43, y - w * .02 - hop(T, k) * w * .14, w * .36, { turn: twist(T, k) * .2 }); });
  }
  function build(T) { // a thousand torches, and stones flying everywhere
    const t = T - BUILD, u = t / BAR; valley(T, lerp(1.9, 1.4, easeOut(t / 2.6)), 995, lerp(510, 440, ease(t / 2))); sites(T, .04 + u * 1.12); X.restore(); say("Mine’s bigger!", [520, 1080, 520, 1080][floor(t / BEAT) % 4], 120, 92, T, BUILD + floor(t / BEAT) * BEAT, BUILD + (floor(t / BEAT) + 1) * BEAT, { turn: floor(t / BEAT) % 2 ? .04 : -.04 }); veil("#fff6d8", 1 - t / .2);
  }
  function title(T) { // up out of the sand, with the sun behind it
    const t = T - LAST, u = spring(t / .55), GAG = 34.35; shake(t - .12, 34, .8); valley(T, 1.4); sites(T, 1, false); X.restore(); veil("#0b0a2c", .5 * clamp(t / .3)); rays(T, 800, 330, 1250, clamp(t / .4)); glow(800, 330, 760, .65);
    const w = lerp(900, 730, ease((T - GAG + .1) / .3)), h = w * 664 / 969; at(800, lerp(1300, 62 + h, u), () => X.drawImage(PICS.logo, -w / 2, -h, w, h)); if (T < GAG) { twinkle(T, 905, 120, 90, 2); twinkle(T, 560, 420, 70, 4); twinkle(T, 1090, 520, 70, 6); } for (let i = 0; i < 16; i++) poof(120 + i * 92, 850, (t - .05 - noise(i) * .15) / 1.5, 300, i * 5, 6);
    const half = Math.ceil(stars.length / 2), y = 800; row(T, all.slice(0, half), y, 122, { from: LAST + .75, x0: 10, x1: 640 }); row(T, all.slice(half), y, 122, { from: LAST + .75, x0: 960, x1: 1590 });
    if (T > GAG) { const v = spring((T - GAG) / .3), d = 250; shadow(800, 884, 110); face("ph", 800, lerp(1100, 762, v), d, { turn: sin(T * 14) * .03 }); say("Well? Get building!", 800, 590, 92, T, GAG + .12, LEN + 1); } veil("#fff6d8", 1 - t / .35);
  }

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

  const SCENES = won ? [[0, choose], [PICK, chosen], [RAISE, raise], [RISEN, risen], [PARTY, favourite]]
    : [[0, dawn], [IN, reveal], [IN + BAR, flyover], [HUSH, court], [BOAST, boast], [RUSH, rush], [BUILD, build], [LAST, title]];
  const len = won ? WINLEN : LEN;
  return (T) => {
    X.setTransform(X.canvas.width / W, 0, 0, X.canvas.height / H, 0, 0); X.globalAlpha = 1; X.imageSmoothingQuality = "high"; X.fillStyle = "#d99a55"; X.fillRect(0, 0, W, H);
    const [, scene] = SCENES.findLast(([a]) => T >= a) || SCENES[0]; X.save(); scene(T); X.restore(); X.globalAlpha = 1;
    veil("#2a1a4e", max(1 - T / .4, (T - len + .35) / .3));
  };
}
