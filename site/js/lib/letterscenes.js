// TAKE ME TO YOUR LETTER, the beam-ups: little scenes in the field, drawn live so it is always the real player going up (Kevin 2026-12-28: "Fun videos of people getting beamed up,
// people making funny comments when it happens"). Every one is a function draw(t) on a canvas in units of 1600 x 900; lib/letterstage.js plays them. Pictures: tools/letter/pack.py.
import { shuffle } from "./util.js";
import { GOING_UP } from "../data/letterphrases.js";

const SRC = "/brand/letter/", { min, max, sin, cos, abs, exp, PI, floor } = Math, PIC = {};
export const PICS = ["field", "saucer", "hull", "tip", "cow", "sheep", "dunny", "ute", "alien", "i1", "i2", "i3", "i4", "i5", "i7", "i8"];
export const pic = (n) => PIC[n];
export function getPics() { return Promise.all(PICS.map((n) => { if (!PIC[n]) { PIC[n] = new Image(); PIC[n].src = `${SRC}${n}.webp`; } return PIC[n].decode().catch(() => {}); })); }
export const cl = (v, a = 0, b = 1) => min(b, max(a, v)), u = (t, a, b) => cl((t - a) / (b - a)), io = (x) => x * x * (3 - 2 * x), out = (x) => 1 - (1 - x) ** 3, inn = (x) => x * x * x, lerp = (a, b, k) => a + (b - a) * k,
  back = (x) => 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2, rnd = (n) => { const s = sin(n * 127.1) * 43758.5; return s - floor(s); };

/** The saucer in flight: 16 frames of lights going round, and two of the alarm. r is its radius. */
export function ship(g, x, y, r, rot, t, alarm) {
  const i = PIC.saucer, w = i.width / 6, hh = i.height / 3, f = alarm ? 16 + floor(t * 7) % 2 : floor(t * 8.8) % 16; if (!i.width) return;
  g.save(); g.translate(x, y); g.rotate(rot); g.drawImage(i, f % 6 * w, floor(f / 6) * hh, w, hh, -1.15 * r, -.8 * r, 2.3 * r, 1.12 * r); g.restore();
}
/** The same with nobody in it. */
export function empty(g, x, y, r, rot, t) { const i = PIC.hull, w = i.width / 4, hh = i.height / 2, f = floor(t * 9) % 8; if (!i.width) return; g.save(); g.translate(x, y); g.rotate(rot); g.drawImage(i, f % 4 * w, floor(f / 4) * hh, w, hh, -1.15 * r, -.8 * r, 2.3 * r, 1.12 * r); g.restore(); }
/** On its way over on to its side, k 0 to 1. */
export function tipping(g, x, y, r, k) { const i = PIC.tip, w = i.width / 5, f = Math.round(cl(k) * 13); if (i.width) g.drawImage(i, f % 5 * w, floor(f / 5) * w, w, w, x - 1.15 * r, y - 1.15 * r, 2.3 * r, 2.3 * r); }

