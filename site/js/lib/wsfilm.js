// Wordsmith's intro film, a music video for "Spell It Out" (Kevin's pick 2026-12-26). There is no story and no talking: the girl group spells, and giant letter tiles come crashing
// down on a theatre stage as each letter is sung. D-A-N-C-E lands among the dancers (one of them doesn't look up), everybody dances on the board, and W-O-R-D arrives four
// different ways. It stars the chips of whoever is playing. lib/film.js plays it; the places are painted in 3D by tools/wordsmith/props.cjs, seen by the cameras in lib/wsview.js.
// TO CHANGE IT: edit the scenes, then film the slow TVs' copy again (tools/wordsmith/film.mjs).
import { castOf } from "./film.js";
import { camera, VIEWS } from "./wsview.js";
import { VAL, BONUS, N } from "./wordsmith.js";

export const W = 1600, H = 900, PICS = {};
const DIR = "/brand/wordsmith/film/", FILES = ["stage", "dance", "table", "rack", "bag", "tumble", "tile-cream", "tile-blue", "tile-olive", "tile-red", "tile-gold"];
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n] = i; done(true); }; i.onerror = () => done(false); i.src = `${DIR}${n}.webp`; });
const SMITH = () => new FontFace("Smith", "url(/fonts/cinzel-decorative.woff2)").load().then((f) => document.fonts.add(f)).catch(() => null); // the lettering of the game's logo
let loading = null;
/** Fetch everything the films need, while people are still in the lobby. */
export const load = () => (loading ||= Promise.all([...FILES.map(pic), SMITH(), Promise.resolve(document.fonts?.load("800 90px 'Open Sans'")).catch(() => null)])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));

const { sin, cos, abs, PI, exp, floor, min, max, round } = Math;
export const clamp = (v, a = 0, b = 1) => max(a, min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
export const easeIn = (t) => clamp(t) ** 3;
export const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
export const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
export const noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - floor(s); };
export const B = 60 / 125.5, beat = (n) => n * B - .01; // the song: 125.5 beats a minute
const LIGHTS = ["255,212,94", "255,90,122", "90,208,255", "168,224,90"], PARTY = ["#ffd45e", "#ff5a7a", "#5ad0ff", "#a8e05a", "#ffffff"];
export const skinOf = (l) => { const v = VAL[l] || 1; return v < 2 ? "cream" : v < 4 ? "blue" : v < 6 ? "olive" : "red"; };
export const SHELF = 2.75;
const INK = { cream: "#3b2430", blue: "#fff", olive: "#fff", red: "#fff", gold: "#5a3200" };

