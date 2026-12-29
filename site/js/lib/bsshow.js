// Broadside's two show pieces, drawn with cut-outs so that any captains can be in them (Kevin 2026-12-25).
// song(): the opening, 13 seconds and no words (Kevin 2026-12-26): two captains look for each other through telescopes, and each sees one enormous eye.
// Then the theme song's chorus (from CHORUS, 120 a minute, first beat .27 later) and every cannon at once. The soundtrack is tools/sounds/shortintros.py oneeye.
// loot(): the winner opens the treasure chest, finds the Slappin' Glove, soft and floppy, and slaps every loser's hat off.
// Both are plain draw(c, t) functions on a 1600 x 900 canvas; lib/bstage.js runs them and gives them its own drawing tools (T).
import { ART } from "../data/broadsideart.js";

const BEAT = .5, FIRST = .27, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), out = (k) => 1 - (1 - clamp(k)) ** 3, back = (k) => { k = clamp(k) - 1; return 1 + 2.7 * k ** 3 + 1.7 * k ** 2; };
const LAUGH = [3, 2, 3, 1], laugh = (t) => LAUGH[Math.floor(t / .1) % 4];
export const CHORUS = 4.8, SONG_MS = 12900, TITLE = CHORUS + 6.24;

/* ---------- smoke, stars and splashes ---------- */
let cloud = null;
/** One soft lump of gun smoke, drawn once. */
export const smoke = () => { if (cloud) return cloud; cloud = document.createElement("canvas"); cloud.width = cloud.height = 256; const g = cloud.getContext("2d"); for (let i = 0; i < 34; i++) { const a = i * 2.4, d = 74 * Math.sqrt((i + .5) / 34), x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d * .8, r = 34 + (i * 37 % 19), l = 236 - (y - 60) * .28, q = g.createRadialGradient(x - r * .25, y - r * .35, 1, x, y, r); q.addColorStop(0, `rgba(${l + 14},${l + 10},${l + 4},.6)`); q.addColorStop(.55, `rgba(${l},${l - 6},${l - 14},.36)`); q.addColorStop(1, `rgba(${l - 14},${l - 22},${l - 32},0)`); g.fillStyle = q; g.fillRect(0, 0, 256, 256); } return cloud; };
/** A gun going off at (x, y), a seconds ago, pointing dir (1 right, -1 left). */
export function bang(c, x, y, a, dir, k = 1) {
  if (a < 0 || a > 1.5) return;
  if (a < .13) { const r = 150 * k * (1 - a * 3), q = c.createRadialGradient(x + dir * 34 * k, y, 2, x + dir * 34 * k, y, r); q.addColorStop(0, "rgba(255,250,214,1)"); q.addColorStop(.25, "rgba(255,196,74,.95)"); q.addColorStop(.6, "rgba(255,110,20,.45)"); q.addColorStop(1, "rgba(255,90,10,0)"); c.fillStyle = q; c.fillRect(x - 220 * k, y - 180 * k, 440 * k, 360 * k); }
  const s = smoke(); c.save(); for (let i = 0; i < 4; i++) { const g = out(a * 1.6), r = (46 + i * 26 + 110 * g) * k; c.globalAlpha = clamp(1.25 - a) * .85; c.save(); c.translate(x + dir * (26 + i * 34) * k * (.4 + g), y - (6 + i * 9 + 60 * a) * k); c.rotate(i * 1.9 + a * .5); c.drawImage(s, -r, -r * .86, r * 2, r * 1.72); c.restore(); } c.restore();
}
/** Water thrown up at (x, y), a seconds ago. */
export function splash(c, x, y, a, k = 1) {
  if (a < 0 || a > 1) return; c.save(); c.globalAlpha = clamp(1.4 - a * 1.4); for (let i = 0; i < 26; i++) { const d = (i / 25 - .5) * 2, v = 640 * (1 - d * d * .55) * (.7 + (i * 37 % 13) / 30), px = x + d * 250 * a * k * 1.4, py = y - (v * a - 900 * a * a) * k, r = (15 - 8 * a + (i * 23 % 7)) * k; if (py > y) continue; const q = c.createRadialGradient(px, py, 0, px, py, r * 1.7); q.addColorStop(0, "rgba(255,255,255,.95)"); q.addColorStop(.5, "rgba(214,244,255,.7)"); q.addColorStop(1, "rgba(180,230,250,0)"); c.fillStyle = q; c.beginPath(); c.arc(px, py, r * 1.7, 0, 7); c.fill(); } c.restore();
}
export const ball = (c, x, y, r) => { const q = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); q.addColorStop(0, "#8d8f98"); q.addColorStop(.35, "#34353c"); q.addColorStop(1, "#0b0b0e"); c.fillStyle = q; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
export function rays(c, x, y, t, a) { c.save(); c.translate(x, y); c.rotate(t * .12); const q = c.createRadialGradient(0, 0, 40, 0, 0, 900); q.addColorStop(0, `rgba(255,226,140,${.75 * a})`); q.addColorStop(1, "rgba(255,210,110,0)"); c.fillStyle = q; for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(0, 0); const b = i / 14 * 6.283; c.lineTo(Math.cos(b) * 1000, Math.sin(b) * 1000); c.lineTo(Math.cos(b + .2) * 1000, Math.sin(b + .2) * 1000); c.fill(); } c.restore(); }

