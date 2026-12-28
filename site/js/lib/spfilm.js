// Spectrum's intro film. Short, and nobody talks (Kevin 2026-12-26: "the videos being shorter using the chorus with no words", and yes to this story): everybody tiptoes round a spotless white
// gallery. Somebody sneezes, and there is one pink splat on the wall. They stare, they grin, and the biggest paint fight ever starts, to the chorus of Splash!
// draw(T) paints the picture T seconds in, so it runs at whatever speed the TV manages and never loses the beat. It stars the chips of whoever is playing.
// A TV that is too slow to draw it gets the same film as a video, with the stand-in chips (brand/spectrum/film/intro.mp4). The sound is tools/sounds/shortintros.py.
// TO CHANGE THE FILM: edit the scenes below, then film the TVs' copy again (tools/spectrum/film.mjs, tools/films/stills.py).
// To drop it altogether, take the playFilm(SPLASH_FILM) call out of games/spectrum.js.
import { AVATARS } from "../data/avatars.js";
import { playerChipCanvas } from "./chips.js";
import { pic, got, loadPaint, paint, washBrushes } from "./sppaint.js";

const LENGTH = 11.4, TICKLE = 2, SNEEZE = 3, GRIN = 3.7, C = 4.4, NAME = C + 4.14; // TICKLE: one of them is about to. C: the chorus starts, and NAME is where it sings the name
const W = 1920, H = 1080, B = 60 / 116; // the picture is laid out at 1920 x 1080; B = one beat of the song
const YELLOW = "#ffc21a", PINK = "#ff3f9d", PURPLE = "#8b3dff", BLUE = "#2f6bff", RED = "#ff4b3e", TEAL = "#19b5d8", ORANGE = "#ff8a1f";
const RAINBOW = ["#ffc233", "#ff8c33", "#ff5c5c", "#f54094", "#c240c7", "#734de6", "#3380f2", "#1abdd1"];
export const PAINT_OF = { "--p1": RED, "--p2": BLUE, "--p3": "#17c07a", "--p4": YELLOW, "--p5": PURPLE, "--p6": ORANGE, "--p7": PINK, "--p8": TEAL };
const ORDER = ["--p1", "--p3", "--p7", "--p2", "--p4", "--p5", "--p8", "--p6"]; // the seats the stand-ins fill first
// the character who stands in for an empty seat of each colour (their old saved ids): Captain Bubbles, Dino Dave, Queen Bea, Chum, MC Nana, Funky Phil, Prince Ribbit, Olaf the Loud
const STAND_IN = { "--p1": "hammer", "--p3": "shield", "--p7": "slipper", "--p2": "fin", "--p4": "gauntlet", "--p5": "vader", "--p8": "tricorn", "--p6": "hover" };
const GROW = [0, 1, 2, 3, 4, 5]; // each splat is six pictures, small to full size
const SHAPES = [...[0, 1, 2, 3].flatMap((k) => GROW.map((f) => `splat${k}-${f}`)), "drip", "balloon"];

let loading = null;
/** Fetch everything the film needs, while people are still in the lobby. */
export function loadFilm() {
  return (loading ||= Promise.all([loadPaint(SHAPES), ...["bench", "logo"].map(pic)])
    .then((l) => { const ok = l.every(Boolean); if (!ok) loading = null; return ok; }));
}

/** The film, for lib/film.js to play. */
export const SPLASH_FILM = { label: "Spectrum intro film", look: "sp-film", song: "sneeze", length: LENGTH, video: "/brand/spectrum/film/intro.mp4", busy: 7.6, load: loadFilm, stop: washBrushes,
  make: async (ctx, players) => director(ctx, await castOf(players)) };

/** For tools/spectrum/film.mjs, which records the video: gives draw(seconds) for a canvas. */
export async function filmDrawer(canvas, players) {
  await loadFilm();
  return director(canvas.getContext("2d"), await castOf(players));
}