/** The beam: a soft cone from (x0, y0), half as wide as w0, to (x1, y1) with rings climbing it and bits of corn floating up. */
export function beam(g, x0, y0, w0, x1, y1, w1, t, a, c = "90,255,120", front = false) {
  if (a <= 0) return; g.save(); g.globalCompositeOperation = "lighter"; g.globalAlpha = a * (front ? .16 : 1);
  const nx = -(y1 - y0), ny = x1 - x0, L = Math.hypot(nx, ny), ax = nx / L, ay = ny / L, P = (k, s) => { const w = lerp(w0, w1, k) * s; return [lerp(x0, x1, k) + ax * w, lerp(y0, y1, k) + ay * w]; };
  const q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, `rgba(${c},0)`); q.addColorStop(.06, `rgba(${c},.1)`); q.addColorStop(1, `rgba(${c},.055)`); g.fillStyle = q;
  for (const s of [1.08, 1, .9, .76, .58, .36]) { g.beginPath(); g.moveTo(...P(0, -s)); g.lineTo(...P(1, -s)); g.lineTo(...P(1, s)); g.lineTo(...P(0, s)); g.fill(); }
  for (let i = 0; i < 6; i++) { const k = 1 - (i / 6 + t * .62) % 1, w = lerp(w0, w1, k), [px, py] = P(k, 0); g.strokeStyle = `rgba(210,255,215,${.55 * sin(k * PI)})`; g.lineWidth = 2 + 4 * k; g.beginPath(); g.ellipse(px, py, w, w * .2, Math.atan2(ay, ax) + (ax < 0 ? PI : 0), 0, 7); g.stroke(); }
  if (!front) for (let i = 0; i < 18; i++) { const k = 1 - (rnd(i) + t * (.35 + rnd(i + 50) * .5)) % 1, [px, py] = P(k, (rnd(i + 9) * 2 - 1) * .85); g.save(); g.translate(px, py); g.rotate(t * 3 + i); g.fillStyle = i % 3 ? "rgba(235,215,120,.85)" : "rgba(220,255,220,.9)"; g.fillRect(-4, -1.5, 8, 3); g.restore(); }
  g.restore();
}
/** A picture (or a chip canvas) with its middle at x, y and this wide. */
export function put(g, i, w, x, y, s = 1, r = 0, sx = 1, sy = 1) { if (!i?.width || s <= .01) return; const hh = w * i.height / i.width; g.save(); g.translate(x, y); g.rotate(r); g.scale(s * sx, s * sy); g.drawImage(i, -w / 2, -hh / 2, w, hh); g.restore(); }
/** A player's chip z across. The canvas is 360 x 375, the chip itself 250 wide with its middle at 180, 207. */
export function chip(g, c, z, x, y, s = 1, r = 0, sx = 1, sy = 1) { if (!c || s <= .01) return; const k = z / 250; g.save(); g.translate(x, y); g.rotate(r); g.scale(s * k * sx, s * k * sy); g.drawImage(c, -180, -207); g.restore(); }
/** What somebody says: big letters without a box, popping up at a and gone at b. */
export function words(g, t, a, b, text, x, y, { size = 46, color = "#fff", rot = -.03, wide = 620 } = {}) {
  if (t < a || t > b) return; const k = .4 + .6 * back(u(t, a, a + .22)); g.save(); g.globalAlpha = 1 - u(t, b - .18, b); g.translate(x, y); g.rotate(rot); g.scale(k, k);
  g.font = `400 ${size}px Bungee, sans-serif`; g.textAlign = "center"; g.textBaseline = "middle"; const L = [""]; for (const w of text.split(" ")) { const l = L[L.length - 1], n = l ? l + " " + w : w; if (l && g.measureText(n).width > wide) L.push(w); else L[L.length - 1] = n; }
  L.forEach((l, i) => { const yy = (i - (L.length - 1) / 2) * size * 1.1; g.lineJoin = "round"; g.strokeStyle = "rgba(4,24,14,.8)"; g.lineWidth = size * .2; g.strokeText(l, 0, yy + 3); g.fillStyle = color; g.fillText(l, 0, yy); }); g.restore();
}
const shade = (g, x, y, w, a) => { if (a <= 0) return; g.save(); g.translate(x, y); g.scale(1, .17); const q = g.createRadialGradient(0, 0, w * .3, 0, 0, w * 1.1); q.addColorStop(0, `rgba(0,0,0,${a})`); q.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = q; g.beginPath(); g.arc(0, 0, w * 1.1, 0, 7); g.fill(); g.restore(); };
const puff = (g, x, y, k) => { if (k <= 0 || k >= 1) return; for (let i = 0; i < 14; i++) { const a = i / 14 * 6.28, d = 30 + out(k) * (120 + 60 * rnd(i)); g.fillStyle = `rgba(190,175,130,${.5 * (1 - k)})`; g.beginPath(); g.arc(x + cos(a) * d, y + sin(a) * d * .3 - out(k) * 30 * rnd(i + 3), 12 + 22 * out(k), 0, 7); g.fill(); } };