/* ---------- the captains, without their ships ---------- */
/** The chip with its hat. (x, y) = the middle of the face, r = its radius. hat: false, or how far it has come off (0 = on). */
export function head(c, T, id, x, y, r, { m = 0, rot = 0, sx = 1, sy = 1, hat = 0, left = false } = {}) {
  const P = T.pics(id), B = ART.crew[id].bare, H = ART.crew[id].hat; if (!T.ready(P.bare)) return; const k = r / B.r;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(left ? -sx : sx, sy); c.drawImage(P.bare, m * B.w, 0, B.w, B.h, -B.ax * k, -B.ay * k, B.w * k, B.h * k);
  if (hat === 0 && T.ready(P.hat)) { const q = r / H.r, up = id === "wigglesworth" ? .55 : .74; c.drawImage(P.hat, -H.ax * q, -up * r - H.ay * q, H.w * q, H.h * q); }
  c.restore();
}
/** Bobbing in the sea (no body, just the chip), which is cut off at y = W with foam round it. */
const W = 838;
function wading(c, T, id, x, y, r, o, t) { c.save(); c.beginPath(); c.rect(-200, -400, 2000, W + 400); c.clip(); head(c, T, id, x, y, r, o); c.restore(); T.foamy(c, x, W, r * 1.7, t + x); }
/** A hat on its own, spinning through the air. */
function loose(c, T, id, x, y, r, rot) { const P = T.pics(id), H = ART.crew[id].hat, q = r / H.r; if (!T.ready(P.hat)) return; c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(P.hat, -H.w * q / 2, -H.h * q / 2, H.w * q, H.h * q); c.restore(); }
/** The island with the chest. step 0 (shut) to 11 (open). (x, y) = where it sits in the water. */
function isle(c, T, x, y, k, step) {
  const A = ART.prop.isle, P = T.prop; if (!T.ready(P.isle)) return; step = Math.max(0, Math.min(11, Math.floor(step))); c.save(); c.translate(x, y); c.scale(k, k);
  c.save(); c.globalAlpha = .25; c.scale(1, -.5); c.drawImage(P.isle, -A.ax, -A.ay - 60); c.restore(); T.foamy(c, 0, 48, 560, 0);
  if (!step || !T.ready(P.chest)) c.drawImage(P.isle, -A.ax, -A.ay); else { c.save(); c.beginPath(); c.rect(-A.ax, -A.ay, A.w, A.h); c.rect(-A.ax + A.fx, -A.ay + A.fy, A.fw, A.fh); c.clip("evenodd"); c.drawImage(P.isle, -A.ax, -A.ay); c.restore(); c.drawImage(P.chest, step % 4 * A.fw, (step >> 2) * A.fh, A.fw, A.fh, -A.ax + A.fx, -A.ay + A.fy, A.fw, A.fh); }
  c.restore();
}
/** The glove, one of its 12 steps, held at its cuff. */
export function glove(c, T, kind, step, x, y, k, left = false, rot = 0) { const G = ART.prop[kind], P = T.prop[kind]; if (!T.ready(P)) return; step = ((Math.floor(step) % 12) + 12) % 12; c.save(); c.translate(x, y); c.rotate(rot); c.scale(left ? -k : k, k); c.drawImage(P, step % 4 * G.w, (step >> 2) * G.h, G.w, G.h, -G.ax, -G.ay, G.w, G.h); c.restore(); }
/** The still picture of the sea close up, a little bigger than the frame, drifting. */
const near = (c, T, t, z = 1.08) => { const P = T.prop.deck; if (T.ready(P)) c.drawImage(P, 800 - 800 * z + 26 * Math.sin(t * .5), 450 - 450 * z, 1600 * z, 900 * z); };

