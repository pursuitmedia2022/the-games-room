// Live at Eight's winner's film, "Trapdoor Boogie" (Kevin's pick 2026-12-26; "music and fun... Doesnt need much of a premise"): the spotlight finds the winner,
// everybody else goes through the floor, and then they dance in and out of the trapdoors until they land in a tower with the winner on top.
// It is the big band song again: two bars of the opening, then straight to "Down you go!" (tools/sounds/onetakewin.py). A beat is .4 s and the first one is at 0,
// so song time in laefilm.js minus 11.11 is the time here. It is drawn with the intro film's own studio (director's win, lib/laefilm.js).
// TO CHANGE THE FILM: edit the scenes, then film the slow TVs' copy again (tools/one-take-story/film.mjs ... win).
import { castOf } from "./film.js";
import { LIVE_FILM, director } from "./laefilm.js";

const W = 1600, H = 900, FLOOR = 731, B = .4, LEN = 22.6, GOLD = "#ffc65c";
const DROP = 3.2, BOOGIE = 4.4, KEYS = 7.52, UNDER = 9.6, OOPS = 12, LAUNCH = 13.5, STACK = 15.2, LAND = 17.94, END = 19.3, BYE = 21.55;
/** best = the players who won. They are the stars of it. */
export const boogieFilm = (best) => ({ label: "The winner's film", song: "trapdoorboogie", length: LEN, video: "/brand/one-take/film/win.mp4", busy: 11, load: LIVE_FILM.load,
  make: async (ctx, players) => director(ctx, await castOf([...best, ...players.filter((p) => !best.includes(p))]), 0, (kit) => boogie(kit, best.length || 1, !best.length)) });

const { sin, cos, abs, PI, floor, min, max, exp } = Math;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, easeOut = (t) => 1 - (1 - clamp(t)) ** 3, easeIn = (t) => clamp(t) ** 3;
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; };
const noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - floor(s); };

