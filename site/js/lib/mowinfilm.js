// Motive's winner's film, "Cell Block Shuffle" (Kevin's pick 2026-12-26): Inspector Hunch locks up all eight suspects just to be safe, and it is the best show the jail has ever had.
// It is the second half of It Wasn't Me in one piece, with no talking (Kevin: "more... music and fun", "Doesnt need much of a premise"). It stars whoever solved the
// case, on the mallets, and whoever really did it owns up at the end. lib/film.js plays it. The song with its few effects is tools/sounds/cellblock.py, the jail and the
// stage are tools/motive/winsets.py, the cast and the lettering come from the intro film (lib/mofilm.js).
// TO CHANGE IT: edit the scenes, then film the slow TVs' copy again (tools/motive/winfilm.mjs).
import { castOf } from "./film.js";
import { PARTY_FILM, moKit } from "./mofilm.js";

const { sin, cos, abs, PI, exp, floor, min, max } = Math;
const FROM = 15.9, LEN = 31.6, W = 1600, H = 900, B = .3947; // the film starts 15.9 s into the song. Every time below is the song's own
const LOT = ["flambe", "ida", "donna", "fiasco", "quackett", "weeds", "bags", "dottie"], COLOURS = ["#ff5a4e", "#ff9a3c", "#ffd23c", "#58d68a", "#46c8f0", "#5a8bff", "#a874ff", "#ff6fb5"];
const IMG = {}; let loading = null;
const load = () => (loading ||= Promise.all([PARTY_FILM.load(), ...["jail", "stage"].map((n) => new Promise((done) => { const i = new Image(); i.onload = () => { IMG[n] = i; done(true); }; i.onerror = () => done(false); i.src = `/brand/motive/film/${n}.webp`; }))]).then((l) => { const ok = l.every(Boolean); if (!ok) loading = null; return ok; }));

/** best = the people who solved it, killer = the id of whoever did it. */
export const cellFilm = (best, killer) => ({ label: "The winner's film", song: "cellblock", length: LEN, video: "/brand/motive/film/win.mp4", busy: 38.6 - FROM, load,
  make: async (ctx, players) => cellBlock(ctx, await castOf([...best, ...players.filter((p) => !best.includes(p))]), min(8, max(1, best.length)), best.map((p) => p.name || "You"), killer) });

const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, easeOut = (t) => 1 - (1 - clamp(t)) ** 3, easeIn = (t) => clamp(t) ** 3;
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; };
const noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - floor(s); };

