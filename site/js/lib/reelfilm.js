// Final Reel's trailer: 13 seconds and nobody talks (Kevin 2026-12-26). The hero strolls away from an enormous explosion and never looks back. He is so cool that he is the last one
// to notice his unicorn horn is on fire. "Doom! Doom! Roll the dice!" from In a World, and then the players' own chips and the logo. lib/film.js plays it, the sound is
// tools/sounds/shortintros.py hatonfire. The kit in director() is also what the winner's film draws with (lib/reelwinfilm.js). draw(T) paints the picture T seconds in, 1280 x 720.
// TO CHANGE THE FILM: edit the scenes, then film the slow TVs' copy again (tools/final-reel/stage/film.mjs) and its still (tools/films/stills.py).
import { castOf } from "./film.js";

const DIR = "/brand/final-reel/"; let A = null, loading = null;
const pic = async (n) => { const i = new Image(); i.src = `${DIR}${n}.webp`; await i.decode(); return i; };
const set = async (at, names) => Object.fromEntries(await Promise.all(names.split(" ").map(async (n) => [n, await pic(at + n)])));
async function fetchAll() {
  const [plates, props, n, s, roll] = await Promise.all([set("film/", "earth toaster street hangar boom sky palace"), set("film/p-", "toast pop1 pop2 nacho rock1 rock2 car pretzel smoke fire flame"), set("film/n-", "steve"), set("film/s-", "steve"), pic("film/roll"),
    Promise.all(["400 40px Marcellus", '700 40px "Open Sans"', '800 40px "Open Sans"'].map((f) => document.fonts?.load(f))).catch(() => null)]);
  const logo = new Image(); logo.src = "/brand/games/final-reel.webp"; await logo.decode();
  A = { ...plates, ...props, n, s, roll, logo };
  return true;
}
const BANG = 1.45, HOT = BANG + 4.6, TITLE = HOT + 2.2, END = TITLE + 4.3; // the explosion ("Doom! Doom!", 10 seconds into the song), the quiet after it, and the last chord
export const REEL_FILM = {
  label: "Final Reel trailer", song: "hatonfire", length: END, video: DIR + "film/trailer.mp4", busy: 10,
  /** Fetch everything the film needs, while people are still in the lobby. */
  load: () => (loading ||= fetchAll().catch(() => { loading = null; return false; })),
  make: async (ctx, players) => director(ctx, await reelParts(players)),
};
/** Everything the films draw with, the players' chips in it. w = how many pixels wide a chip is. */
export const reelParts = async (players, w = 288) => ({ ...A, stars: (await castOf(players)).map((p) => { const c = document.createElement("canvas"); c.width = w; c.height = w * 25 / 24; c.getContext("2d").drawImage(p.chip, 0, 0, c.width, c.height); return c; }) });