/** won = how many of the stars won. nameless: no names in it, for the slow TVs' copy. */
export function boogie(K, won, nameless = false) {
  const { X, stars, PICS, put, camera, shake, hop, chip, shade, word, label, pill, flash, beam, rays, heads, confetti, studio, screen } = K;
  won = min(won, stars.length - 1); const champs = [...stars.keys()].slice(0, won), rest = [...stars.keys()].slice(won), n = rest.length, SHRINK = [1, 1, .78, .62, .52, .46, .4, .36][won];
  const names = champs.map((i) => stars[i].name || "You"), one = won === 1 && names[0] !== "You";
  const cheer = nameless ? "WE HAVE A WINNER!" : (won === 1 ? (one ? `${names[0]} wins!` : "You win!") : won === 2 ? `${names[0]} & ${names[1]} win!` : "The winners!").toUpperCase();
  const who = nameless ? "YOU!" : (won === 1 ? (one ? `${names[0]}!` : "You!") : won === 2 ? `${names[0]} & ${names[1]}!` : "All of you!").toUpperCase();

  /** Whoever won, side by side if it was a tie. x, y = the middle, d = how wide one chip is when there is only one. */
  function heroes(x, y, d, { turn = 0, sx = 1, sy = 1, T = 0, bob = 0 } = {}) {
    const e = d * SHRINK; X.save(); X.translate(x, y); X.rotate(turn); champs.forEach((i, k) => chip(i, (k - (won - 1) / 2) * e * 1.12, (d - e) / 2 + (bob ? hop(T, bob, won > 1 ? k * .5 : 0) : 0), e, { sx, sy })); X.restore();
  }
  /** A trapdoor in somebody's colour. y = where its owner stands, k = its size, 1 as in the game. */
  const door = (i, x, open, y = FLOOR, k = 1) => put(PICS.traps, stars[i].n * 480, open ? 260 : 0, 480, 260, x - 120 * k, y - 61 * k, 240 * k, 130 * k);
  /** Only what is above the floor, or in the hole down to its front edge. */
  const inHole = (x, y, k, fn) => { X.save(); X.beginPath(); X.rect(x - 400, -900, 800, 900 + y); X.ellipse(x, y, 80 * k, 17 * k, 0, 0, PI); X.clip(); fn(); X.restore(); };
  const lamps = (T, a = .45) => rest.concat(champs).forEach((i, k) => beam(130 + k * 191, stars[i].ink, a, sin(T * 3.6 + k * 1.3) * 90));
  const at8 = (k) => W / 2 + (k - 3.5) * 155;
  const order = (() => { const l = rest.slice(), left = Math.ceil(l.length / 2); return [...l.slice(0, left), ...champs, ...l.slice(left)]; })(); // left to right, the winner in the middle
  const X8 = Object.fromEntries(order.map((i, k) => [i, at8(k)])), HX = champs.reduce((s, i) => s + X8[i], 0) / won;

  /* ---------- 0: who is it going to be? ---------- */
  function pick(T) {
    const found = T - 6 * B, step = floor(T / B), tour = rest.length > 1 ? [rest[n - 1], rest[0], rest[n >> 1], rest[1 % n], rest[n - 1], rest[0]] : Array(6).fill(rest[0]), on = tour[min(step, 5)], was = tour[max(0, min(step, 5) - 1)];
    X.save(); shake(found, 12); camera(W / 2, lerp(500, 450, ease(T / 3)), lerp(1.12, 1.02, ease(T / 3))); studio(found > 0 ? .15 : .6);
    screen(() => { if (found < 0) { word("AND THE", 800, 262, 84, { at: .1, T, w: .1 }); word("WINNER IS...", 800, 376, 92, { at: .45, T, fill: GOLD, w: .1, wide: 620 }); } else word(who, 800, 326, 150, { at: 6 * B, T, fill: GOLD, w: .1, wide: 610 }); });
    if (found > 0) lamps(T, .4 * clamp(found / .2));
    const x = found > 0 ? HX : lerp(X8[was], X8[on], ease((T - step * B) / .16));
    order.forEach((i) => {
      const x = X8[i], champ = i < won, lit = found < 0 && i === on, sad = found > 0 && !champ ? clamp(found / .3) : 0, leap = champ && found > 0 ? hop(T, 90) : lit ? hop(T, 46) : sad ? 0 : hop(T, 9, i % 2 ? .5 : 0);
      door(i, x, false); shade(x, FLOOR - 4, 96, .35); chip(i, x, FLOOR - 65 + leap, 112, { turn: sad * .22 * (i % 2 ? 1 : -1), sy: 1 - sad * .06 });
    });
    beam(x, "#fff3cf", 1); if (found < 0) beam(x, "#fff3cf", .6); X.restore(); heads(T, 858); if (found > 0) confetti(found + .2); flash(found, .25);
  }
  /* ---------- 3.2: "Down you go!" ---------- */
  function drop(T) {
    const t = T - DROP; X.save(); camera(W / 2, 460, lerp(1.02, 1.12, ease(t / 1.2))); rest.forEach((_, k) => shake(t - .1 - k * .1, 5)); studio(.1); lamps(T);
    screen(() => word(who, 800, 326, 150, { at: 0, T, fill: GOLD, w: .1, wide: 610 }));
    rest.map((i) => i).sort((a, b) => abs(X8[b] - 800) - abs(X8[a] - 800)).forEach((i, k) => {
      const x = X8[i], u = t - .1 - k * .1, y = u < 0 ? 0 : u < .1 ? -26 * sin(u / .1 * PI) : 2300 * (u - .1) ** 2; door(i, x, u > 0);
      if (y < 330) inHole(x, FLOOR, 1, () => chip(i, x, FLOOR - 65 + y, 112, { turn: u > 0 ? sin(T * 34) * .16 : .22 * (i % 2 ? 1 : -1), sy: u > .1 ? 1.12 : 1 }));
    });
    champs.forEach((i) => { door(i, X8[i], false); shade(X8[i], FLOOR - 4, 96, .35); chip(i, X8[i], FLOOR - 65 + hop(T, 60), 112, { turn: sin(T * 9) * .1 }); }); X.restore(); heads(T, 858);
    word("DOWN YOU GO!", 800, 112, 150, { at: DROP + .06, T, turn: -.03 });
  }
  /* ---------- 4.4: up, down, up, down ---------- */
  const SIDE = Array.from({ length: n }, (_, k) => { const left = Math.ceil(n / 2), l = k < left, m = l ? left : n - left, j = l ? k : k - left, gap = min(190, 500 / m); return l ? 555 - (m - 1 - j) * gap : 1045 + j * gap; });
  /** The losers going up and down like pistons. phase: a whole number of beats up and down again; every other one is half way round. */
  function pistons(T, y, k, high) {
    rest.forEach((i, j) => door(i, SIDE[j], true, y, k)); rest.forEach((i, j) => {
      const p = T / B / 2 + (j % 2) * .5, u = p - floor(p), up = sin(u * PI) * high - 175 * k; inHole(SIDE[j], y, k, () => chip(i, SIDE[j], y - 9 - 56 * k - up, 112 * k, { turn: (floor(p) % 2 ? 1 : -1) * ease(u) * 6.283, sy: 1 + abs(cos(u * PI)) * .1 }));
    });
  }
  function dancer(T, x, y, d, move) { // the winner's own steps, one move every two beats
    const b = T / B, s = sin(b * PI / 2), a = abs(sin(b * PI)); shade(x, y + d * .52, d * (.95 - a * .2), .45);
    if (move === 0) heroes(x + s * 34, y - a * 34, d, { turn: s * .24, T }); else if (move === 1) { const p = b / 2 - floor(b / 2); heroes(x, y - sin(p * PI) * 130, d, { sx: max(.08, abs(cos(p * PI * 2))) , T }); } else heroes(x, y - a * 60, d, { turn: ease(b / 2 - floor(b / 2)) * 6.283, T });
  }
  function dance(T) {
    const t = T - BOOGIE, down = floor(T / B) % 2; X.save(); camera(800 + sin(t * 1.6) * 24, 470, 1.04 + .02 * (1 - (T / B) % 1)); studio(.05); lamps(T, .55);
    screen(() => { X.globalAlpha = 1; word(down ? "DOWN!" : "UP!", 800, 326, 190, { at: floor(T / B) * B - .12, T, fill: down ? "#ff8fc6" : GOLD, w: .09, wide: 600 }); });
    pistons(T, FLOOR + 10, 1.12, 450); dancer(T, 800, 690, 218, floor(t / (B * 2)) % 3); X.restore(); heads(T, 872); flash(t, .14);
    word("THROUGH THE FLOOR!", 800, 84, 104, { at: 5.65, T, turn: -.02 });
  }
  /* ---------- 7.52: the winner runs along the others' heads, like playing a piano ---------- */
  const KX = rest.map((_, k) => lerp(210, 1390, n > 1 ? k / (n - 1) : .5));
  const RUN = [[KEYS + .06, .86, 1], [KEYS + 1.06, .86, -1]];
  function keys(T) {
    const t = T - KEYS, y = FLOOR + 30, second = T >= RUN[1][0] - .1, [from, long, way] = RUN[second ? 1 : 0], u = clamp((T - from) / long), stops = way > 0 ? [60, ...KX, 1540] : [1540, ...KX.slice().reverse(), 60], p = u * (stops.length - 1), j = min(stops.length - 2, floor(p)), f = p - j;
    X.save(); camera(800, 480, 1.03); studio(.1); lamps(T, .5); screen(() => { word("LIVE", 640, 326, 130, { at: second ? KEYS + 1 : KEYS, T, w: .1, wide: 280 }); word("AT 8!", 958, 326, 130, { at: second ? KEYS + 1.2 : KEYS + .2, T, fill: GOLD, w: .1, wide: 300 }); });
    KX.forEach((x, k) => door(rest[k], x, true, y, 1.3));
    KX.forEach((x, k) => { const when = RUN.map(([a, l, w]) => a + (w > 0 ? k + 1 : n - k) / (n + 1) * l), hit = min(...when.map((w) => (T >= w ? T - w : 9))), dip = hit < 9 ? 95 * exp(-hit * 5) * cos(hit * 13) : 0; inHole(x, y, 1.3, () => chip(rest[k], x, y - 62 + dip + hop(T, 8, k % 2 ? .5 : 0), 146, { sy: 1 - clamp(dip / 95) * .18, sx: 1 + clamp(dip / 95) * .12 })); });
    const hx = lerp(stops[j], stops[j + 1], f); heroes(hx, y - 250 - sin(f * PI) * 105 + (f < .15 || f > .85 ? 14 : 0), 168, { turn: way * (.16 + sin(p * PI) * .1), T }); X.restore(); heads(T, 872); flash(t, .14);
  }
  /* ---------- 9.6: what it looks like from under the stage ---------- */
  function cellar(line, dark = 0) { // line = where the stage floor is
    const g = X.createLinearGradient(0, line, 0, H + 200); g.addColorStop(0, "#2b1763"); g.addColorStop(1, "#120934"); X.fillStyle = g; X.fillRect(-100, line, W + 200, H + 500 - line);
    X.strokeStyle = "rgba(160,120,255,.13)"; X.lineWidth = 3; for (let r = 0; r < 16; r++) { const y = line + 40 + r * 46; X.beginPath(); X.moveTo(-100, y); X.lineTo(W + 100, y); X.stroke(); for (let c = -1; c < 17; c++) { const x = c * 104 + (r % 2) * 52; X.beginPath(); X.moveTo(x, y); X.lineTo(x, y + 46); X.stroke(); } }
    for (const x of [22, 1578]) { X.fillStyle = "#4a2fa0"; X.fillRect(x - 26, line, 52, H); X.fillStyle = "rgba(255,255,255,.12)"; X.fillRect(x - 26, line, 10, H); }
    if (dark) { X.fillStyle = `rgba(9,4,36,${dark})`; X.fillRect(-100, line, W + 200, H); }
  }
  function planks(line, holes, wide) { // the stage seen from the side, with gaps for the trapdoors, and their flaps hanging down
    X.fillStyle = "#6c49d8"; let x = -100; for (const h of [...holes, null]) { const end = h === null ? W + 100 : h - wide; X.fillStyle = "#7b55ea"; X.fillRect(x, line - 14, end - x, 30); X.fillStyle = "#3d238f"; X.fillRect(x, line + 8, end - x, 12); if (h !== null) x = h + wide; }
  }
  const flap = (x, line, wide, colour) => { for (const s of [-1, 1]) { X.save(); X.translate(x + s * wide, line + 4); X.rotate(s * .16); X.fillStyle = colour; X.beginPath(); X.roundRect(-7, 0, 14, wide * .92, 5); X.fill(); X.restore(); } };
  function trampoline(x, y, w, dip, colour) { // y = the middle of the mat when nobody is on it
    X.strokeStyle = "#b9b4d6"; X.lineWidth = 9; X.lineCap = "round"; for (const s of [-1, 1]) { X.beginPath(); X.moveTo(x + s * w * .44, y); X.lineTo(x + s * w * .54, y + 92); X.stroke(); }
    const mat = (c, wide, up) => { X.strokeStyle = c; X.lineWidth = wide; X.beginPath(); X.moveTo(x - w * .44, y - up); X.quadraticCurveTo(x, y + dip * 2 - up, x + w * .44, y - up); X.stroke(); }; mat("#6a5a9e", 17, 0); mat("#d9d0ff", 5, 5);
    X.strokeStyle = colour; X.lineWidth = 17; for (const s of [-1, 1]) { X.beginPath(); X.moveTo(x + s * w * .52, y); X.lineTo(x + s * w * .4, y); X.stroke(); }
  }
  const strip = (line) => { X.save(); X.beginPath(); X.rect(-100, -200, W + 200, 200 + line); X.clip(); X.translate(0, line - 640); studio(.05); X.restore(); };
  function below(T) {
    const line = 330, t = T - UNDER, wide = 82; X.save(); camera(800, lerp(420, 455, ease(t / .6)), lerp(1.1, 1.02, ease(t / 1.2))); strip(line);
    const xs = rest.map((_, k) => { const left = Math.ceil(n / 2), l = k < left; return l ? 130 + k * (left > 1 ? 480 / (left - 1) : 0) : 1470 - (n - 1 - k) * (n - left > 1 ? 480 / (n - left - 1) : 0); });
    cellar(line); xs.forEach((x, k) => { X.save(); X.globalCompositeOperation = "screen"; const g = X.createLinearGradient(0, line, 0, 820); g.addColorStop(0, "rgba(255,190,240,.4)"); g.addColorStop(1, "rgba(255,190,240,0)"); X.fillStyle = g; X.beginPath(); X.moveTo(x - wide, line); X.lineTo(x + wide, line); X.lineTo(x + wide * 1.5, 820); X.lineTo(x - wide * 1.5, 820); X.fill(); X.restore(); });
    xs.forEach((x, k) => flap(x, line, wide, stars[rest[k]].ink));
    xs.forEach((x, k) => { // a bounce lasts two beats, and lands on one
      const p = T / B / 2 + (k % 2) * .5, u = p - floor(p), h = 4 * u * (1 - u), press = u < .1 ? 1 - u / .1 : u > .92 ? (u - .92) / .08 : 0; trampoline(x, 772, 176, press * 40 + 6, stars[rest[k]].ink); chip(rest[k], x, 706 + press * 34 - h * 565, 118, { turn: (k % 2 ? 1 : -1) * u * 6.283, sy: 1 - press * .2, sx: 1 + press * .16 });
    });
    planks(line, xs, wide); dancer(T, 800, line - 98, 160, floor(t / (B * 2)) % 2 ? 2 : 0); X.restore(); flash(t, .14);
    X.save(); X.translate(800, 548); X.rotate(-.04); X.fillStyle = "rgba(8,3,32,.5)"; X.beginPath(); X.roundRect(-150, -50, 312, 122, 16); X.fill(); X.fillStyle = "#ffe9b0"; X.beginPath(); X.roundRect(-156, -58, 312, 122, 16); X.fill(); X.strokeStyle = "#e8193c"; X.lineWidth = 7; X.beginPath(); X.roundRect(-144, -46, 288, 98, 10); X.stroke(); X.font = "50px Righteous"; X.textAlign = "center"; X.textBaseline = "middle"; X.fillStyle = "#1a0c4e"; X.fillText("QUIET", 0, -18); X.font = "34px Righteous"; X.fillStyle = "#e8193c"; X.fillText("ON SET", 0, 26); X.restore();
  }
  /* ---------- 12: the winner is standing on a trapdoor too ---------- */
  const OPEN = 13.2;
  function oops(T) {
    const t = T - OOPS, z = ease((T - 12.5) / .5), fall = T - OPEN, y = FLOOR + 20; X.save(); camera(800, lerp(470, 590, z), lerp(1.05, 1.7, z)); studio(.12); beam(800, "#fff3cf", .8);
    KX.forEach((x, k) => { const xx = x + (x < 800 ? -60 : 60) * (abs(x - 800) < 190 ? 3.6 : 1); door(rest[k], xx, true, FLOOR, 1.1); inHole(xx, FLOOR, 1.1, () => chip(rest[k], xx, FLOOR - 20 + lerp(130, 0, spring((t - k * .04) / .3)), 118, { turn: T > 12.7 ? (xx < 800 ? .16 : -.16) : 0 })); }); // they are all watching
    door(champs[0], 800, fall > 0, y, 1.55 + (won > 1 ? .5 : 0)); const drop = fall > .12 ? 2600 * (fall - .12) ** 2 : fall > 0 ? -16 : 0, k = 1.55 + (won > 1 ? .5 : 0);
    if (fall < 0) shade(800, y - 6, 150, .4); inHole(800, y, k, () => heroes(800 + (T > 12.8 && fall < 0 ? sin(T * 80) * 4 : 0), y - 92 + drop + (T < 12.6 ? hop(T, 44) : 0), 166, { turn: fall > 0 ? sin(T * 30) * .08 : T < 12.6 ? sin(T * 8) * .12 : 0, sy: fall > .12 ? 1.14 : 1, T })); X.restore();
    word("UH-OH...", 800, 130, 150, { at: 12.64, T, turn: -.03, fill: GOLD });
  }
  /* ---------- 13.5: "There's no way of stopping" ---------- */
  function launch(T) {
    const t = T - LAUNCH, HIT = .3, GO = .74, up = t - GO; // lands on the biggest trampoline of all, and goes up
    if (up < .1) { const press = t < HIT ? 0 : sin(clamp((t - HIT) / (GO - HIT)) * PI * .5) * (up > 0 ? 1 - up / .1 : 1); X.save(); camera(800, 520, 1.05); shake(t - HIT, 18); X.translate(0, -300); cellar(0); X.translate(0, 300); lamps(T, .3); rest.slice(0, 4).forEach((i, k) => { const x = [190, 400, 1200, 1410][k]; shade(x, 862, 110, .5); chip(i, x, 800 + hop(T, 20, k * .5), 124, { turn: (k < 2 ? 1 : -1) * .12 }); });
      trampoline(800, 690, 520, 14 + press * 190, stars[champs[0]].ink); heroes(800, t < HIT ? lerp(-260, 590, easeIn(t / HIT) * .4 + t / HIT * .6) : 590 + press * 180 - max(0, up) * 5200, 210, { sy: 1 - press * .24, sx: 1 + press * .2, T }); X.restore(); }
    else { const v = up - .1, g = X.createLinearGradient(0, 0, 0, H), c = stars[champs[0]].ink; g.addColorStop(0, "#1a0c4e"); g.addColorStop(1, c); X.fillStyle = g; X.fillRect(0, 0, W, H); rays(800, 980, T * 2, "#fff", .16);
      X.strokeStyle = "rgba(255,255,255,.6)"; X.lineCap = "round"; for (let i = 0; i < 34; i++) { const y = ((noise(i) * 1500 + v * (2300 + noise(i + 5) * 1500)) % 1500) - 300; X.lineWidth = 4 + noise(i + 2) * 8; X.beginPath(); X.moveTo(noise(i + 9) * W, y); X.lineTo(noise(i + 9) * W, y + 130 + noise(i + 7) * 150); X.stroke(); }
      heroes(800, lerp(1150, 500, easeOut(v / .22)) - easeIn((v - .5) / .36) * 1000, 380, { turn: v * 11, T }); word("NO STOPPING!", 800, 130, 160, { at: LAUNCH + GO + .14, T, fill: GOLD, turn: -.03 }); }
    flash(t - GO - .1, .16);
  }
  /* ---------- 15.2: they jump out, one a beat, and land in a tower ---------- */
  const D = 134, ROWS = n > 5 ? [n - 3, 3] : n > 2 ? [n - n / 2 | 0, n / 2 | 0] : [n], SPOTS = []; ROWS[0] = n - (ROWS[1] || 0); { let r = 0; for (const m of ROWS) { for (let k = 0; k < m; k++) SPOTS.push([800 + (k - (m - 1) / 2) * D * 1.04, FLOOR - 40 - r * D * .9, r]); r++; } }
  const ORDER = SPOTS.map((_, k) => k), WHEN = ORDER.map((k) => STACK + .3 + k * min(B, 2.4 / n)), TOP = FLOOR - 40 - ROWS.length * D * .9 - 12;
  /** Everybody in the tower. give = how squashed it is, 0 to 1. */
  function tower(T, give = 0, sway = 0, jump = 0) {
    SPOTS.forEach(([x, y, r], k) => {
      const i = rest[k], u = T - WHEN[k], from = k % 2 ? 1720 : -120; if (u < -.36) return; const f = clamp((u + .36) / .36), land = u > 0 ? exp(-u * 9) * cos(u * 24) * .14 : 0, h = (r + 1) * sway * 26;
      const px = lerp(from, x, f) + h, py = lerp(FLOOR + 150, y, ease(f)) - sin(f * PI) * (330 + r * 60) + give * (r + 1) * 26 + jump * (1 + r * .35); if (f >= 1 && !r) shade(x, FLOOR + 24, 120, .4); chip(i, px, py, D, { turn: f < 1 ? (1 - f) * (k % 2 ? 7 : -7) : sway * .07 * (r + 1) + sin(T * 7.85 + k) * .03, sy: 1 - land - give * .16, sx: 1 + land + give * .12 });
    });
  }
  function stack(T) {
    const t = T - STACK, drop = T - 17.42; X.save(); WHEN.forEach((w) => shake(T - w, 6)); camera(800, 460, 1.02); studio(.1); lamps(T, .5);
    screen(() => { word("ONE", 640, 262, 104, { at: 15.2, T, w: .1 }); word("TAKE!", 938, 262, 104, { at: 15.4, T, fill: GOLD, w: .1 }); word("THAT’S ALL", 800, 392, 88, { at: 16.53, T, w: .1 }); });
    tower(T, 0, sin(T * 3.9) * .4); const u = clamp(drop / (LAND - 17.42)); if (drop > 0) heroes(800, lerp(-200, TOP - 26, u * u), 156, { turn: (1 - u) * 5, T }); X.restore(); heads(T, 878); flash(t, .16);
    if (T > 16.9 && drop < .3) { X.fillStyle = GOLD; const y = 64 + sin(T * 16) * 14; X.beginPath(); X.moveTo(740, y - 34); X.lineTo(860, y - 34); X.lineTo(800, y + 40); X.fill(); } // look up!
  }
  /* ---------- 17.94: "Live! Live!" ---------- */
  const perch = (T, t, much) => TOP - 26 + much * 60;
  function land(T) {
    const t = T - LAND, give = exp(-t * 6) * abs(cos(t * 9)), second = t > .57 ? -sin(clamp((t - .57) / .5) * PI) * 60 : 0; X.save(); shake(t, 22); shake(t - .57, 16); camera(800, lerp(450, 420, ease(t / 1.2)), lerp(1.04, 1.12, ease(t / 1.2))); studio(.05); rays(800, 430, T, "#fff", .1); lamps(T, .6);
    tower(T, give, 0, second); heroes(800, perch(T, t, give) + second * 2, 156, { sy: 1 - give * .2, sx: 1 + give * .14, turn: second ? sin(t * 8) * .1 : 0, T }); X.restore(); heads(T, 878); confetti(t + .5);
    word("LIVE!", 262, 280, 200, { at: LAND, T, turn: -.1, wide: 430 }); word("LIVE!", 1338, 280, 200, { at: LAND + .57, T, fill: GOLD, turn: .1, wide: 430 }); flash(t, .18);
  }
  /* ---------- 19.3: take a bow, and one last trapdoor ---------- */
  function bow(T) {
    const t = T - END, bye = T - BYE, sway = sin(T * PI / B / 2) * clamp(t / .4) * (bye > 0 ? 0 : 1); X.save(); camera(800, 450, 1); shake(bye, 14); shake(bye - .52, 10); studio(.05); lamps(T, .6);
    if (bye > .3) screen(() => { const L = PICS.logo, h = 250 * lerp(1.5, 1, spring((bye - .3) / .25)), w = h * L.naturalWidth / L.naturalHeight; put(L, 800 - w / 2, 318 - h / 2, w, h); });
    if (bye < 0) tower(T, 0, sway * .55, -abs(sin(T * PI / B)) * 12); else { SPOTS.forEach(([x, , r], k) => { if (!r) door(rest[k], x, true, FLOOR + 26, .74); }); SPOTS.forEach(([x, y, r], k) => { const d = 2600 * max(0, bye - r * .05) ** 2; X.save(); X.beginPath(); X.rect(-200, -300, 2000, 300 + FLOOR + 30); X.clip(); if (d < 700) chip(rest[k], x, y + d, D, { turn: sin(T * 30 + k) * .1, sy: 1.08 }); X.restore(); }); }
    const f = clamp((bye - .14) / .38), hy = bye < 0 ? TOP - 26 - abs(sin(T * PI / B)) * 22 : lerp(TOP - 26, 690, easeIn(f) * .5 + f * f * .5), squash = bye > .52 ? exp(-(bye - .52) * 7) * cos((bye - .52) * 20) * .2 : 0; if (f >= 1) shade(800, 778, 190, .5);
    heroes(800 + sway * 44, hy, lerp(156, 200, f), { turn: bye < 0 ? sway * .12 : bye < .52 ? sin(T * 26) * .1 : 0, sy: 1 - squash, sx: 1 + squash, T }); X.restore(); heads(T, 882); confetti(t + 1.86);
    if (bye < .1) word(cheer, 800, 118, 150, { at: END, T, fill: GOLD, turn: -.025, wide: 1400 });
  }

  const SCENES = [[0, pick], [DROP, drop], [BOOGIE, dance], [KEYS, keys], [UNDER, below], [OOPS, oops], [LAUNCH, launch], [STACK, stack], [LAND, land], [END, bow]];
  return (T) => { X.setTransform(K.q, 0, 0, K.q, 0, 0); X.globalAlpha = 1; SCENES.findLast(([from]) => T >= from - 1e-6)?.[1](T); };
}
