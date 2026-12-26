// The intro film of The Empty Throne: 12.7 seconds and nobody talks (Kevin 2026-12-26). King Gerald throws up a grape at his birthday party, and chokes on it. Everybody is terribly sad,
// for one second. Then everybody notices the throne. A stampede, a fight, and "it's mine!" goes to the grape.
// The words are the chorus of the song: "The king is dead, oh no, the king is dead, hooray! Now there's an empty throne, and it's mine by the end of the day". lib/film.js plays it, the
// sound is tools/sounds/shortintros.py fatalgrape. Everything is a cut-out slid about on a canvas; the pictures are the game's own (tools/outrank/s-game.js and pack.py).
// TO CHANGE THE FILM: edit the scenes, then film the slow TVs' copy again (node tools/outrank/film.mjs) and its still (tools/films/stills.py).
import { COURTIERS } from "../data/courtiers.js";

const W = 1600, H = 900, B = 60 / 132, S = 3.3, IN = 10.64, END = S + 20 - IN, DIR = "/brand/outrank/", FACE = "Grenze", PICS = {}; let loading = null;
const PLATES = ["party", "table", "hall", "king", "grape", "crown"];
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n] = i; done(true); }; i.onerror = () => done(false); i.src = `${DIR}${n}.webp`; });
export const THRONE_FILM = {
  label: "Outrank intro film", song: "fatalgrape", length: END, video: DIR + "film/intro.mp4", busy: 7.6,
  load: () => (loading ||= Promise.all([...PLATES, ...COURTIERS.map((c) => "c-" + c.id)].map(pic).concat(document.fonts?.load(`800 100px ${FACE}`).catch(() => null))).then((l) => { const ok = l.slice(0, -1).every(Boolean); if (!ok) loading = null; return ok; })),
  make: async (ctx) => director(ctx),
};

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, out3 = (t) => 1 - (1 - clamp(t)) ** 3, in2 = (t) => clamp(t) ** 2;
const spring = (t) => { t = clamp(t); return 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2; }, noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const IDS = COURTIERS.map((c) => c.id), MOOD = { calm: 0, talk: 1, cross: 2, shock: 3 };

