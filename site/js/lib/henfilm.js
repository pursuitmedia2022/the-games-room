// The two videos of Don't Count Your Chickens (Kevin's picks 2026-12-28), drawn live so that whoever is playing is in them. lib/film.js plays them.
//   "The Million Dollar Egg", the intro: a hen lays a golden egg, the fox is off with it on his tractor, and the whole farm goes after him. It hatches.
//   "Barn Dance", the winner's film: the verse of the song, acted out by the pig, the goat, the cow and the fox, with the winner in the middle.
// The sound is tools/sounds/chickenfilms.py and has the same times as here; the pictures are tools/chickens/film.py.
// TO CHANGE ONE: edit, then film the TVs' copies again (tools/chickens/film.mjs) and their stills (tools/films/stills.py chickens).
import { castOf } from "./film.js";
import { cl, u, io, out, inn, lerp, back, rnd } from "./letterscenes.js";

const { sin, cos, abs, exp, PI, floor, max, min } = Math, W = 1600, H = 900, DIR = "/brand/chickens/", PIC = {};
const NAMES = { barn: "barn", egg: "egg", open: "open", cry: "fox-cry", host: "fox-host", ...Object.fromEntries(["strain", "wow", "gold", "half", "lid", "chick", "pig", "goat", "cow", "white", "brown", "bucket", "tractor", "cart", "road", "fox"].map((n) => [n, "film/" + n])), logo: "/brand/hubs/games/chickens.webp" };
let loading = null;
const one = ([n, f]) => new Promise((done) => { const i = new Image(); i.onload = () => { PIC[n] = i; done(true); }; i.onerror = () => done(false); i.src = f[0] === "/" ? f : `${DIR}${f}.webp`; });
const load = () => (loading ||= Promise.all([...Object.entries(NAMES).map(one), document.fonts?.load('400 40px "Lilita One"').then(() => true, () => true)]).then((l) => { const ok = l.every(Boolean); if (!ok) loading = null; return ok; }));

