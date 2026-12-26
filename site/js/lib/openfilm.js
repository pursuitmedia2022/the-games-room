// The opening film of the whole app, "Who's In?" (Kevin 2026-12-26: "it needs to be vegas...a giant party", "Just do a big dance number", "it needs to be about the games room").
// The 20 player characters dance down a Vegas strip built out of games, one number for each part of the app (Trivia, Board, Card & Casino, Drinking), to the song he picked.
// Everybody is in except Prickly Pete, who doesn't dance. It ends under the welcome sign. lib/welcome.js plays it once each time the app is opened, in place of the old curtains.
// Pictures: tools/opening/pack.py and sign.cjs. Soundtrack: tools/sounds/opening.py. TO CHANGE IT: edit the scenes, then film the slow TVs' copy again (tools/opening/film.mjs).
import { TURNS } from "../data/openart.js";

const W = 1600, H = 900, S = 0.8, BEAT = 60 / 128, BAR = BEAT * 4, DROP = S + 7.57, LEN = 27.4; // S: when the song starts, as in opening.py. DROP: its first drum beat
const HAND = "Pacifico", DIR = "/brand/opening/", PICS = {}, CAST = Object.keys(TURNS), DANCERS = CAST.filter((n) => n !== "pete"); let loading = null;
const pic = (n) => new Promise((done) => { const i = new Image(), k = n.split("/").pop().split(".")[0]; i.onload = () => { PICS[k] = i; done(true); }; i.onerror = () => done(false); i.src = n.startsWith("/") ? n : `${DIR}${n}.webp`; });
const FILES = ["strip", "quiz", "board", "club", "hall", "sign-a", "sign-b", ...CAST, ...["nana", "phil", "chum", "yeti", "nacho", "flo", "pete"].map((n) => n + "-big"),
  "/brand/roulette/rotor.webp", "/brand/roulette/turretA.webp", "/brand/drinks/coupe-full.webp", "/brand/drinks/hurricane-full.webp", "/brand/drinks/high-full.webp", "/brand/drinks/rocks-full.webp", "/brand/capitalism/film/bottle.webp"];
const load = () => (loading ||= Promise.all([...FILES.map(pic), ...[`400 90px "${HAND}"`, '800 60px "Open Sans"'].map((f) => document.fonts.load(f).catch(() => null))]).then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));
export const OPENING = { label: "The Games Room opening film", song: "opening", length: LEN, video: DIR + "opening.mp4", busy: S + 21.9, look: "opening", load, make: async (ctx) => opening(ctx) };

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3, easeIn = (t) => clamp(t) ** 3, ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const { sin, cos, abs, PI, exp, min, max, floor } = Math;