export function cellBlock(X, stars, champs = 1, names = [], killer = "bags") {
  const { q, beat, hop, sway, camera, shake, fill, flash, talks, scene, NIGHT, shadow, man, thing, star, write, bang, soft, puffs, beam, title } = moKit(X, stars);
  const heroes = [...stars.keys()].slice(0, champs), gang = [...stars.keys()].slice(champs), SIZE = [1, 1, .84, .74, .66, .6, .56, .52, .48][champs];
  if (!LOT.includes(killer)) killer = "bags";
  /** A place in the jail or on the stage, on the screen: x across, y away from us, z up. The third number is how big a metre is there. */
  const at = (x, y, z = 0) => { const s = 1300 / (13 + y); return [800 + x * s, 450 - (z - 3.1) * s, s]; };
  const set = (n, dark = 0) => { X.drawImage(IMG[n], 0, 0, W, H); if (dark) fill(NIGHT, dark); };
  /** Everybody who won, side by side round x. d = how wide one chip is on its own. */
  function winners(x, foot, d, { up = 0, turn = 0, ground = true, each } = {}) { const z = d * SIZE; heroes.forEach((i, k) => { const e = each ? each(k) : {}; star(i, x + (k - (champs - 1) / 2) * z * 1.12, foot, z, { up: up + (e.up || 0), turn: turn + (e.turn || 0), ground }); }); }
  const wide = (d) => d * SIZE * (1 + (champs - 1) * 1.12); // how wide all of them are together
  const confetti = (S, from, n = 60) => { for (let i = 0; i < n; i++) { const p = ((S - from) * (.32 + noise(i) * .25) + noise(i + 2) * .6) % 1; X.save(); X.globalAlpha = clamp((S - from) / .2); X.translate(noise(i + 6) * W + sin(S * 2 + i) * 30, p * 960 - 30); X.rotate(S * 4 + i); X.fillStyle = COLOURS[i % 8]; const k = abs(cos(S * 6 + i)); X.fillRect(-9, -6 * k, 18, 12 * k + 1); X.restore(); } };

  /* ---------- the bars ---------- */
  const BARS = 14, barX = (i) => (i - (BARS - 1) / 2) * 1.12, FRONT = -2.4, TALL = 7;
  /** fall = 0 standing, 1 flat on the floor in front of us. slide = how far the gate still is to the right. lit(i) = [colour, how brightly]. */
  function gate(S, { fall = 0, slide = 0, lit = () => null, jolt = 0 } = {}) {
    const a = fall * PI / 2, put = (x, z) => at(x + slide, FRONT - z * sin(a), z * cos(a)), R = .105;
    const pole = (p, r, c0, c1, c2) => { const [[x0, y0, s0], [x1, y1, s1]] = p, dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = -dy / l, ny = dx / l, w0 = r * s0, w1 = r * s1, mx = (x0 + x1) / 2, my = (y0 + y1) / 2, w = (w0 + w1) / 2; const g = X.createLinearGradient(mx - nx * w, my - ny * w, mx + nx * w, my + ny * w); g.addColorStop(0, c0); g.addColorStop(.35, c1); g.addColorStop(.5, c2); g.addColorStop(1, c0); X.fillStyle = g; X.beginPath(); X.moveTo(x0 - nx * w0, y0 - ny * w0); X.lineTo(x1 - nx * w1, y1 - ny * w1); X.lineTo(x1 + nx * w1, y1 + ny * w1); X.lineTo(x0 + nx * w0, y0 + ny * w0); X.fill(); };
    X.save(); if (jolt) X.translate(sin(S * 90) * jolt, 0);
    for (let i = 0; i < BARS; i++) { const p = [put(barX(i), 0), put(barX(i), TALL)], on = lit(i); if (p[0][0] < -60 && p[1][0] < -60) continue; if (p[0][0] > W + 60 && p[1][0] > W + 60) continue;
      if (on && on[1] > 0) { X.globalCompositeOperation = "screen"; X.strokeStyle = on[0]; for (const [w, o] of [[70, .16], [44, .22], [30, .3]]) { X.globalAlpha = o * on[1]; X.lineWidth = w; X.beginPath(); X.moveTo(p[0][0], p[0][1]); X.lineTo(p[1][0], p[1][1]); X.stroke(); } X.globalAlpha = 1; X.globalCompositeOperation = "source-over"; }
      pole(p, R, "#232a3d", "#8a96b4", "#e6ecfa"); if (on && on[1] > 0) { X.globalAlpha = min(1, on[1]); pole(p, R, on[0], on[0], "#fff"); X.globalAlpha = 1; } }
    for (const z of [.32, 5.9]) pole([put(-8.4, z), put(8.4, z)], .15, "#1d2335", "#6f7a98", "#bcc6de"); X.restore();
  }
  const barPx = (i) => at(barX(i), FRONT)[0];

  /* ---------- the prisoners ---------- */
  const spot = (i) => { const [x, y, s] = at(-5.25 + i * 1.5, i % 2 ? -.7 : -1.3); return [x, y, s * 1.38]; };
  const jailed = (S, each) => [1, 3, 5, 7, 0, 2, 4, 6].forEach((i) => { const [x, y, z] = spot(i), { dx = 0, ...e } = each(i); man(LOT[i], x + dx, y, z, e); });
  const washes = (S, a = .3) => { for (let i = 0; i < 4; i++) { const x = 260 + i * 360 + sin(S * 1.6 + i * 1.7) * 150; X.save(); X.globalCompositeOperation = "screen"; const g = X.createLinearGradient(0, 0, 0, 800); g.addColorStop(0, COLOURS[(i * 3 + floor(beat(S) / 2) + 80) % 8]); g.addColorStop(1, "transparent"); X.globalAlpha = a; X.fillStyle = g; X.beginPath(); X.moveTo(280 + i * 345 - 20, -10); X.lineTo(280 + i * 345 + 20, -10); X.lineTo(x + 170, 800); X.lineTo(x - 170, 800); X.fill(); X.restore(); } };

  // She did it, he did it, they did it, you did it: in they go
  const IN = [17.62, 16.06, 16.2, 17.76, 19.18, 20.8, 19.32, 19.46], SHUT = 22.37 - 2 * B;
  function arrest(S) {
    const last = IN.filter((t) => S >= t).length ? max(...IN.filter((t) => S >= t)) : 0;
    scene(() => {
      const z = ease((S - 20.72) / .3) * (1 - ease((S - 21.25) / .3)); IN.forEach((t) => shake(S - t - .3, 9)); shake(S - SHUT, 26); camera(lerp(800, 1040, z), lerp(480, 600, z), lerp(1.02, 1.45, z)); set("jail");
      jailed(S, (i) => { const u = (S - IN[i]) / .32, v = S - IN[i] - .32; if (u <= 0) return { up: 2000 }; const k = clamp(u); return { dx: (1 - k) * (-spot(i)[0] - 260), up: 330 * sin(k * PI) + (v > 0 ? 40 * abs(sin(min(1, v / .3) * PI)) : hop(S, 0)), turn: (1 - k) * -5 + (v > 0 ? sin(S * 4 + i) * .05 : 0), open: v > 0 && v < .6, sy: v > 0 && v < .16 ? .86 : 1 }; });
      IN.forEach((t, i) => { const [x, y] = spot(i); puffs(x, y, 120, S - t - .3, "190,205,245", 8, .5); });
      if (S > SHUT - .32) gate(S, { slide: 17 * (1 - easeIn((S - SHUT + .32) / .32)) });
      const arm = S - last, k = last ? sin(clamp(arm / .3) * PI) : 0; man("hunch", 190, 868, 250, { turn: .05 + k * .42, up: hop(S, 7) + k * 26, open: talks(S, last, last + .7), sx: 1 + k * .08 });
    });
    [[16.06, "She did it!"], [17.62, "He did it!"], [19.18, "They did it!"], [20.8, "You did it!"]].forEach(([t, text], i) => write(text, 830, 220, 130, S, t, { to: i < 3 ? [17.5, 19.06, 20.68][i] : SHUT - .1, turn: i % 2 ? .03 : -.03 })); bang("Clang!", 1080, 330, 190, S - SHUT, "#ffb03a", .08); flash(S - 15.9, .2);
  }

  /* ---------- the winner plays the bars ---------- */
  const TUNE = [0, 2, 4, 2, 5, 4, 2, 1, 3, 5, 6, 5, 3, 1, 2, 4]; // which bar, two hits a beat
  const hitAt = (n) => 22.37 + n * B / 2;
  /** mid = the bar in the middle of the tune. */
  const played = (S, mid) => (i) => { let best = 0, c = ""; const n = floor((S - 22.37) / B * 2); for (let k = n; k > n - 4; k--) if (mid + TUNE[((k % 16) + 16) % 16] - 3 === i) { const g = exp(-(S - hitAt(k)) * 6); if (g > best) { best = g; c = COLOURS[((i % 8) + 8) % 8]; } } return best > .03 ? [c, best] : null; };
  function mallet(x0, y0, x1, y1, c) { X.lineCap = "round"; X.strokeStyle = "#5a3414"; X.lineWidth = 15; X.beginPath(); X.moveTo(x0, y0); X.lineTo(x1, y1); X.stroke(); X.strokeStyle = "#e9bd7c"; X.lineWidth = 9; X.stroke(); const g = X.createRadialGradient(x1 - 7, y1 - 9, 2, x1, y1, 25); g.addColorStop(0, "#fff"); g.addColorStop(.35, c); g.addColorStop(1, "#3a0c1c"); X.fillStyle = g; X.beginPath(); X.arc(x1, y1, 23, 0, 7); X.fill(); }
  /** The mallets fly by themselves, one each side, and take turns. */
  function mallets(S, x, y, d, mid, k = 1) { const n = floor((S - 22.37) / B * 2), side = wide(d) / 2; [0, 1].forEach((h) => { const m = (n + h) % 2 ? n : n + 1, u = clamp((S - hitAt(m) + B * .5) / (B * .5)), tx = barPx(mid + TUNE[((m % 16) + 16) % 16] - 3), prev = barPx(mid + TUNE[(((m - 2) % 16) + 16) % 16] - 3), lift = sin(clamp(u) * PI) * 80, on = m === n ? 0 : 1, px = on ? lerp(prev, tx, ease(u)) : tx, py = y - d * .95 - (on ? lift : 0); mallet(x + (h ? 1 : -1) * (side + 14) * k, y - d * .28, px, py, COLOURS[h ? 0 : 4]); }); }
  const notes = (S, x, y, w) => { X.save(); X.font = '700 60px "Open Sans"'; X.textAlign = "center"; for (let i = 0; i < 7; i++) { const p = (S * .8 + i / 7) % 1; X.globalAlpha = sin(p * PI); X.fillStyle = COLOURS[(i * 3) % 8]; X.fillText(i % 2 ? "♪" : "♫", x + (noise(i) - .5) * w + sin(S * 4 + i) * 20, y - p * 300); } X.restore(); X.globalAlpha = 1; };
  function chorus(S) {
    const t = S - 22.24, kick = floor(beat(S)) % 2 ? 1 : -1; scene(() => { camera(800, 520, 1.06 + .02 * abs(cos(beat(S) * PI))); set("jail"); washes(S);
      jailed(S, (i) => ({ dx: sway(S, 20), up: hop(S, 44, i % 2 ? .5 : 0), turn: kick * .13 * (i % 2 ? 1 : -1) * abs(sin(beat(S) * PI)), open: talks(S, 22.24, 23.2) || talks(S, 23.84, 24.82), sy: 1 - .06 * abs(cos(beat(S) * PI)) }));
      gate(S, { lit: played(S, 7) }); man("hunch", 175, 880, 225, { turn: -.1 + sin(S * 30) * .03, up: hop(S, 10), open: S % .8 < .3 });
      const y = 880, rise = spring(t / .3); winners(840, y + 400 * (1 - rise), 230, { up: hop(S, 26), turn: sway(S, .1), each: (k) => ({ up: champs > 1 ? hop(S, 18, k * .5) : 0 }) }); if (t > .2) mallets(S, 840, y, 230, 7); notes(S, 840, 560, 900); });
    write("It wasn’t me!", 800, 230, 150, S, 22.24, { to: 23.8, turn: -.03 }); write("It wasn’t me!", 800, 230, 168, S, 23.84, { turn: .03, color: "#ffe2a0" }); flash(t, .2);
  }
  // I've never hurt a fly, I was having my tea: all along the bars
  function along(S) {
    const t = S - 25.36, u = ease(t / 3.0), x = lerp(330, 1290, u), bar = (x - 800) / at(0, FRONT)[2] / 1.12 + 6.5; scene(() => { camera(x + 40, 640, 1.62); set("jail"); washes(S, .22);
      jailed(S, (i) => { const near = clamp(1 - abs(spot(i)[0] - x - 60) / 260); return { up: hop(S, 14 + near * 30, i % 2 ? .5 : 0), turn: sway(S, .06) + near * .08 * sin(S * 12), open: near > .35 && S % .3 < .18 }; });
      const [dx, dy, dz] = spot(7); if (S > 26.5) thing("teacup", dx + 20, dy - dz * .1 - hop(S, 18), 120, sin(S * 6) * .12);
      gate(S, { lit: (i) => { const d = bar + 1 - i; return d >= 0 && d < 5 ? [COLOURS[i % 8], exp(-d * .7)] : null; } }); winners(x - 60, 872, 175, { up: hop(S, 46), turn: .16 + sway(S, .08) }); const r = sin(S * 34) * 8; mallet(x - 60 + wide(175) / 2 + 6, 820 - hop(S, 46), x + 124 + r, 640, COLOURS[0]); });
    write("I’ve never hurt a fly!", 800, 180, 92, S, 25.44, { to: 26.6 }); write("I was having my tea!", 800, 180, 92, S, 26.7); flash(t, .14);
  }
  // You've got a motive, he's got a motive, she's got two or three: the cell block shuffle
  function shuffle(S) {
    const t = S - 28.54, step = beat(S), two = 30.14, three = 31.16, close = S >= three ? 5 : S >= two ? 3 : -1, n = [31.64, 32.28].filter((v) => S >= v).length;
    const side = [-1, 0, 1, 0][((floor(step) % 4) + 4) % 4], was = [-1, 0, 1, 0][(((floor(step) - 1) % 4) + 4) % 4], go = lerp(was, side, easeOut((step - floor(step)) * 2)); // side, together, side, together
    scene(() => { const [cx, cy] = close < 0 ? [800, 520] : spot(close); shake(S - 31.64, 10); shake(S - 32.28, 14); camera(cx, close < 0 ? 520 : cy - 175, close < 0 ? 1.03 : 1.5 + (n ? lerp(n - 1, n, spring((S - [31.64, 32.28][n - 1]) / .2)) : 0) * .16); set("jail", .12); washes(S, .42);
      const moves = (i) => { const star = i === close; return { dx: star ? 0 : go * 58 * (i % 2 ? -1 : 1), up: hop(S, star ? 52 : 24, i % 2 ? .5 : 0), turn: go * .2 * (i % 2 ? -1 : 1), open: close < 0 ? talks(S, 28.62, 30) : star && S % .3 < .18, tint: close >= 0 && !star ? NIGHT : null, a: .3, sy: 1 - .05 * abs(cos(step * PI)) }; };
      jailed(S, (i) => (i === close ? { up: 3000 } : moves(i))); if (close >= 0) { beam(cx, cy, 330, .4); man(LOT[close], cx, cy + 16, spot(close)[2] * 1.4, moves(close)); } gate(S, { lit: (i) => [COLOURS[(((i - floor(step * 2)) % 8) + 8) % 8], close < 0 ? .75 : .45] });
      if (close < 0) { [230, 1370].forEach((x, k) => { if (k < champs || champs === 1 && !k) star(heroes[k] ?? 0, champs === 1 ? 800 + go * 330 : x, 884, 210, { up: hop(S, 40), turn: go * .24 }); }); if (champs > 2) heroes.slice(2).forEach((i, k) => star(i, 460 + k * 145, 884, 140, { up: hop(S, 36, k * .5), turn: go * .2 })); } });
    if (close >= 0) winners(close === 3 ? 330 : 1270, 890, 290, { up: hop(S, 34), turn: go * .2, ground: false });
    write("You’ve got a motive!", 800, 190, 110, S, 28.62, { to: two }); write("He’s got a motive!", 800, 190, 110, S, two + .06, { to: three, color: "#ffe2a0" }); write("She’s got one", 800, 190, 110, S, three + .02, { to: 31.62 }); write("Two!", 800, 210, 170, S, 31.64, { to: 32.26, turn: -.04, color: "#ffe2a0" }); write("Or three!", 800, 210, 180, S, 32.28, { turn: .04 }); flash(t, .14); flash(S - two, .12); flash(S - three, .12);
  }
  // Point your finger anywhere... and the whole front of the jail falls down, except where the winner is standing
  const DOWN = 34.98;
  function breakout(S) {
    const t = S - 33.4, f = S - DOWN, lean = ease((S - 34.1) / .4) * .05 + easeIn((S - 34.5) / (DOWN - 34.5)) * .95, out = clamp(f / .3); scene(() => { shake(f, 40); camera(800, 500, f < 0 ? 1.04 : lerp(1.04, 1, ease(f / .3))); set("jail", f < 0 ? .3 * (1 - lean) : 0); if (f >= 0) washes(S, .45);
      if (f < 0) beam(330 + ease(t / 1.0) * 900, 800, 300, .55, 800); if (f >= 0) gate(S, { fall: 1 });
      jailed(S, (i) => { const [x] = spot(i); return f < 0 ? { up: hop(S, 12, i % 2 ? .5 : 0) * (1 - lean), turn: lean * .1 * sin(S * 30 + i), open: S > 34.4, sy: S < 34.4 ? 1 - .2 * clamp(1 - abs(x - (330 + ease(t / 1.0) * 900)) / 150) : 1 } : { dx: (x - 800) * .1 * out, up: hop(S, 36, i % 2 ? .5 : 0) + 170 * sin(clamp(f / .5) * PI), turn: sway(S, .12, i * .5), open: talks(S, 35, 35.98) }; });
      if (f < 0) gate(S, { fall: lean, jolt: S > 33.95 ? 4 * (1 - lean) : 0, lit: (i) => (S > 33.95 ? [COLOURS[i % 8], .5 * exp(-(S - 33.95) * 3)] : null) });
      const y = 880; winners(800, y, 230, { up: f > 0 ? 60 * sin(clamp(f / .4) * PI) + hop(S, 26) : hop(S, 14), turn: f > 0 ? sway(S, .1) : 0 }); if (f < 0) { const u = S < 33.75 ? lerp(-.2, 1, ease((S - 33.42) / .3)) : 1 - easeIn((S - 33.8) / .15); [-1, 1].forEach((s) => { const x = 800 + s * (wide(230) / 2 + 20); mallet(x, 820, x + s * (30 + 70 * u), 650 - 130 * max(0, u), COLOURS[s > 0 ? 0 : 4]); }); }
      const jump = f > -.35 ? sin(clamp((f + .35) / .8) * PI) * 330 : 0; man("hunch", 180, 880, 225, { up: jump, turn: f > -.35 ? sin(S * 24) * .16 : -.08, open: f > -.5 }); for (let i = 0; i < 7; i++) puffs(110 + i * 230, 870, 210, f - .01 * i, "200,214,250", 9, .9); });
    write("Point your finger anywhere", 800, 220, 92, S, 33.56, { to: 34.9 }); write("But it wasn’t me!", 800, 230, 150, S, 35); bang("Bang!", 1290, 420, 170, S - 33.95, "#ffb03a", .1); flash(t, .12); flash(f, .25);
  }

  /* ---------- and it's a Broadway show ---------- */
  const SHOW = 22.37 + 35 * B, ROUND = 22.37 + 40 * B, KICK = 22.37 + 44 * B, BIG = 22.37 + 48 * B, HUSH = 42.95, WHAT = 46.0, CAGE = 46.42;
  const TIER = [[0, 1.55, 2.35], [0, .2, 1.75], [0, -.95, 1.15], [0, -2.15, .55]]; // the front of each step: x, y, z
  /** The eight suspects on the stairs. */
  const PLACE = [["ida", 3, -2.35], ["quackett", 3, 2.35], ["donna", 2, -3.45], ["dottie", 2, 3.45], ["flambe", 1, -4.75], ["weeds", 1, 4.75], ["fiasco", 0, -6.1], ["bags", 0, 6.1]];
  const onStairs = (tier, x) => { const back = [[2.0, 2.35], [3.3, 1.75], [4.5, 1.15], [5.7, .55]][tier === 3 ? 0 : tier === 2 ? 1 : tier === 1 ? 2 : 3]; const r = back[0], y = 3.2 - Math.sqrt(max(0, r * r - min(r * .96, abs(x)) ** 2)) + .35; return at(x, y, back[1]); };
  function troupe(S, each = () => ({}), skip = null) { PLACE.forEach(([id, tier, x], i) => { if (id === skip) return; const [px, py, s] = tier ? onStairs(tier === 3 ? 2 : tier === 2 ? 1 : 0, clamp(x, -4.9, 4.9)) : at(x, -1.4, 0); man(id, px, py, s * 1.42, { up: hop(S, 30, i >> 1 & 1 ? .5 : 0), turn: sway(S, .16), open: S % .79 < .4, ...each(id, i) }); }); }
  const spots = (S, a = .34) => { [[180, 520], [1420, 1080], [800, 800]].forEach(([f, x], i) => beam(x + sin(S * 2.2 + i * 2) * 190, 860, 360, a, f)); };
  function show(S) { // the winner comes down the stairs
    const t = S - SHOW, k = clamp(t / (5 * B)), steps = [[0, 1.6, 2.35], [0, .35, 1.75], [0, -.85, 1.15], [0, -2.05, .55], [0, -3.0, 0]], v = max(0, beat(S) - 36), i = min(3, floor(v)), u = clamp((v - i) * 1.5), a = steps[i], b = steps[i + 1], p = at(0, lerp(a[1], b[1], u), lerp(a[2], b[2], u)); scene(() => { camera(800, lerp(400, 480, ease(k)), lerp(1.3, 1.03, ease(k))); set("stage"); spots(S); troupe(S);
      winners(p[0], p[1], p[2] * 2, { up: sin(u * PI) * 70, turn: sway(S, .1) }); [70, 1530].forEach((x, k) => { if (gang[k] !== undefined) star(gang[k], x + (k ? -30 : 30), 880, 150, { up: hop(S, 30, k * .5), turn: sway(S, .12) }); }); }); confetti(S, SHOW, 30); flash(t, .3);
  }
  function ring(S) { // from straight above, like the old films
    const t = S - ROUND, pulse = 1 + .07 * abs(cos(beat(S) * PI)); X.fillStyle = "#8c1030"; X.fillRect(0, 0, W, H); X.save(); X.translate(800, 450); for (let i = 0; i < 24; i++) { X.rotate(PI / 12); X.fillStyle = i % 2 ? "#c22a4c" : "#6e0c28"; X.save(); X.rotate(t * .35); X.beginPath(); X.moveTo(0, 0); X.lineTo(1100, -145); X.lineTo(1100, 145); X.fill(); X.restore(); }
    for (const [r, n, dir] of [[430, 40, 1], [262, 26, -1]]) { X.lineWidth = 34; X.strokeStyle = "#e6b04a"; X.beginPath(); X.ellipse(0, 0, r * 1.62, r * 1.02, 0, 0, 7); X.stroke(); X.lineWidth = 22; X.strokeStyle = "#5a0a20"; X.stroke(); for (let i = 0; i < n; i++) { const a = i / n * 2 * PI + dir * t * .3, on = (i + floor(beat(S) * 2)) % 2; X.fillStyle = on ? "#fff3cf" : "#e8963a"; X.beginPath(); X.arc(cos(a) * r * 1.62, sin(a) * r * 1.02, on ? 11 : 8, 0, 7); X.fill(); } } X.restore();
    const outer = ["hunch", "monty", ...gang.slice(0, 6)], round = (l, rx, ry, dir, z, off) => l.map((w, i) => { const a = i / l.length * 2 * PI + dir * t * 1.5 + off; return [w, 800 + cos(a) * rx, 450 + sin(a) * ry, z, a]; }).sort((p, q) => p[2] - q[2]).forEach(([w, x, y, z], i) => (typeof w === "string" ? man(w, x, y + z / 2, z, { ground: false, up: hop(S, 16, i * .5), turn: sway(S, .16), open: S % .79 < .4 }) : star(w, x, y + z / 2, z, { ground: false, up: hop(S, 16, i * .5), turn: sway(S, .16) })));
    round(outer, 700, 385, -1, 118, .4); round(LOT, 425, 250, 1, 122, 0); const z = 250 * pulse * spring((t + .1) / .25); winners(800, 450 + z * SIZE / 2 + 20, z, { ground: false, turn: sway(S, .14) }); flash(t, .16);
  }
  function kick(S) { // everybody in a line
    const t = S - KICK, n = floor(beat(S)), d = n % 2 ? 1 : -1, u = sin((beat(S) - n) * PI); scene(() => { camera(800 + sin(t * 2) * 60, 640, 1.24); set("stage"); spots(S, .42); const left = ["fiasco", "ida", "donna"], right = ["quackett", "dottie", "weeds"], w = max(200, wide(230)) / 2 + 74;
      ["flambe", "bags"].forEach((id, i) => { const [x, y, s] = onStairs(1, i ? 1.9 : -1.9); man(id, x, y, s * 1.5, { up: hop(S, 34, .5), turn: -d * u * .2, open: S % .79 < .4 }); });
      [...left.map((id, i) => [id, 800 - w - i * 158, i]), ...right.map((id, i) => [id, 800 + w + i * 158, i + 1])].forEach(([id, x, i]) => man(id, x, 850, 152, { up: 46 * u, turn: d * u * .3, open: S % .79 < .4, sy: 1 - .05 * (1 - u) })); winners(800, 868, 230, { up: 60 * u, turn: -d * u * .22 }); }); confetti(S, KICK, 36); flash(t, .14);
  }
  const list = (l) => (l.length < 2 ? l[0] : `${l.slice(0, -1).join(", ")} and ${l.at(-1)}`), tag = names.length ? `${list(names)} cracked the case!` : "Case closed!";
  function finish(S) {
    const t = S - BIG, j = 90 * sin(clamp(t / .45) * PI); scene(() => { shake(t, 18); camera(800, 450, lerp(1.1, 1, easeOut(t / .5))); set("stage"); spots(S, .36); troupe(S, () => ({ up: j + (t > .45 ? hop(S, 16) : 0), turn: sway(S, .08), open: t < 1.1 })); const [x, y, s] = at(0, -2.1, .55); winners(x, y, s * 2.1, { up: j * 1.2 + (t > .45 ? hop(S, 16) : 0) });
      for (const x of [190, 1410]) for (let i = 0; i < 26; i++) { const p = (t * 1.5 + i / 26) % 1; if (t * 1.5 + i / 26 < 1) continue; X.fillStyle = i % 2 ? "#fff3cf" : "#ffc24a"; X.globalAlpha = 1 - p; X.beginPath(); X.arc(x + (noise(i) - .5) * 260 * p, 830 - 760 * p + 420 * p * p, 7 * (1 - p) + 2, 0, 7); X.fill(); X.globalAlpha = 1; } });
    confetti(S, BIG, 70); title(800, 165, spring(t / .3) * .5, 200 * (1 - easeOut((t - .3) / .3)), 0, 1); plaque(S - BIG - .2); flash(t, .28);
  }
  function plaque(t) { // who did it, on a gold-rimmed board in front of the footlights
    if (t < 0) return; X.save(); X.font = "62px Limelight"; const size = 62 * min(1, 1320 / X.measureText(tag).width); X.font = `${size}px Limelight`; const w = X.measureText(tag).width + 110; X.translate(800, 838 + 130 * (1 - spring(t / .25)));
    for (const [m, c] of [[9, "#5a3a08"], [6, "#f0c565"], [0, "#5a0c22"]]) { X.fillStyle = c; X.beginPath(); X.roundRect(-w / 2 - m, -46 - m, w + m * 2, 92 + m * 2, 26 + m); X.fill(); } X.textAlign = "center"; X.textBaseline = "middle"; X.fillStyle = "#ffe9b8"; X.fillText(tag, 0, 4); X.restore();
  }
  // What? ... All right, it was me. ... WHAT?!
  function confess(S) {
    const a = S - WHAT, c = S - CAGE, on = clamp((S - HUSH) / .12) * (1 - clamp(a / .06)), sweat = S > 44.7 && a < 0, step = ease((S - 43.3) / .3), y = lerp(780, 860, step); scene(() => { shake(a, 16); shake(c - .16, 30); camera(800, lerp(500, 560, on), a < 0 ? lerp(1.1, 1.3, ease((S - 43.2) / 2.6)) : 1); set("stage"); if (on) fill(NIGHT, .8 * on); else spots(S);
      troupe(S, (id, i) => ({ up: a > 0 ? 130 * sin(clamp((a - i % 3 * .03) / .45) * PI) : 0, turn: a > 0 ? 0 : (PLACE[i][2] < 0 ? .1 : -.1) * ease((S - 44.9) / .5), open: a > 0 && a < .7, tint: on > .5 ? NIGHT : null, a: .62 }), killer);
      if (on) beam(800, 862, 430, .5 * on); const h = a > 0 ? 130 * sin(clamp(a / .45) * PI) : 0; man("hunch", 330, 868, 215, { open: S > 43.12 && S < 43.42 || a > 0 && a < .7, up: h, turn: .1, tint: S > 43.5 && on ? NIGHT : null, a: .5 }); if (S < 43.5 && on) beam(330, 868, 300, .4);
      man(killer, 800, y, 235, { open: talks(S, 43.62, 44.8) || a > 0 && a < .4, turn: S < 43.6 ? 0 : a < 0 ? -.07 + sin(S * 3) * .02 : sin(S * 30) * .05, up: a > 0 ? 30 * sin(clamp(a / .3) * PI) : 0 }); if (sweat) for (let i = 0; i < 3; i++) { const p = ((S - 44.7) * .9 + i / 3) % 1; X.fillStyle = "#bfe6ff"; X.globalAlpha = 1 - p; X.beginPath(); X.ellipse(800 + (i - 1) * 118, y - 190 + p * 150, 7, 11, 0, 0, 7); X.fill(); X.globalAlpha = 1; }
      if (S > CAGE - .02) cage(800, y + 16, lerp(-900, 0, easeIn(c / .16)), c); const d = clamp((c - .1) / .3), top = y + 16 - 590 + (c < .16 ? -900 : 0); if (c > .1) winners(800, lerp(-60, top + 14, easeIn(d)), 190, { up: d >= 1 ? hop(S, 22) : 0, turn: sway(S, .08), ground: false }); puffs(800, y, 330, c - .16, "255,226,190", 14, .7); });
    write("What?", 330, 520, 84, S, 43.12, { to: 43.6 }); write("All right, it was me.", 800, 215, 84, S, 43.62, { to: 45.8, slam: 1.05 }); write("WHAT?!", 800, 230, 230, S, 46, { to: CAGE + .02, slam: 1.7 }); if (c > 0) { bang("Clang!", 1190, 420, 170, c - .14, "#ffb03a", .1); confetti(S, CAGE, 50); } flash(a, .16);
  }
  /** A cage for whoever did it. y = the floor, dy = how far up it still is. */
  function cage(x, y, dy) { X.save(); X.translate(x, y + dy); const R = 205, T = 575; const pole = (px, w) => { const g = X.createLinearGradient(px - w, 0, px + w, 0); g.addColorStop(0, "#5a3a08"); g.addColorStop(.4, "#ffe9a8"); g.addColorStop(1, "#8a5a12"); X.fillStyle = g; X.fillRect(px - w, -T, w * 2, T); }; for (let i = 0; i < 8; i++) pole(-cos((i + .5) / 8 * PI) * R, 7); for (const [yy, h] of [[0, 26], [-T, 30], [-T * .74, 14]]) { const g = X.createLinearGradient(0, yy - h, 0, yy + h); g.addColorStop(0, "#ffe9a8"); g.addColorStop(.6, "#d79a34"); g.addColorStop(1, "#5a3a08"); X.fillStyle = g; X.beginPath(); X.rect(-R - 14, yy - h, (R + 14) * 2, h); X.ellipse(0, yy, R + 14, 14, 0, 0, PI); if (yy === -T) X.ellipse(0, yy - h, R + 14, 30, 0, PI, 2 * PI); X.fill(); } X.restore(); }

  return (T) => {
    const S = T + FROM; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#1c2a5e"; X.fillRect(0, 0, W, H);
    if (S < 22.24) arrest(S); else if (S < 25.36) chorus(S); else if (S < 28.54) along(S); else if (S < 33.4) shuffle(S); else if (S < SHOW) breakout(S); else if (S < ROUND) show(S); else if (S < KICK) ring(S); else if (S < BIG) kick(S); else if (S < HUSH) finish(S); else confess(S);
  };
}