export function director(X) {
  const q = X.canvas.width / W, beat = (T, off = 0) => Math.abs(Math.sin(((T - S + IN - .24) / B + off) * Math.PI));
  const plate = (n, zoom = 1, x = W / 2, y = H / 2) => { X.save(); X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.drawImage(PICS[n], -x, -y, W, H); X.restore(); };
  /** Everything fn draws, seen through a camera looking at x, y. */
  const cam = (x, y, zoom, fn, turn = 0) => { X.save(); X.translate(W / 2, H / 2); X.rotate(turn); X.scale(zoom, zoom); X.translate(-x, -y); fn(); X.restore(); };
  const shake = (t, much = 16) => { if (t >= 0 && t < .4) { const k = much * (1 - t / .4); X.translate(Math.sin(t * 95) * k, Math.cos(t * 80) * k); } };
  /** A character: x, y = the middle of the chip, d = how wide it is. img: their four moods in a row. */
  function face(img, mood, x, y, d, { turn = 0, sx = 1, sy = 1, dark = 0 } = {}) {
    X.save(); X.translate(x, y); X.rotate(turn); X.scale(sx * d / 320, sy * d / 320); if (dark) X.filter = `brightness(${1 - dark})`; X.drawImage(img, mood * 568, 0, 568, 688, -284, -432, 568, 688); X.restore();
  }
  const court = (id, mood, ...a) => face(PICS["c-" + id], MOOD[mood], ...a);
  const shade = (x, y, w, a = .4) => { X.fillStyle = `rgba(10,2,8,${a})`; X.beginPath(); X.ellipse(x, y, w / 2, w * .09, 0, 0, 7); X.fill(); };
  /** The king, dead on the carpet with the grape in his mouth, and the rest of the grapes round him for as long as he lies there (Kevin 2026-12-25). t = seconds since he landed. */
  const floored = (t) => { shade(800, 812, 230); face(PICS.king, 3, 800, 735 - (t < .3 ? (.3 - t) * 900 : 0), 190, { turn: -.22 });
    if (t > .3) [[690, 820], [880, 850], [945, 800], [650, 780], [735, 862], [905, 758]].forEach(([x, y], i) => { const k = clamp((t - .3) / .9); shade(x, y + 13, 26, .3); thing("grape", lerp(800, x, out3(k * 2)), y - Math.abs(Math.sin(k * 9)) * 70 * (1 - k), 26, i * 1.1); }); };
  const thing = (n, x, y, w, turn = 0) => { const i = PICS[n]; X.save(); X.translate(x, y); X.rotate(turn); X.drawImage(i, -w / 2, -w * i.height / i.width / 2, w, w * i.height / i.width); X.restore(); };
  function word(text, x, y, size, T, at, { fill = "#ffe9b0", edge = "#3a0a18", turn = 0, wide = 1440, from = 1.8 } = {}) {
    const t = T - at; if (t < 0) return; const k = lerp(from, 1, spring(t / .22));
    X.save(); X.globalAlpha = clamp(t / .05); X.translate(x, y); X.rotate(turn); X.scale(k, k); X.font = `800 ${size}px ${FACE}`; const len = X.measureText(text).width; if (len > wide) X.font = `800 ${size *= wide / len}px ${FACE}`;
    X.textAlign = "center"; X.textBaseline = "middle"; X.lineJoin = "round"; X.strokeStyle = "rgba(10,2,8,.5)"; X.lineWidth = size * .17; X.strokeText(text, 0, size * .07); X.strokeStyle = edge; X.lineWidth = size * .15; X.strokeText(text, 0, 0); X.fillStyle = fill; X.fillText(text, 0, 0); X.restore();
  }
  const veil = (a, c = "24,6,20") => { if (a > 0) { X.fillStyle = `rgba(${c},${a})`; X.fillRect(-W, -H, W * 3, H * 3); } };
  const flash = (t, len = .2) => { if (t >= 0 && t < len) veil(.85 * (1 - t / len), "255,244,214"); };
  const spot = (x, y, r, a) => { const g = X.createRadialGradient(x, y, r * .55, x, y, r * 1.5); g.addColorStop(0, "rgba(14,3,14,0)"); g.addColorStop(1, `rgba(14,3,14,${a})`); X.fillStyle = g; X.fillRect(-W, -H, W * 3, H * 3); };
  function confetti(t) { if (t < 0) return; for (let i = 0; i < 80; i++) { const y = t * (260 + noise(i) * 240) - noise(i + 7) * 560 - 40, x = noise(i + 3) * W + Math.sin(t * 3 + i) * 34; if (y < -30 || y > H + 30) continue; X.save(); X.translate(x, y); X.rotate(t * 4 + i); X.scale(1, Math.sin(t * 7 + i)); X.fillStyle = ["#d8324a", "#f0b93c", "#2f6bd0", "#2f9a58", "#8e3fb0", "#fff6e0"][i % 6]; X.fillRect(-9, -6, 18, 12); X.restore(); } }

  /* ---------- the scenes ---------- */
  const HOME = IDS.map((id, i) => { const L = i % 2 ? 1 : -1, n = Math.floor(i / 2); return [800 + L * [250, 430, 600, 740][n], [700, 560, 710, 555][n], L]; });
  const BACK = [2, 3, 6, 7, 0, 1, 4, 5].filter((i) => i < IDS.length), at = (sung) => S + sung - IN; // from the back to the front; the moment a word is sung
  const DEAD = 2.55, SEEN = at(12.62), CHARGE = at(13.84), SEAT = at(14.8), MINE = at(17.32), SIT = [800, 322];
  const tear = (x, y, r, a) => { if (a <= 0) return; X.save(); X.globalAlpha = a; X.fillStyle = "#7cc8ff"; X.strokeStyle = "#e8f7ff"; X.lineWidth = r * .22; X.beginPath(); X.moveTo(x, y - r * 1.9); X.quadraticCurveTo(x + r * 1.3, y, x, y + r); X.quadraticCurveTo(x - r * 1.3, y, x, y - r * 1.9); X.fill(); X.stroke(); X.restore(); };
  const gleam = (x, y, r, a) => { if (r <= 0 || a <= 0) return; X.save(); X.globalAlpha = clamp(a); X.translate(x, y); X.fillStyle = "#fffbe0"; X.beginPath(); for (let i = 0; i < 8; i++) { const k = i % 2 ? r * .15 : r, v = i * Math.PI / 4; X.lineTo(Math.cos(v) * k, Math.sin(v) * k); } X.fill(); X.restore(); };
  const puff = (x, y, r, a) => { if (a <= 0) return; const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(240,226,206,${a})`); g.addColorStop(.6, `rgba(240,226,206,${a * .7})`); g.addColorStop(1, "rgba(240,226,206,0)"); X.fillStyle = g; X.beginPath(); X.arc(x, y, r, 0, 7); X.fill(); };

  const scenes = [
    // the birthday party: up goes a grape, and in it goes
    [0, (T) => { cam(800, lerp(470, 505, ease(T / 1.4)), lerp(1.12, 1.5, ease((T - .5) / .9)), () => {
      const g = clamp((T - .15) / .9), in1 = T > 1.05, bad = clamp((T - 1.3) / .8); plate("party"); [["prunella", 240, 520], ["fumbles", 440, 545], ["timothy", 1160, 545], ["keith", 1370, 520]].forEach(([id, x, y], i) => court(id, T > 1.6 ? "shock" : T < 1.05 ? "calm" : "talk", x, y - (T < 1.3 ? Math.abs(Math.sin(T * 6 + i)) * 12 : 0), 170));
      const w = bad ? Math.sin(T * 44) * .06 * (.4 + bad) : 0, gulp = in1 ? Math.exp(-(T - 1.05) * 9) * .14 : 0; for (const [mood, a] of [[in1 && T < 1.32 ? 0 : 2, 1], [4, ease((T - 1.4) / .6)]]) { if (a <= 0) continue; X.globalAlpha = a; face(PICS.king, mood, 800 + Math.sin(T * 61) * 8 * bad, 490 + in2((T - 2.22) / .33) * 560, 285, { turn: in1 ? w + in2((T - 2.22) / .33) * .9 : -.1 * Math.sin(g * Math.PI), sx: 1 + gulp + bad * .07 * Math.sin(T * 30), sy: 1 - gulp - bad * .06 * Math.sin(T * 30) }); } X.globalAlpha = 1; plate("table");
      if (!in1) thing("grape", lerp(1010, 800, g), lerp(620, 545, g) - Math.sin(g * Math.PI) * 330, 52, g * 9); }); if (T > 1.4) spot(800, 470, 420, .5 * clamp((T - 1.4) / .5)); }],
    // down he goes, everybody comes for a look, and everybody is so, so sad: "The king is dead! Oh no!"
    [DEAD, (T, t) => { X.save(); shake(t, 18); cam(800, lerp(660, 500, ease((t - .3) / .7)), lerp(1.7, 1.14, ease((t - .3) / .7)), () => { plate("hall"); floored(t); const sad = ease((T - at(10.7)) / .3);
      BACK.forEach((i) => { const [x, y, L] = HOME[i], k = spring((t - .3 - i * .05) / .28); court(IDS[i], "shock", x, lerp(H + 200, y, k) + sad * 16, 175, { turn: -L * (.06 + .1 * sad) + Math.sin(T * 17 + i) * .02 * sad, sy: 1 - .04 * sad }); }); spot(800, 700, 360, .72 * sad);
      if (sad) BACK.forEach((i) => { const [x, y, L] = HOME[i], p = ((T - at(10.75)) / .62 + i * .31) % 1; tear(x - L * 24 - L * p * 8, y - 2 + p * 96, 11, sad * (1 - p * p)); }); }); X.restore(); }],
    // hang on
    [SEEN, (T, t) => { cam(800, 330, 1.75 + t * .5, () => { plate("hall"); spot(800, 330, 250, .7); }); [[640, 210], [965, 260], [800, 130], [905, 480], [680, 520]].forEach(([x, y], i) => gleam(x, y, 95 * Math.sin(clamp((t - i * .07) / .42) * Math.PI), 1)); flash(t, .16); }],
    // every one of them has seen it
    [SEEN + .55, (T, t) => { const w = W / 4, h2 = H / 2; IDS.forEach((id, i) => { const x = i % 4 * w, y = Math.floor(i / 4) * h2, at1 = SEEN + .55 + i * .05, k = spring((T - at1) / .14), c = COURTIERS[i].col; X.save(); X.beginPath(); X.rect(x + 3, y + 3, w - 6, h2 - 6); X.clip(); X.fillStyle = c; X.fillRect(x, y, w, h2); const g = X.createRadialGradient(x + w / 2, y + 230, 40, x + w / 2, y + 230, 330); g.addColorStop(0, "rgba(255,240,190,.45)"); g.addColorStop(1, "rgba(20,0,20,.55)"); X.fillStyle = g; X.fillRect(x, y, w, h2); court(id, T > at1 ? "calm" : "shock", x + w / 2, y + 285 - 26 * Math.sin(k * Math.PI), 250, { turn: (x < W / 2 ? 1 : -1) * .16 * k }); if (T > at1) gleam(x + w / 2 + 58, y + 262, 42 * Math.sin(clamp((T - at1) / .3) * Math.PI), 1); X.restore(); }); }],
    // "Hooray!"
    [CHARGE, (T, t) => { X.save(); shake(t, 20); X.translate(Math.sin(T * 70) * 5, Math.cos(T * 63) * 5); cam(800, lerp(480, 400, ease(t)), lerp(1.05, 1.32, in2(t / .96)), () => { plate("hall"); const squash = 1 + .35 * Math.abs(Math.sin(T * 24)); shade(800, 812, 230); face(PICS.king, 3, 800, 755, 190, { turn: -.22, sx: 1.12, sy: 1 / squash });
      [...IDS.keys()].sort((a, b) => HOME[a][1] - HOME[b][1]).forEach((i) => { const [x, y, L] = HOME[i], jump = clamp(t / .28), go = clamp((t - .26 - (i % 4) * .05) / .52), px = lerp(x, 800 + L * (30 + (i % 4) * 34), ease(go)), py = lerp(y, 400 + (i % 3) * 40, ease(go)) - (go > 0 && go < 1 ? Math.abs(Math.sin(go * 14 + i)) * 46 : 0) - Math.sin(jump * Math.PI) * 130; for (let n = 0; n < 3 && go > 0; n++) puff(px + L * (60 + n * 46), py + 70, 60 - n * 10, .5 * (1 - go * .5)); court(IDS[i], "talk", px, py, lerp(175, 140, go), { turn: go > 0 ? -L * .3 + Math.sin(T * 30 + i) * .08 : Math.sin(T * 20 + i) * .2 }); }); }); confetti(t + .5); X.restore(); flash(t); }],
    // "Now there's an empty throne": not for long. One after another, bumped off
    [SEAT, (T, t) => { const step = B / 2, k = Math.floor(t / step), p = (t / step) % 1, late = ease((T - at(16.3)) / .2), who = (n) => IDS[(n * 3 + 1) % IDS.length]; X.save(); X.translate(Math.sin(T * 50) * 3, 0); cam(800, 350, 1.55 + t * .08, () => { plate("hall");
      if (!late) { if (k) { const s = k % 2 ? 1 : -1; court(who(k - 1), "shock", SIT[0] + p * 760 * s, SIT[1] + p * p * 800 - p * 330, 170, { turn: p * 6 * s }); } court(who(k), p > .72 ? "shock" : "calm", SIT[0], SIT[1] - (1 - spring(p / .4)) * 240, 170, { sy: 1 - .12 * Math.sin(clamp((p - .1) / .4) * Math.PI) }); }
      else { // "and it's mine by the end of the day": all of them at once
        const r = 150 * (1 + .08 * Math.sin(T * 26)); for (let i = 0; i < 11; i++) { const a = i * .57 + T * 5, q2 = i % 2 ? .75 : 1; puff(800 + Math.cos(a) * r * q2 * 1.15, 335 + Math.sin(a) * r * q2 * .75, 120, .6); } IDS.forEach((id, i) => { const a = i / IDS.length * 6.28 - T * 6.5, out = 150 + 46 * Math.sin(T * 19 + i * 2); court(id, i % 2 ? "talk" : "shock", 800 + Math.cos(a) * out * 1.15, 335 + Math.sin(a) * out * .74, 104, { turn: a * 2 + T * 4 }); }); for (let i = 0; i < 7; i++) puff(800 + Math.cos(i * .9 - T * 4) * 78, 335 + Math.sin(i * .9 - T * 4) * 50, 84, .6);
        const c = T * 9; thing("crown", 800 + Math.sin(c) * 60, 130 - Math.abs(Math.sin(c * .8)) * 60, 100, Math.sin(c) * .6); for (let i = 0; i < 5; i++) gleam(800 + Math.cos(i * 1.3 + T * 7) * 250, 330 + Math.sin(i * 1.3 + T * 7) * 170, 34 * Math.abs(Math.sin(T * 11 + i)), 1); } }); X.restore(); flash(T - at(16.3), .12); }],
    // "Mine!": the grape
    [MINE, (T, t) => { X.save(); shake(t, 26); const u = ease((t - .9) / .5); cam(800, lerp(345, 450, u), lerp(1.9, 1.02, u), () => { plate("hall"); const drop = in2((t - .28) / .2), sq = t > .48 ? 1 - .2 * Math.exp(-(t - .48) * 9) * Math.cos((t - .48) * 28) : 1;
      IDS.forEach((id, i) => { const L = i % 2 ? 1 : -1, n = Math.floor(i / 2), k = spring(t / .3), fx = 800 + L * (150 + n * 135), fy = [470, 560, 500, 600][n]; court(id, "shock", lerp(800, fx, k), lerp(335, fy, k) - Math.sin(clamp(t / .3) * Math.PI) * 110, 135, { turn: L * (lerp(2, .12, k)) }); });
      shade(800, 440, 120, .4); X.save(); X.translate(800, 440); X.scale(2 - sq, sq); thing("grape", 0, -58, 112, .05 * Math.sin(T * 3)); if (t > .28) thing("crown", 0, lerp(-420, -138, drop), 134, -.06); X.restore(); for (let i = 0; i < 6; i++) gleam(800 + Math.cos(i * 1.05 + T) * 130, 360 + Math.sin(i * 1.05 + T) * 120, 40 * Math.abs(Math.sin(T * 5 + i * 1.9)), clamp(t * 3)); }); X.restore();
      const big = t - .95; if (big > 0) { const g = X.createLinearGradient(0, 560, 0, H); g.addColorStop(0, "rgba(36,5,18,0)"); g.addColorStop(.5, `rgba(36,5,18,${.86 * clamp(big / .2)})`); X.fillStyle = g; X.fillRect(0, 560, W, H); } word("The Empty Throne", 800, 752, 190, T, MINE + .95, { fill: "#ffd257", edge: "#2c0716", from: 1.5 }); flash(t); veil(clamp((T - END + .4) / .35), "16,66,48"); }],
  ];
  return (T) => { let i = scenes.length - 1; while (i && T < scenes[i][0]) i--; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = "source-over"; X.fillStyle = "#180614"; X.fillRect(0, 0, W, H); scenes[i][1](T, T - scenes[i][0]); };
}
