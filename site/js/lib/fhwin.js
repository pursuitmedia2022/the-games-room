// Full House's winner's film, "Top of the Spins" (Kevin's pick 2026-12-26; "music and fun... Doesnt need much of a premise"): everybody dances on a giant record.
// Sir Reginald finds the speed switch, the others fly off one by one, and the winner ends up as the label of a number one record.
// It is the theme song from start to finish with light effects under it (tools/sounds/spinsfilm.py). A beat is .4545 s, the first one at 0; the words of the song are in lib/fhfilm.js.
// It is drawn with the music video's own hall, girls and dance steps (director's win, lib/fhfilm.js).
// TO CHANGE THE FILM: edit the scenes, then film the slow TVs' copy again (tools/full-house/film.mjs ... win).
import { castOf } from "./film.js";
import { BINGO_FILM, director } from "./fhfilm.js";

const W = 1600, H = 900, LEN = 26.8, GOLD = "#ffe08a", CREAM = "#fff6e6", PLUM = "#7a1240";
const SPIN = 2.27, DIAL = 5.9, FAST = 6.8, DUCKS = 8.02, TEA = 9.6, SEVEN = 11.36, SPLAT = 13.2, STAY = 14.54, FRENZY = 16.82, STOP = 22.05, ONE = 23.18, NAME = 24.42;
/** best = the players who won. They stand in the middle of the record. */
export const spinsFilm = (best) => ({ label: "The winner's film", song: "topofthespins", length: LEN, video: "/brand/full-house/film/win.mp4", busy: 17.5, load: BINGO_FILM.load,
  make: async (ctx, players) => director(ctx, await castOf([...best, ...players.filter((p) => !best.includes(p))]), 0, (kit) => spins(kit, best.length || 1, !best.length)) });

const { sin, cos, abs, PI, floor, min, max, exp } = Math, TAU = PI * 2;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t, mod = (a, n) => ((a % n) + n) % n;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, easeOut = (t) => 1 - (1 - clamp(t)) ** 3, easeIn = (t) => clamp(t) ** 3;
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; };
const noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - floor(s); };

// how fast the record turns: [from when, radians a second], straight lines in between
const SPEED = [[0, 0], [1.9, 0], [2.3, 1], [6.3, 1], [6.8, 2.1], [11, 2.3], [13.2, 3], [16.8, 3.4], [18.6, 6.5], [20.6, 11], [22.0, 13], [22.12, 0], [99, 0]];
/** How far round it is at T. */
const angle = (T) => { let a = 0; for (let i = 1; i < SPEED.length; i++) { const [t0, v0] = SPEED[i - 1], [t1, v1] = SPEED[i], u = min(T, t1) - t0; if (u <= 0) break; a += v0 * u + (v1 - v0) * u * u / 2 / (t1 - t0); } return a; };
const speedAt = (T) => { const i = max(1, SPEED.findIndex(([t]) => t > T)), [t0, v0] = SPEED[i - 1], [t1, v1] = SPEED[i]; return lerp(v0, v1, (T - t0) / (t1 - t0)); };

