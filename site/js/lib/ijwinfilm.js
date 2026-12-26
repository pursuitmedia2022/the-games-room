// Inside Job's winner's film, "Dancing on the Table" (Kevin's pick 2026-12-26): the winning side gets up on the Don's dinner table and dances, quicker and quicker, until the table gives up.
// It comes after the game's own short ending (the big cheese or the raid), cut to pieces of Rat in the Family with nobody talking (Kevin: "more... music and fun", "Doesnt need much of a premise").
// Everybody on the winning side dances, the people playing in the middle. The Family gets the Don up as well, the Rats get Inspector Sprinkles. The losers stay in their chairs, and sweep up.
// It draws with the intro film's kit and pictures (lib/ijfilm.js). The song is tools/sounds/tabledance.py, which prints BARS.
// draw(T) paints T seconds in, on a 1600 x 900 stage. TO CHANGE IT: edit the scenes, then film the slow TVs' copy again (tools/inside-job/winfilm.mjs).
import { DINNER_FILM, director, get } from "./ijfilm.js";
import { PLACE } from "./mansion.js";
import { CREW } from "../data/ijcrew.js";

const { PI, sin, cos, abs, exp, floor, min, max, sign } = Math;
const BARS = [[0, 0, .5425], [4.34, 8, .49], [8.75, 41, .4557], [16.042, 57, .4143], [22.671, 81, .3862], [25.374, 96, .3862]]; // where each piece of the song starts: seconds, beat, seconds a beat
const LEN = 32.2, CRASH = 28.463, TOP = 694; // TOP = where they stand on the table
const beatAt = (T) => { let b = BARS[0]; for (const s of BARS) if (T >= s[0]) b = s; return b[1] + (T - b[0]) / b[2]; }, when = (n) => { let b = BARS[0]; for (const s of BARS) if (n >= s[1]) b = s; return b[0] + (n - b[1]) * b[2]; };

/** table = everybody in the game as [{ who, won, me }], in the order they sit. rats = the Rats won. title = the last line. */
export const danceFilm = (table, rats, title) => ({ label: "The winner's film", song: "tabledance", length: LEN, video: "/brand/inside-job/film/win.mp4", busy: 20, load: danceLoad, make: async (ctx) => dance(ctx, table, rats, title) });
export const danceLoad = () => Promise.all([DINNER_FILM.load(), get("sprinkles-idle"), get("sprinkles-talk")]).then((l) => l.every(Boolean));

