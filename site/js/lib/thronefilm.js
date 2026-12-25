// The intro film of Outrank: The Empty Throne (Kevin 2026-12-25, "a cool story with stakes and drama. Intro video"): 31 seconds, cut to the
// words of the song. King Gerald, his birthday, one grape, eight mourners who aren't, and twelve bells. lib/film.js plays it.
// Everything is a cut-out slid about on a canvas; the pictures are the game's own (tools/outrank/s-game.js and pack.py).
// The song: 132 beats a minute, first word at .24 s. The numbers below are the moments the words are sung.
// TO CHANGE THE FILM: edit the scenes, then film the slow TVs' copy again (node tools/outrank/film.mjs).
import { COURTIERS, WHO } from "../data/courtiers.js";

const W = 1600, H = 900, B = 60 / 132, IN = .24, DIR = "/brand/outrank/", FACE = "Grenze", PICS = {}; let loading = null;
const PLATES = ["party", "table", "hall", "clock", "cell", "bars", "board", "king", "grape", "crown", "bell", "pieces"];
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n] = i; done(true); }; i.onerror = () => done(false); i.src = `${DIR}${n}.webp`; });
export const THRONE_FILM = {
  label: "Outrank intro film", song: "outranksong", length: 30.8, video: DIR + "film/intro.mp4", busy: 14.2,
  load: () => (loading ||= Promise.all([...PLATES, ...COURTIERS.map((c) => "c-" + c.id)].map(pic).concat(document.fonts?.load(`800 100px ${FACE}`).catch(() => null))).then((l) => { const ok = l.slice(0, -1).every(Boolean); if (!ok) loading = null; return ok; })),
  make: async (ctx) => director(ctx),
};

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t, ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, out3 = (t) => 1 - (1 - clamp(t)) ** 3, in2 = (t) => clamp(t) ** 2;
const spring = (t) => { t = clamp(t); return 1 + 2.7 * (t - 1) ** 3 + 1.7 * (t - 1) ** 2; }, noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const IDS = COURTIERS.map((c) => c.id), MOOD = { calm: 0, talk: 1, cross: 2, shock: 3 };