/** What both films draw with. Places are given in squares: at(x, y, z), see lib/wsview.js. */
export function kit(X, stars) {
  const eyes = { stage: camera(VIEWS.stage), dance: camera(VIEWS.dance), table: camera(VIEWS.table) };
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  /** Move in on x, y (on the picture). It never looks past the picture's edge. */
  const look = (x, y, zoom) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-clamp(x, W / 2 / zoom + 14, W - W / 2 / zoom - 14), -clamp(y, H / 2 / zoom + 14, H - H / 2 / zoom - 14)); };
  const shake = (t, much = 14) => { if (t >= 0 && t < .45) { const k = much * (1 - t / .45); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const room = (n) => X.drawImage(PICS[n], 0, 0, W, H);
  const flat = (fn) => { const q = X.canvas.width / W; X.save(); X.setTransform(q, 0, 0, q, 0, 0); fn(); X.restore(); };
  const flash = (t, a = .5) => { if (t >= 0 && t < .22) flat(() => { X.fillStyle = `rgba(255,246,220,${a * (1 - t / .22)})`; X.fillRect(0, 0, W, H); }); };
  const shadow = (x, y, w, a = .34) => { X.fillStyle = `rgba(20,14,30,${a})`; X.beginPath(); X.ellipse(x, y, w, w * .16, 0, 0, 7); X.fill(); };
  /** One of the players. x, y = where they touch the ground, d = how wide the chip is. flat: squashed towards the ground, 1 = not at all. */
  const chip = (i, x, y, d, { turn = 0, sy = 1, sx = 1 } = {}) => at(x, y, () => { X.translate(0, -d * .5); X.rotate(turn); X.drawImage(stars[i].chip, -d * .72, -d * .83, d * 1.44, d * 1.5); }, { sx, sy });
  /** A letter tile standing on x, y, w wide. */
  function tile(l, x, y, w, { turn = 0, sx = 1, sy = 1, skin = skinOf(l), value = VAL[l] ?? "" } = {}) {
    at(x, y, () => { X.translate(0, -w / 2); X.rotate(turn); X.drawImage(PICS[`tile-${skin}`], -w / 2, -w / 2, w, w * 1.008); X.fillStyle = INK[skin]; X.textAlign = "center"; X.textBaseline = "middle"; X.font = `800 ${w * .6}px "Open Sans", sans-serif`; X.fillText(l, -w * .03, w * .02); if (value !== "") { X.font = `800 ${w * .19}px "Open Sans", sans-serif`; X.fillText(value, w * .32, w * .31); } }, { sx, sy });
  }
  /** One of the eight tumbling tiles, a = how far round it has gone. */
  const tumble = (n, a, x, y, w) => { const f = (floor(a * 12) % 12 + 12) % 12; X.drawImage(PICS.tumble, f * 160, (n % 8) * 160, 160, 160, x - w * .83, y - w * .83, w * 1.66, w * 1.66); };
  const glow = (x, y, r, c, a) => { const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); };
  /** Spotlights from above the picture, swinging in time. */
  function beams(T, a = .3, list = [[250, .34], [1350, -.34], [620, .08], [980, -.08]]) {
    X.save(); X.globalCompositeOperation = "lighter";
    list.forEach(([x, turn], i) => at(x, -40, () => { const g = X.createLinearGradient(0, 0, 0, 900); g.addColorStop(0, `rgba(${LIGHTS[(i + floor(T / B / 4)) % 4]},${a})`); g.addColorStop(1, `rgba(${LIGHTS[(i + floor(T / B / 4)) % 4]},0)`); X.fillStyle = g; X.beginPath(); X.moveTo(-16, 0); X.lineTo(16, 0); X.lineTo(150, 900); X.lineTo(-150, 900); X.fill(); }, { turn: -turn + sin(T / B * PI / 2 + i * 1.7) * .16 }));
    X.restore();
  }
  /** The footlights chase each other along the front of the stage. */
  function footlights(T) { X.save(); X.globalCompositeOperation = "lighter"; for (let i = -14; i <= 14; i++) { if ((i + 30 + floor(T / B * 2)) % 3) continue; const [x, y] = eyes.stage(i * 1.15, -.62, 5.3); glow(x, y, 46, "255,205,110", .8); } X.restore(); }
  /** Dust thrown up along a landing, w wide. t: seconds since. */
  function puff(x, y, w, t, seed = 0) { if (t < 0 || t > .7) return; const u = easeOut(t / .7); for (let i = 0; i < 18; i++) { const side = i % 2 ? 1 : -1; X.fillStyle = `rgba(255,240,214,${.42 * (1 - u)})`; X.beginPath(); X.arc(x + side * (w * .4 + u * w * (.15 + .5 * noise(i + seed))), y - u * w * .16 * noise(i * 3 + seed), w * (.04 + .07 * noise(i * 7 + seed)) * (.5 + u), 0, 7); X.fill(); } }
  function confetti(T, n, a = 1) { flat(() => { X.globalAlpha = a; for (let i = 0; i < n; i++) { const u = (T * (.14 + noise(i) * .14) + noise(i * 7)) % 1; at(noise(i * 3) * 1700 - 50 + sin(T * 2 + i) * 40, u * 1000 - 50, () => { X.fillStyle = PARTY[i % 5]; X.fillRect(-8, -5, 16, 10); }, { turn: T * 3 + i, sy: cos(T * 5 + i) }); } X.globalAlpha = 1; }); }
  /** Rays turning behind something. */
  function rays(T, x, y, c, a) { X.save(); X.globalCompositeOperation = "lighter"; for (let i = 0; i < 14; i++) { const r = i * PI / 7 + T * .35, g = X.createRadialGradient(x, y, 40, x, y, 1000); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.beginPath(); X.moveTo(x, y); X.lineTo(x + cos(r - .09) * 1100, y + sin(r - .09) * 1100); X.lineTo(x + cos(r + .09) * 1100, y + sin(r + .09) * 1100); X.fill(); } X.restore(); }
  /** Coloured squares of the board, a new lot on every beat. */
  function squares(T, much = .3) { const step = floor(T / B + .02), u = (T / B + .02) % 1; for (let i = 0; i < N * N; i++) { const v = noise(i * 13 + step * 71); if (v > much) continue; const x = i % N - 7, z = floor(i / N) - 7, q = [[-.47, -.47], [.47, -.47], [.47, .47], [-.47, .47]].map(([a, b]) => eyes.dance(x + a, 0, z + b)); X.fillStyle = `rgba(${LIGHTS[floor(v * 997) % 4]},${.92 - .5 * u})`; X.beginPath(); q.forEach(([a, b]) => X.lineTo(a, b)); X.fill(); } }
  const hop = (T, i = 0, much = 1) => abs(sin(PI * (T / B + i * .5))) * much; // up and down once a beat
  const sway = (T, i = 0) => sin(PI * (T / B + i));
  /** A tile that drops onto the shelf at the back of the stage, w squares wide. t: seconds since it landed, up: how far it has hopped. */
  const hang = (l, x, w, t, { turn = 0, up = 0, ...o } = {}) => { if (t < -.24) return; const [a, b, k] = eyes.stage(x, SHELF + up + (t < 0 ? 9 * (1 - easeIn(1 + t / .24)) : 0), -3.6), wob = t > 0 ? exp(-t * 7) * cos(t * 24) : 0; tile(l, a, b, w * k, { turn, sx: 1 + wob * .12, sy: 1 - wob * .16, ...o }); puff(a, b, w * k, t, x * 9); };
  const shelf = () => { const [x, y, k] = eyes.stage(0, SHELF, -3.6), w = 19.4 * k; X.drawImage(PICS.rack, x - w / 2, y - 12, w, w * PICS.rack.height / PICS.rack.width); };
  const FLOOR = [[-4.6, 3.6], [0, 5], [4.6, 3.6], [-6.4, 0], [6.4, 0], [-3.6, -3.4], [3.6, -3.4], [0, 1]];
  /** Everybody dancing on the board. who: which players. solo: somebody in the middle as well, [[player, x, z, height, what they stand on]]. */
  function partners(T, who, solo) {
    // the dancers change squares on every second beat
    const s = T / (2 * B), n = floor(s), u = ease((s - n) / .45); const Q = eyes.dance, spot = (i, n) => { const a = n * .55, [x, z] = FLOOR[i]; return i === 7 && !solo ? [round(sin(n * 2.1) * 1.4), 1] : [clamp(round(x * cos(a) - z * sin(a) * 1.25), -6.5, 6.5), clamp(round(x * sin(a) * .75 + z * cos(a)) + 1, -4, 5.5)]; };
    who.map((i, j) => { const a = spot(j, n), b = spot(j, n + 1); return [i, lerp(a[0], b[0], u), lerp(a[1], b[1], u), sin(u * PI) * 1.3 + hop(T, i, .3)]; }).concat(solo || []).sort((a, b) => a[2] - b[2]).forEach(([i, x, z, up, under]) => { const [a, b, k] = Q(x, 0, z), y = Q(x, up, z)[1]; under?.(a, b, k); shadow(a, b, 1.9 * k * .42 * (1 - min(.5, up * .3)), .45); chip(i, a, y, 1.9 * k, { turn: sway(T, i) * .16 + (i === n % 8 ? ease((s - n) / .8) * 2 * PI : 0) }); });
  }
  return { hang, shelf, partners, eyes, at, look, shake, room, flat, flash, shadow, chip, tile, tumble, glow, beams, footlights, puff, confetti, rays, squares, hop, sway };
}

