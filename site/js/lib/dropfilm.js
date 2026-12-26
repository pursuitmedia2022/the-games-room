// "Is That It?", the intro film of Mine's Bigger (Kevin 2026-12-26: "around 10 seconds", "using the chorus with no words"; on this story: "yes please love it"). Nobody talks.
// The Pharaoh is bored. A player drops off one tiny stone, and one eyebrow goes up. The chorus: everybody's tower races up past the pyramids and into the stars, the Pharaoh's jaw
// drops, the tallest tower starts to wobble, and the logo lands. The players are whoever is playing. lib/film.js plays it; the sound is mybigger() in tools/sounds/shortintros.py.
// The Pharaoh is a blank face and a beard (tools/pyramid/introart.py); eyes, brows and mouth are drawn here, so they can move. The winner's film is in lib/pyramidfilm.js.
// TO CHANGE IT: edit, then film the TVs' copy again (tools/pyramid/film.mjs) and its still (tools/films/stills.py pyramid).
import { castOf } from "./film.js";
import { stonesFor, skyAt } from "./dropstage.js";

const W = 1600, H = 900, LEN = 12.3, DIR = "/brand/pyramid/", PICS = {}; let loading = null;
const FILES = [["throne", DIR + "film/throne.webp"], ["blank", DIR + "film/ph-blank.webp"], ["beard", DIR + "film/ph-beard.webp"], ["palace", DIR + "drop/palace.webp"], ["stones", DIR + "drop/stones.webp"], ["logo", "/brand/hubs/games/mines-bigger.webp"],
  ...[0, 1, 2, 3].map((i) => ["cloud" + i, `${DIR}drop/cloud${i}.webp`]), ["isle1", DIR + "drop/isle1.webp"], ["isle3", DIR + "drop/isle3.webp"]];
const pic = ([key, src]) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[key] = i; done(true); }; i.onerror = () => done(false); i.src = src; });
/** Fetch everything the film needs, while people are still in the lobby. */
const load = () => (loading ||= Promise.all(FILES.map(pic)).then((l) => { const ok = l.every(Boolean); if (!ok) loading = null; return ok; }));
export const DROP_FILM = { look: "sands", label: "Mine's Bigger intro film", song: "mybigger", length: LEN, video: DIR + "film/intro.mp4", busy: 5, load, make: async (ctx, players) => intro(ctx, await castOf(players, ["shock", "sly"])) };

const { sin, cos, abs, PI, floor, min, max } = Math;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3, easeIn = (t) => clamp(t) ** 3, ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - floor(s); };
const canvas = (w, h, fn) => { const c = document.createElement("canvas"); c.width = w; c.height = h; fn(c.getContext("2d")); return c; };

// The song lands on these: 76 beats a minute, four to a bar
const BEAT = 60 / 76, CLINK = 2.2, LOOK = 2.5, RACE = 3.5, JAW = RACE + 4 * BEAT, WOBBLE = JAW + 2 * BEAT, LOGO = RACE + 8 * BEAT, BONK = LOGO + BEAT;