export function director(X) {
  const q = X.canvas.width / W, beat = (T, off = 0) => Math.abs(Math.sin(((T - IN) / B + off) * Math.PI));
  const plate = (n, zoom = 1, x = W / 2, y = H / 2) => { X.save(); X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.drawImage(PICS[n], -x, -y, W, H); X.restore(); };
  /** Everything fn draws, seen through a camera looking at x, y. */
  const cam = (x, y, zoom, fn, turn = 0) => { X.save(); X.translate(W / 2, H / 2); X.rotate(turn); X.scale(zoom, zoom); X.translate(-x, -y); fn(); X.restore(); };
  const shake = (t, much = 16) => { if (t >= 0 && t < .4) { const k = much * (1 - t / .4); X.translate(Math.sin(t * 95) * k, Math.cos(t * 80) * k); } };
  /** A character: x, y = the middle of the chip, d = how wide it is. img: their four moods in a row. */
  function face(img, mood, x, y, d, { turn = 0, sx = 1, sy = 1, dark = 0 } = {}) {
    X.save(); X.translate(x, y); X.rotate(turn); X.scale(sx * d / 320, sy * d / 320); if (dark) X.filter = `brightness(${1 - dark})`; X.drawImage(img, mood * 568, 0, 568, 688, -284, -432, 568, 688); X.restore();
  }
  const court = (id, mood, ...a) => face(PICS["c-" + id], MOOD[mood], ...a);
  const chat = (T, i = 0) => (Math.sin(T * 24 + i * 2) > 0 ? "talk" : "calm");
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

  /* ---------- the scenes: [from, draw(T, t = seconds into it)] ---------- */
  const scenes = [
    // "King Gerald had a birthday, and he had a little grape"
    [0, (T, t) => { cam(800, lerp(450, 476, ease(t / 3.6)), lerp(1, 1.22, ease(t / 3.4)), () => {
      plate("party"); [["prunella", 240, 520], ["fumbles", 440, 545], ["timothy", 1160, 545], ["keith", 1370, 520]].forEach(([id, x, y], i) => court(id, chat(T, i), x, y - beat(T, i * .5) * 16, 170));
      const up = beat(T) * 18; face(PICS.king, T > 2.95 ? 2 : chat(T) === "talk" ? 1 : 0, 800, 500 - up, 270, { turn: Math.sin(T * 6.9) * .06 }); plate("table");
      const g = (T - 2.5) / .72; if (g > 0 && g < 1) thing("grape", lerp(1062, 800, g), lerp(620, 590 - up, g) - Math.sin(g * Math.PI) * 300, 46, g * 8); }); }],
    // "It went the wrong way down his throat, and there was no escape"
    [3.55, (T, t) => { const bad = clamp((T - 4.5) / 1.6); cam(800, 520, 1.5 + t * .1, () => { plate("party");
      const w = T < 6.6 ? Math.sin(T * 44) * .05 * (.4 + bad) : 0, fall = in2((T - 6.62) / .55); for (const [mood, a] of [[2, 1], [4, ease(bad * 1.3)]]) { X.globalAlpha = a; face(PICS.king, mood, 800 + Math.sin(T * 61) * 7 * bad, 520 + fall * 560, 330, { turn: w + fall * .9, sx: 1 + bad * .06 * Math.sin(T * 30), sy: 1 - bad * .05 * Math.sin(T * 30) }); } X.globalAlpha = 1; // his chip goes red
      plate("table"); });
      if (T > 4.5 && T < 6.6) spot(800, 470, 420, .55 * bad); flash(T - 6.62, .14); }],
    // the band plays, and everybody has a look
    [7.3, (T, t) => { cam(800, lerp(640, 430, ease((T - 8.3) / 2.2)), lerp(1.75, 1, ease((T - 8.3) / 2.2)), () => { plate("hall"); floored(t);
      IDS.forEach((id, i) => { const k = spring((T - 8.62 - i * B / 2) / .3), L = i % 2 ? 1 : -1, n = Math.floor(i / 2), x = 800 + L * [250, 430, 600, 740][n], y = [700, 560, 710, 555][n]; if (T > 8.62 + i * B / 2) court(id, "shock", x, lerp(H + 200, y, k), 175, { turn: -L * .1 }); }); }); }],
    // "The king is dead! Oh no! The king is dead! Hooray!"
    [10.62, (T) => { const joy = T > 13.84, sad = T > 12.05 && T < 12.62; X.save(); if (joy) shake(T - 13.86, 12); cam(800, 455, 1.04 + (joy ? .03 * beat(T) : 0), () => { plate("hall"); floored(9);
      IDS.forEach((id, i) => { const L = i % 2 ? 1 : -1, n = Math.floor(i / 2), x = 800 + L * [250, 430, 600, 740][n], y = [700, 560, 710, 555][n], hop = joy ? Math.abs(Math.sin((T - 13.84) * 9 + i)) * 110 : 0; court(id, joy ? "talk" : sad ? "shock" : T > 12.7 ? (Math.sin(T * 9 + i * 3) > .2 ? "calm" : "cross") : "shock", x, y - hop + (sad ? 14 : 0), 175, { turn: (joy ? Math.sin(T * 14 + i) * .2 : -L * .06) }); }); if (!joy) spot(800, 720, 330, T < 12.7 ? .72 : .5); });
      confetti(T - 13.84); X.restore(); if (!joy) { word("The king is dead!", 800, 250, 170, T, 10.86); if (sad || (T > 12.05 && T < 12.7)) word("Oh no!", 800, 430, 130, T, 12.1, { fill: "#cfe0ff" }); } else word("Hooray!", 800, 260, 250, T, 13.86, { fill: "#ffd257" }); flash(T - 13.84); }],
    // "Now there's an empty throne"
    [14.72, (T, t) => cam(800, lerp(420, 330, ease(t / 1.5)), lerp(1.05, 2.1, ease(t / 1.55)), () => { plate("hall"); spot(800, 330, 300, .75 * clamp(t)); for (let i = 0; i < 12; i++) { const a = T * 2 + i * 1.7, r = 90 + noise(i) * 110; X.fillStyle = `rgba(255,232,160,${.5 + .5 * Math.sin(T * 6 + i * 2)})`; X.beginPath(); X.arc(800 + Math.cos(a) * r, 330 + Math.sin(a) * r * .9, 3, 0, 7); X.fill(); } })],
    // "and it's mine by the end of the day": everybody wants it
    [16.3, (T) => { const w = W / 4, h2 = H / 2; IDS.forEach((id, i) => { const x = i % 4 * w, y = Math.floor(i / 4) * h2, at = 16.36 + i * .11, k = spring((T - at) / .22); if (T < at) return; X.save(); X.beginPath(); X.rect(x + 3, y + 3 + (1 - k) * (i < 4 ? -h2 : h2), w - 6, h2 - 6); X.clip(); X.fillStyle = WHO[id].col; X.fillRect(x, y, w, h2); const g = X.createRadialGradient(x + w / 2, y + 230, 40, x + w / 2, y + 230, 330); g.addColorStop(0, "rgba(255,255,255,.35)"); g.addColorStop(1, "rgba(20,0,20,.5)"); X.fillStyle = g; X.fillRect(x, y, w, h2); court(id, Math.sin(T * 13 + i * 2.1) > 0 ? "talk" : "cross", x + w / 2 + Math.sin(T * 5 + i) * 6, y + 285, 235, { turn: Math.sin(T * 4 + i) * .06 }); X.restore(); });
      if (T > 17.3) { veil(.45 * clamp((T - 17.3) * 5)); word("Mine!", 800, 450, 330, T, 17.32, { fill: "#ffd257" }); } }],
    // the band again: the courts march in
    [18.25, (T, t) => { cam(800, lerp(470, 450, t / 2), lerp(1.22, 1.1, t / 2), () => { X.drawImage(PICS.board, -200, -180, 2000, 1260); const S = 180, HH = 228; for (let r = 0; r < 2; r++) for (let i = 0; i < 8; i++) { const a = (i + .5 + r * .28) / 8 * Math.PI * 2, step = clamp((T - 18.35 - r * .3) / 1.6), hop = Math.floor(step * 3.99), k = hop + ease((step * 3.99) % 1), R = 460 - k * 70 - r * 10, x = 800 + Math.cos(a) * R, y = 505 + Math.sin(a) * R * .66 + (Math.sin(a) > 0 ? 25 : 0); if (step <= 0) continue; const up = Math.sin(((step * 3.99) % 1) * Math.PI) * 34, flip = r === 0 && T > 19.45 + i * .06; shade(x, y + 3, 44, .35); X.drawImage(PICS.pieces, i * S, (flip ? [5, 1, 3, 4, 2, 5, 1, 4][i] : 0) * HH, S, HH, x - 40, y - 86 - up, 80, 101); } });
      word("Five courtiers each. Secret ranks.", 800, 800, 92, T, 18.6, { from: 1.2 }); }],
    // "Twelve bells till midnight"
    [20.16, (T, t) => { const swing = Math.sin((T - 20.2) / B * Math.PI) * .42; cam(800, 450, lerp(1.35, 1.05, out3(t / 1.4)), () => { plate("clock"); const hand = (a, l, w) => { X.save(); X.translate(800, 463); X.rotate(a); X.fillStyle = "#3a1a24"; X.beginPath(); X.moveTo(-w, 26); X.lineTo(-w * .6, -l * .8); X.lineTo(0, -l); X.lineTo(w * .6, -l * .8); X.lineTo(w, 26); X.fill(); X.restore(); }, m = ease(t / 1.5); hand(-(1 - m) * Math.PI / 6 * 3, 135, 11); hand(-(1 - m) * Math.PI * 6, 205, 8); X.fillStyle = "#e2a93a"; X.beginPath(); X.arc(800, 463, 15, 0, 7); X.fill(); });
      for (const s of [-1, 1]) { X.save(); X.translate(800 + s * 560, -30); X.rotate(swing * s); thing("bell", 0, 230, 270); X.restore(); } word("Twelve bells till midnight", 800, 800, 120, T, 20.24, { from: 1.3 }); }],
    // "so mind who you trust"
    [21.6, (T, t) => { cam(800, 500, 1.25 + t * .06, () => plate("hall")); veil(.34); const creep = ease((T - 21.7) / .85); court("timothy", T > 22.42 ? "shock" : "talk", 930, 560, 400, { turn: .05 + (T > 22.42 ? Math.sin(T * 60) * .03 : 0) }); court("backstab", T > 22.35 ? "talk" : "cross", lerp(-260, 520, creep), 580 + beat(T) * 8, 430, { turn: .14 }); word("Mind who you trust", 800, 130, 120, T, 21.82, { from: 1.2 }); }],
    // "One of us rules forever"
    [23.12, (T, t) => { const k = Math.floor((T - 23.12) / .225) % 8, lock = T > 24.36, id = lock ? "crumb" : IDS[k]; cam(800, 330, 1.55 + t * .1, () => { plate("hall"); court(id, lock ? chat(T) : "talk", 800, 375, 190, { sy: 1 + .04 * beat(T) }); const drop = in2((T - 24.3) / .2); if (T > 24.3) thing("crown", 800, lerp(-60, 212, drop), 170, -.08); }); spot(800, 420, 560, .5); word("One of us rules forever", 800, 800, 120, T, 23.24, { from: 1.3 }); flash(T - 24.5, .12); }],
    // "and the rest of us rust"
    [24.98, (T) => { const shut = in2((T - 25.7) / .2); X.save(); shake(T - 25.9, 22); plate("cell", 1.04); ["mumsy", "timothy", "clank", "prunella", "backstab", "fumbles", "keith"].forEach((id, i) => { const k = in2((T - 25.02 - i * .08) / .24); court(id, i % 2 ? "shock" : "cross", 200 + i * 200, lerp(-260, 600 + (i % 2) * 50, k), 175, { turn: Math.sin(i * 5 + T * 2) * .12 }); }); X.save(); X.translate(0, lerp(-H, 0, shut)); plate("bars", 1.04); X.restore(); X.restore(); word("The rest of us rust", 800, 130, 120, T, 25.1, { from: 1.3 }); }],
    // "Who's on the throne? Who's on the throne?"
    [26.14, (T, t) => { const k = Math.floor(t / (B / 2)), id = IDS[(k * 3 + 1) % 8]; cam(800, 330, 1.5 + t * .22, () => { plate("hall"); const p = (t / (B / 2)) % 1; court(id, "talk", 800, 375 + (1 - spring(p / .5)) * -190, 190); if (p < .5) { const old = IDS[(k * 3 + 6) % 8]; court(old, "shock", 800 + p * 900 * (k % 2 ? 1 : -1), 375 + p * p * 900 - p * 200, 190, { turn: p * 7 * (k % 2 ? 1 : -1) }); } }); spot(800, 430, 560, .45); word("Who\u2019s on the throne?", 800, 800, 140, T, T < 27.05 ? 26.18 : 27.08, { from: 1.35 }); }],
    // "Outrank!"
    [28.2, (T, t) => { const g = X.createRadialGradient(800, 430, 60, 800, 430, 980); g.addColorStop(0, "#b01e3c"); g.addColorStop(1, "#2c0716"); X.fillStyle = g; X.fillRect(-60, -60, W + 120, H + 120); X.save(); X.translate(800, 430); X.rotate(T * .16); X.fillStyle = "rgba(255,214,120,.09)"; for (let i = 0; i < 14; i++) { X.rotate(Math.PI / 7); X.beginPath(); X.moveTo(0, 0); X.lineTo(1300, -120); X.lineTo(1300, 120); X.fill(); } X.restore(); X.save(); shake(T - 28.7);
      IDS.forEach((id, i) => { const k = spring((T - 28.75 - i * .03) / .3); if (T > 28.75) court(id, T > 30.1 ? "calm" : chat(T, i), 170 + i * 180, lerp(H + 260, 745 - (i % 2) * 26, k) - beat(T, i * .5) * 7, 165); });
      word("OUTRANK", 800, 400, 330, T, 28.66, { fill: "#ffd257", edge: "#2c0716", from: 1.5 }); if (T < 28.66) word("OUT", 800, 400, 330, T, 28.24, { fill: "#ffd257", edge: "#2c0716" }); if (T > 28.95) thing("crown", 800, lerp(-160, 165, spring((T - 28.95) / .35)), 230, -.05); word("The Empty Throne", 800, 560, 84, T, 29.2, { fill: "#fff6e0", from: 1.2 }); X.restore(); flash(t, .12); flash(T - 28.66, .16); veil(clamp((T - 30.45) / .35), "24,6,20"); }],
  ];
  return (T) => { let i = scenes.length - 1; while (i && T < scenes[i][0]) i--; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = "source-over"; X.fillStyle = "#180614"; X.fillRect(0, 0, W, H); scenes[i][1](T, T - scenes[i][0]); if (T < .25) veil(1 - T / .25); };
}