/** The logo's gold SMITH, x, y = its middle. */
export function smith(X, x, y, size, turn = 0) {
  X.save(); X.translate(x, y); X.rotate(turn); X.font = `900 ${size}px Smith, serif`; X.textAlign = "center"; X.textBaseline = "middle"; if ("letterSpacing" in X) X.letterSpacing = `${size * .05}px`;
  X.fillStyle = "rgba(20,10,20,.45)"; X.fillText("SMITH", 0, size * .06); X.lineWidth = size * .035; X.strokeStyle = "#6b4312"; X.lineJoin = "round"; X.strokeText("SMITH", 0, 0);
  const g = X.createLinearGradient(0, -size * .42, 0, size * .42); for (const [k, c] of [[0, "#fff1c8"], [.44, "#efc877"], [.54, "#b67e30"], [1, "#ffe3a0"]]) g.addColorStop(k, c); X.fillStyle = g; X.fillText("SMITH", 0, 0); X.restore();
}

const LEN = 24;
export const SPELL_FILM = { label: "Wordsmith intro film", song: "spellitout", length: LEN, video: DIR + "intro.mp4", busy: 13.4, load, make: async (ctx, players) => spell(ctx, await castOf(players)) };

// when each letter is sung
const DANCE = [["D", 7.16], ["A", 8.12], ["N", 9.08], ["C", 10.05], ["E", 11]], WORD = [["W", 14.82], ["O", 16.73], ["R", 18.64], ["D", 20.55]];

