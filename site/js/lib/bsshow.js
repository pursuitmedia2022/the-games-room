// Broadside's two show pieces, drawn with cut-outs so that any captains can be in them (Kevin 2026-12-25).
// song(): the captains sing the theme song's chorus, 21 seconds, everything on the beat (120 a minute, first beat at .27).
// loot(): the winner opens the treasure chest, finds the Slappin' Glove, soft and floppy, and slaps every loser's hat off.
// Both are plain draw(c, t) functions on a 1600 x 900 canvas; lib/bstage.js runs them and gives them its own drawing tools (T).
import { ART } from "../data/broadsideart.js";

const BEAT = .5, FIRST = .27, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), out = (k) => 1 - (1 - clamp(k)) ** 3, back = (k) => { k = clamp(k) - 1; return 1 + 2.7 * k ** 3 + 1.7 * k ** 2; };
/** When each word is sung: [seconds, word]. */
export const LINES = [[[.28, "Broadside!"], [1.28, "Broadside!"], [2.32, "Cannons"], [3.1, "away!"]], [[4.25, "Somebody\u2019s"], [5.3, "swimming"], [6.25, "home"], [6.8, "today!"]], [[8.25, "Broadside!"], [9.3, "Broadside!"], [10.3, "Fire"], [10.85, "once"], [11.3, "more!"]], [[12.25, "Nobody"], [12.85, "knows"], [13.3, "what"], [13.75, "we\u2019re"], [14.25, "fighting"], [15.3, "for!"]]];
const SUNG = [[.28, .3], [.8, .3], [1.28, .3], [1.8, .3], [2.32, .4], [3.05, .15], [3.25, .1], [3.4, .5], [4.25, .2], [4.5, .2], [4.85, .3], [5.35, .2], [5.6, .4], [6.25, .4], [6.85, .3], [7.3, .6], [8.25, .3], [8.8, .3], [9.3, .3], [9.85, .3], [10.35, .4], [10.9, .3], [11.35, .6], [12.25, .2], [12.55, .2], [12.85, .3], [13.3, .3], [13.8, .3], [14.3, .3], [14.8, .3], [15.3, .8]];
/** 0 shut to 3 wide open. */
const mouth = (t) => { for (let i = SUNG.length - 1; i >= 0; i--) { const [a, d] = SUNG[i]; if (t >= a - .03) return t < a + d ? 3 : t < a + d + .08 ? 1 : 0; } return 0; };
const LAUGH = [3, 2, 3, 1], laugh = (t) => LAUGH[Math.floor(t / .1) % 4];
export const SONG_MS = 21300, FIRES = [.28, 1.28, 3.3, 6.2, 8.25, 8.8, 9.3, 9.85, 11.35];

