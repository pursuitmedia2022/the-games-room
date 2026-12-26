// Phony's winner's film, "Mask Under a Mask" (Kevin's pick 2026-12-26): at the masked ball everybody wants to see the winner's face, but there is always another mask under the mask.
// It is Phony's song Everybody's Lovely from start to finish, with no talking (Kevin: "more... music and fun", "Doesnt need much of a premise"). It stars whoever has the top
// score; everybody else is a guest. lib/film.js plays it. The song with its few effects is tools/sounds/maskfilm.py, the ballroom, the wings and the silly masks are tools/phony/ball.py.
// TO CHANGE IT: edit the scenes, then film the slow TVs' copy again (tools/phony/winfilm.mjs).
import { castOf } from "./film.js";

const { sin, cos, abs, PI, floor, min, max, exp } = Math;
const W = 1600, H = 900, LEN = 27.6, B = 60 / 117.6, beatAt = (n) => .44 + n * B; // the song has a beat here
const COLOURS = ["#e0262f", "#1f6fe5", "#18a04a", "#f2b705", "#7b3fc4", "#f07a13", "#e8368f", "#0fa3a3"]; // the feathers of mask 1 to 8
const DIR = "/brand/phony/", P = {}; let loading = null;
const FILES = { hall: DIR + "film/hall.webp", wing: DIR + "film/wing.webp", ...Object.fromEntries(["groucho", "bag", "pumpkin", "pig"].map((n) => [n, `${DIR}film/${n}.webp`])), ...Object.fromEntries(COLOURS.map((_, i) => ["m" + i, `${DIR}mask-${i + 1}.webp`])), puff: "/brand/motive/film/puff.webp", duster: "/brand/motive/film/duster.webp", logo: "/brand/games/phony.svg" };
const pic = ([k, src]) => new Promise((done) => { const i = new Image(); i.onload = () => { P[k] = i; done(true); }; i.onerror = () => done(false); i.src = src; });
export const loadBall = () => (loading ||= Promise.all([...Object.entries(FILES).map(pic), document.fonts?.load('700 60px "Cinzel Decorative"').then(() => true, () => true)]).then((l) => { const ok = l.every(Boolean); if (!ok) loading = null; return ok; }));

/** best = everybody with the top score. */
export const maskFilm = (best) => ({ label: "The winner's film", song: "maskfilm", length: LEN, video: DIR + "film/win.mp4", busy: 24, look: "ball", load: loadBall,
  make: async (ctx, players) => maskBall(ctx, await castOf([...best, ...players.filter((p) => !best.includes(p))]), min(8, max(1, best.length)), best.map((p) => p.name || "You")) });

const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, easeOut = (t) => 1 - (1 - clamp(t)) ** 3, easeIn = (t) => clamp(t) ** 3;
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; };
const noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - floor(s); };