export function spell(X, stars) {
  const K = kit(X, stars), { eyes, at, look, shake, room, flash, shadow, chip, tile, tumble, beams, footlights, puff, confetti, rays, squares, hop, sway, glow, hang, shelf, partners } = K, all = [...stars.keys()], P = eyes.stage;
  /** A chip on the stage: x, z in squares, up = how high it is. */
  const star = (i, x, z, d, up = 0, o) => { const [a, b, k] = P(x, 0, z), [c, e] = P(x, up, z); shadow(a, b, d * k * .42 * (1 - min(.6, up * .16))); chip(i, c, e, d * k, o); };
  /** A tile on the stage. t: seconds since it landed (or until it does, below 0). */
  const drop = (l, x, z, w, t, { turn = 0, fall = .24, up = 0, skin } = {}) => {
    if (t < -fall - .35) return; const [a, b, k] = P(x, 0, z), h = t < 0 ? 11 * (1 - easeIn(1 + t / fall)) : 0, wob = t > 0 ? exp(-t * 7) * cos(t * 24) : 0; shadow(a, b, w * k * (t < 0 ? lerp(.15, .5, clamp(1 + t / (fall + .3))) : .52), t < 0 ? .3 : .4); if (t < -fall) return;
    const [c, e] = P(x, h + up, z); tile(l, c, e, w * k, { turn: t < 0 ? turn * 3 : turn, sx: 1 + wob * .12, sy: 1 - wob * .16, ...(skin && { skin }) }); puff(a, b, w * k, t, x * 9);
  };
  const ROWS = [[-5.2, 2.6], [-1.75, 2.9], [1.75, 2.9], [5.2, 2.6], [-6.9, .7], [6.9, .7], [-3.5, 1.2], [3.5, 1.2]]; // where eight people stand
  const byDepth = (list) => all.slice().sort((a, b) => list[a][1] - list[b][1]);

  /* ---------- 0 to 5: "Spell it out, baby, spell it out!" ---------- */
  const LINE = [["SPELL", .5, 2.42], ["IT", .86, 2.74], ["OUT", 1.12, 3.1]], BREAK = 3.34;
  function opening(T) {
    const zoom = lerp(1.32, 1.04, easeOut(T / 1.4)) + ease((T - 3.4) / 1.6) * .1; look(800, lerp(500, 440, ease(T / 1.4)), zoom); for (const [, a] of LINE) shake(T - a, 12); room("stage"); beams(T, .32 * clamp(T / .4)); footlights(T);
    let x = -8.35; for (const [w, a, b] of LINE) { for (const l of w) { const j = T - b, n = round((x + 8.35) / 1.66), dance = T > BREAK ? hop(T, n, .5) : 0, off = easeIn((T - 4.62 - n * .025) / .42) * 13;
        hang(l, x, 1.62, T - a - (n % 5) * .035, { turn: ((n % 2) * 2 - 1) * .045 + (T > BREAK ? sway(T, n) * .1 : 0) + (j > 0 && j < .34 ? j / .34 * 2 * PI : 0), up: (j > 0 && j < .34 ? sin(j / .34 * PI) * 1.5 : 0) + dance + off }); x += 1.66; } x += .72; }
    shelf();
    // the dancers come up with the lights, and step left and right together in the brass break
    const step = T > BREAK ? sin(PI / 2 * (T - BREAK) / B) * 1.1 : 0; for (const i of byDepth(ROWS)) { const [px, pz] = ROWS[i], come = spring((T - .05 - i * .04) / .45); star(i, px + step + (1 - come) * Math.sign(px) * 9, pz, 1.6, hop(T, 0, .42), { turn: sway(T, i % 2) * .12 }); }
  }

  /* ---------- 5 to 7.1: "Put your letters on the table now" ---------- */
  // a real board: the line of the song, crossing itself. [word, column, row, across, when it lands]
  const CROSS = [["PUT", 7, 5, 0, 5.3], ["YOUR", 9, 4, 0, 5.55], ["LETTERS", 4, 7, 1, 5.95], ["TABLE", 6, 7, 0, 6.5]], LAID = [], seen = new Set();
  for (const [w, c, r, across, t] of CROSS) [...w].forEach((l, j) => { const x = c + (across ? j : 0), y = r + (across ? 0 : j), k = y * N + x; if (seen.has(k)) return; seen.add(k); LAID.push([l, x - 7, y - 7, t + j * .06]); });
  LAID.sort((a, b) => a[2] - b[2]);
  const SIDES = [[-9.6, -4], [9.6, -4], [-9.9, 0], [9.9, 0], [-10.2, 4.2], [10.2, 4.2], [-12.6, -1.6], [12.6, -1.6]];
  function table(T) {
    const t = T - 5, Q = eyes.table; look(800, lerp(470, 440, ease(t / 2)), lerp(1.04, 1.4, ease((t - .3) / 1.8))); shake(T - 7, 6); room("table");
    byDepth(SIDES).forEach((i) => { const [x, z] = SIDES[i], [a, b, k] = Q(x, -.4, z), come = spring((t + .1 - i * .03) / .4); shadow(a, b, 1.1 * k); chip(i, a + (1 - come) * Math.sign(x) * 500, b - hop(T, i, .5) * k, 2.3 * k, { turn: sway(T, i) * .14 }); });
    const bx = lerp(-250, 800, ease(t / .42)) + sin(T * 13) * 14, by = lerp(-60, 130, ease(t / .42)) - easeIn((t - 1.5) / .4) * 700;
    for (const [l, x, z, land] of LAID) { const u = T - land, [a, b, k] = Q(x, 0, z + .47); if (u < -.5) continue; if (u < 0) { const v = 1 + u / .5; tumble(floor(noise(x * 3 + z) * 8), v * 1.6, lerp(bx, a, v), lerp(by + 170, b - k / 2, v) - sin(v * PI) * 60, lerp(2.2, 1, v) * k); } else { const p = 1 + .35 * exp(-u * 9) * cos(u * 18); X.fillStyle = "rgba(6,12,30,.45)"; X.fillRect(a - k * .44, b - k * .84, k * 1.0, k * .98); tile(l, a, b, k * .97 * p, { sy: .96 }); } }
    for (let i = 0; i < 26; i++) { const s = 5.25 + i * .05, u = (T - s) / .62; if (u < 0 || u > 1) continue; const a = (noise(i) > .5 ? 1 : -1) * (520 + noise(i * 11) * 500), y = lerp(by + 150, 560 + noise(i * 3) * 500, u * u); tumble(i, u * 2.2 + noise(i), bx + a * u, y - sin(u * PI) * 90, 34 + 34 * u); }
    const bw = 340; if (by > -500) at(bx, by, () => X.drawImage(PICS.bag, -bw / 2, -bw / 2, bw, bw * PICS.bag.height / PICS.bag.width), { turn: sin(T * 13) * .12, sy: 1 + sin(T * 26) * .03 });
  }

  /* ---------- 7.1 to 11.5: "D! A! N! C! E!" ---------- */
  const DX = (i) => (i - 2) * 3.3, SPOT = [0, 1, 2, 3, 4], REST = [[-8.4, 1.2], [8.4, 1.2], [-10.2, .2]];
  function dance(T) {
    const n = max(0, DANCE.findLastIndex(([, t]) => T > t - .3)), hit = DANCE[n][1], wide = ease((T - 10.85) / .22), from = n ? DX(n - 1) : DX(0), cx = lerp(P(lerp(from, DX(n), ease((T - hit + .3) / .28)), 0, -1)[0], 800, wide); look(cx, lerp(500, 450, wide), lerp(1.55, 1.06, wide)); shake(T - hit, 20); room("stage"); beams(T, .3); footlights(T);
    const top = [];
    DANCE.forEach(([l, t], i) => { const u = T - t; drop(l, DX(i), -1, 3.05, u, { turn: [.03, -.04, .03, 0, -.04][i], up: i === 3 && u > .42 ? sin(clamp((u - .42) / .4) * PI) * 1.4 : 0, fall: .2 }); if (u > 0 && i !== 3) top.push(i); });
    // the one standing there hops out of the way and up onto the letter. Except the fourth, who doesn't look up
    SPOT.forEach((i) => { const u = T - DANCE[i][1], x = DX(i), d = 1.5; if (i === 3) { if (u < 0) return star(3, x, -.6, d, hop(T, i, .3), { turn: sway(T, i) * .14 }); const free = clamp((u - .5) / .5), out = ease((u - .5) / .3); if (u < .45) { const [a, b, k] = P(x, 0, .55); chip(3, a, b, d * k * 1.25, { sy: .1, sx: 1.25 }); } else star(3, x, lerp(.6, 3.5, out), d, sin(free * PI) * .8, { sy: lerp(.1, 1, spring(free)), sx: lerp(1.35, 1, free), turn: sin(u * 22) * .14 * (1 - free * .5) }); return; }
      const j = clamp((u + .3) / .5), a = P(x, 0, -1), b = P(x, 3.05 - .06, -1); if (u < -.3) return star(i, x, -.6, d, hop(T, i, .3), { turn: sway(T, i) * .14 }); const y = lerp(a[1], b[1], easeOut(j)) - sin(j * PI) * 150 - (u > .2 ? hop(T, i, .22) * a[2] : 0); chip(i, a[0] + sin(j * PI) * 60, y, d * a[2], { turn: j < 1 ? j * 2 * PI : sway(T, i) * .12 }); });
    REST.forEach(([x, z], k) => { const i = 5 + k, jolt = DANCE.reduce((m, [, t]) => max(m, T > t ? sin(clamp((T - t) / .35) * PI) * .7 : 0), 0); star(i, x, z, 1.5, max(hop(T, k, .3), jolt), { turn: sway(T, k) * .14 }); });
  }

  /* ---------- 11.5 to 14.6: everybody dances on the board ---------- */
  const UP = [["SPELL", 11.5, 13.3], ["IT", 11.9, 13.5], ["OUT", 12.1, 13.75]];
  function floorshow(T) {
    const t = T - 11.45, Q = eyes.dance, turn = sin(t * 1.1) * .035; X.translate(W / 2, H / 2); X.rotate(turn); X.translate(-W / 2, -H / 2); look(800 + sin(t * 1.4) * 70, 470, lerp(1.2, 1.1, ease(t / 3))); shake(T - 11.5, 10); room("dance"); squares(T, .34); beams(T, .42, [[150, .42], [1450, -.42], [560, .1], [1040, -.1]]);
    let x = -7.6; for (const [w, a, b] of UP) { for (const l of w) { const n = round(x + 9), j = clamp((T - b) / .36), [px, py, k] = Q(x, 3.5 + hop(T, n, .5) + (1 - spring((T - a - n * .02) / .3)) * 6, -8.5); tile(l, px, py, 1.4 * k, { turn: sway(T, n) * .1 + ease(j) * 2 * PI }); x += 1.45; } x += .7; }
    partners(T, all);
  }

  /* ---------- 14.6 to 24: "W! O! R! D! Spell it out!" ---------- */
  const WX = [-5.7, -1.9, 1.9, 5.7], BIG = 3.6, END = 21.12, PAIR = [[0, 4], [1, 5], [2, 6], [3, 7]];
  function finale(T) {
    const n = max(0, WORD.findLastIndex(([, t]) => T > t - 1.2)), wide = ease((T - 20.35) / .3), t = T - END, go = ease(t / .3), x0 = P(WX[max(0, n - 1)], 0, -1)[0], x1 = P(WX[n], 0, -1)[0], cx = lerp(n ? lerp(x0, x1, ease((T - WORD[n][1] + 1.2) / .7) * (n === 3 ? .75 : 1)) : x1, 800, wide);
    look(cx, lerp(500, 440, wide), lerp(lerp(1.42, 1.18, n === 3 ? ease((T - 19.3) / .5) : 0), 1.03, wide)); WORD.forEach(([, a], i) => shake(T - a, i === 3 ? 30 : 18)); shake(t - .28, 16); room("stage"); beams(T, .3); footlights(T); if (t > 0) rays(T, 800, 330, "255,214,120", .34 * go);
    const crash = sin(clamp((T - WORD[3][1]) / .5) * PI) * 1.5; // everybody is thrown up when the D comes down
    WORD.forEach(([l, a], i) => {
      const u = T - a, [gx, gy, k] = P(WX[i], 0, -1), w = BIG * k; let x = gx, y = gy, turn = [.025, -.03, .03, -.03][i];
      if (t > 0) { // up into the logo
        const v = spring((t - i * .03) / .4), lx = 800 + (i - 1.5) * 188, ly = [345, 330, 342, 326][i]; return tile(l, lerp(x, lx, v), lerp(y, ly, v), lerp(w, 178, v), { turn: lerp(turn, [-.1, .05, -.05, .08][i], v) + sway(T, i) * .02 * go }); }
      if (i === 0) drop(l, WX[0], -1, BIG, u, { turn });
      if (i === 1 && u > -1.25) { // the O comes rolling in, end over end, with somebody running on top
        const v = clamp((u + 1.2) / 1.2), side = 3, q = v * side, m = floor(min(q, side - .001)), r = ease(clamp((q - m) / .92)), left = gx + (side - m) * w; if (u >= 0) { drop(l, WX[1], -1, BIG, u, { turn: 0 }); } else { // it turns about its lower left corner
          shadow(left - r * w, gy, w * .52, .4); const face = -(m + r) * PI / 2; at(left - w / 2, gy, () => { X.rotate(-r * PI / 2); X.translate(w / 2, 0); tile(l, 0, 0, w, { turn: (r * PI / 2 + face) + (side % 4) * PI / 2 - PI * 0 }); }); const tall = w * (cos(r * PI / 2) + sin(r * PI / 2)); chip(1, left - r * w, gy - tall + 6 - hop(T * 2, 0, 12), 1.45 * k, { turn: sin(T * 30) * .12 }); } }
      if (i === 2 && u > -1.25) { // the R is shoved on by two of them, and skids to a stop
        const v = easeOut((u + 1.2) / 1.2), xx = lerp(WX[2] + 13, WX[2], v), px = P(xx, 0, -1)[0]; if (u >= 0) drop(l, WX[2], -1, BIG, u, { turn }); else { shadow(px, gy, w * .52, .4); tile(l, px, gy, w, { turn: -.07 * (1 - v) - .1 * sin(v * PI) }); }
        for (const [j, dx, dz] of [[2, 2.75, -.7], [6, 3.9, .3]]) if (u < .25) star(j, xx + dx, dz, 1.45, hop(T * 2, j, .2), { turn: -.35 * (1 - clamp(u / .25)) }); for (let q = 0; q < 8; q++) { const z = (T * 3 + q / 8) % 1; X.fillStyle = `rgba(255,240,214,${.3 * (1 - z) * (u < 0)})`; X.beginPath(); X.arc(px + w * .4 + z * 120, gy - z * 40 * noise(q), 10 + z * 24, 0, 7); X.fill(); } }
      if (i === 3 && u > -1.5) { // the D hangs on a rope, with somebody on it
        const hang = 2.1, v = spring((u + 1.45) / .6), swing = sin((u + 1.4) * 5) * .1; if (u >= 0) drop(l, WX[3], -1, BIG, u, { turn, fall: .1 }); else { const low = u > -.12 ? hang * (1 - easeIn(1 + u / .12)) : hang + (1 - v) * 8 + (u > -.5 ? -.15 * sin(u * 40) : 0), [, yy] = P(WX[3], low, -1); shadow(gx, gy, w * .35, .3);
          at(gx, yy - w - 500, () => { X.translate(0, 500); X.strokeStyle = "#7a4d1c"; X.lineWidth = 13; X.beginPath(); X.moveTo(0, 8); X.lineTo(0, u > -.12 ? -60 : -900); X.stroke(); X.strokeStyle = "#e0b063"; X.lineWidth = 8; X.stroke(); tile(l, 0, w, w); chip(3, 0, 6, 1.45 * k, { turn: sin(T * 14) * .2 }); }, { turn: swing }); } }
      // whoever belongs to a letter dances on it once it has landed
      if (u > 0 || (i === 0 && u > -.24)) { const j = PAIR[i][0], from = i === 0 ? clamp((u + .24) / .5) : 1, top = P(WX[i], BIG - .05, -1)[1]; if (i !== 2) chip(j, gx, (i === 0 ? lerp(gy, top, easeOut(from)) - sin(from * PI) * 130 : top) - (max(hop(T, i, .22), crash * (i === 3 ? .5 : .7))) * k, 1.45 * k, { turn: i === 0 && from < 1 ? from * 2 * PI : sway(T, i) * .13 }); else { const f = clamp((u - .25) / .45); if (u > .25) chip(2, lerp(P(WX[2] + 2.75, 0, -.7)[0], gx, f), lerp(P(0, 0, -.7)[1], top, easeOut(f)) - sin(f * PI) * 130 - (f === 1 ? max(hop(T, i, .22), crash * .7) * k : 0), 1.45 * k, { turn: f < 1 ? -f * 2 * PI : sway(T, i) * .13 }); } }
    });
    if (t <= 0) for (const [i, x, z] of [[4, -7.4, 2.4], [5, -3.8, 4], [6, 3.8, 4], [7, 7.9, 2.4]]) { const u = T - WORD[2][1]; if (i === 6 && T > WORD[2][1] - 1.25 && u < .25) continue; star(i, x, z, z > 3 ? 1.25 : 1.45, max(hop(T, i, .3), crash * .5), { turn: sway(T, i) * .14 }); }
    else { const v = clamp((t - .26) / .3); if (v > 0) smith(X, 800, 440, 168 * lerp(2.1, 1, easeIn(v)) * (1 + .05 * exp(-(t - .56) * 6) * (t > .56)), 0); if (t > .56) glow(800, 440, 520, "255,226,150", .35 * exp(-(t - .56) * 4));
      all.forEach((i) => { const x = (i - 3.5) * 2.02, f = clamp(t / .4), z = 2.6 + (i % 2) * .5; star(i, x, z, 1.5, (1 - f) * 3.2 * (i < 4) + sin(f * PI) * (i < 4 ? .6 : 1) + hop(T, i, t > 1.7 ? .22 : .42), { turn: sway(T, i) * .14 }); }); }
    if (T > END) confetti(T, 90, clamp((T - END) / .3)); if (t > .56) flash(t - .56, .4);
  }

  /** The film T seconds in, on a canvas 16 to 9. */
  return function draw(T) {
    X.save(); X.setTransform(X.canvas.width / W, 0, 0, X.canvas.height / H, 0, 0); X.fillStyle = "#0f2c58"; X.fillRect(0, 0, W, H); X.save();
    if (T < 5) opening(T); else if (T < 6.86) table(T); else if (T < 11.45) dance(T); else if (T < 14.58) floorshow(T); else finale(T);
    X.restore(); for (const c of [5, 6.86, 11.45, 14.58]) flash(T - c, .35); const out = max(1 - T / .15, (T - LEN + .3) / .3); if (out > 0) { X.fillStyle = `rgba(8,20,44,${clamp(out)})`; X.fillRect(0, 0, W, H); } X.restore();
  };
}
