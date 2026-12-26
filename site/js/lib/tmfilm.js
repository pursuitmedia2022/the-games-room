// Lie Detector's intro film: 12 seconds and nobody talks (Kevin 2026-12-27: "For the rest you decide on what the premise should be"). Somebody ate the cake. The one in the tank smiles like
// an angel, with icing all round their mouth. The needle creeps over, one bead of sweat, and here comes the gunge. Then it turns out they weren't the only one.
// It stars the chips of whoever is playing. lib/film.js plays it; the sound is tools/sounds/shortintros.py whoatethecake. The song's beat is .5355 s, the first one at .53.
// Pictures: tools/truth-machine (scenes.py disco, dial, drip, splat; pack.py), and the game's own laboratory and tanks.
// TO CHANGE THE FILM: edit the scenes, then film the slow TVs' copy again (tools/truth-machine/film.mjs).
import { castOf } from "./film.js";

const W = 1600, H = 900, B = .5355, IN = .53, at = (n) => IN + n * B; // at(n) = when beat n falls
const S = 4.1, SKIP = 27.835 - 19.275, song = (T) => { const s = T - S + 16.33; return s < 19.275 ? s : s + SKIP; }, when = (s) => S + s - 16.33 - (s > 19.3 ? SKIP : 0); // S: when the song comes in, on "Here comes the gunge". After that line it skips to the last one
const FACE = "Bungee", TEXT = "Open Sans", GOO = "#9aff6a", DEEP = "#0a2f3a", LIE = "#ff6f66", GOLD = "#ffc04d", CREAM = "#fff6dc";
const DIR = "/brand/truth-machine/", PICS = {}; let loading = null;
const pic = (n, src) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n] = i; done(true); }; i.onerror = () => done(false); i.src = src; });

