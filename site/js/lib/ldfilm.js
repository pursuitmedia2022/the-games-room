// Never Have I Ever's intro film, "Heaven Is So Boring" (Kevin's pick of three stories, 2026-12-26). Everyone gets into heaven. It has one harp, one song and one drink, and it
// is always day one. Then there's a party through the floor. The lift only goes down for naughty people, so they all own up, and the last one starts with a grape...
// The players are the chips of whoever is playing; one or two get friends from the stand-ins, so somebody is always left behind in the lift. lib/film.js plays it; the voices, the effects
// and the song (Come On Down) are one soundtrack, tools/sounds/liftdownfilm.py, and the pictures come from tools/lift-down/filmpack.py. Old Nick is a chip like the rest (tools/profile-chips).
// TO CHANGE IT: edit the scenes, then film the slow TVs' copy again (tools/lift-down/film.mjs).
import { castOf } from "./film.js";

const W = 1600, H = 900, LEN = 60.2, BOOM = 17.7, SONG = 26.4, BEAT = 60 / 112; // BOOM: the party starts under the floor. SONG: the song's own second 0, as in liftdownfilm.py
const DIR = "/brand/liftdown/", PICS = {}; let loading = null;
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n.startsWith("/") ? "logo" : n.split("/").pop()] = i; done(true); }; i.onerror = () => done(false); i.src = n.startsWith("/") ? n : `${DIR}${n}.webp`; });
const FILES = [...["heaven", "basement", "doors", "harp", "water", "mirror", "sax", "trombone", "bass", "drums", "drink", "nick"].map((n) => `film/${n}`), "hotel", "cage", "/brand/hubs/games/never-have-i-ever.webp"];
const load = () => (loading ||= Promise.all([...FILES.map(pic), ...["60px Limelight", '800 60px "Open Sans"'].map((f) => Promise.resolve(document.fonts?.load(f)).catch(() => null))])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));

export const BORING_FILM = { label: "The Never Have I Ever intro film", song: "heavenisboring", length: LEN, video: DIR + "film/intro.mp4", busy: 53, look: "lift", load,
  make: async (ctx, players) => intro(ctx, await castOf(players), Math.max(1, Math.min(8, players.length))) };

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const { sin, cos, abs, PI, exp, floor, max, min } = Math;
const GOLD = "#ffd76a", CREAM = "#fff6e2";

