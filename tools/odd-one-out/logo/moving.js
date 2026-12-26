// Odd One Out's moving logo (Kevin 2026-12-26: "Odd one out... logo needs to be more dynamic"): four versions, each a six-second loop drawn on a 1280 x 720 canvas.
import { splash, foam, wake } from "/js/lib/overboard.js";
export const LOOP = 6;
const P = "/brand/overboard/", W = 1280, H = 720, CAP = 0.7, { sin, cos, abs, PI, exp, max, min } = Math;
const clamp = (v) => max(0, min(1, v)), lerp = (a, b, t) => a + (b - a) * t, ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; };
const w = (t, n = 1, p = 0) => sin((t / LOOP) * PI * 2 * n + p); // a wave that fits the loop n times
const pics = {}, glyphs = {};
export async function load() {
  await Promise.all([document.fonts.load('700 100px "Josefin Sans"'), ...["b0", "shark", "fin", "sea", "cloud-a", "cloud-c"].map((n) => new Promise((ok, no) => { const i = new Image(); i.onload = () => { pics[n] = i; ok(); }; i.onerror = no; i.src = `${P}${n}.webp`; }))]);
}
/** One letter, with a solid edge down its side so it stands up off the card. */
function glyph(ch, h, gold) {
  const key = ch + h + gold; if (glyphs[key]) return glyphs[key];
  const c = document.createElement("canvas"), g = c.getContext("2d"), font = `700 ${h / CAP}px "Josefin Sans"`; g.font = font; const wide = g.measureText(ch).width, pad = 40; c.width = wide + pad * 2; c.height = h + pad * 2;
  g.font = font; g.textBaseline = "alphabetic"; const x = pad, y = pad + h, deep = Math.round(h * 0.075);
  g.shadowColor = "rgba(0,0,0,.55)"; g.shadowBlur = 14; g.shadowOffsetY = 8; g.fillStyle = gold ? "#7c3f08" : "#8f7a58"; g.fillText(ch, x + deep * 0.5, y + deep); g.shadowColor = "transparent";
  for (let i = deep; i > 0; i--) { g.fillStyle = gold ? `rgb(${150 - i * 3},${78 - i * 2},14)` : `rgb(${176 - i * 4},${152 - i * 4},${114 - i * 3})`; g.fillText(ch, x + i * 0.5, y + i); }
  const f = g.createLinearGradient(0, pad, 0, y); if (gold) { f.addColorStop(0.05, "#fff0b4"); f.addColorStop(0.5, "#ffcf5c"); f.addColorStop(1, "#f59f1e"); } else { f.addColorStop(0, "#ffffff"); f.addColorStop(1, "#f3e4c4"); }
  g.fillStyle = f; g.fillText(ch, x, y); return (glyphs[key] = { c, w: wide, h, pad });
}
/** Where the letters of a word go: x is its left end, or its middle with mid. */
function word(s, x, base, h, { gold = false, mid = false, gap = 0.05 } = {}) {
  const gl = [...s].map((ch) => glyph(ch, h, gold)), all = gl.reduce((a, g) => a + g.w, 0) + (s.length - 1) * h * gap; let at = mid ? x - all / 2 : x;
  return gl.map((g) => { const l = { g, x: at + g.w / 2, y: base - h / 2, h }; at += g.w + h * gap; return l; });
}
const put = (X, l, dx = 0, dy = 0, turn = 0, sx = 1, sy = 1) => { X.save(); X.translate(l.x + dx, l.y + dy); X.rotate(turn); X.scale(sx, sy); X.drawImage(l.g.c, -l.g.w / 2 - l.g.pad, -l.h / 2 - l.g.pad); X.restore(); };
/** The balloon: cx, cy = the middle of the round part, d = how wide it is. It swings from its top. */
const balloon = (X, cx, cy, d, turn = 0) => { const k = d / 462; X.save(); X.translate(cx, cy); X.rotate(turn); X.scale(k, k); X.shadowColor = "rgba(0,0,0,.4)"; X.shadowBlur = 14; X.shadowOffsetY = 8; X.drawImage(pics.b0, -260, -262); X.restore(); };
const cloud = (X, n, x, y, wide, a = 1) => { const i = pics["cloud-" + n]; X.globalAlpha = a; X.drawImage(i, x, y, wide, wide * i.height / i.width); X.globalAlpha = 1; };
let tmp;
/** A strip of the game's sea with a rolling top edge, fading away at its ends and underneath. */
function sea(X, t, top, x0 = 20, x1 = 1260, deep = 110, back = 0) {
  tmp ||= Object.assign(document.createElement("canvas"), { width: W, height: H }); const g = tmp.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, W, H); g.save();
  const edge = (x) => top + sin(x / 58 + (t / LOOP) * PI * 4 + back) * 6 + sin(x / 23 - (t / LOOP) * PI * 6) * 2.4;
  g.beginPath(); g.moveTo(x0, H); for (let x = x0; x <= x1; x += 6) g.lineTo(x, edge(x)); g.lineTo(x1, H); g.closePath(); g.clip(); g.drawImage(pics.sea, 0, 60, 1600, 268, -60 + w(t) * 14, top - 34, 1400, deep + 90);
  g.fillStyle = back ? "rgba(6,40,80,.45)" : "rgba(20,110,180,.12)"; g.fillRect(0, 0, W, H); g.restore();
  g.lineWidth = 4; g.strokeStyle = "rgba(225,247,255,.9)"; g.beginPath(); for (let x = x0; x <= x1; x += 6) g.lineTo(x, edge(x)); if (!back) g.stroke();
  g.globalCompositeOperation = "destination-in"; const m = g.createLinearGradient(x0, 0, x1, 0); m.addColorStop(0, "transparent"); m.addColorStop(0.13, "#000"); m.addColorStop(0.87, "#000"); m.addColorStop(1, "transparent"); g.fillStyle = m; g.fillRect(0, 0, W, H);
  const v = g.createLinearGradient(0, top + deep * 0.35, 0, top + deep); v.addColorStop(0, "#000"); v.addColorStop(1, "transparent"); g.fillStyle = v; g.fillRect(0, 0, W, H); X.drawImage(tmp, 0, 0);
}
const fin = (X, x, y, s, d) => { X.save(); X.translate(x, y); X.scale(d * s, s); X.drawImage(pics.fin, -46, -74, 92, 92 * pics.fin.height / pics.fin.width); X.restore(); };

