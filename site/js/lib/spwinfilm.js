// Spectrum's winner's film, "Paint the Town" (Kevin's pick 2026-12-26): a grey town, and the winner bounces across it splashing colour on every beat.
// It is one piece of Splash! from start to finish, with no talking (Kevin: "more... music and fun", "Doesnt need much of a premise"). It stars whoever is
// playing: everybody with the top score does the painting, the others start out grey. lib/film.js plays it. The song with its few effects is
// tools/sounds/paintthetown.py, the town is tools/spectrum/town/. TO CHANGE IT: edit the scenes, then film the slow TVs' copy again (tools/spectrum/winfilm.mjs).
import { castOf } from "./film.js";
import { PAINT_OF } from "./spfilm.js";
import { pic, got, loadPaint, paint } from "./sppaint.js";

const { sin, cos, abs, PI, floor, min, max, exp } = Math;
const LEN = 25.5, W = 1920, H = 1080, B = 60 / 116.1; // B = one beat. The film starts 19.14 s into the song, on a bar line, so beat n is at n * B
const INK = "#231f33", RED = "#ff4b3e", ORANGE = "#ff8a1f", YELLOW = "#ffc21a", GREEN = "#17c07a", TEAL = "#19b5d8", BLUE = "#2f6bff", PURPLE = "#8b3dff", PINK = "#ff3f9d";
const RAINBOW = [RED, ORANGE, YELLOW, GREEN, TEAL, BLUE, PURPLE, PINK];
// when the words are sung
const SPLASH1 = 4 * B, WALL = [4.54, 4.76, 4.92, 5.26], SPLASH2 = 12 * B, ALL = 9.3, DROPS = [9.74, 10.3, 10.86], CLIMB = 11.74, TOP = 13.45, SPLASH3 = 28 * B, FLOOR = 14.94, SPECTRUM = 15.98, MORE = [17.0, 17.33, 17.68], PARTY = 35 * B, RING = 39 * B, LAST = 43 * B, SPLASH4 = 22.66, NAME = 24.14;
const GROW = [0, 1, 2, 3, 4, 5], SHAPES = [...[0, 1, 2, 3].flatMap((k) => GROW.map((f) => `splat${k}-${f}`)), ...GROW.map((f) => `crown-${f}`), "drip", "balloon"];
const TOWN = { street: [0, -3.3, 76, 14.6], tower: [45.9, -.8, 7.2, 27.6], fountain: [45, -1.6, 9, 5.2], hills: [0, 0, 50, 8] }; // where each picture goes: left, foot, width and height in metres
let loading = null;
const load = () => (loading ||= Promise.all([loadPaint(SHAPES), ...["logo", "swipe-white", ...Object.keys(TOWN).flatMap((n) => [`film/town-${n}`, `film/town-${n}-g`])].map(pic), document.fonts?.load('100px "Montserrat Black"').then(() => true, () => true)]).then((l) => { const ok = l.slice(0, -1).every(Boolean); if (!ok) loading = null; return ok; }));

/** best = everybody with the top score. */
export const townFilm = (best) => ({ label: "The winner's film", song: "paintthetown", length: LEN, video: "/brand/spectrum/film/win.mp4", busy: 23.4, look: "town", load,
  make: async (ctx, players) => paintTown(ctx, await castOf([...best, ...players.filter((p) => !best.includes(p))]), min(8, max(1, best.length)), best.length ? best.map((p) => p.name || "You") : null) });

const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3, easeIn = (t) => clamp(t) ** 3, ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; };
const noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - floor(s); };
const mix = (a, b, k) => "#" + [1, 3, 5].map((i) => floor(lerp(parseInt(a.slice(i, i + 2), 16), parseInt(b.slice(i, i + 2), 16), clamp(k))).toString(16).padStart(2, "0")).join("");
const sheet = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };

// the houses: from and to where, where the winner stands on it, its paint, and when it gets it
const HOUSES = [[0, 8.5, 5.5, 6.9, PINK, SPLASH1], [8.5, 14.15, 11.3, 8.1, ORANGE, 6 * B], [14.15, 20.35, 17.2, 6.6, YELLOW, 8 * B], [20.35, 30.95, 25.8, 7.4, TEAL, 10 * B], [30.95, 36.95, 33.9, 10, PURPLE, SPLASH2], [36.95, 45.3, 40, 7.1, GREEN, ALL],
  [45.3, 55, 49.5, 3, YELLOW, SPLASH3], [55, 61.9, 59, 7.6, RED, SPECTRUM], [61.9, 68.2, 65, 8.3, BLUE, MORE[0]], [68.2, 76.1, 71.6, 7.1, PURPLE, MORE[1]]];
