// "Learner Driver", the winner's film of Take Me to Your Letter (Kevin's pick of three, 2026-12-28): the alien pops to the dunny and leaves the keys in, and the winner is off. The worst
// driving in the galaxy, in time to the Barn Dance: through the letterboxes, round a loop with a cow on the roof, along the field on its edge, and a perfect landing, upside down.
// Drawn live, so it is always the real winner, and the others are in the letterboxes. lib/film.js plays it; the sound is tools/sounds/letterwin.py, the pictures tools/letter/pack.py.
// TO CHANGE IT: edit, then film the TVs' copy again (tools/letter/winfilm.mjs) and its still (tools/films/stills.py letter).
import { castOf } from "./film.js";
import { getPics, pic, put, words, cl, u, io, out, inn, lerp, back, rnd } from "./letterscenes.js";

const { sin, cos, abs, exp, PI, floor, max, min } = Math, W = 1600, H = 900, DIR = "/brand/letter/", MORE = {}, LEN = 23.2;
let loading = null;
const one = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { MORE[n] = i; done(true); }; i.onerror = () => done(false); i.src = `${DIR}${n}.webp`; });
const load = () => (loading ||= Promise.all([getPics().then(() => ["field", "tip", "cow", "dunny", "sheep", "alien"].every((n) => pic(n)?.width)), ...["hull", "n1", "n2", "n3", "n4", "n5", "n6", "n7", "n8"].map(one), document.fonts?.load("400 40px Bungee").then(() => true, () => true)]).then((l) => { const ok = l.every(Boolean); if (!ok) loading = null; return ok; }));
/** winner = a player. */
export const joyride = (winner) => ({ look: "abduct", label: "The winner's film", song: "learnerdriver", length: LEN, video: DIR + "film/win.mp4", busy: 7.3, load, make: async (ctx, players) => { const c = await castOf(players, ["shock", "sly"]); return film(ctx, c, max(0, players.indexOf(winner))); } });

// The song comes in at SONG and its bars are four beats of BEAT. The chorus starts one bar later.
const BEAT = 60 / 132, BAR = 4 * BEAT, SONG = 3.6, CHORUS = SONG + BAR, LOOP = CHORUS + 2 * BAR, ROLL = LOOP + 2 * BAR, FALL = ROLL + 2 * BAR, CRASH = FALL + BAR, STAB = CRASH + 1.5 * BAR;
const hop = (t, high = 1) => abs(sin((t - SONG) / BEAT * PI)) * high; // one jump a beat

