// Roulette's winner's film, "Gaston's Turn" (Kevin's pick 2026-12-26). In the intro everybody loses the house, the car and their clothes to Monsieur Gaston. This time he is the one singing
// One More Time: his house goes on number nine, his car on red, the winner has one chip on the green, and by the end the croupier is in a barrel. No talking (Kevin: "more... music and
// fun", "Doesnt need much of a premise"). It stars whoever finished on top; everybody else is the chorus line. lib/film.js plays it. It draws with the intro's own kit (lib/rlfilm.js),
// and the song with its effects is tools/sounds/gastonsturn.py.
// TO CHANGE IT: edit the scenes, then film the slow TVs' copy again (tools/roulette/winfilm.mjs).
import { castOf } from "./film.js";
import { rlKit, load, PICS } from "./rlfilm.js";

const { sin, cos, abs, PI, floor, min, max, exp } = Math;
const W = 1600, H = 900, LEN = 28, B = 60 / 150.35, GOLD = "#ffd76a", CREAM = "#fff6e2", SEG = 2 * PI / 37;
/** best = everybody who finished on top. */
export const gastonFilm = (best) => ({ label: "The winner's film", song: "gastonsturn", length: LEN, video: "/brand/roulette/film/win.mp4", busy: 22.5, load,
  make: async (ctx, players) => gaston(ctx, await castOf([...best, ...players.filter((p) => !best.includes(p))]), min(8, max(1, best.length)), best.map((p) => p.name || "You")) });

const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, easeOut = (t) => 1 - (1 - clamp(t)) ** 3, easeIn = (t) => clamp(t) ** 3;
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }, noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - floor(s); };