export const dance = (ctx, table, rats, title) => director(ctx, ({ X, P, W, H, pic, chip, glow, scrim, words, flash, money, clamp, lerp, ease, out, spring, noise, track }) => {
  // who sits where, like in lib/mansion.js
  const n = table.length, L = Math.ceil(n / 2), slots = [...Array(L)].map((_, i) => 4 - L + i).concat([...Array(n - L)].map((_, i) => 4 + i));
  const all = table.map((p, i) => ({ ...p, seat: PLACE.seats[slots[i]], i })), lost = all.filter((p) => !p.won), won = all.filter((p) => p.won).sort((a, b) => !!b.me - !!a.me);
  const N = won.length, line = [...won].map((_, i) => i).sort((a, b) => (a % 2 ? 1 : -1) * (a + 1) - (b % 2 ? 1 : -1) * (b + 1)); // the first winner in the middle, the rest outwards
  won.forEach((p, i) => { p.at = line.indexOf(i); p.up = i ? when(9 + (i - 1) * min(1, 6 / max(1, N - 1))) : when(3); });
  const gap = min(250, 1330 / (N + 1)), R = min(98, gap * .47), spot = (k, m = N) => 800 + (k - (m - 1) / 2) * gap;
  const sweep = [lost[0], lost.length > 1 ? lost.at(-1) : null]; // the two with the brooms
  const joker = { who: rats ? "sprinkles" : "don", join: when(65), guest: true };
  const face = (p, l) => (p.guest ? (rats ? (l === "talk" || l === "wow" ? "talk" : "idle") : l) : rats ? "rat" : l), flap = (T, i, l = "talk") => (floor(beatAt(T) * 2 + i) % 2 ? l : "wow");
  const hop = (T, off = 0) => abs(sin((beatAt(T) + off) * PI)), sway = (T, off = 0) => { const b = beatAt(T) + off, f = b - floor(b); return lerp(floor(b) % 2 ? 1 : -1, floor(b) % 2 ? -1 : 1, ease(f * 1.6)); };
  const body = (p, l, x, y, r, o) => chip(p.who, face(p, l), x, y - r, r * (p.who === "tiny" ? 1.08 : 1), o); // y = where their feet would be
  const shade = (x, y, r, a = .4) => { X.save(); X.translate(x, y); X.scale(1, .2); const g = X.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(40,8,4,${a})`); g.addColorStop(1, "rgba(40,8,4,0)"); X.fillStyle = g; X.fillRect(-r, -r, r * 2, r * 2); X.restore(); };
  /** a dinner plate. flat = how flat it lies (1 = seen from straight above) */
  const dish = (x, y, r, turn = 0, flat = .34) => { X.save(); X.translate(x, y); X.rotate(turn); X.scale(1, max(.06, abs(flat))); X.shadowColor = "rgba(0,0,0,.4)"; X.shadowBlur = 8; X.shadowOffsetY = 5; let g = X.createRadialGradient(-r * .3, -r * .4, r * .1, 0, 0, r); g.addColorStop(0, "#fff"); g.addColorStop(1, "#dcd2c0"); X.fillStyle = g; X.beginPath(); X.arc(0, 0, r, 0, 7); X.fill(); X.shadowColor = "transparent"; X.strokeStyle = "#b9202c"; X.lineWidth = r * .09; X.beginPath(); X.arc(0, 0, r * .9, 0, 7); X.stroke(); X.strokeStyle = "rgba(120,100,80,.35)"; X.lineWidth = r * .04; X.beginPath(); X.arc(0, 0, r * .6, 0, 7); X.stroke(); X.restore(); };
  const puff = (t, x, y, m, s, seed) => { if (t < 0 || t > 1.6) return; for (let i = 0; i < m; i++) { const a = noise(seed + i) * 2 * PI, d = out(t / 1.1) * s * (.5 + noise(seed + i + 50)), px = x + cos(a) * d * 1.7, py = y + sin(a) * d * .5 - t * 60, r = s * (.35 + .5 * t) * (.6 + noise(seed + i + 9) * .6), g = X.createRadialGradient(px, py, 0, px, py, r); g.addColorStop(0, `rgba(222,200,170,${.55 * (1 - t / 1.6)})`); g.addColorStop(1, "rgba(222,200,170,0)"); X.fillStyle = g; X.fillRect(px - r, py - r, r * 2, r * 2); } };
  const broom = (x, y, s, turn) => { X.save(); X.translate(x, y); X.rotate(turn); X.scale(s, s); X.shadowColor = "rgba(0,0,0,.4)"; X.shadowBlur = 8; let g = X.createLinearGradient(-7, 0, 7, 0); g.addColorStop(0, "#c98d4d"); g.addColorStop(1, "#7d4a1e"); X.fillStyle = g; X.fillRect(-6, -250, 12, 190); g = X.createLinearGradient(0, -66, 0, 0); g.addColorStop(0, "#f3cf6e"); g.addColorStop(1, "#c98f2a"); X.fillStyle = g; X.beginPath(); X.moveTo(-20, -66); X.lineTo(20, -66); X.quadraticCurveTo(40, -20, 48, 0); X.lineTo(-48, 0); X.quadraticCurveTo(-40, -20, -20, -66); X.fill(); X.shadowColor = "transparent"; X.fillStyle = "#b3202c"; X.fillRect(-23, -62, 46, 9); X.strokeStyle = "rgba(110,66,14,.5)"; X.lineWidth = 2; for (let i = -3; i <= 3; i++) { X.beginPath(); X.moveTo(i * 5, -50); X.lineTo(i * 13, -2); X.stroke(); } X.restore(); };
  /** The room with whoever is still in their chairs, seen by a camera that may lean over; on(): everything on and in front of the table. fall = how far the table has come down. */
  function room(T, [k, cx, cy, tilt = 0], { fall = 0, jump = 0, sit = () => "mad", donHere = true, donLook = "mad" }, on) {
    const hw = 800 / k, hh = 450 / k, m = abs(tilt) * 700; cx = clamp(cx, -190 + hw + m, 1790 - hw - m); cy = clamp(cy, -104 + hh + m * .6, 1004 - hh - m * .6); if (hw + m > 990) cx = 800;
    X.save(); X.translate(800, 450); X.scale(k, k); X.rotate(tilt); X.translate(-cx, -cy); pic("room", [-200, -112.5, 2000, 1125]); PLACE.pics.forEach((p, i) => pic("pic-" + i, p));
    const [dx, dy, dr] = PLACE.don; if (donHere) chip("don", donLook, dx, dy, dr, { turn: sin(T * 1.3) * .015 });
    for (const p of lost) { if (T > CRASH + 1.35 && sweep.includes(p)) continue; const [x, y, r] = p.seat; chip(p.who, rats ? sit(p) : "rat", x, y - (sit(p) === "wow" ? hop(T, p.i * .5) * 10 : 0), r * (p.who === "tiny" ? 1.1 : 1), { turn: sin(T * 1.7 + p.i) * .03 }); }
    for (const p of won) if (T < p.up) { const [x, y, r] = p.seat; chip(p.who, face(p, T > 1.2 ? "talk" : "idle"), x, y - hop(T, p.i * .5) * 9, r * (p.who === "tiny" ? 1.1 : 1), { turn: sway(T, p.i) * .06 }); }
    const im = P.table, th = 2000 * im.naturalHeight / im.naturalWidth;
    if (!fall) { X.drawImage(im, -200, 540 - jump, 2000, th); PLACE.flames.forEach(([x, y], i) => glow(x, y - jump, 26 + sin(T * 13 + i * 2) * 4, "255,190,80", .9)); }
    else for (const s of [0, 1]) { X.save(); X.translate(s ? 1800 : -200, 720); X.rotate((s ? -1 : 1) * fall * .15); X.translate(0, fall * 26); X.drawImage(im, s * im.naturalWidth / 2, 0, im.naturalWidth / 2, im.naturalHeight, s ? -1000 : 0, -180, 1000, th); X.restore(); }
    on?.(); X.restore();
  }
  const plates = [330, 455, 620, 980, 1145, 1270].map((x, i) => [x, 700 + (i % 2) * 14, 44]); // laid for dinner
  /** Everyone up on the table goes round each other. */
  const ring = (T, who, turn, rx, ry, r, high) => { const l = who.map((p, i) => { const a = turn + i * 2 * PI / who.length; return { p, i, x: 800 + cos(a) * rx, z: sin(a) }; }).sort((a, b) => a.z - b.z); for (const { p, i, x, z } of l) { const y = TOP + 6 + z * ry, h = hop(T, i * .5) * high, rr = r * (1 + z * .16); shade(x, y, rr * 1.2); body(p, flap(T, i), x, y - h, rr, { turn: sway(T, i) * .2, sy: 1 + h / 900 }); } };
  /** Plates in the air, thrown up from the table on the beat and coming down again. */
  const juggle = (T, m, from) => { for (let i = 0; i < m; i++) { const b = (beatAt(T) + i * 4 / m) / 4, u = b - floor(b), c = floor(b), t0 = T - u * 4 * .42; if (t0 < from) continue; const a = noise(i * 7 + c), x = 130 + 1340 * noise(i + c * 13) + (a - .5) * 260 * u, y = 700 - 4 * u * (1 - u) * (420 + 180 * a); dish(x, y, 46, (a - .5) * 9 * u, cos(u * 12 + i)); } };
  const hey = (T, b, t = "Hey!", size = 150) => { const at = when(b), u = T - at; if (u >= 0 && u < .42) words(t, T, at, { y: 806, size, fill: "#a5141f", till: at + .42 }); };

  const S = [
    [0, (T) => { // slowly: a plate jumps, then another one, and somebody gets up
      const p = won[0], up = clamp((T - p.up) / .5), x0 = p.seat[0], k = track(T, [[0, 2.5], [1.0, 2.4], [2.2, 1.35], [4.34, 1.3]]);
      room(T, [k, track(T, [[0, 455], [1, 470], [2.2, 760], [4.34, 800]]), track(T, [[0, 660], [1, 650], [2.2, 520], [4.34, 520]])], { sit: () => (T > p.up ? "wow" : "idle"), donLook: T > p.up ? "wow" : "idle" }, () => {
        plates.forEach(([x, y, r], i) => { const h = beatAt(T) >= 1 ? hop(T, 0) * (18 + 16 * noise(i)) : 0; shade(x, y + 6, r * 1.1, .35); dish(x, y - h, r, sin(T * 9 + i) * h * .006); });
        if (up > 0) { const x = lerp(x0, 800, ease(up)), h = up < 1 ? sin(up * PI) * 170 : hop(T) * 26, r = lerp(66, 98, ease(up)); shade(x, TOP + 4, r * 1.2); body(p, flap(T, 0), x, lerp(632, TOP, ease(up)) - h, r, { turn: up < 1 ? sin(up * PI) * .3 * sign(x0 - 800 || 1) : sway(T) * .12 }); }
      }); }],
    [4.34, (T) => { // the rest of them come up, one on every beat
      room(T, [track(T, [[4.34, 1.3], [8.75, 1.12]]), 800 + sway(T) * 14, 520], { sit: () => (hop(T) > .5 ? "wow" : "idle"), donLook: "wow" }, () => {
        plates.forEach(([x, y, r], i) => dish(x, y - hop(T, i * .5) * 34, r, sin(T * 9 + i) * .16)); const k = ease((T - 4.5) / 3.4);
        for (const p of [...won].sort((a, b) => a.up - b.up)) { const u = clamp((T - p.up) / .5); if (u <= 0) continue; const x1 = p === won[0] ? lerp(800, spot(p.at), k) : spot(p.at), x = p === won[0] ? x1 : lerp(p.seat[0], x1, ease(u)), h = u < 1 ? sin(u * PI) * 190 : hop(T, p.at * .5) * 40, r = p === won[0] ? lerp(98, R, k) : lerp(66, R, ease(u)); shade(x, TOP + 4, r * 1.2); body(p, flap(T, p.at), x, lerp(632, TOP, u < 1 ? ease(u) : 1) - h, r, { turn: u < 1 ? sin(u * PI) * .4 : sway(T, p.at) * .16 }); if (u < 1) puff(T - p.up - .4, x, TOP, 4, 50, p.at * 9); }
      }); hey(T, 12); hey(T, 16); }],
    [8.75, (T) => { // the chorus: one, two, three close-ups, then all together
      const b = beatAt(T) - 42, c = floor(b / 2), u = T - when(42 + max(0, c) * 2);
      if (c < 3) { const p = won[max(0, c) % N], a = max(0, c), s = a % 2 ? 1 : -1; room(T, [2.0 + .1 * u, 800 + s * 40, 540, s * .07], { sit: () => "mad" }, () => { won.filter((o) => o !== p).forEach((o, i) => { const x = 800 + (i % 2 ? 1 : -1) * (250 + floor(i / 2) * 150); body(o, flap(T, i), x, TOP - 14 - hop(T, i * .5) * 50, 78, { turn: sway(T, i) * .2 }); }); shade(800, TOP + 6, 200); body(p, b < 0 ? "idle" : u < .22 ? "wow" : "talk", 800, TOP + 6 - sin(clamp(u / .4) * PI) * 60, 150, { turn: b < 0 ? s * 1.1 * ease((T - 8.75) / .45) : lerp(s * 1.1, 0, spring(u / .45)) }); }); if (b > 0) flash(u, .12); hey(T, 42 + a * 2, "Hey!", 170); return; }
      const w = beatAt(T) - 48, kick = floor(w / 4) % 2 ? 1 : -1; room(T, [1.06, 800, 500, sway(T) * .012], { sit: (p) => (floor(T * 3 + p.i) % 4 ? "mad" : "wow"), donLook: floor(w / 2) % 2 ? "talk" : "wow", jump: hop(T) * 8 }, () => { juggle(T, 5, when(48)); for (const p of won) { const x = spot(p.at) + sway(T / 1, 0) * 44 * kick, h = hop(T) * 62; shade(x, TOP + 4, R * 1.2); body(p, flap(T, p.at), x, TOP - h, R, { turn: sway(T) * .26 * kick, sy: 1 + h / 700 }); } }); flash(T - when(48), .12); hey(T, 54); }],
    [16.042, (T) => { // round and round, and the Don (or the Inspector) can't sit still any more
      const j = clamp((T - joker.join) / .5), who = j >= 1 ? [...won, joker] : won, b = beatAt(T) - 57, near = T > when(63) && T < when(67); let turn = b * .36; const [dx, dy, dr] = PLACE.don;
      room(T, near ? [track(T, [[when(63), 1.9], [when(65), 2.0], [when(67), 1.3]]), 800, 500] : [1.08 + .04 * sin(b * PI / 8), 800, 500, sin(b * PI / 4) * .035], { sit: (p) => (floor(T * 3 + p.i) % 3 ? "mad" : "wow"), donHere: rats || T < joker.join, donLook: rats ? "mad" : near ? (floor(b * 2) % 2 ? "talk" : "wow") : "wow", jump: hop(T) * 10 }, () => {
        juggle(T, 7, 0); if (near) { const m = ease((T - when(63)) / .3) * (1 - ease((T - when(66)) / .4)); for (const p of won) { const x = spot(p.at), s = x < 800 || (x === 800 && p.at % 2) ? -1 : 1; body(p, flap(T, p.at), x + s * m * 230, TOP - hop(T, p.at * .5) * 40, R, { turn: sway(T, p.at) * .18 }); } }
        else ring(T, who, turn, min(560, 180 + who.length * 60), 34, min(104, R * 1.08), 58);
        if (near && T >= joker.join - .5) { const h = j < 1 ? sin(j * PI) * 210 : hop(T) * 40, y0 = rats ? 980 : dy + dr, y = lerp(y0, TOP + 8, ease(j)); if (j > 0 || rats) { if (j >= 1) shade(800, TOP + 8, 150); chip(joker.who, face(joker, flap(T, 0)), 800, y - h - 112, 112, { turn: j < 1 ? lerp(-2 * PI, 0, out(j)) : sway(T) * .2 }); } }
      }); hey(T, 58); hey(T, 65, rats ? "Inspector!" : "The Don!", 130); hey(T, 70); }],
    [22.671, (T) => { // quicker, and quicker
      const b = beatAt(T) - 81; X.save(); const s = 1 + b * .012; X.translate(800, 450); X.scale(s, s); X.translate(-800, -450); room(T, [1.12, 800, 500, sin(b * PI / 2) * .06], { sit: () => "wow", donHere: rats, donLook: "wow", jump: abs(sin(b * PI * 2)) * 16 }, () => { juggle(T, 10, 0); ring(T, [...won, joker], 4 + b * .5 + b * b * .1, min(540, 170 + N * 60), 40, min(104, R * 1.05), 80); }); X.restore(); money(T, 22.75, 70); flash(T - 22.671, .15); }],
    [25.374, (T) => { // all in a line for the last bit, and then the table has had enough
      const row = [...won].sort((a, c) => a.at - c.at); row.splice(ceilHalf, 0, joker); const g = min(230, 1400 / row.length), r = min(108, g * .47), t = T - CRASH, crack = ease((T - when(100)) / 1.4), fall = t > 0 ? out(t / .22) - .1 * sin(clamp((t - .2) / .3) * PI) : 0, sh = t > 0 ? 34 * exp(-t * 4) : crack * 5;
      X.save(); X.translate(sin(T * 71) * sh, cos(T * 83) * sh); room(T, [track(T, [[25.374, 1.02], [CRASH, 1.16], [CRASH + .3, 1.04], [LEN, 1.04]]), 800, 520, t > 0 ? 0 : sway(T) * .02 * (1 + crack)], { fall: fall || (t > 0 ? .01 : 0), jump: hop(T) * 14, donHere: rats, donLook: "wow", sit: () => (t > 1.7 ? "talk" : "wow") }, () => {
        if (t <= 0) { juggle(T, 8, 0); row.forEach((p, i) => { const h = hop(T, T < when(102) ? i * .5 : 0) * 74, x = 800 + (i - (row.length - 1) / 2) * g; shade(x, TOP + 4, r * 1.2); body(p, flap(T, i), x, TOP - h, r, { turn: sway(T, i) * .22 }); }); if (crack > .2) { X.strokeStyle = "rgba(60,20,8,.85)"; X.lineWidth = 6; X.lineJoin = "round"; X.beginPath(); [[800, 660], [816, 690], [788, 716], [812, 760], [794, 800], [806, 850]].forEach(([x, y], i, l) => { if (i / l.length < crack) i ? X.lineTo(x, y) : X.moveTo(x, y); }); X.stroke(); } return; }
        // the heap: down they go into the middle, and up they pop again
        const pop = t - 1.15, heap = row.map((p, i) => ({ p, i, o: i - (row.length - 1) / 2 })).sort((a, c) => abs(c.o) - abs(a.o)), g2 = min(g, 1050 / row.length);
        heap.forEach(({ p, i, o }) => { const d = out(t / .4), x = 800 + o * lerp(g, g2, d), land = 872 - abs(o) * g2 * .15, w = pop - i * .05, up = w > 0 ? sin(clamp(w / .45) * PI) * 90 : 0, y = lerp(TOP, land, min(1, (t / .3) ** 2)); body(p, w > 0 ? "talk" : "wow", x, y - up - (w > .45 ? abs(sin(w * 7 + i)) * 12 : 0), r * .94, { turn: lerp(0, (noise(i * 3 + 1) - .5) * 1.5, d) * (1 - ease(w / .4)), sy: 1 - .2 * exp(-max(0, t - .3) * 8) * sin(clamp(t / .3) * PI / 2) }); });
        for (let i = 0; i < 16; i++) { const a = noise(i + 40) - .5, v = 700 + 600 * noise(i + 70), y = 700 - v * t + 1300 * t * t; if (y < 960) dish(800 + a * 1500 * min(1, t * 1.3), y, 34 + 14 * noise(i), a * 14 * t, cos(t * 9 + i)); }
        puff(t, 800, 800, 26, 210, 5); puff(t, 420, 860, 12, 150, 60); puff(t, 1180, 860, 12, 150, 90);
        if (pop > .2) { sweep.forEach((p, i) => { if (!p) return; const s = i ? 1 : -1, x = 800 + s * (655 + lerp(420, 0, out((pop - .2) / .5))), w = sin(T * 9 + i); body(p, rats ? "mad" : "rat", x + w * 8, 880 - abs(w) * 8, 78, { turn: w * .06 }); broom(x - s * 118 + w * 30, 905, .95, w * .22 - s * .12); }); }
      }); X.restore(); if (T < CRASH) { money(T, 26.1, 40); } flash(t, .16);
      if (t > 1.5) { const k = lerp(1.7, 1, spring((t - 1.5) / .3)), im = P.logo, h = 250, w = h * (im.naturalWidth || 3) / (im.naturalHeight || 2); X.save(); X.globalAlpha = clamp((t - 1.5) / .08); const sh2 = X.createLinearGradient(0, 0, 0, 620); sh2.addColorStop(0, "rgba(20,5,6,.8)"); sh2.addColorStop(.6, "rgba(20,5,6,.62)"); sh2.addColorStop(1, "rgba(20,5,6,0)"); X.fillStyle = sh2; X.fillRect(0, 0, W, 620); money(T, CRASH + 1.6, 50); X.globalAlpha = clamp((t - 1.5) / .08); X.translate(800, 165); X.scale(k, k); glow(0, 0, 420, "255,190,80", .3); X.drawImage(im, -w / 2, -h / 2, w, h); X.restore(); words(title, T, CRASH + 1.9, { y: 385, size: 96, fill: "#ffc94a" }); }
      if (t > 0 && t < 1.1) words("Crash!", T, CRASH, { y: 330, size: 210, fill: "#ffc94a", till: CRASH + 1.1 }); }],
  ];
  const ceilHalf = Math.ceil(N / 2), q = X.canvas.width / W;
  return (T) => { X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = "source-over"; let i = S.length - 1; while (i > 0 && T < S[i][0]) i--; S[i][1](T); };
});
/** A table to film with: how many of them won. */
export const demoTable = (won, n = max(5, won + 2)) => CREW.slice(0, n).map((c, i) => ({ who: ["dolly", "vinnie", "bernie", "nonna", "fingers", "linguine", "tiny", "norman"][i], won: i < won, me: i < 3 }));
