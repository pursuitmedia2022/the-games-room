// Take Your Pick's winner's film, "Crowd Surf" (Kevin's pick 2026-12-26; "music and fun... Doesnt need much of a premise"): the headliner dives off the stage, and
// this time the crowd catches them. Up past the tower, over the loo, and when the rain comes the crowd makes a wave and the winner surfs it on a guitar pick.
// It is "Up, Up, Up" again: the first two bars, then straight to "up, up, up" (tools/sounds/surffilm.py), so song time in typfilm.js minus 10.909 is the time here.
// It is drawn with the intro film's own field, stage and crowd (director's win, lib/typfilm.js).
// TO CHANGE THE FILM: edit the scenes, then film the slow TVs' copy again (tools/fest-climb/film.mjs ... win).
import { castOf } from "./film.js";
import { PICK_FILM, director } from "./typfilm.js";
import { RUNGS } from "./fest.js";

const W = 1600, H = 900, LEN = 21.7, GOLD = "#ffd23f";
const DIVE = 1.84, UPS = 3.62, LAP = 7.29, RAIN = 10.93, TUBE = 14.56, FLY = 17.29, END = 18.84;
/** best = the players who won. They are the headliners. */
export const surfFilm = (best) => ({ label: "The winner's film", song: "crowdsurf", length: LEN, video: "/brand/take-your-pick/film/win.mp4", busy: 15.5, load: PICK_FILM.load,
  make: async (ctx, players) => director(ctx, await castOf([...best, ...players.filter((p) => !best.includes(p))]), 0, (kit) => surf(kit, best.length || 1, !best.length)) });

const { sin, cos, abs, PI, floor, min, max, exp, atan2 } = Math, TAU = PI * 2;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t, mod = (a, n) => ((a % n) + n) % n;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, easeOut = (t) => 1 - (1 - clamp(t)) ** 3, easeIn = (t) => clamp(t) ** 3;
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; };
const noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - floor(s); };