const HOPS = [[0, -1.5, -.9], [2 * B, 1.6, -.9], ...HOUSES.slice(0, 5).map(([, , x, z, , at]) => [at, x, z])]; // every landing of the first run

export function paintTown(X, stars, champs = 1, names = null) {
  const q = X.canvas.width / W, all = [...stars.keys()], heroes = all.slice(0, champs), gang = all.slice(champs), paintOf = (i) => PAINT_OF[stars[i].color] || PINK;
  // the grey people of the grey town
  const greys = stars.map((s, i) => { if (i < champs) return null; const [c, g] = sheet(s.chip.width, s.chip.height); g.drawImage(s.chip, 0, 0); g.globalCompositeOperation = "saturation"; g.fillStyle = "#808080"; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = "destination-in"; g.drawImage(s.chip, 0, 0); return c; });
  const [layer, L] = sheet(X.canvas.width, X.canvas.height);

  /* ---------- the paintbox ---------- */
  let cam = { x: 0, z: 0, zoom: 80 };
  const look = (x, z, zoom) => { cam = { x, z, zoom }; }, sx = (x) => W / 2 + (x - cam.x) * cam.zoom, sy = (z) => H / 2 - (z - cam.z) * cam.zoom; // metres to the screen
  const shake = (t, much = 14) => { if (t >= 0 && t < .4) { const k = much * (1 - t / .4); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const lay = (g, name, dx = 0) => { const p = got(`film/${name}`), [x, z, w, h] = TOWN[name.split("-")[1]], left = sx(x) + dx, top = sy(z + h); if (left < W && left + w * cam.zoom > 0) g.drawImage(p, left, top, w * cam.zoom, h * cam.zoom); };
  function splat(kind, x, y, size, colour, t, turn = 0, a = 1) { if (t < 0 || a <= 0) return; X.save(); X.globalAlpha = a; X.translate(x, y); X.rotate(turn); X.drawImage(paint(`splat${kind % 4}-${min(5, floor(t * 30))}`, colour), -size / 2, -size / 2, size, size); X.restore(); }
  function drip(x, y, w, len, colour) { if (len < 6) return; const src = min(960, len / (w / 160)), tall = src * w / 160; if (len > tall) { X.fillStyle = colour; X.fillRect(x - w * .41, y - 2, w * .82, len - tall + 4); } X.drawImage(paint("drip", colour), 0, 972 - src, 160, src, x - w / 2, y + len - tall, w, tall); }
  function balloon(x, y, size, colour, turn) { X.save(); X.translate(x, y); X.rotate(turn); X.drawImage(paint("balloon", colour), -size * .44, -size / 2, size * .88, size); X.restore(); }
  /** One of the players. x, y = the bottom of the chip on the screen, d = how wide the chip is, k = squash. */
  function chip(i, x, y, d, { turn = 0, k = 0, grey = false } = {}) { const s = d * 1.44; X.save(); X.translate(x, y); X.scale(1 + k * .7, 1 - k); X.translate(0, -d / 2); X.rotate(turn); X.drawImage(grey && greys[i] ? greys[i] : stars[i].chip, -s / 2, -s * 415 / 720, s, s * 750 / 720); X.restore(); }
  const shade = (x, y, w, a = .3) => { X.fillStyle = `rgba(20,20,40,${a})`; X.beginPath(); X.ellipse(x, y, w, w * .24, 0, 0, 7); X.fill(); };
  const hop = (T, off = 0, much = 1) => abs(sin((T / B + off) * PI)) * much, squash = (t) => (t < 0 || t > .5 ? 0 : .3 * exp(-t * 9) * cos(t * 22)), sway = (T, i = 0) => sin((T / B + i) * PI);
  function word(text, x, y, size, T, at, { fill = "#fff", turn = -.04, till = 1e9, wide = 1700 } = {}) {
    const t = T - at; if (t < 0 || T > till) return; const k = lerp(1.9, 1, spring(t / .2)) * (1 - easeIn((T - till + .15) / .15));
    X.save(); X.globalAlpha = clamp(t / .05); X.translate(x, y); X.rotate(turn); X.scale(k, k); X.font = `${size}px "Montserrat Black"`; const len = X.measureText(text).width; if (len > wide) X.font = `${size = size * wide / len}px "Montserrat Black"`;
    X.textAlign = "center"; X.textBaseline = "middle"; X.lineJoin = "round"; X.strokeStyle = INK; X.lineWidth = size * .2; X.strokeText(text, 0, 0); X.fillStyle = fill; X.fillText(text, 0, 0); X.restore();
  }
  const paintBits = (x, y, t, colour, n = 18, speed = 900, seed = 0) => { if (t < 0 || t > 1.2) return; X.fillStyle = colour; for (let i = 0; i < n; i++) { const a = -PI * (.08 + .84 * noise(i + seed)), v = speed * (.4 + .7 * noise(i * 3 + seed)), r = (7 + 15 * noise(i * 7 + seed)) * (1 - t / 1.3); X.beginPath(); X.arc(x + cos(a) * v * t, y + sin(a) * v * t + 1100 * t * t, max(0, r), 0, 7); X.fill(); } };
  /** Everybody who won, side by side. each(k) = extra options for the k-th of them. */
  const SIZE = [1, 1, .86, .76, .68, .62, .58, .54, .5];
  function winners(x, y, d, o = {}, each = () => ({})) { const s = d * SIZE[champs], gap = s * .98; heroes.forEach((i, k) => { const e = each(k); chip(i, x + (k - (champs - 1) / 2) * gap, y - (e.up || 0) * d, s, { ...o, ...e }); }); }

  /* ---------- the town ---------- */
  const SKYG = [["#8b9098", "#c3c7cd"], ["#38b2ff", "#c4f1ff"]];
  function sky(T) {
    const k = lerp(ease((T - 2) / 12) * .3, 1, ease((T - SPECTRUM) / 1.6)), g = X.createLinearGradient(0, 0, 0, H); g.addColorStop(0, mix(SKYG[0][0], SKYG[1][0], k)); g.addColorStop(1, mix(SKYG[0][1], SKYG[1][1], k)); X.fillStyle = g; X.fillRect(-60, -60, W + 120, H + 120);
    for (let i = 0; i < 7; i++) { const z = cam.zoom / 80, x = ((i * 430 + T * 14 - cam.x * 16) % 2700 + 2700) % 2700 - 300, y = 120 + noise(i) * 250 + (cam.z - 5) * cam.zoom * .35; X.fillStyle = mix("#aeb3bb", "#ffffff", k); X.beginPath(); for (const [a, b, r] of [[0, 0, 62], [68, 14, 48], [-66, 16, 44], [28, -30, 48]]) { X.moveTo(x + a * z + r * z, y + b * z); X.arc(x + a * z, y + b * z, r * z, 0, 7); } X.fill(); }
  }
  function hills(T) { const k = ease((T - SPECTRUM) / 1.2), real = cam, far = { x: clamp(25 + (cam.x - 38) * .3, 23.5, 26.5), z: cam.z * .55 + 1.6, zoom: max(W / 46, cam.zoom * .55) }; cam = far; const f = sy(0); lay(X, "town-hills-g"); if (k > 0) { X.globalAlpha = k; lay(X, "town-hills"); X.globalAlpha = 1; } cam = real; X.fillStyle = mix("#85888f", "#17c07a", k); X.fillRect(-60, f - 2, W + 120, H); }
  const floors = (T) => clamp((T - CLIMB) / (TOP - CLIMB) * 8, 0, 9.6); // how many floors of the tower are painted
  function tower(T) {
    if (sx(45.9) > W || sx(53.1) < 0) return; lay(X, "town-tower-g"); const n = floors(T); if (n <= 0) return;
    X.save(); X.beginPath(); const y = sy(n * 2.84 - .8), step = 40; X.moveTo(sx(45), H + 9999); for (let i = 0; i <= step; i++) { const u = i / step; X.lineTo(sx(lerp(45, 54, u)), y + sin(u * 17 + T * 9) * .13 * cam.zoom); } X.lineTo(sx(54), H + 9999); X.clip(); lay(X, "town-tower"); X.restore();
  }
  /** The street: grey, with colour wherever paint has landed. */
  function street(T) {
    lay(X, "town-street-g"); L.setTransform(1, 0, 0, 1, 0, 0); L.globalCompositeOperation = "source-over"; L.clearRect(0, 0, layer.width, layer.height); L.setTransform(q, 0, 0, q, 0, 0); let some = false; const low = sy(-.28);
    HOUSES.forEach(([a, b, x, z, , at], i) => {
      const t = T - at - .04; if (t <= 0 || sx(b) < 0 || sx(a) > W) return; some = true; const l = sx(a), w = sx(b) - l;
      if (t > .6) { L.fillRect(l, -99, w + 1, low + 99); return; }
      L.save(); L.beginPath(); L.rect(l, -99, w + 1, low + 99); L.clip(); const r = easeOut(t / .5) * 34 * cam.zoom; L.drawImage(got(`film/splat${i % 4}-5-d`), sx(x) - r / 2, sy(z - .6) - r / 2, r, r); L.beginPath(); L.arc(sx(x), sy(z - .6), r * .27, 0, 7); L.fill(); L.restore();
    });
    const f = easeOut((T - SPLASH3) / 1.5); if (f > 0) { some = true; const x = sx(49.5), y = sy(-1.3), r = f * 46 * cam.zoom; L.save(); L.beginPath(); L.rect(-9, low - 1, W + 18, H * 2); L.clip(); L.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * 2 * PI, k = r * (1 + .06 * sin(a * 11 + T * 3)); L.lineTo(x + cos(a) * k, y + sin(a) * k * .4); } L.fill(); L.restore(); }
    if (some) { L.globalCompositeOperation = "source-in"; lay(L, "town-street"); X.drawImage(layer, 0, 0, W, H); }
    if (f > 0 && f < 1) { X.save(); X.beginPath(); X.rect(-9, sy(-.3), W + 18, H * 2); X.clip(); RAINBOW.forEach((c, i) => { const r = (f * 46 - i * .8) * cam.zoom; if (r <= 0) return; X.strokeStyle = c; X.globalAlpha = 1 - f ** 3; X.lineWidth = .84 * cam.zoom; X.beginPath(); X.ellipse(sx(49.5), sy(-1.3), r, r * .4, 0, 0, 7); X.stroke(); }); X.restore(); } // the ring of colours running out over the road
  }
  function fountain(T) { lay(X, "town-fountain-g"); const k = clamp((T - SPLASH3) / .15); if (k > 0) { X.globalAlpha = k; lay(X, "town-fountain"); X.globalAlpha = 1; } }
  const WALLS = [[22.9, 4.7, RED, 5.2], [27.9, 2.6, BLUE, 5.4], [24.3, 2.5, YELLOW, 4.8], [28.5, 4.9, PINK, 5.6]]; // paint thrown at the wall: where, colour, size
  function onTheWall(T) { X.save(); X.beginPath(); X.rect(sx(21.62), sy(6.0), 8.36 * cam.zoom, 4.86 * cam.zoom); X.clip(); WALLS.forEach(([x, z, c, s], i) => { splat(i, sx(x), sy(z), s * cam.zoom, c, T - WALL[i], i * 1.7); if (T > WALL[i] + .1) drip(sx(x + .2), sy(z), .32 * cam.zoom, easeOut((T - WALL[i] - .1) / 1.4) * 2.4 * cam.zoom, c); }); X.restore(); }
  function town(T, { towers = true } = {}) { sky(T); hills(T); if (towers) tower(T); street(T); if (sx(20) < W && sx(31) > 0) onTheWall(T); }
  /** The paint of a landing on a roof: bursts, then soaks away into the new colour. */
  const mark = (T, x, z, at, colour, i, size = 7.5) => { const t = T - at; if (t < 0 || t > 1.3) return; splat(i, sx(x), sy(z - .5), size * cam.zoom, colour, t, i * 1.3, 1 - ease((t - .35) / .8)); paintBits(sx(x), sy(z), t, colour, 20, 10 * cam.zoom, i * 9); };

  /* ---------- the scenes ---------- */
  /** Where somebody on a list of landings [time, x, z] is at T. */
  function flight(list, T, high = 3) { let i = list.length - 1; while (i > 0 && list[i][0] > T) i--; const a = list[i], b = list[i + 1]; if (!b || T < a[0]) return { x: a[1], z: a[2], t: T - a[0], u: 0 }; const u = clamp((T - a[0]) / (b[0] - a[0])); return { x: lerp(a[1], b[1], u), z: lerp(a[2], b[2], u) + 4 * high * u * (1 - u), t: T - a[0], u }; }
  function run(T) { // roof to roof
    const p = flight(HOPS, T, 2), ahead = flight(HOPS, T + .35, 0), zoom = lerp(92, 64, ease(T / 2)); look(max(W / 2 / zoom, ahead.x + 3.4), lerp(4.2, 5.9, ease(T / 2)), zoom); HOUSES.forEach(([, , , , , at]) => shake(T - at, 12)); town(T);
    gang.forEach((i, k) => { const x = 7.4 + k * 4.3, near = clamp(1 - abs(p.x - x) / 4), up = near * hop(T, k * .5, .35); shade(sx(x), sy(-1.75), .7 * cam.zoom); chip(i, sx(x), sy(-1.75 + up), 1.5 * cam.zoom, { grey: true, turn: (1 - near) * (k % 2 ? .16 : -.16) + near * .1 * sin(T * 9) }); }); // the grey people look up as the winner goes over
    if (T < SPLASH1) { X.strokeStyle = `rgba(235,240,248,${.42 * (1 - ease((T - 1.3) / .8))})`; X.lineWidth = 3; X.beginPath(); for (let i = 0; i < 90; i++) { const x = noise(i) * 2100, y = (noise(i * 3) * 1200 + T * 1500) % 1200 - 60; X.moveTo(x, y); X.lineTo(x - 12, y + 46); } X.stroke(); } // drizzle
    HOPS.slice(0, 2).forEach(([at, x, z], i) => splat(i, sx(x), sy(z), 2.6 * cam.zoom, i ? TEAL : YELLOW, T - at, i)); HOUSES.slice(0, 5).forEach(([, , x, z, c, at], i) => mark(T, x, z, at, c, i));
    WALL.forEach((at, i) => { const u = (T - at + .3) / .3; if (u <= 0 || u >= 1) return; const f = flight(HOPS, at - .3, 2), [x, z, c] = WALLS[i]; balloon(sx(lerp(f.x, x, u)), sy(lerp(f.z + 1, z, u) + 1.5 * u * (1 - u)), 1.7 * cam.zoom, c, u * 6 + i); });
    winners(sx(p.x), sy(p.z), 2.3 * cam.zoom, { k: squash(p.t), turn: p.u * 2 * PI * (T > SPLASH1 ? 1 : 0) }, (k) => ({ up: champs > 1 ? hop(T, k * .33, .16) : 0 }));
    word("SPLASH!", 1350, 250, 230, T, SPLASH1 - .06, { fill: PINK, till: 3.4, turn: -.06 }); word("SPLASH!", 1325, 420, 225, T, SPLASH2 - .06, { fill: YELLOW, turn: .05 });
  }
  const hits = (k) => (14 + k * .5) * B; // when each of the grey people gets it
  function crowd(T) { // and then the people
    const t = T - 13 * B; look(41.2 + t * .1, 1.75, 128 + t * 3); shake(T - ALL, 18); town(T); const n = gang.length, wide = min(2.05, 13.2 / max(1, n)), at = (k) => 41.2 + (k - (n - 1) / 2) * wide, d = min(1.75, wide * .84);
    gang.forEach((i, k) => { const v = T - hits(k), on = v > 0, jump = T > ALL ? sin(clamp((T - ALL) / .42) * PI) * 1.6 : 0, z = -1.5 - (k % 2) * .55; shade(sx(at(k)), sy(z), d * .46 * cam.zoom); chip(i, sx(at(k)), sy(z + (on ? hop(T, k * .5, .4) : 0) + jump), d * cam.zoom, { grey: !on, k: on ? squash(v) : .05, turn: on ? sway(T, k) * .13 : (k % 2 ? .14 : -.14) }); splat(k, sx(at(k)), sy(z + d * .5), 3.5 * cam.zoom, paintOf(i), v, k * 2, 1 - ease((v - .1) / .25)); paintBits(sx(at(k)), sy(z + d * .5), v, paintOf(i), 14, 800, k * 5); });
    const u = clamp((T - 13.5 * B) / (3.6 * B)), x = lerp(at(0) - 2.6, at(max(0, n - 1)) + .5, u), big = T > ALL ? easeOut((T - ALL) / .3) : 0; winners(sx(lerp(x, 41.2, big)), sy(1.0 + hop(T, 0, 1.3) + big * .5), lerp(2.4, 3.2, big) * cam.zoom, { turn: sway(T) * .2 });
    if (T > ALL) RAINBOW.forEach((c, i) => paintBits(sx(35 + i * 1.8), sy(-.5), T - ALL, c, 10, 1500, i * 4));
  }
  function drops(T) { // "Drip, drop, don't you stop": the top of the grey tower
    const t = T - DROPS[0], fall = easeIn((T - 11.0) / .74); look(49.5, lerp(23.6, 3.2, fall), lerp(118, 128, t / 2)); town(T); const top = 24.1, runs = [[48.1, RED], [50.9, BLUE], [49.5, PINK]];
    runs.forEach(([x, c], i) => { const v = T - DROPS[i]; if (v > 0) { drip(sx(x), sy(23.4), .95 * cam.zoom, (easeOut(v / .5) * 3.4 + max(0, v - .2) * 2.1 + fall * 24) * cam.zoom, c); splat(i, sx(x), sy(23.4), 3 * cam.zoom, c, v, i); paintBits(sx(x), sy(23.6), v, c, 14, 800, i); } });
    const p = flight([[DROPS[0] - .5, 49.5, top + 2], [DROPS[0], 48.4, top], [DROPS[1], 50.6, top], [DROPS[2], 49.5, top]], T, 1.8); if (fall <= 0) winners(sx(p.x), sy(p.z), 2.2 * cam.zoom, { k: squash(p.t), turn: sway(T) * .12 }); else winners(sx(49.5), sy(lerp(top, 1.6, easeIn((T - 10.96) / .74))), 2.2 * cam.zoom, { turn: sin(T * 24) * .1, k: -.12 });
  }
  function climb(T) { // "From the bottom to the top!"
    const n = floors(T), z = min(n, 8.2) * 2.84 - .2; look(49.5, max(3.2, z + .6), lerp(128, 104, ease((T - CLIMB) / 1.5))); shake(T - CLIMB, 12); town(T); const at = (m) => ({ x: 49.5 + (floor(m) % 2 ? 1 : -1) * lerp(1, -1, ease(m % 1)) * -1.9, z: m * 2.84 + .9 * sin((m % 1) * PI) });
    for (let i = 0; i < 8; i++) { const v = (n - i) * (TOP - CLIMB) / 8; paintBits(sx(49.5 + (i % 2 ? 1.9 : -1.9)), sy(i * 2.84), v, RAINBOW[i], 12, 800, i * 3); }
    gang.slice(0, 6).forEach((i, k) => { const m = n - 1.1 - k * .62; if (m > 0) { const p = at(min(m, 8.1)); chip(i, sx(p.x + (k % 2 ? .5 : -.5)), sy(p.z), 1.4 * cam.zoom, { turn: sway(T, k) * .15 }); } });
    const p = at(min(n, 8.2)); if (n < 8.15) winners(sx(p.x), sy(p.z + .1), 2.3 * cam.zoom, { turn: (n % 1) * 2 * PI * (floor(n) % 2 ? 1 : -1) }); else winners(sx(lerp(p.x, 49.5, ease((T - TOP) / .15))), sy(lerp(p.z, 27, easeOut((T - TOP) / .4))), 2.3 * cam.zoom, { k: -.1 });
  }
  function dive(T) { // off the top, into the fountain
    const t = T - SPLASH3, down = easeIn(1 + t / .55), out = ease((T - FLOOR + .25) / 1.0); look(49.5, t < 0 ? lerp(25, 3.4, down) : lerp(3.4, 4.4, out), t < 0 ? 112 : lerp(112, 74, out)); shake(t, 30); town(T);
    gang.forEach((i, k) => { if (t < -.1) return; const s = k % 2 ? 1 : -1, x = 49.5 + s * (5.2 + floor(k / 2) * 1.9), z = -1.4 - (k % 3) * .35; shade(sx(x), sy(z), .7 * cam.zoom); chip(i, sx(x), sy(z + (t < .5 ? sin(clamp(t / .5) * PI) * 1.4 : hop(T, k * .5, .5))), 1.6 * cam.zoom, { turn: sway(T, k) * .13 }); });
    fountain(T); const cx = sx(49.5), cy = sy(.35);
    if (t < 0) { winners(sx(49.5), sy(lerp(27, .6, down)), 2.5 * cam.zoom, { turn: PI * ease((t + .5) / .4), k: -.16 }); return; }
    const up = min(5, t < .25 ? floor(t * 24) : 5), a = 1 - ease((t - .42) / .3); RAINBOW.forEach((c, i) => paintBits(cx + (i - 3.5) * .5 * cam.zoom, cy - cam.zoom, t, c, 12, 1500, i * 6)); if (a > 0) { X.save(); X.globalAlpha = a; const s = (6 + t * 6) * cam.zoom; X.drawImage(paint(`crown-${up}`, PINK), cx - s / 2, cy - s * .62, s, s * .9); X.restore(); }
    const rise = spring((t - .25) / .5); if (t > .2) { jets(T, rise); winners(cx, sy(lerp(.6, 4.7, rise) + hop(T, 0, .4)), 2.6 * cam.zoom, { turn: sway(T) * .12 }); }
    word("SPLASH!", 960, 200, 250, T, SPLASH3 - .04, { fill: TEAL, till: 14.98, turn: -.04 });
  }
  /** The fountain, running with every colour. */
  function jets(T, k) { if (k <= 0) return; const z = cam.zoom; X.lineCap = "round"; RAINBOW.forEach((c, i) => { const s = i - 3.5, x0 = sx(49.5 + s * .14), y0 = sy(3.0), x1 = sx(49.5 + s * 1.02), y1 = sy(.55), top = sy(3.0 + 2.4 * k); X.strokeStyle = c; X.lineWidth = .27 * z; X.beginPath(); X.moveTo(x0, y0); X.bezierCurveTo(x0 + s * .1 * z, top, x1, top, x1, y1); X.stroke(); X.fillStyle = c; for (let j = 0; j < 4; j++) { const u = (T * 1.7 + j / 4 + i * .13) % 1, m = 1 - u, bx = m ** 3 * x0 + 3 * m * m * u * (x0 + s * .1 * z) + 3 * m * u * u * x1 + u ** 3 * x1, by = m ** 3 * y0 + 3 * m * m * u * top + 3 * m * u * u * top + u ** 3 * y1; X.beginPath(); X.arc(bx + sin(j * 9 + i) * 9, by - 8, .13 * z, 0, 7); X.fill(); } }); }
  function square(T, zoom, z) { // the fountain and everybody round it
    look(49.5, z, zoom); town(T); gang.forEach((i, k) => { const s = k % 2 ? 1 : -1, x = 49.5 + s * (5.2 + floor(k / 2) * 1.9), y = -1.4 - (k % 3) * .35; shade(sx(x), sy(y), .7 * cam.zoom); chip(i, sx(x), sy(y + hop(T, k * .5, .7)), 1.6 * cam.zoom, { turn: sway(T, k) * .16 }); }); fountain(T); jets(T, 1);
  }
  function more(T) { // "Give me more, more, more!": further back every time
    const Z = [74, 62, 51, 41], n = MORE.filter((t) => T >= t).length, k = n ? spring((T - MORE[n - 1]) / .24) : 0, zoom = n ? lerp(Z[n - 1], Z[n], k) : 74; [SPECTRUM, ...MORE].forEach((t) => shake(T - t, 14));
    square(T, zoom, lerp(4.4, 10, clamp((74 - zoom) / 33))); [7, 8, 9].forEach((h) => { const [, , x, z, c, at] = HOUSES[h]; mark(T, x, z, at, c, h); }); [[PINK, 330, 300, MORE[2]], [YELLOW, 1580, 230, MORE[2] + .06], [GREEN, 620, 130, MORE[2] + .1], [PURPLE, 1300, 120, MORE[2] + .14]].forEach(([c, x, y, at], i) => splat(i, x, y, 430, c, T - at, i, 1 - ease((T - at - .15) / .4))); winners(sx(49.5), sy(4.7 + hop(T, 0, .5)), 2.6 * cam.zoom * (1 + (74 - zoom) / 80), { turn: sway(T) * .12 });
  }
  function parade(T) { // everybody down the painted street
    const t = T - PARTY, x = lerp(9, 24, t / (4 * B)); look(x, 1.9, 118); town(T); const line = [...heroes, ...gang], gap = 2.15; [0, 1, 2, 3].forEach((b) => splat(b, sx(x - 6 + b * 4.3), sy(7 - (b % 2) * 1.6), 4.2 * cam.zoom, RAINBOW[(b * 3 + 1) % 8], t - b * B, b * 2, 1 - ease((t - b * B - .3) / .5)));
    line.slice().reverse().forEach((i, r) => { const k = line.length - 1 - r, px = x + 5.6 - k * gap * (8 / max(8, line.length)) * .8, d = i < champs ? 2.6 : 1.85, z = -1.75 - (k % 2) * .5; for (let j = 0; j < 5; j++) splat(j + k, sx(px - 1.2 - j * .75), sy(z - .02), (1.25 - j * .16) * cam.zoom, paintOf(i), 1, j, .75 - j * .13); shade(sx(px), sy(z), d * .42 * cam.zoom); chip(i, sx(px), sy(z + hop(T, k * .5, i < champs ? 1.3 : .85)), d * cam.zoom, { turn: sway(T, k) * .2 }); });
    for (let i = 0; i < 7; i++) { const u = (t * .55 + noise(i)) % 1; balloon(noise(i * 5) * W, H + 160 - u * 1500, 130 + noise(i * 2) * 70, RAINBOW[i], sin(T * 3 + i) * .2); }
  }
  function ring(T) { // round and round, in the winner's own colour
    const t = T - RING, c = paintOf(0), z = 1 + .05 * hop(T); X.fillStyle = c; X.fillRect(-60, -60, W + 120, H + 120); X.save(); X.translate(960, 540); X.rotate(t * .5); X.fillStyle = "rgba(255,255,255,.2)"; for (let i = 0; i < 14; i++) { X.beginPath(); X.moveTo(0, 0); X.lineTo(cos(i * PI / 7) * 1400, sin(i * PI / 7) * 1400); X.lineTo(cos((i + .5) * PI / 7) * 1400, sin((i + .5) * PI / 7) * 1400); X.fill(); } X.restore();
    RAINBOW.forEach((p, i) => { const a = i * PI / 4 - t * .7; splat(i, 960 + cos(a) * 760, 540 + sin(a) * 440, 620, p === c ? "#ffffff" : p, t - .03 * i, i); }); splat(1, 960, 540, 1150 * z, "#ffffff", t, .3);
    gang.forEach((i, k) => { const a = k * 2 * PI / max(1, gang.length) + t * 1.5, d = 205; chip(i, 960 + cos(a) * 640, 540 + sin(a) * 345 + d / 2 - hop(T, k * .5, 40), d, { turn: sway(T, k) * .2 }); }); const s = 480 * spring((t + .1) / .25); winners(960, 540 + 260 - hop(T, 0, 60), s, { turn: sway(T) * .15 }, (k) => ({ up: champs > 1 ? hop(T, k * .5, .08) : 0 }));
  }
  const LETTERS = [0, 440, 602, 756, 918, 1080, 1250, 1414, 1920]; // where each letter of the logo starts
  const list = (l) => (l.length < 2 ? l[0] : `${l.slice(0, -1).join(", ")} and ${l.at(-1)}`), tag = names ? `${list(names)} painted the town!` : "The town is painted!";
  function finale(T) { // the whole town, and paint fireworks
    const t = T - LAST, zoom = lerp(35, 31, ease(t / 2.4)), v = T - SPLASH4; look(49.5, 15.1, zoom); shake(v, 24); sky(T); hills(T);
    for (let i = 0; i < 13; i++) { const at = v - (i < 5 ? i * .05 : .35 + (i - 5) * .2), x = [300, 1620, 620, 1310, 120, 1790, 430, 1480, 230, 1700, 640, 1280, 380][i], y = [250, 220, 130, 120, 480, 500, 420, 400, 170, 330, 330, 300, 540][i]; splat(i, x, y, 560 + noise(i) * 200, RAINBOW[(i * 3) % 8], at, i, 1 - ease((at - 1.3) / .8)); paintBits(x, y, at, RAINBOW[(i * 3) % 8], 12, 620, i * 7); }
    tower(T); lay(X, "town-street", TOWN.street[2] * cam.zoom); street(T); onTheWall(T); const top = 23.4; // the street starts again on the right, so it reaches the edge
    const ROOF = [[40, 7.1], [59, 7.6], [33.9, 10], [65, 8.3], [28, 7.4], [71.6, 7.1], [44.4, -1.6]]; gang.forEach((i, k) => { const [x, z] = ROOF[k]; chip(i, sx(x), sy(z + hop(T, k * .5, 1)), 3.4 * cam.zoom, { turn: sway(T, k) * .16 }); }); fountain(T); jets(T, 1);
    winners(sx(49.5), sy(top + (v < 0 ? sin(clamp((v + .44) / .44) * PI) * 2.6 : hop(T, 0, .8))), 6 * cam.zoom, { turn: v < 0 ? ease((v + .44) / .44) * 2 * PI : sway(T) * .1, k: squash(v) });
    const n = T - NAME + .3, logo = got("logo"), s = logo.naturalWidth / 1920; if (n > 0) { for (let i = 0; i < 9; i++) splat(i, 330 + i * 157, 745 + (i % 2 ? 26 : -26), 470, RAINBOW[(i + 5) % 8], n - i * .025, i * 1.9); const k = spring(n / .28) * .86; for (let i = 0; i < 8; i++) { const w = n - .3 - i * .045, hopUp = w > 0 ? -46 * exp(-w * 5) * abs(sin(w * 11)) : 0, a = LETTERS[i], wide = LETTERS[i + 1] - a; X.save(); X.translate(960, 770 + hopUp); X.scale(k, k); X.shadowColor = "rgba(20,14,40,.5)"; X.shadowBlur = 22 * q; X.shadowOffsetY = 12 * q; X.drawImage(logo, a * s, 0, wide * s, 800 * s, a - 960, -430, wide, 800); X.restore(); } }
    const m = T - NAME - .15; if (m > 0) { X.save(); let size = 66; X.font = `${size}px "Montserrat Black"`; const len = X.measureText(tag).width; if (len > 1400) X.font = `${size = size * 1400 / len}px "Montserrat Black"`; const w = min(len, 1400) + 230; X.translate(960, 985); X.rotate(-.012); X.beginPath(); X.rect(-w / 2, -90, w * easeOut(m / .25), 180); X.clip(); X.drawImage(got("swipe-white"), -w / 2, -64, w, 128); X.fillStyle = INK; X.textAlign = "center"; X.textBaseline = "middle"; X.fillText(tag, 0, 4); X.restore(); }
  }

  const SCENES = [[0, run], [13 * B, crowd], [DROPS[0], drops], [CLIMB, climb], [SPLASH3 - .55, dive], [SPECTRUM, more], [PARTY, parade], [RING, ring], [LAST, finale]];
  return (T) => {
    X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = "source-over"; let scene = run; for (const [from, s] of SCENES) if (T >= from - 1e-6) scene = s;
    X.save(); scene(T); X.restore();
  };
}