export function opening(X) {
  /* ---------- what it draws with ---------- */
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  const flat = (fn) => { const q = X.canvas.width / W; X.save(); X.setTransform(q, 0, 0, q, 0, 0); fn(); X.restore(); };
  const camera = (x, y, zoom, tilt = 0) => { const mx = W / 2 / zoom, my = H / 2 / zoom; x = clamp(x, mx, W - mx); y = clamp(y, my, H - my); X.translate(W / 2, H / 2); X.rotate(tilt); X.scale(zoom, zoom); X.translate(-x, -y); };
  const veil = (c) => flat(() => { X.fillStyle = c; X.fillRect(0, 0, W, H); });
  const back = (n) => X.drawImage(PICS[n], 0, 0, W, H);
  const shadow = (x, y, w, a = 0.4) => { X.fillStyle = `rgba(8,6,20,${a})`; X.beginPath(); X.ellipse(x, y, w, w * 0.15, 0, 0, 7); X.fill(); };
  const put = (n, x, y, w, o = {}) => { const p = PICS[n], hh = w * p.height / p.width; at(x, y, () => X.drawImage(p, -w / 2, o.foot ? -hh : -hh / 2, w, hh), o); };
  /** Somebody, by the middle of the chip, d wide. f: how far round they have turned, 0 to 1. */
  const who = (n, x, y, d, o = {}) => { const [w, hh, cx, cy, D] = TURNS[n], k = d / D, fr = ((Math.round((o.f || 0) * 12) % 12) + 12) % 12; at(x, y, () => X.drawImage(PICS[n], fr * w, 0, w, hh, -cx * k, -cy * k, w * k, hh * k), o); };
  /** Very close, from the big pictures. */
  const face = (n, x, y, d, o = {}) => { const k = d / 329; at(x, y, () => X.drawImage(PICS[n + "-big"], -360 * k, -539 * k, 720 * k, 823 * k), o); };
  const glow = (x, y, r, c = "255,214,130", a = 0.8) => { const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${clamp(a)})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); };
  const burst = (x, y, T, a, b, n = 16) => { X.fillStyle = a; X.fillRect(-200, -200, W + 400, H + 400); X.fillStyle = b; for (let i = 0; i < n; i++) { const q = i / n * 2 * PI + T * 0.5; X.beginPath(); X.moveTo(x, y); X.lineTo(x + cos(q) * 2100, y + sin(q) * 2100); X.lineTo(x + cos(q + PI / n) * 2100, y + sin(q + PI / n) * 2100); X.fill(); } };
  /** Two searchlights a side, swinging in time. */
  const beams = (T, a = 0.13, from = -40) => { X.save(); X.globalCompositeOperation = "lighter"; for (const [x, c, w] of [[180, "255,110,190", 0.6], [560, "120,230,255", 0.9], [1040, "255,220,120", 0.75], [1420, "170,130,255", 0.5]]) { const q = PI / 2 + sin(beat(T) * PI / 4 * w + x) * 0.4, g = X.createLinearGradient(x, from, x, 860); g.addColorStop(0, `rgba(${c},${a * 2})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.beginPath(); X.moveTo(x, from); X.lineTo(x + cos(q - 0.09) * 1100, from + sin(q - 0.09) * 1100); X.lineTo(x + cos(q + 0.09) * 1100, from + sin(q + 0.09) * 1100); X.fill(); } X.restore(); };
  const gold = (y0, y1) => { const g = X.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, "#fffbe6"); g.addColorStop(0.5, "#ffe08a"); g.addColorStop(1, "#ffb43c"); return g; };
  /** Words being sung: the sign's own handwriting, in gold. They stay put while the camera moves. */
  const say = (text, x, y, size, T, from, to = 1e9, { turn = -0.04, fill } = {}) => { const t = T - from; if (t < 0 || T > to) return; const k = lerp(0.5, 1, spring(t / 0.24));
    flat(() => { X.globalAlpha = clamp(t / 0.05) * clamp((to - T) / 0.1); X.translate(x, y); X.rotate(turn); X.scale(k, k); X.font = `400 ${size}px "${HAND}", cursive`; X.textAlign = "center"; X.textBaseline = "middle"; X.lineJoin = "round"; X.strokeStyle = "rgba(20,4,20,.45)"; X.lineWidth = size * 0.3; X.strokeText(text, 0, 7); X.strokeStyle = "#8f1029"; X.lineWidth = size * 0.17; X.strokeText(text, 0, 2); X.fillStyle = fill || gold(-size * 0.5, size * 0.5); X.fillText(text, 0, 0); }); };
  /** The name of this part of the app, in lights over the stage. */
  const marquee = (text, T, from) => { const k = spring((T - from) / 0.3); flat(() => { X.font = '800 58px "Open Sans", sans-serif'; X.letterSpacing = "8px"; const w = X.measureText(text).width + 104; X.translate(W / 2, lerp(-80, 78, k)); X.fillStyle = "rgba(8,4,20,.45)"; X.beginPath(); X.roundRect(-w / 2 + 3, -46, w, 104, 26); X.fill(); X.fillStyle = "#c41e3a"; X.beginPath(); X.roundRect(-w / 2, -54, w, 104, 26); X.fill(); X.strokeStyle = "#ffd76a"; X.lineWidth = 5; X.stroke();
    const n = Math.round(w / 34), on = floor(beat(T) * 2) % 2; for (let i = 0; i <= n; i++) for (const y of [-41, 37]) { X.fillStyle = (i + on) % 2 ? "#fff6cf" : "#e8973f"; X.beginPath(); X.arc(-w / 2 + 26 + i * (w - 52) / n, y, 5.5, 0, 7); X.fill(); } X.fillStyle = "#fff8e6"; X.textAlign = "center"; X.textBaseline = "middle"; X.fillText(text, 4, 0); X.letterSpacing = "0px"; }); };
  const confetti = (t, n = 90) => { const C = ["#ffd76a", "#ff5fa8", "#ffffff", "#e0163c", "#53d7e6", "#9b6bff"]; for (let i = 0; i < n; i++) { X.fillStyle = C[i % 6]; const x = noise(i * 3) * 1700 - 50 + sin(t * 3 + i) * 30, y = noise(i * 7) * 1050 + t * (260 + noise(i) * 240) - 1000; if (y > -30 && y < 930) at(x, y, () => X.fillRect(-9, -6, 18, 12), { turn: t * 4 + i, sy: sin(t * 7 + i) }); } };
  const firework = (x, y, t, c, r = 230) => { if (t < 0 || t > 1.3) return; const k = easeOut(t / 0.9), a = clamp(1.3 - t); X.save(); X.globalCompositeOperation = "lighter"; for (let i = 0; i < 30; i++) { const b = i / 30 * 2 * PI + noise(i) * 0.1, q = k * r * (i % 2 ? 1 : 0.62); X.strokeStyle = `rgba(${c},${a * 0.9})`; X.lineWidth = 5; X.beginPath(); X.moveTo(x + cos(b) * q * 0.72, y + sin(b) * q * 0.72 + t * t * 40); X.lineTo(x + cos(b) * q, y + sin(b) * q + t * t * 60); X.stroke(); } glow(x, y, r * 1.1, c, 0.35 * a); X.restore(); };
  const spray = (x, y, a, v, t, n = 46) => { if (t < 0) return; for (let i = 0; i < n; i++) { const born = i / n * 1.1, u = (t - born) % 1.1; if (t < born) continue; const b = a + (noise(i * 3) - 0.5) * 0.5, s = v * (0.6 + noise(i * 7) * 0.6); X.fillStyle = `rgba(255,${i % 3 ? 240 : 255},${i % 3 ? 190 : 255},${0.85 * (1 - u / 1.1)})`; X.beginPath(); X.arc(x + cos(b) * s * u, y + sin(b) * s * u + 900 * u * u, 5 + noise(i) * 12 + u * 12, 0, 7); X.fill(); } };
  /** A poker chip or a gold coin, tumbling. */
  const coin = (x, y, r, flip, c) => at(x, y, () => { X.fillStyle = c || "#e39a1f"; X.beginPath(); X.arc(0, 0, r, 0, 7); X.fill(); X.strokeStyle = c ? "#fff" : "#fff0b0"; X.lineWidth = r * 0.24; if (c) X.setLineDash([r * 0.5, r * 0.55]); X.beginPath(); X.arc(0, 0, r * 0.82, 0, 7); X.stroke(); X.setLineDash([]); X.fillStyle = c ? "#fff3" : "#ffd35a"; X.beginPath(); X.arc(0, 0, r * 0.58, 0, 7); X.fill(); }, { sy: flip });
  const PIPS = [[[0, 0]], [[-1, -1], [1, 1]], [[-1, -1], [0, 0], [1, 1]], [[-1, -1], [1, 1], [-1, 1], [1, -1]], [[-1, -1], [1, 1], [-1, 1], [1, -1], [0, 0]], [[-1, -1], [1, 1], [-1, 1], [1, -1], [-1, 0], [1, 0]]];
  /** A real die: three faces of a cube turned by a, b. */
  const die = (x, y, s, a, b, c = "#d8203a") => { const R = ([p, q, r]) => { const x1 = p * cos(a) + r * sin(a), z1 = -p * sin(a) + r * cos(a), y1 = q * cos(b) - z1 * sin(b), z2 = q * sin(b) + z1 * cos(b); return [x1 * s, y1 * s, z2]; }; const F = [[[0, 0, 1], [1, 0, 0], [0, 1, 0], 0], [[0, 0, -1], [-1, 0, 0], [0, 1, 0], 5], [[1, 0, 0], [0, 0, -1], [0, 1, 0], 1], [[-1, 0, 0], [0, 0, 1], [0, 1, 0], 4], [[0, 1, 0], [1, 0, 0], [0, 0, -1], 2], [[0, -1, 0], [1, 0, 0], [0, 0, 1], 3]];
    at(x, y, () => { for (const [n, u, v, k] of F) { const z = R(n)[2]; if (z <= 0.02) continue; const p = (m, q) => R([0, 1, 2].map((i) => n[i] + u[i] * m + v[i] * q)); X.beginPath(); [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([m, q], i) => { const [px, py] = p(m, q); (i ? X.lineTo : X.moveTo).call(X, px, py); }); X.closePath(); X.fillStyle = X.strokeStyle = c; X.lineJoin = "round"; X.lineWidth = s * 0.22; X.stroke(); X.fill(); X.fillStyle = `rgba(255,255,255,${0.26 * z})`; X.fill(); X.fillStyle = "#fff"; for (const [m, q] of PIPS[k]) { X.beginPath(); for (let i = 0; i < 12; i++) { const [px, py] = p(m * 0.52 + cos(i * PI / 6) * 0.17, q * 0.52 + sin(i * PI / 6) * 0.17); X.lineTo(px, py); } X.fill(); } } }); };

  /* ---------- the steps, everybody's the same, on the beat ---------- */
  const beat = (T) => (T - DROP) / BEAT;
  /** Two beats of swaying, then once round on the spot; late: a wave down the line, in beats. */
  const step = (T, late = 0) => { const b = beat(T) - late, inBar = ((b % 4) + 4) % 4; return { f: inBar > 2 ? ease((inBar - 2) / 1.6) : 0, up: abs(sin(b * PI / 2)), turn: inBar > 2 ? 0 : sin(b * PI / 2) * 0.15 }; };
  const hop = (T, late = 0) => { const b = beat(T) - late; return { f: 0, up: abs(sin(b * PI / 2)), turn: sin(b * PI / 2) * 0.15 }; };
  /** One dancer on the floor. Pete never moves. */
  const dance = (n, x, y, d, s, much = 0.24) => { if (n === "pete") s = { f: 0, up: 0, turn: 0 }; shadow(x, y + d * 0.58, d * 0.44 * (1 - s.up * 0.25)); const q = 1 - s.up; who(n, x, y - s.up * d * much, d, { f: s.f, turn: s.turn, sx: 1 + q * 0.05, sy: 1 - q * 0.06 }); };
  const row = (T, names, x, y, gap, d, { late = 0.1, how = step, much } = {}) => names.forEach((n, i) => { const m = (names.length - 1) / 2; dance(n, x + (i - m) * gap, y, d, how(T, abs(i - m) * late, i), much); });

  /* ---------- in the dark, one voice ---------- */
  const spot = (x, y, r, a) => { X.save(); X.globalCompositeOperation = "lighter"; const g = X.createLinearGradient(0, -60, 0, y); g.addColorStop(0, `rgba(255,240,200,${0.34 * a})`); g.addColorStop(1, `rgba(255,240,200,${0.06 * a})`); X.fillStyle = g; X.beginPath(); X.moveTo(x - 24, -60); X.lineTo(x + 24, -60); X.lineTo(x + r, y); X.lineTo(x - r, y); X.fill(); X.translate(x, y); X.scale(1, 0.2); glow(0, 0, r * 1.15, "255,236,190", 0.75 * a); X.restore(); };
  const night = (a) => veil(`rgba(6,4,34,${a})`);
  function dark(T) { // to 3.1: "Who's in?" "I'm in!"
    const t = T - S, on = T > 0.35 ? 1 : 0; camera(800, 560, lerp(1.5, 1.42, ease(T / 3))); back("strip"); night(0.82); if (on) { const j = clamp(1 - abs(t - 0.35) / 0.35); shadow(800, 770, 80); spot(800, 778, 190, 1); who("nana", 800, 680 - j * 24, 150, { turn: sin(T * 3) * 0.04, sx: 1 - j * 0.03, sy: 1 + j * 0.05 }); }
    say("Who’s in?", 800, 170, 170, T, S + 0.02, S + 1.45);
    [["phil", 560, 0], ["chum", 1040, 0.09], ["flo", 400, 0.17], ["dave", 1200, 0.25]].forEach(([n, x, l]) => { const u = t - 1.46 - l; if (u < 0) return; spot(x, 778, 95, 1); shadow(x, 770, 56); who(n, x, 700 - sin(clamp(u / 0.36) * PI) * 130, 118 * clamp(u / 0.1), { turn: sin(T * 9 + x) * 0.05 }); });
    say("I’m in!", 800, 170, 170, T, S + 1.5); }
  function nope(T) { // to 5.65: everybody looks at Pete
    const t = T - S - 2.35, line = ["phil", "chum", "flo", "dave", "nacho", "yeti", "olaf", "fuzz"]; camera(800, 560, 1.4 + t * 0.02); back("strip"); night(0.82);
    if (t < 1.0) { shadow(800, 770, 80); spot(800, 778, 190, 1); who("nana", 800, 680, 150, { turn: sin(T * 3) * 0.04 }); say("Who’s in?", 800, 170, 170, T, S + 2.42, S + 3.3); }
    else if (t < 1.75) { line.forEach((n, i) => { const x = 800 + (i - 3.5) * 118, u = t - 1 - i * 0.03; if (u > 0) { shadow(x, 770, 52); who(n, x, 700 - sin(clamp(u / 0.4) * PI) * 150, 104, { turn: sin(T * 14 + i) * 0.1 }); } }); spot(800, 778, 480, 0.9); say("I’m in!", 800, 170, 190, T, S + 3.36); }
    else { shadow(800, 770, 80); spot(800, 778, 170, 1); who("pete", 800, 690, 150); say("Nope.", 1010, 290, 120, T, S + 4.12, 1e9, { turn: 0.05, fill: "#ffe9d6" }); } }
  /** "Everybody's in the Games Room": the strip comes on, two buildings to a beat, and they all come running. */
  function lights(T) { // 5.65 to the first drum
    const t = T - S - 4.85, steps = min(5, floor(t / 0.36)), k = (steps + easeOut((t - steps * 0.36) / 0.12)) / 6 * 1.06, z = lerp(1.3, 1, ease(t / 2.4)); camera(800, lerp(560, 450, ease(t / 2.4)), z); back("strip"); X.save(); X.fillStyle = "rgba(6,4,34,.8)"; X.fillRect(k * 760 - 2, 0, W - k * 1520 + 4, H); X.restore();
    for (const s of [-1, 1]) glow(s < 0 ? k * 700 : W - k * 700, 330, 330, "255,220,150", 0.5 * exp(-((t - steps * 0.36) * 7))); if (t > 2.4) veil(`rgba(255,250,225,${clamp((t - 2.4) / 0.32) * 0.75})`);
    CAST.slice(0, 19).map((n, i) => [n, i]).sort((a, b) => noise(a[1] + 9) - noise(b[1] + 9)).forEach(([n], i) => { const r = floor(i / 7), c = i % 7, m = r === 2 ? 2 : 3, u = clamp((t - 0.1 - (i % 5) * 0.07) / 1.9), y = lerp(470, 560 + r * 125, u), d = lerp(18, 104 + r * 16, u), x = lerp(800, 800 + (c - m) * (165 + r * 20) + (r === 1 ? 60 : 0), u), h = u < 1 ? { f: 0, up: abs(sin(T * 11 + i)), turn: sin(T * 11 + i) * 0.12 } : { f: 0, up: 0, turn: 0 }; if (t > 0.1) dance(n, x, y, d, h, 0.3); });
    say("Everybody’s in", 800, 130, 150, T, S + 4.9, S + 6.05); say("the Games Room!", 800, 145, 150, T, S + 6.1); }

  /* ---------- the big number ---------- */
  const kick = (T, from) => 1 + 0.05 * exp(-(T - from) * 5); // each new set lands with a bump
  function trivia(T) { // "Who's in? I'm in!" on the quiz stage
    const b = DROP, t = T - b; camera(800, 500, kick(T, b) * lerp(1.04, 1.1, t / BAR)); back("quiz"); beams(T); row(T, ["olaf", "ribbit", "mabel", "steve", "bea", "bubbles", "wizzo"], 800, 545, 142, 88); row(T, ["rita", "phil", "chum", "nana", "yeti", "nacho"], 800, 700, 205, 132); dance("pete", 1450, 690, 132); if (t < 0.3) veil(`rgba(255,250,225,${0.75 * (1 - t / 0.3)})`); marquee("TRIVIA", T, b); calls(T, b); }
  /** The question and the shouted answer, two beats each. */
  const calls = (T, b) => { const two = BEAT * 2, i = floor((T - b) / two); say(i % 2 ? "I’m in!" : "Who’s in?", i % 2 ? 1130 : 470, 245, 124, T, b + i * two, b + (i + 1) * two, { turn: i % 2 ? 0.07 : -0.07 }); };
  const PATH = [[905, 85, 26], [765, 130, 30], [860, 185, 36], [1010, 235, 42], [830, 300, 50], [585, 365, 60], [690, 450, 72], [950, 515, 84]];
  function board(T) { // hopping down the squares, one a beat
    const b = DROP + BAR, t = T - b; camera(800, 480, kick(T, b) * lerp(1.1, 1.03, t / BAR)); back("board"); const who8 = ["ribbit", "rita", "lou", "tony", "bea", "wizzo", "steve", "ted"], bt = beat(T);
    who8.forEach((n, i) => { const u = i * 0.92 + floor(bt - 4) * 0 + clamp(ease((bt % 1) * 1.4)) * 0 + (T - b) / BEAT * 0.5, k = min(6.99, u), j = floor(k), q = ease(k - j), [p0, p1] = [PATH[j], PATH[j + 1]], d = lerp(p0[2], p1[2], q); if (u < 7.4) { const x = lerp(p0[0], p1[0], q), y = lerp(p0[1], p1[1], q); shadow(x, y + d * 0.55, d * 0.45); who(n, x, y - sin((k - j) * PI) * d * 0.6, d, { turn: sin(k * PI) * 0.12 }); } });
    row(T, ["dave", "flo", "nana", "phil", "yeti", "fuzz"], 755, 690, 200, 126, { how: (T, l, i) => hop(T, i % 2) }); dance("pete", 1440, 690, 126); const u = clamp(t / 1.7); for (const [o, s, y, c] of [[0, 62, 800, "#d8203a"], [0.16, 54, 830, "#1b7fd6"]]) { const v = clamp(u * 1.16 - o); if (v > 0 && v < 1) die(lerp(-120, 1720, v), y - abs(sin(v * PI * 4)) * 170 * (1 - v * 0.4), s, v * 13, v * 9 + 0.5, c); }
    marquee("BOARD", T, b); calls(T, b); }
  function wheel(T) { // from the ceiling, round and round, with Pete in the middle
    const b = DROP + BAR * 2, t = T - b, z = kick(T, b) * lerp(1.0, 1.12, t / BAR); X.fillStyle = "#0e5a3a"; X.fillRect(0, 0, W, H); glow(800, 450, 1000, "44,170,110", 0.8); at(800, 450, () => {
      for (let i = 0; i < 14; i++) { const q = i / 14 * 2 * PI - t * 0.35, r = 610 + (i % 2) * 90; at(cos(q) * r, sin(q) * r, () => { X.fillStyle = "#fffdf6"; X.beginPath(); X.roundRect(-58, -82, 116, 164, 12); X.fill(); X.fillStyle = i % 2 ? "#c41e3a" : "#1a1420"; X.font = '110px "Open Sans", sans-serif'; X.textAlign = "center"; X.textBaseline = "middle"; X.fillText("♠♥♣♦"[i % 4] + "\uFE0E", 0, 6); }, { turn: q + PI / 2 }); }
      X.fillStyle = "rgba(0,20,10,.35)"; X.beginPath(); X.arc(6, 14, 446, 0, 7); X.fill(); X.fillStyle = "#6b2a12"; X.beginPath(); X.arc(0, 0, 440, 0, 7); X.fill(); X.strokeStyle = "#ffd76a"; X.lineWidth = 8; X.stroke(); at(0, 0, () => X.drawImage(PICS.rotor, -415, -415, 830, 830), { turn: t * 0.9 }); X.fillStyle = "#4a1c0c"; X.beginPath(); X.arc(0, 0, 104, 0, 7); X.fill();
      const ring = (names, r, d, way) => names.forEach((n, i) => { const q = i / names.length * 2 * PI + t * way, pulse = 1 + 0.12 * abs(sin(beat(T) * PI / 2 + i * 0)), rr = r * (1 + 0.07 * sin(beat(T) * PI / 2)); who(n, cos(q) * rr, sin(q) * rr, d * pulse, { turn: q + PI / 2, f: 0 }); }); ring(DANCERS.slice(0, 12), 352, 104, 0.9); ring(DANCERS.slice(12), 205, 84, -1.3); who("pete", 0, 14, 128); }, { sx: z, sy: z });
    marquee("CARD & CASINO", T, b); say("Everybody’s in", 800, 800, 130, T, b + 0.02, b + 1.3); }
  /** Two fans of cards open, with everybody on them. */
  const card = (n, i, x, y, turn, w) => at(x, y, () => { const h = w * 1.42, red = i % 2; X.fillStyle = "rgba(10,5,20,.35)"; X.beginPath(); X.roundRect(-w / 2 + 5, -h + 7, w, h, w * 0.09); X.fill(); X.fillStyle = "#fffdf6"; X.beginPath(); X.roundRect(-w / 2, -h, w, h, w * 0.09); X.fill(); X.strokeStyle = "#d4a94a"; X.lineWidth = w * 0.022; X.beginPath(); X.roundRect(-w * 0.44, -h * 0.965, w * 0.88, h * 0.93, w * 0.06); X.stroke(); X.fillStyle = red ? "#c41e3a" : "#1a1420"; X.font = `800 ${w * 0.17}px "Open Sans", sans-serif`; X.textAlign = "center"; X.textBaseline = "middle"; X.fillText("KQJA"[i % 4], -w * 0.33, -h * 0.87); X.fillText("♠♥♣♦"[i % 4] + "\uFE0E", -w * 0.33, -h * 0.745); who(n, w * 0.02, -h * 0.38, w * 0.56); }, { turn });
  function cards(T) { const b = DROP + BAR * 3, t = T - b, k = spring(t / 0.55), wave = (i) => sin(beat(T) * PI / 2 - i * 0.5) * 16; camera(800, 450, kick(T, b)); back("hall"); veil("rgba(4,30,20,.25)"); beams(T); const ten = [DANCERS.slice(0, 9), DANCERS.slice(9, 18)];
    ten[1].forEach((n, i) => { const q = (i - 4) * 0.21 * k; card(n, i + 1, 800 + sin(q) * 420, 1010 - cos(q) * 460 - wave(i), q, 190); }); ten[0].forEach((n, i) => { const q = (i - 4) * 0.23 * k; card(n, i, 800 + sin(q) * 380, 1130 - cos(q) * 290 - wave(i + 2), q, 215); }); const u = clamp((t - 0.7) / 0.35); if (u > 0) card("pete", 1, 800, lerp(1300, 930, spring(u)), 0, 250);
    marquee("CARD & CASINO", T, b - 1); say("the Games Room!", 800, 215, 150, T, b + 0.05); }
  function drinks(T) { // "Come as you are": everybody's in the cocktails
    const b = DROP + BAR * 4, t = T - b; camera(800, 480, kick(T, b) * lerp(1.02, 1.08, t / BAR)); back("club"); beams(T); row(T, ["dave", "phil", "wizzo"], 330, 470, 135, 92); row(T, ["yeti", "steve", "chum"], 1270, 470, 135, 92); dance("pete", 800, 470, 92);
    for (const [x, turn, s] of [[70, 0.25, 1], [1530, -0.25, -1]]) { put("bottle", x, 880, 118, { foot: true, turn }); spray(x + s * 92, 545, -PI / 2 + s * 0.35, 1150, t - 0.05); }
    // the glass goes over whoever is in it
    const G = [["hurricane-full", "flo", 290, 250, 0.72, 128], ["coupe-full", "bea", 545, 320, 0.8, 128], ["high-full", "bubbles", 800, 250, 0.7, 128], ["coupe-full", "nana", 1055, 320, 0.8, 128], ["rocks-full", "olaf", 1315, 300, 0.9, 136]]; G.forEach(([g, n, x, w, up, d], i) => { const p = PICS[g], hh = w * p.height / p.width, bob = abs(sin(beat(T) * PI / 2 + (i % 2) * PI / 2)); shadow(x, 868, w * 0.42, 0.5); who(n, x, 868 - hh * up - bob * 34, d, { turn: sin(beat(T) * PI / 2 + i) * 0.14 }); put(g, x, 872, w, { foot: true }); });
    marquee("DRINKING", T, b); say("Come as you are", 800, 235, 140, T, b + 0.25); }
  function win(T) { // "Play till you win": they are poker chips, so they stack
    const b = DROP + BAR * 5, t = T - b; camera(800, 450, kick(T, b) * 1.02); back("strip"); beams(T, 0.1); const list = [["ted", "lou", "tony", "rita", "nacho"], ["steve", "yeti", "dave", "chum", "phil", "nana"], ["mabel", "ribbit", "wizzo", "fuzz", "olaf"]];
    list.forEach((names, c) => { const x = 330 + c * 470, d = 150, sw = sin(beat(T) * PI / 2 + c * 1.5) * 0.05; shadow(x, 862, 100); names.forEach((n, i) => { const land = i * 0.13 + c * 0.05, u = clamp((t - land) / 0.24); if (t < land) return; const y = lerp(-200, 775 - i * 118, easeIn(u)); who(n, x + sin(sw) * i * i * 32, y, d, { turn: sw * i * 0.9, sx: u === 1 ? 1 + 0.1 * exp(-(t - land - 0.24) * 14) : 1 }); }); }); dance("pete", 1470, 770, 140);
    for (let i = 0; i < 44; i++) { const y = ((noise(i * 7) * 1000 + t * (620 + noise(i) * 380)) % 1100) - 80 - max(0, 0.3 - t) * 3000; coin(noise(i * 3) * 1640 - 20, y, 17 + noise(i * 5) * 15, sin(t * 9 + i * 2), [null, null, "#c41e3a", "#1f6fe5", null, "#18a04a"][i % 6]); }
    say("Play till you win!", 800, 130, 160, T, b + 0.05); }
  const SHOTS = [["nana", "#e8356d", "#ff5e8e"], ["phil", "#f08a1d", "#ffb03a"], ["yeti", "#1c8fe0", "#49b4ff"], ["nacho", "#1ca35c", "#3cc97c"], ["flo", "#7a3fe0", "#9c68ff"]];
  function closeups(T) { // "Who's in? Who's in?" one face a beat
    const b = DROP + BAR * 6, i = min(4, floor((T - b) / BEAT)), t = T - b - i * BEAT, [n, c1, c2] = SHOTS[i], k = lerp(0.8, 1, spring(t / 0.2)); burst(800, 520, T, c1, c2); face(n, 800, i > 2 ? 545 : 525, (i > 2 ? 390 : 470) * k, { turn: (i % 2 ? 1 : -1) * 0.09 * (1 - t) }); say("Who’s in?", 800, 812, 180, T, b + i * BEAT, 1e9, { turn: i % 2 ? 0.05 : -0.05 }); if (t < 0.07) veil("rgba(255,255,255,.6)"); }

  /* ---------- everybody's in ---------- */
  const TIERS = [[["rita", "ribbit", "wizzo", "mabel", "bubbles", "steve"], 800, 470, 160, 92], [["olaf", "lou", "bea", "tony", "ted", "fuzz"], 800, 585, 205, 108], [["dave", "flo", "phil", "nana", "yeti", "nacho", "chum"], 750, 725, 195, 132]], END = S + 21.17, STOP = S + 23.3;
  function finale(T) { const t = T - END, late = T - STOP; camera(800, 450, lerp(1.16, 1, easeOut(t / 0.9))); back("hall"); if (late < 1.2) beams(T, 0.13 * clamp(1.2 - late)); const C = ["255,120,170", "255,214,106", "127,227,234", "255,255,255", "180,140,255"]; for (let i = 0; i < 7; i++) firework(i % 2 ? 1180 + noise(i) * 300 : 130 + noise(i) * 300, 130 + noise(i * 5) * 200, t - 0.1 - i * 0.33, C[i % 5], 190);
    const drop = lerp(-560, 0, spring((t - 0.05) / 0.5)), sway = sin(T * 2.2) * 0.012; at(800, -40 + drop, () => { glow(0, 260, 460, "255,200,110", 0.35); X.drawImage(PICS[floor(T / 0.45) % 2 ? "sign-b" : "sign-a"], -260, 44, 520, 403); }, { turn: sway });
    const still = late > 0, big = clamp(1 - abs(late + 0.35) / 0.45);
    TIERS.forEach(([names, x, y, gap, d], r) => names.forEach((n, i) => { const m = (names.length - 1) / 2, rise = 1 - spring((t - r * 0.08 - abs(i - m) * 0.03) / 0.4), s = still ? { f: 0, up: 0, turn: (i % 2 ? 1 : -1) * 0.07 + (late < 3 ? sin(T * 5 + i) * 0.02 : 0) } : big > 0 ? { f: 0, up: big * 1.6, turn: (i % 2 ? 1 : -1) * 0.12 } : hop(T, i % 2); dance(n, x + (i - m) * gap, y + rise * 500, d, s); }));
    // Pete holds out for as long as he can
    const px = 1470, py = 725, give = T - STOP - 1.25, up = give > 0 ? abs(sin(give * PI / 0.42)) * exp(-give * 1.5) : 0; shadow(px, py + 78, 60); who("pete", px, py - up * 60, 134, { turn: give > 0 ? sin(give * 14) * 0.12 * exp(-give * 2) : 0 }); if (t > 0.3) confetti(t * 1.0, 110);
    say("Everybody’s in!", 800, 835, 130, T, END + 0.35, STOP + 0.6); say("Fine. I’m in.", 1290, 500, 92, T, STOP + 1.25, 1e9, { turn: 0.03, fill: "#fff1df" }); }

  const CUES = [[0, dark], [S + 2.35, nope], [S + 4.85, lights], [DROP, trivia], [DROP + BAR, board], [DROP + BAR * 2, wheel], [DROP + BAR * 3, cards], [DROP + BAR * 4, drinks], [DROP + BAR * 5, win], [DROP + BAR * 6, closeups], [END, finale]];
  return (T) => { const q = X.canvas.width / W; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = "source-over"; X.imageSmoothingQuality = "high"; X.save(); CUES.findLast(([from]) => T >= from)[1](T); X.restore(); };
}
