// Inside Job's intro film: 13 seconds and nobody talks (Kevin 2026-12-26). The Don lifts the silver lid and the cheese is gone. The lights go down, all the eyes go
// left, then right, and then to the one who is covered in crumbs. Then "There's a rat in the family! ... Inside job!" from Rat in the Family.
// lib/film.js plays it. The pictures are the game's own (tools/inside-job/v3), the sound is tools/sounds/shortintros.py cheesegone.
// TO CHANGE THE FILM: edit the scenes, then film the slow TVs' copy again (tools/inside-job/v3/film.cjs) and its still (tools/films/stills.py).
import { PLACE, faceBox } from "./mansion.js";
import { CREW, WHO, face } from "../data/ijcrew.js";

const W = 1600, H = 900, DIR = "/brand/inside-job/", C = 4.5, IN = 18.72, JOIN = 23.05, SKIP = 7.3, END = C + 34.2 - SKIP - IN, // C: when the song starts, IN seconds into it; at JOIN it jumps SKIP seconds on, to its last line
  P = {}; let loading = null;
const LOOKS = ["idle", "talk", "wow", "mad", "rat"], IDS = CREW.map((c) => c.id);
export const get = (n, url) => new Promise((ok) => { const i = new Image(); i.onload = () => { P[n] = i; ok(true); }; i.onerror = () => ok(false); i.src = url || `${DIR}${n}.webp`; });
const FONT = { linguine: "46px 'Abril Fatface'", nonna: "700 40px Merienda", tiny: "38px 'Bowlby One'", dolly: "48px Limelight", vinnie: "58px Yellowtail", bernie: "700 46px 'Courier Prime'", fingers: "46px 'Special Elite'", norman: "600 42px 'Open Sans'" };
export const DINNER_FILM = {
  label: "Inside Job intro film", song: "cheesegone", length: END, video: DIR + "film/intro.mp4", busy: 10.5,
  load: () => (loading ||= Promise.all([...["room", "room-police", "table", "big-dome", ...[0, 1, 2, 3, 4, 5].map((i) => "pic-" + i)].map((n) => get(n)), get("logo", "/brand/games/inside-job.svg"),
    ...["don-idle", "don-talk", "don-wow", "don-mad", ...IDS.flatMap((c) => LOOKS.map((l) => `${c}-${l}`))].map((n) => get(n)),
    Promise.all(["60px 'Abril Fatface'", "600 30px 'Open Sans'", ...Object.values(FONT)].map((f) => document.fonts?.load(f))).then(() => true, () => true)]).then((l) => { const ok = l.every(Boolean); if (!ok) loading = null; return ok; })),
  make: async (ctx) => director(ctx),
};
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, out = (t) => 1 - (1 - clamp(t)) ** 3, spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; };
const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
/** a value that moves through [time, value] points */
const track = (T, pts) => { if (T <= pts[0][0]) return pts[0][1]; for (let i = 1; i < pts.length; i++) if (T < pts[i][0]) { const [a, x] = pts[i - 1], [b, y] = pts[i]; return lerp(x, y, ease((T - a) / (b - a))); } return pts.at(-1)[1]; };