/* ---------- smoke, stars and splashes ---------- */
let cloud = null;
/** One soft lump of gun smoke, drawn once. */
const smoke = () => { if (cloud) return cloud; cloud = document.createElement("canvas"); cloud.width = cloud.height = 256; const g = cloud.getContext("2d"); for (let i = 0; i < 34; i++) { const a = i * 2.4, d = 74 * Math.sqrt((i + .5) / 34), x = 128 + Math.cos(a) * d, y = 128 + Math.sin(a) * d * .8, r = 34 + (i * 37 % 19), l = 236 - (y - 60) * .28, q = g.createRadialGradient(x - r * .25, y - r * .35, 1, x, y, r); q.addColorStop(0, `rgba(${l + 14},${l + 10},${l + 4},.6)`); q.addColorStop(.55, `rgba(${l},${l - 6},${l - 14},.36)`); q.addColorStop(1, `rgba(${l - 14},${l - 22},${l - 32},0)`); g.fillStyle = q; g.fillRect(0, 0, 256, 256); } return cloud; };
/** A gun going off at (x, y), a seconds ago, pointing dir (1 right, -1 left). */
function bang(c, x, y, a, dir, k = 1) {
  if (a < 0 || a > 1.5) return;
  if (a < .13) { const r = 150 * k * (1 - a * 3), q = c.createRadialGradient(x + dir * 34 * k, y, 2, x + dir * 34 * k, y, r); q.addColorStop(0, "rgba(255,250,214,1)"); q.addColorStop(.25, "rgba(255,196,74,.95)"); q.addColorStop(.6, "rgba(255,110,20,.45)"); q.addColorStop(1, "rgba(255,90,10,0)"); c.fillStyle = q; c.fillRect(x - 220 * k, y - 180 * k, 440 * k, 360 * k); }
  const s = smoke(); c.save(); for (let i = 0; i < 4; i++) { const g = out(a * 1.6), r = (46 + i * 26 + 110 * g) * k; c.globalAlpha = clamp(1.25 - a) * .85; c.save(); c.translate(x + dir * (26 + i * 34) * k * (.4 + g), y - (6 + i * 9 + 60 * a) * k); c.rotate(i * 1.9 + a * .5); c.drawImage(s, -r, -r * .86, r * 2, r * 1.72); c.restore(); } c.restore();
}
/** Water thrown up at (x, y), a seconds ago. */
function splash(c, x, y, a, k = 1) {
  if (a < 0 || a > 1) return; c.save(); c.globalAlpha = clamp(1.4 - a * 1.4); for (let i = 0; i < 26; i++) { const d = (i / 25 - .5) * 2, v = 640 * (1 - d * d * .55) * (.7 + (i * 37 % 13) / 30), px = x + d * 250 * a * k * 1.4, py = y - (v * a - 900 * a * a) * k, r = (15 - 8 * a + (i * 23 % 7)) * k; if (py > y) continue; const q = c.createRadialGradient(px, py, 0, px, py, r * 1.7); q.addColorStop(0, "rgba(255,255,255,.95)"); q.addColorStop(.5, "rgba(214,244,255,.7)"); q.addColorStop(1, "rgba(180,230,250,0)"); c.fillStyle = q; c.beginPath(); c.arc(px, py, r * 1.7, 0, 7); c.fill(); } c.restore();
}
const ball = (c, x, y, r) => { const q = c.createRadialGradient(x - r * .35, y - r * .4, r * .1, x, y, r); q.addColorStop(0, "#8d8f98"); q.addColorStop(.35, "#34353c"); q.addColorStop(1, "#0b0b0e"); c.fillStyle = q; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
function rays(c, x, y, t, a) { c.save(); c.translate(x, y); c.rotate(t * .12); const q = c.createRadialGradient(0, 0, 40, 0, 0, 900); q.addColorStop(0, `rgba(255,226,140,${.75 * a})`); q.addColorStop(1, "rgba(255,210,110,0)"); c.fillStyle = q; for (let i = 0; i < 14; i++) { c.beginPath(); c.moveTo(0, 0); const b = i / 14 * 6.283; c.lineTo(Math.cos(b) * 1000, Math.sin(b) * 1000); c.lineTo(Math.cos(b + .2) * 1000, Math.sin(b + .2) * 1000); c.fill(); } c.restore(); }

/* ---------- the captains, without their ships ---------- */
/** The chip with its hat. (x, y) = the middle of the face, r = its radius. hat: false, or how far it has come off (0 = on). */
function head(c, T, id, x, y, r, { m = 0, rot = 0, sx = 1, sy = 1, hat = 0, left = false } = {}) {
  const P = T.pics(id), B = ART.crew[id].bare, H = ART.crew[id].hat; if (!T.ready(P.bare)) return; const k = r / B.r;
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(left ? -sx : sx, sy); c.drawImage(P.bare, m * B.w, 0, B.w, B.h, -B.ax * k, -B.ay * k, B.w * k, B.h * k);
  if (hat === 0 && T.ready(P.hat)) { const q = r / H.r, up = id === "wigglesworth" ? .55 : .74; c.drawImage(P.hat, -H.ax * q, -up * r - H.ay * q, H.w * q, H.h * q); }
  c.restore();
}
/** Bobbing in the sea (no body, just the chip), which is cut off at y = W with foam round it. */
const W = 838;
function wade(c, T, id, x, y, r, o, t) { c.save(); c.beginPath(); c.rect(-200, -400, 2000, W + 400); c.clip(); head(c, T, id, x, y, r, o); c.restore(); T.foamy(c, x, W, r * 1.7, t + x); }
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
function glove(c, T, kind, step, x, y, k, left = false, rot = 0) { const G = ART.prop[kind], P = T.prop[kind]; if (!T.ready(P)) return; step = ((Math.floor(step) % 12) + 12) % 12; c.save(); c.translate(x, y); c.rotate(rot); c.scale(left ? -k : k, k); c.drawImage(P, step % 4 * G.w, (step >> 2) * G.h, G.w, G.h, -G.ax, -G.ay, G.w, G.h); c.restore(); }
/** The still picture of the sea close up, a little bigger than the frame, drifting. */
const near = (c, T, t, z = 1.08) => { const P = T.prop.deck; if (T.ready(P)) c.drawImage(P, 800 - 800 * z + 26 * Math.sin(t * .5), 450 - 450 * z, 1600 * z, 900 * z); };

/* ---------- the song ---------- */
/** cast: captain ids, 2 to 8, in the order they sing. */
export function song(T, cast) {
  const n = cast.length, who = (i) => cast[i % n], bob = (t, a = 10) => -Math.abs(Math.sin(Math.PI * (t - FIRST) / BEAT)) * a;
  const rows = n > 4 ? [cast.slice(0, Math.floor(n / 2)), cast.slice(Math.floor(n / 2))] : [cast];
  const fleet = (c, t, z, shots) => rows.forEach((row, j) => { const front = j === rows.length - 1, m = row.length, room = 1560 / m; row.forEach((id, i) => {
    const S = ART.crew[id].side, k = Math.min(n > 4 ? (front ? .4 : .32) : .6, room / S.w * 1.08) * z, left = i >= m / 2, x = 800 + ((i + .5) * room + 20 - 800) * z, y = (front ? (n > 4 ? 806 : 770) : 640) + 0;
    T.sail(c, t, id, x, y + bob(t, 7) * k, k, left);
    for (const s of shots) { const a = t - s - (i % 2) * .05 - j * .04; for (let g = 0; g < 3; g++) bang(c, x + (left ? 1 : -1) * (S.w * k * (.17 - g * .15)), y - S.ay * k * .13, a - g * .035, left ? -1 : 1, k * 1.15); }
  }); });
  const solo = (c, t, id, t0, left, m) => { near(c, T, t); const a = t - t0; T.onDeck(c, t, id, (left ? 1120 : 480) + (left ? 1 : -1) * 900 * (1 - out(a / .22)), bob(t, 16), .98 + .05 * out(a / 1.8), { left, m }); };
  const row = (t) => { const r = Math.min(150, 1500 / n / 2.1), gap = Math.min(430, 1520 / n); return cast.map((id, i) => ({ id, r, i, x: 800 + (i - (n - 1) / 2) * gap, y: W - r * 1.24 })); };
  return (c, t) => {
    const cut = [0, 2.25, 4.2, 6.2, 8.2, 10.25, 12.2, 16.3, 19.8].filter((x) => t >= x).pop(), a = t - cut, kick = 1 + .05 * (1 - out(a / .3)), jolt = FIRES.reduce((v, s) => { const q = t - s; return q > 0 && q < .3 ? v + (1 - q / .3) * 9 * Math.sin(q * 70) : v; }, 0);
    c.save(); c.translate(800 + jolt * .6, 450 + jolt); c.scale(kick, kick); c.translate(-800, -450);
    if (cut === 0) fleet(c, t, 1, [.28, 1.28]);
    else if (cut === 2.25) { solo(c, t, who(0), 2.25, false, mouth(t)); const b = t - 3.3; if (b > 0) { bang(c, 700, 720, b, 1, 1.9); ball(c, 760 + b * 1900, 690 - b * 300 + b * b * 260, 46); } }
    else if (cut === 4.2) { solo(c, t, who(1), 4.2, true, mouth(t)); if (t > 5.95) { const b = (t - 5.95) / .25; ball(c, -60 + 1080 * b, 470 + 60 * b, 30 + 30 * b); } }
    else if (cut === 6.2) { // blown overboard, and still singing
      const id = who(1), land = .62, k = clamp(a / land), x = 1720 - 900 * k, y = a < land ? 560 - 1300 * k * (1 - k) + 190 * k : 0; near(c, T, t, 1.02); bang(c, 1560, 520, a, -1, 3);
      if (a < land) { head(c, T, id, x, y, 120, { m: 3, rot: -k * 7.4, hat: 1 }); loose(c, T, id, 1640 - 600 * k, 380 - 420 * k, 120, k * 3); }
      else { const b = a - land; c.save(); c.beginPath(); c.rect(0, 0, 1600, 806); c.clip(); head(c, T, id, 820, 690 + 80 * Math.exp(-b * 4) * Math.cos(b * 9) + Math.sin(t * 6) * 5, 130, { m: mouth(t), rot: .12 * Math.sin(t * 6.28), hat: b > .34 ? 0 : 1 }); c.restore(); if (b < .34) loose(c, T, id, 1040 - 220 * b / .34, -40 + 600 * (b / .34) ** 2, 130, 3 + 3.28 * b / .34); T.foamy(c, 820, 806, 230, t); splash(c, 820, 800, b, 1.5); } }
    else if (cut === 8.2) fleet(c, t, 1.1, [8.25, 8.8, 9.3, 9.85]);
    else if (cut === 10.25) { solo(c, t, who(2), 10.25, false, mouth(t)); if (t > 11.35) { const b = t - 11.35; for (let i = 0; i < 5; i++) bang(c, 200 + i * 300, 780 - (i % 2) * 160, b * .8 - i * .03, i % 2 ? 1 : -1, 3.1); } }
    else if (cut === 12.2) { // all together, then everybody notices what they are singing
      near(c, T, t, 1.02); const stop = 13.7, q = clamp((t - stop) / .3); row(t).forEach(({ id, r, i, x, y }) => { const sway = .16 * Math.sin(Math.PI * (t - FIRST) / BEAT / 2) * (1 - q), to = i % 2 ? -1 : 1, glance = t > 15.2 ? to : -to; wade(c, T, id, x + sway * 60, y + bob(t, 18) * (1 - q), r, { m: i % 2 && t > 14.2 ? 0 : mouth(t), rot: sway + q * glance * .17 }, t); }); }
    else if (cut === 16.3) { near(c, T, t, 1.04 + a * .02); const z = .92 + .16 * out(a / 3.4), glow = clamp((t - 16.7) / .5), x = 800, y = 716, open = [17.3, 18.3, 18.8, 19.3].some((s) => t > s && t < s + .26); rays(c, x - 14 * z, y - 150 * z, t, glow); isle(c, T, x, y, z, open ? 1 + Math.floor(t / .07) % 3 : 0); row(t).forEach(({ id, r, i, x: hx }) => { const s = 17.75 + i * (1.4 / n), k = back((t - s) / .35), right = hx > 800; if (t < s) return; const px = n < 3 ? (right ? 1330 : 270) : n < 5 ? (right ? 1480 - (n - 1 - i) * 250 : 120 + i * 250) : hx, R = r * (n < 3 ? .95 : n < 5 ? .76 : .82); head(c, T, id, px, 940 + R * .9 - (R * 2 + (n < 5 ? 110 : 30)) * k, R, { m: t > 18.2 ? 2 : 0, rot: right ? -.16 : .16 }); }); }
    else fleet(c, t, 1, [19.86]);
    c.restore(); if (a < .07 && cut) { c.fillStyle = `rgba(255,246,220,${.55 * (1 - a / .07)})`; c.fillRect(0, 0, 1600, 900); }
  };
}

/* ---------- the treasure ---------- */
export const OPEN = 4.5, SWING = 8.4;
/** When each loser is slapped, and how long it all takes. One loser gets a second one from the other side. */
export const slaps = (n) => (n === 1 ? [[0, SWING, 1], [0, SWING + 1.25, -1]] : Array.from({ length: n }, (_, i) => [i, SWING + i * (n > 4 ? .52 : .8), 1])), lootMs = (n) => (slaps(n).at(-1)[1] + 2) * 1000;
export function loot(T, id, losers) {
  const n = losers.length, hits = slaps(n), r = n < 3 ? 140 : n < 5 ? 108 : 84, at = (i) => (n === 1 ? 1020 : 620 + i * 860 / (n - 1)), y0 = () => W - r * .86;
  return (c, t) => {
    if (t < SWING - .7) {
      near(c, T, t, 1.04); const rattle = t > OPEN - 1.1 && t < OPEN && Math.floor(t / .08) % 3, step = t < OPEN ? rattle || 0 : 4 + (t - OPEN) / .5 * 8, up = back((t - OPEN - .3) / .7), x = 1010, y = 742, k = .96;
      if (t > OPEN) rays(c, x - 14, y - 250, t, clamp((t - OPEN) / .5)); isle(c, T, x, y, k, step);
      if (t > OPEN + .3) { const A = ART.prop.isle; c.save(); c.beginPath(); c.rect(0, 0, 1600, y + (A.my - A.ay + 6) * k); c.clip(); glove(c, T, "limp", t * 9, x + (A.mx - A.ax) * k, y + (A.my - A.ay) * k + 150 - 205 * up, 1.05, false, .08 * Math.sin(t * 5)); c.restore(); }
      const j = t > OPEN ? -Math.abs(Math.sin(t * 7)) * 26 * clamp(1 - (t - OPEN - 1.6)) : 0; wade(c, T, id, 300 - 700 * (1 - out(t / .5)), 708 + j, 150, { m: (t > .4 && t < 2.8) || (t > OPEN + .2 && t < OPEN + 2.6) ? laugh(t) : 0, rot: .05 * Math.sin(t * 2.4) }, t);
      return;
    }
    const last = hits.findIndex(([, s]) => t < s + .32), [, s, dir] = hits[last < 0 ? hits.length - 1 : last], jolt = hits.reduce((v, [, q]) => { const a = t - q; return a > 0 && a < .35 ? v + (1 - a / .35) * 13 * Math.sin(a * 75) : v; }, 0);
    c.save(); c.translate(jolt, jolt * .5); near(c, T, t, 1.04);
    wade(c, T, id, 230, n > 2 ? 730 : 708, n > 2 ? 126 : 150, { m: laugh(t), rot: .07 * Math.sin(t * 6) }, t);
    losers.forEach((b, i) => { const mine = hits.filter(([q]) => q === i), done = mine.filter(([, q]) => t >= q), x = at(i), y = y0(i); let rot = .03 * Math.sin(t * 9 + i), sx = 1, sy = 1, dx = 0, m = 0;
      if (done.length) { const [, q, d] = done.at(-1), a = t - q, w = Math.exp(-a * 3.2); rot += d * .75 * w * Math.cos(a * 15); sx = 1 - .3 * Math.exp(-a * 7); sy = 1 + .16 * Math.exp(-a * 7); dx = d * 90 * w * Math.cos(a * 9); m = a < .7 ? 3 : 1; } else m = 1; // worried
      wade(c, T, b, x + dx, y, r, { m, rot, sx, sy, hat: done.length ? 1 : 0 }, t);
      if (mine[0] && t >= mine[0][1]) { const a = t - mine[0][1], hx = x + 40 + 330 * a, hy = y - r * 1.5 - 760 * a + 900 * a * a; if (hy < 1200) loose(c, T, b, hx, hy, r, 5.5 * a); } });
    // the glove: a wind-up, the whip through, and away again
    const a = t - s, i = hits.find(([, q]) => q === s)[0], k = r / 140 * .98, step = a < 0 ? clamp((a + .5) / .5, 0, .99) * 6.4 : 6.4 + a / .4 * 5.6, slide = a < 0 ? (1 - clamp((a + .5) / .5)) * 260 : Math.max(0, a - .45) * 700; if (a > -.5 && a < .9) glove(c, T, "slap", Math.min(11, step), at(i) - dir * (290 * k + slide), y0(i) - r * .35 - slide * .3, k, dir < 0);
    for (const [q, z] of hits) { const b = t - z; if (b < 0 || b > (n > 4 ? .45 : .75)) continue; const p = back(b / .16), x = Math.min(1410, at(q) + r * .3), y = y0(q) - r * (hits.length > 2 ? 2.2 : 2.5) - 30 * b; c.save(); c.translate(x, y); c.rotate(-.1); c.scale(p, p); c.globalAlpha = clamp(((n > 4 ? .45 : .75) - b) / .15); c.font = `400 ${n > 4 ? 84 : 128}px "IM Fell English SC", serif`; c.textAlign = "center"; c.lineWidth = 14; c.lineJoin = "round"; c.strokeStyle = "#4a0d10"; c.strokeText("Slap!", 0, 0); c.fillStyle = "#ffe2a0"; c.fillText("Slap!", 0, 0); c.restore(); }
    c.restore();
  };
}