/** won = how many of the stars won. nameless: no names in it, for the slow TVs' copy. */
export function spins(K, won, nameless = false) {
  const { X, q, B, stars, PICS, ink, put, camera, shake, flash, dim, word, shade, chip, host, dancer, singer, mic, hall, beams, wipe, ball, confetti } = K;
  won = min(won, stars.length - 1); const champs = [...stars.keys()].slice(0, won), rest = [...stars.keys()].slice(won), n = rest.length, beat = (T) => T / B, at = (k) => k * B, pulse = (T) => max(0, 1 - mod(beat(T), 1) * 1.7);
  const names = champs.map((i) => stars[i].name || "You"), cheer = nameless ? "We have a winner!" : won === 1 ? (names[0] === "You" ? "You win!" : `${names[0]} wins!`) : won === 2 ? `${names[0]} & ${names[1]} win!` : "The winners!";
  // when each of the others leaves: the gags that need somebody get them first
  const OFF = { boot: 6.82, tea: 9.55, seven: 12.27, splat: 13.2, f1: at(38), f2: at(40), f3: at(42) }, WHO = {};
  ["f3", "tea", "splat", "boot", "seven", "f1", "f2"].slice(0, n).sort((a, b) => OFF[a] - OFF[b]).forEach((g, k) => { WHO[g] = rest[k]; });
  const gone = Object.fromEntries(Object.entries(WHO).map(([g, i]) => [i, OFF[g]])), seat = Object.fromEntries(rest.map((i, k) => [i, k / n * TAU + .5]));

  /* ---------- the record ---------- */
  const CX = 800, CY = 640, RX = 640, RY = 232, LABEL = "#1fc0b4";
  /** Seen from the side of the room. a = how far round, lift = how high off the floor, tilt = leaning. */
  function record(a, { lift = 0, tilt = 0, T = 0, fast = 0 } = {}) {
    X.fillStyle = `rgba(40,4,24,${.5 - lift * .0012})`; X.beginPath(); X.ellipse(CX, CY + 44, RX * 1.03, RY * 1.04, 0, 0, TAU); X.fill();
    X.save(); X.translate(CX, CY - lift); X.rotate(tilt); const side = X.createLinearGradient(-RX, 0, RX, 0); side.addColorStop(0, "#050308"); side.addColorStop(.3, "#4a3b58"); side.addColorStop(.45, "#0c0812"); side.addColorStop(.8, "#3a2d46"); side.addColorStop(1, "#050308");
    X.fillStyle = side; X.beginPath(); X.ellipse(0, 24, RX, RY, 0, 0, PI); X.lineTo(-RX, 0); X.ellipse(0, 0, RX, RY, 0, PI, 0, true); X.fill(); X.fillStyle = "#17111f"; X.beginPath(); X.ellipse(0, 0, RX, RY, 0, 0, TAU); X.fill();
    X.save(); X.scale(1, RY / RX); X.lineWidth = 2.6; for (let r = .97; r > .4; r -= .045) { X.strokeStyle = r > .94 || abs(r - .7) < .02 ? "rgba(150,125,175,.55)" : "rgba(120,98,145,.3)"; X.beginPath(); X.arc(0, 0, RX * r, 0, TAU); X.stroke(); }
    X.globalCompositeOperation = "screen"; for (let i = 0; i < 4; i++) { const b = (i % 2 ? .35 : PI + .35) + (i > 1 ? 1.35 : 0) + sin(T * 1.7 + i) * .05, w = i > 1 ? .16 : .3; for (const [z, o] of [[w, .13], [w * .45, .16]]) { X.fillStyle = `rgba(255,214,240,${o})`; X.beginPath(); X.moveTo(0, 0); X.arc(0, 0, RX * .97, b - z / 2, b + z / 2); X.fill(); } } // the shine stays where the light is
    const LIGHTS = ["255,70,60", "255,180,50", "40,220,205", "255,110,190"]; for (let i = 0; i < 4; i++) { const b = a + i * PI / 2; X.fillStyle = `rgba(${LIGHTS[i]},${.16 + .2 * pulse(T)})`; X.beginPath(); X.moveTo(0, 0); X.arc(0, 0, RX * .97, b, b + .34 + fast * .9); X.fill(); } X.globalCompositeOperation = "source-over";
    X.fillStyle = "#0c6f69"; X.beginPath(); X.arc(0, 0, RX * .385, 0, TAU); X.fill(); X.fillStyle = LABEL; X.beginPath(); X.arc(0, 0, RX * .37, 0, TAU); X.fill(); for (let i = 0; i < 12; i += 2) { X.fillStyle = "rgba(255,246,230,.42)"; X.beginPath(); X.moveTo(0, 0); X.arc(0, 0, RX * .36, a + i * PI / 6, a + (i + 1) * PI / 6); X.fill(); } X.strokeStyle = GOLD; X.lineWidth = 7; X.beginPath(); X.arc(0, 0, RX * .335, 0, TAU); X.stroke(); X.restore(); X.restore();
  }
  /** Where somebody is on it: r = 0 the middle, 1 the edge. y is where their foot goes. */
  const on = (a, r, lift = 0, tilt = 0) => { const x = cos(a) * RX * r, y = sin(a) * RY * r; return [CX + x * cos(tilt) - y * sin(tilt), CY - lift + y + x * sin(tilt), 1 + sin(a) * r * .24]; };
  /** The arm of the record player, coming in from the right. down: 0 = up in the air, 1 = the needle is in the groove. */
  function arm(down, T, wob = 0) {
    const bx = 1490, by = 470, [ex, ey] = [lerp(1330, 1268, down) + wob, lerp(330, 585, down) - (down >= 1 ? abs(sin(T * 14)) * 2.5 : 0)], mx = 1452, my = lerp(250, 420, down);
    shade(1490, 640, 190, .4); X.lineCap = "round"; const post = X.createLinearGradient(1450, 0, 1530, 0); post.addColorStop(0, "#8d96a3"); post.addColorStop(.35, "#fff"); post.addColorStop(1, "#6d7684"); X.fillStyle = post; X.beginPath(); X.roundRect(1452, by, 76, 172, 14); X.fill(); X.fillStyle = "#b8202b"; X.beginPath(); X.roundRect(1436, by + 140, 108, 44, 12); X.fill();
    for (const [c, w, o] of [["rgba(40,4,24,.35)", 30, 10], ["#6d7684", 28, 0], ["#dfe5ec", 20, -2], ["#fff", 7, -6]]) { X.strokeStyle = c; X.lineWidth = w; X.beginPath(); X.moveTo(bx + 60, by - 40 + o); X.quadraticCurveTo(mx, my + o, ex, ey - 34 + o); X.stroke(); }
    X.fillStyle = "#4b5360"; X.beginPath(); X.arc(bx + 66, by - 42, 36, 0, TAU); X.fill(); X.fillStyle = "#8a94a2"; X.beginPath(); X.arc(bx + 58, by - 50, 22, 0, TAU); X.fill();
    X.save(); X.translate(ex, ey - 30); X.rotate(.5); X.fillStyle = "#b8202b"; X.beginPath(); X.roundRect(-64, -24, 92, 50, 12); X.fill(); X.fillStyle = "#ff6a5c"; X.beginPath(); X.roundRect(-58, -19, 80, 14, 7); X.fill(); X.restore(); X.strokeStyle = "#fff"; X.lineWidth = 5; X.beginPath(); X.moveTo(ex - 34, ey - 28); X.lineTo(ex - 40, ey + 6); X.stroke();
  }
  /** Whoever won, in the middle of the label. */
  function heroes(T, d, { lift = 0, tilt = 0, move = "twist", amp = 1, still = false } = {}) {
    champs.forEach((i, k) => { const a = k / won * TAU + angle(T) * .5, [x, y] = on(a, won > 1 ? .2 : 0, lift, tilt), e = d * [1, 1, .74, .64, .56, .5, .46, .42][won]; if (still) { shade(x, y, e); chip(i, x, y - e / 2, e, { turn: sin(T * 9 + k) * .22 }); } else dancer(i, x, y - e / 2, e, T, move, { n: k, amp }); });
  }
  /** Everybody who is still on, and anybody who has just left. fling = how long they are seen flying. */
  function riders(T, { d = 150, lift = 0, tilt = 0, move = "hop", hero = 210, r = .64, only = () => true, extra = [] } = {}) {
    const a0 = angle(T), v = speedAt(T), l = []; for (const i of rest) { if (!only(i)) continue; const off = T - (gone[i] ?? 99), a = seat[i] + (off > 0 ? angle(gone[i]) : a0); if (off > 1.1) continue;
      const [x, y, s] = on(a, r, lift, tilt), e = d * s; if (off > 0) { const dir = cos(a) >= 0 ? 1 : -1, u = off / 1.1; l.push([y + 400, () => chip(i, x + dir * (200 + 1100 * u) * u * 1.6, y - e / 2 - 620 * u + 500 * u * u, e * (1 + u * .6), { turn: dir * u * 16 })]); continue; }
      const lean = clamp((v - 1.6) / 6) * -cos(a) * .75; l.push([y, () => { if (v > 5) for (const g of [2, 1]) { const [gx, gy] = on(a - g * .1, r, lift, tilt); X.globalAlpha = .22; chip(i, gx, gy - e / 2, e, { turn: lean }); X.globalAlpha = 1; } if (v > 2.6) { shade(x, y, e); chip(i, x, y - e / 2 - abs(sin(T * 22 + i)) * 8, e, { turn: lean + sin(T * 26 + i) * .05 }); } else dancer(i, x, y - e / 2, e, T, move, { n: i }); }]); }
    l.push([CY - lift + 2, () => heroes(T, hero, { lift, tilt, move: v > 5 ? "roll" : "twist" })], ...extra); l.sort((p, o) => p[0] - o[0]).forEach(([, f]) => f());
  }
  const girls = (T, y = 385, d = 150) => { singer(1, 130, y + 20, d * .92, T); singer(0, 320, y, d, T); singer(2, 1262, y, d * .92, T); };
  /** The hall, sliding past as if we were on the record too. */
  function whirl(T, blur = 0) { const w = 2000, off = mod(angle(T) * 420, w * 2); for (let k = -1; k < 3; k++) { const x = k * w - off; if (x > W || x < -w) continue; X.save(); if (k % 2) { X.translate(x + w, 0); X.scale(-1, 1); } else X.translate(x, 0); put(PICS.hall0, 0, -112.5, w, 1125); X.restore(); } if (blur) { X.globalAlpha = .4; for (const o of [70, 140]) { const x = -mod(off + o, w * 2); for (let k = 0; k < 3; k++) { X.save(); if (k % 2) { X.translate(x + k * w + w, 0); X.scale(-1, 1); } else X.translate(x + k * w, 0); put(PICS.hall0, 0, -112.5, w, 1125); X.restore(); } } X.globalAlpha = 1; } }
  const streaks = (T, a) => { X.lineCap = "round"; for (let i = 0; i < 22; i++) { const y = 60 + noise(i) * 780, x = mod(noise(i + 4) * 2200 + T * (1800 + noise(i + 8) * 1500), 2200) - 300; X.strokeStyle = `rgba(255,246,230,${a * (.4 + noise(i + 2) * .6)})`; X.lineWidth = 3 + noise(i + 6) * 6; X.beginPath(); X.moveTo(x, y); X.lineTo(x + 170 + noise(i + 1) * 220, y); X.stroke(); } };

  /* ---------- 0: it lands, they hop on, the needle drops ---------- */
  function land(T) {
    const thud = T - .4545, fall = clamp(T / .4545); X.save(); shake(thud, 22); camera(800, lerp(440, 465, ease(T / 2.2)), lerp(1, 1.05, ease(T / 2.2))); hall(0); beams(T, .7); girls(T); X.save(); X.translate(0, lerp(-900, 0, easeIn(fall) * .5 + fall * .5)); record(0, { T }); X.restore();
    const l = [...rest.map((i, k) => [i, seat[i], .64, 150, .62 + k * .1]), ...champs.map((i, k) => [i, k / won * TAU, won > 1 ? .2 : 0, 210 * [1, 1, .74, .64, .56, .5, .46, .42][won], .5])]; l.map(([i, a, r, d, from]) => { const [x, y, s] = on(a, r); return [y, i, x, d * (i < won ? 1 : s), from]; }).sort((a, b) => a[0] - b[0]).forEach(([y, i, x, d, from]) => { const u = clamp((T - from) / .55); if (!u) return; if (u >= 1) return dancer(i, x, y - d / 2, d, T, "hop", { n: i }); chip(i, lerp(x < 800 ? -160 : 1760, x, u), y - d / 2 - sin(u * PI) * 300, d, { turn: (1 - u) * (x < 800 ? -6 : 6) }); });
    arm(ease((T - 1.35) / .45), T); X.restore(); flash(thud, .16); word("Drop the needle!", 800, 170, 176, T, .52, { wide: 1300, c: GOLD });
  }
  /* ---------- 2.3 and 6.8: round and round ---------- */
  function round(T) {
    const t = T - SPIN, fast = T >= FAST; X.save(); shake(T - OFF.boot, 14); camera(800 + sin(T * .8) * 26, 465, fast ? 1.1 : lerp(1.04, 1.12, ease(t / 3.4))); hall(0); beams(T, .9); girls(T); record(angle(T), { T }); arm(1, T); riders(T, { move: t < 1.8 ? "side" : "hop" }); X.restore();
    if (fast) word("Wheee!", 800, 175, 190, T, OFF.boot + .05, { c: GOLD }); else { word("Round and round", 800, 165, 160, T, 2.76, { wide: 1200 }); }
  }
  /* ---------- 5.9: Sir Reginald finds the switch ---------- */
  function dial(T, to = 1) {
    const t = T - DIAL, click = T - 6.36, set = to * ease(click / .12), wob = click > 0 ? sin(click * 34) * .14 * exp(-click * 7) : 0; X.save(); shake(click, 12); camera(800, 450, 1.03); X.save(); camera(620, 330, 1.5); hall(0); X.restore(); dim(.28); beams(T, .5);
    X.save(); X.translate(960, 500); X.fillStyle = "rgba(40,4,24,.45)"; X.beginPath(); X.roundRect(-420, -260, 880, 580, 56); X.fill(); const g = X.createLinearGradient(0, -280, 0, 300); g.addColorStop(0, "#fff"); g.addColorStop(.12, "#c3ccd6"); g.addColorStop(.5, "#f4f7fa"); g.addColorStop(1, "#8d96a3"); X.fillStyle = g; X.beginPath(); X.roundRect(-440, -285, 880, 580, 56); X.fill(); X.fillStyle = "#c22a35"; X.beginPath(); X.roundRect(-414, -259, 828, 528, 40); X.fill(); X.fillStyle = "rgba(255,255,255,.12)"; X.beginPath(); X.roundRect(-414, -259, 828, 190, 40); X.fill();
    X.textAlign = "center"; X.textBaseline = "middle"; const A = [-.95, 0, .95], a = lerp(A[0], A[1], set) + wob; ["33", "45", "78"].forEach((s, k) => { const lit = (k === 0 && click < 0) || (k === 1 && click >= 0); X.save(); X.translate(sin(A[k]) * 300, 120 - cos(A[k]) * 300); X.fillStyle = lit ? "#fff" : "rgba(255,246,230,.75)"; X.font = `800 ${lit ? 116 : 92}px "Open Sans"`; X.fillText(s, 0, 0); X.restore(); });
    X.translate(0, 120); X.fillStyle = "rgba(40,4,24,.4)"; X.beginPath(); X.arc(6, 14, 150, 0, TAU); X.fill(); const k = X.createRadialGradient(-50, -60, 10, 0, 0, 150); k.addColorStop(0, "#fff"); k.addColorStop(.5, "#c9d2da"); k.addColorStop(1, "#727c8a"); X.fillStyle = k; X.beginPath(); X.arc(0, 0, 146, 0, TAU); X.fill(); X.rotate(a); X.fillStyle = "#2a1426"; X.beginPath(); X.roundRect(-13, -138, 26, 120, 13); X.fill(); X.fillStyle = "#17111f"; X.beginPath(); X.arc(0, 0, 40, 0, TAU); X.fill(); X.restore();
    const jump = click > -.3 && click < .25 ? sin(clamp((click + .3) / .55) * PI) : 0; host(click > 0 ? "rego" : "reg", 300 + jump * 120, lerp(1200, 600, spring(t / .3)) - jump * 110, 330, { turn: jump * .35 + sin(T * 7) * .04 }); X.restore();
  }
  /* ---------- 8: "Two little ducks" ---------- */
  function ducks(T) {
    const t = T - DUCKS; X.save(); camera(800, 465, 1.12 - .04 * ease(t / 1.5)); hall(0); beams(T, .9); girls(T); record(angle(T), { T }); const extra = [["duck1", .4], ["duck2", .95]].map(([n, off]) => { const a = -2.3 + t * 2.75 - off, [x, y, s] = on(a, .98), g = PICS[n], h = 205 * s, w = h * g.width / g.height, b = beat(T) * PI; return [y + 1, () => { shade(x, y, w * .8, .4); X.save(); X.translate(x, y + 14 - abs(sin(b + off)) * 24); X.scale(sin(a) > 0 ? -1 : 1, 1); X.rotate(sin(b) * .12); put(g, -w / 2, -h, w, h); X.restore(); }]; }); arm(1, T);
    riders(T, { r: .62, d: 132, extra }); X.restore(); word("Two little ducks", 800, 165, 170, T, 8.18, { wide: 1240 });
  }
  /* ---------- 9.6: "and a cup of tea" ---------- */
  const PLOP = 10.72;
  function tea(T) {
    const t = T - TEA, s = T - PLOP, g = PICS.cup, w = 820, h = w * g.height / g.width, wob = sin(beat(T) * PI) * .03 + (s > 0 ? sin(s * 22) * .07 * exp(-s * 5) : 0), i = WHO.tea; X.save(); shake(s, 12); X.save(); camera(744, 330, 1.35); hall(0); X.restore(); dim(.2); beams(T, .5);
    singer(0, 1300, 420, 250, T, "sway", { floor: false, amp: .8 }); X.save(); X.translate(760, lerp(1500, 880, easeOut(t / .35))); X.rotate(wob); const u = clamp((T - 9.95) / (PLOP - 9.95)), fx = lerp(-1050, -20, u), fy = lerp(-560, -h * .72, u * u) - sin(u * PI) * 260;
    const bob = s > 0 ? -h * .9 + 220 * (1 - spring((s - .12) / .35)) + sin(T * 6) * 8 : fy, guest = () => (i === undefined ? ball(3, s > 0 ? -20 : fx, bob, 88, T * 4) : chip(i, s > 0 ? -20 : fx, bob, 230, { turn: s > 0 ? sin(T * 5) * .12 : u * 15 })); if (s < 0) { if (u > 0) guest(); } else { X.save(); X.beginPath(); X.rect(-700, -1500, 1400, 1500 - h * .74); X.clip(); guest(); X.restore(); }
    put(g, -w / 2, -h, w, h); if (s < 0 && u > .97) guest(); if (s > 0) { X.save(); X.beginPath(); X.rect(-300, -h * 1.9, 560, h * 1.9 - h * .8); X.clip(); guest(); X.restore(); }
    if (s > 0) for (let k = 0; k < 30; k++) { const a = -PI * (.1 + .8 * noise(k)), v = 420 + noise(k + 7) * 520, r = 9 + noise(k + 3) * 18, px = -20 + cos(a) * v * s, py = -h * .84 + sin(a) * v * s + 900 * s * s; if (s < .95 && py < 60) { X.fillStyle = "#b8641f"; X.beginPath(); X.arc(px, py, r * (1 - s * .5), 0, 7); X.fill(); X.fillStyle = "rgba(255,230,190,.7)"; X.beginPath(); X.arc(px - r * .3, py - r * .3, r * .28, 0, 7); X.fill(); } }
    X.restore(); word("Cup of tea", 800, 790, 190, T, 9.98, { c: GOLD }); X.restore();
  }
  /* ---------- 11.4: "Come on, lucky seven" ---------- */
  function seven(T) {
    const t = T - SEVEN, hit = T - OFF.seven, i = WHO.seven, end = i === undefined ? 1.2 : seat[i] + angle(OFF.seven), a = end + (hit < 0 ? hit * 5.6 : hit * 3.4), [x, y, s] = on(a, .82), r = 96 * s; X.save(); shake(hit, 20); camera(800, 470, lerp(1.06, 1.16, ease(t / 1.8)), sin(beat(T) * PI / 2) * .012); hall(0); beams(T, 1); girls(T); record(angle(T), { T }); arm(1, T);
    riders(T, { d: 145, extra: [[y + 2, () => { shade(x, y, r * 2); ball(7, x, y - r + 8, r, a * 5, .35 + .4 * pulse(T)); }]] }); X.restore(); word("Lucky seven", 800, 175, 190, T, 12.04, { c: GOLD });
  }
  /* ---------- 13.2: "come home to me", straight at the television ---------- */
  function splat(T) {
    const t = T - SPLAT, HIT = 13.64, s = T - HIT, i = WHO.splat; X.save(); if (i !== undefined) shake(s, 26); X.save(); camera(800, 470, 1.02); hall(0); beams(T, .9); girls(T); record(angle(T), { T }); arm(1, T); riders(T, { d: 145, only: (k) => k !== i }); X.restore();
    if (i !== undefined) { if (s < 0) { const u = clamp(t / (HIT - SPLAT)); chip(i, lerp(1100, 800, u), lerp(560, 520, u) - sin(u * PI) * 60, lerp(120, 500, easeIn(u)), { turn: u * 12 }); } else { const slide = easeIn((s - .3) / .62) * 1000, squash = exp(-s * 8) * .3; dim(.12);
      X.strokeStyle = "rgba(255,255,255,.75)"; X.lineCap = "round"; for (let k = 0; k < 9; k++) { const a = k * .7 + .2, L = 330 + noise(k) * 300, z = clamp(s / .06); X.lineWidth = 5; X.beginPath(); X.moveTo(800 + cos(a) * 230, 450 + sin(a) * 200); X.lineTo(800 + cos(a + .06) * lerp(230, L * .7, z), 450 + sin(a + .06) * lerp(200, L * .6, z)); X.lineTo(800 + cos(a - .03) * lerp(230, L, z), 450 + sin(a - .03) * lerp(200, L * .85, z)); X.stroke(); } // a crack in the glass
      chip(i, 800 + sin(s * 40) * 6 * exp(-s * 6), 520 + slide, 570, { turn: 12 + s * .25, sx: 1 + squash, sy: 1 - squash + min(.12, slide / 5000) }); } }
    X.restore(); word(i === undefined ? "Come home" : "Splat!", 800, 160, 175, T, i === undefined ? 13.2 : HIT, { c: GOLD });
  }
  /* ---------- 14.5: "I'm one number away", from on the record ---------- */
  function stay(T) {
    const t = T - STAY; X.save(); camera(800, 470, lerp(1.08, 1.0, ease(t / 2.2)), sin(T * 2.2) * .025); whirl(T); beams(T, .9); streaks(T, .25); X.save(); X.translate(0, 120); record(angle(T), { T }); X.restore();
    const left = rest.filter((i) => gone[i] > T); left.forEach((i, k) => { const x = 800 + (k - (left.length - 1) / 2) * (left.length > 2 ? 440 : 900) + (left.length === 1 ? 460 : 0), o = abs(x - 800) < 200 ? 560 : 640; chip(i, x + sin(T * 21 + k) * 7, o - 60, 170, { turn: .5 + sin(T * 17 + k) * .08, sx: 1.06 }); });
    const e = 330 * [1, 1, .74, .62, .54, .48, .44, .4][won]; champs.forEach((i, k) => dancer(i, 800 + (k - (won - 1) / 2) * e * 1.1, 760 - e / 2, e, T, "twist", { n: k })); X.restore(); word("Still on!", 800, 175, 190, T, 15.04, { c: GOLD });
  }
  /* ---------- 16.8: the band, and the switch goes to 78 ---------- */
  function frenzy(T) {
    const t = T - FRENZY, fly = ease((T - at(43)) / .9), z = ease((T - 19.6) / 2.2), lift = fly * (150 + sin(T * 5) * 16), tilt = fly * sin(T * 7) * .07; X.save(); [OFF.f1, OFF.f2, OFF.f3].forEach((o, k) => WHO["f" + (k + 1)] !== undefined && shake(T - o, 18)); camera(800, lerp(465, 400, z), lerp(1.06, 1.3, z), sin(T * 3.1) * .012); hall(0); beams(T, 1.1); girls(T, 385); record(angle(T), { T, lift, tilt, fast: clamp(t / 3) }); if (fly < .02) arm(1, T, sin(T * 50) * 4); riders(T, { d: 150, lift, tilt, hero: 225 }); streaks(T, clamp((T - 17.5) / 2.5) * .6); X.restore(); flash(t, .16);
    word("Faster!", 800, 170, 170, T, FRENZY + .1, { to: at(40) - .02 }); word("Faster!", 800, 170, 215, T, at(40), { to: at(43) - .02, c: GOLD }); word("Lift off!", 800, 170, 230, T, at(43), { c: "#fff" });
  }
  /* ---------- 22: the music stops ---------- */
  function hush(T) {
    const t = T - STOP, z = ease(t / 1.1); X.save(); shake(t, 26); camera(800, lerp(455, 500, z), lerp(1.05, 1.22, z)); hall(0); dim(.3 * z, "40,4,24"); record(angle(T), { T: 0 }); arm(1, 0); rest.forEach((i, k) => { const l = k % 2, x = l ? 1290 + (k >> 1) * 92 : 310 - (k >> 1) * 92, u = spring((t - .12 - k * .05) / .3); X.save(); X.beginPath(); X.rect(-300, 0, 2200, 850); X.clip(); chip(i, x, lerp(1000, 800, u), 130, { turn: l ? -.3 : .3 }); X.restore(); }); heroes(T, 230, { still: true });
    for (let k = 0; k < 5; k++) { const a = T * 5 + k * TAU / 5, x = 800 + cos(a) * 150, y = 395 + sin(a) * 34; X.save(); X.translate(x, y); X.rotate(a); X.fillStyle = k % 2 ? "#fff" : GOLD; X.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 9 : 21; X.lineTo(cos(j * PI / 5) * r, sin(j * PI / 5) * r); } X.fill(); X.restore(); } X.restore(); flash(t, .12);
  }
  /* ---------- 23.2: "Bingo!"  Straight in at number one ---------- */
  function number1(T) {
    const t = T - ONE, k = lerp(.2, 1, spring(t / .32)), R = 372, cy = 455; X.save(); shake(t, 24); camera(800, 450, 1.0 + .025 * pulse(T)); hall(0); beams(T, 1.1);
    X.save(); X.translate(800, cy); X.scale(k, k); X.save(); X.globalCompositeOperation = "screen"; for (let i = 0; i < 16; i++) { const a = T * .5 + i * TAU / 16; X.fillStyle = "rgba(255,226,150,.3)"; X.beginPath(); X.moveTo(0, 0); X.arc(0, 0, 1100, a, a + .16); X.fill(); } X.restore();
    X.fillStyle = "rgba(40,4,24,.45)"; X.beginPath(); X.arc(10, 22, R, 0, TAU); X.fill(); X.fillStyle = "#17111f"; X.beginPath(); X.arc(0, 0, R, 0, TAU); X.fill(); X.lineWidth = 2.4; for (let r = .96; r > .6; r -= .04) { X.strokeStyle = "rgba(150,125,175,.4)"; X.beginPath(); X.arc(0, 0, R * r, 0, TAU); X.stroke(); } for (const b of [-.75, PI - .75]) for (const z of [.5, .2]) { X.fillStyle = "rgba(255,225,245,.13)"; X.beginPath(); X.moveTo(0, 0); X.arc(0, 0, R * .97, b - z / 2, b + z / 2); X.fill(); }
    X.fillStyle = "#c21a63"; X.beginPath(); X.arc(0, 0, R * .6, 0, TAU); X.fill(); X.fillStyle = "#ff4f93"; X.beginPath(); X.arc(0, 0, R * .575, 0, TAU); X.fill(); X.save(); X.rotate(T * 1.6); for (let i = 0; i < 24; i += 2) { X.fillStyle = "rgba(255,246,230,.28)"; X.beginPath(); X.moveTo(0, 0); X.arc(0, 0, R * .57, i * PI / 12, (i + 1) * PI / 12); X.fill(); } X.restore(); X.strokeStyle = GOLD; X.lineWidth = 9; X.beginPath(); X.arc(0, 0, R * .53, 0, TAU); X.stroke();
    const e = 250 * [1, 1, .72, .6, .54, .5, .46, .42][won], ring = won > 1 ? e * .5 / sin(PI / max(2, won)) * 1.02 : 0; champs.forEach((i, j) => { const a = -PI / 2 + (won === 2 ? PI / 2 : 0) + j / won * TAU, h = abs(sin(beat(T) * PI)); chip(i, cos(a) * ring, sin(a) * ring + 18 - h * 14, e, { turn: sin(beat(T) * PI) * .12 }); }); X.restore();
    singer(1, 150, 490, 180, T, "sway", { face: "a" }); singer(0, 345, 560, 205, T, "sway", { face: "a" }); singer(2, 1420, 510, 195, T, "sway", { face: "a" }); rest.forEach((i, j) => { const d = 128, x = 800 + (j - (n - 1) / 2) * 176; dancer(i, x + 20, 815, d, T, "wave", { n: j }); }); X.restore();
    if (T < NAME) word("Number one!", 800, 215, 235, T, ONE, { slam: 2, wide: 1300, c: GOLD }); else word(cheer, 800, 205, 220, T, NAME, { slam: 1.6, wide: 1420, c: GOLD }); confetti(T, ONE, 150); flash(t, .3);
  }

  const CUTS = [[0, land], [SPIN, round], [DIAL, dial], [FAST, round], [DUCKS, ducks], [TEA, tea], [SEVEN, seven], [SPLAT, splat], [STAY, stay], [FRENZY, frenzy], [STOP, hush], [ONE, number1]], WIPES = [[DIAL, 1], [DUCKS, 1], [TEA, -1], [SEVEN, 1], [STAY, -1]];
  return (T) => { X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = "source-over"; X.save(); CUTS.findLast(([a]) => T >= a - 1e-6)?.[1](T); X.restore(); WIPES.forEach(([w, d]) => wipe(T, w, d)); };
}