/** The film. act = another film to play instead with the same kit and pictures (lib/ijwinfilm.js): it gets the kit and gives back its own draw(T). */
export function director(X, act) {
  const q = X.canvas.width / W, dark = document.createElement("canvas"); dark.width = 640; dark.height = 360; const D = dark.getContext("2d");
  const SEAT = Object.fromEntries(IDS.map((id, i) => [id, PLACE.seats[i]])), DON = PLACE.don;
  const pic = (n, [x, y, w, h]) => X.drawImage(P[n], x, y, w, h);
  const chip = (id, look, x, y, r, { turn = 0, sx = 1, sy = 1, ghost = 1, crumbs = 0 } = {}) => { const b = faceBox(0, 0, r); X.save(); X.globalAlpha *= ghost; X.translate(x, y + r); X.rotate(turn); X.scale(sx, sy); X.drawImage(P[`${id}-${look}`], b[0], b[1] - r, b[2], b[3]); if (crumbs) crumb(r, crumbs, id.length); X.restore(); };
  /** Bits of cheese all round somebody's mouth. n = how many. */
  function crumb(r, n, seed) { for (let i = 0; i < n; i++) { const a = noise(i * 3 + seed) * 6.283, d = (.2 + .5 * noise(i * 7 + seed)) * r, x = Math.cos(a) * d * 1.05, y = -r + r * .3 + Math.sin(a) * d * .72, w = r * (.035 + .06 * noise(i * 11 + seed)), t = noise(i + seed) * 3; X.save(); X.translate(x, y); X.rotate(t); X.fillStyle = "rgba(90,40,0,.45)"; X.fillRect(-w + r * .012, -w * .8 + r * .02, w * 2, w * 1.7); X.fillStyle = "#e79a1c"; X.beginPath(); X.moveTo(-w, -w * .6); X.lineTo(w * .7, -w); X.lineTo(w, w * .7); X.lineTo(-w * .5, w); X.closePath(); X.fill(); X.fillStyle = "#ffdf6b"; X.beginPath(); X.moveTo(-w * .85, -w * .65); X.lineTo(w * .65, -w * .95); X.lineTo(w * .6, w * .35); X.lineTo(-w * .55, w * .6); X.closePath(); X.fill(); X.restore(); } }
  const beat = (T) => (T < C ? T : T - C + IN - 19.15) / .4575;
  const bob = (T, i, high) => -Math.abs(Math.sin((beat(T) + (i % 2) * .5) * Math.PI)) * high;
  /** the whole room. o: cam [zoom, x, y], look(id, i), hop height, police, lid (0 to 1), cheese, shift(id) */
  function room(T, { cam: [k, cx, cy], look = () => "idle", donLook = "idle", hop = 0, police = 0, lid = null, shift = () => 0, only = null, crumbs = () => 0 } = {}) {
    const hw = 800 / k, hh = 450 / k; cx = clamp(cx, -190 + hw, 1790 - hw); cy = clamp(cy, -104 + hh, 1004 - hh);
    X.save(); X.translate(800, 450); X.scale(k, k); X.translate(-cx, -cy); pic("room", [-200, -112.5, 2000, 1125]);
    if (police) { X.globalAlpha = police; pic("room-police", [-200, -112.5, 2000, 1125]); X.globalAlpha = 1; }
    PLACE.pics.forEach((p, i) => pic("pic-" + i, p));
    chip("don", donLook, DON[0], DON[1] + bob(T, 0, hop * .4), DON[2], { turn: Math.sin(T * 1.3) * .015 });
    IDS.forEach((id, i) => { if (only && !only.includes(id)) return; const [x, y, r] = SEAT[id], j = bob(T, i, hop); chip(id, look(id, i), x + shift(id), y + j, r * (id === "tiny" ? 1.1 : 1), { turn: Math.sin(T * 1.7 + i) * .03 + shift(id) * .006, sy: 1 + j / 900, crumbs: crumbs(id) }); });
    X.drawImage(P.table, -200, 540, 2000, 2000 * P.table.naturalHeight / P.table.naturalWidth);
    PLACE.flames.forEach(([x, y], i) => glow(x, y, 26 + Math.sin(T * 13 + i * 2) * 4, "255,190,80", .9));
    if (lid != null) { if (lid > 0) plate(); if (lid < 1) { const [x, y, w, h] = PLACE.big; X.save(); X.globalAlpha = 1 - clamp((lid - .55) / .45); X.translate(x + w / 2, y + h / 2 - lid * 520); X.rotate(lid * .25); X.drawImage(P["big-dome"], -w / 2, -h / 2, w, h); X.restore(); } }
    X.restore();
  }
  /** The silver plate the cheese was on. */
  function plate() { X.save(); X.translate(800, 702); for (const [w, h, a, b] of [[222, 25, "#5d5f6c", "#f2f3f7"], [205, 19, "#9a9dab", "#5b5d6a"], [176, 13, "#8c8f9e", "#c9ccd8"]]) { const g = X.createLinearGradient(-w, 0, w, 0); g.addColorStop(0, a); g.addColorStop(.45, b); g.addColorStop(1, a); X.fillStyle = g; X.beginPath(); X.ellipse(0, w < 222 ? -5 : 0, w, h, 0, 0, 7); X.fill(); } for (let i = 0; i < 9; i++) { X.fillStyle = i % 3 ? "#ffd75c" : "#e79a1c"; X.beginPath(); X.arc((noise(i) - .5) * 250, -5 + (noise(i + 9) - .5) * 15, 3 + noise(i + 4) * 4, 0, 7); X.fill(); } X.restore(); }
  function glow(x, y, r, rgb, a) { X.save(); X.globalCompositeOperation = "lighter"; const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${rgb},${a})`); g.addColorStop(.35, `rgba(${rgb},${a * .35})`); g.addColorStop(1, `rgba(${rgb},0)`); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); X.restore(); }
  /** darkness with soft holes [x, y, r] in it, in screen places */
  function night(a, holes) { D.setTransform(.4, 0, 0, .4, 0, 0); D.globalCompositeOperation = "source-over"; D.clearRect(0, 0, W, H); D.fillStyle = `rgba(8,7,26,${a})`; D.fillRect(0, 0, W, H); D.globalCompositeOperation = "destination-out"; for (const [x, y, r] of holes) { const g = D.createRadialGradient(x, y, r * .55, x, y, r); g.addColorStop(0, "rgba(0,0,0,1)"); g.addColorStop(1, "rgba(0,0,0,0)"); D.fillStyle = g; D.fillRect(x - r, y - r, r * 2, r * 2); } X.drawImage(dark, 0, 0, W, H); for (const [x, y, r] of holes) glow(x, y, r, "255,226,150", .16); }
  function scrim(a = 1) { const g = X.createLinearGradient(0, 560, 0, 900); g.addColorStop(0, "rgba(28,8,6,0)"); g.addColorStop(.6, `rgba(28,8,6,${.82 * a})`); g.addColorStop(1, `rgba(28,8,6,${.92 * a})`); X.fillStyle = g; X.fillRect(0, 560, W, 340); }
  /** words that pop up on the beat, low on the screen */
  function words(text, T, at, { y = 800, size = 84, fill = "#ffe9b8", font = "'Abril Fatface'", till = 1e9 } = {}) {
    const t = T - at; if (t < 0 || T > till) return; const k = lerp(.6, 1, spring(t / .22)); X.save(); X.globalAlpha = clamp(t / .08) * clamp((till - T) / .12); X.translate(800, y); X.scale(k, k); X.font = `${size}px ${font}`; const w = X.measureText(text).width; if (w > 1420) X.font = `${size * 1420 / w}px ${font}`;
    X.textAlign = "center"; X.textBaseline = "middle"; X.shadowColor = "rgba(0,0,0,.6)"; X.shadowBlur = 14 * q; X.shadowOffsetY = 4 * q; X.fillStyle = fill; X.fillText(text, 0, 0); X.restore();
  }
  const flash = (t, len = .25, c = "255,244,214") => { if (t >= 0 && t < len) { X.fillStyle = `rgba(${c},${.9 * (1 - t / len)})`; X.fillRect(0, 0, W, H); } };
  function money(T, at, n = 60) { const t = T - at; if (t < 0) return; for (let i = 0; i < n; i++) { const a = noise(i) * 2 - 1, v = 700 + noise(i + 99) * 700, x = 800 + a * 900 * Math.min(1, t * .9), y = 760 - v * t + 620 * t * t; if (y > 960) continue; X.save(); X.translate(x, y); X.rotate(a * 5 + t * a * 6); X.scale(1, Math.cos(t * (5 + a * 4) + i)); X.fillStyle = "#a9cf9b"; X.fillRect(-34, -17, 68, 34); X.strokeStyle = "#2f6b3c"; X.lineWidth = 3; X.strokeRect(-29, -12, 58, 24); X.fillStyle = "#2f6b3c"; X.beginPath(); X.arc(0, 0, 8, 0, 7); X.fill(); X.restore(); } }
  if (act) return act({ X, q, P, W, H, pic, chip, glow, scrim, words, flash, money, clamp, lerp, ease, out, spring, noise, track });
  const screen = ([x, y], [k, cx, cy]) => { const hw = 800 / k, hh = 450 / k; cx = clamp(cx, -190 + hw, 1790 - hw); cy = clamp(cy, -104 + hh, 1004 - hh); return [(x - cx) * k + 800, (y - cy) * k + 450]; };
  const GUILTY = "tiny", song = (T) => { const s = T - C + IN; return s < JOIN ? s : s + SKIP; };

  return function draw(T) {
    X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = "source-over"; const s = song(T);
    if (T < 2.5) { // the Don lifts the lid
      const up = clamp((T - 1.05) / .6), seen = T > 1.75; room(T, { cam: [track(T, [[0, 1.75], [1.05, 1.62], [1.7, 1.5], [2.5, 1.44]]), 800, 545], lid: up, hop: seen ? 0 : 3, donLook: seen ? "wow" : "idle", look: () => (seen ? "wow" : "idle") }); if (T > 1.75) flash(T - 1.75, .12);
    } else if (T < C) { // eyes left, eyes right, and then
      const t = T - 2.5, [gx, gy] = SEAT[GUILTY], cam = T > 4.0 ? [2.7 + (T - 4) * .3, gx, gy] : [track(T, [[2.5, 1.0], [4, 1.06]]), 800, 500], look = t < .3 ? 0 : t < .75 ? -1 : t < 1.2 ? 1 : 2, found = T > 4.0; room(T, { cam, lid: 1, donLook: "mad", look: (id) => (id === GUILTY && found ? "talk" : "wow"), crumbs: (id) => (id === GUILTY ? 34 : 0) });
      const [sx, sy] = screen([gx, gy], cam); night(.94 * ease(t / .2), found ? [[sx, sy - 10, 400]] : []); [...IDS.map((id) => SEAT[id]), DON].forEach(([x, y], i) => { const me = IDS[i] === GUILTY; if (me && found) return; const [ex, ey] = screen([x, y - 12], cam), dir = look === 2 ? (me ? 0 : Math.sign(gx - x)) : look; if ((T + i * .13) % 1.5 > .08) eyes(ex, ey, ease(t / .2), dir, found ? 3 : 1.5); }); if (found) flash(T - 4.0, .08);
    } else if (s < 23.05) { chorus(T, s, [[0, "vinnie"], [19.85, "bernie"], [20.55, "nonna"]], 21.2); // "There's a rat, there's a rat, there's a rat in the family!"
    } else { // "Inside job!"
      const t = s - 30.9; room(T, { cam: [track(s, [[30.35, 1.35], [31.3, 1.05], [34.2, 1.14]]), 800, 470], lid: 1, hop: 20, police: Math.floor(T * 3) % 2 ? .9 : .2, donLook: "talk", look: (id, i) => (i % 3 === 1 ? "rat" : "talk"), crumbs: () => 22 }); X.fillStyle = `rgba(20,5,6,${.55 * clamp(t / .1)})`; X.fillRect(0, 0, W, H); money(s, 32.1);
      const k = lerp(1.9, 1, spring(t / .28)), im = P.logo, h = 520, w = h * (im.naturalWidth || 3) / (im.naturalHeight || 2); if (t > -.02) { X.save(); X.globalAlpha = clamp((t + .02) / .06); X.translate(800, 450); X.scale(k, k); glow(0, 0, 620, "255,190,80", .3); X.drawImage(im, -w / 2, -h / 2, w, h); X.restore(); } flash(t, .3); flash(s - 32.15, .2); const out = clamp((T - END + .4) / .35); if (out) { X.fillStyle = `rgba(16,66,48,${out})`; X.fillRect(0, 0, W, H); }
    }
  };
  /** Two eyes in the dark. dir: -1 looking left, 1 right. */
  function eyes(x, y, a = 1, dir = .3, k = 1) { X.save(); X.globalAlpha = a; for (const d of [-1, 1]) { X.fillStyle = "#fff"; X.beginPath(); X.ellipse(x + d * 17 * k, y, 11 * k, 12 * k, 0, 0, 7); X.fill(); X.fillStyle = "#111"; X.beginPath(); X.arc(x + d * 17 * k + dir * 5.5 * k, y + k, 5.5 * k, 0, 7); X.fill(); } X.restore(); }
  /** a torch jumps from face to face. Everyone it lands on is covered in cheese, and a rat for a moment; then the lights come up, and it was all of them. s = where the song is */
  function chorus(T, s, stops, lit) {
    const n = stops.filter(([t]) => s >= t).length - 1, [t0, id] = stops[Math.max(0, n)], up = s >= lit, cam = up ? [track(s, [[lit, 1.3], [lit + 1.8, 1.05]]), 800, 500] : [2.3, SEAT[id][0], SEAT[id][1]];
    room(T, { cam, lid: 1, hop: up ? 40 : 0, donLook: up ? "wow" : "mad", crumbs: () => 26, look: (w, i) => (up ? (Math.floor((s - lit) * 4 + i) % 4 ? "talk" : "rat") : w === id ? (s - Math.max(t0, IN) < .2 ? "wow" : "rat") : "wow") });
    if (!up) { const [x, y] = screen(SEAT[id], cam); night(.93, [[x, y - 20, 350]]); IDS.forEach((w) => { if (w === id) return; const [ex, ey] = screen([SEAT[w][0], SEAT[w][1] - 12], cam); eyes(ex, ey, 1, Math.sign(SEAT[id][0] - SEAT[w][0]), 2.5); }); flash(s - Math.max(t0, IN), .08); } else flash(s - lit, .2);
  }
}
