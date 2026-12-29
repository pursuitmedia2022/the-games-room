// What the middle of Final Reel's board does while the die rolls. Kevin 2026-12-30: "Cycle the 1,2 and 4 effects for the dice" (Sunburst, Opening Fans,
// Kaleidoscope) "Make a few more like 1-2". Each pattern is drawn on a canvas over the middle of the board for END seconds and then taken away; the die
// (lib/reelstage.js) lands on LAND. Pictures: rollbase.webp = the middle without its star, rolldancers.webp = the six dancers that stand on top.
import { NY } from "./reelboard.js";
const PI = Math.PI, TAU = PI * 2, R = 320, RIM = 319; export const LAND = 1.5, END = 2.3;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), ez = (v) => { v = cl(v); return v * v * (3 - 2 * v); }, out = (v) => 1 - (1 - cl(v)) ** 3, back = (v) => { v = cl(v) - 1; return 1 + 2.4 * v ** 3 + 1.4 * v * v; };
const seg = (t, a, b) => cl((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k, at = (r, a) => [r * Math.sin(a), -r * Math.cos(a)];
const JEWELS = ["#f2a90c", "#d81433", "#1c5fe0", "#8a35d6", "#0c9c60", "#ee6a12"], EDGE = "#d9a850", DARK = "#0a2a23", GREEN = "#14574a", LEAF = "#1f7d61", CREAM = "#fff0be";
let x, gold;
const path = (p) => { x.beginPath(); p.forEach((q, i) => (i ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.closePath(); };
const poly = (p, f, al = 1) => { x.globalAlpha = al; path(p); x.fillStyle = f; x.fill(); x.globalAlpha = 1; };
const lined = (f, w = 2, c = EDGE) => { x.fillStyle = f; x.fill(); x.lineWidth = w; x.strokeStyle = c; x.stroke(); };
const ray = (a, r0, r1, w, f, al) => poly([at(r0, a - w / r0), at(r1, a), at(r0, a + w / r0)], f, al);
const ring = (r, w, c, al = 1) => { if (r <= 0) return; x.globalAlpha = al; x.beginPath(); x.arc(0, 0, r, 0, TAU); x.lineWidth = w; x.strokeStyle = c; x.stroke(); x.globalAlpha = 1; };
/** The star that is painted on the board, so that a pattern can start and end as it. */
const star = (rot = 0, gl = 1, gs = 1) => { for (let i = 1; i < 24; i += 2) ray(i * PI / 12 + rot, 48, 48 + 64 * gs, 6.5, "#2a8a6b"); for (let i = 0; i < 24; i += 2) ray(i * PI / 12 + rot, 48, 48 + 102 * gl, 6.5, gold); };
const flash = (t) => { const f = seg(t, LAND - .06, LAND + .5); if (f > 0 && f < 1) ring(55 + f * 265, 12 * (1 - f), "#fff3c9", 1 - f); };
const open = (t, a, b = 0) => back(seg(t, a, a + .34)) * (1 - ez(seg(t, LAND - .1 + b, LAND + .24 + b))), busy = (t) => Math.sin(PI * seg(t, 0, LAND + .35));

const DRAW = {
  // the star turns and throws its rays right out to the rim, in waves
  sunburst(t) {
    const turn = ez(seg(t, 0, LAND)) * PI, o = Math.sin(PI * seg(t, 0, LAND + .35) ** .8);
    for (let i = 0; i < 48; i++) { const w = .5 + .5 * Math.sin(t * 9 - (i % 4) * 1.6); ray(i * TAU / 48 - turn * .6, 48, mix(70, 316, o * (i % 4 === 0 ? 1 : i % 2 ? .62 + .2 * w : .8 + .2 * w)), i % 2 ? 5 : 8, i % 4 === 0 ? gold : i % 2 ? "#1d6a55" : "#b98a3c", i % 2 ? .9 * o : o); }
    star(turn, 1 + o * .45, 1 + o); for (let k = 0; k < 3; k++) { const q = seg(t, .12 + k * .36, .95 + k * .36); if (q > 0 && q < 1) ring(60 + q * 262, 7 * (1 - q) + 1, "#ffe6a4", 1 - q); } flash(t);
  },
  // rings of little fans open one after another, then fold away
  fans(t) {
    for (let k = 6; k >= 0; k--) { const r = 78 + k * 40, o = back(seg(t, .08 + k * .09, .4 + k * .09)) * (1 - ez(seg(t, LAND - .12 + (6 - k) * .06, LAND + .22 + (6 - k) * .06))); if (o <= .01) continue; const lit = Math.sin(t * 8 - k * 1.1) > .5;
      for (let i = 0; i < 16; i++) { const a = (i + (k % 2) / 2) * TAU / 16 + Math.sin(t * 2) * .05, q = r * Math.sin(PI / 16) * 1.03 * o; x.save(); x.translate(...at(r - 6, a)); x.rotate(a);
        [[1, k % 2 ? "#0f4236" : GREEN], [.7, DARK], [.42, k % 2 ? LEAF : "#c08d3b"]].forEach(([m, c]) => { x.beginPath(); x.arc(0, 0, q * m, PI, TAU); x.closePath(); lined(c, m === 1 ? 2.6 : 1.5, lit ? CREAM : EDGE); }); x.restore(); } }
    star(0, 1 - .5 * Math.sin(PI * seg(t, 0, LAND)), 1);
  },
  // jewel coloured shapes fold in and out
  kaleidoscope(t) {
    const o = out(seg(t, 0, .35)) * (1 - ez(seg(t, LAND - .05, LAND + .45))), q = t * 2.1, turn = ez(seg(t, 0, LAND)) * PI / 6;
    if (o > .01) for (let i = 0; i < 12; i++) {
      x.save(); x.rotate(i * TAU / 12 + turn); if (i % 2) x.scale(-1, 1); x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, 318 * o, -PI / 2 - PI / 12 - .004, -PI / 2 + PI / 12 + .004); x.closePath(); x.clip(); poly([[-90, 0], [90, 0], [90, -330], [-90, -330]], "#0c3129", .9);
      for (let j = 0; j < 7; j++) { const w = 20 + 14 * Math.sin(q * 1.7 + j), b = 30 + 12 * Math.cos(q + j * 2); x.save(); x.translate(36 * Math.sin(q * 1.2 + j * 1.9), -70 - (j * 47 + q * 62) % 260); x.rotate(q * .8 + j);
        poly([[0, -b], [w, 0], [0, b], [-w, 0]], JEWELS[j % 6], .92); poly([[0, -b], [w, 0], [0, 0]], "#fff", .28); path([[0, -b], [w, 0], [0, b], [-w, 0]]); x.lineWidth = 2.5; x.strokeStyle = "#f3cf83"; x.stroke(); x.restore(); }
      x.restore(); }
    for (let i = 0; i < 12; i++) { const a = (i + .5) * TAU / 12 + turn; x.globalAlpha = .8 * o; x.lineWidth = 2; x.strokeStyle = "#e3b660"; x.beginPath(); x.moveTo(...at(50, a)); x.lineTo(...at(mix(50, 318, o), a)); x.stroke(); } x.globalAlpha = 1; star(turn);
  },
  // a peacock's tail opens from the top round both ways, in three rows
  peacock(t) {
    const rows = [[22, 306, 45, .1], [22, 228, 34, .24], [16, 158, 29, .38]];
    rows.forEach(([n, r, w, t0], k) => { const side = []; for (let i = 0; i < n; i++) { let a = (i + (k % 2) / 2) * TAU / n; if (a > PI) a -= TAU; side.push(a); } side.sort((a, b) => Math.abs(b) - Math.abs(a));
      for (const a of side) { const d = Math.abs(a) / PI, o = open(t, t0 + d * .4, (1 - d) * .1 - .12 + k * .05); if (o <= .02) continue; const l = r * o, s = w * o, lit = Math.sin(t * 7 - d * 5 - k) > .55;
        x.save(); x.rotate(a * mix(.55, 1, cl(o)) + Math.sin(t * 3 + a) * .015); x.beginPath(); x.moveTo(0, -40); x.quadraticCurveTo(-s * .5, -l * .6, -s, -l + s * 1.2); x.bezierCurveTo(-s, -l + s * .2, -s * .4, -l, 0, -l - s * .1); x.bezierCurveTo(s * .4, -l, s, -l + s * .2, s, -l + s * 1.2); x.quadraticCurveTo(s * .5, -l * .6, 0, -40); lined(["#0f4236", GREEN, "#0f4236"][k], 2.6, lit ? CREAM : EDGE);
        [[.72, "#c08d3b"], [.52, k === 1 ? "#1b4fae" : "#5b2a94"], [.27, "#ffe6a4"]].forEach(([m, c]) => { x.beginPath(); x.ellipse(0, -l + s * 1.05, s * m, s * m * 1.12, 0, 0, TAU); lined(c, 1.5); }); x.beginPath(); x.moveTo(0, -60 * o); x.lineTo(0, -l + s * 1.9); x.lineWidth = 2; x.strokeStyle = EDGE; x.stroke(); x.restore(); } });
    star(0, 1 - .3 * busy(t), 1);
  },
  // the skyline goes up all the way round, row in front of row
  skyline(t) {
    const turn = ez(seg(t, 0, LAND)) * TAU / 24, rows = [[24, 310, 36, "#0f4236", "#0a2a23", .06], [24, 246, 28, "#c08d3b", "#7a5520", .22], [24, 182, 21, GREEN, DARK, .38], [12, 132, 24, "#ecd9a6", "#c08d3b", .52]];
    rows.forEach(([n, r, w, c, dark, t0], k) => { for (let i = 0; i < n; i++) { const o = open(t, t0 + ((i * 7) % n) / n * .3, (3 - k) * .04 - .06); if (o <= .02) continue; const top = 48 + (r - 48) * o * (i % 2 ? .86 : 1), b = Math.max(48, r * .45), g = (m) => -mix(b, top, m);
      x.save(); x.rotate((i + (k % 2) / 2) * TAU / n + (k % 2 ? -turn : turn)); if (top > b) { path([[-w * .8, g(0)], [-w, g(.45)], [-w * .72, g(.45)], [-w * .72, g(.66)], [-w * .44, g(.66)], [-w * .44, g(.82)], [-w * .17, g(.82)], [0, g(1)], [w * .17, g(.82)], [w * .44, g(.82)], [w * .44, g(.66)], [w * .72, g(.66)], [w * .72, g(.45)], [w, g(.45)], [w * .8, g(0)]]); lined(c, 2.2, Math.sin(t * 8 + i * 2.4 + k) > .7 ? CREAM : EDGE);
        x.fillStyle = dark; for (const s of [-.42, 0, .42]) x.fillRect(w * s - w * .08, g(s ? .6 : .76), w * .16, (top - b) * (s ? .55 : .7)); } x.restore(); } });
    star(-turn * 2, 1 - .35 * busy(t), 1);
  },
  // zigzag rings push each other out from the die, turning against each other
  zigzags(t) {
    const cols = ["#0f4236", "#c08d3b", DARK, LEAF, "#ecd9a6", "#0f4236", "#c08d3b", DARK, GREEN];
    for (let k = 8; k >= 0; k--) { const o = open(t, .06 + (8 - k) * .015 + k * .05, (8 - k) * .035 - .14); if (o <= .02) continue; const r = (72 + k * 31) * o + 5 * Math.sin(t * 9 - k * .9), d = 15 + k * 1.6, a0 = (k % 2 ? -1 : 1) * ez(seg(t, 0, LAND)) * TAU / 12, p = [];
      for (let i = 0; i < 48; i++) p.push(at(Math.max(4, r + (i % 2 ? -d : d) * o), i * TAU / 48 + a0)); x.lineJoin = "miter"; path(p); lined(cols[k], 2.6, Math.sin(t * 8 - k * 1.1) > .5 ? CREAM : EDGE); }
    star(0, 1 - .4 * busy(t), 1 - .3 * busy(t));
  },
  // curved blades swing open like the shutter of a camera
  pinwheel(t) {
    const spin = ez(seg(t, 0, LAND)) * PI; [[16, 318, .06, 1.15, 0], [16, 214, .24, -1.05, 1]].forEach(([n, r, t0, bend, k]) => {
      for (let i = 0; i < n; i++) { const o = open(t, t0 + (i % 4) * .05, k ? -.08 : .02); if (o <= .02) continue; const l = r * o, tw = bend * mix(1.7, 1, cl(o)), w = TAU / n, side = (off, m = 1) => { const q = []; for (let j = 0; j <= 14; j++) { const f = j / 14; q.push(at(44 + (l * m - 44) * f, off * f ** .8 + tw * f * f)); } return q; };
        x.save(); x.rotate(i * w + (k ? -spin : spin) * .75); const lit = Math.sin(t * 8 - i * .8) > .5; path([...side(-w * .5), at(l * 1.0, tw), ...side(w * .5, .93).reverse()]); lined(i % 2 ? (k ? "#c08d3b" : GREEN) : k ? "#0f4236" : "#b98a3c", 2.4, lit ? CREAM : EDGE);
        path([...side(-w * .3, .9), ...side(w * .12, .84).reverse()]); x.fillStyle = i % 2 ? (k ? "#8a6326" : DARK) : k ? LEAF : "#e9cf8c"; x.fill(); x.restore(); } });
    star(spin, 1 - .3 * busy(t), 1); flash(t);
  },
};
// What the middle does after an answer (shown to Kevin 2026-12-30, picks pending): three for right, three for wrong. Same clock as the rolls.
const RED = "#8e1f3a", PLUM = "#4a1f45", fade = (t) => 1 - ez(seg(t, END - .45, END)), dim = (al) => { x.globalAlpha = al; x.fillStyle = "#06120f"; x.fillRect(-R, -R, R * 2, R * 2); x.globalAlpha = 1; };
const spark = (px, py, r, al) => { if (al <= 0 || r <= 0) return; x.save(); x.translate(px, py); x.globalAlpha = al; x.beginPath(); x.moveTo(0, -r); x.quadraticCurveTo(r * .12, -r * .12, r, 0); x.quadraticCurveTo(r * .12, r * .12, 0, r); x.quadraticCurveTo(-r * .12, r * .12, -r, 0); x.quadraticCurveTo(-r * .12, -r * .12, 0, -r); x.fillStyle = "#fff3c9"; x.fill(); x.restore(); };
Object.assign(DRAW, {
  // RIGHT 1, Encore: every ray goes gold and cream, rings roll out, stars twinkle
  encore(t) { const o = out(seg(t, 0, .45)) * fade(t), turn = t * .5;
    for (let i = 0; i < 36; i++) { const w = .5 + .5 * Math.sin(t * 7 - (i % 3) * 2.1); ray(i * TAU / 36 + turn, 48, mix(60, 318, o * (i % 3 === 0 ? 1 : .7 + .25 * w)), i % 3 === 0 ? 13 : 8, i % 3 === 0 ? gold : i % 3 === 1 ? "#f6e6b4" : "#c79a45", o * (i % 3 ? .85 : 1)); }
    for (let k = 0; k < 4; k++) { const q = seg(t, .1 + k * .4, .9 + k * .4); if (q > 0 && q < 1) ring(60 + q * 262, 8 * (1 - q) + 1, "#fff3c9", 1 - q); }
    for (let i = 0; i < 14; i++) { const a = i * 2.4, r = 110 + (i * 53) % 190, tw = Math.sin(t * 5 + i * 1.7); spark(...at(r, a + t * .2), 16 + 9 * tw, o * (.5 + .5 * tw)); } },
  // RIGHT 2, Confetti: gold fans open and jewels fly out of the middle
  confetti(t) { const f = fade(t);
    for (let k = 2; k >= 0; k--) { const r = 120 + k * 78, o = back(seg(t, .05 + k * .1, .4 + k * .1)) * f; if (o <= .01) continue; for (let i = 0; i < 12; i++) { const a = (i + (k % 2) / 2) * TAU / 12, q = r * Math.sin(PI / 12) * 1.03 * o; x.save(); x.translate(...at(r - 6, a)); x.rotate(a);
      [[1, "#c08d3b"], [.7, "#f6e6b4"], [.42, "#e3b660"]].forEach(([m, c]) => { x.beginPath(); x.arc(0, 0, q * m, PI, TAU); x.closePath(); lined(c, m === 1 ? 2.6 : 1.5, "#fff0be"); }); x.restore(); } }
    for (let i = 0; i < 40; i++) { const q = seg(t, .15 + (i % 8) * .07, 1.5 + (i % 8) * .07); if (q <= 0 || q >= 1) continue; const a = i * 2.399 + q * .8, r = 50 + out(q) * (150 + (i * 37) % 160), w = 9 + (i % 3) * 3; x.save(); x.translate(...at(r, a)); x.translate(0, q * q * 70); x.rotate(q * 9 + i);
      poly([[0, -w * 1.5], [w, 0], [0, w * 1.5], [-w, 0]], JEWELS[i % 6], 1 - q * q); poly([[0, -w * 1.5], [w, 0], [0, 0]], "#fff", .35 * (1 - q)); x.restore(); } },
  // RIGHT 3, Opening night: searchlights sweep over a gold skyline
  spotlights(t) { const o = out(seg(t, 0, .5)) * fade(t);
    for (const [a0, sp, ph] of [[-.9, 1.9, 0], [.9, -1.6, 1.3], [0, 1.3, 2.6]]) { const a = a0 + Math.sin(t * sp + ph) * .55, g = x.createLinearGradient(0, 0, ...at(318, a)); g.addColorStop(0, "rgba(255,243,201,.85)"); g.addColorStop(1, "rgba(255,243,201,.08)"); poly([at(40, a - .3), at(330, a - .19), at(330, a + .19), at(40, a + .3)], g, o); }
    for (let i = 0; i < 24; i++) { const up = back(seg(t, .1 + ((i * 7) % 24) / 24 * .4, .5 + ((i * 7) % 24) / 24 * .4)) * fade(t); if (up <= .02) continue; const w = 30, top = 48 + (i % 2 ? 150 : 205) * up * (i % 3 ? 1 : .8), b = 150 > top ? top : 150, g = (m) => -mix(Math.min(top, 60), top, m); x.save(); x.rotate(i * TAU / 24);
      path([[-w * .8, g(0)], [-w, g(.45)], [-w * .72, g(.45)], [-w * .72, g(.66)], [-w * .44, g(.66)], [-w * .44, g(.82)], [-w * .17, g(.82)], [0, g(1)], [w * .17, g(.82)], [w * .44, g(.82)], [w * .44, g(.66)], [w * .72, g(.66)], [w * .72, g(.45)], [w, g(.45)], [w * .8, g(0)]]); lined(i % 2 ? "#c08d3b" : "#ecd9a6", 2.2, Math.sin(t * 8 + i * 2.4) > .6 ? "#fff" : EDGE); x.restore(); }
    for (let i = 0; i < 8; i++) spark(...at(280, i * TAU / 8 + .4), 14 + 8 * Math.sin(t * 6 + i * 2), o * (.5 + .5 * Math.sin(t * 6 + i * 2))); },
  // WRONG 1, Lights out: the star folds shut and the middle goes dark
  lightsout(t) { const d = ez(seg(t, .1, .9)) * fade(t), sh = 1 - .8 * ez(seg(t, 0, .7)) * fade(t); dim(.82 * d); star(Math.sin(t * 30) * .03 * (1 - seg(t, 0, .6)), sh, sh);
    for (let k = 0; k < 2; k++) { const q = seg(t, .1 + k * .25, .9 + k * .25); if (q > 0 && q < 1) ring(318 - q * 250, 6 * (1 - q) + 1, RED, (1 - q) * .9); }
    const p = []; for (let i = 0; i < 40; i++) p.push(at(300 + (i % 2 ? -12 : 12), i * TAU / 40)); x.lineJoin = "miter"; path(p); x.globalAlpha = d; x.lineWidth = 9; x.strokeStyle = "#c3122c"; x.stroke(); x.globalAlpha = 1; },
  // WRONG 2, Storm: dark clouds close in from the rim, rain and a flash
  storm(t) { const f = fade(t); dim(.4 * ez(seg(t, 0, .6)) * f);
    for (let i = 0; i < 46; i++) { const q = (t * 1.5 + i * .37) % 1, px = -300 + (i * 131) % 600, py = -300 + q * 600; x.globalAlpha = .5 * f * seg(t, .3, .7); x.strokeStyle = "#cfe0da"; x.lineWidth = 2; x.beginPath(); x.moveTo(px, py); x.lineTo(px - 10, py + 34); x.stroke(); } x.globalAlpha = 1;
    for (let k = 0; k < 3; k++) { const r = 312 - k * 52, o = back(seg(t, .05 + k * .12, .45 + k * .12)) * f; if (o <= .01) continue; for (let i = 0; i < 14; i++) { const a = (i + (k % 2) / 2) * TAU / 14 + Math.sin(t * 1.5 + k) * .04, q = r * Math.sin(PI / 14) * 1.25 * o; x.save(); x.translate(...at(r + 30 * (1 - o), a)); x.rotate(a + PI);
      [[1, ["#1c2b33", "#27313f", "#333a4a"][k]], [.66, "#101c22"], [.36, PLUM]].forEach(([m, c]) => { x.beginPath(); x.arc(0, 0, q * m, PI, TAU); x.closePath(); lined(c, m === 1 ? 2.4 : 1.4, "#8d7a4f"); }); x.restore(); } }
    for (const [t0, a] of [[.75, .7], [1.25, -2.1]]) { const q = seg(t, t0, t0 + .28); if (q <= 0 || q >= 1) continue; x.save(); x.rotate(a); path([[-8, -170], [22, -170], [6, -118], [30, -118], [-14, -50], [-2, -100], [-24, -100]]); x.globalAlpha = 1 - q; lined("#fff3c9", 2, "#fff"); x.restore(); dim(-0); x.globalAlpha = .18 * (1 - q); x.fillStyle = "#fff"; x.fillRect(-R, -R, R * 2, R * 2); x.globalAlpha = 1; } },
  // WRONG 3, Shattered: the middle cracks like a mirror and the pieces drop
  shatter(t) { const f = fade(t), c = ez(seg(t, 0, .25)), fall = seg(t, .55, 1.9); dim(.35 * c * f);
    for (let i = 0; i < 14; i++) { const a = i * TAU / 14 + (i % 2) * .09, p = [[0, 0]]; for (let j = 1; j <= 6; j++) p.push(at(52 * j * c, a + ((i * 7 + j * 13) % 5 - 2) * .035)); x.globalAlpha = f; x.lineWidth = 3; x.strokeStyle = "#fff3c9"; x.beginPath(); p.forEach((q, j) => (j ? x.lineTo(q[0], q[1]) : x.moveTo(q[0], q[1]))); x.stroke(); } x.globalAlpha = 1;
    if (fall > 0) for (let i = 0; i < 14; i++) for (let j = 1; j < 5; j++) { if ((i + j) % 2) continue; const a = i * TAU / 14, d = fall * fall * (260 + ((i * 31 + j * 17) % 90)), [cx, cy] = at(52 * j + 26, a + PI / 14); x.save(); x.translate(cx, cy + d); x.rotate(fall * ((i % 3) - 1) * 1.6); x.rotate(a + PI / 14);
      path([[-52 * j * .2, 24], [52 * j * .2, 24], [(52 * j + 52) * .2, -24], [-(52 * j + 52) * .2, -24]]); x.globalAlpha = (1 - fall) * f; lined([RED, PLUM, "#143c33"][(i + j) % 3], 2, "#e3b660"); x.restore(); } x.globalAlpha = 1; },
});
export const ROLLS = ["sunburst", "peacock", "fans", "zigzags", "kaleidoscope", "skyline", "pinwheel"]; // the ones in the game, in turn ("Looks great" on the four new ones)
const pics = {}, load = (n) => (pics[n] ||= Object.assign(new Image(), { src: `${NY}${n}.webp` })), ok = (i) => i.complete && i.naturalWidth;
export const warmRolls = () => { load("rollbase"); load("rolldancers"); };

/** One moment of a pattern on a square canvas. */
export function drawRoll(c, name, t) {
  x = c.getContext("2d"); const s = c.width / (R * 2); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.width); x.setTransform(s, 0, 0, s, R * s, R * s);
  gold = x.createLinearGradient(-300, -300, 300, 300); [[0, "#fff0c0"], [.2, "#d6a24a"], [.35, "#ffe6a4"], [.5, "#d6a24a"], [.65, "#ffe9b0"], [.8, "#c08a38"], [1, "#ffe6a4"]].forEach((a) => gold.addColorStop(...a));
  x.save(); x.beginPath(); x.arc(0, 0, RIM, 0, TAU); x.clip(); x.drawImage(load("rollbase"), -R, -R, R * 2, R * 2); DRAW[name](t); x.restore();
  x.drawImage(load("rolldancers"), -R, -R, R * 2, R * 2); x.beginPath(); x.arc(0, 0, 55, 0, TAU); x.fillStyle = gold; x.fill(); x.beginPath(); x.arc(0, 0, 49, 0, TAU); x.fillStyle = "#0f2621"; x.fill();
}
/** Play pattern number n (they take turns) on the board sq, under the jewels and the die. */
export function playRoll(sq, n) {
  sq.querySelector(".ny-roll")?.remove(); warmRolls(); if (!ok(load("rollbase")) || !ok(load("rolldancers")) || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c = document.createElement("canvas"), name = ROLLS[n % ROLLS.length]; c.className = "ny-roll"; c.width = c.height = Math.round(Math.min(860, sq.clientWidth * R * 2 / 880 * Math.min(2, devicePixelRatio || 1)));
  sq.querySelector(".ny-sps").before(c); const t0 = performance.now();
  const tick = () => { const t = (performance.now() - t0) / 1000; if (!c.isConnected) return; if (t >= END) { drawRoll(c, name, END); c.classList.add("off"); setTimeout(() => c.remove(), 260); return; } drawRoll(c, name, t); requestAnimationFrame(tick); }; tick();
}