/** won = how many of the stars won. nameless: no names in it, for the slow TVs' copy. */
export function surf(K, won, nameless = false) {
  const { X, q, B, IN, stars, PICS, put, camera, shake, hop, flash, chip, shade, word, burst, pick, prop, drops, fan, dim, stage, tower, rain, bolt, heads, confetti } = K;
  won = min(won, stars.length - 1); const champs = [...stars.keys()].slice(0, won), rest = [...stars.keys()].slice(won), n = rest.length, SMALL = [1, 1, .78, .64, .56, .5, .45, .41][won], beatAt = (k) => IN + k * B;
  const names = champs.map((i) => stars[i].name || "You"), cheer = nameless ? "We have a winner!" : won === 1 ? (names[0] === "You" ? "You win!" : `${names[0]} wins!`) : won === 2 ? `${names[0]} & ${names[1]} win!` : "The winners!";

  /** Whoever won, side by side if it was a tie. x, y = the middle, d = one winner's width. roll: each spins on the spot. */
  function heroes(x, y, d, { turn = 0, roll = 0, sx = 1, sy = 1, T = 0, bob = 0 } = {}) { const e = d * SMALL; X.save(); X.translate(x, y); X.rotate(turn); champs.forEach((i, k) => chip(i, (k - (won - 1) / 2) * e * 1.14, (d - e) / 2 + (bob ? hop(T, bob, k * .5) : 0), e, { turn: roll * (k % 2 ? -1 : 1), sx, sy })); X.restore(); }
  /** The field, sliding past. off = how far we have come. */
  function field(off = 0, storm = 0) { const w = 2120, o = mod(off + 260, w * 2); for (const [img, a] of storm <= 0 ? [[PICS.field, 1]] : storm >= 1 ? [[PICS["field-storm"], 1]] : [[PICS.field, 1], [PICS["field-storm"], storm]]) { X.save(); X.globalAlpha = a; for (let k = 0; k < 3; k++) { const x = k * w - o; if (x > W + 200 || x < -w - 200) continue; X.save(); if (k % 2) { X.translate(x + w, 0); X.scale(-1, 1); } else X.translate(x, 0); put(img, 0, -180, w + 1, 1260); X.restore(); } X.restore(); } }
  /** The crowd's heads, standing where they are while we go by. lift(x) = how far up they are pushed. */
  function crowd(T, off, y, { rows = 2, lift = () => 0, r = 58, gap = 92, from = 0 } = {}) {
    for (let j = from; j < rows; j++) { const g = gap * (1 + j * .1), first = floor((off * (1 + j * .06) - 140) / g); for (let i = first; i < first + 24; i++) { const x = i * g - off * (1 + j * .06) + (j % 2) * g / 2 + noise(i + j * 31) * 18; if (x > W + 140) break; fan(mod(i * 5 + j * 3, 6), x, y + j * 66 + hop(T, 14, (i + j) % 2 ? .5 : 0) - lift(x, j), r + j * 6 + noise(mod(i, 97) + 40) * 6, sin(T * 6 + i) * .06); } }
  }
  const streaks = (T, a, dir = 1) => { X.lineCap = "round"; for (let i = 0; i < 20; i++) { const y = 40 + noise(i) * 700, x = mod(noise(i + 4) * 2300 - dir * T * (1700 + noise(i + 8) * 1500), 2300) - 350; X.strokeStyle = `rgba(255,240,255,${a * (.4 + noise(i + 2) * .6)})`; X.lineWidth = 3 + noise(i + 6) * 5; X.beginPath(); X.moveTo(x, y); X.lineTo(x + 180 + noise(i + 1) * 200, y); X.stroke(); } };

  /* ---------- 0: the last note of the show ---------- */
  function gig(T) {
    X.save(); shake(T - .02, 14); stage(T, lerp(1.04, 1.14, ease(T / 1.8))); shade(800, 800, 330 + won * 60, .6); X.save(); camera(800, 482, lerp(1.04, 1.14, ease(T / 1.8)));
    heroes(800, 620, 300, { turn: sin(T * 7) * .06, sy: 1.05 + .06 * sin(T * 40), sx: .97, T, bob: 14 }); prop("mic", 800 - 190 - won * 24, 850, 560, { turn: .06 }); X.restore(); word("Goodnight, everybody!", 800, 110, 130, { at: .1, T, fill: GOLD, turn: -.02 }); X.restore(); heads(T, 840); confetti(T + 1.2);
  }
  /* ---------- 1.84: a run-up, and off the front ---------- */
  function dive(T) {
    const t = T - DIVE, go = T - 2.74, u = clamp(t / .9), v = clamp(go / 1.05), x = go < 0 ? lerp(-260, 400, u) : lerp(400, 1130, v), y = go < 0 ? 292 + hop(T, 50) : 292 - 760 * v + 1080 * v * v; X.save(); camera(lerp(760, 860, ease(t / 1.8)), lerp(440, 400, ease(t / 1.8)), 1.1); field(); put(PICS["film/deck"], -330, 330, 900, 900 * PICS["film/deck"].height / PICS["film/deck"].width);
    crowd(T, -430, 770, { rows: 1 }); rest.forEach((i, k) => chip(i, 700 + k * 128, 752 + hop(T, 40, k * .5), 122, { turn: -.16 })); crowd(T, -520, 850, { rows: 2 }); dim(790, .6); if (go < 0) shade(x, 366, 170, .5); heroes(x, y, 175, { roll: go < 0 ? t * 9 : go * 6.5, T }); X.restore();
    word("Catch me!", 1060, 130, 180, { at: 2.74, T, fill: GOLD, turn: -.04 });
  }
  /* ---------- 3.6: "Up, up, up, to the top we go" ---------- */
  const UP = [[3.73, 200], [4.21, 190], [4.63, 230], [5.01, 260], [5.45, 330], [5.79, 380], [6.17, 560]], SAY = [["Up!", 330, 640, -.06], ["Up!", 420, 440, .05], ["Up!", 330, 260, -.05], ["To the", 360, 640, .03], ["top", 420, 420, -.04], ["we", 360, 260, .04], ["GO!", 800, 700, -.03]];
  const high = (T) => { let y = 690; for (const [a, g] of UP) if (T > a) y -= easeOut((T - a) / .5) * g; const l = UP.findLast(([a]) => T > a)?.[0] ?? T; return y + max(0, T - l - .25) ** 2 * 260; };
  function up(T) {
    const y = high(T), cy = min(450, lerp(y, high(T - .12), .6) + 40), sway = sin(T * 2.4) * 60; X.save(); shake(T - (UP.findLast(([a]) => T > a)?.[0] ?? 0), 10); camera(800, cy, 1); const g = X.createLinearGradient(0, -1900, 0, -170); g.addColorStop(0, "#0d0a35"); g.addColorStop(.45, "#2a1468"); g.addColorStop(1, "#982ca4"); X.fillStyle = g; X.fillRect(-200, -2900, 2000, 2740); if (cy > -600) { field(); X.fillStyle = (() => { const f = X.createLinearGradient(0, -182, 0, 60); f.addColorStop(0, "#982ca4"); f.addColorStop(1, "rgba(152,44,164,0)"); return f; })(); X.fillRect(-200, -182, 2000, 242); tower(); }
    for (let i = 0; i < 70; i++) { const s = 2 + noise(i + 5) * 4; X.fillStyle = `rgba(255,250,225,${clamp((-300 + noise(i) * -200 - (-1900 + noise(i + 2) * 1700)) / 400 + .2) * (.5 + .5 * sin(T * 5 + i))})`; X.beginPath(); X.arc(noise(i + 9) * W, -2300 + noise(i + 2) * 1900, s, 0, 7); X.fill(); }
    { const m = X.createRadialGradient(1230, -1500, 20, 1230, -1500, 380); m.addColorStop(0, "rgba(255,240,200,.5)"); m.addColorStop(1, "rgba(255,240,200,0)"); X.fillStyle = m; X.fillRect(850, -1880, 760, 760); X.fillStyle = "#ffedc2"; X.beginPath(); X.arc(1230, -1500, 128, 0, 7); X.fill(); X.fillStyle = "rgba(214,170,120,.4)"; for (const [a, b, r] of [[-46, -30, 26], [30, 24, 34], [44, -54, 16], [-30, 52, 18]]) { X.beginPath(); X.arc(1230 + a, -1500 + b, r, 0, 7); X.fill(); } }
    rest.forEach((i, k) => { const l = min(7, k), [rx, ry] = RUNGS[l], look = clamp((ry - y) / 200, -1, 1); chip(i, rx - 40, ry - 38 + hop(T, 14, k * .5), 80, { turn: -.3 * look }); }); // they all watch from the tower
    if (cy > -150) { crowd(T, 0, 800, { rows: 2, lift: (x) => { const l = T - (UP.slice(0, 3).findLast(([a]) => T > a - .05)?.[0] ?? -9); return l < .3 ? 60 * sin(clamp(l / .3) * PI) * exp(-(((x - 700) / 260) ** 2)) : 0; } }); }
    for (let i = 0; i < 7; i++) cloud(noise(i + 3) * 1500, -420 - i * 200, 1 + noise(i) * .6, i); heroes(700 + sway, y, 200, { roll: (T - UPS) * 4.4, T }); X.restore(); if (T > 3.73) streaksUp(T);
    UP.forEach(([a], i) => { if (T >= a && T < (UP[i + 1]?.[0] ?? 99)) { const [w, x, yy, turn] = SAY[i]; word(w, i < 6 ? (i % 2 ? 1330 : 270) : x, i < 6 ? 300 + (i % 3) * 90 : yy, i < 3 ? 210 + i * 24 : i === 6 ? 320 : 180, { at: a, T, fill: i % 2 ? "#fff" : GOLD, turn, wide: i < 6 ? 480 : 1400 }); } });
  }
  /** A soft evening cloud. */
  function cloud(x, y, s, seed) { for (let i = 0; i < 9; i++) { const cx = x + (i - 4) * 34 * s, cy = y - sin(i / 8 * PI) * 30 * s + noise(seed + i) * 14, r = (44 + noise(seed * 3 + i) * 34) * s, g = X.createRadialGradient(cx, cy - r * .2, 0, cx, cy, r); g.addColorStop(0, "rgba(255,214,240,.34)"); g.addColorStop(1, "rgba(200,130,220,0)"); X.fillStyle = g; X.fillRect(cx - r, cy - r, r * 2, r * 2); } }
  function streaksUp(T) { const l = T - (UP.findLast(([a]) => T > a)?.[0] ?? 0); X.strokeStyle = `rgba(255,240,255,${.5 * max(0, 1 - l / .4)})`; X.lineCap = "round"; for (let i = 0; i < 16; i++) { const x = noise(i) * W, y = mod(noise(i + 3) * 1200 + T * 2600, 1200) - 200; X.lineWidth = 3 + noise(i + 5) * 5; X.beginPath(); X.moveTo(x, y); X.lineTo(x, y + 150); X.stroke(); } }
  /* ---------- 7.3: one lap of the field ---------- */
  const LOO = beatAt(20), SPEED = 760; // the bounce off the roof lands on the beat
  function lap(T) {
    const t = T - LAP, off = t * SPEED, wx = 760, lx = wx + (LOO - T) * SPEED; let y = 622 + hop(T, 46); if (t < .12) y = lerp(-200, 622, t / .12); const j = T - (LOO - .5), k = T - LOO; if (j > 0 && k < 0) y = lerp(622, 292, easeOut(j / .5)); if (k >= 0 && k < .92) { const u = k / .92; y = lerp(292, 622, u) - sin(u * PI) * 330; }
    X.save(); shake(t - .1, 16); shake(k, 18); camera(800, 450, 1.03); field(off * .55); if (abs(lx - 800) < 1200) { shade(lx, 770, 330, .5); prop("loo", lx, 772, 430, { sy: k > 0 && k < .3 ? 1 - .16 * sin(k / .3 * PI) : 1, turn: k > 0 ? sin(k * 30) * .06 * exp(-k * 3) : 0 }); }
    const near = (x) => (y > 540 ? -26 * exp(-(((x - wx) / 130) ** 2)) : 0); crowd(T, off, 762, { rows: 1, lift: near }); heroes(wx, y, 200, { roll: T * 10, T }); rest.forEach((i, r) => chip(i, wx - 190 - r * 118 + sin(T * 3 + r) * 12, 770 + hop(T, 74, r * .5), 124, { turn: .16 + sin(T * 9 + r) * .08 })); crowd(T, off, 846, { rows: 2, from: 0 }); dim(790, .6); streaks(T, .22); X.restore();
    if (T < LOO - .75) word("Lap of honour!", 800, 120, 150, { at: LAP + .1, T, turn: -.02 }); else if (k < 0) word("Mind the loo!", 800, 120, 160, { at: LOO - .75, T, turn: .02 }); else word("Occupied!", 800, 120, 170, { at: LOO, T, fill: "#9fe8ff", turn: -.03 });
  }
  /* ---------- 10.9: "Rain's coming down", so the crowd makes a wave ---------- */
  const board = (x, y, d, turn, i = null, T = 0, wob = 0) => { X.save(); X.translate(x, y); X.rotate(turn); X.save(); X.translate(0, d * .5); X.scale(1, .34); X.rotate(-PI / 2); const s = d * (i === null ? 1.7 + (won - 1) * .24 : 1.7); put(PICS.pick, -s / 2, -s / 2, s, s); X.restore(); if (i === null) heroes(0, 0, d, { T, turn: wob }); else chip(i, 0, 0, d, { turn: wob }); X.restore(); };
  function wave(T) {
    const t = T - RAIN, off = t * 820 + 3000, A = lerp(20, 330, ease(t / 1.4)) + sin(T * 2.2) * 16, cx = 640; const f = (x) => A * (x < cx ? exp(-(((x - cx) / 620) ** 2)) : exp(-(((x - cx) / 330) ** 2))), slope = (x) => atan2(f(x - 20) - f(x + 20), 40); X.save(); camera(800, 440, 1.02); field(off * .5, ease(t / .5)); bolt(T - 12.29, 1250, 520, 7, 8); streaks(T, .16);
    crowd(T, off, 700, { rows: 1, lift: f, gap: 74 }); rest.forEach((i, k) => { const x = cx - 130 - k * 105, late = 11.85 + k * .1, u = clamp((T - late) / .4); if (u <= 0) return; board(x, 700 - f(x) - 96 + lerp(400, 0, spring(u)) + hop(T, 16, k * .5), 84, slope(x) * .8, i, T, sin(T * 8 + k) * .12); });
    crowd(T, off, 766, { rows: 1, lift: f, gap: 78 }); const x = cx + 215 + sin(T * 2.6) * 34; board(x, 742 - f(x) - 172 - (t < .5 ? lerp(280, 0, easeIn(t / .5)) : 0), 215, slope(x) * .72 - .06, null, T, sin(T * 7) * .1); crowd(T, off, 842, { rows: 6, lift: (z) => f(z) * .86, gap: 84 }); dim(800, .5); X.restore(); rain(T, ease(t / .4)); drops((T * 1.6) % .7, x + 40, 700, .5); flash(T - 12.29, .2, .5);
    if (T < 12.35) word("Rain’s coming down!", 800, 110, 140, { at: 11.0, T, fill: "#9fd0ff", turn: -.02 }); else word("Surf’s up!", 800, 120, 200, { at: 12.35, T, fill: GOLD, turn: -.03 });
  }
  /* ---------- 14.6: right inside it ---------- */
  function tube(T) {
    const t = T - TUBE, off = t * 1300 + 8000, CX = 830, CY = 430, wob = sin(T * 2.3); X.save(); shake((T - IN) % B, 5); camera(800, 450, 1.05, 0); field(off * .5, 1); streaks(T, .4); bolt(T - 15.92, 1330, 420, 11, 7);
    const outs = rest.map((i, k) => [i, 15.0 + k * 2.1 / n]); // and one by one, off they come
    for (let j = 0; j < 4; j++) { const R = 385 + j * 104, m = 20 + j * 3; for (let i = 0; i < m; i++) { const a = PI * .44 + mod(i / m + T * .3 * (1 + j * .06), 1) * PI * 1.36, x = CX + cos(a) * R * 1.16, y = CY + sin(a) * R * .93 + hop(T, 8, i * .5); const s = 60 + j * 13; X.save(); X.globalAlpha = 1; fan(mod(i * 5 + j * 2, 6), x, y, s, a - PI / 2 + PI); X.restore(); } }
    crowd(T, off, 800, { rows: 2, gap: 86, r: 66 }); outs.forEach(([i, a], k) => { const u = T - a, x = 500 - (k % 3) * 150, y = 600 - (k % 2) * 70; if (u < 0) { if (k < 3 || T > outs[k - 3][1] + .15) board(x + sin(T * 4 + k) * 14, y + hop(T, 18, k * .5), 104, -.1, i, T, sin(T * 20 + k) * .14); } else if (u < .9) { chip(i, x - u * 760, y - 620 * u + 900 * u * u, 120, { turn: -u * 15 }); pick(x - u * 420, y + 60 - 300 * u + 1200 * u * u, 100, { turn: u * 9 }); } });
    board(960 + wob * 40, 520 + cos(T * 3.1) * 16, 300, -.13 + wob * .08, null, T, sin(T * 6) * .1); for (let i = 0; i < 26; i++) { const p = mod(noise(i) + T * 1.7, 1); X.fillStyle = `rgba(214,234,255,${.85 * (1 - p)})`; X.beginPath(); X.arc(850 - p * 520 - noise(i + 7) * 60, 690 - sin(p * PI) * (120 + noise(i + 3) * 190), 5 + noise(i + 5) * 11, 0, 7); X.fill(); } X.restore(); rain(T, .8); flash(t, .16); flash(T - 15.92, .18, .4);
    if (T < 16.1) word("Hang on!", 860, 130, 190, { at: TUBE + .1, T, turn: -.03 }); else word("Woohoo!", 860, 130, 230, { at: 16.1, T, fill: GOLD, turn: .03 });
  }
  /* ---------- 17.3: it throws them all the way back to the stage ---------- */
  function fly(T) {
    const t = T - FLY, u = t / (END - FLY); X.save(); shake(t, 14); burst("#ff8a3c", "#7a1f9a", T); X.save(); X.translate(800, 450); for (let i = 0; i < 20; i++) { const p = mod(noise(i) + t * 1.4, 1), a = noise(i + 5) * TAU; pick(cos(a) * p * 1100, sin(a) * p * 700, 40 + p * 110, { turn: T * 5 + i }); } X.restore();
    rest.forEach((i, k) => { const a = k / n * TAU + t * 1.6; chip(i, 800 + cos(a) * 600, 470 + sin(a) * 310, 150, { turn: t * (k % 2 ? 9 : -9) }); }); heroes(800, 470 + sin(T * 5) * 16, lerp(300, 420, ease(u)), { roll: t * 8.1, T }); X.restore(); flash(t, .16); word("Encore!", 800, 130, 230, { at: 17.75, T, fill: GOLD, turn: -.04 });
  }
  /* ---------- 18.8: back at the microphone ---------- */
  function finale(T) {
    const t = T - END, drop = spring(t / .26); X.save(); shake(t, 26); stage(T, 1.06, null); X.save(); camera(800, 482, 1.06); rest.forEach((i, k) => { const l = k % 2, m = k >> 1, x = l ? 1100 + m * 130 : 500 - m * 130, u = spring((t - .1 - k * .05) / .3); shade(x, 772, 120, .5); chip(i, x, lerp(-200, 702, u) + hop(T, 40, k * .5), 138, { turn: sin(T * 7 + k) * .14 }); });
    shade(800, 830, 330 + won * 50, .6); heroes(800, lerp(-300, 640, drop) + hop(T, 30), 310, { turn: sin(T * 7) * .08, T }); prop("mic", 800 - 200 - won * 24, 872, 560, { turn: .06 + sin(T * 9) * .02 }); X.restore(); X.restore();
    [[250, 260, 0], [1350, 240, .35], [560, 200, .7], [1090, 180, 1.05], [250, 200, 1.4], [1350, 260, 1.7]].forEach(([x, y, a], k) => { const v = t - a; if (v < 0 || v > .9) return; X.save(); X.translate(x, y); X.globalCompositeOperation = "lighter"; for (let i = 0; i < 26; i++) { const g = i / 26 * TAU, r = 230 * easeOut(v / .6) * (i % 2 ? 1 : .62), px = cos(g) * r, py = sin(g) * r + v * v * 90; X.strokeStyle = `${["#ffd23f", "#7fe9ff", "#ff9ddb"][k % 3]}`; X.globalAlpha = clamp((.9 - v) / .5); X.lineWidth = 7; X.lineCap = "round"; X.beginPath(); X.moveTo(px * .72, py * .72); X.lineTo(px, py); X.stroke(); } X.restore(); });
    heads(T, 862); confetti(t + 1.6); flash(t, .26); word(cheer, 800, 124, 180, { at: END + .05, T, fill: GOLD, turn: -.02 });
  }

  const SCENES = [[0, gig], [DIVE, dive], [UPS, up], [LAP, lap], [RAIN, wave], [TUBE, tube], [FLY, fly], [END, finale]];
  return (T) => { X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = "source-over"; X.fillStyle = "#3a0f4a"; X.fillRect(0, 0, W, H); X.save(); SCENES.findLast(([a]) => T >= a - 1e-6)?.[1](T); X.restore(); };
}
