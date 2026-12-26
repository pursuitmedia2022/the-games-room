// Lie Detector's music video (Kevin 2026-12-25: "make a music video when they are all dancing that sort of explains this game"):
// all of "Here Comes the Gunge", starring the chips of whoever is playing. Somebody calls a lie the truth, the needle says no, and in goes
// the gunge: three wrong calls and you're wearing it. lib/film.js plays it.
// A beat is .5355 s, the first one at .53. The words of the song are in the notes beside each scene.
// Pictures: tools/truth-machine (scenes.py disco, dial, drip, splat; pack.py), and the game's own laboratory and tanks.
// TO CHANGE THE FILM: edit the scenes, then film the slow TVs' copy again (tools/truth-machine/film.mjs).
import { castOf } from "./film.js";

const W = 1600, H = 900, B = .5355, IN = .53, at = (n) => IN + n * B; // at(n) = when beat n falls
const FACE = "Bungee", TEXT = "Open Sans", GOO = "#9aff6a", DEEP = "#0a2f3a", LIE = "#ff6f66", GOLD = "#ffc04d", CREAM = "#fff6dc";
const DIR = "/brand/truth-machine/", PICS = {}; let loading = null;
const pic = (n, src) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n] = i; done(true); }; i.onerror = () => done(false); i.src = src; });

export const GUNGE_FILM = {
  label: "Lie Detector music video", song: "gungesong", length: 33.2, video: DIR + "film/intro.mp4", busy: 26.4,
  /** Fetch everything the film needs, while people are still in the lobby. */
  load: () => (loading ||= Promise.all([...["room", "prof", "tub", "glass", "goo", "top", "nozzle", "cap", "puddle"].map((n) => pic(n, `${DIR}${n}.webp`)), ...["disco", "dial", "drip", "splat"].map((n) => pic(n, `${DIR}film/${n}.webp`)),
    Promise.all([document.fonts?.load(`100px "${FACE}"`), document.fonts?.load(`800 40px "${TEXT}"`)]).then(() => true, () => true)])
    .then((l) => { const ok = l.every(Boolean); if (!ok) loading = null; return ok; }, () => { loading = null; return false; })),
  make: async (ctx, players) => director(ctx, await castOf(players), Math.floor(Math.random() * Math.max(1, Math.min(8, players.length)))),
};

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const beat = (T) => (T - IN) / B;
const LIGHTS = ["120,255,90", "255,90,190", "70,210,255", "255,200,70"]; // the disco lights, one after another

/** stars = eight chips (the players first). hero = the one who makes the wrong calls.
 *  win: the winner's film (lib/tmwin.js) is given the laboratory, the gunge and the dances, and returns its own draw(T). */