export function intro(X, stars, playing = 1) {
  // one player is the one with the grape; from two up it is the second player
  const cast = playing === 1 ? [stars[1], stars[0], ...stars.slice(2)] : stars, many = max(3, playing), all = [...Array(many).keys()], FIRST = 0, LAST = 1;
  /* ---------- what it draws with ---------- */
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  const flat = (fn) => { const q = X.canvas.width / W; X.save(); X.setTransform(q, 0, 0, q, 0, 0); fn(); X.restore(); };
  const camera = (x, y, zoom) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); };
  const shake = (t, much = 16) => { if (t >= 0 && t < 0.45) { const k = much * (1 - t / 0.45); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const veil = (c) => flat(() => { X.fillStyle = c; X.fillRect(0, 0, W, H); });
  const shadow = (x, y, w, c = "rgba(20,4,4,.42)") => { X.fillStyle = c; X.beginPath(); X.ellipse(x, y, w, w * 0.15, 0, 0, 7); X.fill(); };
  const put = (n, x, y, w, o = {}) => { const p = PICS[n], hh = w * p.height / p.width; at(x, y, () => X.drawImage(p, -w / 2, o.foot ? -hh : -hh / 2, w, hh), o); };
  /** One of the cast, by the middle of the chip, d wide. */
  const chip = (i, x, y, d, o) => at(x, y, () => X.drawImage(cast[i].chip, -d * 0.72, -d * 0.83, d * 1.44, d * 1.5), o);
  /** The devil, by the middle of his chip, d wide. */
  const nick = (x, y, d, o) => at(x, y, () => X.drawImage(PICS.nick, -d * 0.573, -d * 0.818, d * 1.151, d * 1.516), o);
  /** Places for everybody, side by side, in two rows from five up: [who, x, y, size], the back row first and in the gaps, so hats do not hide faces. */
  const spots = (n, x, y, span, most, { gap = 1.28, up = 0.95 } = {}) => { const front = n > 4 ? Math.ceil(n / 2) : n, back = n - front, d = min(most, span / front / gap), side = back === front ? d * gap / 4 : 0, row = (from, k, yy, dd, off) => Array.from({ length: k }, (_, i) => [from + i, x + off + (i - (k - 1) / 2) * d * gap, yy, dd]); return [...row(front, back, y - d * up, d * 0.92, side), ...row(0, front, y, d, -side)]; };
  const glow = (x, y, r, c = "255,206,120", a = 0.8) => { const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); };
  const rays = (x, y, T, a = 0.14, n = 14, c = "255,226,150") => { X.fillStyle = `rgba(${c},${a})`; for (let i = 0; i < n; i++) { const b = i / n * 2 * PI + T * 0.3; X.beginPath(); X.moveTo(x, y); X.lineTo(x + cos(b) * 1900, y + sin(b) * 1900); X.lineTo(x + cos(b + PI / n) * 1900, y + sin(b + PI / n) * 1900); X.fill(); } };
  /** What somebody says, in big letters with a dark edge. It stays put while the camera moves. */
  const say = (text, x, y, size, T, from, to = 1e9, { turn = 0, fill = CREAM, edge = "50,14,8" } = {}) => { const t = T - from; if (t < 0 || T > to) return; const k = lerp(0.6, 1, spring(t / 0.22));
    flat(() => { X.globalAlpha = clamp(t / 0.06) * clamp((to - T) / 0.1); X.translate(x, y); X.rotate(turn); X.scale(k, k); X.font = `${size}px Limelight, serif`; X.textAlign = "center"; X.textBaseline = "middle"; X.lineJoin = "round"; X.strokeStyle = `rgba(${edge},.35)`; X.lineWidth = size * 0.3; X.strokeText(text, 0, 5); X.strokeStyle = `rgba(${edge},.97)`; X.lineWidth = size * 0.19; X.strokeText(text, 0, 1); X.fillStyle = fill; X.fillText(text, 0, 0); }); };
  /** An announcement over the speakers: heaven's on marble, the basement's on dark red. */
  const speaker = (text, T, from, to, hell = false, y = 118) => { const t = T - from; if (t < 0 || T > to) return; flat(() => { X.globalAlpha = clamp(t / 0.1) * clamp((to - T) / 0.12); X.font = "72px Limelight, serif"; const w = X.measureText(text).width + 190, h = 130; X.translate(800, lerp(y - 60, y, easeOut(t / 0.25))); X.fillStyle = "rgba(0,0,0,.35)"; X.beginPath(); X.roundRect(-w / 2 + 3, -h / 2 + 9, w, h, 16); X.fill();
    const g = X.createLinearGradient(0, -h / 2, 0, h / 2); (hell ? ["#5c1010", "#260506"] : ["#fffdf6", "#efe2c6"]).forEach((c, i) => g.addColorStop(i, c)); X.fillStyle = g; X.strokeStyle = "#e0ab45"; X.lineWidth = 7; X.beginPath(); X.roundRect(-w / 2, -h / 2, w, h, 16); X.fill(); X.stroke(); X.strokeStyle = hell ? "#ff8a3c" : "#c48f2f"; X.lineCap = "round"; X.lineWidth = 8;
    const loud = abs(sin(T * 13)); for (const k of [-1, 0, 1]) { const m = 12 + (k ? loud : 1 - loud) * 12; X.beginPath(); X.moveTo(-w / 2 + 56 - m, k * 24); X.lineTo(-w / 2 + 56 + m, k * 24); X.stroke(); } X.fillStyle = hell ? GOLD : "#6b3f12"; X.textAlign = "center"; X.textBaseline = "middle"; X.fillText(text, 34, 4); }); };
  /** What day it is, on a gold plate. */
  const plate = (text, T, from, to = 1e9) => { const t = T - from; if (t < 0 || T > to) return; flat(() => { X.globalAlpha = clamp((to - T) / 0.15); X.font = '800 44px "Open Sans", sans-serif'; const w = X.measureText(text).width + 64, x = lerp(-w - 20, 48, easeOut(t / 0.35)); X.fillStyle = "rgba(0,0,0,.35)"; X.beginPath(); X.roundRect(x + 3, 787, w, 76, 12); X.fill(); const g = X.createLinearGradient(0, 780, 0, 856); g.addColorStop(0, "#ffe9a8"); g.addColorStop(1, "#d99b2b"); X.fillStyle = g; X.beginPath(); X.roundRect(x, 780, w, 76, 12); X.fill(); X.fillStyle = "#4a1a0c"; X.textAlign = "left"; X.textBaseline = "middle"; X.fillText(text, x + 32, 820); }); };
  const twinkle = (x, y, r, a = 1, c = "#fffbe0") => { if (a <= 0) return; X.save(); X.globalAlpha *= a; X.fillStyle = c; X.beginPath(); for (let i = 0; i < 8; i++) { const q = i * PI / 4, k = i % 2 ? r * 0.16 : r; X.lineTo(x + cos(q) * k, y + sin(q) * k); } X.fill(); X.restore(); };
  const note = (x, y, s, c, turn = 0) => at(x, y, () => { X.fillStyle = c; X.beginPath(); X.ellipse(0, 0, 17, 12, -0.35, 0, 7); X.fill(); X.fillRect(11, -66, 7, 64); X.beginPath(); X.moveTo(11, -66); X.quadraticCurveTo(44, -56, 38, -20); X.quadraticCurveTo(34, -40, 11, -44); X.fill(); }, { sx: s, sy: s, turn });
  /** The two lift doors across the whole picture. open: 0 shut, 1 gone. */
  const doors = (open) => { if (open >= 1) return; const p = PICS.doors, half = p.width / 2, k = open * 830; flat(() => { for (const s of [0, 1]) { const x = s ? 800 + k : -k; X.drawImage(p, s * half, 0, half, p.height, x, 0, 801, H); const e = s ? x : x + 800, g = X.createLinearGradient(e - (s ? 0 : 34), 0, e + (s ? 34 : 0), 0); g.addColorStop(s ? 0 : 1, "rgba(30,10,0,.75)"); g.addColorStop(s ? 1 : 0, "rgba(30,10,0,0)"); X.fillStyle = g; X.fillRect(e - (s ? 0 : 34), 0, 34, H); } }); };

  /* ---------- heaven ---------- */
  const SOFT = "rgba(110,120,170,.3)", HARP = [262, 632, 205];
  const cloud = (z, x, y) => { camera(x, y, z); X.drawImage(PICS.heaven, 0, 0, W, H); };
  const line = spots(many, 850, many > 4 ? 705 : 660, 1020, many > 4 ? 158 : 215, { gap: many > 4 ? 1.6 : 1.22, up: 1.02 });
  /** The harp, playing to itself. The same few notes, for ever. */
  const harp = (T, play = 1) => { shadow(HARP[0], HARP[1] - 2, 90, "rgba(90,70,40,.3)"); put("harp", HARP[0], HARP[1], HARP[2], { foot: true, turn: sin(T * 2.1) * 0.025 * play }); if (play) for (let i = 0; i < 4; i++) { const u = (T * 0.42 + i / 4) % 1; X.save(); X.globalAlpha = sin(u * PI) * 0.9; note(HARP[0] + 40 + u * 150, HARP[1] - 250 - u * 150 + sin(u * 9 + i) * 14, 0.62, "#c8912c", sin(u * 7) * 0.2); X.restore(); } };
  const stand = (T, how = () => ({})) => { for (const [i, x, y, d] of line) { const o = how(i, x, y, d) || {}; if (o.off) continue; shadow(x + (o.x || 0), y + d * 0.55, d * 0.42, SOFT); chip(i, x + (o.x || 0), y + (o.y || 0), d * (o.k || 1), { turn: o.turn || 0, sx: o.sx || 1, sy: o.sy || 1 }); } };
  function arrive(T) { // 0 to 4.85: ding, and there it is
    const open = ease((T - 0.35) / 0.75), z = lerp(1.22, 1.03, easeOut((T - 0.3) / 2.4)); X.save(); cloud(z, 800, lerp(470, 450, T / 3)); harp(T, 0); stand(T, (i, x, y, d) => { const u = clamp((T - 0.95 - (i % 4) * 0.09) / 0.7), jump = T > 1.6 && T < 3 ? abs(sin((T - 1.6) * 8 + i)) * 34 : 0; return { off: !u, x: (x - 800) * (1 - u) * -0.4, y: (1 - easeOut(u)) * 520 - sin(u * PI) * 120 - jump, k: lerp(1.7, 1, easeOut(u)), turn: sin(T * 6 + i * 2) * 0.06 }; }); X.restore();
    const flash = clamp(1.5 - T) * open; if (flash) { X.save(); X.globalCompositeOperation = "screen"; glow(800, 420, 1100, "255,240,190", flash); X.restore(); } for (let i = 0; i < 10; i++) twinkle(120 + noise(i * 5) * 1360, 80 + noise(i * 9) * 420, 26 + noise(i) * 26, abs(sin(T * 4 + i * 1.9)) ** 4 * open); doors(open);
    say("Heaven!", 800, 190, 150, T, 1.2, 2.9, { fill: GOLD }); speaker("Welcome to heaven.", T, 3.05, 4.95); plate("DAY ONE", T, 1.5); }
  function strings(T) { // 4.85 to 6.15: the entertainment
    const t = T - 4.85; X.save(); cloud(lerp(1.95, 2.15, t / 1.4), 420, 470); harp(T); for (let i = 0; i < 7; i++) twinkle(200 + noise(i * 3) * 150, 330 + noise(i * 7) * 260, 20 + noise(i) * 14, abs(sin(T * 5 + i)) ** 4); X.restore(); speaker("Please enjoy the harp.", T, 4.9, 6.4); }
  function ooh(T) { X.save(); cloud(1.08, 760, 480); harp(T); stand(T, (i) => ({ turn: -0.12 + sin(T * 4 + i) * 0.03, y: -abs(sin(T * 7 + i)) * 14 })); X.restore(); say("Ooh, a harp!", 860, 190, 120, T, 6.25); }
  function still(T) { // 7.75 to 9.3: some time later
    const t = T - 7.75; X.save(); cloud(1.03 + t * 0.01, 800, 455); harp(T); stand(T, (i, x, y, d) => ({ turn: (i % 2 ? 0.2 : -0.22) + sin(T * 0.9 + i) * 0.03, y: d * 0.1, sy: 0.93 })); X.restore(); speaker("Verse nine hundred.", T, 7.95, 9.4); plate("STILL DAY ONE", T, 7.85); }
  /** Somebody up close, with the others behind. */
  const near = (who, T, talk, turn = 0) => { X.save(); cloud(1.6, 830, 470); veil("rgba(226,234,255,.3)"); all.filter((i) => i !== who).slice(0, 6).forEach((i, k) => { const left = k % 2 === 0, r = k >> 1; flat(() => chip(i, left ? [170, 390, 130][r] : [1430, 1210, 1470][r], [650, 480, 330][r], [200, 165, 140][r], { turn: (left ? -0.22 : 0.2) + sin(T + i) * 0.03 })); }); flat(() => chip(who, 800, 440 - (talk ? abs(sin(T * 9)) * 12 : 0), 380, { turn: turn + (talk ? sin(T * 4) * 0.03 : 0) })); X.restore(); };
  function when(T) { near(LAST, T, T > 9.45 && T < 11.2, 0.05); say("Still day one?", 800, 800, 118, T, 9.45); }
  function bar(T) { near(FIRST, T, T > 11.6 && T < 12.75, -0.04); say("Is there a bar?", 800, 800, 118, T, 11.6); }
  function water(T) { // 12.85 to 15.25: down it comes on a sunbeam
    const t = T - 12.85, y = lerp(-260, 470, easeOut(t / 1.1)); X.save(); cloud(1.5, 1000, 330); veil("rgba(255,250,235,.25)"); flat(() => { X.fillStyle = "rgba(255,246,205,.5)"; X.beginPath(); X.moveTo(700, 0); X.lineTo(900, 0); X.lineTo(1150, 900); X.lineTo(450, 900); X.fill(); rays(800, y, T, 0.16, 16, "255,255,255"); for (const [dx, dy, r] of [[-210, 130, 80], [-110, 160, 100], [10, 170, 110], [130, 160, 100], [220, 130, 78]]) { const cx = 800 + dx, cy = y + dy + 20, g = X.createRadialGradient(cx - r * 0.3, cy - r * 0.45, r * 0.1, cx, cy, r); g.addColorStop(0, "#fff"); g.addColorStop(0.6, "#fbfaff"); g.addColorStop(0.9, "#d5dcf0"); g.addColorStop(1, "rgba(200,210,235,0)"); X.fillStyle = g; X.beginPath(); X.arc(cx, cy, r, 0, 7); X.fill(); } put("water", 800, y, 440, { turn: sin(T * 3) * 0.02 }); for (let i = 0; i < 6; i++) twinkle(620 + noise(i * 3) * 360, y - 170 + noise(i * 7) * 260, 30, abs(sin(T * 4 + i * 2)) ** 4 * clamp(1.5 - t)); }); X.restore();
    speaker("There is water.", T, 12.95, 14.0); speaker("It is lukewarm.", T, 14.1, 15.25); if (T > 14.15) flat(() => { for (let i = 0; i < 3; i++) { const u = ((T - 14.15) * 0.8 + i / 3) % 1; X.strokeStyle = `rgba(120,160,200,${0.7 * (1 - u)})`; X.lineWidth = 4; X.beginPath(); X.arc(735 + i * 26, 470 - u * 70, 6 + i * 2, 0, 7); X.stroke(); } }); }
  const dusk = (a) => veil(`rgba(34,38,110,${a})`);
  /** Lying on their sides from 17.0 on. */
  const flop = (T, i) => ease((T - 17.0 - (i % 4) * 0.1) / 0.3) * PI * 0.47;
  function bed(T) { // 15.25 to BOOM: half past six
    const k = ease((T - 15.3) / 1.1); X.save(); cloud(1.05, 800, 460); harp(T); stand(T, (i, x, y, d) => ({ turn: flop(T, i) + (T < 17 ? sin(T * 1.6 + i) * 0.1 : 0), y: d * 0.1 })); X.restore(); dusk(0.42 * k); speaker("Bedtime is half past six.", T, 15.4, 17.45); plate("STILL DAY ONE", T, 15.35); }
  const thump = (T) => { const u = ((T - BOOM) / BEAT) % 1; return T < BOOM ? 0 : exp(-u * 5); };
  function boom(T) { // the party, through the floor
    const t = T - BOOM, k = thump(T), up = ease((t - 0.75) / 0.3), over = ease((t - 1.1) / 0.35), z = lerp(1.05, 1.16, ease(t / 3)); X.save(); cloud(z, 830, lerp(460, 510, ease(t / 3)) + k * 7); X.save(); X.globalCompositeOperation = "multiply"; X.restore(); harp(T, 0); X.save(); X.translate(0, 0); glow(830, 950, 900, "255,70,30", 0.35 + 0.5 * k); X.restore();
    stand(T, (i, x, y, d) => ({ turn: lerp(lerp(PI * 0.47, 0, up), PI * (i % 2 ? 0.86 : -0.86), over), y: d * lerp(0.1, 0.02, over) - k * (over ? 9 : 26) - sin(over * PI) * 90 })); X.restore(); dusk(0.42 * (1 - ease(t / 1.2) * 0.6));
    for (let b = 0; b < 3; b++) say("BOOM", [430, 800, 1170][b], [240, 170, 240][b], 104, T, BOOM + b * BEAT, BOOM + 3 * BEAT + 0.05, { fill: "#ff9a4a", turn: [-0.12, 0, 0.12][b] }); say("Is that a conga line?", 800, 170, 108, T, 19.35); }
  function dash(T) { // 21.0 to 22.2: everybody out
    const t = T - 21.0; X.save(); cloud(lerp(1.1, 1.35, ease(t / 1.1)), 800, lerp(480, 470, t)); glow(830, 950, 900, "255,70,30", 0.3 + 0.4 * thump(T)); harp(T, 0); glow(800, 490, 260, "255,240,190", 0.9 * ease(t / 0.3));
    const back = [...line].sort((a, b) => a[2] - b[2]); for (const [i, x, y, d] of back) { const u = clamp((t - (i % 4) * 0.08) / 0.85), k = easeIn(u) * 0.5 + u * 0.5, s = lerp(1, 0.24, k); if (u >= 1) continue; chip(i, lerp(x, 800, k), lerp(y, 545, k) - abs(sin(t * 17 + i)) * 60 * s, d * s, { turn: sin(t * 17 + i) * 0.18 }); if (u > 0.05 && u < 0.9) for (let q = 0; q < 3; q++) { X.fillStyle = `rgba(255,255,255,${0.7 * (1 - u)})`; X.beginPath(); X.arc(lerp(x, 800, k * 0.8) + (q - 1) * 36, lerp(y, 560, k * 0.8) + d * 0.55 * s, 34 * s + q * 6, 0, 7); X.fill(); } } X.restore(); }

  /* ---------- the lift ---------- */
  const HH = 1220, TOP = 600, FLOOR = 1090, col = (i) => (many > 6 ? [0, 1, 2, 3, 4, 5, 6, 7] : many > 4 ? [1, 2, 3, 4, 5, 6] : [2, 3, 4, 5])[i], sx = (i) => 142 + 189.3 * col(i); // the hotel, drawn 1600 wide
  const DROP = (i) => i === LAST ? 39.7 : i === FIRST ? 27.35 : i === 2 ? 28.75 : 29.6 + (i - 3) * 0.13;
  const tink = (T) => T < 33.95 ? 0 : 7 * spring((T - 33.95) / 0.3); // a grape is worth two centimetres
  const liftY = (i, T) => { const t = T - DROP(i); return TOP + (i === LAST ? tink(T) : 0) - (t > -0.12 && t < 0 ? sin((t + 0.12) / 0.12 * PI) * 9 : 0) + (t > 0 ? min(1500 * t * t + 120 * t, FLOOR - TOP + 200) : 0); };
  /** One lift with somebody in it, by the middle of the cage's floor line. */
  const lift = (i, y, T, o = {}) => { const x = sx(i), w = 134, h = 181, falling = T > DROP(i); X.strokeStyle = "rgba(40,26,16,.8)"; X.lineWidth = 4; X.beginPath(); X.moveTo(x, 560); X.lineTo(x, y - 82); X.stroke(); glow(x, y, 85, "255,214,120", 0.75); chip(i, x, y + 14 - (falling ? 16 : 0) + (o.y || 0), 72, { turn: falling ? sin(T * 30 + i) * 0.25 : o.turn || 0 }); X.drawImage(PICS.cage, x - w / 2, y - 100, w, h); if (falling && y < FLOOR + 100) for (let k = -1; k < 2; k++) { X.strokeStyle = "rgba(255,240,200,.75)"; X.lineWidth = 6; X.lineCap = "round"; X.beginPath(); X.moveTo(x + k * 40, y - 130); X.lineTo(x + k * 40, y - 250 - (k ? 0 : 50)); X.stroke(); } };
  const hotel = (T) => { X.drawImage(PICS.hotel, 0, 0, W, HH); glow(800, 1220, 900, "255,70,20", 0.22 + 0.18 * thump(T)); };
  const mid = (sx(0) + sx(many - 1)) / 2, WIDE = many > 6 ? 1.02 : many > 4 ? 1.3 : 1.55;
  const shaft = (T, z, x, y) => { camera(x, y, z); hotel(T); for (const i of all) { const yy = liftY(i, T); if (yy < FLOOR + 150) lift(i, yy, T, { turn: sin(T * 3 + i * 2) * 0.05 }); } };
  function basement(T) { // 22.2 to 31: naughty people only
    const t = T - 22.2, look = ease((T - 27.2) / 0.5) * (1 - ease((T - 30.2) / 0.5)); X.save(); const z = lerp(WIDE * 1.02, max(1.02, WIDE * 0.86), look); for (const i of all) if (i !== LAST) shake(T - DROP(i) - 0.55, 10); shaft(T, z, mid, 640 + look * (many > 6 ? 90 : 120) - (many > 6 ? 0 : 20) - (1 - ease(t / 0.5)) * 60); X.restore();
    speaker("Basement?", T, 22.4, 23.4, true); speaker("Naughty people only.", T, 23.45, 25.2, true); speaker("What have you done?", T, 25.3, 26.5, true); const X1 = (i) => clamp(800 + (sx(i) - mid) * z, 330, 1270); say("I have!", X1(FIRST), 800, 130, T, 26.6, 27.75, { fill: GOLD }); say("Oh, I have!", X1(2), 800, 120, T, 27.95, 29.1, { fill: GOLD }); if (many > 3) say("I have!", 1000, 800, 130, T, 29.2, 30.4, { fill: GOLD, turn: 0.05 }); }
  const lone = (T, z, dy = 0) => { X.save(); shaft(T, z, sx(LAST), 600 + dy); X.restore(); };
  function grape(T) { lone(T, 3.5 + (T - 31) * 0.05, 20); say("I once ate a grape.", 800, 800, 104, T, 31.05, 32.55); say("In a supermarket.", 800, 800, 104, T, 32.6, 33.85); if (T > 33.95) say("tink.", 1130, 250, 84, T, 33.97, 1e9, { fill: GOLD, turn: 0.1 }); }
  function unimpressed(T) { X.save(); shaft(T, max(1.02, WIDE * 0.8), lerp(mid, 800, 0.5), many > 6 ? 700 : 720); X.restore(); speaker("A grape.", T, 34.6, 35.8, true); }
  function bus(T) { lone(T, 3.9, 20); say("…And I stole a bus.", 800, 800, 104, T, 35.95); }
  function chuckle(T) { X.save(); const z = lerp(2.2, 1.7, ease((T - 37.35) / 2)); shaft(T, z, sx(LAST), 660); X.restore(); X.save(); X.globalCompositeOperation = "screen"; glow(800, 950, 900, "255,50,10", 0.5 * ease((T - 37.4) / 1)); X.restore(); speaker("Heh heh heh.", T, 37.5, 38.95, true); speaker("There we go.", T, 39.05, 39.75, true); }
  function plunge(T) { // 39.7 to 41.75: and down
    const t = T - 39.7, u = clamp(t / 2.05), z = 3.1, y = lerp(560, 1120, easeIn(u) * 0.45 + u * 0.55); X.save(); X.translate(sin(T * 70) * 5, cos(T * 61) * 6); camera(sx(LAST), y, z); X.drawImage(PICS.hotel, 0, 0, W, HH); X.restore(); veil(`rgba(120,10,0,${0.3 * u})`);
    flat(() => { X.lineCap = "round"; for (let i = 0; i < 26; i++) { const v = (noise(i) + T * (2.2 + noise(i * 3) * 1.6)) % 1, x = noise(i * 7) * 1600; X.strokeStyle = `rgba(255,${lerp(240, 150, u)},${lerp(200, 70, u)},.55)`; X.lineWidth = 6 + noise(i * 5) * 8; X.beginPath(); X.moveTo(x, 1100 - v * 1300); X.lineTo(x, 1100 - v * 1300 - 230); X.stroke(); } glow(800, 450, 420, "255,214,120", 0.8); const w = 560, h = w * 362 / 268, y0 = 420 + sin(T * 33) * 9; chip(LAST, 800, y0 + 30 - 60 * sin(clamp(t / 0.5) * PI / 2), 300, { turn: sin(T * 17) * 0.3 }); X.drawImage(PICS.cage, 800 - w / 2, y0 - h * 0.55, w, h); });
    const F = ["PENTHOUSE", "FLOOR 40", "FLOOR 28", "FLOOR 13", "FLOOR 6", "LOBBY", "BASEMENT"]; plate(F[min(6, floor(u * 7))], T, 39.3); say("Wheeeee!", 1270, 120, 104, T, 41.0, 1e9, { fill: GOLD, turn: 0.1 }); if (T < 40.95) say("AAAAAH!", 1290, 120, 104, T, 39.9, 40.95, { turn: -0.08 }); }

  /* ---------- the best party in the world ---------- */
  const song = (T) => T - SONG, beat = (T) => (song(T) - 0.02) / BEAT;
  const hop = (T, i = 0, much = 18) => abs(sin((beat(T) + i * 0) * PI)) * much; // up between the beats, down on them
  const sway = (T, much = 0.09) => sin(beat(T) * PI) * much;
  const club = (z = 1, x = 800, y = 450) => { camera(x, y, z); X.drawImage(PICS.basement, 0, 0, W, H); };
  /** Coloured lights, and spots of light off the mirror ball. */
  const lights = (T, a = 1) => { X.save(); X.globalCompositeOperation = "screen"; ["255,60,160", "255,170,50", "150,80,255", "255,80,50"].forEach((c, i) => { const x = 250 + i * 366, b = sin(T * 1.5 + i * 1.7) * 330; const g = X.createLinearGradient(x, 0, x + b, 860); g.addColorStop(0, `rgba(${c},${0.42 * a})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.beginPath(); X.moveTo(x - 18, 0); X.lineTo(x + 18, 0); X.lineTo(x + b + 170, 880); X.lineTo(x + b - 170, 880); X.fill(); }); X.fillStyle = "rgba(255,255,255,.4)"; for (let i = 0; i < 34; i++) { const u = (noise(i * 3) + T * 0.07) % 1; X.beginPath(); X.ellipse(u * 1700 - 50, 60 + noise(i * 7) * 800, 13, 9, 0.3, 0, 7); X.fill(); } X.restore(); };
  const ball = (T, y = 135) => { put("mirror", 800, y, 190, { turn: sin(T * 1.2) * 0.04 }); for (let i = 0; i < 4; i++) twinkle(750 + noise(i * 3) * 100, y - 10 + noise(i * 7) * 100, 34, abs(sin(T * 5 + i * 1.7)) ** 5); };
  const band = (T, y = 470, k = 1) => { const b = (i) => hop(T, i, 16) * (i % 2 ? 1 : 0.7); put("drums", 1045, y + 12, 250 * k, { foot: true, sy: 1 + sway(T, 0.03) }); put("bass", 560, y + 16 - b(0) * 0.6, 112 * k, { foot: true, turn: sway(T, 0.12) }); put("sax", 455, y - 40 - b(1), 105 * k, { turn: 0.1 + sway(T, 0.18) }); put("trombone", 1190, y - 130 - b(2), 185 * k, { turn: -0.1 - sway(T, 0.16) }); };
  const spark = (T, n = 26) => { for (let i = 0; i < n; i++) { const u = (noise(i * 7) + T * (0.25 + noise(i) * 0.25)) % 1; X.fillStyle = `rgba(255,${150 + floor(noise(i * 3) * 90)},60,${0.9 * (1 - u)})`; X.beginPath(); X.arc(noise(i * 5) * 1600 + sin(T * 2 + i) * 30, 920 - u * 800, 3 + noise(i * 9) * 4, 0, 7); X.fill(); } };
  function shut(T) { // 41.75 to 43.55: ding
    const t = T - 41.75, open = ease((T - 42.95) / 0.5); if (open > 0) { X.save(); club(lerp(1.25, 1.12, open), 800, 430); lights(T); ball(T, 60); band(T); nick(800, 372 - hop(T, 0, 12), 165, { turn: sway(T, 0.08) }); X.restore(); } X.save(); shake(t, 26); X.restore(); if (t < 0.45) { X.save(); shake(t, 26); X.scale(1.03, 1.03); X.translate(-24, -14); } doors(open); if (t < 0.45) X.restore(); if (!open) { X.save(); X.globalCompositeOperation = "screen"; glow(800, 700, 700, "255,60,20", 0.25 + 0.3 * thump(T)); X.restore(); } say("Welcome to the basement!", 800, 800, 92, T, 42.05, 1e9, { fill: GOLD }); }
  function singer(T) { // "Heaven's got harps, but I've got the band"
    const t = T - 43.55; X.save(); club(lerp(1.5, 1.72, ease(t / 2)), 800, 350); lights(T, 0.8); ball(T, 62); band(T); glow(800, 380, 260, "255,220,140", 0.5); shadow(800, 482, 80); nick(800, 372 - hop(T, 0, 16), 185, { turn: sway(T, 0.12) }); X.restore(); say("Heaven’s got harps…", 800, 800, 104, T, 43.6, 44.4); say("but I’ve got the band!", 800, 800, 112, T, 44.42, 1e9, { fill: GOLD }); }
  function cheers(T) { // "Come on down with a glass in your hand"
    const t = T - 45.68; X.save(); club(1.15 + t * 0.03, 800, 500); lights(T); spark(T); const row = spots(many, 800, many > 4 ? 690 : 600, 1240, many > 4 ? 172 : 260, { gap: many > 4 ? 1.75 : 1.55, up: 1.1 }); for (const [i, x, y, d] of row) { const h = hop(T, i, d * 0.18); shadow(x, y + d * 0.6, d * 0.45); chip(i, x - d * 0.12, y - h, d, { turn: sway(T, 0.13) * (i % 2 ? 1 : -1) }); put("drink", x + d * 0.56, y + d * 0.08 - hop(T, i, d * 0.26), d * 0.5, { turn: 0.12 - sway(T, 0.25) }); } X.restore(); say("…a glass in your hand!", 800, 125, 104, T, 46.35, 1e9, { fill: GOLD }); }
  const LOW = [[48.92, 49.75], [51.06, 51.9]], down = (T) => max(...LOW.map(([a, b]) => ease((T - a) / 0.25) * (1 - ease((T - b) / 0.2))));
  function conga(T) { // "Come on down... (going down!)": the conga line, with Old Nick in front
    const t = T - 47.85, k = down(T), n = many + 1, gap = min(255, 1500 / n), d = min(190, gap * 0.86); X.save(); club(1.1, 800 + t * 14, 500); lights(T); ball(T, 90); band(T); spark(T); const head = lerp(gap * n * 0.35, 1500 + gap * 0.6, clamp(t / 4.3));
    for (let j = n - 1; j >= 0; j--) { const x = head - j * gap, y = 690 + (j % 2 ? 8 : -8) - hop(T, 0, 34) * (1 - k) + k * d * 0.2, o = { turn: sway(T, 0.16) * (j % 2 ? 1 : -1) + 0.05, sy: 1 - k * 0.24, sx: 1 + k * 0.1 }; shadow(x, 690 + d * 0.62, d * 0.46); if (j === 0) nick(x, y, d * 1.08, o); else chip(j - 1, x, y, d, o); } X.restore();
    for (const [a, b] of [[47.9, 48.88], [50.0, 51.02]]) say("Come on down!", 800, 125, 122, T, a, b, { fill: GOLD }); for (const [a, b] of LOW) say("(going down!)", 800, 165, 112, T, a, b, { fill: "#ff9a4a" }); }
  function everybody(T) { // "Everybody comes on down!"
    const t = T - 52.2, big = ease((T - 54.25) / 0.2), z = lerp(1.32, 1, easeOut(t / 1.2)) + big * 0.05 * exp(-(T - 54.25) * 2); X.save(); club(z, 800, 460); rays(800, 330, T, 0.13 + big * 0.1, 14); lights(T); ball(T, 70); band(T); spark(T, 40); nick(800, 345 - hop(T, 0, 18) - big * 12, 180, { turn: sway(T, 0.1) }); const row = spots(many, 800, many > 4 ? 740 : 705, 1330, many > 4 ? 165 : 235, { gap: many > 4 ? 1.75 : 1.32, up: 1 }); for (const [i, x, y, d] of row) { const h = hop(T, i, d * 0.22) * (T < 55 ? 1 : 0.3); shadow(x, y + d * 0.6, d * 0.45); chip(i, x, y - h, d, { turn: sway(T, 0.14) * (i % 2 ? 1 : -1) }); }
    if (big) for (let i = 0; i < 70; i++) { const u = T - 54.25, a = -PI / 2 + (noise(i) - 0.5) * 2.2, v = 700 + noise(i * 3) * 900, x = (i % 2 ? 120 : 1480) + cos(a) * v * u * (i % 2 ? 1 : 1), y = 860 + sin(a) * v * u + 620 * u * u; X.fillStyle = ["#ffd23f", "#ff5a3c", "#ff6fb4", "#fff6e2"][i % 4]; at(x, y, () => X.fillRect(-9, -5, 18, 10), { turn: T * 6 + i, sy: abs(sin(T * 7 + i)) }); } X.restore(); say("Everybody comes on down!", 800, 118, 104, T, 52.25, 1e9, { fill: GOLD }); }
  function oneMore(T) { // 56.1 to 58.2: ding. The harp has come down too
    const t = T - 56.1, open = ease((t - 0.1) / 0.4) * 0.62, peek = spring((t - 0.35) / 0.45); X.fillStyle = "#fff3cf"; X.fillRect(0, 0, W, H); glow(800, 420, 900, "255,214,120", 1); rays(800, 420, T, 0.3, 16, "255,255,255"); shadow(800, 800, 220, "rgba(120,70,10,.35)"); put("harp", 800 + (1 - peek) * 340, 812, 400, { foot: true, turn: -0.05 + sin(T * 5) * 0.03 }); for (let i = 0; i < 5; i++) twinkle(640 + noise(i * 3) * 320, 220 + noise(i * 7) * 420, 34, abs(sin(T * 4 + i * 2)) ** 4); doors(open); speaker("Is there room for one more?", T, 56.5, 58.15); }
  function title(T) { // the name of the game
    const t = T - 58.25; X.save(); club(1.12, 800, 470); lights(T); X.restore(); veil("rgba(24,4,4,.62)"); glow(800, 450, 800, "255,90,30", 0.35); rays(800, 450, T, 0.08); shake(t - 0.12, 16); const z = t < 0.12 ? lerp(2.2, 1, easeIn(t / 0.12)) : 1 + exp(-(t - 0.12) * 7) * sin((t - 0.12) * 30) * 0.05; put("logo", 800, 445, 770, { sx: z, sy: z }); }

  const scenes = [[0, arrive], [4.85, strings], [6.15, ooh], [7.75, still], [9.3, when], [11.45, bar], [12.85, water], [15.25, bed], [BOOM, boom], [21.0, dash], [22.2, basement], [30.9, grape], [34.45, unimpressed], [35.85, bus], [37.35, chuckle], [39.7, plunge], [41.75, shut], [43.55, singer], [45.68, cheers], [47.85, conga], [52.2, everybody], [56.1, oneMore], [58.2, title]];
  return (T) => { const q = X.canvas.width / W, [, scene] = scenes.findLast(([a]) => T >= a) || scenes[0]; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#2a0a08"; X.fillRect(0, 0, W, H); X.save(); scene(T); X.restore();
    const out = clamp((T - LEN + 0.5) / 0.45); if (out) { X.fillStyle = `rgba(16,66,48,${out})`; X.fillRect(0, 0, W, H); } };
}