const W = 1280, H = 720, PI = Math.PI;
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), sm = (v) => { v = cl(v); return v * v * (3 - 2 * v); }, mix = (a, b, k) => a + (b - a) * k;
const back = (v) => { v = cl(v) - 1; return 1 + 2.7 * v * v * v + 1.7 * v * v; }, rnd = (i, n = 0) => { const v = Math.sin(i * 127.1 + n * 311.7 + 9.1) * 43758.5453; return v - Math.floor(v); }, abs = Math.abs, sin = Math.sin, cos = Math.cos;
/** The trailer. act = another film to play instead with the same kit (lib/reelwinfilm.js): it gets the kit and gives back its own draw(T). */
export function director(x, A, act) {
  let sh = 0;
  const jx = (T) => (sin(T * 43) + .5 * sin(T * 29 + 1)) * sh * .6, jy = (T) => (cos(T * 37) + .5 * sin(T * 23)) * sh * .6;
  const reset = () => { x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.globalCompositeOperation = "source-over"; x.filter = "none"; };
  // a camera over a flat plate: z zoom, cx/cy the point (0..1) it looks at
  const cam = (T, z, cx = .5, cy = .5, rot = 0) => { reset(); z *= 1 + sh * .0022; const mx = .5 / z, X = cl(cx, mx, 1 - mx), Y = cl(cy, mx, 1 - mx); x.translate(W / 2 + jx(T), H / 2 + jy(T)); x.rotate(rot); x.scale(z, z); x.translate(-X * W, -Y * H); };
  // everything that stands in front of a plate, drawn smaller so it keeps clear of the edges
  const fg = (ay = 330, k = .84) => { x.translate(W / 2, ay); x.scale(k, k); x.translate(-W / 2, -ay); };
  const PL = {}, plate = (n, f) => { let im = A[n]; if (f) { im = PL[n + f]; if (!im) { im = PL[n + f] = document.createElement("canvas"); im.width = W; im.height = H; const y = im.getContext("2d"); y.filter = f; y.drawImage(A[n], 0, 0, W, H); } } x.drawImage(im, 0, 0, W, H); };
  // a character from the 3D renders: X, Y the middle of the chip, d how wide the chip is
  const chr = (im, X, Y, d, { r = 0, sx = 1, sy = 1, a = 1, dark = 0, tint = "#120a18" } = {}) => { const k = d / (2 * im.height / 4.98), w = im.width * k, h = im.height * k; x.save(); x.globalAlpha *= a; x.translate(X, Y); x.rotate(r); x.scale(sx, sy); x.drawImage(im, -w / 2, -h * .6566, w, h); if (dark > 0) { x.globalAlpha *= dark; x.drawImage(shade(im, tint), -w / 2, -h * .6566, w, h); } x.restore(); };
  const SH = new Map(); const shade = (im, c) => { const k = im.src + c; if (!SH.has(k)) { const e = document.createElement("canvas"); e.width = im.width; e.height = im.height; const y = e.getContext("2d"); y.drawImage(im, 0, 0); y.globalCompositeOperation = "source-in"; y.fillStyle = c; y.fillRect(0, 0, e.width, e.height); SH.set(k, e); } return SH.get(k); };
  // one of the players: their own chip, X, Y its middle, d how wide
  const star = (i, X, Y, d, r = 0, sy = 1) => { const im = A.stars[i % 8], w = d * 1.44; x.save(); x.translate(X, Y); x.rotate(r); x.scale(1, sy); x.drawImage(im, -w / 2, -w * .5764, w, w * 1.0417); x.restore(); };
  const spr = (im, X, Y, w, r = 0, a = 1) => { const h = w * im.height / im.width; x.save(); x.globalAlpha *= a; x.translate(X, Y); x.rotate(r); x.drawImage(im, -w / 2, -h / 2, w, h); x.restore(); };
  const drop = (X, Y, w, a = .5) => { const g = x.createRadialGradient(0, 0, 0, 0, 0, w / 2); g.addColorStop(0, `rgba(8,3,10,${a})`); g.addColorStop(1, "rgba(8,3,10,0)"); x.save(); x.translate(X, Y); x.scale(1, .24); x.fillStyle = g; x.fillRect(-w / 2, -w / 2, w, w); x.restore(); };
  const glow = (X, Y, r, c, a = 1) => { const g = x.createRadialGradient(X, Y, 0, X, Y, r); g.addColorStop(0, c); g.addColorStop(1, "rgba(0,0,0,0)"); x.save(); x.globalCompositeOperation = "lighter"; x.globalAlpha *= a; x.fillStyle = g; x.fillRect(X - r, Y - r, 2 * r, 2 * r); x.restore(); };
  const rays = (X, Y, R, n, ang, c, a) => { x.save(); x.translate(X, Y); x.globalCompositeOperation = "lighter"; x.globalAlpha = a; const g = x.createRadialGradient(0, 0, 20, 0, 0, R); g.addColorStop(0, c); g.addColorStop(1, "rgba(0,0,0,0)"); x.fillStyle = g; for (let i = 0; i < n; i++) { const b = ang + i / n * 2 * PI, w = .05 + .07 * rnd(i, 3); x.beginPath(); x.moveTo(0, 0); x.lineTo(cos(b - w) * R, sin(b - w) * R); x.lineTo(cos(b + w) * R, sin(b + w) * R); x.fill(); } x.restore(); };
  const flash = (a, c = "#fff6e0") => { if (a <= 0) return; reset(); x.globalAlpha = cl(a); x.fillStyle = c; x.fillRect(0, 0, W, H); reset(); };
  const vig = (a = .55, c = "14,4,10") => { reset(); const g = x.createRadialGradient(W / 2, H * .47, 300, W / 2, H / 2, 800); g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(1, `rgba(${c},${a})`); x.fillStyle = g; x.fillRect(0, 0, W, H); };
  const rain = (T, n = 130, a = .35) => { reset(); x.strokeStyle = `rgba(200,220,255,${a})`; x.lineWidth = 1.6; x.beginPath(); for (let i = 0; i < n; i++) { const v = 1100 + rnd(i) * 700, X = (rnd(i, 1) * 1500 - T * 260 + 9e4) % 1500 - 100, Y = (rnd(i, 2) * 900 + T * v) % 900 - 90; x.moveTo(X, Y); x.lineTo(X - 8, Y + 34 + rnd(i, 4) * 26); } x.stroke(); };
  const bolt = (T, at) => { let v = 0; for (const t of at) { const u = T - t; if (u >= 0 && u < .55) v = Math.max(v, (u < .07 ? 1 : u < .13 ? .15 : u < .2 ? .8 : 1 - (u - .2) / .35) * .55); } return v; };
  const dust = (T, n, c, up = 20, s = 2.4) => { reset(); x.globalCompositeOperation = "lighter"; x.fillStyle = c; for (let i = 0; i < n; i++) { const X = (rnd(i, 1) * W + sin(T * .6 + i) * 40 + T * 14) % W, Y = ((rnd(i, 2) * H - T * up * (.4 + rnd(i, 3))) % H + H) % H; x.globalAlpha = .2 + .6 * abs(sin(T * 1.4 + i * 2)); x.beginPath(); x.arc(X, Y, s * (.4 + rnd(i, 5)), 0, 7); x.fill(); } reset(); };
  // things thrown out from a point: names of props, u seconds since the bang
  const burst = (u, n, names, X, Y, v, s, g = 900, seed = 0, up = .4) => { if (u < 0) return; for (let i = 0; i < n; i++) { const a = rnd(i, seed) * 2 * PI, q = v * (.35 + rnd(i, seed + 1)), z = 1 + u * (.4 + rnd(i, seed + 2) * 1.6), px = X + cos(a) * q * u * z, py = Y + (sin(a) - up) * q * u * z + g * u * u * .5; if (px < -200 || px > W + 200 || py > H + 200) continue; spr(A[names[i % names.length]], px, py, s * (.45 + rnd(i, seed + 3)) * z, rnd(i, seed + 4) * 6 + u * (rnd(i, seed + 5) - .5) * 14); } };
  const puff = (u, X, Y, n, s, life, seed, img = "smoke", spread = 200, a = .8) => { if (u < 0 || u > life) return; for (let i = 0; i < n; i++) { const an = rnd(i, seed) * 2 * PI, q = spread * (.3 + rnd(i, seed + 1)) * Math.sqrt(u / life + .02); spr(A[img], X + cos(an) * q, Y + sin(an) * q * .5 - u * 50, s * (.6 + rnd(i, seed + 2) * .7) * (.5 + u / life), rnd(i, seed + 3) * 6 + u * .5, a * (1 - u / life) ** 1.2); } };
  // trailer words, slammed on
  const words = (T, a, b, txt, size, o = {}) => { if (T < a || T > b) return; reset(); const u = T - a, z = (1 + (o.slam || .45) * cl(1 - u / .15) ** 2) * (1 + u * .014), k = Math.min(cl(u / .08), cl((b - T) / .12)); size *= .86; const L = txt.toUpperCase().split("|"); const by = o.y || H - 92; const g0 = x.createRadialGradient(0, 0, 0, 0, 0, 1); g0.addColorStop(0, "rgba(16,4,8,.74)"); g0.addColorStop(.6, "rgba(16,4,8,.4)"); g0.addColorStop(1, "rgba(16,4,8,0)"); if (!o.bare) { x.save(); x.globalAlpha = k; x.translate(W / 2, by - size * .3 - (L.length - 1) * size * .5); x.scale(760, size * 1.35 + (L.length - 1) * size * .6); x.fillStyle = g0; x.fillRect(-1, -1, 2, 2); x.restore(); }
    x.globalAlpha = k; x.translate(W / 2 + jx(T) * .4, by - size * .35); x.scale(z, z); x.textAlign = "center"; x.font = `400 ${size}px Marcellus`; L.forEach((l, i) => { const y = size * .35 - (L.length - 1 - i) * size * 1.12; x.shadowColor = "rgba(10,2,4,.95)"; x.shadowBlur = 16; x.shadowOffsetY = 4; const g = x.createLinearGradient(0, y - size * .75, 0, y + size * .1); g.addColorStop(0, "#fffbe6"); g.addColorStop(.42, "#f9dc85"); g.addColorStop(.62, "#cf962f"); g.addColorStop(1, "#f6cf6c"); x.fillStyle = g; x.fillText(l, 0, y); x.shadowBlur = 0; x.shadowOffsetY = 0; x.fillText(l, 0, y); }); reset(); };
  const bubble = (X, Y, w, txt, size, k, tail = -1) => { if (k <= 0) return; const L = txt.split("|"), h = L.length * size * 1.18 + size * 1.1; x.save(); x.translate(X, Y); x.scale(k, k); x.rotate(-.02); x.shadowColor = "rgba(0,0,0,.45)"; x.shadowBlur = 18; x.shadowOffsetY = 6; x.fillStyle = "#fffdf4"; x.beginPath(); x.roundRect(-w / 2, -h, w, h, size * .8); x.fill(); x.shadowColor = "transparent"; x.beginPath(); x.moveTo(tail * w * .28, -6); x.lineTo(tail * w * .42, size * 1.0); x.lineTo(tail * w * .12, -6); x.fill(); x.fillStyle = "#3a0a12"; x.textAlign = "center"; x.font = `800 ${size}px "Open Sans"`; L.forEach((l, i) => x.fillText(l, 0, -h + size * 1.32 + i * size * 1.18)); x.restore(); };
  if (act) return act({ x, A, cam, fg, plate, star, spr, drop, glow, rays, flash, vig, rain, bolt, dust, burst, puff, words, bubble, reset, shake: (v) => { sh = v; } });
  /* ---------- the trailer ---------- */
  const EMBER = BANG + 1.9; // a spark lands on him, and he is too cool to have felt it
  /** The horn on fire: X, Y = the tip of it, s = how tall the flames are. */
  const blaze = (T, X, Y, s, r = 0) => { if (s <= 0) return; glow(X, Y, s * 1.5, "rgba(255,150,50,.75)", .75 + .15 * sin(T * 31)); for (const [dx, k, p] of [[-.17, .62, 0], [.17, .66, 2], [0, 1, 4]]) { const h = s * k * (1 + .1 * sin(T * 23 + p) + .06 * sin(T * 41 + p)), w = h * .45 * (1 - .08 * sin(T * 23 + p)); x.save(); x.translate(X + dx * s, Y + s * .16); x.rotate(r + .1 * sin(T * 13 + p)); x.drawImage(A.flame, -w / 2, -h, w, h); x.restore(); } for (let i = 0; i < 5; i++) { const p = (T * .9 + i / 5) % 1; spr(A.smoke, X + sin(T * 3 + i) * s * .12 + p * s * .2, Y - s * (.7 + p * 1.1), s * (.25 + p * .6), p * 3 + i, .42 * sin(p * PI)); } };
  /** The hero. shades: 1 on, 0 gone. fire = how tall the flames are, in chips. m = how wide his mouth is open. */
  const hero = (T, X, Y, d, { r = 0, shades = 1, fire = 0, m = 0, dark = 0, tint = "#1a0a08" } = {}) => {
    chr(A.n.steve, X, Y, d, { r, dark, tint }); if (m > 0) chr(A.s.steve, X, Y, d, { r, a: sm(m), dark, tint });
    if (shades > 0) { const f = 1 - shades; x.save(); x.translate(X, Y); x.rotate(r); x.translate(f * d * .2, -d * .07 + f * f * d * 1.5); x.rotate(f * 1.1); x.scale(d / 200, d / 200); x.lineWidth = 5; x.strokeStyle = "#d9a53a"; x.beginPath(); x.moveTo(-62, -12); x.lineTo(62, -12); x.stroke(); for (const s of [-1, 1]) { const g = x.createLinearGradient(0, -20, 0, 34); g.addColorStop(0, "#050508"); g.addColorStop(1, "#3a2a34"); x.fillStyle = g; x.beginPath(); x.moveTo(s * 5, -14); x.lineTo(s * 56, -15); x.quadraticCurveTo(s * 58, 30, s * 32, 30); x.quadraticCurveTo(s * 8, 28, s * 5, -14); x.fill(); x.stroke(); x.fillStyle = "rgba(255,190,110,.6)"; x.beginPath(); x.moveTo(s * 30 - 14, -9); x.lineTo(s * 30 - 4, -9); x.lineTo(s * 30 - 14, 18); x.lineTo(s * 30 - 21, 14); x.fill(); } x.restore(); }
    if (fire > 0) blaze(T, X + sin(r) * d * 1.1, Y - cos(r) * d * 1.1, d * fire, r * .4); };
  /** And round and round he goes. */
  const run = (T, u) => { if (u < .5) return; const p = (u - .5) / 1.25, k = p % 2, X = mix(-160, 1440, k < 1 ? k : 2 - k), hop = abs(sin(T * 13)); reset(); hero(T, X, 400 - hop * 46, 118, { shades: 0, m: 1, fire: .85, r: (k < 1 ? .22 : -.22) + .1 * sin(T * 13) }); };
  const S = [
    [0, (T, u) => { // out of the light he comes
      cam(T, 1.02 + .02 * u, .5, .55); plate("hangar"); const d = mix(130, 215, sm(u / 1.5)), st = abs(sin(T * 4.4)), X = 640 + 14 * sin(T * 4.4), Y = 432 - st * 12; fg(300); glow(640, 330, 520, "rgba(255,240,215,.5)", .5); hero(T, X, Y, d, { r: .07 * sin(T * 4.4), dark: .93 - .6 * sm((u - .5) / .8) }); vig(.55); flash(.6 - u / .4, "#3a0a12"); }],
    [BANG, (T, u) => { // BOOM. He does not look back
      sh = 34 * Math.exp(-u * 1.7) + 5; const v = u < .22 ? u * 2.2 : .484 + (u - .22) * .3; cam(T, 1.06 + .06 * u, .5, .48); plate("boom"); glow(640, 260, 520, "rgba(255,170,60,.8)", .5 + .25 * sin(T * 31)); puff(v, 640, 330, 12, 460, 2.2, 21, "fire", 460, .95); burst(v, 40, ["rock1", "car", "rock2", "fire", "toast", "pretzel", "rock2"], 640, 340, 560, 92, 260, 31, .3);
      const st = abs(sin(u * 3.1)), d = mix(215, 300, sm(u / 4.4)), X = 640 + 20 * sin(u * 3.1), Y = 455 - st * 14, on = T - EMBER; drop(X, 640, d * 1.6, .6); hero(T, X, Y, d, { r: .06 * sin(u * 3.1), dark: .18, tint: "#3a1206", fire: on > 0 ? mix(.12, .5, sm(on / 2.4)) : 0 });
      const e = (EMBER - T) / .8; if (e > 0 && e < 1) { const ex = X + e * 420, ey = Y - d * 1.12 - sin(e * PI) * 130 - e * 40; glow(ex, ey, 60, "rgba(255,170,60,.9)", 1); spr(A.fire, ex, ey, 34, T * 6); } burst(v - .1, 12, ["car", "rock1", "toast"], 640, 330, 900, 190, 200, 71, .2); vig(.4); flash(1.15 - u / .3); }],
    [HOT, (T, u) => { // sniff. What's that smell?
      cam(T, 1.5, .5, .42); plate("boom", "blur(5px) brightness(.6)"); reset(); const off = cl((u - 1.0) / .42), yell = cl((u - 1.62) / .08), sniff = u > .35 && u < .95 ? sin((u - .35) * 31) * 5 : 0, look = sm((u - .3) / .2) * (1 - sm((u - .85) / .15)); sh = yell * 9; hero(T, 640 + jx(T), 505 + sniff - yell * 16, 330 * (1 + .1 * yell), { r: -.1 * look + .05 * sin(T * 40) * yell, shades: u < 1.42 ? 1 - off : 0, m: yell, fire: mix(.5, .72, u / 2.2) + .15 * yell, dark: .08 }); vig(.5); }],
    [TITLE, (T, u) => { // the title, starring everyone in the room
      sh = 26 * Math.exp(-u * 3.4); cam(T, 1.12 + .02 * u, .5, .5); plate("boom", "brightness(.72)"); reset(); rays(640, 240, 1100, 24, T * .2, "rgba(255,215,120,.6)", .45); { x.save(); x.translate(640, 236); x.scale(1, .62); const g = x.createRadialGradient(0, 0, 60, 0, 0, 620); g.addColorStop(0, "rgba(42,5,12,.86)"); g.addColorStop(.55, "rgba(42,5,12,.62)"); g.addColorStop(1, "rgba(42,5,12,0)"); x.fillStyle = g; x.fillRect(-640, -640, 1280, 1280); x.restore(); } /* dark behind the gold */ const z = 1 + 3.4 * cl(1 - u / .17) ** 2 + .012 * u, w = 860 * z; x.save(); x.globalAlpha = cl(u / .08); x.shadowColor = "rgba(20,2,2,.9)"; x.shadowBlur = 34; x.shadowOffsetY = 12; x.drawImage(A.logo, 640 - w / 2 + jx(T), 232 - w * .5625 * .5 + jy(T), w, w * .5625); x.restore(); puff(u - .12, 640, 330, 10, 380, 1.2, 91, "fire", 620, .7); burst(u - .1, 30, ["rock2", "fire", "pop1", "rock1", "pop2"], 640, 250, 760, 50, 800, 95, .4);
      run(T, u); fg(330); A.stars.forEach((n, i) => { const v = u - 1.55 - i * .085, q = cl(v / .3); if (v < 0) return; const h = (1 - q) ** 2 * 320 - (v > .3 ? abs(sin((v - .3) * 6 + i)) * 20 : 0); drop(98 + i * 155, 612, 150, .5); star(i, 98 + i * 155, 548 + h, 112, .08 * sin(T * 5 + i)); }); vig(.4); flash(1 - u / .3); }],
  ];
  return (T) => { let i = S.length - 1; while (i > 0 && T < S[i][0]) i--; sh = 0; reset(); S[i][1](T, T - S[i][0]); const out = (T - END + .4) / .35; if (out > 0) flash(out, "#104230"); };
}