const puffs = {};
/** A soft round cloud of one colour, made once. */
const cloud = (c) => (puffs[c] ||= (() => { const e = document.createElement("canvas"); e.width = e.height = 128; const g = e.getContext("2d"), q = g.createRadialGradient(64, 64, 4, 64, 64, 64); q.addColorStop(0, `rgba(${c},.85)`); q.addColorStop(.55, `rgba(${c},.4)`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; g.fillRect(0, 0, 128, 128); return e; })());

export function film(X, stars, who = 0) {
  const me = stars[who], rest = stars.filter((s) => s !== me);
  /** A star, z across. */
  const star = (img, z, x, y, r = 0, sx = 1, sy = 1) => { const k = z / 500; X.save(); X.translate(x, y); X.rotate(r); X.scale(k * sx, k * sy); X.drawImage(img, -360, -415); X.restore(); };
  /** The saucer with somebody at the wheel, or nobody. top = what else is up there. */
  const craft = (x, y, r, rot, t, face, { top, lift = 0, lean = 0, turn = 0 } = {}) => {
    X.save(); X.translate(x, y); X.rotate(rot); if (face) star(face, r * .66, 0, -r * (.58 + lift), lean + turn); top?.();
    const i = MORE.hull, w = i.width / 4, hh = i.height / 2, f = floor(t * 9) % 8; X.drawImage(i, f % 4 * w, floor(f / 4) * hh, w, hh, -1.15 * r, -.8 * r, 2.3 * r, 1.12 * r); X.restore();
  };
  const field = (z = 1, x = 0, y = 0) => X.drawImage(pic("field"), (W - W * z) / 2 + x, (H - H * z) / 2 + y, W * z, H * z);
  /** The field going past: every other one is the wrong way round, so the edges meet. */
  const passing = (at, z = 1.12, y = 0) => { const w = W * z, hh = H * z, n = floor(at / w); for (let i = n; i <= n + 1; i++) { X.save(); X.translate(i * w - at, (H - hh) / 2 + y); if (i % 2) { X.translate(w, 0); X.scale(-1, 1); } X.drawImage(pic("field"), 0, 0, w + 1, hh); X.restore(); } };
  const shade = (x, y, w, a) => { X.save(); X.globalAlpha = cl(a); X.translate(x, y); X.scale(1, .17); const q = X.createRadialGradient(0, 0, w * .3, 0, 0, w); q.addColorStop(0, "rgba(0,0,0,.6)"); q.addColorStop(1, "rgba(0,0,0,0)"); X.fillStyle = q; X.beginPath(); X.arc(0, 0, w, 0, 7); X.fill(); X.restore(); };
  const streaks = (t, n, a, up = false) => { X.save(); X.strokeStyle = `rgba(220,255,225,${a})`; X.lineWidth = 3; X.beginPath(); for (let i = 0; i < n; i++) { const k = (rnd(i) + t * (1.6 + rnd(i + 7))) % 1, q = rnd(i + 20), l = 130 + 160 * rnd(i + 40); if (up) { X.moveTo(q * W, H + 200 - k * (H + 600)); X.lineTo(q * W, H + 200 - k * (H + 600) + l); } else { X.moveTo(W + 200 - k * (W + 600), q * H); X.lineTo(W + 200 - k * (W + 600) + l, q * H); } } X.stroke(); X.restore(); };
  const soft = (c, x, y, r, a) => { X.globalAlpha = cl(a); X.drawImage(cloud(c), x - r, y - r, 2 * r, 2 * r); X.globalAlpha = 1; };
  const dust = (x, y, k, size = 1) => { if (k <= 0 || k >= 1) return; for (let i = 0; i < 34; i++) { const a = rnd(i + 60) * 6.28, d = (40 + out(k) * (90 + 400 * rnd(i))) * size; soft("178,164,124", x + cos(a) * d, y + sin(a) * d * .28 - out(k) * 90 * rnd(i + 3) * size, (60 + 110 * out(k) * (.4 + rnd(i + 5))) * size, .62 * (1 - k)); } };
  const stars_ = (x, y, k, r) => { if (k <= 0 || k >= 1) return; X.save(); X.translate(x, y); X.strokeStyle = `rgba(255,240,150,${1 - k})`; X.lineWidth = 9 * (1 - k) + 2; X.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * 6.28 + .3; X.moveTo(cos(a) * r * (.35 + k * .5), sin(a) * r * (.35 + k * .5)); X.lineTo(cos(a) * r * (.6 + k), sin(a) * r * (.6 + k)); } X.stroke(); X.restore(); };
  const box = (n, w, x, y, r = 0, s = 1) => put(X, MORE["n" + n], w, x, y, s, r);

  /* ---------- 1. the keys are in ---------- */
  function steal(t) {
    field(1.08, 0, -14); const GY = 690, sx = 1030, a = u(t, .25, 1.05), sneak = u(t, 1.35, 2.45), leap = u(t, 2.5, 2.85), go = u(t, SONG, SONG + 1.15), back_ = sin(u(t, SONG - .32, SONG + .1) * PI) * 60;
    // off: a bit of reverse, and then up and away, all over the place
    const x = sx - back_ + inn(go) * 1500, y = 560 - 40 * u(t, 2.95, 3.5) + (t > 2.95 ? sin(t * 38) * 5 * (1 - go) : 0) - inn(go) * 430 + sin(go * 9) * 60 * go, rot = -.3 * go + sin(go * 14) * .22 * go + (leap > 0 && leap < 1 ? sin(leap * PI) * .05 : 0);
    shade(sx, GY + 6, 260, .9 * (1 - go)); shade(330, GY + 12, 170, .8);
    const an = t > SONG + .12 ? u(t, SONG + .12, SONG + .42) : 0, ax = an ? lerp(330, 560, out(an)) : lerp(sx - 210, 345, io(a)), ay = GY - 70 - (an ? hop(t, 46) : abs(sin(a * PI * 4)) * 34);
    if (a < 1) { shade(ax, GY + 4, 80, .7); put(X, pic("alien"), 150, ax, ay, 1, sin(a * 25) * .08); }
    const busy = t > 1.15 && t < SONG ? sin(t * 34) * .018 * (sin(t * 5) > -.2) : 0; put(X, pic("dunny"), 290, 330, GY - 195, 1, busy + (an > 0 ? sin((t - SONG) * 22) * .07 * exp(-(t - SONG) * 3) : 0));
    if (an > 0) { shade(ax, GY + 4, 80, .7); put(X, pic("alien"), 150, ax, ay, 1, sin(t * 17) * .16); }
    const cx = lerp(1760, 1350, io(u(sneak, 0, .3))), tip = sneak > .45 ? u(sneak, .45, 1) : 0, mx = lerp(cx, 1215, io(tip)), my = GY - 82 - abs(sin(tip * PI * 4)) * 26;
    if (leap <= 0) { if (sneak > 0) { shade(mx, GY + 4, 85, .7); star(me.sly, 165, mx, my, -.1 + sin(tip * PI * 4) * .07); } craft(x, y, 270, rot, t * .4, null); }
    else if (leap < 1) { star(me.sly, lerp(165, 178, leap), lerp(1215, sx, leap), lerp(my, 560 - 157, leap) - sin(leap * PI) * 170, -leap * 6.28); craft(x, y, 270, rot, t, null); }
    else craft(x, y, 270, rot, t, t > SONG ? me.chip : me.sly, { lean: go ? sin(t * 20) * .1 : 0 });
    if (go > 0) dust(sx, GY + 10, u(t, SONG, SONG + .9), .8);
    words(X, t, SONG + .2, CHORUS + .1, "Oi!", 640, 440, { size: 110, color: "#8dff5e", rot: -.08 });
  }

  /* ---------- 2. through the letterboxes, one a beat ---------- */
  const GAP = 430, SPEED = GAP / BEAT, HIT = 700;
  function boxes(t) {
    const s = t - CHORUS, y = 545 + sin(s * 5.1) * 34 + hop(t, -16), lean = sin(s * 6.9) * .1; passing(s * SPEED * .42, 1.12, -20); streaks(t, 12, .16);
    const n0 = Math.round(s / BEAT); const list = []; for (let i = n0 - 6; i <= n0 + 4; i++) if (i > 0 && i < 9) list.push(i);
    const face = (i) => rest[(i - 1) % rest.length];
    for (const i of list) { const d = s - i * BEAT; if (d < 0) { const x = HIT - d * SPEED + 60; star(d > -.5 ? face(i).shock : face(i).chip, 128, x, 545 - (d > -.5 ? 26 : 0), d > -.5 ? sin(t * 40) * .08 : 0); box(i, 210, x, 690); } }
    X.fillStyle = "#4a3424"; X.fillRect(0, 804, W, 26); X.fillRect(0, 862, W, 40); X.fillStyle = "#7c5a3d"; X.fillRect(0, 804, W, 8); X.fillRect(0, 862, W, 8);
    craft(560 + sin(s * 2.3) * 40, y, 265, lean, t, me.chip, { lean: sin(t * 13.8) * .1, lift: hop(t, .06) });
    for (const i of list) { const d = s - i * BEAT; if (d >= 0 && d < 1.6) { const f = d / 1.2, q = i % 2 ? 1 : .7; box(i, 210 * (1 + f * .5), HIT + 70 + d * (i % 2 ? 430 : 190), 660 - d * 1250 * q + d * d * 1050, d * (i % 2 ? -9 : 7)); star(face(i).shock, 128 * (1 + f * .4), HIT + 90 + d * (i % 2 ? 260 : 620), 540 - d * 1050 * q + d * d * 1250, d * 10); stars_(HIT + 50, 610, u(d, 0, .32), 150); } }
    words(X, t, CHORUS + .1, CHORUS + 1.7, "Beep beep!", 330, 190, { size: 74, color: "#ffe15a", rot: -.06 });
  }

  /* ---------- 3. a cow on the roof, and round the loop ---------- */
  function loop(t) {
    const s = t - LOOP, L = 2 * BAR, k = u(s, .55, L - .55), a = io(k) * 2 * PI, R = 235, cx = 800, cy = 430; field(1.55, 0, 190 + sin(a) * 20);
    let x = cx + sin(a) * R * 1.35, y = cy + cos(a) * R, rot = -a; if (s < .55) { x = lerp(-420, cx, out(s / .55)); rot = -.06; } if (k >= 1) { const o = inn(u(s, L - .55, L)); x = cx + o * 1400; y = cy + R - o * 160; rot = -.15 * o; }
    // the way it came, in lights
    X.save(); X.globalCompositeOperation = "lighter"; for (let i = 1; i < 22; i++) { const b = io(cl(k - i * .017)) * 2 * PI; if (k <= 0 || k >= 1 || k - i * .017 <= 0) break; soft("110,255,140", cx + sin(b) * R * 1.35, cy + cos(b) * R, 95 - i * 3, .3 * (1 - i / 22)); } X.restore();
    // the cow was minding its own business
    const cowOn = s > .45, cow = () => put(X, pic("cow"), 190, 150, -140 - hop(t, 10), 1, .1 + sin(t * 12) * .06, 1, 1); if (!cowOn) put(X, pic("cow"), 220, 1000, 745, 1, 0);
    craft(x, y, 255, rot, t, k > .2 && k < .8 ? me.shock : me.chip, { top: cowOn ? cow : null, lean: sin(t * 13.8) * .09 });
    stars_(960, 690, u(s, .42, .8), 190); streaks(t, 7, .1);
    words(X, t, LOOP + .55, LOOP + 1.9, "Mooooo!", 1310, 250, { size: 82, rot: .07 });
  }

  /* ---------- 4. along the field on its edge ---------- */
  function roll(t) {
    const s = t - ROLL, inX = lerp(-420, 760, out(u(s, 0, .5))), x = inX + sin(s * 2.4) * 60 + inn(u(s, 3.2, 3.64)) * 1300, r = 235, y = 800 - r - hop(t, 9); passing(400 + s * 760, 1.12, -20); streaks(t, 9, .13);
    const run = (img, dx, z, i) => { const q = x + dx + sin(s * 3 + i) * 26, yy = 760 - hop(t + i * .12, 58); shade(q, 812, z * .55, .7); typeof img === "function" ? img(q, yy) : star(img, z, q, yy, sin(t * 14 + i) * .16); };
    run((q, yy) => put(X, pic("sheep"), 135, q, yy + 6, 1, sin(t * 14) * .14), 660, 140, 2); run(rest[0].shock, 500, 145, 0); run(rest[1].shock, 385, 145, 1.4);
    if (s > .3) run((q, yy) => put(X, pic("alien"), 140, q, yy, 1, sin(t * 15) * .16), -480, 140, 3);
    shade(x, 822, 200, .9); const i = pic("tip"), w = i.width / 5; X.save(); X.translate(x, y); X.rotate(s * 760 / r * 1.35); X.drawImage(i, 3 * w, 2 * w, w, w, -1.15 * r, -1.15 * r, 2.3 * r, 2.3 * r); X.restore();
    star(sin(s * 4) > .1 ? me.shock : me.chip, 172, x + sin(s * 6) * 20, y - r - 82 - hop(t + BEAT / 2, 44), sin(s * 6.9) * .22);
    for (let j = 0; j < 7; j++) { const k = (t * 2.2 + j / 7) % 1; soft("178,164,124", x - 60 - k * 330, 800 - k * 60 * rnd(j), 40 + 80 * k, .55 * (1 - k)); }
    words(X, t, ROLL + .7, ROLL + 2.3, "Where are the brakes?", 330, 210, { size: 54, rot: -.04, wide: 420 });
  }

  /* ---------- 5. down, down, down ---------- */
  function fall(t) {
    const s = u(t, FALL, CRASH), z = lerp(2.5, 1.12, inn(s)); X.fillStyle = "#071b2c"; X.fillRect(0, 0, W, H); field(z, 0, lerp(760, 0, inn(s))); streaks(t, 26, .26 * (1 - s * .5), true);
    [["cow", 210, 330, 0], ["sheep", 130, 1330, 2], ["dunny", 170, 1130, 4]].forEach(([n, w, x, i]) => put(X, pic(n), w, x + sin(t * 5 + i) * 40, 330 + sin(t * 4 + i) * 90 - s * 120, 1, t * (i ? 4 : -3) + i)); [5, 3, 7].forEach((n, i) => box(n, 130, [560, 170, 1450][i], 250 + sin(t * 5 + i * 2) * 110 + i * 130, t * 5 + i));
    craft(800 + sin(t * 9) * 30, lerp(330, 560, inn(s)), lerp(300, 235, s), t * 6.5, t, me.shock, { lean: sin(t * 30) * .15 });
    words(X, t, FALL + .1, CRASH - .1, "Aaaaaaah!", 800, 130, { size: 92, rot: .03 });
  }

  /* ---------- 6. nailed it ---------- */
  function land(t) {
    const s = t - CRASH, sh = exp(-s * 5) * 26; X.save(); X.translate(sin(t * 90) * sh, cos(t * 77) * sh); field(1.12, 0, -20); const GY = 730, tilt = -.05 + sin(s * 16) * .1 * exp(-s * 3);
    // everybody and everything comes down after them, a beat apart
    const down = (at, x, y, draw) => { const q = u(s, at - .32, at), b = s > at ? abs(sin((s - at) * 7.5)) * 50 * exp(-(s - at) * 4.5) : 0; if (q <= 0) return; shade(x, y + 74, 95, .8 * q); draw(x, lerp(-160, y, q * q) - b, (1 - q) * 5); dust(x, y + 70, u(s, at, at + .5), .3); };
    const drops = [[250, 640], [1370, 650], [120, 730], [1500, 740], [395, 745], [1235, 750], [1110, 640]];
    down(.55, 1290, GY - 120, (x, y, r) => put(X, pic("dunny"), 190, x, y - 40, 1, r + .12));
    drops.slice(0, 7).forEach(([x, y], i) => i < rest.length && down(.7 + i * BEAT / 2, x, y - 20, (a, b, r) => star(s > 2.6 ? rest[i].chip : rest[i].shock, 135, a, b - (s > 2.7 ? hop(t + i * .06, 26) : 0), r)));
    shade(800, GY + 60, 330, 1); const cow = (x, y, r) => put(X, pic("cow"), 200, x, y, 1, r);
    const pop = u(s, .75, 1.05), py = lerp(GY - 40, 482, back(pop)) - (s > 1.4 ? hop(t, 26) : 0); if (pop > 0) star(me.chip, 215, 800, py, s > 1.2 ? sin((t - SONG) / BEAT * PI) * .1 : 0);
    craft(800, GY - 75, 275, PI + tilt, t, null); down(1.75, 985, GY - 235, cow);
    const al = u(s, 2.1, 2.7); if (al > 0) { const ax = lerp(-150, 520, out(al)); shade(ax, GY + 76, 85, .7); put(X, pic("alien"), 160, ax, GY - 4 - (al < 1 ? abs(sin(al * 12)) * 40 : hop(t, 14)), 1, al < 1 ? .12 : sin(t * 9) * .05); }
    dust(800, GY + 40, u(s, 0, 1.2), 1.5); X.restore();
    words(X, t, CRASH + 1.05, LEN + 1, "Nailed it!", 800, 150, { size: 116, color: "#8dff5e", rot: -.035, wide: 1200 }); words(X, t, CRASH + 2.75, LEN + 1, "That was Mum’s.", 500, 505, { size: 38, rot: -.03 });
    const c = s - 1.05; if (c > 0) for (let i = 0; i < 80; i++) { const v = 180 + rnd(i + 3) * 170, y = -40 - rnd(i) * 700 + c * v, x = rnd(i + 11) * W + sin(c * 2 + i) * 30; if (y > H || y < -30) continue; X.save(); X.translate(x, y); X.rotate(c * 4 + i); X.fillStyle = ["#b6ff8a", "#ffe15a", "#7fd6ff", "#ff5fb4"][i % 4]; X.fillRect(-9, -5, 18, 10 * abs(cos(c * 5 + i))); X.restore(); }
  }

  return (t) => {
    const k = X.canvas.width / W; X.setTransform(k, 0, 0, k, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = "source-over"; X.save(); X.beginPath(); X.rect(0, 0, W, H); X.clip();
    if (t < CHORUS) steal(t); else if (t < LOOP) boxes(t); else if (t < ROLL) loop(t); else if (t < FALL) roll(t); else if (t < CRASH) fall(t); else land(t);
    // the cuts: a quick sweep of green light
    for (const c of [CHORUS, LOOP, ROLL, FALL]) { const q = u(t, c - .1, c + .16); if (q > 0 && q < 1) { X.fillStyle = `rgba(150,255,170,${.75 * sin(q * PI)})`; X.fillRect(0, 0, W, H); } } const w = u(t, CRASH - .04, CRASH + .3); if (w > 0 && w < 1) { X.fillStyle = `rgba(255,250,220,${1 - w})`; X.fillRect(0, 0, W, H); }
    const f = max(1 - u(t, 0, .35), u(t, LEN - .5, LEN)); if (f > 0) { X.fillStyle = `rgba(10,50,38,${f})`; X.fillRect(0, 0, W, H); } X.restore();
  };
}