export function intro(X, stars) {
  const stones = stars.map((s) => stonesFor(s.color, PICS.stones)), n = stars.length, X0 = (k) => 800 + (k - (n - 1) / 2) * 194, ORDER = [3, 5, 1, 7, 4, 2, 6, 0].filter((k) => k < n); // the first player gets a place near the middle
  const flat = (fn) => { const q = X.canvas.width / W; X.save(); X.setTransform(q, 0, 0, q, 0, 0); fn(); X.restore(); }; // stays put while the camera moves
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  const camera = (x, y, z) => { X.translate(W / 2, H / 2); X.scale(z, z); X.translate(-clamp(x, 800 / z, W - 800 / z), -clamp(y, 450 / z, H - 450 / z)); };
  const shake = (t, much = 16, long = .5) => { if (t >= 0 && t < long) { const k = much * (1 - t / long); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const veil = (color, a) => { if (a > 0) flat(() => { X.globalAlpha = clamp(a); X.fillStyle = color; X.fillRect(0, 0, W, H); }); };
  const shadow = (x, y, w, a = .34) => { X.fillStyle = `rgba(50,24,8,${a})`; X.beginPath(); X.ellipse(x, y, max(1, w), max(1, w * .14), 0, 0, 7); X.fill(); };
  /** One of the players. x, y = the middle of the chip, d = how wide it is. */
  const chip = (k, x, y, d, { face = "chip", ...o } = {}) => at(x, y, () => X.drawImage(stars[k][face] || stars[k].chip, -d * .72, -d * .83, d * 1.44, d * 1.5), o);
  /** A stone in a player's colour, standing on by. */
  const stone = (k, kind, x, by, w, o) => at(x, by, () => { const s = stones[k], cw = s.width / 2, ch = s.height / 5, h = w * ch / cw; X.drawImage(s, (kind % 2) * cw, floor(kind / 2) * ch, cw, ch, -w / 2, -h, w, h); }, o);
  const lamp = canvas(256, 256, (g) => { const f = g.createRadialGradient(128, 128, 0, 128, 128, 128); f.addColorStop(0, "rgba(255,248,214,1)"); f.addColorStop(.25, "rgba(255,226,150,.7)"); f.addColorStop(1, "rgba(255,170,60,0)"); g.fillStyle = f; g.fillRect(0, 0, 256, 256); });
  const glow = (x, y, r, a = 1) => { if (a <= 0) return; X.save(); X.globalAlpha = clamp(a); X.globalCompositeOperation = "lighter"; X.drawImage(lamp, x - r, y - r, r * 2, r * 2); X.restore(); };
  const ball = canvas(256, 256, (g) => { for (let i = 0; i < 22; i++) { const a = noise(i) * 7, r = noise(i * 3) * 62, q = 34 + noise(i * 7) * 26, x = 128 + cos(a) * r, y = 128 + sin(a) * r * .9, f = g.createRadialGradient(x - q * .2, y - q * .35, 0, x, y, q); f.addColorStop(0, "rgba(255,248,232,.9)"); f.addColorStop(.5, "rgba(244,224,190,.5)"); f.addColorStop(1, "rgba(220,190,150,0)"); g.fillStyle = f; g.beginPath(); g.arc(x, y, q, 0, 7); g.fill(); } });
  const puff = (x, y, r, a = 1) => { X.globalAlpha = clamp(a); X.drawImage(ball, x - r, y - r, r * 2, r * 2); X.globalAlpha = 1; };
  const poof = (x, y, u, w, seed = 0, many = 10) => { if (u <= 0 || u >= 1) return; for (let i = 0; i < many; i++) { const a = noise(i + seed) * 7, v = easeOut(u) * w * (.3 + .6 * noise(i * 3 + seed)); puff(x + cos(a) * v, y + sin(a) * v * .4 - v * .1, w * (.2 + .28 * noise(i * 7 + seed)) * (.6 + u), (1 - u) * .9); } };

  /* ---------- the Pharaoh ---------- */
  // In the units of the picture, 702 x 654, eyes at 272 and 447, 316. lid: 0 open, 1 shut. wide: 0 to 1, a fright. brow: 0 to 1, his left one goes up. jaw: 0 to 1. lx, ly: where he looks. sad: the corners of the mouth
  const drawn = (color, w, path, hi = "rgba(255,255,255,.22)") => { X.lineCap = X.lineJoin = "round"; X.shadowColor = "rgba(70,25,5,.45)"; X.shadowBlur = 7 * X.getTransform().a; X.shadowOffsetY = 4 * X.getTransform().a; X.strokeStyle = color; X.lineWidth = w; X.beginPath(); path(); X.stroke(); X.shadowColor = "transparent"; X.save(); X.translate(0, -w * .2); X.strokeStyle = hi; X.lineWidth = w * .2; X.beginPath(); path(); X.stroke(); X.restore(); };
  function pharaoh(x, y, d, { lid = 0, wide = 0, brow = 0, jaw = 0, lx = 0, ly = 0, sad = 0, turn = 0, sy = 1 } = {}) {
    at(x, y, () => { X.scale(d / 702, d / 702); X.translate(-351, -340); X.drawImage(PICS.blank, 0, 0);
      for (const s of [0, 1]) { const ex = [272, 447][s], out = s ? 1 : -1, up = s ? brow : 0, r = lerp(27, 37, wide), ey = 316 - wide * 6; X.save(); X.translate(ex, ey); X.scale(out, 1); // drawn once, and mirrored for the other side
        X.save(); X.beginPath(); X.rect(-60, lerp(-60, r * .86, lid), 120, 120); X.clip(); const g = X.createRadialGradient(lx * 5 * out - 6 * out, ly * 6 - 10, 2, lx * 5 * out, ly * 6, r); g.addColorStop(0, "#4a4340"); g.addColorStop(.45, "#17120f"); g.addColorStop(1, "#050303"); X.fillStyle = g; X.shadowColor = "rgba(70,25,5,.45)"; X.shadowBlur = 6; X.beginPath(); X.ellipse(lx * 5 * out, ly * 6, r, r * (1 + wide * .08), 0, 0, 7); X.fill(); X.shadowColor = "transparent";
        X.fillStyle = "#fff"; X.beginPath(); X.ellipse((lx * 13 + 7) * out * (s ? 1 : 1), ly * 15 - 7, r * .27, r * .31, 0, 0, 7); X.fill(); X.restore();
        const ly0 = lerp(-r * .92, r * .86, lid), arch = (1 - lid) * 9 + wide * 5; // the eyelid's black line, ending in his little wing
        drawn("#15100e", 10, () => { X.moveTo(-r - 6, ly0 + 5); X.quadraticCurveTo(0, ly0 - arch, r + 5, ly0 + 1); X.lineTo(r + 27, ly0 - 12); });
        const by = -58 - wide * 26 - up * 24 + lid * 9 * (1 - up), tilt = up * -12 + sad * 8; // and the brow
        drawn("#15100e", 14, () => { X.moveTo(-32, by + 10 - tilt * .4 - wide * 5); X.quadraticCurveTo(2, by - 11 - up * 13 - wide * 10, 38, by + 7 + tilt * .3 + wide * 3); }); X.restore(); }
      const drop = jaw * 48;
      if (jaw > .04) { const h = 8 + jaw * 52, w = 38 - jaw * 4; X.save(); X.shadowColor = "rgba(70,25,5,.4)"; X.shadowBlur = 8; X.fillStyle = "#3a0d12"; X.beginPath(); X.ellipse(362, 404 + h * .75, w, h, 0, 0, 7); X.fill(); X.shadowColor = "transparent"; X.clip(); X.fillStyle = "#d4575e"; X.beginPath(); X.ellipse(362, 404 + h * 1.72, w * .85, h * .55, 0, 0, 7); X.fill(); X.restore(); X.strokeStyle = "#15100e"; X.lineWidth = 7; X.beginPath(); X.ellipse(362, 404 + h * .75, w, h, 0, 0, 7); X.stroke(); }
      else drawn("#15100e", 11, () => { X.moveTo(318, 416 + sad * 8); X.quadraticCurveTo(364, 414 - sad * 7 + (1 - sad) * 18, 410, 408 + sad * 14); });
      X.drawImage(PICS.beard, 305, 450 + drop); }, { turn, sy });
  }
  const small = canvas(400, 225, (g) => g.drawImage(PICS.throne, 0, 0, 400, 225)), soft = canvas(400, 225, (g) => { for (let i = 0; i < 24; i++) { const a = i * 2.4, r = 5 * Math.sqrt((i + .5) / 24); g.globalAlpha = 1 / (i + 1); g.drawImage(small, cos(a) * r, sin(a) * r); } }); // the throne room out of focus, behind the logo
  const blink = (T, ...when) => max(0, ...when.map((t) => 1 - abs(T - t) / .11));

  /* ---------- one: is that it? ---------- */
  const SEAT = [800, 505], room = () => X.drawImage(PICS.throne, 0, 0, W, H);
  const seated = (o, d = 330) => { shadow(SEAT[0], 652, 130, .5); pharaoh(SEAT[0], SEAT[1], d, o); };
  function bored(T) {
    const z = 1.02 + T * .03, nod = ease(T / 1.2) * (1 - ease((T - 1.35) / .15)); X.save(); camera(800, 500, z); room();
    seated({ lid: lerp(.5, .66, nod) + .34 * max(blink(T, .62), 0), sad: 1, ly: T > CLINK - .1 ? .9 : .3, lx: T > 1.4 ? .7 : 0, turn: sin(T * 1.1) * .015 + nod * .05, sy: 1 + sin(T * 2.4) * .006 });
    const k = 0, u = clamp((T - 1.25) / .62), hops = u * 2, x = lerp(1700, 1120, u), y = 742 - abs(sin(hops * PI)) * 90, tip = ease((T - 1.86) / .16) * (1 - ease((T - 2.25) / .2)); // in they hop, with it on their head
    if (T > 1.25) { shadow(x, 812, 70); chip(k, x, y, 150, { turn: -tip * .5, face: T > CLINK + .1 ? "sly" : "chip" }); const f = clamp((T - 1.95) / (CLINK - 1.95)), b = T > CLINK ? abs(sin(clamp((T - CLINK) / .24) * PI)) * 16 * (T < CLINK + .24) : 0, sx = f ? lerp(x - 60, 800, f) : x - tip * 62, sy = f ? lerp(y - 88, 838, easeIn(f)) - sin(f * PI) * 70 - b : y - 88 + tip * 22; if (f) shadow(804, 838, 66 * f, .45); stone(k, 1, sx, sy, 100, { turn: f ? -(1 - f) * 1.4 : -tip * .5 }); poof(800, 836, (T - CLINK) / .4, 46, 3, 6); }
    X.restore();
  }
  function eyebrow(T) { // look at it. Look at them.
    const t = T - LOOK, up = spring((t - .38) / .22); X.save(); camera(800, 520, 1.95 + t * .06); room(); seated({ lid: .5 - up * .08 + .5 * blink(T, LOOK + .22), brow: up, sad: 1, ly: t < .3 ? 1 : .55, lx: t < .3 ? .75 : 1, turn: up * -.035 }); X.restore();
  }

  /* ---------- two: everybody's tower at once ---------- */
  const SW = 116, SH = SW * 98 / 320 * .93, BASE = 742, TOP = 86; // a stone, the floor, and how many the tallest gets to
  const lead = (t) => 1 + TOP * clamp(t / 3.5) ** 1.75;
  const height = (k, t) => { const gap = k ? 1.2 + noise(k * 5) * 6.5 : 0; return max(.01, lead(t) - gap * clamp(t / 1.5) + (k ? sin(t * 3.1 + k * 2) * 1.5 * clamp(t) : 0)); };
  const STARS = Array.from({ length: 90 }, (_, i) => [noise(i * 7) * W, noise(i * 5) * 1100, .8 + noise(i * 3) * 2]);
  /** The world behind the towers: up = how far the camera has climbed. */
  function sky(up, T) {
    const a = up / SH, g = X.createLinearGradient(0, 0, 0, H); for (let i = 0; i <= 4; i++) g.addColorStop(i / 4, skyAt(max(-6, a + (BASE - i * H / 4) / SH) * .82)); X.fillStyle = g; X.fillRect(-60, -60, W + 120, H + 120);
    const s = clamp((a - 42) / 20); if (s) { X.fillStyle = "#fff"; for (const [x, y, r] of STARS) { X.globalAlpha = s * (.5 + .5 * sin(T * 2 + x)); X.beginPath(); X.arc(x, (y + up * .12) % 1100 - 100, r, 0, 7); X.fill(); } X.globalAlpha = 1; }
    const w = 1800, h = w * PICS.palace.height / PICS.palace.width, y = BASE + 10 - h * .84 + up * .8; if (y < H) { X.drawImage(PICS.palace, 800 - w / 2, y, w, h); pharaoh(802, y + h * .618, 92, { wide: clamp(up / 40), jaw: clamp(up / 160) * .6, ly: -.8 }); }
    for (const [key, at, x, size, near] of [["isle1", 1900, 1300, 460, .62], ["isle3", 2350, 330, 360, .62], ["cloud0", 1500, 260, 620, .8], ["cloud1", 1750, 1230, 700, .85], ["cloud2", 2050, 640, 560, .8], ["cloud3", 2500, 1380, 620, .85], ["cloud0", 2900, 420, 700, .85], ["cloud1", 3500, 1150, 640, .8]]) { const y = 450 + (up - at) * near; if (y < -400 || y > 1300) continue; const c = PICS[key], q = size * c.height / c.width; X.drawImage(c, x - size / 2, y - q / 2, size, q); }
  }
  function tower(k, x, up, high, T, bend = () => 0) {
    const from = max(0, floor((up + BASE - H) / SH)), full = floor(high), f = high - full; X.fillStyle = "rgba(24,10,4,.13)"; if (from < full) { if (!bend(full)) X.fillRect(x - SW / 2 - 9, up + BASE - full * SH, SW + 18, (full - from) * SH); }
    if (!from) shadow(x + 14, BASE + up + 2, SW * .66); for (let j = from; j < full; j++) stone(k, j % 10 === 9 ? 9 : floor(noise(j * 3 + k * 11) * 9), x + bend(j) + (noise(j * 7 + k) - .5) * 9, BASE + up - j * SH + 2, SW, { turn: (bend(j + 1) - bend(j)) / SH * .9 });
    if (f > .02) stone(k, full % 10 === 9 ? 9 : floor(noise(full * 3 + k * 11) * 9), x, BASE + up - full * SH + 2, SW, { sy: f }); // the next one, sliding in under them
    return BASE + up - full * SH - f * SH;
  }
  function race(T) {
    const t = T - RACE, up = max(0, lead(t) * SH - 380); X.save(); shake(t, 18, .45); X.translate(0, sin(T * 40) * 2.5 * clamp(t / 2)); sky(up, T);
    ORDER.forEach((slot, i) => { const k = [...Array(n).keys()][(i + 1) % n], place = k ? ORDER[(k - 1) % n] === 3 ? 0 : ORDER[k - 1] : 3, x = X0(place), h = height(k, t), y = tower(k, x, up, h, T), b = abs(sin((T - RACE) / BEAT * PI * 2 + k)); poof(x, BASE + up, t / .7, 130, k * 5, 7);
      const sp = clamp((t - .8) / .8); for (let q = 0; q < 3; q++) puff(x + (noise(q + floor(T * 14) + k * 3) - .5) * 120, y + 26 + q * 34, 34 - q * 7, sp * .5); chip(k, x, y - 50 - b * 14, 108, { turn: sin(T * 9 + k * 2) * .09, sy: 1 - b * .03 }); }); X.restore(); veil("#fff6d8", 1 - t / .2);
  }

  /* ---------- three: his jaw ---------- */
  function jaw(T) {
    const t = T - JAW, u = spring((t - .1) / .34), z = lerp(1.35, 1.95, ease(t / 1.3)); X.save(); camera(800, 510, z); room();
    seated({ wide: u, jaw: .1 + u * .9 * (.96 + sin(T * 17) * .04), ly: lerp(-.4, -1, u), turn: sin(T * 26) * .008, sy: 1 + u * .025 });
    for (const [x, k] of [[352, 1 % n], [1248, 2 % n]]) { const s = t * 900, a = floor(s / 52); for (let j = -1; j < 20; j++) stone(k, floor(noise((j + a) * 3 + k) * 9), x + (noise((j + a) * 7) - .5) * 10, H + 60 - j * 52 + (a * 52 - s) + 52, 180); } // the towers, still going past him
    X.restore(); veil("#fff6d8", 1 - t / .14);
  }

  /* ---------- four: oh no ---------- */
  function wobble(T) {
    const t = T - WOBBLE, u = t / (LOGO - WOBBLE), up = lead(3.5) * SH - 420, much = lerp(30, 330, easeIn(u * 1.02)) + 18, way = u > .74 ? lerp(sin(.74 * 13.2), 1.5, ease((u - .74) / .26)) : sin(u * 13.2), base = floor((up + BASE - H) / SH), bend = (j) => { const v = clamp((j - base) / 26, 0, 1.3); return way * much * v * v; };
    X.save(); X.translate(W / 2, H / 2); X.scale(1.08, 1.08); X.translate(-W / 2, -H / 2); sky(up, T);
    for (let k = 1; k < n; k++) { const p = k <= 4 ? k - 5 + .6 : k - 4 - .6, x = 800 + p * 172 + Math.sign(p) * 62, h = TOP - 6 - floor(noise(k * 5) * 4), y = tower(k, x, up, h, T); chip(k, x, y - 50, 108, { face: u > .22 ? "shock" : "chip", turn: clamp((800 - x) / 900, -1, 1) * .12 + sin(T * 20 + k) * .02 }); }
    const y = tower(0, 800, up, TOP + 1, T, bend), slip = easeIn((u - .72) / .28); chip(0, 800 + bend(TOP + 1) + slip * 120 * Math.sign(way), y - 62 + abs(way) * much * .1 - sin(slip * PI) * 50, 136, { face: u > .2 ? "shock" : "sly", turn: way * much * .0011 + slip * .5 }); X.restore();
  }

  /* ---------- five: the logo ---------- */
  function title(T) {
    const t = T - LOGO, u = spring(t / .42), w = 880, h = w * PICS.logo.height / PICS.logo.width, land = t > .2 ? sin(clamp((t - .2) / .2) * PI) * .03 : 0; X.save(); shake(t - .18, 26, .5); X.save(); X.translate(W / 2, H / 2); X.scale(1.03, 1.03); X.translate(-W / 2, -H / 2); X.drawImage(soft, 0, 0, W, H); X.restore(); veil("#1c2f6e", .3);
    glow(800, 330, 760, .55); at(800, lerp(-300, 40 + h, clamp(easeIn(t / .2))), () => X.drawImage(PICS.logo, -w / 2, -h, w, h), { sy: 1 - land }); for (let i = 0; i < 12; i++) poof(300 + i * 92, 40 + h, (t - .19 - noise(i) * .06) / .8, 210, i * 5, 4);
    const half = Math.ceil(n / 2); for (let k = 0; k < n; k++) { const side = k < half ? 0 : 1, j = side ? k - half : k, x = side ? 1050 + j * 142 : 550 - j * 142, a = spring((t - .3 - j * .05) / .35), hop = abs(sin((T - LOGO) / BEAT * PI + j * .5)) * 24; if (t < .3 + j * .05) continue; shadow(x, 866, 56); chip(k, x, lerp(1050, 796, a) - hop, 118, { turn: sin(T * 6 + k) * .06 }); }
    const b = spring((t - .3) / .35), hit = T - BONK, dull = ease((hit - .02) / .12), sq = hit > 0 ? 1 - .14 * sin(clamp(hit / .2) * PI) : 1; if (t > .3) { shadow(800, 872, 120, .45); pharaoh(800, lerp(1120, 752, b) + (1 - sq) * 60, 250, { wide: 1 - dull, jaw: 1 - dull, lid: dull * .5 + .5 * blink(T, BONK + .06, BONK + 1.05), sad: 1, ly: lerp(-1, .1, dull), sy: sq }); }
    if (hit > -.32) { const v = clamp((hit + .32) / .32), o = max(0, hit); stone(0, 1, 800 + o * 210, lerp(-60, 640, v * v) - (o ? 330 * o - 1000 * o * o   : 0), 100, { turn: o * 6 }); } // and here is that tiny stone again
    X.restore(); veil("#fff6d8", 1 - t / .16);
  }

  return (T) => { X.save(); X.setTransform(X.canvas.width / W, 0, 0, X.canvas.height / H, 0, 0); X.globalAlpha = 1; (T < LOOK ? bored : T < RACE ? eyebrow : T < JAW ? race : T < WOBBLE ? jaw : T < LOGO ? wobble : title)(T); veil("rgb(16,66,48)", (T - LEN + .5) / .45); X.restore(); };
}