/** A. Lift off: everything leans into the climb, the letters ride the breeze and clouds go by. */
function liftOff(X, t) {
  const by = (n, x, y, wide, turns, a) => { const go = W + wide; const at = W - ((x + (t / LOOP) * go * turns) % go); cloud(X, n, at, y, wide, a * clamp((min(at, W - wide - at) + 10) / 170)); }; // they fade in and out before the edges
  by("a", 500, 60, 520, 1, 0.8); by("c", 1100, 430, 460, 1, 0.7);
  X.save(); X.translate(430, 370); X.rotate(-0.105); X.translate(-430, -370); let n = 0;
  for (const [s, y, h, gold] of [["ODD", 205, 160], ["ONE", 405, 168], ["OUT", 655, 212, true]]) for (const l of word(s, 95 - (h - 160) * 0.3, y, h, { gold })) { const k = n++; put(X, l, w(t, 1, -k * 0.5) * 4, w(t, 2, -k * 0.75) * 9, w(t, 2, -k * 0.75 + 0.9) * 0.035); }
  X.restore(); balloon(X, 985 + w(t, 1) * 20, 205 + w(t, 2, 0.6) * 18, 350, 0.09 + w(t, 1, 1.2) * 0.07); by("a", 60, 560, 420, 1, 0.92);
}
/** B. Overboard: the O of OUT gets thrown out, splashes, and pops back up. */
function overboard(X, t) {
  const TOP = 622, go = t - 1.1, fall = clamp(go / 0.62), hit = t - 1.75, back = clamp((t - 3.7) / 0.6), odd = word("ODD", 170, 178, 150), one = word("ONE", 170, 366, 150), out = word("OUT", 160, 588, 178, { gold: true });
  const wob = t > 0.45 && go < 0 ? sin((t - 0.45) * 26) * 0.1 : 0, kick = go > 0 ? exp(-go * 2.4) * sin(go * 9) : 0, land = back >= 1 ? exp(-(t - 4.3) * 5) * sin((t - 4.3) * 24) : 0;
  sea(X, t, TOP - 10, 0, 1270, 100, 1.4); fin(X, lerp(1130, 380, clamp((t - 1.5) / 2.6)), TOP + 8, 1.25 * clamp(min(t - 1.5, 4.3 - t) * 3), -1);
  [...odd, ...one].forEach((l, k) => put(X, l, 0, w(t, 2, -k * 0.6) * 4 - kick * 8, w(t, 1, k) * 0.012)); out.slice(1).forEach((l, k) => put(X, l, 0, w(t, 2, -k) * 4 - kick * 10, land * 0.06 * (k ? -1 : 1) + (go > -0.1 && go < 0.25 ? -0.09 * sin(clamp((go + 0.1) / 0.35) * PI) : 0)));
  balloon(X, 1005 + w(t) * 14, 196 + w(t, 2) * 9 - kick * 34, 312, 0.05 + w(t, 1, 1) * 0.045 + kick * 0.06);
  const O = out[0]; if (go <= 0) put(X, O, 0, w(t, 2) * 3, wob); else if (hit < 0) put(X, O, -30 * fall, -150 * sin(fall * PI * 0.62) + fall * fall * 260, -fall * 2.4);
  else if (back <= 0) { const bob = 1 - exp(-hit * 2.2) * cos(hit * 6); X.save(); X.beginPath(); X.rect(0, 0, W, TOP + 22); X.clip(); put(X, O, -30, 138 + (1 - bob) * 90 + w(t, 4) * 5, lerp(-2.4, -PI, clamp(hit * 1.6)) + w(t, 3) * 0.12); X.restore(); }
  else put(X, O, -30 * (1 - back), lerp(138, 0, spring(back)) - sin(back * PI) * 70, -PI * (1 - back) + land * 0.12);
  sea(X, t, TOP, 0, 1270, 98); splash(X, O.x - 30, TOP + 6, hit, 0.62, 5); splash(X, O.x - 25, TOP + 6, t - 3.72, 0.42, 9);
}
/** C. Shark bait: OUT is sinking and a shark has a go at the balloon. */
function sharkBait(X, t) {
  const TOP = 612, j = t - 2.7, u = clamp(j / 0.45), up = j < 0 || j > 1.55 ? 0 : j < 0.45 ? 1 - (1 - u) ** 3 : 1 - ease((j - 0.75) / 0.6) * 1.1, dodge = j > 0 ? exp(-max(0, j - 0.35) * 1.5) * ease(j / 0.28) : 0;
  sea(X, t, TOP - 14, 20, 1260, 130, 1.4); const lead = clamp(t / 2.6), away = clamp((t - 4.4) / 1.6); if (j < 0) fin(X, lerp(80, 860, lead), TOP + 10, 1.5 * clamp(t * 3) * clamp(-j * 8), 1); else if (away > 0) fin(X, lerp(1090, 1230, away), TOP + 10, 1.3 * sin(away * PI), 1);
  word("ODD", 95, 188, 162).concat(word("ONE", 95, 392, 162)).forEach((l, k) => put(X, l, 0, w(t, 2, -k * 0.6) * 5, w(t, 1, k) * 0.014));
  if (up > 0) { const wide = 330, hh = wide * pics.shark.height / pics.shark.width; X.save(); X.beginPath(); X.rect(0, -200, W, TOP + 214); X.clip(); X.translate(860, TOP + 20 + hh * (1 - up * 0.86)); X.rotate(lerp(-0.14, 0.16, clamp(j / 1.2))); X.drawImage(pics.shark, -wide / 2, -hh, wide, hh); X.restore(); }
  balloon(X, 985 + w(t) * 10 + dodge * 70, 208 + w(t, 2) * 9 - dodge * 62, 296, 0.03 + w(t, 1, 1) * 0.04 + dodge * 0.2);
  word("OUT", 90, 640, 196, { gold: true }).forEach((l, k) => put(X, l, 0, 4 + w(t, 2, -k * 1.1) * 11, w(t, 2, k * 1.3 + 0.8) * 0.07)); sea(X, t, TOP, 20, 1260, 128);
  splash(X, 860, TOP + 8, j, 0.85, 4); splash(X, 880, TOP + 8, j - 1.15, 0.7, 12); foam(X, 860, TOP + 12, 120, 1, 3, j > 0 && j < 1.8 ? 0.8 : 0);
}
/** D. Carried away: the balloon flies off with OUT swinging underneath. */
function carried(X, t) {
  const a = w(t, 1) * 0.085, lag = w(t, 1, -0.75), cx = 640 + w(t, 1, -0.2) * 16, cy = 128 + w(t, 2) * 9, d = 222, k = d / 462, foot = 620 * k, bx = cx - sin(a) * foot, by = cy + cos(a) * foot;
  word("ODD", 40, 300, 128).forEach((l, n) => put(X, l, 0, w(t, 2, -n * 0.7) * 7 + (n - 1) * -14, -0.11 + w(t, 1, n) * 0.02)); word("ONE", 0, 300, 128).forEach((l, n, all) => put(X, l, 1240 - all[2].x - all[2].g.w / 2, w(t, 2, -n * 0.7 - 2) * 7 + (n - 1) * 14, 0.11 + w(t, 1, n) * 0.02));
  const out = word("OUT", 0, 0, 178, { gold: true, mid: true }), swing = lag * 0.13; X.save(); X.translate(bx, by - 26); X.rotate(-swing); // the word hangs from the basket
  X.strokeStyle = "#d9b37a"; X.lineWidth = 6; X.lineCap = "round"; const drop = 58; out.forEach((l, n) => (n === 1 ? [-0.36, 0.36] : [0]).forEach((q) => { X.beginPath(); X.moveTo(l.x * 0.2 + q * 60, -4); X.lineTo(l.x + q * l.g.w, drop + 24); X.stroke(); }));
  out.forEach((l, n) => { X.save(); X.translate(l.x, drop); X.rotate(-w(t, 1, -1.3 - n * 0.35) * 0.11); put(X, { ...l, x: 0, y: 0 }, 0, 100 + 8, 0); X.restore(); }); X.restore(); balloon(X, cx, cy, d, a);
}
export const VERSIONS = [liftOff, overboard, sharkBait, carried];
export const draw = (X, n, t) => { X.save(); VERSIONS[n](X, ((t % LOOP) + LOOP) % LOOP); X.restore(); };