export function director(X, stars, hero, win = null) {
  const q = X.canvas.width / W, rest = [...stars.keys()].filter((i) => i !== hero);
  const line = [...rest.slice(0, 3), hero, ...rest.slice(3)]; // left to right, with the hero in the middle
  const put = (img, ...a) => X.drawImage(img, ...a);
  const camera = (x, y, zoom, turn = 0) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); if (turn) X.rotate(turn); X.translate(-x, -y); };
  const shake = (t, much = 14) => { if (t >= 0 && t < .4) { const k = much * (1 - t / .4) ** 2; X.translate(Math.sin(t * 95) * k, Math.cos(t * 80) * k); } };
  const flash = (t, len = .3, c = "240,255,225") => { if (t >= 0 && t < len) { X.fillStyle = `rgba(${c},${.9 * (1 - t / len) ** 2})`; X.fillRect(0, 0, W, H); } };
  const dim = (a, c = "6,40,52") => { if (a > 0) { X.fillStyle = `rgba(${c},${a})`; X.fillRect(-W, -H, W * 3, H * 3); } };
  const roundBox = (x, y, w, h, r) => { X.beginPath(); X.roundRect(x, y, w, h, r); };

  /* ---------- words ---------- */
  const PAINT = { goo: ["#f4ffd8", GOO, "#4fc422"], gold: ["#fffbe8", "#ffe08a", "#ffae2e"], lie: ["#ffe6e0", "#ff8b84", "#e0303a"], cream: ["#ffffff", CREAM, "#ffe6b0"] };
  function word(text, x, y, size, T, from, { to = 1e9, wide = 1360, turn = 0, align = "center", slam = 1.5, ink = "cream" } = {}) {
    const t = T - from, out = clamp((to - T) / .12); if (t < 0 || out <= 0) return;
    const k = lerp(slam, 1, easeOut(t / .2)) * (1 + .035 * Math.max(0, 1 - ((beat(T) % 1) + 1) % 1 * 3));
    X.save(); X.globalAlpha = clamp(t / .07) * out; X.translate(x, y); if (turn) X.rotate(turn); X.scale(k, k);
    X.font = `${size}px "${FACE}"`; X.textAlign = align; X.textBaseline = "alphabetic"; X.lineJoin = "round";
    const len = X.measureText(text).width; if (len > wide) X.scale(wide / len, wide / len);
    X.strokeStyle = X.fillStyle = "#06222b"; X.lineWidth = size * .2; X.strokeText(text, 0, size * .07); X.strokeText(text, 0, 0);
    const [a, b, c] = PAINT[ink], g = X.createLinearGradient(0, -size * .74, 0, size * .06); g.addColorStop(0, a); g.addColorStop(.45, b); g.addColorStop(1, c); X.fillStyle = g; X.fillText(text, 0, 0); X.restore();
  }

  /* ---------- people, and how they dance ---------- */
  // x, y = the middle of the chip, d = how wide it is. The chip picture is 720 x 750 with a 500 wide chip at 360, 415
  function chip(i, x, y, d, { turn = 0, sx = 1, sy = 1 } = {}) { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); put(stars[i].chip, -d * .72, -d * .83, d * 1.44, d * 1.5); X.restore(); }
  function prof(x, y, d, { turn = 0, sx = 1, sy = 1 } = {}) { const g = PICS.prof, w = d * 1.5, h = w * g.height / g.width; X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); put(g, -w / 2, d / 2 - h, w, h); X.restore(); }
  const shade = (x, y, w, a = .3) => { X.fillStyle = `rgba(3,22,30,${a})`; X.beginPath(); X.ellipse(x, y, w / 2, w * .11, 0, 0, 7); X.fill(); };
  /** One step of a dance: where the chip is off its spot, in its own widths. Everything lands on the beat. */
  const MOVES = {
    hop: (b, i) => { const p = b + (i % 2 ? .5 : 0), s = Math.abs(Math.sin(p * Math.PI)), low = Math.max(0, 1 - s * 4); return { dy: -s * .3, sx: 1 + low * .1, sy: 1 - low * .13, turn: Math.sin(p * Math.PI) * .08 }; },
    twist: (b, i) => { const s = Math.sin(b * Math.PI); return { dx: s * .16, dy: -Math.abs(Math.cos(b * Math.PI)) * .1, turn: s * (i % 2 ? -.34 : .34), sx: 1, sy: 1 }; },
    side: (b) => { const n = Math.floor(b), p = ease((b - n) / .55), x = [0, 1, 2, 1]; return { dx: (lerp(x[((n % 4) + 4) % 4], x[(((n + 1) % 4) + 4) % 4], p) - 1) * .34, dy: -Math.sin(p * Math.PI) * .22, turn: Math.sin(p * Math.PI) * ([1, 1, -1, -1][((n % 4) + 4) % 4]) * .24, sx: 1, sy: 1 }; },
    wave: (b, i) => { const s = Math.max(0, Math.sin((b / 2 - i / 8) * Math.PI * 2)); return { dy: -s * .62, turn: s * .2 * (i % 2 ? 1 : -1), sx: 1, sy: 1 + s * .06 }; },
    flip: (b, i) => { const n = Math.floor(b / 2), p = ease((b / 2 - n) / .5), up = Math.sin(clamp(p) * Math.PI), a = p * Math.PI * 2; return { dy: -up * .75 - (p >= 1 ? Math.abs(Math.sin(b * Math.PI)) * .16 : 0), sx: Math.max(.06, Math.abs(Math.cos(a))), sy: 1, turn: 0 }; }, // spins like a tossed coin
    roll: (b, i) => { const n = Math.floor(b / 2), p = ease((b / 2 - n) / .62); return { dy: -Math.sin(p * Math.PI) * .34, turn: p * Math.PI * 2 * (n % 2 ? -1 : 1), sx: 1, sy: 1 }; },
  };
  function dancer(i, x, y, d, T, move = "hop", { floor = true, n = i, amp = 1 } = {}) {
    const m = { dx: 0, ...MOVES[move](beat(T), n) }; if (floor) shade(x + m.dx * d * amp, y + d * .5, d * (1 + m.dy * .5), .34);
    const o = { turn: m.turn * (move === "roll" ? 1 : amp), sx: m.sx, sy: m.sy }, yy = y + m.dy * d * amp + (1 - m.sy) * d * .5; i === "prof" ? prof(x + m.dx * d * amp, yy, d, o) : chip(i, x + m.dx * d * amp, yy, d, o);
  }

  /* ---------- gunge ---------- */
  const DR = { h: W * 600 / 1600 };
  /** A wall of gunge from the top of the picture down to y, with its drips hanging below that. */
  function wall(y, top = -60) {
    if (y - 170 > top) { const g = X.createLinearGradient(0, y - 900, 0, y); g.addColorStop(0, "#5fc832"); g.addColorStop(.5, "#7fdc4c"); g.addColorStop(1, "#86d65a"); X.fillStyle = g; X.fillRect(-20, top, W + 40, y - 150 - top); }
    put(PICS.drip, 0, 20, 1600, 580, -10, y - 175, W + 20, DR.h * 580 / 600);
  }
  /** The gunge comes down over the old scene (half way at T = when) and off the bottom of the new one. */
  function wipe(T, when, len = .27) {
    const t = T - when; if (t < -len || t > len * 1.5) return;
    if (t < 0) return wall(lerp(-330, H + 190, 1 - easeOut(-t / len) ** 1.2));
    const y = lerp(-60, H + 60, easeIn(t / (len * 1.5)) * .6 + .4 * t / (len * 1.5)); X.save(); X.beginPath(); X.moveTo(-10, H + 500); X.lineTo(-10, y); for (let x = 0; x <= W + 40; x += 16) X.lineTo(x, y + Math.sin(x * .013 + t * 9) * 26 + Math.sin(x * .031) * 14); X.lineTo(W + 10, H + 500); X.closePath();
    const g = X.createLinearGradient(0, y, 0, y + 500); g.addColorStop(0, "#c4ff96"); g.addColorStop(.06, "#86dc56"); g.addColorStop(1, "#5fc832"); X.fillStyle = g; X.fill(); for (let i = 0; i < 16; i++) { const a = noise(i + 11) * W, b = y + 70 + noise(i + 19) * 800, v = 20 + noise(i + 5) * 60; X.fillStyle = "rgba(235,255,210,.55)"; X.beginPath(); X.ellipse(a, b, v * 1.3, v * .22, -.15, 0, 7); X.fill(); } X.restore();
  }
  function splat(x, y, w, t, turn = 0) { if (t < 0) return; const k = spring(t / .26), g = PICS.splat; X.save(); X.translate(x, y); X.rotate(turn); X.scale(k, k); put(g, -w / 2, -w * g.height / g.width / 2, w, w * g.height / g.width); X.restore(); }
  function blobs(x, y, t, n, much, seed = 0) { // bits flying out, and falling
    if (t < 0 || t > 1.4) return; for (let i = 0; i < n; i++) { const a = -Math.PI * (noise(i + seed) * 1.1 - .05), v = much * (.5 + noise(i + seed + 40)), bx = x + Math.cos(a) * v * t, by = y + Math.sin(a) * v * t * 1.25 + 1500 * t * t, r = 7 + noise(i + seed + 80) * 19; X.fillStyle = "#6fd63a"; X.beginPath(); X.arc(bx, by, r, 0, 7); X.fill(); X.fillStyle = "rgba(240,255,215,.75)"; X.beginPath(); X.arc(bx - r * .3, by - r * .35, r * .26, 0, 7); X.fill(); }
  }
  const GUNGE = (T, when, { to = 1e9, y = 430 } = {}) => { const t = T - when; if (t < 0 || T > to) return; splat(800, y, 1500, t, -.05); blobs(800, y, t, 26, 900, 5); word("Gunge!", 800, y + 92, 270, T, when, { to, ink: "cream", slam: 2, turn: -.05, wide: 1050 }); };
  /** Gunge on somebody's head, dripping down their face. */
  function hat(x, y, d, t, turn = 0) { if (t < 0) return; const u = d * .47, k = spring(t / .25); X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(1, k); put(PICS.cap, -1.5 * u, -d * .5 - 1.25 * u, 3 * u, 4 * u); X.restore(); }

  /* ---------- a tank ---------- */
  const lev = (n) => n >= 3 ? 1 : n > 0 ? .08 + n / 3 * .76 : 0;
  /** x = its middle, y = its foot, u = its size (it is 2 u wide and 2.3 high). l = how full, pour = the gunge coming in. */
  function tank(i, x, y, u, T, { l = 0, pour = 0, cap = -1, move = "hop", amp = .3, nozzle = true, n = i, tilt = 0 } = {}) {
    const L = x - 1.5 * u, O = y - 3.292 * u, w = 3 * u, h = 4 * u, all = (p) => put(PICS[p], L, O, w, h), gh = PICS.goo.height, gw = PICS.goo.width;
    X.save(); if (tilt) { X.translate(x, y); X.rotate(tilt); X.translate(-x, -y); } shade(x, y, u * 2.5, .35); all("tub");
    if (pour > 0) { const s = u * .2 * (1 + .1 * Math.sin(T * 40 + i)), y0 = O + .165 * h, y1 = O + lerp(.165, .735 - l * .4, pour) * h, g = X.createLinearGradient(x - s / 2, 0, x + s / 2, 0); g.addColorStop(0, "#4fae1a"); g.addColorStop(.38, "#b6ff70"); g.addColorStop(.6, "#74dc2c"); g.addColorStop(1, "#4fae1a"); X.fillStyle = g; roundBox(x - s / 2, y0, s, y1 - y0, s / 2); X.fill(); if (pour >= 1) { X.fillStyle = "#c4ff96"; X.beginPath(); X.ellipse(x, y1, s * 1.1, s * .32, 0, 0, 7); X.fill(); } }
    const m = { dx: 0, ...MOVES[move](beat(T), n) }, d = 1.302 * u, cx = x + clamp(m.dx, -.12, .12) * d, float = l * .12 * u; chip(i, cx, O + 2.289 * u + m.dy * d * amp - float, d, { turn: m.turn * .6, sx: m.sx, sy: m.sy });
    if (l > 0) { const cut = .743 - l * .402; X.globalAlpha = .52; put(PICS.goo, 0, cut * gh, gw, (1 - cut) * gh, L, O + cut * h, w, (1 - cut) * h); X.globalAlpha = 1; put(PICS.top, L, O + (.243 - l * .402) * h + Math.sin(T * 6 + i) * u * .012, w, h); }
    X.globalAlpha = .62; all("glass"); X.globalAlpha = 1;
    if (nozzle) all("nozzle");
    if (cap >= 0) { X.save(); X.translate(x, O + 1.25 * u); const k = spring(cap / .22); X.scale(1, k); put(PICS.cap, -1.5 * u, -1.25 * u, w, h); X.restore(); X.globalAlpha = clamp(cap * 4); all("puddle"); X.globalAlpha = 1; }
    X.restore();
  }
  function pipe(y, r, bulge = -1) { // the copper pipe over the tanks, with the gunge on its way along it
    const R = bulge < 0 ? r : r * 1.35, g = X.createLinearGradient(0, y - R, 0, y + R); g.addColorStop(0, "#7a3714"); g.addColorStop(.3, "#ffc391"); g.addColorStop(.5, "#d07a42"); g.addColorStop(1, "#5e270c"); X.fillStyle = g;
    if (bulge < 0) { X.fillRect(-300, y - r, W + 600, r * 2); return; }
    X.beginPath(); for (const s of [-1, 1]) for (let k = 0; k <= 90; k++) { const x = s < 0 ? -300 + k * 25 : 1950 - k * 25, w = r * (1 + .75 * Math.exp(-(((x - bulge) / 80) ** 2)) + .45 * Math.exp(-(((x - bulge - 230) / 60) ** 2))); X.lineTo(x, y + s * w); } X.closePath(); X.fill();
  }

  /* ---------- the laboratory ---------- */
  const SCREEN = [440, 176, 716, 250];
  const pulse = (T) => Math.max(0, 1 - (((beat(T) % 1) + 1) % 1) * 1.7); // 1 on the beat, dying away
  function lamps(T, on = 23) { X.fillStyle = "rgba(255,240,180,1)"; for (let i = 0; i < 23; i++) { if (i >= on) break; const lit = (i + Math.floor(beat(T) * 2)) % 2, x = 429.5 + i * 33.65; X.globalAlpha = lit ? 1 : .3; X.beginPath(); X.arc(x, 140.5, 7.5, 0, 7); X.fill(); if (lit) { X.globalAlpha = .28; X.beginPath(); X.arc(x, 140.5, 17, 0, 7); X.fill(); } } X.globalAlpha = 1; }
  function dialSmall(T, a) { X.save(); X.translate(287, 268); X.rotate(a); X.fillStyle = "#14151b"; X.beginPath(); X.moveTo(-5, 6); X.lineTo(0, -66); X.lineTo(5, 6); X.fill(); X.restore(); X.fillStyle = "#c98f3a"; X.beginPath(); X.arc(287, 268, 9, 0, 7); X.fill(); }
  function lab(T, { on = 23, needle = Math.sin(T * 3.1) * .7, glow = 1 } = {}) { put(PICS.room, -200, -180, 2000, 1260); lamps(T, on); dialSmall(T, needle); beams(T, glow); }
  function beams(T, much = 1, y = -140) { // coloured lights from above, swinging and changing on the beat
    if (much <= 0) return; X.save(); X.globalCompositeOperation = "screen"; const n = Math.floor(beat(T));
    for (let i = 0; i < 6; i++) { const x = 50 + i * 300, a = Math.sin(beat(T) * Math.PI / 2 + i * 1.3) * .42, c = LIGHTS[(((i + n) % 4) + 4) % 4], L = 1300; X.save(); X.translate(x, y); X.rotate(a); const g = X.createLinearGradient(0, 0, 0, L); g.addColorStop(0, `rgba(${c},${(.42 + .22 * pulse(T)) * much})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.beginPath(); X.moveTo(-12, 0); X.lineTo(-190, L); X.lineTo(190, L); X.lineTo(12, 0); X.fill(); X.restore(); } X.restore();
  }
  function onScreen(fn) { X.save(); roundBox(...SCREEN, 22); X.clip(); fn(); X.restore(); }
  function print(text, y, size, c, a = 1, face = FACE, weight = 400) { X.globalAlpha = a; X.font = `${weight} ${size}px "${face}"`; X.textAlign = "center"; X.textBaseline = "middle"; X.fillStyle = c; const w = X.measureText(text).width, k = Math.min(1, 650 / w); X.save(); X.translate(798, y); X.scale(k, k); X.fillText(text, 0, 0); X.restore(); X.globalAlpha = 1; }

  /* ---------- the dance floor ---------- */
  const [p0, p1, p2, p3] = [[283, 619.6], [1317, 619.6], [1535, 843], [65, 843]], NOZ = Array.from({ length: 8 }, (_, i) => [369 + i * 123.1, 139]); // back left, back right, front right, front left
  const HM = (() => { const dx1 = p1[0] - p2[0], dx2 = p3[0] - p2[0], sx = p0[0] - p1[0] + p2[0] - p3[0], dy1 = p1[1] - p2[1], dy2 = p3[1] - p2[1], sy = p0[1] - p1[1] + p2[1] - p3[1], det = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / det, h = (dx1 * sy - sx * dy1) / det; return [p1[0] - p0[0] + g * p1[0], p3[0] - p0[0] + h * p3[0], p0[0], p1[1] - p0[1] + g * p1[1], p3[1] - p0[1] + h * p3[1], p0[1], g, h]; })();
  const spot = (u, v) => { const [a, b, c, d, e, f, g, h] = HM, w = g * u + h * v + 1; return [(a * u + b * v + c) / w, (d * u + e * v + f) / w, 1 / w]; }; // u across, v towards us, both 0 to 1
  const SIZE = (v) => 150 / spot(.5, 1)[2] * spot(.5, v)[2]; // how wide a chip is, standing there
  function disco(T, { drip = 0 } = {}) {
    put(PICS.disco, 0, 0, W, H); const n = Math.floor(beat(T)), p = pulse(T); X.save(); X.globalCompositeOperation = "screen";
    for (let r = 0; r < 6; r++) for (let c = 0; c < 12; c++) { const on = ((c + r + n) % 3 + 3) % 3 === 0 || (Math.abs(c - 5.5) + r + n) % 4 < 1, a = on ? .6 + .4 * p : .12, k = LIGHTS[(((c * 3 + r + (n >> 1)) % 4) + 4) % 4], q0 = spot((c + .05) / 12, (r + .06) / 6), q1 = spot((c + .95) / 12, (r + .06) / 6), q2 = spot((c + .95) / 12, (r + .94) / 6), q3 = spot((c + .05) / 12, (r + .94) / 6); X.fillStyle = `rgba(${k},${a})`; X.beginPath(); X.moveTo(q0[0], q0[1]); X.lineTo(q1[0], q1[1]); X.lineTo(q2[0], q2[1]); X.lineTo(q3[0], q3[1]); X.fill(); }
    X.restore(); beams(T, 1, -60);
    if (drip > 0) for (let i = 0; i < 8; i++) { const [x, y] = NOZ[i], y1 = lerp(y, 600, clamp(drip * 2 - noise(i) * .8)), s = 20; if (y1 <= y) continue; const g = X.createLinearGradient(x - s / 2, 0, x + s / 2, 0); g.addColorStop(0, "#4fae1a"); g.addColorStop(.4, "#c4ff86"); g.addColorStop(1, "#4fae1a"); X.fillStyle = g; roundBox(x - s / 2, y, s, y1 - y, s / 2); X.fill(); }
  }
  /** Everyone on the floor: list = [who, u, v], drawn from the back to the front. */
  function troupe(list, T, move, big = 1) { [...list].sort((a, b) => a[2] - b[2]).forEach(([i, u, v, m]) => { const [x, y] = spot(u, v), d = SIZE(v) * big; dancer(i, x, y - d * .5, d, T, m || move, { n: line.indexOf(i) }); }); }

  /* ---------- 0 to 6.2: the band starts, the lights come on, and everybody dances in ---------- */
  function start(T) {
    const z = ease(T / 6), n = beat(T); X.save(); camera(800, lerp(400, 420, z), lerp(.86, .94, z)); lab(T, { on: Math.floor(clamp((T - .1) / 1.9) * 23.99), glow: clamp((T - at(1)) / .3) });
    onScreen(() => { const gone = clamp((T - at(5) + .15) / .15); if (T > IN && gone < 1) { X.globalAlpha = 1 - gone; for (let i = 0; i < 17; i++) { const v = 26 + 170 * Math.abs(Math.sin(n * Math.PI + i * .9)) * (.45 + .55 * noise(i + Math.floor(n * 2))) * clamp((T - IN) / .4); X.fillStyle = i % 2 ? GOO : "#5fd8c0"; roundBox(470 + i * 39, 412 - v, 27, v, 6); X.fill(); } X.globalAlpha = 1; } });
    word("Lie Detector", 798, 334, 104, T, at(5), { wide: 640, ink: "goo" });
    dancer("prof", 798, 74, 124, T, "twist", { floor: false, amp: .8 });
    line.forEach((i, k) => { const from = at(1 + k * .5), v = (T - from) / .5, x = 135 + k * 190, side = k < 4 ? -1 : 1, y = 775; if (v < 0) return; if (v < 1) { const p = clamp(v); shade(lerp(x + side * 600, x, p), y + 84, 150 * p, .3); chip(i, lerp(x + side * 700, x, p), y - Math.sin(p * Math.PI) * 330, 168, { turn: side * (1 - p) * -5 }); } else dancer(i, x, y, 168, T, n < 8 ? "hop" : "side", { n: k }); });
    X.restore(); dim(.5 * (1 - clamp((T - .3) / .3))); flash(T - at(5), .2);
  }
  /* ---------- 6.2 to 7.9: "You said it with a smile" ---------- */
  const CALL = 7.42;
  function button(x, y, w, text, c, c2, down, lit) { const h = 128, d = 20 * (1 - down); X.save(); X.fillStyle = "#06222b"; roundBox(x - w / 2 - 8, y - 8, w + 16, h + 36, 34); X.fill(); X.fillStyle = c2; roundBox(x - w / 2, y + 20, w, h, 28); X.fill(); X.fillStyle = c; roundBox(x - w / 2, y + 20 - d, w, h, 28); X.fill(); X.fillStyle = `rgba(255,255,255,${lit ? .4 : .14})`; roundBox(x - w / 2 + 14, y + 28 - d, w - 28, 34, 17); X.fill(); X.font = `64px "${FACE}"`; X.textAlign = "center"; X.textBaseline = "middle"; X.fillStyle = "#fff"; X.fillText(text, x, y + 88 - d); X.restore(); }
  function claim(T) {
    const t = T - 6.2, p = clamp((T - CALL) / .1), z = ease(t / 1.7); X.save(); shake(T - CALL, 9); X.save(); camera(800, lerp(420, 428, z), lerp(1.16, 1.22, z)); lab(T, { needle: Math.sin(T * 5) * .5, glow: .5 });
    onScreen(() => { print("Truth or lie?", 222, 34, GOO); const s = "Bats are blind."; print(s.slice(0, Math.ceil(clamp((t - .1) / .55) * s.length)), 296, 74, CREAM); }); X.restore();
    button(360, 640, 400, "Truth", "#1fa856", "#0f6a35", p, p > 0); button(1240, 640, 400, "Lie", "#d8303a", "#86141c", 0, false);
    const j = ease((T - 7.1) / .32); dancer(hero, lerp(800, 720, j), 725 - Math.sin(j * Math.PI) * 40, 228, T, "twist", { amp: .55 }); X.restore();
    if (p > 0) for (let i = 0; i < 9; i++) { const a = -Math.PI * i / 8, u = easeOut((T - CALL) / .35); X.strokeStyle = `rgba(200,255,190,${1 - u})`; X.lineWidth = 9; X.lineCap = "round"; X.beginPath(); X.moveTo(360 + Math.cos(a) * (220 + u * 50), 700 + Math.sin(a) * (90 + u * 60)); X.lineTo(360 + Math.cos(a) * (250 + u * 90), 700 + Math.sin(a) * (110 + u * 110)); X.stroke(); }
  }
  /* ---------- 7.9 to 9.1: "but the needle said no" ---------- */
  const NO = 8.56;
  function needle(T) {
    const t = T - 7.88, hit = T - NO, a = hit < 0 ? lerp(-.87, -.45, ease((t - .25) / .3)) + Math.sin(T * 38) * .05 : lerp(-.45, .87, spring(hit / .3)) + Math.sin(T * 50) * .03 * Math.exp(-hit * 5); X.save(); shake(hit - .06, 26);
    X.save(); camera(287, 210, 2.6); put(PICS.room, -200, -180, 2000, 1260); dim(.45); X.restore(); if (hit > 0) dim(.35 * (1 - clamp(hit / .8)), "255,40,40");
    X.save(); X.translate(800, 470); const k = lerp(1.16, 1, easeOut(t / .25)) * (hit > .05 ? 1 + .05 * Math.exp(-hit * 6) : 1); X.scale(k, k); put(PICS.dial, -480, -480, 960, 960);
    X.font = `62px "${FACE}"`; X.textAlign = "center"; X.textBaseline = "middle"; X.fillStyle = "#147a40"; X.fillText("Truth", -170, 90); X.fillStyle = "#c8202c"; X.fillText("Lie", 190, 90);
    X.rotate(a); X.fillStyle = "rgba(60,30,10,.25)"; X.beginPath(); X.moveTo(-10, 50); X.lineTo(10, -322); X.lineTo(34, 50); X.fill(); const g = X.createLinearGradient(-20, 0, 20, 0); g.addColorStop(0, "#484c5a"); g.addColorStop(1, "#101117"); X.fillStyle = g; X.beginPath(); X.moveTo(-20, 44); X.lineTo(-3, -335); X.lineTo(3, -335); X.lineTo(20, 44); X.fill();
    const c = X.createRadialGradient(-10, -10, 4, 0, 0, 42); c.addColorStop(0, "#ffe9b0"); c.addColorStop(1, "#a86a1c"); X.fillStyle = c; X.beginPath(); X.arc(0, 0, 40, 0, 7); X.fill(); X.restore();
    word("It’s a lie!", 800, 770, 190, T, NO + .08, { ink: "lie", slam: 1.9, turn: -.04, wide: 1200 }); X.restore();
  }
  /* ---------- 9.1 to 13.4: "Now there's something green, and it's starting to flow" ---------- */
  function flow(T) {
    const t = T - at(16), l = lev(1) * ease((T - 12.62) / .7), pour = clamp((T - 12.4) / .16) * clamp((13.6 - T) / .2), z = ease((T - 11.6) / 1.2), look = ease((T - 10.3) / .4); X.save(); camera(800, lerp(470, 500, z), lerp(1, 1.1, z)); X.save(); camera(800, 430, 1.12); lab(T, { needle: .87, glow: .4 }); X.restore(); dim(.18);
    pipe(178, 26, lerp(1900, 800, ease((T - 10.35) / 1.95)));
    [[rest[0], 150], [rest[1], 345], [rest[2], 1255], [rest[3], 1450]].forEach(([i, x], n) => { const away = (x < 800 ? -1 : 1) * 26 * ease((T - 12.4) / .2); dancer(i, x + away, 700, 168, T, T < 10.4 ? "side" : "hop", { n, amp: T < 10.4 ? 1 : .5 }); });
    const drop = easeOut(t / .35); tank(hero, 800, lerp(-60, 780, drop), 190, T, { l, pour, move: look < 1 ? "twist" : "hop", amp: .18 }); X.save(); shake(t - .3, 12); X.restore();
    const g = (T - 11.9) / .5; if (g > 0 && g < 1) { X.fillStyle = "#8aec44"; X.beginPath(); X.ellipse(800, 330 + g * g * 260, 11, 16, 0, 0, 7); X.fill(); } X.restore();
    word("Wrong call?", 800, 842, 100, T, at(16) + .5, { to: 11.75 }); word("In goes the gunge", 800, 842, 100, T, 11.8, { ink: "goo" });
  }
  /* ---------- 13.4 to 16.3: the band. Everyone's in a tank, and still dancing ---------- */
  function tanks(T) {
    const n = beat(T) - 24; X.save(); camera(800, 440, 1 + .03 * pulse(T)); lab(T, { glow: .8 }); onScreen(() => { print("Three wrong calls", 262, 60, CREAM, clamp((T - at(24)) / .15)); print("and you’re gunged", 348, 60, GOO, clamp((T - at(26)) / .15)); });
    pipe(497, 11); line.forEach((i, k) => { const was = [0, 1, 0, 1, 0, 1, 1, 0][k], up = [1, 1, 0, 1, 1, 0, 1, 1][k], when = at(24.6 + (k % 4) * .9), l = lerp(lev(was), lev(was + up), ease((T - when - .15) / .6)), pour = up ? clamp((T - when) / .12) * clamp((when + .95 - T) / .15) : 0; tank(i, 121 + k * 194, 846 - Math.max(0, 1 - Math.abs(n - k * .12) * 3) * 40, 93, T, { l, pour, move: n < 3 ? "wave" : "twist", n: k, amp: .35, tilt: Math.sin(beat(T) * Math.PI) * .035 }); }); X.restore(); flash(T - at(24), .16);
  }
  /* ---------- 16.3 to 19.3: "Here comes the gunge... Gunge!" ---------- */
  function chorus(T) {
    const t = T - at(29.5), shout = 18.76; X.save(); shake(T - shout, 24); camera(800, 450, 1.03 + .03 * ease(t / 2.4)); disco(T, { drip: clamp((T - 17.7) / 1) });
    const b = beat(T), sh = Math.sin(b * Math.PI / 2) * .035; troupe([...line.slice(0, 4).map((i, k) => [i, .17 + k * .22 + sh, .3]), ...line.slice(4).map((i, k) => [i, .11 + k * .26 - sh, .86])], T, T < 17.65 ? "side" : "flip", 1.12); X.restore();
    word("Here comes", 800, 250, 150, T, 16.36, { to: shout }); word("the gunge", 800, 400, 170, T, 16.98, { to: shout, ink: "goo" }); GUNGE(T, shout, { y: 330 }); flash(T - shout, .25);
  }
  /* ---------- 19.3 to 21.3: "Down, down, down it comes... Gunge!" ---------- */
  function down(T) {
    const hits = [at(35), at(36), at(37)], full = at(38.05); let l = lev(0); hits.forEach((h, k) => { l = lerp(l, lev(k + 1), ease((T - h - .06) / .34)); }); const n = hits.filter((h) => T >= h).length;
    X.save(); hits.forEach((h) => shake(T - h, 12)); shake(T - full, 28); X.save(); camera(560 + 240, 430, 1.35); lab(T, { needle: .87, glow: .5 }); X.restore(); dim(.2); pipe(96, 30); tank(hero, 800, 838, 226, T, { l, pour: T < full + .3 ? 1 : 0, cap: T - full, move: "twist", amp: .15 }); blobs(800, 300, T - full, 26, 700, 3); X.restore();
    ["1", "2", "3"].forEach((c, k) => { word(c, 270, 500, 380, T, hits[k], { to: hits[k + 1] || full + .5, ink: "lie", slam: 2 }); word("wrong", 270, 610, 90, T, hits[k], { to: hits[k + 1] || full + .5, slam: 1.15 }); word("Down!", 1325, 340 + k * 150, 124, T, hits[k], { to: full, ink: "goo", slam: 1.8, turn: [-.06, .05, -.04][k], wide: 430 }); });
    if (T > full) word("Gunge!", 1325, 500, 150, T, full, { ink: "goo", slam: 2.2, turn: -.06, wide: 440 }); flash(T - full, .2); return n;
  }
  /* ---------- 21.3 to 23.5: "You told a little fib, now you're wearing it, honey" ---------- */
  function wearing(T) {
    const t = T - 21.32, half = at(41), pts = T < half ? 400 : Math.round(lerp(400, 200, easeOut((T - half) / .4))); X.save(); shake(T - half, 14); camera(800, 470, 1.02 + .04 * ease(t / 2)); lab(T, { needle: .87, glow: 1 });
    onScreen(() => { print("Lose half your points", 218, 46, CREAM); X.save(); X.translate(798, 300); const k = 1 + .5 * Math.max(0, 1 - Math.abs(T - half) * 4); X.scale(k, k); X.translate(-798, -300); print(String(pts), 300, 104, T < half ? CREAM : LIE); X.restore(); });
    [[rest[0], 175], [rest[1], 370], [rest[2], 1230], [rest[3], 1425]].forEach(([i, x], n) => dancer(i, x, 735, 160, T, "hop", { n }));
    const b = beat(T), m = MOVES.twist(b, 1), d = 270, x = 800 + m.dx * d * .8, y = 715 + m.dy * d; put(PICS.puddle, 800 - 225, 325, 450, 600); chip(hero, x, y, d, { turn: m.turn * .6 }); hat(x, y, d, .3, m.turn * .6); X.restore();
    for (let i = 0; i < 5; i++) { const p = (T * 1.3 + i * .23) % 1; X.fillStyle = "#7fdc4c"; X.beginPath(); X.ellipse(x - 110 + i * 55, y + 20 + p * p * 150, 7 * (1 - p * .4), 13, 0, 0, 7); X.fill(); }
  }
  /* ---------- 23.5 to 25.7: "Here comes the gunge, and it's cold and it's runny" ---------- */
  function slide(T) {
    const t = T - at(43); X.save(); X.save(); camera(700 + t * 90, 330, 1.3); lab(T, { glow: .8 }); X.restore(); X.translate(800, 500); X.rotate(.2); X.translate(-800, -500);
    const Y = (x) => 610 + Math.sin(x * .0052 + 1) * 74, g = X.createLinearGradient(0, 480, 0, 900); g.addColorStop(0, "#c4ff96"); g.addColorStop(.12, "#8ee65a"); g.addColorStop(1, "#4fae1a"); const bank = (o) => { X.beginPath(); X.moveTo(-300, 1500); for (let x = -300; x <= 1900; x += 30) X.lineTo(x, Y(x) + o + Math.sin(x * .02 - T * 9) * 7); X.lineTo(1900, 1500); X.closePath(); };
    X.fillStyle = "#3d8f14"; bank(-26); X.fill();
    line.forEach((i, k) => { const x = -140 + t * 1250 - k * 250 + 260, s = Math.atan(Math.cos(x * .0052 + 1) * 74 * .0052); if (x < -300 || x > 1950) return; chip(i, x + Math.sin(T * 70 + k) * 3, Y(x) - 74 - Math.abs(Math.sin((beat(T) + k / 2) * Math.PI)) * 34, 176, { turn: s - .22 + Math.sin(beat(T) * Math.PI + k) * .12 }); for (let j = 0; j < 7; j++) { const p = (T * 2.4 + noise(j + k * 9)) % 1; X.fillStyle = "#8ee65a"; X.beginPath(); X.arc(x - 60 - p * 190, Y(x) - 20 - Math.sin(p * Math.PI) * (50 + noise(j) * 90), 12 * (1 - p) + 3, 0, 7); X.fill(); } });
    X.fillStyle = g; bank(14); X.fill(); for (let i = 0; i < 20; i++) { const x = ((noise(i + 60) * 2300 + T * 760) % 2300) - 300, o = 90 + noise(i + 71) * 330, v = 14 + noise(i + 33) * 34; X.fillStyle = "rgba(52,130,14,.28)"; X.beginPath(); X.ellipse(x, Y(x) + o + v * .3, v * 1.2, v, 0, 0, 7); X.fill(); X.fillStyle = "#a4f45a"; X.beginPath(); X.ellipse(x, Y(x) + o, v, v * .86, 0, 0, 7); X.fill(); X.fillStyle = "rgba(255,255,240,.85)"; X.beginPath(); X.ellipse(x - v * .35, Y(x) + o - v * .35, v * .26, v * .16, -.6, 0, 7); X.fill(); }
    X.strokeStyle = "rgba(240,255,215,.6)"; X.lineCap = "round"; for (let i = 0; i < 26; i++) { const x = ((noise(i) * 2300 + T * (900 + noise(i + 3) * 500)) % 2300) - 300, o = 60 + noise(i + 7) * 330; X.lineWidth = 5 + noise(i + 2) * 9; X.beginPath(); X.moveTo(x, Y(x) + o); X.lineTo(x + 70 + noise(i) * 110, Y(x + 100) + o); X.stroke(); } X.restore();
    word("Quick calls", 1040, 175, 118, T, at(43.3), { wide: 860 }); word("score more", 1040, 292, 118, T, at(44), { wide: 860, ink: "gold" });
  }
  /* ---------- 25.7 to 29.1: the dance break ---------- */
  function dance(T) {
    const t = T - at(47), b = beat(T) - 47, ring = 1 - ease((b - 3.1) / .6), a0 = b * .62; X.save(); camera(800, 455, lerp(1.12, 1.03, ease(t / .8)), Math.sin(b * Math.PI / 4) * .012); disco(T);
    const spots = line.map((i, k) => { const a = a0 + k * Math.PI / 4, u1 = .5 + Math.cos(a) * .37, v1 = .56 + Math.sin(a) * .36, row = k % 2, c = k >> 1, u2 = row ? .1 + c * .267 : .19 + c * .207, v2 = row ? .88 : .28; return [i, lerp(u2, u1, ring), lerp(v2, v1, ring)]; });
    if (ring > .02) spots.push(["prof", .5, .56, "twist"]); troupe(spots, T, b < 1.6 ? "hop" : b < 3.1 ? "twist" : b < 4.9 ? "roll" : "wave", 1.12);
    if (ring < .98) { const y = lerp(-140, 210, 0); if (y > 0) prof(800, y, 100); } X.restore();
    word("Twelve claims", 800, 262, 140, T, at(47.2), { to: at(50) }); word("Highest score wins", 800, 262, 140, T, at(50), { ink: "gold" }); flash(t, .16);
  }
  /* ---------- 29.1 to 33.2: "Here comes the gunge... Gunge!" ---------- */
  const END = 31.6;
  function finale(T) {
    const t = T - at(53.5), z = ease(t / 2.4), rise = ease((T - 29.7) / 1.75); X.save(); if (T > 30.4) { const k = 7 * clamp((T - 30.4) / 1.2); X.translate(Math.sin(T * 61) * k, Math.cos(T * 53) * k); } camera(800, lerp(405, 415, z), lerp(.9, .95, z)); lab(T, { glow: 1 });
    dancer("prof", 798, 76, 112, T, "hop", { floor: false }); pipe(497, 11 + 5 * clamp(rise * 3)); line.forEach((i, k) => tank(i, 121 + k * 194, 846, 93, T, { l: rise * .96, pour: clamp((T - 29.5 - noise(k) * .25) / .15), move: "wave", n: k, amp: .35, tilt: Math.sin(beat(T) * Math.PI) * .04 })); X.restore();
    onScreenWords(T);
  }
  function onScreenWords(T) { word("Here comes", 800, 250, 128, T, 29.22, { to: END }); word("the gunge", 800, 385, 150, T, 29.85, { to: END, ink: "goo" }); }
  function under(T) { // everybody's in it now
    const t = T - END, title = 32.12; X.save(); shake(t, 30); const g = X.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#2b8390"); g.addColorStop(1, "#155361"); X.fillStyle = g; X.fillRect(-60, -60, W + 120, H + 120);
    X.save(); X.globalAlpha = .55; camera(800, 380, 1.1); lab(T, { glow: 1 }); X.restore(); wall(150 + Math.sin(T * 2) * 8);
    if (T >= title) splat(800, 375, 1240, .4 + (T - title), .04);
    const S = (x, o) => 776 + o + Math.sin(x * .008 + T * 3 + o) * 13, pool = (o, c0, c1) => { X.beginPath(); X.moveTo(-60, H + 80); for (let x = -60; x <= W + 60; x += 30) X.lineTo(x, S(x, o)); X.lineTo(W + 60, H + 80); X.closePath(); const f = X.createLinearGradient(0, 760 + o, 0, H); f.addColorStop(0, c0); f.addColorStop(.12, c1); f.addColorStop(1, "#4fae1a"); X.fillStyle = f; X.fill(); }; pool(-26, "#6fcf3c", "#5fb82e");
    line.forEach((i, k) => { const p = spring((T - 31.95 - k * .06) / .3), x = 121 + k * 194, m = MOVES.hop(beat(T), k), y = lerp(1010, 722, clamp((T - 31.95 - k * .06) / .3) ? p : 0) + m.dy * 60; chip(i, x, y, 166, { turn: m.turn }); hat(x, y, 166, .3, m.turn); }); pool(34, "#d2ffa8", "#8ee65a");
    for (let i = 0; i < 9; i++) { const p = (T * .8 + noise(i)) % 1, x = noise(i + 20) * W; X.strokeStyle = `rgba(240,255,215,${1 - p})`; X.lineWidth = 4; X.beginPath(); X.arc(x, 860 - noise(i + 9) * 30, 6 + p * 24, 0, 7); X.stroke(); } blobs(800, 640, t, 34, 1100, 9);
    if (T < title) GUNGE(T, END, { y: 410 }); else word("Lie Detector", 800, 440, 176, T, title, { slam: 1.4, wide: 1120 }); X.restore(); flash(t, .3, "200,255,150");
  }

  if (win) return win({ X, q, stars, PICS, camera, shake, flash, dim, word, chip, prof, shade, MOVES, dancer, wall, wipe, splat, blobs, hat, pipe, pulse, lab, onScreen, print, disco, needle, GUNGE });
  const CUTS = [[0, start], [6.2, claim], [7.88, needle], [at(16), flow], [at(24), tanks], [at(29.5), chorus], [at(35), down], [21.4, wearing], [at(43), slide], [at(47), dance], [at(53.5), finale], [END, under]];
  const WIPES = [at(35), at(43), at(53.5)];
  return (T) => {
    X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = "source-over"; let s = CUTS[0][1]; for (const [from, fn] of CUTS) if (T >= from) s = fn;
    X.save(); s(T); X.restore(); WIPES.forEach((w) => wipe(T, w)); if (T > 32.9) dim(.25 * (T - 32.9) / .3);
  };
}
