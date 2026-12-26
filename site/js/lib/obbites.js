// The three ways a shark gets whoever falls in the water in Odd One Out; they take turns (Kevin 2026-12-26: "All three, taking turns").
// BITES[kind]({ x, y0, hb, cols, dir }) returns step(t, mid, front): it draws the shark t seconds from the moment they reach the water (the fall starts at
// -1.5) and says where the player's chip, their balloon and the camera are. mid = a canvas behind the swimmers, front = one in front of them.
// Pictures: tools/odd-one-out/bite.py + bitepack.py. s = from the side, f = from the front, l = only its lower jaw; 0 = wide open, 3 = shut.
import { splash, foam, load } from "./overboard.js";

const W = 728, cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), seg = (t, a, b) => cl((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
const out = (k) => 1 - (1 - k) ** 3, inn = (k) => k * k, io = (k) => k * k * (3 - 2 * k), back = (k) => 1 + 2.7 * (k - 1) ** 3 + 1.7 * (k - 1) ** 2;
const rnd = (s) => { const x = Math.sin(s * 91.7 + 3.1) * 43758.5453; return x - Math.floor(x); };
const jawPic = (j) => Math.round(cl(1 - j) * 3); // 1 = wide open, 0 = shut

const pics = {}; let fin = null;
const draw = (c, name, ...box) => { if (pics[name]?.naturalWidth) c.drawImage(pics[name], ...box); };
/** Loads the pictures; called while the start screen is up. */
export const bitesReady = () => Promise.all([
  ...[..."sfl"].flatMap((k) => [0, 1, 2, 3].map(async (i) => { pics[k + i] = await load(`bite-${k}${i}`); })),
  load("fin").then((im) => { // the fin fades out where it meets the water
    if (!im.naturalWidth) return; fin = document.createElement("canvas"); fin.width = 184; fin.height = Math.round(184 * im.naturalHeight / im.naturalWidth);
    const c = fin.getContext("2d"), g = c.createLinearGradient(0, 0, 0, fin.height); c.drawImage(im, 0, 0, fin.width, fin.height); g.addColorStop(0.74, "#000"); g.addColorStop(0.92, "transparent"); c.globalCompositeOperation = "destination-in"; c.fillStyle = g; c.fillRect(0, 0, fin.width, fin.height);
  }),
]);

/** Only what is above the water shows; what is just under it fades. */
function above(c, y, fn) { c.save(); c.beginPath(); c.rect(-400, -800, 2600, y + 800); c.clip(); fn(); c.restore(); }
/** The shark from the front, its mouth at x, y; k = its size (1 = a mouth 130 wide). lip = only the lower jaw. */
function head(c, x, y, k, jaw, r = 0, lip = false) { const s = 0.62 * k; c.save(); c.translate(x, y); c.rotate(r); draw(c, (lip ? "l" : "f") + jawPic(jaw), -350 * s, -268 * s, 700 * s, 910 * s); c.restore(); }
/** The shark from the side with its mouth at x, y, heading along a (0 = straight up, clockwise). d = -1: mirrored. */
function side(c, x, y, k, jaw, a, d) { const s = 1.0 * k; c.save(); c.translate(x, y); c.scale(d, 1); c.rotate(a * d); draw(c, "s" + jawPic(jaw), -322 * s, -132 * s, 600 * s, 900 * s); c.restore(); }
function shadow(c, x, y, r, a) { if (a <= 0) return; c.save(); c.translate(x, y); c.scale(1, 0.2); const g = c.createRadialGradient(0, 0, 0, 0, 0, r); g.addColorStop(0, `rgba(2,22,40,${0.75 * a})`); g.addColorStop(0.6, `rgba(2,26,46,${0.5 * a})`); g.addColorStop(1, "rgba(2,26,46,0)"); c.fillStyle = g; c.beginPath(); c.arc(0, 0, r, 0, 7); c.fill(); c.restore(); }
/** Water pouring off something h tall and w wide that has just come out of the sea at x. */
function pour(c, x, y, w, t, dur, seed) {
  if (t < 0 || t > dur + 0.7) return; c.save(); c.lineCap = "round";
  for (let i = 0; i < 120; i++) { const b = rnd(seed + i) * dur, q = t - b; if (q < 0 || q > 0.75) continue; const sd = rnd(i * 3 + seed) < 0.5 ? -1 : 1, vx = sd * (30 + 170 * rnd(i * 5)), x0 = x + sd * w * (0.35 + 0.2 * rnd(i * 7)), px = x0 + vx * q, py = y - 20 + 190 * rnd(i * 11) - 90 * q + 480 * q * q; if (py > W) continue;
    c.globalAlpha = 0.75 * (1 - q / 0.75); c.strokeStyle = i % 4 ? "#fff" : "#a9e4f0"; c.lineWidth = 1.5 + 4 * rnd(i * 13) ** 2; c.beginPath(); c.moveTo(px, py); c.lineTo(px - vx * 0.03, py - (960 * q - 90) * 0.03); c.stroke(); }
  c.restore();
}
/** Bits of the balloon's cloth, fluttering down. */
function scraps(c, x, y, t, cols, seed) {
  if (t < 0 || t > 2.2) return; c.save();
  for (let i = 0; i < 26; i++) { const a = rnd(seed + i) * 6.28, v = 130 + 320 * rnd(i * 3 + seed), drag = 1 - Math.exp(-3.2 * t), px = x + Math.cos(a) * v * drag * 0.6 + Math.sin(t * 5 + i) * 10, py = y + Math.sin(a) * v * drag * 0.45 - 40 * drag + 120 * t * t * 0.5 + 40 * t; if (py > W) continue;
    c.save(); c.globalAlpha = cl(2.2 - t); c.translate(px, py); c.rotate(i + t * (3 + 5 * rnd(i))); c.scale(1, Math.cos(t * 7 + i * 2)); c.fillStyle = cols[i % cols.length]; const s = 7 + 13 * rnd(i * 7); c.beginPath(); c.moveTo(-s, -s * 0.6); c.lineTo(s * 0.8, -s * 0.8); c.lineTo(s, s * 0.5); c.lineTo(-s * 0.3, s * 0.8); c.closePath(); c.fill(); c.restore(); }
  c.restore();
}
/** Water boiling up: something is going on down there. */
function boil(c, x, t, a, w, seed) { if (a <= 0) return; t += 10; for (let i = 0; i < 46; i++) { const p = (t * (1.3 + rnd(i)) + rnd(i * 3 + seed)) % 1, px = x + (rnd(i * 7 + Math.floor(t * (1.3 + rnd(i)) + rnd(i * 3 + seed)) * 13) - 0.5) * w * 2, r = (6 + 17 * rnd(i * 5)) * Math.sin(p * 3.14); c.globalAlpha = a * 0.7 * (1 - p * 0.6); c.fillStyle = i % 3 ? "#f3fdff" : "#bfeef6"; c.beginPath(); c.ellipse(px, W + 4 - r * 0.7 + 10 * (rnd(i * 17) - 0.3), r, r * 0.8, 0, 0, 7); c.fill(); } c.globalAlpha = 1; }
/** A comic word in the poster lettering. */
function word(c, s, x, y, t, dur, r = -0.1, size = 92) {
  if (t < 0 || t > dur) return; const k = back(seg(t, 0, 0.16)) * (1 + 0.03 * Math.sin(t * 30) * cl(0.4 - t)); c.save(); c.globalAlpha = cl((dur - t) / 0.2); c.font = `700 ${size}px "Josefin Sans"`; c.translate(Math.min(x, 1585 - c.measureText(s).width / 2 - size * 0.12), y); c.rotate(r); c.scale(k, k); c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
  c.shadowColor = "rgba(4,24,44,.5)"; c.shadowBlur = 14; c.shadowOffsetY = 6; c.lineWidth = size * 0.24; c.strokeStyle = "#0a2f52"; c.strokeText(s, 0, 0); c.shadowColor = "transparent"; const g = c.createLinearGradient(0, -size / 2, 0, size / 2); g.addColorStop(0.1, "#fff6d8"); g.addColorStop(0.8, "#ffb52e"); c.fillStyle = g; c.fillText(s, 0, 0); c.restore();
}
const shakeAt = (t, t0, a, d) => (t < t0 || t > t0 + d ? 0 : a * (1 - (t - t0) / d) ** 2 * Math.sin((t - t0) * 70));
/** Up out of the water and back in: where a thing thrown at t0 with a peak h is, tt seconds long. */
const toss = (t, t0, tt, h, y = W) => { const k = seg(t, t0, t0 + tt); return y - 4 * h * k * (1 - k); };
const bob = (t) => 5 * Math.sin(t * 2.4);
const SEAT = 0.216; // how far the player sits above the bottom of the basket, for a balloon 1 tall
/** The balloon coming down: from y0 to y1 (the basket's foot) between -1.5 and tc. */
const fall = (t, y0, y1, tc) => mix(y0, y1, inn(seg(t, -1.5, tc)));

/** 1. Swallowed whole: it comes straight up underneath, takes the lot, and spits the player out. */
function swallow({ x, y0, hb, cols }) {
  const TC = -0.2, Y0 = W - 84, Y = W - 215, SNAP = 0.12, FOOT = hb * SEAT;
  return (t, m, f) => {
    const my = t < TC ? mix(W + 260, Y0, out(seg(t, -0.6, TC)) * 0.75 + 0.25 * seg(t, -0.6, TC)) : t < 0.45 ? mix(Y0, Y, out(seg(t, TC, 0.3))) + 4 * Math.sin(t * 30) * cl(0.5 - t) : mix(Y, W + 420, inn(seg(t, 0.45, 1.08))), jaw = t < TC ? cl(seg(t, -0.62, -0.35) + 0.2) : 1 - seg(t, SNAP - 0.09, SNAP), rr = 0.05 * Math.sin((t + 0.6) * 5) + shakeAt(t, SNAP, 0.06, 0.4);
    shadow(m, x, W + 14, 60 + 150 * seg(t, -1.5, -0.6), seg(t, -1.4, -0.7) * (1 - seg(t, 0.9, 1.5)));
    boil(m, x, t, 0.8 * seg(t, -1.0, -0.6) * (1 - seg(t, -0.4, 0)), 70, 5);
    const on = t > -0.62 && t < 1.1;
    if (on) above(m, W + 8, () => head(m, x, my, 1.12, jaw, rr));
    if (on) above(f, W + 8, () => head(f, x, my, 1.12, jaw, rr, true));
    if (on) foam(f, x, W + 6, 105, 1.7, 3 + Math.floor(t * 12), 0.9);
    scraps(f, x, Y - 110, t - SNAP, cols, 4);
    splash(f, x - 40, W, t + 0.5, 1.0, 11); splash(f, x + 50, W, t + 0.44, 1.05, 57); pour(f, x, my + 150, 150, t + 0.45, 0.9, 8);
    splash(f, x, W, t - 0.86, 1.25, 91); foam(f, x, W + 2, 70 + 90 * seg(t, 0.9, 2), 1.5, 9, seg(t, 0.8, 1) * (1 - seg(t, 1.6, 2.3)));
    boil(f, x, t, seg(t, 1.45, 1.7) * (1 - seg(t, 2.0, 2.2)), 46, 2);
    splash(f, x, W, t - 2.0, 0.6, 33); splash(f, x, W, t - 2.86, 0.5, 71);
    word(f, "CHOMP!", x - 10, Y - 160, t - SNAP, 1.0);
    const foot = fall(t, y0, Y0 + FOOT, TC), caught = t >= TC, P = {};
    P.air = { y: caught ? my + FOOT : foot, o: 1 - seg(t, SNAP - 0.03, SNAP + 0.03), s: 1 + 0.12 * seg(t, TC, SNAP), rider: !caught };
    if (caught && t < SNAP + 0.03) P.chip = { y: my + 6 * seg(t, TC, SNAP), s: 0.78, r: 8 * Math.sin(t * 40) };
    else if (t > 2.0) P.chip = t < 2.86 ? { y: toss(t, 2.0, 0.86, 215, W - 2), s: 1, r: 540 * seg(t, 2.0, 2.86) } : { y: W + bob(t) + 26 * Math.exp(-(t - 2.86) * 5) * Math.cos((t - 2.86) * 12), s: 1, r: 6 * Math.sin(t * 1.7), sea: 1 };
    P.shake = shakeAt(t, SNAP, 13, 0.45) + shakeAt(t, 0.88, 7, 0.35); return P;
  };
}

/** 2. Snatched out of the air: a leap right across, the player goes with it, and comes back with a bite missing. */
function snatch({ x, y0, hb, dir }) {
  const A = -1.0, B = 0.42, KC = 0.76, TC = A + KC * (B - A), Y = W - 372, R = 340, YC = W - 88, FOOT = hb * SEAT;
  return (t, m, f) => {
    const k = (t - A) / (B - A), px = (q) => x + dir * R * (q - KC) * 2, top = 0.44, py = (q) => Y + (YC - Y) * ((q - top) / (KC - top)) ** 2, on = k > 0 && k < 1.55;
    const X = px(k), Yy = py(k), a = Math.atan2(px(k + 0.01) - px(k - 0.01), -(py(k + 0.01) - py(k - 0.01))), jaw = t < TC ? cl(seg(t, A, A + 0.25) * 1.1) : 0.42 + 0.2 * Math.max(0, Math.sin((t - TC) * 26)) * cl(1 - (t - TC) * 2.2), wag = t > TC ? 0.09 * Math.sin((t - TC) * 24) * cl(1 - (t - TC) * 1.8) : 0;
    const xi = px(0.06), xo = px(1.0);
    shadow(m, mix(xi - dir * 260, xi, seg(t, -1.9, A)), W + 14, 130, seg(t, -1.8, -1.2) * (1 - seg(t, A, A + 0.3)));
    const caught = t >= TC, P = {};
    if (on) above(caught ? f : m, W + 8, () => side(caught ? f : m, X, Yy, 0.86, jaw, a + wag, dir));
    splash(f, xi, W, t - A - 0.02, 1.1, 17); splash(f, xi + dir * 60, W, t - A - 0.12, 0.8, 61); foam(f, xi, W + 4, 70 + 70 * seg(t, A, 0.4), 1.5, 6, seg(t, A, A + 0.1) * (1 - seg(t, 0, 0.8)));
    if (on) pour(f, X - dir * 120, Yy + 60, 190, t - A - 0.1, 0.75, 21);
    splash(f, xo, W, t - B + 0.1, 1.1, 29); splash(f, xo - dir * 90, W, t - B - 0.12, 1.0, 83); foam(f, xo - dir * 30, W + 4, 70 + 90 * seg(t, B, 1.8), 1.6, 12, seg(t, B - 0.1, B) * (1 - seg(t, 1.3, 2)));
    word(f, "GOTCHA!", x + dir * 20, W - 270, t - TC, 1.0, -0.08, 84);
    const foot = t < TC ? fall(t, y0, YC + FOOT, TC) : mix(YC + FOOT, W + 40, inn(seg(t, TC, 1.05))); splash(f, x, W, t - 0.86, 0.6, 45);
    P.air = { y: foot, o: 1 - seg(t, 1.0, 1.4), s: 1, r: 24 * dir * io(seg(t, TC, 1.1)), dx: 40 * dir * seg(t, TC, 1.1), rider: !caught, water: foot > W };
    if (caught && t < B + 0.02) P.chip = { x: X + 14 * Math.sin(a), y: Yy - 14 * Math.cos(a), s: 0.82, r: (a + wag) * 57 * 0.5, behind: true };
    const T0 = 1.75; boil(f, x, t, seg(t, 1.4, 1.65) * (1 - seg(t, 1.9, 2.1)), 40, 2); splash(f, x, W, t - T0, 0.5, 38); splash(f, x, W, t - T0 - 0.62, 0.36, 75);
    if (t > T0) P.chip = t < T0 + 0.62 ? { y: toss(t, T0, 0.62, 95, W - 2), s: 1, r: -360 * seg(t, T0, T0 + 0.62), bitten: 1 } : { y: W + bob(t) + 20 * Math.exp(-(t - T0 - 0.62) * 5) * Math.cos((t - T0 - 0.62) * 12), s: 1, r: 6 * Math.sin(t * 1.7), bitten: 1, sea: 1 };
    P.shake = shakeAt(t, TC, 8, 0.35) + shakeAt(t, B - 0.05, 9, 0.4); return P;
  };
}

/** 3. Dragged under: they splash down safely, the fins close in, one tug, two tugs, gone. Then the shark burps them back up. */
function drag({ x, y0 }) {
  const G = 2.55, L = G + 0.62;
  return (t, m, f) => {
    const P = {}, foot = t < 0 ? fall(t, y0, W + 20, 0) : W + 20 + 60 * seg(t, 0, 0.8);
    P.air = { y: foot, o: 1 - io(seg(t, 0.12, 0.6)), s: 1, r: 34 * io(seg(t, 0, 0.8)), dx: 30 * t * (t > 0), rider: t < 0.12, water: true }; splash(f, x, W, t, 0.75, 77);
    // the fins: round and round, closer and faster
    const fo = seg(t, 0.15, 0.5) * (1 - seg(t, 1.72, 1.86)); const fins = [0, 1, 2].map((i) => { const a = 3.1 * t + 1.1 * t * t + i * 2.094, r = mix(330, 74, io(seg(t, 0.15, 1.65))); return { x: x + Math.cos(a) * r, y: W - 4 + Math.sin(a) * r * 0.17, d: Math.sin(a) > 0 ? -1 : 1, front: Math.sin(a) > 0, s: 0.72 + 0.12 * Math.sin(a) }; });
    if (fo > 0) fins.forEach((q, i) => { if (fin) { const c = q.front ? f : m, s = q.s; c.save(); c.globalAlpha = fo; c.translate(q.x, q.y); c.scale(s * q.d, s); c.drawImage(fin, -46, -72, 92, 92 * fin.height / fin.width); c.restore(); } for (let j = 0; j < 9; j++) { const c = q.front ? f : m, s = 5 + 9 * rnd(j + i * 9); c.globalAlpha = 0.5 * fo * (1 - j / 9); c.fillStyle = "#fff"; c.beginPath(); c.ellipse(q.x - q.d * (8 + j * 11), q.y + 2 * Math.sin(t * 9 + j), s * 1.6, s * 0.35, 0, 0, 7); c.fill(); c.globalAlpha = 1; } });
    shadow(m, x, W + 14, 150, seg(t, 0.9, 1.5) * (1 - seg(t, 3.4, 4)));
    const tug = (t0, d, dur) => (t > t0 && t < t0 + dur ? d * Math.sin(Math.PI * ((t - t0) / dur) ** 0.45) : 0), dip = tug(1.05, 26, 0.36) + tug(1.42, 44, 0.32) + 130 * inn(seg(t, 1.8, 1.96));
    splash(f, x, W, t - 1.07, 0.32, 5); splash(f, x, W, t - 1.44, 0.42, 15); splash(f, x, W, t - 1.86, 0.8, 25);
    boil(f, x, t, seg(t, 1.88, 2.0) * (1 - seg(t, G - 0.05, G + 0.1)), 40 + 50 * seg(t, 1.9, G), 7); word(f, "GULP!", x, W - 150, t - 1.95, 0.75, -0.08, 80);
    // up it comes, and out they go
    const my = t < G + 1.0 ? mix(W + 300, W - 175, back(seg(t, G - 0.08, G + 0.34))) : mix(W - 175, W + 400, inn(seg(t, G + 1.0, G + 1.6))), jaw = seg(t, G + 0.52, L) * (1 - seg(t, G + 0.98, G + 1.15)), puff = Math.sin(seg(t, G + 0.3, L) * Math.PI), on = t > G - 0.1 && t < G + 1.6;
    if (on) { above(m, W + 8, () => head(m, x, my, 1.1 * (1 + 0.05 * puff), jaw, 0.03 * Math.sin(t * 40) * puff)); foam(f, x, W + 6, 105, 1.6, 3 + Math.floor(t * 12), 0.9); splash(f, x - 40, W, t - G, 0.8, 19); splash(f, x + 45, W, t - G - 0.05, 0.8, 63); splash(f, x, W, t - G - 1.4, 0.9, 27); }
    if (t > L - 0.04 && t < L + 1) { const q = t - L; splash(f, x, my + 20, q + 0.05, 0.62, 41); }
    if (on && t > L - 0.02 && t < L + 0.25) above(f, W + 8, () => head(f, x, my, 1.1, jaw, 0, true));
    word(f, "BURP!", x > 1300 ? x - 128 : x + 128, W - 290, t - L, 0.95, 0.1, 84);
    const D = L + 1.05; splash(f, x, W, t - D, 0.6, 88);
    if (t < 0.12) P.chip = null; else if (t < 2) P.chip = { y: W + bob(t) + dip + 30 * (1 - out(seg(t, 0.12, 0.5))), s: 1, r: 6 * Math.sin(t * 1.7) + (t > 1 ? 9 * Math.sin(t * 34) * cl(dip / 30) : 0), sea: 1 };
    else if (t > L - 0.02) P.chip = t < D ? { y: mix(my, W, seg(t, L, D)) - 4 * 250 * seg(t, L, D) * (1 - seg(t, L, D)), s: mix(0.75, 1, seg(t, L, L + 0.2)), r: 720 * seg(t, L, D) } : { y: W + bob(t) + 26 * Math.exp(-(t - D) * 5) * Math.cos((t - D) * 12), s: 1, r: 6 * Math.sin(t * 1.7), sea: 1 };
    P.shake = shakeAt(t, 1.86, 7, 0.35) + shakeAt(t, L, 11, 0.45); return P;
  };
}
export const BITES = { swallow, snatch, drag };
/** When the player is back up and bobbing about, in seconds from reaching the water. */
export const BITE_END = { swallow: 3.4, snatch: 2.9, drag: 4.7 };