/** Eight stars: the players first, then stand-ins in the seats and characters nobody has taken. */
async function castOf(players) {
  const real = players.slice(0, 8).map((p) => ({ color: p.color || "--p4", icon: p.icon }));
  const used = new Set(real.map((p) => p.color)), faces = new Set(real.map((p) => p.icon));
  const spare = AVATARS.map((a) => a.id).filter((id) => !faces.has(id) && !Object.values(STAND_IN).includes(id));
  for (const color of ORDER) if (real.length < 8 && !used.has(color)) {
    const icon = faces.has(STAND_IN[color]) ? spare.shift() : STAND_IN[color];
    real.push({ color, icon });
  }
  const stars = await Promise.all(real.map(async (p) => {
    const [chip, shock, sly] = await Promise.all([null, "shock", "sly"].map((mood) => playerChipCanvas(p.color, p.icon, 720, 750, [-22, -33, 144, 150], mood))); // room for the hats
    return { chip, shock, sly, paint: PAINT_OF[p.color] || PINK };
  }));
  return stars;
}

/* ---------------- the film ---------------- */
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };

function director(X, stars) {
  const q = X.canvas.width / W;

  /* ---------- the paintbox ---------- */
  const shadow = (blur, y, a) => { X.shadowColor = `rgba(20,14,40,${a})`; X.shadowBlur = blur * q; X.shadowOffsetY = y * q; };
  const noShadow = () => { X.shadowColor = "transparent"; X.shadowBlur = 0; X.shadowOffsetY = 0; };
  const put = (img, ...a) => { if (img) X.drawImage(img, ...a); };
  /** A splat of paint, t seconds after it hits. */
  function splat(kind, x, y, size, colour, t, turn = 0) {
    if (t < 0) return;
    X.save(); X.translate(x, y); X.rotate(turn); shadow(16, 7, .28);
    put(paint(`splat${kind}-${Math.min(5, Math.floor(t * 30))}`, colour), -size / 2, -size / 2, size, size);
    X.restore();
  }
  /** Paint running down from a splat. */
  function drip(x, y, w, len, colour, t, takes = 1.6) {
    const now = len * easeOut(t / takes);
    if (t < 0 || now < 4) return;
    const src = Math.min(960, now / (w / 160));
    X.save(); shadow(8, 5, .2);
    put(paint("drip", colour), 0, 972 - src, 160, src, x - w / 2, y, w, src * w / 160);
    X.restore();
  }
  /** One of the stars. */
  function chip(i, x, y, size, { sx = 1, sy = 1, turn = 0, mood } = {}) {
    const tall = size * 750 / 720;
    X.save(); X.translate(x, y); X.rotate(turn); X.scale(sx, sy); shadow(26, 16, .4);
    put(stars[i][mood] || stars[i].chip, -size / 2, -tall / 2, size, tall);
    X.restore();
  }
  function balloon(x, y, size, colour, turn) {
    X.save(); X.translate(x, y); X.rotate(turn); shadow(26, 20, .35);
    put(paint("balloon", colour), -size * .44, -size / 2, size * .88, size);
    X.restore();
  }
  const camera = (x, y, zoom) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); };
  const shake = (t, much = 16) => { if (t >= 0 && t < .35) { const k = much * (1 - t / .35); X.translate(Math.sin(t * 95) * k, Math.cos(t * 80) * k); } };
  const hop = (T, high = 10, off = 0) => -Math.abs(Math.sin((T / B + off) * Math.PI)) * high; // on the beat

  /* ---------- the gallery ---------- */
  const FLOOR = 830, ART = [960, 400], ALL = stars.map((_, i) => i);
  const ROOM = (() => { // white walls, white pictures of nothing, a white floor
    const c = document.createElement("canvas"); c.width = W; c.height = H; const g = c.getContext("2d"), fill = (a, x, y, w, h, up = true) => { const k = g.createLinearGradient(x, y, up ? x : x + w, up ? y + h : y); a.forEach(([p, q]) => k.addColorStop(p, q)); g.fillStyle = k; g.fillRect(x, y, w, h); };
    fill([[0, "#dcdae2"], [.5, "#f4f3f6"], [1, "#fbfafc"]], 0, 0, W, FLOOR); fill([[0, "#cfccd6"], [.12, "#e6e4ea"], [1, "#fbfafd"]], 0, FLOOR, W, H - FLOOR); fill([[0, "#ffffff"], [.8, "#efedf3"], [1, "#bdb9c6"]], 0, FLOOR - 46, W, 46);
    for (const [x, y, w, h] of [[300, 400, 330, 420], [ART[0], ART[1], 660, 470], [1620, 400, 330, 420]]) {
      const l = g.createRadialGradient(x, y - 80, 40, x, y - 80, w * 1.1); l.addColorStop(0, "#ffffff"); l.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = l; g.fillRect(x - w * 1.2, 0, w * 2.4, FLOOR - 46);
      g.save(); g.shadowColor = "rgba(40,30,70,.32)"; g.shadowBlur = 40; g.shadowOffsetY = 22; fill([[0, "#f3d27a"], [.5, "#c9962f"], [1, "#efcb74"]], x - w / 2 - 22, y - h / 2 - 22, w + 44, h + 44); g.restore();
      g.fillStyle = "#8a6420"; g.fillRect(x - w / 2 - 5, y - h / 2 - 5, w + 10, h + 10); fill([[0, "#fdfcfb"], [1, "#f1eef3"]], x - w / 2, y - h / 2, w, h); fill([[0, "#ffffff"], [1, "#e3e0e8"]], x + w / 2 + 48, y + h / 2 - 40, 56, 36);
    } return c; })();
  /** A brass post and its red rope, in front of the big picture. */
  function ropes(shaky = 0) { for (const s of [-1, 1]) { const x = ART[0] + s * 390 + Math.sin(shaky * 40) * 6 * (shaky > 0 && shaky < .4 ? 1 : 0), a = ART[0]; if (s < 0) { X.strokeStyle = "#7d1230"; X.lineWidth = 22; X.lineCap = "round"; X.beginPath(); X.moveTo(x, 690); X.quadraticCurveTo(a, 800, a + 390, 690); X.stroke(); X.strokeStyle = "#c02a50"; X.lineWidth = 9; X.stroke(); }
    const g = X.createLinearGradient(x - 12, 0, x + 12, 0); g.addColorStop(0, "#a87820"); g.addColorStop(.4, "#fff0b8"); g.addColorStop(1, "#8f6416"); X.fillStyle = g; X.fillRect(x - 9, 680, 18, 180); X.beginPath(); X.ellipse(x, 862, 48, 13, 0, 0, 7); X.fill(); X.beginPath(); X.arc(x, 674, 19, 0, 7); X.fill(); } }
  const shade = (x, y, w) => { X.fillStyle = "rgba(60,50,90,.2)"; X.beginPath(); X.ellipse(x, y, w, w * .16, 0, 0, 7); X.fill(); };
  const PLACE = ALL.map((i) => [200 + i * 217, 905]);
  const pink = (T, k = 1) => { splat(3, ART[0] - 20, ART[1] - 10, 300 * k, PINK, T - SNEEZE - .08, .4); drip(ART[0] - 40, ART[1] + 50, 24, 170, PINK, T - SNEEZE - .3, 2); drip(ART[0] + 30, ART[1] + 40, 18, 100, PINK, T - SNEEZE - .45, 2); };

  /* ---------- the scenes ---------- */
  function hush(T) { // shh. Up on their toes, one step at a time
    camera(960, 540, 1 + T * .015); put(ROOM, 0, 0, W, H); ropes();
    ALL.forEach((i) => { const [x, y] = PLACE[i], u = T * 2.6 + (i % 2) * .5, walk = clamp((1.7 - T) * 3), px = x - 300 * (1 - easeOut(T / 1.9)); shade(px, y + 95, 70); chip(i, px, y - Math.abs(Math.sin(u * Math.PI)) * 26 * walk, 250, { turn: Math.sin(u * Math.PI) * .07 * walk, sy: 1.04, sx: .97 }); });
  }
  function tickle(T) { // oh no. Not in here
    const t = T - TICKLE, last = SNEEZE - T, breaths = [[0, .34], [.34, .66], [.66, 1]], [a, b] = breaths.findLast(([q]) => t >= q) || breaths[0], n = breaths.findIndex(([q]) => q === a), up = easeOut((t - a) / (b - a)) * (n + 1) / 3;
    X.save(); camera(700, 560, 1.7); put(ROOM, 0, 0, W, H); X.restore(); [[1, 1690], [2, 230]].forEach(([i, x]) => { shade(x, 1035, 150); chip(i, x, 800, 480, { turn: x < 900 ? .06 : -.06, mood: t > .5 ? "shock" : undefined }); });
    shade(960, 1040, 250); chip(0, 960, 600 - up * 46 + Math.sin(T * 60) * 3 * up, 800, { sx: 1 - up * .05, sy: 1 + up * .1, turn: -up * .13, mood: up > .3 ? "shock" : undefined }); if (last < .06) { X.fillStyle = "rgba(255,255,255,.667)"; X.fillRect(0, 0, W, H); }
  }
  function stare(T) { // one pink splat, on the most expensive nothing in the world
    const t = T - SNEEZE; camera(960, lerp(470, 540, ease(t / .8)), lerp(1.35, 1.02, easeOut(t / .5))); shake(t - .06, 18); put(ROOM, 0, 0, W, H); pink(T); ropes(t);
    ALL.forEach((i) => { const [x, y] = PLACE[i], g = T - GRIN - i * .05, jump = clamp(t / .25), k = t < .25 ? Math.sin(jump * Math.PI) * 60 : 0; shade(x, y + 95, 70); chip(i, x, y - k, 250 * (g > 0 ? 1 + .1 * Math.exp(-g * 8) : 1), { turn: (960 - x) / 960 * .12, mood: g > 0 ? "sly" : "shock" }); });
  }
  const PAINTS = stars.map((s) => s.paint), HITS = Array.from({ length: 26 }, (_, i) => ({ at: .12 + i * B / 4, from: (i * 3) % 8, x: 130 + noise(i * 3 + 1) * 1660, y: 110 + noise(i * 7 + 2) * 620, k: i % 4, size: 420 + noise(i) * 380, turn: noise(i + 8) * 6 }));
  /** What everybody has thrown so far. t: seconds of fighting. */
  function mess(t) { HITS.forEach((h) => { const u = t - h.at, c = PAINTS[h.from]; splat(h.k, h.x, h.y, h.size, c, u, h.turn); if (h.size > 560) drip(h.x - 30, h.y + h.size * .14, 30, 190, c, u - .1); }); }
  function flying(t) { HITS.forEach((h) => { const k = (t - h.at + .34) / .34, [x, y] = PLACE[h.from]; if (k > 0 && k < 1) balloon(lerp(x, h.x, k), lerp(y - 60, h.y, k) - Math.sin(k * Math.PI) * 190, 190 * lerp(1.2, .8, k), PAINTS[h.from], k * 6 + h.from); }); }
  function fight(T) { // "Splash!"
    const t = T - C, s = Math.floor(t / B); camera(960, 540, lerp(1.16, 1.03, easeOut(t / .5)) + .02 * Math.exp(-(t % B) * 7)); shake(t, 24); put(ROOM, 0, 0, W, H); pink(T); splat(0, 960, 420, 1250, PINK, t, .4); mess(t); ropes();
    ALL.forEach((i) => { const [x, y] = PLACE[i], o = (s + i) % 2 ? 1 : -1; shade(x, y + 95, 70); chip(i, x + o * 22, y - Math.abs(Math.sin((t / B + i * .5) * Math.PI)) * 92, 262, { turn: o * .15 }); splat(i % 4, x + (i % 2 ? 40 : -44), y + 24, 120 + noise(i) * 50, PAINTS[(i + 3) % 8], t - .5 - i * .17, i); }); flying(t);
  }
  function duel(T) { // "Give it to me on the floor": two of them, nose to nose
    const t = T - C - 4 * B, l = PAINTS[0], r = PAINTS[1], hits = [.2, .72, 1.24, 1.7]; X.save(); camera(960, 440, 1.5); put(ROOM, 0, 0, W, H); mess(9); X.restore();
    const hurt = (side) => hits.reduce((a, h, n) => (n % 2 === side && t > h ? Math.max(a, Math.exp(-(t - h) * 6)) : a), 0), a = hurt(0), b = hurt(1); shake(Math.min(...hits.map((h) => (t > h ? t - h : 9))), 16);
    chip(0, 540 - a * 90, 590 + hop(T, 30), 860, { turn: .06 - a * .3, mood: a > .3 ? "shock" : "sly" }); chip(1, 1390 + b * 90, 590 + hop(T, 30, .5), 860, { turn: -.06 + b * .3, mood: b > .3 ? "shock" : "sly" });
    hits.forEach((h, n) => { const left = n % 2 === 0, x = (left ? 540 : 1390) + (n > 1 ? 130 : -90), y = n > 1 ? 480 : 700, k = (t - h + .24) / .24, c = left ? r : l; splat(n, x, y, 430, c, t - h, n * 1.4); drip(x - 20, y + 70, 28, 170, c, t - h - .1); if (k > 0 && k < 1) balloon(lerp(left ? 1300 : 640, x, k), lerp(520, y, k) - Math.sin(k * Math.PI) * 150, 330, c, k * 5); });
  }
  const LETTERS = [0, 440, 602, 756, 918, 1080, 1250, 1414, 1920]; // where each letter of the logo starts
  function title(T) { // "Splash! Spectrum!"
    const t = T - NAME, k = spring((t - .1) / .28) * 1.12, logo = got("logo"), z = logo.naturalWidth / 1920; put(ROOM, 0, 0, W, H); shake(t, 26); mess(9);
    for (let i = 0; i < 16; i++) {
      const x = 90 + i * 117 + (noise(i) - .5) * 70, y = i % 2 ? 150 + noise(i + 9) * 110 : 800 + noise(i + 4) * 90, c = RAINBOW[i >> 1];
      splat(i % 4, x, y, 820 + noise(i + 2) * 300, c, t - noise(i + 20) * .18, noise(i) * 6); drip(x, y + 90, 36, 200 + noise(i + 3) * 200, c, t - .35 - noise(i) * .3, 2.2);
    }
    ALL.forEach((i) => { const u = t - .3 - i * .05; if (u > 0) chip(i, PLACE[i][0], 1240 - 320 * spring(u / .35) + hop(T, 24, i * .5), 240, { turn: Math.sin(T * 6 + i) * .07 }); });
    if (t > .1) for (let i = 0; i < 8; i++) { // the letters bounce one after another on the sung name
      const w = t - 1.5 - i * .045, up = w > 0 ? -46 * Math.exp(-w * 5) * Math.abs(Math.sin(w * 11)) : 0, a = LETTERS[i], wide = LETTERS[i + 1] - a;
      X.save(); X.translate(960, 440 + up); X.scale(k, k); shadow(24, 16, .35); put(logo, a * z, 0, wide * z, 800 * z, a - 960, -430, wide, 800); X.restore();
    }
    const out = clamp((T - LENGTH + .5) / .45); if (out) { X.fillStyle = `rgba(16,66,48,${out})`; X.fillRect(-60, -60, W + 120, H + 120); }
  }

  const SCENES = [[0, hush], [TICKLE, tickle], [SNEEZE, stare], [C, fight], [C + 4 * B, duel], [NAME, title]];
  return (T) => {
    X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; noShadow();
    let scene = hush;
    for (const [from, s] of SCENES) if (T >= from - 1e-6) scene = s;
    X.save(); scene(T); X.restore();
  };
}