const GY = 700; // where people stand
const over = (g, S, t, a) => beam(g, ...S, t, a, "90,255,120", true); // a little of the light in front of whoever is in it
/** Each scene: how long it takes, the sounds in it [seconds, id], and the picture at t. who = the chip, say = its lines, from GOING_UP. view = [zoom, x, y] of the field. */
const SCENES = {
  lift: { len: 5, view: [1.06, 0, 0], cues: [[0, "ly-arrive"], [.9, "ly-beam"]], voice: 2, draw(g, t, who, say) {
    const e = out(u(t, 0, .8)), x = lerp(-500, 800, e), y = 246 + sin(t * 2.6) * 6, l = u(t, 1.25, 4.5), k = l < .45 ? .1 * io(l / .45) : .1 + .9 * inn((l - .45) / .55), a = u(t, .85, 1.1) * (1 - u(t, 4.6, 4.85)), B = [x, y + 30, 70, 800, GY + 60, 190];
    put(g, PIC.ute, 330, 330, GY + 20); shade(g, 800, GY + 78, 90 * (1 - k), .5); beam(g, ...B, t, a); if (l < 1) chip(g, who, 170, 800 + sin(t * 40) * (l > 0 ? 4 : 0), lerp(GY, y + 30, k) - (t > .85 && l <= 0 ? abs(sin(t * 16)) * 14 : 0), lerp(1, .22, inn(k)), sin(t * 13) * .22 * (l > 0) + k * 2.5);
    over(g, B, t, a); ship(g, x, y, 310, sin(t * 1.7) * .04 + .35 * (1 - e), t, l > 0 && l < 1); words(g, t, 1.35, 1.95, "Aaaaaaah!", 1110, 560, { rot: .05 }); words(g, t, 2, 4.95, say[1], 1180, 500, { wide: 560 }); } },
  heavy: { len: 6, view: [1.3, -150, -20], cues: [[0, "ly-arrive"], [.5, "ly-beam"], [1.7, "ly-strain"], [4.78, "m-smash"]], voice: 2.6, draw(g, t, who, say) {
    const e = out(u(t, 0, .5)), x = lerp(-500, 800, e), l = u(t, .8, 2.2), d = u(t, 4.55, 4.82), sag = io(u(t, 1, 3.2)) * (1 - u(t, 4.5, 4.75)), str = u(t, 1.6, 2.4) * (t < 4.5), y = 246 + sag * 95 + sin(t * 45) * 4 * str;
    const yy = d > 0 ? lerp(GY - 105, GY, d * d) : GY - 105 * io(l) + sin(t * 30) * 4 * str, on = t < 4.5 && (str < .5 || rnd(floor(t * 16)) > .2), a = u(t, .45, .7) * (t < 4.5 ? on ? 1 : .35 : 0), B = [x, y + 30, 70, 800, GY + 70, 190];
    beam(g, ...B, t, a, str > .5 && rnd(floor(t * 9)) > .6 ? "255,190,70" : "90,255,120"); shade(g, 800, GY + 90, 100, .5); const sq = d >= 1 ? exp(-(t - 4.82) * 7) * cos((t - 4.82) * 24) * .3 : 0;
    chip(g, who, 185, 800, yy + sq * 60, 1, sin(t * 7) * .07 * (d <= 0 && l > 0), 1 + sq, 1 - sq); over(g, B, t, a); puff(g, 800, GY + 85, u(t, 4.82, 5.5)); put(g, PIC.sheep, 150, 1330, GY + 30 + (d >= 1 ? -abs(sin((t - 4.82) * 9)) * 40 * exp(-(t - 4.82) * 3) : 0));
    ship(g, x, y, 310, sin(t * 30) * .03 * str, t, str > .5); words(g, t, 1, 2.4, "Mind my back!", 1130, 520, { rot: .03 }); words(g, t, 2.5, 4.6, say[1], 1170, 500); words(g, t, 4.9, 5.95, "Too heavy. We’ll just take the cash.", 1170, 420, { size: 36, color: "#8dff5e" }); return d >= 1 ? exp(-(t - 4.82) * 8) * 14 : 0; } },
  dunny: { len: 5.4, view: [1.4, -180, -50], cues: [[0, "ly-arrive"], [.5, "ly-beam"]], voice: 2, draw(g, t, who, say) {
    const e = out(u(t, 0, .5)), x = lerp(2100, 760, e), y = 242 + sin(t * 2.6) * 6, l = u(t, .85, 4.3), k = .72 * io(l), fin = inn(u(t, 4.1, 4.75)), yy = lerp(GY - 60, 300, k) - fin * 200, a = u(t, .45, .7) * (1 - u(t, 4.75, 5)), B = [x, y + 30, 80, 760, GY + 80, 200], pop = u(t, 1.75, 1.95);
    beam(g, ...B, t, a); shade(g, 760, GY + 110, 130 * (1 - k), .5); const s = lerp(1, .15, fin), ro = sin(t * 8) * .17 * (l > 0), w = sin(t * 31) * 5 * (t > 1.3 && t < 3.6);
    if (fin < 1) { if (pop > 0) chip(g, who, 130, 760 + w + 118 * s * out(pop) * cos(ro - .2), yy - 40 * s + 118 * s * sin(ro - .2), s, .35 + ro); put(g, PIC.dunny, 240, 760 + w, yy, s, ro); } over(g, B, t, a);
    ship(g, x, y, 310, sin(t * 1.7) * .04, t, l > 0 && fin < 1); words(g, t, 1, 1.85, "Oi! Oi!", 1100, 470, { rot: .06 }); words(g, t, 1.95, 4.9, say[1], 1190, 480); } },
  spat: { len: 7, view: [1.12, 60, 0], cues: [[0, "ly-arrive"], [.4, "ly-beam"], [5.35, "m-rocket"]], voice: .8, voice2: 4, draw(g, t, who, say) {
    const e = out(u(t, 0, .5)), x = lerp(-500, 800, e), l = u(t, .7, 3.6), k = l < .6 ? .35 * io(l / .6) : .35 + .65 * inn((l - .6) / .4), o = u(t, 5.35, 6.6), chew = t > 3.7 && t < 5.35, y = 246 + (chew ? sin(t * 24) * 7 : sin(t * 2.6) * 6) - (t > 5.35 ? sin(u(t, 5.35, 5.8) * PI) * 45 : 0), a = u(t, .4, .6) * (1 - u(t, 3.7, 3.9)), B = [x, y + 30, 70, 800, GY + 70, 190];
    beam(g, ...B, t, a); shade(g, 800, GY + 85, 90 * (1 - k), l < 1 ? .5 : 0); if (l < 1) chip(g, who, 180, 800, lerp(GY, y + 20, k), lerp(1, .22, inn(k))); over(g, B, t, a);
    ship(g, x, y, 310, chew ? sin(t * 17) * .09 : 0, t, chew); if (o > 0 && o < 1) chip(g, who, 180, 800 - o * 250 - o * o * 300, y + 40 + o * 380 + o * o * 250, lerp(.3, 5, o * o), -o * 11);
    words(g, t, .8, 3.6, say[1], 1180, 540); words(g, t, 4, 6.9, say[3], 1200, 400, { rot: .04, color: "#8dff5e" }); } },
  // Super Cow goes instead: the player jumps about, waiting for the beam, and it moves on to the cow
  cow: { len: 7.2, view: [1.16, 40, -20], cues: [[0, "ly-arrive"], [.5, "ly-beam"], [2.1, "ly-moo"]], voice: 4.4, draw(g, t, who, say) {
    const e = out(u(t, 0, .5)), go = io(u(t, 1.35, 1.8)), off = inn(u(t, 3.6, 4.4)), x = lerp(lerp(lerp(2100, 560, e), 1040, go), 2300, off), y = 242 + sin(t * 2.6) * 6, l = u(t, 1.9, 3.3), k = inn(l), a = u(t, .5, .7) * (1 - u(t, 3.35, 3.6)), B = [x, y + 30, 70, x, GY + 70, 175];
    beam(g, ...B, t, a); shade(g, 560, GY + 80, 85, .5); shade(g, 1040, GY + 105, 140 * (1 - k), .5); if (l < 1) put(g, PIC.cow, 300, 1040, lerp(GY - 15, y + 40, k), lerp(1, .18, k), sin(t * 11) * .12 * (l > 0) + k * 1.4);
    const joy = t > .55 && t < 1.5 ? abs(sin(t * 13)) * 22 : 0, look = t > 2.7; chip(g, who, 175, 560 + (look ? sin(t * 26) * 3 : 0), GY - joy, 1, look ? -.12 : 0); over(g, B, t, a);
    ship(g, x, y, 310, go > 0 && go < 1 ? -.2 : 0, t, l > 0 && l < 1); words(g, t, .6, 1.6, "Not me! Not me!", 560, 520, { size: 38 }); words(g, t, 2, 3.4, "Mooooo!", 1290, 470, { rot: .06 }); words(g, t, 4.4, 7.1, say[1], 1010, 520); } },
};

/** Which scene is next: never the same one twice running, and the plain one more often, because it has the most to say. */
const bag = []; let last = ""; const lines = {};
export function nextScene(cow = false) {
  let k = "cow";
  if (!cow) { if (!bag.length) bag.push(...shuffle(["lift", "lift", "lift", "heavy", "dunny", "spat"])); k = bag.pop(); if (k === last && k !== "lift" && bag.length) { const o = bag.pop(); bag.push(k); k = o; } last = k; }
  if (!lines[k]?.length) { const a = GOING_UP[k]; lines[k] = [...shuffle(a.filter((x) => !x[0])), ...shuffle(a.filter((x) => x[0]))]; } // the spoken ones first
  return { ...SCENES[k], key: k, say: lines[k].pop() };
}
/** Any one of them, for the tests and pictures. */
export const sceneOf = (k, i = 0) => ({ ...SCENES[k], key: k, say: GOING_UP[k][i] });