const BEAT = 60 / 148.05, BAR = 4 * BEAT;
/** The chips, hens and everything else both films use. */
function kit(X) {
  const K = {};
  /** A picture standing on x, y, w wide. r = leaning, sx and sy = squashed. */
  K.stand = (n, w, x, y, r = 0, sx = 1, sy = 1) => { const i = PIC[n], hh = w * i.height / i.width; X.save(); X.translate(x, y); X.rotate(r); X.scale(sx, sy); X.drawImage(i, -w / 2, -hh, w, hh); X.restore(); };
  /** A picture with its middle at x, y. */
  K.put = (n, w, x, y, r = 0, s = 1) => { const i = PIC[n], hh = w * i.height / i.width; if (s <= .01) return; X.save(); X.translate(x, y); X.rotate(r); X.scale(s, s); X.drawImage(i, -w / 2, -hh / 2, w, hh); X.restore(); };
  /** A player z across, middle at x, y. */
  K.star = (img, z, x, y, r = 0, sx = 1, sy = 1) => { const k = z / 500; X.save(); X.translate(x, y); X.rotate(r); X.scale(k * sx, k * sy); X.drawImage(img, -360, -415); X.restore(); };
  K.shade = (x, y, w, a) => { if (a <= 0) return; X.save(); X.globalAlpha = cl(a); X.translate(x, y); X.scale(1, .17); const q = X.createRadialGradient(0, 0, w * .3, 0, 0, w); q.addColorStop(0, "rgba(20,8,0,.62)"); q.addColorStop(1, "rgba(20,8,0,0)"); X.fillStyle = q; X.beginPath(); X.arc(0, 0, w, 0, 7); X.fill(); X.restore(); };
  /** The barn, z times as big, looking at fx, fy (0 to 1). */
  K.barn = (z = 1, fx = .5, fy = .5) => { const w = W * z, hh = H * z; X.drawImage(PIC.barn, -(w - W) * fx, -(hh - H) * fy, w, hh); };
  K.rays = (x, y, r, t, a, c = "255,226,110") => { if (a <= 0) return; X.save(); X.translate(x, y); X.rotate(t * .35); X.globalCompositeOperation = "lighter"; const q = X.createRadialGradient(0, 0, r * .08, 0, 0, r); q.addColorStop(0, `rgba(${c},${.75 * a})`); q.addColorStop(1, `rgba(${c},0)`); X.fillStyle = q; for (let i = 0; i < 14; i++) { const b = i / 14 * 2 * PI; X.beginPath(); X.moveTo(0, 0); X.arc(0, 0, r, b, b + .22); X.fill(); } X.globalAlpha = .5; X.beginPath(); X.arc(0, 0, r, 0, 7); X.fill(); X.restore(); };
  K.words = (t, a, b, text, x, y, size, rot = -.03, color = "#ffd84a") => {
    if (t < a || t > b) return; const k = .3 + .7 * back(u(t, a, a + .2)); X.save(); X.globalAlpha = 1 - u(t, b - .15, b); X.translate(x, y); X.rotate(rot); X.scale(k, k); X.font = `400 ${size}px "Lilita One", sans-serif`; X.textAlign = "center"; X.textBaseline = "middle"; X.lineJoin = "round";
    X.strokeStyle = "#3a1804"; X.lineWidth = size * .2; X.strokeText(text, 0, size * .05); X.fillStyle = color; X.fillText(text, 0, 0); X.restore();
  };
  K.puff = (x, y, k, size = 1, c = "214,170,120") => { if (k <= 0 || k >= 1) return; for (let i = 0; i < 20; i++) { const a = rnd(i + 60) * 6.28, d = (30 + out(k) * (60 + 220 * rnd(i))) * size, r = (24 + 60 * out(k) * (.4 + rnd(i + 5))) * size; X.fillStyle = `rgba(${c},${.34 * (1 - k)})`; X.beginPath(); X.arc(x + cos(a) * d, y + sin(a) * d * .3 - out(k) * 60 * rnd(i + 3) * size, r, 0, 7); X.fill(); } };
  K.feathers = (x, y, k, n = 16, far = 420) => { if (k <= 0 || k >= 1) return; for (let i = 0; i < n; i++) { const a = -PI * rnd(i + 5), d = out(k) * far * (.4 + rnd(i)); X.save(); X.translate(x + cos(a) * d + sin(k * 9 + i) * 26, y + sin(a) * d + k * k * 330); X.rotate(i + sin(k * 8 + i)); X.globalAlpha = 1 - k * k; X.fillStyle = i % 3 ? "#fff6e6" : "#e59a55"; X.beginPath(); X.ellipse(0, 0, 21, 7, 0, 0, 7); X.fill(); X.restore(); } };
  K.logo = (k, w = 860, y = 330) => { if (k > 0) K.put("logo", w, W / 2, y, (1 - k) * -.2, back(cl(k))); };
  /** The end of a film fades to the app's green, the start fades up from it. */
  K.fade = (f) => { if (f > 0) { X.fillStyle = `rgba(10,50,38,${f})`; X.fillRect(0, 0, W, H); } };
  K.flash = (k, c = "255,246,200") => { if (k > 0 && k < 1) { X.fillStyle = `rgba(${c},${1 - k})`; X.fillRect(0, 0, W, H); } };
  K.frame = (paint) => (t) => { const k = X.canvas.width / W; X.setTransform(k, 0, 0, k, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = "source-over"; X.save(); X.beginPath(); X.rect(0, 0, W, H); X.clip(); paint(t); X.restore(); };
  return K;
}

/* ================= The Million Dollar Egg ================= */
export const EGG_LEN = 12.9;
const POP = 3, GRAB = 4.2, SONG = 4.9, BUMP = SONG + 8 * BEAT, HATCH = BUMP + 1.67; // the song comes in at SONG; "till they hatch" is sung at HATCH
export const EGG = { look: "hens", label: "Don’t Count Your Chickens intro film", song: "milliondollaregg", length: EGG_LEN, video: DIR + "film/intro.mp4", busy: 6.6, load, make: async (ctx, players) => eggFilm(ctx, await castOf(players, ["shock", "sly"])) };

export function eggFilm(X, stars) {
  const K = kit(X), { stand, put, star, shade, words } = K, hop = (t, high) => abs(sin((t - SONG) / BEAT * PI)) * high;
  const SIDE = [[-1, 575, 0], [1, 575, 0], [-1, 400, 1], [1, 400, 1], [-1, 480, 2], [1, 480, 2], [-1, 645, 3], [1, 645, 3]]; // where the players watch from: side, how far from the middle, row

  /* 1. She is nearly there. */
  function lay(t) {
    const near = io(u(t, .2, POP)), z = lerp(1.25, 1.55, near) - .12 * out(u(t, POP, POP + .25)), wob = t > POP ? exp(-(t - POP) * 7) * 16 : 0; X.save(); X.translate(sin(t * 80) * wob, cos(t * 67) * wob); K.barn(z, .5, .86);
    const GY = 742, push = (a, long = .5) => sin(u(t, a, a + long) * PI), effort = .35 * push(.45) + .6 * push(1.15, .55) + u(t, 1.85, POP - .05), shake = sin(t * 75) * effort * 7;
    const popped = t >= POP, s = t - POP;
    if (popped) K.rays(800, 640, 780, t, u(s, .1, .4) * (1 - u(t, GRAB + .28, GRAB + .5)));
    shade(800, GY + 6, 330, 1);
    if (!popped) { // squashed down with every push, and redder
      stand("strain", 470 * lerp(.96, 1.08, near), 800 + shake, GY + 20, shake * .002, 1 + effort * .1, 1 - effort * .1 + .03 * sin(t * 5) * (1 - effort));
      X.strokeStyle = "#fff"; X.lineCap = "round"; for (const [a, b] of [[.5, .95], [1.2, 1.7], [1.95, POP]]) for (const q of [-1, 1]) for (let i = 0; i < 3; i++) { const k = u(t, a, b); if (k <= 0 || k >= 1) continue; X.globalAlpha = sin(k * PI); X.lineWidth = 9; const d = 265 + i * 34 + k * 26; X.beginPath(); X.arc(800, 560, d, q > 0 ? -.34 : PI - .34 + .12, q > 0 ? .22 : PI + .34); X.stroke(); } X.globalAlpha = 1;
    } else { // up she goes, and there it is
      const up = s < .62 ? sin(u(s, 0, .62) * PI) * 215 : 0, k = u(s, .04, .36), gone = u(t, GRAB + .16, GRAB + .42), ex = 800 + inn(gone) * 1100;
      stand("wow", 490, 800, GY - 128 - up + (s > .62 ? sin(s * 22) * 7 * exp(-(s - .62) * 4) : 0), sin(s * 26) * .05, 1, 1 + (s < .15 ? .15 : 0)); K.feathers(800, 520, u(s, 0, 1.3), 22, 560);
      const bounce = s < .36 ? 0 : abs(sin((s - .36) * 11)) * 34 * exp(-(s - .36) * 5); if (gone < 1) { shade(ex, GY + 28, 130, 1); stand("gold", 205 * back(k), ex, GY + 34 - bounce, sin((s - .36) * 11) * .08 * exp(-(s - .36) * 4) + gone * .5); }
      // the fox: in from the left, eyebrow first, and out on the right with the egg in front of him
      const come = u(t, GRAB - .35, GRAB + .16), fx = gone > 0 ? ex - 175 : lerp(-240, 625, io(come)); if (come > 0 && gone < 1) { shade(fx, GY + 40, 130, 1); put("fox", 290, fx, GY - 82 - abs(sin(come * PI * 3)) * 30, gone ? .24 : .06); }
      if (gone > 0) K.puff(800 + gone * 400, GY + 20, u(t, GRAB + .16, SONG + .3), 1.5);
      words(t, POP + .3, GRAB + .1, "$1,000,000", 800, 118, 128);
    }
    // everybody watches from the sides, and leans in a bit more each time
    stars.slice(0, 8).forEach((p, i) => { const [side, far, row] = SIDE[i], lean = popped ? -.12 : near * .16 + effort * .05, y = [800, 812, 690, 700][row] - (popped ? abs(sin(u(s, .05, .5) * PI)) * 90 : 0), look = t > GRAB + .15 ? .2 * u(t, GRAB + .15, GRAB + .4) : 0;
      const x = 800 + side * (far + 60 - near * 45), z2 = [178, 165, 132, 128][row]; shade(x, y + z2 * .48, z2 * .55, .8); star(popped ? p.shock : p.chip, z2, x, y, -side * lean + look); });
    X.restore(); K.flash(u(t, POP - .03, POP + .3));
  }

  /* 2. After him! */
  const road = (at, y = 0) => { const n = floor(at / W); for (let i = n; i <= n + 1; i++) { X.save(); X.translate(i * W - at, y); if (i % 2) { X.translate(W, 0); X.scale(-1, 1); } X.drawImage(PIC.road, 0, 0, W + 1, H + 26); if (y > 0) { X.scale(1, -1); X.drawImage(PIC.road, 0, 0, W + 1, H + 26); } X.restore(); } };
  const spin = (n, w, x, y, cx, cy, r, a) => { const i = PIC[n], k = w / i.width; X.save(); X.translate(x + cx * k, y + cy * k); X.rotate(a); X.beginPath(); X.arc(0, 0, r * k, 0, 7); X.clip(); X.scale(k, k); X.drawImage(i, -cx, -cy); X.restore(); };
  /** Tractor, trailer and fox, the back of the tractor at x, the road at y. */
  const rig = (t, x, y, egg, tip = 0) => {
    const j = (n) => sin(t * 31 + n) * 4 + abs(sin(t * 15.5 + n)) * -6, turn = t * 13, tw = 560, cw = 560, ty = y - tw * 409 / 720 + j(0), cy = y - cw * 301 / 780 - 4 + j(2), cx = x + 14 - cw * 747 / 780;
    shade(x + 290, y, 300, 1); shade(cx + 250, y, 290, 1);
    if (egg) put("gold", 118, cx + 240, cy - 42 + j(4) * 1.5, sin(t * 9) * .12);
    X.save(); X.translate(cx + 250, y); X.rotate(tip); X.translate(-cx - 250, -y); X.drawImage(PIC.cart, cx, cy, cw, cw * 301 / 780); spin("cart", cw, cx, cy, 126, 221, 76, turn * 1.2); spin("cart", cw, cx, cy, 503, 229, 67, turn * 1.3); X.restore();
    put("fox", 205, x + 212, ty - 22 + j(1) * 1.4, sin(t * 13) * .06 + .05); X.drawImage(PIC.tractor, x, ty, tw, tw * 409 / 720); spin("tractor", tw, x, ty, 174, 265, 81, turn); spin("tractor", tw, x, ty, 632, 318, 49, turn * 1.6);
    for (let i = 0; i < 5; i++) { const k = (t * 1.9 + i / 5) % 1; X.fillStyle = `rgba(90,70,66,${.4 * (1 - k)})`; X.beginPath(); X.arc(x + tw * .755 - k * 190, ty + 6 - k * 90, 13 + 34 * k, 0, 7); X.fill(); }
    for (let i = 0; i < 12; i++) { const k = (t * 2.3 + i / 12) % 1; X.fillStyle = `rgba(222,176,128,${.42 * (1 - k)})`; X.beginPath(); X.arc(x + 100 - k * 560 - 60 * rnd(i), y - 6 - k * 70 * rnd(i + 4), 20 + 62 * k, 0, 7); X.fill(); }
  };
  function chase(t) {
    const s = t - SONG, x = lerp(-700, 905, out(u(s, 0, .75))) + sin(s * 1.7) * 28 + 40 * u(s, 1, 3), after = lerp(-620, 0, out(u(s, .5, 1.5))); road(300 + s * 1050, -24);
    const run = (draw, dx, y, z, i) => { const q = after + dx + sin(s * 2.6 + i * 1.7) * 24, yy = y - abs(sin((t - SONG) / BEAT * PI + i * .55)) * 46; shade(q, y + z * .5, z * .55, .75); draw(q, yy); };
    const animal = (n, w, dx, y, i) => run((q, yy) => stand(n, w, q, yy + w * .5, sin(t * 15 + i) * .12), dx, y, w, i);
    animal("cow", 165, 60, 575, 9); animal("goat", 135, 215, 570, 11); animal("pig", 150, 345, 580, 12);
    rig(t, x, 700, true);
    animal("white", 175, 760, 812, 2.2); animal("brown", 165, 1240, 800, 3.1);
    stars.slice(0, 8).forEach((p, i) => { const r = floor(i / 4), k = i % 4; run((q, yy) => star(i % 3 === 1 ? p.shock : p.chip, r ? 138 : 152, q, yy, .1 + sin(t * 14 + i) * .11), r ? 45 + k * 118 : 110 + k * 262 , r ? 690 : 812, 150, i); });
    for (let i = 0; i < 9; i++) { const k = (t * (1.8 + rnd(i)) + rnd(i + 7)) % 1; X.fillStyle = `rgba(255,240,200,${.24})`; X.fillRect(W + 200 - k * (W + 700), rnd(i + 20) * 560, 170 + 160 * rnd(i), 4); }
    words(t, SONG + .55, SONG + 2.5, "Stop that fox!", 470, 150, 118, -.05, "#fff");
  }

  /* 3. A bump, and it's in the air. Don't count your chickens... */
  function fly(t) {
    const s = t - BUMP, hit = u(s, .12, .5), k = u(s, .2, HATCH - BUMP - .22), slow = lerp(1050, 130, io(u(s, .1, 1))); const cam = sin(k * PI) * 210; road(300 + 3.24 * 1050 + s * slow, -24 + cam); X.save(); X.translate(0, cam);
    const x = lerp(960, 1130, io(u(s, .1, 1.4))); if (s < .35) { X.save(); X.translate(0, -sin(hit * PI) * 60); rig(t, x, 700, s < .2, -.12 * sin(hit * PI)); X.restore(); } else rig(BUMP + .3 + s * .35, x, 700, false, -.12 * sin(hit * PI));
    K.puff(660, 700, hit, 1.2);
    stars.slice(0, 8).forEach((p, i) => { const r = floor(i / 4), kk = i % 4, q = r ? 60 + kk * 118 : 80 + kk * 235 + (kk > 1 ? 330 : 0), y = r ? 690 : 812; shade(q, y + 74, 84, .75); star(p.shock, r ? 138 : 152, q, y - abs(sin(s * 7 + i)) * 26 * (1 - u(s, .2, .9)), sin(s * 3 + i) * .05); });
    stand("white", 175, 545, 822, -.1); const gx = lerp(655, 700, k), gy = lerp(560, 770, k) - sin(k * PI) * 640; if (s >= .2) { shade(gx, 790, 90 * (1 - sin(k * PI) * .6), .9 * (1 - sin(k * PI) * .5)); K.rays(gx, gy, 330, t, .7); put("gold", lerp(118, 190, k), gx, gy, k * 4 * PI); }
    X.restore();
  }

  /* 4. ...till they hatch. */
  function hatch(t) {
    const s = t - HATCH + .2, z = 1.35, sh = exp(-s * 7) * 13, GY = 770, burst = s - .2; X.save(); X.translate(sin(t * 88) * sh, cos(t * 71) * sh); X.save(); X.translate(W / 2, H / 2); X.scale(z, z); X.translate(-W / 2, -H / 2 - 105); X.drawImage(PIC.road, 0, 0, W, H); X.restore();
    K.rays(800, GY - 140, 820, t, .9 * u(burst, 0, .2)); const crowd = u(s, .05, .5), logo = u(t, 11.05, 11.4), dip = io(logo) * 60;
    // the fox has come back for it, and wishes he hadn't
    const fx = lerp(1700, 1140, out(crowd)); shade(fx, GY + 52, 130, .8); put(burst > .3 ? "cry" : "fox", 250, fx, GY - 60 - hop(t, burst > .5 ? 0 : 20) + dip * .4, burst > .3 ? sin(t * 9) * .05 : -.08);
    const SP = [[455, 740, 165], [1330, 735, 160], [310, 790, 180], [1480, 800, 180], [165, 720, 150], [580, 690, 132], [1010, 688, 128], [60, 815, 165]];
    stars.slice(0, 8).forEach((p, i) => { const [x, y, zz] = SP[i], q = lerp(x < 800 ? x - 500 : x + 500, x, out(crowd)); shade(q, y + zz * .5, zz * .55, .75); star(burst > .75 ? p.chip : p.shock, zz, q, y - (burst > .8 ? hop(t + i * .05, 34) : 0) + dip * .3, burst > .8 ? sin((t - SONG) / BEAT * PI + i) * .1 : (x < 800 ? .1 : -.1)); });
    shade(800, GY + 40, 190, 1);
    if (burst < 0) { put("gold", 250, 800 + sin(t * 95) * 8, GY - 118, sin(t * 60) * .07); }
    else {
      const up = back(u(burst, .02, .3)), h2 = burst > .5 ? hop(t, 44) : 0, l = u(burst, 0, 1.1); stand("half", 250, 800, GY + 44); // he stands in his shell
      X.save(); X.beginPath(); X.rect(0, -400, W, 400 + GY - 72); X.clip(); stand("chick", 235, 800, GY + 190 - up * 215 - h2, burst > .5 ? sin((t - SONG) / BEAT * PI) * .1 : 0, 1, 1 + sin(cl(burst / .3) * PI) * .16); X.restore();
      if (l < 1) put("lid", 250, 800 + l * 900, GY - 210 - sin(l * PI * .8) * 330 + l * l * 420, l * 7); K.feathers(800, GY - 140, u(burst, 0, 1.4), 14, 380);
    }
    words(t, HATCH + .42, 11.1, "Cheep.", 800, 210, 120, -.04, "#fff"); if (logo) { X.fillStyle = `rgba(40,16,2,${.34 * logo})`; X.fillRect(-40, -40, W + 80, H + 80); } K.logo(logo, 900, 255); X.restore(); K.flash(u(t, HATCH - .02, HATCH + .25));
  }
  return K.frame((t) => {
    if (t < SONG) lay(t); else if (t < BUMP) chase(t); else if (t < HATCH - .2) fly(t); else hatch(t);
    const c = u(t, SONG - .08, SONG + .16); if (c > 0 && c < 1) { X.fillStyle = `rgba(240,200,140,${sin(c * PI)})`; X.fillRect(0, 0, W, H); } K.fade(max(1 - u(t, 0, .35), u(t, EGG_LEN - .5, EGG_LEN)));
  });
}

/* ================= Barn Dance ================= */
export const DANCE_LEN = 27.9;
const PIG = 3.95, GOAT = 7.15, COW = 8.72, FOX = 10.16, CAUGHT = 13.7, LINE = 16.32, FINALE = LINE + 16 * BEAT, BORN = FINALE + 1.67; // as they are sung; "till they hatch" is at BORN
/** winners = who won (one, or several who are level); cash = what they went home with, "$300,000". */
export const barnDance = ({ winners = [], cash = "" } = {}) => ({ look: "hens", label: "Don’t Count Your Chickens winner’s film", song: "hendance", length: DANCE_LEN, video: DIR + "film/win.mp4", busy: 5, load,
  make: async (ctx, players) => {
    const cast = await castOf([...winners, ...players.filter((p) => !winners.some((w) => w.id === p.id))], ["shock", "sly"]), n = max(1, min(8, winners.length));
    return danceFilm(ctx, cast.slice(0, max(1, min(8, players.length || 8))), n, n === 1 && winners[0]?.name && winners[0].name !== "You" ? `${winners[0].name} wins!` : n > 1 ? "It’s a draw!" : "You win!", cash);
  } });

/** stars = everybody, the winners first; n = how many winners. */
export function danceFilm(X, stars, n = 1, title = "You win!", cash = "$1,000,000") {
  const K = kit(X), { stand, put, star, shade, words, barn } = K, beat = (t) => (t - LINE) / BEAT, hop = (t, high) => abs(sin(beat(t) * PI)) * high, sway = (t, a = .1) => sin(beat(t) * PI) * a;
  const boss = stars[0], leads = stars.slice(0, n), rest = stars.slice(n);
  const lights = (t) => { for (let i = 0; i < 25; i++) { const x = i * W / 24, y = 34 + 46 * sin((i % 6) / 6 * PI), on = (i + floor(beat(t))) & 1; X.fillStyle = ["255,216,92", "255,120,90", "140,220,120"][i % 3].replace(/^/, "rgba(") + `,${on ? .3 : .1})`; X.beginPath(); X.arc(x, y + 10, 34, 0, 7); X.fill(); X.fillStyle = on ? "#fff3c4" : "#c98a3a"; X.beginPath(); X.ellipse(x, y + 10, 9, 13, 0, 0, 7); X.fill(); } };
  const money = (t, from, count = 60) => { const c = t - from; if (c <= 0) return; for (let i = 0; i < count; i++) { const v = 190 + rnd(i + 3) * 190, q = c * v - rnd(i) * 1000, y = -60 + q % 1040, x = rnd(i + 11) * W + sin(c * 2 + i) * 50, f = cos(c * 4 + i * 2); if (q < 0) continue; X.save(); X.translate(x, y); X.rotate(sin(c * 2.2 + i) * .7); X.scale(1.05, .25 + .8 * abs(f)); X.fillStyle = f > 0 ? "#6fc06a" : "#4f9d55"; X.fillRect(-36, -18, 72, 36); X.fillStyle = "#e3f5cf"; X.fillRect(-31, -13, 62, 26); X.fillStyle = "#3f8748"; X.beginPath(); X.arc(0, 0, 10, 0, 7); X.fill(); X.restore(); } };
  const note = (t, x, y, i) => { const k = (t * .75 + i / 5) % 1; X.save(); X.globalAlpha = sin(k * PI); X.translate(x + sin(k * 7 + i) * 36 + i * 22, y - k * 300); X.rotate(sin(t * 4 + i) * .3); X.font = '400 92px "Lilita One", sans-serif'; X.textAlign = "center"; X.lineWidth = 14; X.lineJoin = "round"; X.strokeStyle = "#3a1804"; X.fillStyle = ["#ffd84a", "#ff8f6b", "#a5e07a"][i % 3]; X.strokeText(i % 2 ? "♫" : "♪", 0, 0); X.fillText(i % 2 ? "♫" : "♪", 0, 0); X.restore(); };
  const dancer = (t, img, z, x, y, i = 0, high = 34) => { const j = hop(t + i * .05, high); shade(x, y + z * .5, z * .55 * (1 - j / 260), .85); star(img, z, x, y - j, sway(t + i * .05, .12)); };
  const beast = (t, name, w, x, y, i = 0, high = 24, flip = 1) => { const j = hop(t + i * .05, high); shade(x, y + 4, w * .5, .8); stand(name, w, x, y - j, sway(t, .06 * (i % 2 ? -1 : 1)), flip, 1 + sin(beat(t) * 2 * PI) * .025); };
  const crowd = (t, y = 700, z = 128, from = 90, to = 1510) => rest.forEach((p, i) => dancer(t, p.chip, z, rest.length < 2 ? from + 130 : lerp(from, to, i / (rest.length - 1)), y + (i % 2) * 26, i));

  /* 1. There's a party in the barnyard, everybody's in */
  function arrive(t) {
    barn(1.14 - .1 * out(u(t, 0, PIG)), .5, .7); lights(t); beast(t, "cow", 235, 185, 760, 0); beast(t, "goat", 205, 390, 735, 1); beast(t, "pig", 270, 1225, 745, 2); beast(t, "white", 215, 1440, 760, 3);
    crowd(t, 755, 130, 130, 1470); // the winners drop in out of the hay loft
    leads.forEach((p, i) => { const at = .62 + i * .12, q = u(t, at - .3, at), z = n > 3 ? 190 : n > 1 ? 240 : 300, x = 800 + (i - (n - 1) / 2) * z * 1.08, y = 660; if (q <= 0) return; shade(x, y + z * .5, z * .55, q); const down = t < at + .9 ? abs(sin((t - at) * 7)) * 70 * exp(-max(0, t - at) * 4) : hop(t, 44); star(t < at + .3 ? p.shock : p.chip, z, x, q < 1 ? lerp(-260, y, q * q) : y - down, t > at + .9 ? sway(t, .12) : 0, 1, t > at && t < at + .1 ? .84 : 1); K.puff(x, y + z * .5, u(t, at, at + .8), 1.2); });
    words(t, 1.05, PIG - .05, title, 800, 180, min(140, 2300 / max(8, title.length))); if (cash) words(t, 1.65, PIG - .05, cash, 800, 310, 92, .02, "#fff");
  }
  /* 2. The pig's on the banjo with a great big grin */
  function pig(t) {
    barn(1.55, .3, .75); const s = t - PIG; shade(620, 850, 300, 1); stand("pig", 560, 620 + sin(t * 24) * 3, 860 - hop(t, 26), sway(t, .07), 1, 1 + sin(beat(t) * 2 * PI) * .03); for (let i = 0; i < 5; i++) note(t, 800, 520, i);
    leads.slice(0, 3).forEach((p, i) => dancer(t, p.chip, 250 - i * 20, lerp(1900, 1130 + i * 190, back(u(s, .3 + i * .1, .8 + i * .1))), 715 - i * 30, i, 46)); beast(t, "brown", 200, 215, 850, 1, 30); if (!rest.length && n < 2) beast(t, "white", 190, 1420, 850, 3, 34, -1); rest.slice(0, 2).forEach((p, i) => dancer(t, p.chip, 160, 1375 + i * 145, 790, i + 2)); K.puff(620, 850, u(s, 0, .5), 1);
  }
  /* 3. The goat's on the table and the cow's on the floor */
  function table(t) {
    const cow = t >= COW, s = t - (cow ? COW : GOAT); barn(cow ? 1.45 : 1.35, cow ? .5 : .65, .8); lights(t);
    if (!cow) {
      const j = hop(t, 54), dip = exp(-((beat(t) % 1 + 1) % 1) * 5) * 10, y = 640 + dip; rest.forEach((p, i) => { const r = floor(i / 2); dancer(t, p.chip, 135, i % 2 ? 1490 - r * 128 : 110 + r * 128, r ? 800 : 700, i); }); shade(800, 850, 420, .9);
      X.fillStyle = "#5a3214"; for (const q of [-1, 1]) { X.save(); X.translate(800 + q * 270, y + 20); X.rotate(-q * .13); X.fillRect(-20, 0, 40, 205 - dip); X.restore(); } X.fillStyle = "#3f220c"; X.fillRect(505, y + 96, 590, 26); // a trestle table, and it bends
      const g = X.createLinearGradient(0, y, 0, y + 46); g.addColorStop(0, "#b9773a"); g.addColorStop(1, "#7a451c"); X.fillStyle = g; X.beginPath(); X.roundRect(430, y, 740, 46, 10); X.fill(); X.fillStyle = "rgba(60,28,6,.35)"; X.fillRect(436, y + 21, 728, 4);
      stand("bucket", 120, 1080, y + 4 - hop(t + .06, 26), sin(t * 9) * .06); put("egg", 58, 520, y - 34 - hop(t + .1, 40), t * 3); stand("goat", 310, 800, y + 8 - j, sway(t, .13)); K.puff(800, 850, u(s, 0, .5), 1.1); leads.slice(0, 2).forEach((p, i) => dancer(t, p.chip, 205, i ? 1250 : 350, 640, i, 50));
    } else { // she spins on her back, and the winner jumps over
      crowd(t, 690, 130, 120, 1480); shade(800, 808, 360, 1); K.puff(800, 800, (s * 1.4) % 1, 1.1); X.save(); X.translate(800, 690); X.scale(1.12, .72); X.rotate(s * 9.5); put("cow", 330, 0, 0); X.restore();
      leads.slice(0, 3).forEach((p, i) => { const k = u(s, .12 + i * .14, 1.2 + i * .14); shade(lerp(230, 1370, k), 800, 90, .6); star(p.chip, 215, lerp(230, 1370, io(k)), 700 - sin(k * PI) * 470, k * 2 * PI); });
    }
  }
  /* 4. And there's a fox in a bow tie at the henhouse door. Everybody has seen him. */
  function fox(t) {
    const s = t - FOX, caught = t >= CAUGHT, c = t - CAUGHT; barn(1.3, .5, .85); const creep = u(s, .2, 2.9), join = u(t, LINE - 1.05, LINE - .1), x = lerp(-190, 760, creep) + join * 60, step = abs(sin(s * 7.8)) * (creep < 1 ? 26 : 0);
    X.fillStyle = `rgba(16,8,30,${caught ? .22 * (1 - join) : .5})`; X.fillRect(0, 0, W, H); const spot = caught ? 1 - join : u(s, .1, .5); X.save(); X.globalCompositeOperation = "lighter"; const q = X.createRadialGradient(x, 640, 40, x, 640, 330); q.addColorStop(0, `rgba(255,232,160,${.42 * spot})`); q.addColorStop(1, "rgba(255,232,160,0)"); X.fillStyle = q; X.beginPath(); X.ellipse(x, 640, 330, 300, 0, 0, 7); X.fill(); X.restore();
    // the hens have the egg he is after; one by one, everybody comes up to look
    if (!caught) { shade(1240, 806, 190, .9); stand("gold", 165, 1240, 812); K.rays(1240, 700, 300, t, .5); }
    const seen = [...leads, ...rest], up = (i) => back(u(c, .04 + i * .06, .3 + i * .06)); shade(x, 806, 120, .9); const gulp = caught ? exp(-c * 6) * 50 : 0;
    put(caught && !join ? "fox" : "host", 265, x, 690 - step - gulp - (join ? hop(t, 34) : 0), caught ? (join ? sway(t, .12) : sin(t * 34) * .03) : .12 + sin(s * 7.8) * .06);
    if (caught) {
      const S = [[1090, 700, 210], [440, 700, 190], [1300, 720, 170], [250, 730, 170], [1465, 700, 150], [105, 700, 150], [955, 810, 150], [590, 815, 150]];
      seen.slice(0, 8).forEach((p, i) => { const [a, b, z] = S[i], k = up(i); if (k <= 0) return; if (join) dancer(t, p.chip, z, a, b, i); else { shade(a, b + z * .5, z * .55, k); star(c < 1.1 ? p.shock : p.sly, z, a, lerp(1100, b, k), a < x ? .1 : -.1); } });
      if (seen.length < 5) { beast(t, "strain", 230, 225, 850, 0, join ? 30 : 0); beast(t, "wow", 230, 1400, 850, 1, join ? 30 : 0); }
      words(t, CAUGHT + .3, LINE - 1.15, "Evening.", x, 450, 92, -.05, "#fff");
    }
  }
  /* 5. Don't count your chickens! Four steps one way, four steps back; the fox goes the other way. */
  function line(t) {
    const b = beat(t), leg = floor(b / 4), k = io(cl((b / 4 - leg) * 1.02)), side = (leg % 2 ? 1 - k : k) * 2 - 1, dx = side * 105, z0 = 1.12 + .05 * sin(b * PI / 8); barn(z0, .5 + side * .12, .8); lights(t); money(t, LINE - .2);
    const back2 = [["cow", 205], ["white", 185], ["goat", 175], ["pig", 215], ["brown", 185]]; back2.forEach(([name, w], i) => beast(t, name, w, 800 + (i - 2) * 262 + dx * .8, 650, i, 30));
    const row = rest, spread = row.length > 1 ? min(205, 1240 / (row.length - 1)) : 0; row.forEach((p, i) => dancer(t, p.chip, 150, 800 + (i - (row.length - 1) / 2) * spread + dx, 690, i * .4, 38)); // the players, behind the winner
    const zz = n > 4 ? 170 : n > 1 ? 210 : 260; leads.forEach((p, i) => { const x = 800 + (i - (n - 1) / 2) * min(zz * 1.05, 1250 / n) + dx, turn = u(b % 8, 6.9, 8) * 2 * PI; const j = hop(t, 42); shade(x, 782 + zz * .3, zz * .55, 1); star(p.chip, zz, x, 755 - j, sway(t, .12) + turn); });
    const fx = 800 - side * 610; shade(fx, 858, 105, .9); put(abs(side) < .55 ? "fox" : "host", 195, fx, 775 - hop(t, 30), -sway(t, .15)); [["chick", 92, -430], ["chick", 80, -300], ["chick", 92, 430], ["chick", 80, 300]].forEach(([c, w, off], i) => { shade(800 + off + dx, 866, 44, .8); stand(c, w, 800 + off + dx, 872 - hop(t + i * .1, 40), sway(t, .2)); });
  }
  /* 6. ...till they hatch. */
  function finale(t) {
    const s = t - BORN, born = s >= 0, sh = born ? exp(-s * 7) * 15 : u(t, FINALE + .5, BORN) * 7; X.save(); X.translate(sin(t * 88) * sh, cos(t * 71) * sh); barn(1.12 + .1 * io(u(t, FINALE, BORN)), .5, .8); lights(t); const GY = 790, big = n > 1 ? 570 : 385;
    if (born) K.rays(800, 560, 1000, t, .85 * u(s, 0, .25)); money(t, LINE - .2, 60);
    [["cow", 215, 150], ["goat", 185, 345], ["pig", 230, 1255], ["white", 195, 1450]].forEach(([m, w, x], i) => beast(t, m, w, x, 650, i, born ? 40 : 10)); const L = rest.length; rest.forEach((p, i) => { const left = i % 2 === 0, r = floor(i / 2), x = left ? 455 - r * 135 : 1145 + r * 135; dancer(t, born ? p.chip : p.shock, 152, x, 735 + (r % 2) * 30, i, born ? 46 : 8); });
    if (!born) { const g = back(u(t, FINALE, FINALE + .35)); shade(800, GY + 40, 280, 1); X.save(); X.translate(800, GY + 52); X.rotate(sin(t * 47) * .05 * u(t, FINALE + .4, BORN)); stand("gold", 440 * g * (n > 1 ? 1.1 : 1), 0, 0); X.restore(); }
    else {
      const pop = back(u(s, 0, .32)), j = s > .6 ? hop(t, 40) : 0, z = n > 4 ? 160 : n > 2 ? 195 : n > 1 ? 225 : 270, l = u(s, 0, 1.2); shade(800, GY + 44, 340, 1); X.save(); X.beginPath(); X.rect(0, -300, W, GY - 118 + 300); X.clip();
      leads.forEach((p, i) => { const x = 800 + (i - (n - 1) / 2) * min(z * .95, 560 / n * 1.6), y = lerp(GY + 60, 508, pop) - j - (n > 1 ? abs(i - (n - 1) / 2) * -14 : 0); star(p.chip, z, x, y, s > .6 ? sway(t, .1) : 0, 1, 1 + sin(cl(s / .3) * PI) * .14); }); X.restore();
      stand("half", big, 800, GY + 58, 0, 1, n > 1 ? .68 : 1); if (l < 1) put("lid", 390, 800 + l * 1000, 470 - sin(l * PI * .8) * 420 + l * l * 500, l * 7);
      for (let i = 0; i < 6; i++) { const q = u(s, .25 + i * .09, .7 + i * .09), to = [-560, -420, -285, 285, 420, 560][i]; if (q <= 0) continue; const y = GY + 82 - sin(q * PI) * 300 - (q >= 1 ? hop(t + i * .07, 46) : 0); stand("chick", 112, 800 + to * out(q), y, q < 1 ? q * 6.28 : sway(t, .16)); }
      const f = u(s, 1.1, 1.6); if (f > 0) { const x = lerp(1800, 1395, out(f)); shade(x, 850, 105, .8); put("cry", 200, x, 765 - hop(t, 12), sin(t * 8) * .05); }
      K.feathers(800, 520, u(s, 0, 1.5), 26, 620); words(t, BORN + .45, DANCE_LEN + 1, title, 800, 118, min(140, 2300 / max(8, title.length))); if (cash) words(t, BORN + .95, DANCE_LEN + 1, cash, 800, 228, 92, .02, "#fff");
    }
    X.restore(); K.flash(u(t, BORN - .02, BORN + .3));
  }
  return K.frame((t) => {
    if (t < PIG) arrive(t); else if (t < GOAT) pig(t); else if (t < FOX) table(t); else if (t < LINE) fox(t); else if (t < FINALE) line(t); else finale(t);
    for (const c of [PIG, GOAT, COW, LINE, FINALE]) { const q = u(t, c - .08, c + .13); if (q > 0 && q < 1) { X.fillStyle = `rgba(255,214,130,${.8 * sin(q * PI)})`; X.fillRect(0, 0, W, H); } } const d = u(t, FOX - .1, FOX + .25); if (d > 0 && d < 1) { X.fillStyle = `rgba(30,14,40,${sin(d * PI)})`; X.fillRect(0, 0, W, H); }
    K.fade(max(1 - u(t, 0, .35), u(t, DANCE_LEN - .5, DANCE_LEN)));
  });
}