/* ---------- the telescopes ---------- */
/** Each captain's skin, eyebrow, and what their eye is like close up. */
const EYE = { dregs: ["#9c6236", "#1c1310", "ring"], wigglesworth: ["#dfb496", "#e9e4da", ""], gouda: ["#dcb68e", "#d9531c", ""], baguette: ["#d9b78f", "#17120f", ""], buck: ["#d69f6f", "#8d857b", "shades"], churro: ["#cf9460", "#17120f", ""], olga: ["#dbb590", "#d49a2c", "lashes"], fondue: ["#dcb792", "#d49a2c", "lashes"] };
const round = (c, x, y, r, dark, light) => { const q = c.createRadialGradient(x - r * .35, y - r * .4, r * .06, x, y, r); q.addColorStop(0, light); q.addColorStop(.55, dark); q.addColorStop(1, "#050304"); c.fillStyle = q; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
/** One enormous eye, filling the glass. open: 0 shut to 1, up to 1.3 when it can't believe it. dx, dy: where it looks. */
function eye(c, id, x, y, r, open, dx = 0, dy = 0) {
  const [skin, brow, kind] = EYE[id], R = r * .56 * Math.max(1, open), up = Math.max(0, open - 1); c.save(); c.translate(x, y);
  const q = c.createRadialGradient(-r * .3, -r * .4, r * .2, 0, 0, r * 1.5); q.addColorStop(0, "#fff"); q.addColorStop(.16, skin); q.addColorStop(1, "#3a2216"); c.fillStyle = skin; c.fillRect(-r * 1.6, -r * 1.6, r * 3.2, r * 3.2); c.globalAlpha = .55; c.fillStyle = q; c.fillRect(-r * 1.6, -r * 1.6, r * 3.2, r * 3.2); c.globalAlpha = 1;
  c.save(); c.translate(0, -r * (.74 + up * .5)); c.lineCap = "round"; for (const [w, o, k] of [[.27, 8, "rgba(40,16,6,.35)"], [.25, 0, brow], [.07, -r * .06, "rgba(255,255,255,.2)"]]) { c.strokeStyle = k; c.lineWidth = r * w; c.beginPath(); c.moveTo(-r * .72, r * .13 + o); c.quadraticCurveTo(-r * .05, -r * .3 + o, r * .78, r * .02 + o); c.stroke(); } c.restore();
  c.translate(dx * r * .2, dy * r * .2 + r * .16);
  if (kind === "shades") { c.beginPath(); c.moveTo(-r * 1.02, -r * .5); c.lineTo(r * 1.02, -r * .5); c.quadraticCurveTo(r * 1.06, r * .72, 0, r * .74); c.quadraticCurveTo(-r * 1.06, r * .72, -r * 1.02, -r * .5); c.closePath(); c.fillStyle = "#070708"; c.fill(); c.save(); c.clip(); c.fillStyle = "rgba(255,255,255,.28)"; c.beginPath(); c.moveTo(-r * .5 + up * r, -r * .6); c.lineTo(-r * .16 + up * r, -r * .6); c.lineTo(-r * .5 + up * r, r * .8); c.lineTo(-r * .84 + up * r, r * .8); c.fill(); c.restore(); c.lineWidth = r * .085; c.strokeStyle = "#c98f1e"; c.stroke(); c.lineWidth = r * .03; c.strokeStyle = "#ffe9a0"; c.stroke(); c.restore(); return; }
  if (kind === "lashes") { c.strokeStyle = "#17100c"; c.lineCap = "round"; c.lineWidth = r * .07; for (const a of [-.9, -.62, -.34, -2.25, -2.52, -2.8]) { c.beginPath(); c.moveTo(Math.cos(a) * R * .9, Math.sin(a) * R * .9 * Math.min(1, open + .1)); c.lineTo(Math.cos(a) * R * 1.45, Math.sin(a) * R * 1.45 * (open < .3 ? -.5 : 1)); c.stroke(); } }
  c.save(); c.beginPath(); c.ellipse(0, 0, R * 1.02, Math.max(1, R * 1.02 * Math.min(1, open)), 0, 0, 7); c.clip(); round(c, 0, 0, R, "#1d0f09", "#6d4a37");
  if (kind === "ring") { round(c, dx * R * .3, dy * R * .3, R * .52, "#e9e3d8", "#fff"); } else { c.fillStyle = "#fff"; c.beginPath(); c.ellipse(-R * .34, -R * .4, R * .24, R * .19, -.6, 0, 7); c.fill(); c.fillStyle = "rgba(255,255,255,.5)"; c.beginPath(); c.arc(R * .36, R * .42, R * .08, 0, 7); c.fill(); }
  c.restore(); if (open < .5) { c.strokeStyle = "rgba(50,22,10,.8)"; c.lineWidth = r * .05; c.lineCap = "round"; c.beginPath(); c.moveTo(-R, 0); c.quadraticCurveTo(0, R * .3, R, 0); c.stroke(); } c.restore();
}
/** What a captain sees: a round glass in the dark, with somebody's eye in it. */
function glass(c, T, t, id, open, dx, dy, z) {
  const R = 392; c.fillStyle = "#0b0705"; c.fillRect(0, 0, 1600, 900); c.save(); c.beginPath(); c.arc(800, 450, R, 0, 7); c.clip(); near(c, T, t, 1.5); if (z > 0) eye(c, id, 800, 450, R * z, open, dx, dy);
  const v = c.createRadialGradient(800, 450, R * .55, 800, 450, R); v.addColorStop(0, "rgba(10,5,2,0)"); v.addColorStop(1, "rgba(10,5,2,.72)"); c.fillStyle = v; c.fillRect(400, 50, 800, 800); c.lineWidth = 26; c.lineCap = "round"; c.strokeStyle = "rgba(255,255,255,.3)"; c.beginPath(); c.arc(800, 450, R * .87, 3.55, 4.3); c.stroke(); c.beginPath(); c.arc(800, 450, R * .87, 4.44, 4.52); c.stroke(); c.restore();
  for (const [w, k] of [[46, "#4a2a0c"], [36, "#b67b1f"], [20, "#e9b949"], [7, "#fff0b4"]]) { c.lineWidth = w; c.strokeStyle = k; c.beginPath(); c.arc(800, 450, R + 18, 0, 7); c.stroke(); }
}
/** A brass telescope from the eye at (x, y), length L, pulled out in three goes (pull 0 to 1). */
function scope(c, x, y, L, pull, dir, rot = 0, k = 1) {
  c.save(); c.translate(x, y); c.scale(dir * k, k); c.rotate(rot); const parts = [[0, 24, 0], [1, 34, pull * 3], [2, 46, pull * 3 - 1]]; let at = 0; const seg = L / 3;
  const tube = (a, b, r, dark, mid, lite) => { const q = c.createLinearGradient(0, -r, 0, r); q.addColorStop(0, dark); q.addColorStop(.28, lite); q.addColorStop(.5, mid); q.addColorStop(1, dark); c.fillStyle = q; c.beginPath(); c.moveTo(a, -r); c.lineTo(b, -r); c.ellipse(b, 0, r * .2, r, 0, -1.571, 1.571); c.lineTo(a, r); c.ellipse(a, 0, r * .2, r, 0, 1.571, -1.571, true); c.fill(); }, brass = ["#6d430f", "#d79a31", "#fff0b0"];
  for (const [i, r, p] of parts) { const long = seg * (i ? .35 + .65 * back(clamp(p)) : 1), a = Math.max(0, at - 12), b = at + long; tube(a, b, r, ...(i === 1 ? ["#2c0d08", "#7b2a17", "#c56a4a"] : brass)); tube(b - 16, b + 6, r + 7, ...brass); if (i === 2) { tube(b - 34, b + 12, r + 11, ...brass); } at = b; }
  tube(-14, 10, 31, ...brass); c.restore();
}
/** The ship's rail in front of a captain. */
function rail(c, x0, x1, y, col) { c.save(); c.fillStyle = "rgba(20,8,3,.35)"; c.fillRect(x0, y - 16, x1 - x0, 20); for (const [a, h, dark, mid, lite] of [[y + 40, 400, "#3a1a0b", "#7c4320", "#93562c"], [y, 46, "#6a3a18", "#b87439", "#e8b273"], [y + 58, 22, "#1c0f0a", col, col]]) { const q = c.createLinearGradient(0, a, 0, a + h); q.addColorStop(0, lite); q.addColorStop(.3, mid); q.addColorStop(1, dark); c.fillStyle = q; c.fillRect(x0, a, x1 - x0, h); } c.strokeStyle = "rgba(30,12,4,.5)"; c.lineWidth = 3; for (let j = y + 130; j < 900; j += 62) { c.beginPath(); c.moveTo(x0, j); c.lineTo(x1, j); c.stroke(); } c.fillStyle = "#e0ab4a"; for (let i = x0 + 60; i < x1; i += 150) { c.beginPath(); c.arc(i, y + 100, 9, 0, 7); c.fill(); } c.restore(); }
const HULL = { dregs: "#7d1c17", wigglesworth: "#c9a24a", gouda: "#1c7a42", baguette: "#24439b", buck: "#8b949e", churro: "#b01e22", olga: "#b3362a", fondue: "#c8232b" };

/* ---------- the opening ---------- */
/** cast: captain ids, 2 to 8. The first two have the telescopes. */
export function song(T, cast) {
  const n = cast.length, C = CHORUS, [A, B] = cast, bob = (t, a = 10) => -Math.abs(Math.sin(Math.PI * (t - FIRST) / BEAT)) * a;
  const rows = n > 4 ? [cast.slice(0, Math.floor(n / 2)), cast.slice(Math.floor(n / 2))] : [cast];
  const fleet = (c, t, z, shots) => rows.forEach((row, j) => { const front = j === rows.length - 1, m = row.length, room = 1560 / m; row.forEach((id, i) => {
    const S = ART.crew[id].side, k = Math.min(n > 4 ? (front ? .4 : .32) : .6, room / S.w * 1.08) * z, left = i >= m / 2, x = 800 + ((i + .5) * room + 20 - 800) * z, y = front ? (n > 4 ? 806 : 770) : 640;
    T.sail(c, t, id, x, y + bob(t, 7) * k, k, left);
    for (const s of shots) { const a = t - s - (i % 2) * .05 - j * .04; for (let g = 0; g < 3; g++) bang(c, x + (left ? 1 : -1) * (S.w * k * (.17 - g * .15)), y - S.ay * k * .13, a - g * .035, left ? -1 : 1, k * 1.15); }
  }); });
  const solo = (c, t, id, t0, left, m) => { near(c, T, t); const a = t - t0; T.onDeck(c, t, id, (left ? 1120 : 480) + (left ? 1 : -1) * 900 * (1 - out(a / .22)), bob(t, 16), .98 + .05 * out(a / 1.8), { left, m }); };
  /** A captain behind the rail with a telescope. gone: how far it has dropped. */
  const look = (c, t, id, left, x, y, r, L, pull, { m = 0, gone = 0, lean = 0, rot = .02 * Math.sin(t * 2) } = {}) => { const d = left ? -1 : 1; head(c, T, id, x + d * lean, y, r, { m, rot: rot * d, left }); if (gone < 1) scope(c, x + d * (lean + r * .27), y - r * .12 + gone * gone * 900, L, pull, d, -.02 + gone * .9, r / 200); };
  const chorus = (c, t) => { // t = seconds into the song
    if (t < 2.25) fleet(c, t, 1, [.28, 1.28]);
    else if (t < 4.2) { solo(c, t, A, 2.25, false, t > 3.2 ? 3 : 2); const b = t - 3.3; if (b > 0) { bang(c, 700, 720, b, 1, 1.9); ball(c, 760 + b * 1900, 690 - b * 300 + b * b * 260, 46); } }
    else if (t < 6) { // the other one goes overboard, and the hat comes after
      const a = t - 4.2, id = B, land = .62, k = clamp(a / land), x = 1720 - 900 * k, y = 560 - 1300 * k * (1 - k) + 190 * k; near(c, T, t, 1.02); bang(c, 1560, 520, a, -1, 3);
      if (a < land) { head(c, T, id, x, y, 130, { m: 3, rot: -k * 7.4, hat: 1 }); loose(c, T, id, 1640 - 600 * k, 380 - 420 * k, 130, k * 3); }
      else { const b = a - land, on = .55; c.save(); c.beginPath(); c.rect(0, 0, 1600, 806); c.clip(); head(c, T, id, 820, 670 + 90 * Math.exp(-b * 4) * Math.cos(b * 9) + (b > on ? 34 * Math.exp(-(b - on) * 7) : 0), 170, { m: b < on ? 1 : 0, rot: .05 * Math.sin(t * 5), hat: b > on ? 0 : 1 }); c.restore(); if (b < on) loose(c, T, id, 1040 - 220 * b / on, -40 + 560 * (b / on) ** 2, 170, 3 + 3.28 * b / on); T.foamy(c, 820, 806, 300, t); splash(c, 820, 800, b, 1.7); } }
    else fleet(c, t, 1.08, [6.24, 6.76, 7.28, 7.78]);
  };
  return (c, t) => {
    c.save();
    if (t < 2.6) { // two captains, one after the other
      const b = t >= 1.3, u = b ? t - 1.3 : t, id = b ? B : A; near(c, T, t + (b ? 9 : 0), 1.2 + .03 * u); look(c, t, id, b, b ? 1130 : 470, 420, 235, 560, clamp((u - .3) / .55), { m: 0, lean: 18 * out((u - .85) / .2) }); rail(c, 0, 1600, 690, HULL[id]);
    } else if (t < 3.75) { // what each of them sees
      const b = t >= 3.25, u = b ? t - 3.25 : t - 2.6; if (!b) glass(c, T, t, B, u < .24 ? .85 : u < .32 ? .05 : .85, u < .24 ? -.6 : .5, 0, .9 + .1 * out(u / .15)); else glass(c, T, t, A, .85 + .45 * back((u - .14) / .16), 0, 0, 1 + .06 * back((u - .14) / .16));
    } else if (t < C) { // and why
      const u = t - 3.75, gone = clamp((u - .42) / .3), jump = u > .4 ? Math.sin(clamp((u - .4) / .3) * Math.PI) * 26 : 0; near(c, T, t, 1.1); const m = gone > 0 ? 2 : 0; for (const [id, left] of [[A, false], [B, true]]) look(c, t, id, left, left ? 1240 : 360, 440 - jump, 190, 386, 1, { m, gone, lean: -30 * out((u - .4) / .15) }); rail(c, 0, 770, 660, HULL[A]); rail(c, 830, 1600, 660, HULL[B]);
    } else {
      const s = t - C, beat = [.28, 1.28, 3.3, 6.24, 6.76, 7.28, 7.78], jolt = beat.reduce((v, q) => { const a = s - q; return a > 0 && a < .3 ? v + (1 - a / .3) * 9 * Math.sin(a * 70) : v; }, 0), cut = [0, 2.25, 4.2, 6].filter((x) => s >= x).pop(), kick = 1 + .05 * (1 - out((s - cut) / .3)); c.translate(800 + jolt * .6, 450 + jolt); c.scale(kick, kick); c.translate(-800, -450); chorus(c, s);
      if (s - cut < .07) { c.fillStyle = `rgba(255,246,220,${.55 * (1 - (s - cut) / .07)})`; c.fillRect(-100, -100, 1800, 1100); }
    }
    c.restore();
  };
}

/* ---------- the treasure ---------- */
export const OPEN = 4.5, SWING = 8.4;
/** When each loser is slapped, and how long it all takes. One loser gets a second one from the other side. */
export const slaps = (n) => (n === 1 ? [[0, SWING, 1], [0, SWING + 1.5, -1]] : Array.from({ length: n }, (_, i) => [i, SWING + i * (n > 4 ? .5 : 1), 1])), lootMs = (n) => (slaps(n).at(-1)[1] + 2) * 1000;
/** The film before it is lib/bswin.js; from SWING - .7 on it uses this one, in the treasure cave: place = { back(c, t), stand(c, id, x, y, r, o, t) } instead of the sea. */
export function loot(T, id, losers, place = null) {
  const sea = place?.back || ((c, t) => near(c, T, t, 1.04)), wade = place?.stand || ((c, i, x, y, r, o, t) => wading(c, T, i, x, y, r, o, t));
  const n = losers.length, hits = slaps(n), r = n < 3 ? 140 : n < 5 ? 108 : 84, at = (i) => (n === 1 ? 1020 : 600 + i * 820 / (n - 1)), y0 = () => W - r * .86;
  return (c, t) => {
    if (t < SWING - .7) {
      sea(c, t); const rattle = t > OPEN - 1.1 && t < OPEN && Math.floor(t / .08) % 3, step = t < OPEN ? rattle || 0 : 4 + (t - OPEN) / .5 * 8, up = back((t - OPEN - .3) / .7), x = 1010, y = 742, k = .96;
      if (t > OPEN) rays(c, x - 14, y - 250, t, clamp((t - OPEN) / .5)); isle(c, T, x, y, k, step);
      if (t > OPEN + .3) { const A = ART.prop.isle; c.save(); c.beginPath(); c.rect(0, 0, 1600, y + (A.my - A.ay + 6) * k); c.clip(); glove(c, T, "limp", t * 9, x + (A.mx - A.ax) * k, y + (A.my - A.ay) * k + 150 - 205 * up, 1.05, false, .08 * Math.sin(t * 5)); c.restore(); }
      const j = t > OPEN ? -Math.abs(Math.sin(t * 7)) * 26 * clamp(1 - (t - OPEN - 1.6)) : 0; wade(c, id, 300 - 700 * (1 - out(t / .5)), 708 + j, 150, { m: (t > .4 && t < 2.8) || (t > OPEN + .2 && t < OPEN + 2.6) ? laugh(t) : 0, rot: .05 * Math.sin(t * 2.4) }, t);
      return;
    }
    const last = hits.findIndex(([, s]) => t < s + .32), [, s, dir] = hits[last < 0 ? hits.length - 1 : last], jolt = hits.reduce((v, [, q]) => { const a = t - q; return a > 0 && a < .35 ? v + (1 - a / .35) * 13 * Math.sin(a * 75) : v; }, 0);
    c.save(); c.translate(jolt, jolt * .5); sea(c, t);
    wade(c, id, 230, n > 2 ? 730 : 708, n > 2 ? 126 : 150, { m: laugh(t), rot: .07 * Math.sin(t * 6) }, t);
    losers.forEach((b, i) => { const mine = hits.filter(([q]) => q === i), done = mine.filter(([, q]) => t >= q), x = at(i), y = y0(i); let rot = .03 * Math.sin(t * 9 + i), sx = 1, sy = 1, dx = 0, m = 0;
      if (done.length) { const [, q, d] = done.at(-1), a = t - q, w = Math.exp(-a * 3.2); rot += d * .75 * w * Math.cos(a * 15); sx = 1 - .3 * Math.exp(-a * 7); sy = 1 + .16 * Math.exp(-a * 7); dx = d * 90 * w * Math.cos(a * 9); m = a < .7 ? 3 : 1; } else m = 1; // worried
      wade(c, b, x + dx, y, r, { m, rot, sx, sy, hat: done.length ? 1 : 0 }, t);
      if (mine[0] && t >= mine[0][1]) { const a = t - mine[0][1], hx = x + 40 + 330 * a, hy = y - r * 1.5 - 760 * a + 900 * a * a; if (hy < 1200) loose(c, T, b, hx, hy, r, 5.5 * a); } });
    // the glove: a wind-up, the whip through, and away again
    const a = t - s, i = hits.find(([, q]) => q === s)[0], k = r / 140 * .98, step = a < 0 ? clamp((a + .5) / .5, 0, .99) * 6.4 : 6.4 + a / .4 * 5.6, slide = a < 0 ? (1 - clamp((a + .5) / .5)) * 260 : Math.max(0, a - .45) * 700; if (a > -.5 && a < .9) glove(c, T, "slap", Math.min(11, step), at(i) - dir * (290 * k + slide), y0(i) - r * .35 - slide * .3, k, dir < 0);
    for (const [q, z] of hits) { const b = t - z; if (b < 0 || b > (n > 4 ? .45 : .75)) continue; const p = back(b / .16), x = Math.min(1410, at(q) + r * .3), y = y0(q) - r * (hits.length > 2 ? 2.2 : 2.5) - 30 * b; c.save(); c.translate(x, y); c.rotate(-.1); c.scale(p, p); c.globalAlpha = clamp(((n > 4 ? .45 : .75) - b) / .15); c.font = `400 ${n > 4 ? 84 : 128}px "IM Fell English SC", serif`; c.textAlign = "center"; c.lineWidth = 14; c.lineJoin = "round"; c.strokeStyle = "#4a0d10"; c.strokeText("Slap!", 0, 0); c.fillStyle = "#ffe2a0"; c.fillText("Slap!", 0, 0); c.restore(); }
    c.restore();
  };
}