export function gaston(X, stars, champs = 1, names = []) {
  const { at, flat, camera, shake, veil, shadow, put, chip, tub, host, spots, glow, rays, say, twinkle, token, rain, room, wheel, ball, NINE, REDS, LW, LH, lay, land, heart, drip } = rlKit(X, stars, 8);
  const heroes = [...Array(champs).keys()], losers = [...Array(8 - champs).keys()].map((i) => i + champs);
  const beat = (T) => (T - .06) / B, hop = (T, i = 0, much = 18) => abs(sin((beat(T) + i * .5) / 2 * PI)) * much, sway = (T, much = .09) => sin(beat(T) / 2 * PI) * much;
  /** Everybody who won, close together. each(i) = more for one of them. */
  const winners = (x, y, most, span, each = () => ({})) => { for (const [i, a, b, d] of spots(champs, x, y, span, most, { gap: 1.12, up: 1.08 })) { const o = each(i, d) || {}; if (!o.air) shadow(a, b + d * .56, d * .42); chip(i, a, b - (o.up || 0), d, o); } };
  /** The croupier in a barrel of his own. */
  const barrelled = (x, y, d, o) => at(x, y, () => { host(0, 0, d); const w = d * .98, p = PICS.barrel; X.drawImage(p, -w / 2 - d * .02, d * .1, w, w * p.height / p.width); }, o);
  const front = (z = 1, x = 800, y = 450) => { camera(x, y, z); X.drawImage(PICS.front, 0, 0, W, H); };
  /** Fireworks: [when, x, y, colour]. */
  const works = (T, list) => { for (const [from, x, y, c] of list) { const t = T - from; if (t < 0 || t > 1.3) continue; X.save(); X.globalCompositeOperation = "screen"; const r = 260 * easeOut(t / .8); X.strokeStyle = X.fillStyle = c; X.globalAlpha = clamp((1.3 - t) / .7); X.lineWidth = 7; X.lineCap = "round"; for (let i = 0; i < 18; i++) { const a = i / 18 * 2 * PI, k = i % 2 ? 1 : .68, y2 = y + sin(a) * r * k + t * t * 60; X.beginPath(); X.moveTo(x + cos(a) * r * k * .55, y + sin(a) * r * k * .55 + t * t * 40); X.lineTo(x + cos(a) * r * k, y2); X.stroke(); X.beginPath(); X.arc(x + cos(a) * r * k * 1.1, y + sin(a) * r * k * 1.1 + t * t * 66, 7, 0, 7); X.fill(); } X.restore(); } };
  const flash = (t, len = .16) => { if (t >= 0 && t < len) veil(`rgba(255,246,220,${.8 * (1 - t / len)})`); };

  /* ---------- the scenes, on the words of the song ---------- */
  function sing(T) { // the band. Gaston has a house and a car and a very good feeling
    camera(800, 455, lerp(1.12, 1.02, easeOut(T / 1.2))); room(); const k = easeOut(T / .8), g = spring(T / .45); X.save(); X.globalCompositeOperation = "screen"; glow(800, 620, 560, "255,220,140", .5); X.restore();
    shadow(330, 812, 210); put("house", lerp(-300, 330, k), 820, 360, { foot: true, turn: T < .8 ? sin(T * 30) * .02 : sway(T, .02) }); shadow(1250, 800, 280); put("car", lerp(2000, 1250, k), 812, 520, { foot: true }); shadow(800, 800, 170); host(800, lerp(1200, 560, g) - hop(T, 0, 26), 400, { turn: sway(T, .09) }); say("Gaston’s turn!", 800, 120, 130, T, .3, 2.35, { fill: GOLD });
  }
  function bets(T) { // "I put my house on number nine. I put my car on red"
    const pan = ease((T - 4.35) / .75), cx = lerp(NINE[0], REDS[0], pan), cy = lerp(NINE[1], REDS[1], pan), hx = 800 - (cx - NINE[0]) * LW, hy = 560 - (cy - NINE[1]) * LH, H1 = 3.72, C1 = 5.55; camera(800, 450, 1.02 + (T - 2.4) * .006); shake(T - H1, 26); shake(T - C1, 26); lay(cx, cy); veil("rgba(4,6,24,.12)"); glow(800, 560, 420, "255,220,130", .32);
    land("house", hx, hy - 25, 330, T - H1); land("car", 800, 690, 520, T - C1); flat(() => { host(190, 700 - hop(T, 0, 26), 260, { turn: sway(T, .08) }); }); const k = 1 - easeOut((T - 2.5) / .4); flat(() => winners(1400, (champs > 4 ? 750 : 720) + k * 500, 235, 380, (i) => ({ air: true, up: hop(T, i, 10), turn: .05 * sin(T * 3 + i) })));
    say("Number nine!", 800, 130, 128, T, 3.6, 4.75, { fill: GOLD }); say("On red!", 800, 130, 150, T, C1, 1e9, { fill: GOLD });
  }
  function green1(T) { // the winner has one chip, on the green
    const t = T - 6.35, u = clamp(t / .42), Z = [237 / 3000, 560 / 1533]; camera(800, 470, 1.25 + t * .05); lay(...Z); veil("rgba(4,6,24,.1)"); const y = lerp(120, 560, easeIn(u)); shadow(800, 566, 70); token(5, 800, y - (u < 1 ? 0 : abs(sin((t - .42) * 13)) * 40 * exp(-(t - .42) * 7)), 150, { turn: (1 - u) * 6 }); if (u >= 1) twinkle(850, 510, 70 * sin(clamp((t - .42) / .4) * PI)); flat(() => { winners(1330, 640, 300, 460, (i) => ({ air: true, up: hop(T, i, 14) })); host(200, 720, 250, { turn: -.1 + sin(T * 30) * .02 }); });
  }
  function round(T) { // "The little ball went round"
    const t = T - 7.1, a = -PI / 2 + t * 9 + .4, r = 415, bx = 800 + cos(a) * r * .835, by = 452 + sin(a) * r * .835; camera(800, 450, 1.03 + t * .05); X.fillStyle = "#0c2450"; X.fillRect(-100, -100, 1800, 1100); glow(800, 450, 900, "60,110,210", .55); wheel(800, 452, r, -t * 2.6); for (let i = 9; i > 0; i--) { const b = a - i * .06; X.fillStyle = `rgba(255,248,225,${.24 * (1 - i / 10)})`; X.beginPath(); X.arc(800 + cos(b) * r * .835, 452 + sin(b) * r * .835, 26 * (1 - i * .06), 0, 7); X.fill(); } ball(bx, by, 62, { happy: 1 });
    host(180, 470 + sin(a) * 26, 270, { turn: cos(a) * .12 }); winners(1420, 470 + sin(a) * 26, 240, 330, () => ({ air: true, turn: cos(a) * .12 }));
  }
  function zero(T) { // "...and picked the green instead!"
    const t = T - 8.0, rot = lerp(-3.05 * SEG, 0, easeOut(t / .5)), R = 1430, cy = 1370, hit = t - .45, u = clamp(t / .45), up = t < .45 ? abs(cos(u * PI * 2.5)) * 150 * (1 - u) : 0, z = lerp(1, 1.18, ease(hit / .4)); camera(800, 470, z); shake(hit, 22); X.fillStyle = "#4a1b0a"; X.fillRect(-200, -200, 2000, 1400); wheel(800, cy, R, rot); if (hit > 0) { X.save(); X.globalCompositeOperation = "screen"; glow(800, 560, 620, "60,255,130", .5 * exp(-hit * 1.6) + .12); X.restore(); }
    const off = lerp(-.32, 0, u), br = R * .505 + up; ball(800 + sin(off) * br, cy - cos(off) * br, 130, hit > 0 ? { happy: 1, turn: sin(T * 6) * .08 } : { wide: 1, turn: off * 2 }); flat(() => { const f = clamp(hit / .5); host(230, 640 + (hit > 0 ? f * 40 : 0), 330, { turn: hit > 0 ? -.2 * f : 0, sy: 1 - .12 * f, sx: 1 + .08 * f }); winners(1330, 640, 300, 470, (i) => ({ air: true, up: hit > 0 ? 90 * abs(sin(hit * 9 + i * .5)) : 0, turn: hit > 0 ? sin(hit * 14 + i) * .15 : 0 })); }); say("ZERO!", 800, 130, 170, T, 8.45, 1e9, { fill: "#8dffb0" }); flash(hit);
  }
  function merci(T) { // the winner tidies up
    const t = T - 9.6, k = easeOut(t / 1.1), slip = easeIn((t - .9) / .7); camera(800, 450, 1.02 + t * .02); room(1.12, 460); rays(800, 560, T, .12 * k); put("house", lerp(-400, 330, k), 810, 340, { foot: true, turn: t < 1.1 ? sin(T * 30) * .015 : sway(T, .02) }); put("car", lerp(2100, 1250, k), 805, 520, { foot: true }); winners(800, champs > 4 ? 620 : 590, 330, champs > 1 ? 720 : 400, (i) => ({ up: hop(T, i, 34), turn: sway(T, .1) })); rain(t, 22); say("Merci!", 800, 130, 160, T, 9.8, 1e9, { fill: GOLD }); flash(t, .12); if (slip > 0) veil(`rgba(255,240,200,${slip * .25})`);
  }
  /** The car with the winners in it and the house behind. x = the middle of the car, foot = the road, k = how big. */
  function motorcade(T, x, foot, k, flip = 1) {
    const bump = sin(T * 34) * 3 * k, hx = x - 560 * k * flip; X.strokeStyle = "#5a3a1a"; X.lineWidth = 9 * k; X.beginPath(); X.moveTo(hx + 110 * k, foot - 60 * k); X.quadraticCurveTo(x - 330 * k, foot - 20 * k, x - 220 * k, foot - 90 * k); X.stroke(); shadow(hx, foot - 4, 170 * k); put("house", hx, foot + bump, 320 * k, { foot: true, turn: sin(T * 19) * .03 }); shadow(x, foot - 8, 300 * k);
    for (const [i, a, b, d] of spots(champs, x - 30 * k, foot - 325 * k, 330 * k, 210 * k, { gap: .85, up: .5 })) chip(i, a, b + bump - hop(T, i, 20 * k), d, { turn: sway(T, .12) }); put("car", x, foot + bump, 640 * k, { foot: true });
  }
  function drive(T) { // "So spin that wheel, one more time": out through the front doors, with the lot
    const t = T - 11.3; if (t < 2.05) { const k = ease(t / 2.05), z = lerp(.2, 1.12, k * k); X.save(); front(1.05); motorcade(T, 800 + 190 * z, lerp(505, 890, k * k), z); X.restore(); works(T, [[11.5, 330, 180, "#ff8fb0"], [12.0, 1290, 200, "#8fe0ff"], [12.6, 640, 140, "#ffe08a"]]); say("One more time!", 800, 120, 124, T, 11.75, 1e9, { fill: CREAM }); flash(t, .14); }
    else { const u = t - 2.05, x = lerp(-500, 2300, u / 1.85); X.save(); front(1.45, 800, 560); X.save(); losers.slice(0, 6).forEach((i, k) => { const a = 270 + k * 212, near = clamp(1 - abs(x - a) / 260); chip(i, a, 560 - hop(T, k, 26) - near * 70, 140, { turn: clamp((x - a) / 900, -.25, .25) }); }); X.restore(); motorcade(T, x, 800, .85); X.restore(); rain(t, 26); say("One more time!", 800, 120, 124, T, 13.35, 1e9, { fill: GOLD }); flash(u, .12); }
  }
  function shirt(T) { // "I've lost my shirt..."
    const t = T - 15.2, cold = sin(T * 46) * 3; camera(800, 450, 1.02 + t * .02); room(1.5, 520); veil("rgba(10,6,30,.4)"); shadow(800, 880, 200); barrelled(800 + cold, 420, 360, { turn: sin(T * 3) * .03 }); drip(800, 410, 300, T); const l = losers.slice(0, 6); l.forEach((i, k) => { const s = k % 2 ? 1 : -1, n = k >> 1, from = .15 + k * .08, y = lerp(1250, [600, 640, 600][n], spring((t - from) / .35)); if (t > from) tub(i, 800 + s * (300 + n * 195), y - hop(T, k, 14), 165, { turn: -s * .06 }); }); say("I’ve lost my shirt!", 800, 110, 116, T, 15.4, 1e9, { fill: CREAM });
  }
  const line = (T, y, big = 1) => { const n = losers.length, L = [...losers.slice(0, n >> 1), "g", ...losers.slice(n >> 1)], c = n >> 1, gap = min(210, 1330 / max(1, n)); L.forEach((i, k) => { const x = 800 + (k - c) * gap + (k > c ? 60 : k < c ? -60 : 0), kick = (floor(beat(T)) + k) % 2 ? 1 : -1, h = hop(T, 0, 40), o = { turn: kick * .2 * abs(sin(beat(T) * PI)) }; if (i === "g") { shadow(x, y + 330 * big, 140); barrelled(x, y - 60 - h, 250 * big, { turn: sway(T, .12) }); } else { shadow(x, y + 218, 74); tub(i, x, y - h, 158, o); } }); };
  function divine(T) { // "...but I look divine": the barrels are the chorus line now
    const t = T - 17.15; front(lerp(1.2, 1.04, easeOut(t / .4)), 800, 480); veil("rgba(20,6,40,.25)"); X.save(); X.globalCompositeOperation = "screen"; for (let i = 0; i < 5; i++) { X.fillStyle = `rgba(255,232,170,.16)`; const x = 200 + i * 300 + sin(T * 2.4 + i) * 160; X.beginPath(); X.moveTo(x - 20, -40); X.lineTo(x + 20, -40); X.lineTo(x + 190, 900); X.lineTo(x - 190, 900); X.fill(); } X.restore(); line(T, 560); for (let i = 0; i < 14; i++) twinkle(80 + noise(i * 5) * 1440, 90 + noise(i * 9) * 420, 34 + noise(i) * 34, abs(sin(T * 5 + i * 1.9)) ** 3); say("But I look divine!", 800, 115, 120, T, 17.3, 1e9, { fill: GOLD }); flash(t, .12);
  }
  function twirl(T) { // "(He looks divine!)"
    const t = T - 19.35; camera(800, 450, 1.05 + t * .03); const g = X.createRadialGradient(800, 420, 60, 800, 450, 1000); g.addColorStop(0, "#c23a6a"); g.addColorStop(1, "#3a0d38"); X.fillStyle = g; X.fillRect(-100, -100, 1800, 1100); rays(800, 420, T, .2); for (let i = 0; i < 14; i++) heart(noise(i * 3) * 1600, 950 - ((noise(i * 7) * 1000 + t * 420) % 1100), 26 + noise(i) * 26, .85); const c = cos(clamp(t / 1.1) * PI * 4); barrelled(800, 330 - hop(T, 0, 24), 380, { sx: abs(c) < .08 ? .08 : c }); winners(1350, 640, 230, 360, (i) => ({ air: true, up: hop(T, i, 30), turn: -.1 })); winnersClap(T); twinkle(945, 260, 110 * sin(clamp((t - .9) / .5) * PI)); }
  const winnersClap = (T) => flat(() => losers.slice(0, 4).forEach((i, k) => chip(i, 150 + (k % 2) * 185, k < 2 ? 770 : 580, 165, { turn: .1 + sway(T, .06) })));
  function ferris(T) { // "Spin that wheel, one more time!": it is outside now, and it is enormous
    const t = T - 20.9, a = t * .9 + t * t * .16, last = T - 24.45, R = 375, cx = 800, cy = 472, z = lerp(1.35, 1, easeOut(t / .9)); front(z * (1 + hop(T, 0, .012)), 800, 450); veil("rgba(10,8,46,.42)"); shake(last, 20); works(T, [[21.3, 200, 200, "#ff8fb0"], [21.9, 1400, 220, "#8fe0ff"], [22.7, 240, 330, "#ffe08a"], [23.3, 1380, 160, "#b6ff9a"], [24.45, 180, 220, "#ff8fb0"], [24.5, 1420, 230, "#ffe08a"], [25.3, 260, 150, "#8fe0ff"]]);
    X.strokeStyle = "#c98f2b"; X.lineWidth = 26; X.lineCap = "round"; for (const s of [-1, 1]) { X.beginPath(); X.moveTo(cx, cy); X.lineTo(cx + s * 230, 930); X.stroke(); } glow(cx, cy, 700, "255,206,120", .4); wheel(cx, cy, R, a); for (let i = 0; i < 24; i++) { const b = i / 24 * 2 * PI + a, on = (i + floor(beat(T))) % 2; X.fillStyle = on ? "#fff3c0" : "#d98a2a"; X.beginPath(); X.arc(cx + cos(b) * R * .955, cy + sin(b) * R * .955, on ? 13 : 9, 0, 7); X.fill(); }
    const L = [...losers, "g"]; L.forEach((i, k) => { const b = -a + k / L.length * 2 * PI, x = cx + cos(b) * R * 1.0, y = cy + sin(b) * R * .96, sw = sin(T * 5 + k) * .1; if (i === "g") barrelled(x, y - 30, 140, { turn: sw }); else tub(i, x, y - 30, 118, { turn: sw }); });
    winners(cx, cy + (champs > 4 ? 40 : 0), 250, champs > 1 ? 440 : 270, (i) => ({ air: true, up: hop(T, i, 30), turn: sway(T, .12) })); rain(t, 16); if (T < 24.9) say("One more time!", 800, 815, 130, T, 22.3, 24.85, { fill: GOLD }); flash(t, .14);
  }
  const list = (l) => (l.length < 2 ? l[0] || "You" : `${l.slice(0, -1).join(", ")} and ${l.at(-1)}`);
  function title(T) { // who it was, and the croupier has found one more chip
    const t = T - 25.25; front(1.05 + t * .008, 800, 450); veil("rgba(8,14,54,.5)"); works(T, [[25.3, 260, 150, "#8fe0ff"], [25.7, 1350, 160, "#ff8fb0"], [26.3, 300, 260, "#ffe08a"], [26.9, 1300, 240, "#b6ff9a"]]); glow(800, 300, 620, "8,18,52", .7); const z = 1 + exp(-t * 7) * sin(t * 30) * .06; put("logo", 800, 235, 520 * spring(t / .25), { sx: z, sy: z }); winners(800, champs > 4 ? 780 : 700, champs > 4 ? 150 : 260, champs > 1 ? 760 : 300, (i) => ({ up: hop(T, i, 24) * clamp(27 - T + .6), turn: sway(T, .08) }));
    const who = list(names).length > 34 ? `${names.length} of you` : list(names); say(`${who} broke the bank!`, 800, 475, min(88, 1900 / (who.length + 16)), T, 25.6, 1e9, { fill: GOLD }); const g = spring((T - 26.35) / .4); if (T > 26.35) { barrelled(1370, lerp(1300, 640, g), 210, { turn: -.08 }); token(3, 1235, lerp(1300, 690, g) + sin(T * 6) * 6, 84, { turn: sin(T * 3) * .3 }); twinkle(1258, 660, 50 * sin(clamp((T - 26.9) / .6) * PI)); say("One more time?", 1330, 840, 54, T, 26.75, 1e9, { fill: CREAM }); } flash(t, .16);
  }

  const SCENES = [[0, sing], [2.4, bets], [6.35, green1], [7.1, round], [8.0, zero], [9.6, merci], [11.3, drive], [15.2, shirt], [17.15, divine], [19.35, twirl], [20.9, ferris], [25.25, title]];
  return (T) => { const q = X.canvas.width / W, [, go] = SCENES.findLast(([a]) => T >= a - 1e-6) || SCENES[0]; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = "source-over"; X.fillStyle = "#0a1330"; X.fillRect(0, 0, W, H); X.save(); go(T); X.restore(); };
}