export const GUNGE_FILM = {
  label: "Lie Detector intro film", song: "whoatethecake", length: 12.45, video: DIR + "film/intro.mp4", busy: S + 1.5,
  /** Fetch everything the film needs, while people are still in the lobby. */
  load: () => (loading ||= Promise.all([...["room", "prof", "tub", "glass", "goo", "top", "nozzle", "cap", "puddle"].map((n) => pic(n, `${DIR}${n}.webp`)), ...["disco", "dial", "drip", "splat"].map((n) => pic(n, `${DIR}film/${n}.webp`)), pic("logo", "/brand/games/lie-detector.webp"),
    Promise.all([document.fonts?.load(`100px "${FACE}"`), document.fonts?.load(`800 40px "${TEXT}"`)]).then(() => true, () => true)])
    .then((l) => { const ok = l.every(Boolean); if (!ok) loading = null; return ok; }, () => { loading = null; return false; })),
  make: async (ctx, players) => director(ctx, await castOf(players, ["shock", "flat", "sly"]), Math.floor(Math.random() * Math.max(1, Math.min(8, players.length)))),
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
  function chip(i, x, y, d, { turn = 0, sx = 1, sy = 1, mood, cake } = {}) { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); put(stars[i][mood] || stars[i].chip, -d * .72, -d * .83, d * 1.44, d * 1.5); if (cake) icing(d); X.restore(); }
  /** Icing round somebody's mouth, and a few crumbs. */
  function icing(d) { for (let k = 0; k < 13; k++) { const a = .15 + k / 12 * 2.84, r = d * (.036 + noise(k + 3) * .024), x = Math.cos(a) * d * .2, y = d * .1 + Math.sin(a) * d * .17; X.fillStyle = "#e0568f"; X.beginPath(); X.arc(x, y + d * .008, r, 0, 7); X.fill(); X.fillStyle = "#ff9cc6"; X.beginPath(); X.arc(x, y, r * .92, 0, 7); X.fill(); X.fillStyle = "rgba(255,255,255,.75)"; X.beginPath(); X.arc(x - r * .3, y - r * .35, r * .24, 0, 7); X.fill(); } for (let k = 0; k < 7; k++) { X.fillStyle = ["#ffe14d", "#5fd8ff", "#fff", "#8a4b22"][k % 4]; X.fillRect((noise(k) - .5) * d * .5, d * (.2 + noise(k + 9) * .12), d * .03, d * .014); } }
  function prof(x, y, d, { turn = 0, sx = 1, sy = 1 } = {}) { const g = PICS.prof, w = d * 1.5, h = w * g.height / g.width; X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); put(g, -w / 2, d / 2 - h, w, h); X.restore(); }
  const shade = (x, y, w, a = .3) => { X.fillStyle = `rgba(3,22,30,${a})`; X.beginPath(); X.ellipse(x, y, w / 2, w * .11, 0, 0, 7); X.fill(); };
  /** One step of a dance: where the chip is off its spot, in its own widths. Everything lands on the beat. */
  const MOVES = {
    still: () => ({ dy: 0, sx: 1, sy: 1, turn: 0 }),
    hop: (b, i) => { const p = b + (i % 2 ? .5 : 0), s = Math.abs(Math.sin(p * Math.PI)), low = Math.max(0, 1 - s * 4); return { dy: -s * .3, sx: 1 + low * .1, sy: 1 - low * .13, turn: Math.sin(p * Math.PI) * .08 }; },
    twist: (b, i) => { const s = Math.sin(b * Math.PI); return { dx: s * .16, dy: -Math.abs(Math.cos(b * Math.PI)) * .1, turn: s * (i % 2 ? -.34 : .34), sx: 1, sy: 1 }; },
    side: (b) => { const n = Math.floor(b), p = ease((b - n) / .55), x = [0, 1, 2, 1]; return { dx: (lerp(x[((n % 4) + 4) % 4], x[(((n + 1) % 4) + 4) % 4], p) - 1) * .34, dy: -Math.sin(p * Math.PI) * .22, turn: Math.sin(p * Math.PI) * ([1, 1, -1, -1][((n % 4) + 4) % 4]) * .24, sx: 1, sy: 1 }; },
    wave: (b, i) => { const s = Math.max(0, Math.sin((b / 2 - i / 8) * Math.PI * 2)); return { dy: -s * .62, turn: s * .2 * (i % 2 ? 1 : -1), sx: 1, sy: 1 + s * .06 }; },
    flip: (b, i) => { const n = Math.floor(b / 2), p = ease((b / 2 - n) / .5), up = Math.sin(clamp(p) * Math.PI), a = p * Math.PI * 2; return { dy: -up * .75 - (p >= 1 ? Math.abs(Math.sin(b * Math.PI)) * .16 : 0), sx: Math.max(.06, Math.abs(Math.cos(a))), sy: 1, turn: 0 }; }, // spins like a tossed coin
    roll: (b, i) => { const n = Math.floor(b / 2), p = ease((b / 2 - n) / .62); return { dy: -Math.sin(p * Math.PI) * .34, turn: p * Math.PI * 2 * (n % 2 ? -1 : 1), sx: 1, sy: 1 }; },
  };
  function dancer(i, x, y, d, T, move = "hop", { floor = true, n = i, amp = 1, mood, cake } = {}) {
    const m = { dx: 0, ...MOVES[move](beat(T), n) }; if (floor) shade(x + m.dx * d * amp, y + d * .5, d * (1 + m.dy * .5), .34);
    const o = { turn: m.turn * (move === "roll" ? 1 : amp), sx: m.sx, sy: m.sy, mood, cake }, yy = y + m.dy * d * amp + (1 - m.sy) * d * .5; i === "prof" ? prof(x + m.dx * d * amp, yy, d, o) : chip(i, x + m.dx * d * amp, yy, d, o);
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
  function tank(i, x, y, u, T, { l = 0, pour = 0, cap = -1, move = "hop", amp = .3, nozzle = true, n = i, tilt = 0, mood, cake, turn = 0 } = {}) {
    const L = x - 1.5 * u, O = y - 3.292 * u, w = 3 * u, h = 4 * u, all = (p) => put(PICS[p], L, O, w, h), gh = PICS.goo.height, gw = PICS.goo.width;
    X.save(); if (tilt) { X.translate(x, y); X.rotate(tilt); X.translate(-x, -y); } shade(x, y, u * 2.5, .35); all("tub");
    if (pour > 0) { const s = u * .2 * (1 + .1 * Math.sin(T * 40 + i)), y0 = O + .165 * h, y1 = O + lerp(.165, .735 - l * .4, pour) * h, g = X.createLinearGradient(x - s / 2, 0, x + s / 2, 0); g.addColorStop(0, "#4fae1a"); g.addColorStop(.38, "#b6ff70"); g.addColorStop(.6, "#74dc2c"); g.addColorStop(1, "#4fae1a"); X.fillStyle = g; roundBox(x - s / 2, y0, s, y1 - y0, s / 2); X.fill(); if (pour >= 1) { X.fillStyle = "#c4ff96"; X.beginPath(); X.ellipse(x, y1, s * 1.1, s * .32, 0, 0, 7); X.fill(); } }
    const m = { dx: 0, ...MOVES[move](beat(T), n) }, d = 1.302 * u, cx = x + clamp(m.dx, -.12, .12) * d, float = l * .12 * u; chip(i, cx, O + 2.289 * u + m.dy * d * amp - float, d, { turn: m.turn * .6 + turn, sx: m.sx, sy: m.sy, mood, cake });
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

  /* ---------- the big needle, for the winner's film ---------- */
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

  if (win) return win({ X, q, stars, PICS, camera, shake, flash, dim, word, chip, prof, shade, MOVES, dancer, wall, wipe, splat, blobs, hat, pipe, pulse, lab, onScreen, print, disco, needle, GUNGE });

  /* ---------- the intro film. s = the song's own time ---------- */
  const DROP = 18.62, AGAIN = when(27.835), LAST = when(30.86), CREEP = [[0, -.75], [1.15, -.3], [1.95, .1], [2.75, .42], [3.35, .87]]; // where the needle is, and when it moves on
  const swing = (T) => { let a = -.75; CREEP.forEach(([t, v]) => { if (T >= t) a = lerp(a, v, spring((T - t) / .22)); }); return a + Math.sin(T * 45) * .012; };
  /** A slice of cake with a bite out of it, on the machine's screen. */
  function cake(x, y, z) { X.save(); X.translate(x, y); X.scale(z, z); X.fillStyle = "#dff4ea"; X.beginPath(); X.ellipse(0, 62, 128, 20, 0, 0, 7); X.fill(); X.beginPath(); X.moveTo(-200, -130); X.lineTo(66, -130); X.arc(98, -46, 34, -Math.PI / 2, Math.PI / 2, true); X.arc(100, 12, 28, -Math.PI / 2, Math.PI / 2, true); X.lineTo(100, 100); X.lineTo(-200, 100); X.clip();
    X.fillStyle = "#f3c98a"; X.beginPath(); X.moveTo(-96, -20); X.lineTo(84, -44); X.lineTo(84, 58); X.lineTo(-96, 58); X.fill(); X.fillStyle = "#ff9cc6"; X.fillRect(-96, 10, 180, 15); X.beginPath(); X.moveTo(-104, -14); X.lineTo(-10, -68); X.lineTo(92, -44); X.lineTo(92, -26); X.quadraticCurveTo(70, -6, 48, -24); X.quadraticCurveTo(24, 6, 0, -20); X.quadraticCurveTo(-28, 12, -52, -14); X.quadraticCurveTo(-78, 14, -104, -14); X.fill(); X.fillStyle = "#e0303a"; X.beginPath(); X.arc(-14, -72, 17, 0, 7); X.fill(); X.restore(); }
  function sign(text, x, y, size, c) { X.font = `${size}px "${FACE}"`; X.textAlign = "center"; X.textBaseline = "middle"; X.fillStyle = c; X.fillText(text, x, y); }
  const crowd = [[rest[0], 130], [rest[1], 318], [rest[2], 505], [rest[3], 1095], [rest[4], 1282], [rest[5], 1470]];
  function asked(T) { // who ate the cake? Me? Never
    const a = swing(T), lie = T - 3.35, near = ease((T - .55) / .6) * (1 - ease((T - 2.55) / .35)); X.save(); shake(lie, 12); X.save(); camera(800, lerp(450, 610, near), lerp(1, 1.62, near)); put(PICS.room, -200, -180, 2000, 1260); lamps(0, Math.floor(clamp(T / .5) * 23.99)); dialSmall(T, a); dim(.12); if (lie > 0 && Math.sin(lie * 26) > 0) dim(.16, "255,40,40");
    onScreen(() => { cake(640, 300, 1.12); sign(lie > 0 ? "!" : "?", 955, 308, 190, lie > 0 ? LIE : GOO); });
    pipe(96, 30); crowd.forEach(([i, x]) => dancer(i, x, 735, 176, T, "still", { mood: lie > 0 ? "sly" : "flat" }));
    tank(hero, 800, 850, 210, T, { mood: lie > 0 ? "shock" : "", cake: true, move: "still", turn: lie > 0 ? Math.sin(T * 60) * .04 : Math.sin(T * 2.6) * .09 });
    const sweat = (from, side) => { const t = T - from; if (t < 0 || lie > .5) return; const x = 800 + side * 84, y = 598 + Math.max(0, t - .45) ** 2 * 60, r = 15 * spring(t / .3); X.fillStyle = "#bfeaff"; X.strokeStyle = "#3a9fd0"; X.lineWidth = 3; X.beginPath(); X.moveTo(x, y - r * 1.8); X.quadraticCurveTo(x + r * 1.3, y, x, y + r); X.quadraticCurveTo(x - r * 1.3, y, x, y - r * 1.8); X.fill(); X.stroke(); }; sweat(1.35, 1); sweat(2.1, -1); X.restore();
    const z = spring((T - .75) / .3) * (1 - ease((T - 2.6) / .25)); if (z > .01) { X.translate(1370, 250); X.scale(z * .42, z * .42); put(PICS.dial, -480, -480, 960, 960); sign("Truth", -170, 90, 62, "#147a40"); sign("Lie", 190, 90, 62, "#c8202c"); X.rotate(a); X.fillStyle = "#1b1d26"; X.beginPath(); X.moveTo(-24, 44); X.lineTo(-4, -335); X.lineTo(4, -335); X.lineTo(24, 44); X.fill(); X.fillStyle = "#d9a040"; X.beginPath(); X.arc(0, 0, 42, 0, 7); X.fill(); } X.restore();
  }
  function comes(T) { // "Here comes the gunge... Gunge!"
    const s = song(T), hit = s - DROP, close = ease((s - 17.4) / .8); X.save(); shake(hit, 24); camera(800, lerp(450, 480, close), lerp(1, 1.12, close)); lab(s, { needle: .87, glow: .8 }); dim(.1); onScreen(() => { cake(640, 300, 1.12); sign("!", 955, 308, 190, LIE); });
    pipe(96, 30, hit < 0 ? lerp(-300, 800, clamp((s - 16.33) / (DROP - 16.4))) : -1); crowd.forEach(([i, x], k) => dancer(i, x, 735, 176, s, hit > 0 ? "hop" : "side", { n: k, amp: hit > 0 ? 1 : .5, mood: hit > 0 ? "" : "sly" }));
    tank(hero, 800, 850, 210, s, { mood: "shock", cake: hit < .1, move: "still", turn: hit < 0 ? Math.sin(T * 60) * .05 : 0, l: hit > 0 ? ease(hit / .5) : 0, pour: clamp((hit + .12) / .12), cap: hit }); blobs(800, 420, hit, 34, 900, 3); X.restore(); flash(hit, .2);
  }
  function also(T) { // everybody has a good laugh, until the needle goes round again
    const s = song(T), turn = s - 28.55, fill = s - 29.6; X.save(); if (fill > .5) { const k = 7 * clamp((fill - .5) / .5); X.translate(Math.sin(T * 61) * k, Math.cos(T * 53) * k); } camera(800, 425, .97); lab(s, { needle: turn > 0 ? .87 : lerp(.87, -.8, ease((s - 27.9) / .3)), glow: 1 });
    onScreen(() => { cake(turn > 0 ? 800 : 640, 300, 1.12); if (turn > 0) [490, 600, 1000, 1110].forEach((x, i) => sign("!", x, 308 - Math.abs(Math.sin(beat(s) * Math.PI + i)) * 14, 130, LIE)); });
    pipe(497, 11 + 5 * clamp(fill * 3)); line.forEach((i, k) => { const me = i === hero, x = 121 + k * 194, down = me ? 0 : lerp(1000, 0, easeOut((turn + .25 - k * .025) / .28)); if (!me && turn < 0) dancer(i, x, 755, 150, s, "hop", { n: k, cake: s > 28.2 });
      if (down < 990) tank(i, x, 846 - down, 93, s, { l: me ? 1 : ease(fill / 1.1) * .96, pour: me ? 0 : clamp((fill - noise(k) * .2) / .15), cap: me ? 1 : -1, move: turn < 0 ? "hop" : "still", n: k, amp: .35, mood: me ? "sly" : "shock", cake: !me }); }); X.restore(); if (turn > 0) dim(.25 * (1 - clamp(turn / .4)), "255,40,40");
  }
  function under(T) { // and that's everybody
    const t = T - LAST, s = song(T); X.save(); shake(t, 26); const g = X.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#2b8390"); g.addColorStop(1, "#155361"); X.fillStyle = g; X.fillRect(-60, -60, W + 120, H + 120); X.save(); X.globalAlpha = .55; camera(800, 380, 1.1); lab(s, { glow: 1 }); X.restore(); wall(130 + Math.sin(T * 2) * 8);
    const w = 590, h = w * PICS.logo.height / PICS.logo.width, k = spring((t - .08) / .32) * (1 + .03 * pulse(s)); if (t > .08) { X.save(); X.translate(800, 310); X.scale(k, k); put(PICS.logo, -w / 2, -h / 2, w, h); X.restore(); }
    const Y = (x, o) => 786 + o + Math.sin(x * .008 + T * 3 + o) * 13, pool = (o, c0, c1) => { X.beginPath(); X.moveTo(-60, H + 80); for (let x = -60; x <= W + 60; x += 30) X.lineTo(x, Y(x, o)); X.lineTo(W + 60, H + 80); X.closePath(); const f = X.createLinearGradient(0, 760 + o, 0, H); f.addColorStop(0, c0); f.addColorStop(.12, c1); f.addColorStop(1, "#4fae1a"); X.fillStyle = f; X.fill(); }; pool(-26, "#6fcf3c", "#5fb82e");
    line.forEach((i, k) => { const m = MOVES.hop(beat(s), k), x = 121 + k * 194, y = lerp(1010, 752, spring((t - .15 - k * .04) / .3)) + m.dy * 60; chip(i, x, y, 158, { turn: m.turn, mood: i === hero ? "sly" : k % 2 ? "flat" : "shock" }); hat(x, y, 158, .3, m.turn); }); pool(34, "#d2ffa8", "#8ee65a"); blobs(800, 640, t, 34, 1100, 9); X.restore(); flash(t, .25, "200,255,150");
  }
  const CUTS = [[0, asked], [S, comes], [AGAIN, also], [LAST, under]];
  return (T) => {
    X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = "source-over"; const scene = CUTS.findLast(([a]) => T >= a)?.[1] || asked; X.save(); scene(T); X.restore(); wipe(T, LAST, .22);
    const out = clamp((T - GUNGE_FILM.length + .45) / .42); if (out) { X.fillStyle = `rgba(16,66,48,${out})`; X.fillRect(0, 0, W, H); }
  };
}