/** The ballroom, its guests and their masks: what the winner's film and the intro (lib/pnfilm.js) are drawn with. */
export function ballroom(X, stars) {
  const q = X.canvas.width / W;
  const camera = (x, y, zoom, turn = 0) => { const w = W / 2 / zoom, h = H / 2 / zoom; x = clamp(x, w, W - w); y = clamp(y, h, H - h); X.translate(W / 2, H / 2); X.scale(zoom, zoom); if (turn) X.rotate(turn); X.translate(-x, -y); };
  const shake = (t, much = 14) => { if (t >= 0 && t < .4) { const k = much * (1 - t / .4) ** 2; X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const fill = (c, a = 1) => { if (a <= 0) return; X.globalAlpha = clamp(a); X.fillStyle = c; X.fillRect(-W, -H, W * 3, H * 3); X.globalAlpha = 1; };
  const flash = (t, len = .22, c = "#fff4dc") => { if (t >= 0 && t < len) fill(c, .85 * (1 - t / len) ** 2); };
  const scene = (paint) => { X.save(); paint(); X.restore(); }, hall = () => X.drawImage(P.hall, 0, 0, W, H);
  const at = (x, y, z = 0) => { const s = 1300 / (13 + y); return [800 + x * s, 450 - (z - 3.1) * s, s]; }; // a place in the ballroom, on the screen

  /* ---------- faces and masks ---------- */
  const shadow = (x, y, w, a = .35) => { X.save(); X.translate(x, y); X.scale(1, .17); const g = X.createRadialGradient(0, 0, 0, 0, 0, w * .6); g.addColorStop(0, `rgba(8,8,40,${a})`); g.addColorStop(.6, `rgba(8,8,40,${a * .7})`); g.addColorStop(1, "rgba(8,8,40,0)"); X.fillStyle = g; X.beginPath(); X.arc(0, 0, w * .6, 0, 7); X.fill(); X.restore(); };
  const TINT = {};
  const tinted = (c) => (TINT[c] ||= (() => { const i = P.wing, s = document.createElement("canvas"); s.width = i.width; s.height = i.height; const g = s.getContext("2d"); g.drawImage(i, 0, 0); g.globalCompositeOperation = "multiply"; g.fillStyle = c; g.fillRect(0, 0, s.width, s.height); g.globalCompositeOperation = "destination-in"; g.drawImage(i, 0, 0); return s; })());
  const colourOf = (kind) => (kind[0] === "m" ? COLOURS[+kind.slice(1)] : { groucho: "#8a8fa8", bag: "#c9965c", pumpkin: "#f07a1c", pig: "#ff9ab8" }[kind] || "#f0c565");
  /** A pair of wings, w = how long one is. flap in radians of the beat. */
  function wings(w, flap, c) { const i = tinted(c), h = w * i.height / i.width, a = sin(flap); for (const s of [-1, 1]) { X.save(); X.scale(s, 1); X.translate(w * .28, 0); X.rotate(-.15 - a * .62); X.scale(1, .8 + .35 * a); X.drawImage(i, -w * .164, -h * .538, w, h); X.restore(); } }
  /** Any mask, the middle of the face at 0, 0. d = how wide the chip under it is. "face" and a number = a picture of somebody else. */
  function paintMask(kind, d) {
    if (kind[0] === "m") { const w = d * 1.18, h = w * 368 / 518; X.drawImage(P[kind], -w * .397, -h * .69, w, h); }
    else if (kind.startsWith("face")) { const s = stars[+kind.slice(4)].chip, z = d * 1.5; X.fillStyle = "#fff"; X.beginPath(); X.arc(0, 0, d * .57, 0, 7); X.fill(); X.drawImage(s, -z / 2, -z * 415 / 720, z, z * 750 / 720); X.strokeStyle = "#e8dcc0"; X.lineWidth = d * .03; X.beginPath(); X.moveTo(-d * .56, 0); X.lineTo(-d * .66, -d * .04); X.moveTo(d * .56, 0); X.lineTo(d * .66, -d * .04); X.stroke(); }
    else if (kind) { const w = d * (kind === "groucho" ? 1.36 : 1.58); X.drawImage(P[kind], -w / 2, -w / 2 - (kind === "groucho" ? -.03 : .03) * d, w, w); }
  }
  /** A mask by itself in the air. flap = null for no wings. */
  function loose(kind, x, y, d, turn = 0, flap = null) { X.save(); X.translate(x, y); X.rotate(turn); if (flap !== null) wings(d * 1.15, flap, colourOf(kind)); paintMask(kind, d); X.restore(); }
  /** Somebody at the ball. x, foot, d = how wide the chip is. */
  function guest(i, x, foot, d, { up = 0, turn = 0, mask = "", ground = true, sx = 1, sy = 1, lift = 0, tilt = 0, fly = null } = {}) {
    if (ground) shadow(x, foot, d * 1.1 * (1 - clamp(up / 500) * .5)); const s = d * 1.44; X.save(); X.translate(x, foot - up); X.scale(sx, sy); X.translate(0, -d / 2); X.rotate(turn); if (fly !== null) wings(d * 1.25, fly, "#ffd36a"); X.drawImage(stars[i].chip, -s / 2, -s * 415 / 720, s, s * 750 / 720);
    if (mask) { X.translate(0, -lift * d); X.rotate(tilt); paintMask(mask, d); } X.restore();
  }
  function word(text, x, y, size, T, from, { to = 1e9, color = "#ffe6a8", turn = 0, wide = 1440, slam = 1.4 } = {}) {
    const t = T - from, gone = clamp((to - T) / .12); if (t < 0 || gone <= 0) return; X.save(); X.fontKerning = "none"; X.font = `700 ${size}px "Cinzel Decorative"`; const len = X.measureText(text).width, k = lerp(slam, 1, spring(t / .2)) * min(1, wide / len);
    X.globalAlpha = clamp(t / .07) * gone; X.translate(x, y); X.rotate(turn); X.scale(k, k); X.textAlign = "center"; X.textBaseline = "middle"; X.lineJoin = "round"; X.strokeStyle = "#0c1040"; X.lineWidth = size * .2; X.strokeText(text, 0, size * .03); X.fillStyle = "#0c1040"; X.fillText(text, 0, size * .07); X.fillStyle = color; X.fillText(text, 0, 0); X.restore();
  }
  function beam(x, foot, w, a = .5, from = x) { X.save(); X.globalCompositeOperation = "screen"; const g = X.createLinearGradient(0, -20, 0, foot); g.addColorStop(0, `rgba(255,240,200,${a})`); g.addColorStop(1, `rgba(255,226,170,${a * .4})`); X.fillStyle = g; X.beginPath(); X.moveTo(from - 26, -20); X.lineTo(from + 26, -20); X.lineTo(x + w / 2, foot); X.ellipse(x, foot, w / 2, w * .1, 0, 0, PI); X.lineTo(from - 26, -20); X.fill(); X.restore(); }
  const cloud = (x, y, r, a) => { if (a <= 0) return; const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,232,240,${a})`); g.addColorStop(1, "rgba(255,232,240,0)"); X.fillStyle = g; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill(); };
  const twinkle = (x, y, r, a = 1) => { if (r <= 0 || a <= 0) return; X.save(); X.globalAlpha *= clamp(a); X.translate(x, y); X.fillStyle = "#fff8dc"; X.beginPath(); for (let i = 0; i < 8; i++) { const k = i % 2 ? r * .16 : r, b = i * PI / 4; X.lineTo(cos(b) * k, sin(b) * k); } X.fill(); X.restore(); };
  const feathers = (T, from, n = 40) => { const t = T - from; if (t < 0) return; for (let i = 0; i < n; i++) { const p = (t * (.16 + noise(i) * .14) + noise(i + 2) * .8) % 1, w = sin(t * 2.4 + i); X.save(); X.globalAlpha = clamp(t / .3) * .95; X.translate(noise(i + 6) * W + w * 60, p * 1000 - 50); X.rotate(w * .9 + i); X.fillStyle = COLOURS[i % 8]; X.beginPath(); X.moveTo(-22, 0); X.quadraticCurveTo(0, -13, 24, 0); X.quadraticCurveTo(0, 13, -22, 0); X.fill(); X.strokeStyle = "#ffe9b8"; X.lineWidth = 2; X.beginPath(); X.moveTo(-26, 0); X.lineTo(20, 0); X.stroke(); X.restore(); } };
  function rays(x, y, T, a, b, n = 14) { X.fillStyle = a; X.fillRect(-W, -H, W * 3, H * 3); X.save(); X.translate(x, y); X.rotate(T * .4); X.fillStyle = b; for (let i = 0; i < n; i++) { X.beginPath(); X.moveTo(0, 0); X.lineTo(cos(i * 2 * PI / n) * 1900, sin(i * 2 * PI / n) * 1900); X.lineTo(cos((i + .5) * 2 * PI / n) * 1900, sin((i + .5) * 2 * PI / n) * 1900); X.fill(); } X.restore(); }
  const own = (i) => "m" + (i % 8); // everybody comes in a mask with feathers of their own
  /** The game's logo, w wide, over a dark glow. */
  const logo = (w, y = 215) => { X.save(); X.shadowColor = "rgba(8,10,50,.9)"; X.shadowBlur = 34 * q; X.drawImage(P.logo, 800 - w / 2, y - w * .28, w, w * .5625); X.drawImage(P.logo, 800 - w / 2, y - w * .28, w, w * .5625); X.restore(); };
  return { camera, shake, fill, flash, scene, hall, at, shadow, tinted, colourOf, wings, paintMask, loose, guest, own, word, beam, cloud, twinkle, feathers, rays, logo };
}

export function maskBall(X, stars, champs = 1, names = []) {
  const q = X.canvas.width / W, { camera, shake, fill, flash, scene, hall, at, loose, guest, own, word, beam, cloud, twinkle, feathers, rays, logo } = ballroom(X, stars);
  const all = [...stars.keys()], heroes = all.slice(0, champs), gang = all.slice(champs), SIZE = [1, 1, .82, .7, .6, .54, .5, .46, .43][champs];
  const beat = (T) => (T - .44) / B, hop = (T, high, off = 0) => abs(sin((beat(T) + off) * PI)) * high, sway = (T, much, off = 0) => sin((beat(T) / 2 + off) * PI * 2) * much;
  const fit = (zoom, d) => min(zoom, 1540 / (champs * d * SIZE * 1.15)); // no closer than everybody who won fits on the screen
  /** Everybody who won, side by side. each(k) = more for the k-th of them. Gives back where they are. */
  const line = (x, d) => heroes.map((i, k) => [i, x + (k - (champs - 1) / 2) * d * SIZE * 1.15, d * SIZE]);
  function winners(x, foot, d, o = {}, each = () => ({})) { line(x, d).forEach(([i, wx, z], k) => { const e = each(k); guest(i, wx, foot, z, { ...o, ...e, up: (o.up || 0) + (e.up || 0) }); }); }

  /* ---------- the guests ---------- */
  const PLACE = [[-4.1, -.6], [4.1, -.6], [-6.0, -1.5], [6.0, -1.5], [-2.5, 1.2], [2.5, 1.2], [-5.2, 1.4]]; // where they stand, nearest the winner first
  const placed = (k) => { const [x, y, s] = at(...PLACE[k % 7]); return [x, y, s * 1.55]; };
  const back = [4, 5, 6, 0, 1, 2, 3]; // from the back to the front
  const guests = (each) => back.forEach((k) => { if (gang[k] === undefined) return; const [x, y, d] = placed(k); guest(gang[k], x, y, d, { mask: own(gang[k]), ...each(k, x) }); });
  const lean = (x, much) => (x < 800 ? much : -much);

  /* ---------- mask under a mask ---------- */
  const other = gang.length ? "face" + gang[0] : "m5", SOLO = beatAt(27), PILE = beatAt(31), LAST = beatAt(35), FACE = beatAt(41), FLY = beatAt(43);
  // what is on the winner's face, and from when
  const ON = [[0, "own"], [beatAt(15), "groucho"], [beatAt(17), "m3"], [beatAt(19), "pig"], [beatAt(20), "m6"], [beatAt(21), "bag"], [beatAt(22), "m2"], [beatAt(23), other], [beatAt(24), "m4"], [beatAt(25), "pumpkin"]];
  const QUICK = ["m7", "groucho", "m0", "bag", "m5", "pig", "m1", "pumpkin"]; for (let n = 0; n < 16; n++) ON.push([beatAt(27 + n / 2), QUICK[n % 8]]);
  ON.push([LAST, "bag"], [beatAt(37), "pig"], [beatAt(39), "groucho"], [FACE, ""]);
  const wearing = (T) => { let i = ON.length - 1; while (i && ON[i][0] > T) i--; return i; }, kindOf = (n, k) => { const m = ON[n][1]; return m === "own" ? own(heroes[k]) : m[0] === "m" ? "m" + ((+m[1] + k) % 8) : m; };
  /** The ones that have just come off, still in the air. where(k) = [x, y, d] of the k-th winner's face. */
  function flying(T, where, long = 1.15) { ON.forEach(([from], n) => { const t = T - from; if (!n || t < 0 || t > long) return; heroes.forEach((_, k) => { const [x, y, d] = where(k), s = (n + k) % 2 ? 1 : -1, v = 720 + noise(n * 3 + k) * 420; loose(kindOf(n - 1, k), x + s * v * t, y - (760 + noise(n + k * 5) * 300) * t + 1150 * t * t, d * (.86 + t * .1), s * t * (5 + noise(n) * 4)); }); }); }
  const pop = (T) => { const n = wearing(T), t = T - ON[n][0]; return n ? .16 * exp(-t * 9) * cos(t * 26) : 0; };

  /* ---------- the scenes ---------- */
  function powder(T) { // "Powder your nose"
    const dab = abs(sin(beat(T) * PI)), y = 880; scene(() => { camera(800, 640, fit(lerp(1.62, 1.72, T / 1.5), 330)); hall(); guests((k, x) => ({ up: hop(T, 10, k * .5), turn: lean(x, .06) })); winners(800, y, 330, { up: hop(T, 9), turn: sway(T, .05) }, (k) => ({ mask: own(heroes[k]) }));
      line(800, 330).forEach(([, x, d]) => { const w = d * .4, h = w * P.puff.height / P.puff.width, px = x + d * lerp(.12, .62, dab), py = y - d * lerp(.42, .3, dab); X.save(); X.translate(px, py); X.rotate(-1.1); X.drawImage(P.puff, -w / 2, -h * .75, w, h); X.restore(); for (let i = 0; i < 7; i++) { const p = (T * 1.2 + i / 7) % 1; cloud(x + d * (.05 + (noise(i) - .5) * .9 * (.4 + p)), y - d * (.42 + p * .5 * noise(i + 4)), d * (.1 + p * .2), .75 * (1 - p)); } }); });
    word("Powder your nose", 800, 130, 96, T, .16);
  }
  function polish(T) { // "and polish your lies"
    const t = T - beatAt(2), rub = sin(T * 19); scene(() => { camera(800, 620, fit(lerp(1.8, 1.62, ease(t / 2)), 330)); hall(); guests((k, x) => ({ up: hop(T, 10, k * .5), turn: lean(x, .06) })); winners(800, 880, 330, { up: hop(T, 9), turn: rub * .025 }, (k) => ({ mask: own(heroes[k]) }));
      line(800, 330).forEach(([, x, d], k) => { const w = d * .3, h = w * P.duster.height / P.duster.width; X.save(); X.translate(x - d * .1 + rub * d * .25, 880 - d * .58 + cos(T * 19) * d * .05); X.rotate(-2.5 + rub * .2); X.drawImage(P.duster, -w / 2, -h * .25, w, h); X.restore(); for (let i = 0; i < 4; i++) { const p = (T * 1.6 + i / 4 + k * .1) % 1; twinkle(x + (noise(i + floor(T * 1.6 + i / 4 + k * .1) * 5) - .5) * d * .9, 880 - d * (.45 + noise(i * 3 + floor(T * 1.6 + i / 4)) * .3), d * .2 * sin(p * PI)); } }); });
    word("and polish your lies", 800, 130, 96, T, 1.78); flash(t, .12);
  }
  function ball(T) { // everybody dancing, round and round
    const t = T - beatAt(6); scene(() => { camera(800, 480, lerp(1.0, 1.1, ease(t / 2.6))); hall(); const l = [...heroes, ...gang].map((i, k, a) => { const v = k / a.length * 2 * PI + t * 1.05, [x, y, s] = at(sin(v) * 5.1, cos(v) * -1.9 - .3); return [i, x, y, s * 1.6, k]; }).sort((a, b) => a[2] - b[2]);
      l.forEach(([i, x, y, d, k]) => guest(i, x, y, d, { mask: own(i), up: hop(T, 34, k * .5), turn: sway(T, .16, k * .5), sx: 1 })); });
    word("Somebody here", 800, 180, 110, T, 4.16); flash(t, .12);
  }
  const SPOT = 6.66;
  function hunt(T) { // "is in disguise!"
    const t = T - beatAt(11), u = clamp((T - beatAt(11)) / (SPOT - beatAt(11))), x = T < SPOT ? 800 + sin(u * PI * 2.5) * 560 * (1 - u * .4) : 800, on = T - SPOT; scene(() => { shake(on, 10); camera(800, 560, on < 0 ? 1.08 : fit(lerp(1.08, 1.34, easeOut(on / .3)), 290)); hall(); fill("#141a5c", .5); beam(x, 860, 400, .62, 800);
      guests((k, gx) => { const near = clamp(1 - abs(gx - x) / 150); return on < 0 ? { sy: 1 - near * .22, sx: 1 + near * .1, turn: sin(T * 30) * .03 * near } : { turn: lean(gx, .2) * spring(on / .25), up: 40 * sin(clamp(on / .3) * PI) }; });
      winners(800, 868, 290, { sy: on > 0 ? 1 + .1 * exp(-on * 8) * cos(on * 30) : 1, turn: on > .5 ? sin(on * 26) * .02 : 0 }, (k) => ({ mask: own(heroes[k]) })); });
    word("is in disguise!", 800, 170, 120, T, 5.86, { slam: 1.7 }); flash(t, .12);
  }
  function reveal(T) { // off it comes, and there is another one
    const n = wearing(T), t = T - ON[n][0], z = 1.16 + .1 * exp(-t * 6), y = 872, d = 330, where = (k) => { const [, x, w] = line(800, d)[k]; return [x, y - w / 2, w]; }; scene(() => { shake(t, 7); camera(800, 540, fit(z, d)); hall(); beam(800, 880, 520, .32);
      guests((k, x) => ({ up: hop(T, 26, k * .5) + 60 * sin(clamp(t / .3) * PI) * (n < 3 ? 1 : .3), turn: lean(x, .1) + sway(T, .05) })); winners(800, y, d, { sy: 1 + pop(T), sx: 1 - pop(T) * .6, turn: sway(T, .07) + (n % 2 ? .05 : -.05) * exp(-t * 4) }, (k) => ({ mask: kindOf(n, k) })); flying(T, where); });
    word("Phony!", 420, 210, 180, T, 8.05, { to: 9.1, turn: -.08 }); word("Phony!", 1180, 210, 180, T, 9.16, { to: 10.34, turn: .08, color: "#ffb9dc" }); word("Everybody’s lovely", 800, 150, 112, T, 10.4, { to: 12.2 }); word("and somebody’s a phony!", 800, 150, 104, T, 12.24, { color: "#ffb9dc" });
  }
  function spin(T) { // the harpsichord goes mad, and so do the masks
    const t = T - SOLO, n = wearing(T), v = T - ON[n][0], bg = [["#5a2fb0", "#6f42cc"], ["#c22a78", "#dc4a94"], ["#1f58c4", "#3a78e4"], ["#c77a10", "#e8982c"]][floor(max(0, beat(T) - 27)) % 4]; scene(() => { rays(800, 450, T, ...bg); X.save(); X.translate(800, 450); X.scale(1 + .05 * hop(T, 1), 1 + .05 * hop(T, 1)); X.translate(-800, -450);
      for (let i = 0; i < 40; i++) { const p = (i / 40 + t * .42) % 1, a = i * 2.4 + t * 1.8, r = 150 + p * p * 1050; X.globalAlpha = clamp(p * 5); loose(["m" + (i % 8), "m" + ((i + 3) % 8), "pig", "m" + ((i + 5) % 8), "groucho", "m" + ((i + 1) % 8), "pumpkin", "bag"][i % 8], 800 + cos(a) * r, 450 + sin(a) * r * .72, 60 + p * 210, a + t * 3); } X.globalAlpha = 1; X.restore();
      const d = 400 * fit(1, 400); winners(800, 450 + d * SIZE / 2 + 20, d, { sy: 1 + pop(T), sx: 1 - pop(T) * .6, turn: sway(T, .1), ground: false }, (k) => ({ mask: kindOf(n, k) })); }); flash(t, .16); flash(v, .05);
  }
  const HEAP = Array.from({ length: 74 }, (_, i) => { const u = i / 73, row = floor(u ** .62 * 6.99), w = 780 - row * 98; return [800 + (noise(i * 3) - .5) * 2 * w, 880 - row * 66 - noise(i + 9) * 34, 150 + noise(i * 5) * 40, (noise(i * 7) - .5) * 1.5, i % 9 === 4 ? "pig" : i % 13 === 6 ? "pumpkin" : i % 11 === 8 ? "groucho" : i % 14 === 3 ? "bag" : "m" + (i * 5 % 8), row]; }).sort((a, b) => b[5] - a[5]);
  const heap = (T, from, long) => { HEAP.forEach(([x, y, d, turn, kind, row], i) => { const t = (T - from) / long * 7 - row - noise(i) * .8; if (t > 0) loose(kind, x, lerp(-260, y, easeIn(t / .9)), d, turn + max(0, .9 - t) * 4); }); };
  function pile(T) { // a mountain of them
    const t = T - PILE, u = clamp(t / (4 * B)), n = wearing(T), d = 270, foot = lerp(880, 440, ease(u)); scene(() => { camera(800, lerp(560, 430, u), lerp(1.2, 1.02, ease(u))); hall(); winners(800, foot, d, { up: hop(T, 22), turn: sway(T, .1), sy: 1 + pop(T), ground: false }, (k) => ({ mask: kindOf(n, k) })); heap(T, PILE - .5, 2.1); flying(T, (k) => { const [, x, w] = line(800, d)[k]; return [x, foot - w / 2, w]; }, .9);
      gang.slice(0, 4).forEach((i, k) => { const x = [250, 1350, 520, 1080][k], up = clamp((t - .7 - k * .16) / .3); guest(i, x, 900 + 170 * (1 - spring(up)), 140, { mask: own(i), turn: sway(T, .14, k * .5), ground: false }); }); }); flash(t, .16);
  }
  function last(T) { // "Phony! Phony! Phony! Phony!" and the last one of all
    const n = wearing(T), t = T - ON[n][0], step = clamp(n - ON.findIndex(([v]) => v === LAST), 0, 3), z = lerp(1.1 + (step - 1) * .26, 1.1 + step * .26, step ? spring(t / .22) : 1), face = T - FACE, d = 330, y = 872; scene(() => { shake(face, 26); if (face < 0) { camera(800, 640, fit(z, d)); hall(); fill("#141a5c", .1 + step * .1); beam(800, 880, 520, .4 + step * .06); } else { rays(800, 640, T, "#f0a81c", "#ffd35a", 16); X.translate(800, 640); X.scale(fit(1.18, 360), fit(1.18, 360)); X.translate(-800, -640); }
      if (face < 0) guests((k, x) => ({ turn: lean(x, .08 + step * .06), up: hop(T, 16, k * .5) })); const shiver = face < 0 && step === 2 ? sin(T * 60) * 5 * ease(t / .9) : 0;
      if (shiver) X.translate(shiver, 0); winners(800, y - (face > 0 ? 60 : 0), d * (face > 0 ? 1.08 : 1), { sy: 1 + pop(T), sx: 1 - pop(T) * .6, up: face > 0 ? 70 * sin(clamp(face / .4) * PI) : hop(T, 10), turn: face > 0 ? sway(T, .08) : 0, ground: face < 0 }, (k) => ({ mask: kindOf(n, k) })); flying(T, (k) => { const [, x, w] = line(800, d)[k]; return [x, y - w / 2, w]; }); if (face > 0) for (let i = 0; i < 10; i++) { const a = i * .63 + .3, r = 330 + 60 * sin(T * 5 + i); twinkle(800 + cos(a) * r * 1.5, 640 + sin(a) * r * .8, 46 * abs(sin(T * 5 + i * 1.7))); } });
    [[18.24, 380], [19.34, 1220], [20.34, 800]].forEach(([from, x], i) => word("Phony!", x, i === 2 ? 130 : 190, 150 + i * 14, T, from, { to: [19.3, 20.3, FACE - .02][i], turn: [-.08, .08, 0][i], color: i % 2 ? "#ffb9dc" : "#ffe6a8" })); flash(face, .3, "#fff"); if (T < LAST + .3) flash(T - LAST, .16);
  }
  /** Round and round the chandelier. */
  function flock(T, front, rise = 1) { for (let i = 0; i < 22; i++) { const a = i / 22 * 2 * PI + (T - FLY) * (1.5 + noise(i) * .5), z = sin(a), near = z > 0; if (near !== front) continue; const x = 800 + cos(a) * (430 + noise(i + 3) * 330), y = 250 + noise(i * 3) * 190 + z * 95 + sin(T * 5 + i) * 18, k = clamp(rise * 1.6 - noise(i + 8) * .6); if (k <= 0) continue; const [gx, gy, gd] = i < gang.length ? [placed(i)[0], placed(i)[1] - placed(i)[2] / 2, placed(i)[2]] : [noise(i) * W, 960, 120]; loose(i < gang.length ? own(gang[i]) : i % 7 === 3 ? "pig" : i % 9 === 5 ? "pumpkin" : "m" + (i % 8), lerp(gx, x, ease(k)), lerp(gy, y, ease(k)) - sin(k * PI) * 60, lerp(gd, 96 + z * 34, ease(k)), sin(T * 4 + i) * .16, T * 17 + i * 1.3); } }
  function fly(T) { // "Everybody's lovely": the masks sprout wings and take off
    const t = T - FLY, rise = clamp((t - .1) / 1.1), up = clamp((T - beatAt(46.5)) / 1.3), y = 805 - 300 * ease(up), x = 800 + sin(up * PI * 2) * 300; scene(() => { camera(800, 460, lerp(1.12, 1, ease(t / 1))); hall(); flock(T, false, rise); const f = up > 0 ? T * 13 : null; back.forEach((k) => { if (gang[k] === undefined) return; const [gx, gy, d] = placed(k); guest(gang[k], gx, gy, d, { up: hop(T, 34, k * .5) + (t < .4 ? 40 * sin(clamp(t / .4) * PI) : 0), turn: sway(T, .1, k * .5) }); });
      winners(x, y, lerp(290, 240, ease(up)), { turn: up > 0 ? cos(up * PI * 2) * .22 * sin(up * PI) : sway(T, .08), up: up > 0 ? 0 : hop(T, 26), ground: up <= 0, fly: f }); flock(T, true, rise); }); feathers(T, FLY + .5, 26);
    word("Everybody’s lovely", 800, 846, 88, T, 22.56, { to: 24.2 }); word("and somebody’s a phony!", 800, 846, 84, T, 24.24, { color: "#ffb9dc" }); flash(t, .18);
  }
  const NAME = beatAt(49), list = (l) => (l.length < 2 ? l[0] : `${l.slice(0, -1).join(", ")} and ${l.at(-1)}`), tag = names.length ? (names.length === 1 && names[0] === "You" ? "You are the real thing!" : `${list(names)} ${names.length > 1 ? "are" : "is"} the real thing!`) : "The real thing!";
  function finish(T) {
    const t = T - NAME, late = T - 26.35, land = late - .42; scene(() => { shake(T - beatAt(50), 14); hall(); flock(T, false); back.forEach((k) => { if (gang[k] === undefined) return; const [gx, gy, d] = placed(k); guest(gang[k], gx, gy, d, { up: T < 26.2 ? hop(T, 34, k * .5) : 0, turn: T < 26.2 ? sway(T, .1, k * .5) : lean(gx, .1) * ease(land / .2) }); });
      const d = 270, y = 850; winners(800, y, d, { up: 220 * (1 - easeOut(t / .4)) + (T < 26.2 ? hop(T, 24) : 0), sy: land > 0 ? 1 - .14 * exp(-land * 9) * cos(land * 28) : 1 }); flock(T, true);
      if (late > 0) line(800, d).forEach(([, x, w], k) => { const u = clamp(late / .42), s = k % 2 ? -1 : 1; loose("m" + ((k * 3 + 6) % 8), lerp(x + s * 620, x, ease(u)), lerp(330, y - w / 2, easeIn(u)) - sin(u * PI) * 80, w, land > 0 ? .1 * exp(-land * 6) * sin(land * 30) : -s * .3 * (1 - u), T * (land > 0 ? 7 : 19)); }); });
    feathers(T, FLY + .5, 34); const k = spring(t / .3), w = 760 * k; logo(w); word(tag, 800, 400, 74, T, NAME + .3, { wide: 1300 }); flash(t, .22);
  }

  const SCENES = [[0, powder], [beatAt(2), polish], [beatAt(6), ball], [beatAt(11), hunt], [beatAt(15), reveal], [SOLO, spin], [PILE, pile], [LAST, last], [FLY, fly], [NAME, finish]];
  return (T) => { X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = "source-over"; let s = powder; for (const [from, f] of SCENES) if (T >= from - 1e-6) s = f; s(T); };
}
