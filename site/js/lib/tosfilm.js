// Truth or Sip's intro film, "Is This Thing On?" (Kevin's pick of three stories, 2026-12-26).
// Father Pint thinks his microphone is broken. It isn't, and the four horns on the church tower tell the whole village who ate the wedding cake, and who broke the chair.
// Everybody runs, the doors are locked: truth, or sip? Then the song, and one last confession from Father Pint himself.
// The people are the chips of whoever is playing. lib/film.js plays it; the voices, the effects and the song are one soundtrack (tools/sounds/confessionfilm.py),
// and the pictures come from tools/confession/filmpack.py. TO CHANGE IT: edit the scenes, then film the slow TVs' copy again (tools/confession/film.mjs).
import { castOf } from "./film.js";

const W = 1600, H = 900, S = 30.9, LEN = 49.4; // S: when the song starts, as in confessionfilm.py
const DIR = "/brand/confession/film/", FACE = "Grenze", PICS = {}; let loading = null;
const FILES = [...["chapel", "village", "doors", "booth-left", "booth-right", "f-pint", "mic", "cake", "bitten", "pint", "chair", "bloomers", "hat", "bell"].map((n) => `${DIR}${n}.webp`), "/brand/hubs/games/truth-or-sip.webp"];
const pic = (src) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[src.split("/").pop().split(".")[0]] = i; done(true); }; i.onerror = () => done(false); i.src = src; });
const load = () => (loading ||= Promise.all([...FILES.map(pic), Promise.resolve(document.fonts?.load(`800 60px "${FACE}"`)).catch(() => null)])
  .then((l) => { const ok = l.slice(0, FILES.length).every(Boolean); if (!ok) loading = null; return ok; }));

export const MIC_FILM = { label: "The Truth or Sip intro film", song: "thingon", length: LEN, video: DIR + "intro.mp4", busy: 41.6, load,
  make: async (ctx, players) => thingOn(ctx, await castOf(players), players.length) };

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const { sin, cos, abs, PI, exp } = Math;
const GOLD = "#ffd45c", CREAM = "#fff6de", BEAT = PI / 0.42857; // the song is 140 beats a minute: abs(sin(T * BEAT)) is one hop a beat
// the dark cottage windows in the village picture: [x, y, width, height]
const PANES = [[53, 462, 30, 60], [199, 514, 25, 44], [334, 575, 17, 32], [184, 611, 44, 50], [332, 640, 16, 24], [1545, 527, 21, 43], [1441, 564, 18, 33], [1369, 577, 16, 33], [1373, 644, 20, 29]];

export function thingOn(X, stars, players = 1) {
  const many = clamp(players, 3, 8), pew = [...Array(many).keys()].slice(1); // at least three, so there is always a pew to overhear it; stars[0] is in the booth
  const at = (x, y, fn, { turn = 0, sx = 1, sy = 1 } = {}) => { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); fn(); X.restore(); };
  const camera = (x, y, zoom) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); };
  const shake = (t, much = 16) => { if (t >= 0 && t < 0.45) { const k = much * (1 - t / 0.45); X.translate(sin(t * 95) * k, cos(t * 80) * k); } };
  const veil = (c) => { X.save(); const q = X.canvas.width / W; X.setTransform(q, 0, 0, q, 0, 0); X.fillStyle = c; X.fillRect(0, 0, W, H); X.restore(); };
  const shadow = (x, y, w, a = 0.42) => { X.fillStyle = `rgba(12,4,22,${a})`; X.beginPath(); X.ellipse(x, y, w, w * 0.13, 0, 0, 7); X.fill(); };
  const put = (n, x, y, w, o = {}) => { const p = PICS[n], h = w * p.height / p.width; at(x, y, () => X.drawImage(p, -w / 2, o.foot ? -h : -h / 2, w, h), o); };
  /** One of the players, by the middle of the chip, d wide. */
  const chip = (i, x, y, d, o) => at(x, y, () => X.drawImage(stars[i].chip, -d * 0.72, -d * 0.83, d * 1.44, d * 1.5), o);
  /** Father Pint, by the middle of his chip, d wide, halo and all. */
  const father = (x, y, d, o) => at(x, y, () => { const k = d / 328; X.drawImage(PICS["f-pint"], -197 * k, -272 * k, 398 * k, 484 * k); }, o);
  /** The back of a chip: what you see of somebody facing the altar. */
  const css = getComputedStyle(document.documentElement), paint = (c) => (c.startsWith("--") ? css.getPropertyValue(c).trim() || "#7a3fb5" : c);
  const backOf = (i, x, y, d, o) => at(x, y, () => { const r = d / 2, c = paint(stars[i].color); X.fillStyle = c; X.beginPath(); X.arc(0, 0, r, 0, 7); X.fill(); X.strokeStyle = "#f4ecdc"; X.lineWidth = r * 0.26; X.setLineDash([r * 0.33, r * 0.455]); X.beginPath(); X.arc(0, 0, r * 0.87, 0, 7); X.stroke(); X.setLineDash([]); X.fillStyle = c; X.beginPath(); X.arc(0, 0, r * 0.72, 0, 7); X.fill(); X.strokeStyle = "rgba(255,255,255,.55)"; X.lineWidth = r * 0.03; X.beginPath(); X.arc(0, 0, r * 0.62, 0, 7); X.stroke(); const g = X.createLinearGradient(0, -r, 0, r); g.addColorStop(0, "rgba(255,220,160,.18)"); g.addColorStop(1, "rgba(10,2,20,.55)"); X.fillStyle = g; X.beginPath(); X.arc(0, 0, r, 0, 7); X.fill(); }, o);
  const glow = (x, y, r, c = "255,206,120", a = 0.8) => { const g = X.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.fillRect(x - r, y - r, r * 2, r * 2); };
  const rays = (x, y, T, a = 0.14, n = 14) => { X.save(); X.globalCompositeOperation = "overlay"; X.fillStyle = `rgba(255,214,120,${a * 3})`; for (let i = 0; i < n; i++) { const b = i / n * 2 * PI + T * 0.3; X.beginPath(); X.moveTo(x, y); X.lineTo(x + cos(b) * 1900, y + sin(b) * 1900); X.lineTo(x + cos(b + PI / n) * 1900, y + sin(b + PI / n) * 1900); X.fill(); } X.restore(); };
  /** What somebody says, in big letters with a dark edge. It stays put while the camera moves. */
  function say(text, x, y, size, T, from, to = 1e9, { turn = 0, fill = CREAM } = {}) {
    const t = T - from; if (t < 0 || T > to) return; const k = lerp(0.6, 1, spring(t / 0.22)), q = X.canvas.width / W;
    X.save(); X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = clamp(t / 0.06) * clamp((to - T) / 0.1); X.translate(x, y); X.rotate(turn); X.scale(k, k); X.font = `800 ${size}px "${FACE}", serif`; X.textAlign = "center"; X.textBaseline = "middle"; X.lineJoin = "round";
    X.strokeStyle = "rgba(20,5,34,.4)"; X.lineWidth = size * 0.28; X.strokeText(text, 0, 4); X.strokeStyle = "rgba(24,7,40,.96)"; X.lineWidth = size * 0.17; X.strokeText(text, 0, 1); X.fillStyle = fill; X.fillText(text, 0, 0); X.restore();
  }
  /** Where n people stand in a row: gap apart, a little smaller when there are many. */
  const row = (n, wide, most) => { const d = Math.min(most, wide / n), gap = d * 1.06; return [d, (i) => (i - (n - 1) / 2) * gap]; };
  const mic = (x, y, w, on, o) => { put("mic", x, y, w, o); if (on > 0) { const k = w / 287; X.save(); X.globalCompositeOperation = "screen"; glow(x + 24 * k, y + 226 * k, 70 * k, "255,40,40", on); glow(x + 24 * k, y + 226 * k, 16 * k, "255,210,190", on); X.restore(); } };
  const sweat = (x, y, s, T) => { for (let i = 0; i < 3; i++) { const u = (T * 1.3 + i / 3) % 1; X.fillStyle = `rgba(150,215,255,${0.95 * (1 - u)})`; const a = x + (i - 1) * s * 0.9 * (i === 1 ? 0 : 1), b = y + u * s * 1.6 - (i === 1 ? s * 0.5 : 0); X.beginPath(); X.moveTo(a, b - s * 0.3); X.quadraticCurveTo(a + s * 0.24, b + s * 0.1, a, b + s * 0.17); X.quadraticCurveTo(a - s * 0.24, b + s * 0.1, a, b - s * 0.3); X.fill(); } };

  /* ---------- before the song ---------- */
  function testing(T) { // 0 to 6.2: it's broken
    const near = ease((T - 0.05) / 1.3), end = ease((T - 5.35) / 0.4); camera(lerp(800, 860, near) + end * 120, lerp(450, 470, near) + end * 150, lerp(1, 1.06, near) + end * 0.4);
    X.drawImage(PICS["booth-left"], -80, -1000, 1760, 2765); veil("rgba(18,4,34,.22)"); X.save(); X.globalCompositeOperation = "screen"; glow(760, 260, 760, "255,170,80", 0.2); X.restore();
    const tap = [0.62, 0.95, 1.22].reduce((s, a) => s + (T > a ? exp(-(T - a) * 16) : 0), 0), talk = (T > 1.7 && T < 3.9) || (T > 4.6 && T < 5.3), off = ease((T - 5.3) / 0.3);
    father(640 - off * 90, 500 - (talk ? abs(sin(T * 9)) * 12 : 0), 430, { turn: off ? -0.16 * off : tap ? 0.09 * tap : T > 4 && T < 4.6 ? -0.06 : sin(T * 2) * 0.02, sx: lerp(1, 0.7, off) });
    mic(1090, 640, 250, T > 5.75 ? 0.8 + sin(T * 14) * 0.2 : 0, { turn: tap * 0.09 });
    say("tap", 1290, 330, 74, T, 0.6, 1.5, { turn: 0.1, fill: GOLD }); say("tap", 1390, 430, 74, T, 0.93, 1.5, { turn: -0.08, fill: GOLD });
    say("One two. One two.", 800, 815, 104, T, 1.7, 4.0); say("Ah, it’s broken.", 800, 815, 112, T, 4.45, 5.6); say("click", 1290, 560, 66, T, 5.75, 1e9, { turn: 0.08, fill: "#ff6b6b" });
  }
  /** Both booths side by side: Father Pint on the left, whoever is confessing on the right. */
  function booths(T, { lean = 0, shock = 0, talkF = false, talkP = false } = {}) {
    const half = (x, fn) => { X.save(); X.beginPath(); if (x) { X.moveTo(850, 0); X.lineTo(W + 40, 0); X.lineTo(W + 40, H); X.lineTo(750, H); } else { X.moveTo(-40, 0); X.lineTo(850, 0); X.lineTo(750, H); X.lineTo(-40, H); } X.clip(); fn(); X.restore(); };
    half(0, () => { X.drawImage(PICS["booth-left"], -120, -330, 1000, 1571); X.save(); X.globalCompositeOperation = "screen"; glow(400, 330, 520, "255,170,80", 0.22); X.restore(); father(400, 460 - shock * 26 - (talkF ? abs(sin(T * 9)) * 12 : 0), 350 * (1 + shock * 0.08), { turn: 0.05 + sin(T * 2) * 0.02 }); mic(650, 690, 150, 0.8 + sin(T * 12) * 0.2); });
    half(1, () => { X.drawImage(PICS["booth-right"], 720, -330, 1000, 1571); X.save(); X.globalCompositeOperation = "screen"; glow(1200, 330, 520, "255,70,60", 0.25); X.restore(); chip(0, 1200 - lean * 46, 480 - (talkP ? abs(sin(T * 9)) * 9 : 0), 390, { turn: -0.05 - lean * 0.13 + sin(T * 2.3) * 0.02 }); });
    X.strokeStyle = "#2b0f45"; X.lineWidth = 26; X.beginPath(); X.moveTo(852, -20); X.lineTo(748, H + 20); X.stroke(); X.strokeStyle = GOLD; X.lineWidth = 9; X.stroke();
  }
  function confess(T) { // 6.2 to 9.5
    booths(T, { lean: ease((T - 7.7) / 0.4), talkF: T < 7.4, talkP: T > 7.85 && T < 9.35 }); say("Go on, my child.", 410, 830, 80, T, 6.4, 7.75); say("I ate the wedding cake.", 1165, 830, 80, T, 7.85); }
  /** The village at night, with the horns shouting. loud: seconds since they started; lit: how many windows have their lamp on. */
  function village(T, loud, lit) {
    X.drawImage(PICS.village, 0, 0, W, H); X.save(); X.globalCompositeOperation = "screen"; PANES.forEach(([x, y, w, h], i) => { if (i >= lit) return; X.fillStyle = "rgba(255,196,84,.92)"; X.fillRect(x, y, w, h); glow(x + w / 2, y + h / 2, 95, "255,180,80", 0.6); }); X.restore();
    PANES.forEach(([x, y, w, h], i) => { if (i >= lit) return; X.strokeStyle = "rgba(50,26,14,.85)"; X.lineWidth = 2.4; X.beginPath(); X.moveTo(x + w / 2, y); X.lineTo(x + w / 2, y + h); X.moveTo(x, y + h * 0.36); X.lineTo(x + w, y + h * 0.36); X.moveTo(x, y + h * 0.68); X.lineTo(x + w, y + h * 0.68); X.stroke(); });
    if (loud > 0) for (const [x, y, a] of [[690, 108, PI], [728, 66, PI * 1.12], [882, 66, -PI * 0.12], [934, 108, 0]]) for (let n = 0; n < 4; n++) { const u = (loud * 1.5 + n / 4) % 1; X.strokeStyle = `rgba(255,224,138,${(1 - u) * 0.85})`; X.lineWidth = 10 * (1 - u) + 3; X.beginPath(); X.arc(x, y, 30 + u * 250, a - 0.42, a + 0.42); X.stroke(); }
  }
  const windows = (T, times) => times.filter((a) => T >= a).length;
  function shout(T) { // 9.5 to 12.3: everybody heard that
    const t = T - 9.85, on = t > 0 && t < 1.7; camera(800, lerp(300, 450, ease((T - 10.6) / 0.9)), lerp(1.55, 1.02, ease((T - 10.6) / 0.9))); if (on) X.translate(sin(T * 70) * 5, cos(T * 61) * 4);
    village(T, on ? t : 0, windows(T, [10.7, 10.95, 11.15, 11.3, 11.5, 11.62, 11.75, 11.8, 11.85])); say("I ATE THE WEDDING CAKE!", 800, 610, 122, T, 9.9, 1e9, { turn: on ? sin(T * 40) * 0.008 : 0, fill: GOLD }); }
  function couple(T) { // 12.3 to 15.4
    booths(T, { shock: spring((T - 12.4) / 0.25), talkF: T < 13.5, talkP: T > 13.7 && T < 15.2, lean: ease((T - 13.6) / 0.3) }); say("The whole cake?", 410, 830, 84, T, 12.4, 13.65); say("And the little couple on top.", 1150, 830, 72, T, 13.7); }
  /** The chapel from behind the pew. how(i, n) gives each person { back: seen from behind 1 to 0, up, turn }. */
  function pewful(T, how, wide = 1360) {
    X.drawImage(PICS.chapel, 0, 0, W, H); const [d, gap] = row(pew.length, wide, 250); pew.forEach((who, n) => { const o = how(who, n), k = o.back ?? 0, f = cos((1 - k) * PI); X.save(); const x = 800 + gap(n) + (o.x || 0), y = 660 - d * 0.44 - (o.up || 0); if (f > 0) backOf(who, x, y, d, { sx: Math.max(0.04, f) }); else chip(who, x, y, d, { sx: Math.max(0.04, -f), turn: o.turn || 0 }); X.restore(); });
    X.drawImage(PICS.chapel, 0, H * 0.683, W, H * 0.317, 0, H * 0.683, W, H * 0.317);
    return [d, gap];
  }
  const NERVY = pew.length > 2 ? 2 : 1; // the place in the pew of whoever broke the chair (stars[1] says "That was YOU?")
  function overheard(T) { // 15.4 to 18.9
    camera(800, 480, 1.04 + (T - 15.4) * 0.015); if (T > 15.5 && T < 17) X.translate(sin(T * 70) * 3, cos(T * 61) * 3);
    pewful(T, (who, n) => { const a = 16.55 + n * 0.05, u = T - a; return { back: 1 - ease(u / 0.22), up: (u > 0 ? exp(-u * 5) * 40 : 0) + (who === 1 && T > 17.4 && T < 18.6 ? 26 + abs(sin(T * 11)) * 22 : 0), turn: who === 1 && T > 17.4 ? sin(T * 18) * 0.05 : 0 }; });
    say("AND THE LITTLE COUPLE ON TOP!", 800, 150, 98, T, 15.5, 17.3, { turn: sin(T * 40) * 0.006, fill: GOLD }); say("That was YOU?!", 800, 170, 150, T, 17.45); }
  function nervous(T) { // 18.9 to 20.7: oh dear
    const [d, gap] = row(pew.length, 1360, 250), x = 800 + gap(NERVY), near = ease((T - 18.9) / 0.35); camera(lerp(800, x, near), lerp(480, 530, near), lerp(1.06, Math.min(2.4, 480 / d), near));
    pewful(T, (who, n) => ({ x: n === NERVY ? sin(T * 60) * 2.5 : 0, up: n === NERVY ? 12 : 0, turn: n === NERVY ? sin(T * 34) * 0.02 : 0 })); sweat(x, 660 - d * 0.82, d * 0.3, T); say("Please don’t mention the chair.", 800, 800, 104, T, 18.95); }
  function chair(T) { // 20.7 to 23.05
    const t = T - 20.75; camera(800, 260, 1.9 + t * 0.1); if (t < 2) X.translate(sin(T * 74) * 5, cos(T * 63) * 5); village(T, t, 9); say("AND I KNOW WHO", 800, 560, 140, T, 20.8, 1e9, { turn: sin(T * 40) * 0.006, fill: GOLD }); say("BROKE THE CHAIR!", 800, 710, 168, T, 21.55, 1e9, { turn: -sin(T * 40) * 0.006, fill: GOLD }); }
  function ohNo(T) { // 23.05 to 24.05: that little red light
    const t = T - 23.05; camera(900, 470, 1.06 + t * 0.06); X.drawImage(PICS["booth-right"], -80, -1000, 1760, 2765); veil("rgba(30,2,14,.3)"); chip(0, 960, 470, 520, { turn: -0.08, sx: 1 + sin(T * 50) * 0.004 }); mic(400, 620, 300, 0.75 + sin(T * 16) * 0.25); say("Oh no.", 1000, 820, 130, T, 23.15); }
  function run(T) { // 24.05 to 27.2: the doors are locked
    const t = T - 24.05, hits = [25.32, 25.75, 26.15, 26.55].reduce((s, a) => s + (T > a ? exp(-(T - a) * 9) : 0), 0); camera(800, lerp(470, 400, ease(t / 1.2)), lerp(1.02, 1.2, ease(t / 1.2))); X.drawImage(PICS.doors, 0, 0, W, H); if (hits > 0.02) { X.save(); X.beginPath(); X.rect(610, 0, 380, 560); X.clip(); X.translate(sin(T * 80) * 6 * hits, cos(T * 66) * 3 * hits); X.drawImage(PICS.doors, 0, 0, W, H); X.restore(); }
    const all = [0, ...pew], n = all.length, order = all.map((who, i) => ({ who, i })); order.forEach(({ who, i }) => { const u = easeOut((t - 0.12 - i * 0.05) / 1.05), back = i % 2, d0 = n > 5 ? 330 : 380, d1 = n > 5 ? 118 : 142, cols = Math.ceil(n / 2), c = Math.floor(i / 2) - (Math.ceil((n - back) / 2) - 1) / 2; const x = lerp(800 + (noise(i * 5) - 0.5) * 1500, 800 + c * d1 * (n > 5 ? 1.12 : 1.16), u), y = lerp(1250, (back ? 500 : 585), u) - abs(sin(T * 15 + i)) * 26 * (1 - u) - hits * 14 * (i % 2 ? 1 : 0.6), d = lerp(d0, d1, u); shadow(x, y + d * 0.55, d * 0.45, 0.45); backOf(who, x, y, d, { turn: sin(T * 15 + i) * 0.1 * (1 - u) + hits * 0.05 * (i % 2 ? 1 : -1) }); });
    say("RUN!", 800, 180, 210, T, 24.1, 25.2, { turn: -0.04, fill: GOLD }); if (T > 25.3) say("(locked)", 800, 800, 84, T, 25.55, 27.0); }
  function nobody(T) { // 27.2 to the song
    const t = T - 27.2, near = ease((T - 28.6) / 0.5); shake(t, 16); camera(800, lerp(450, 440, near), lerp(1.02, 1.12, near) + t * 0.008); X.drawImage(PICS.chapel, -400, -260, 2400, 1350); veil("rgba(28,4,50,.42)"); X.save(); X.globalCompositeOperation = "screen"; rays(800, 420, T, 0.1); glow(800, 420, 640, "255,190,90", 0.35); X.restore();
    const talk = (T > 27.4 && T < 28.4) || (T > 28.85 && T < 30.5), drink = spring((T - 28.7) / 0.35); father(lerp(800, 690, near), 415 - (talk ? abs(sin(T * 8)) * 12 : 0), 430, { turn: T > 28.6 ? 0.06 : 0 }); if (T > 28.7) put("pint", 1120, lerp(1200, 510, drink), 210, { turn: 0.08 + sin(T * 4) * 0.03 });
    say("Nobody leaves.", 800, 810, 140, T, 27.4, 28.65); say("Truth…", 560, 810, 170, T, 28.85, 1e9, { fill: GOLD }); say("or sip?", 1060, 810, 170, T, 29.65, 1e9, { fill: "#ff5a68" }); }

  /* ---------- the song ---------- */
  const hop = (T, i = 0) => abs(sin(T * BEAT / 2 + (i % 2) * PI / 2));
  /** Everybody in the pew, singing at us, with their pints. */
  const singers = (T, wide) => pewful(T, (who, n) => ({ up: hop(T, n) * 34, turn: sin(T * BEAT / 2 + n) * 0.09 }), wide);
  function sinned(T) { // "Bless me, Father Pint, for I have sinned"
    const t = T - S; camera(800, lerp(520, 470, ease(t / 2)), lerp(1.16, 1.03, ease(t / 2))); singers(T, 960); const up = spring((t - 0.2) / 0.5); X.save(); X.globalCompositeOperation = "screen"; glow(188, 340, 300, "255,214,120", 0.4 * up); X.restore();
    father(188, lerp(900, 372, up) - hop(T) * 16, 170, { turn: 0.07 + sin(T * BEAT / 2) * 0.06 }); chip(0, 1412, lerp(900, 385, up) - hop(T, 1) * 16, 185, { turn: -0.07 - sin(T * BEAT / 2) * 0.06 }); say("Bless me, Father Pint,", 800, 760, 100, T, 32.8, 34.15); say("for I have sinned!", 800, 760, 110, T, 34.15); }
  const HEART = new Path2D("M0 30C-60 -8 -34 -50 0 -22C34 -50 60 -8 0 30Z");
  const stage = (T, dim = 0.3) => { X.drawImage(PICS.chapel, -400, -330, 2400, 1350); veil(`rgba(28,4,50,${dim})`); };
  function kissed(T) { // "I kissed the groom"
    const t = T - 34.98, m = T - 35.72, k = easeIn(t / 0.7); camera(800, 450, 1.03); stage(T); rays(800, 430, T, 0.1); const back = m > 0 ? easeOut(m / 0.4) : 0, d = 330;
    at(1040 + back * 60, 480, () => { chip(1, 0, 0, d); put("hat", 14, -d * 0.56, 260, { turn: 0.06 }); if (m > 0) for (const [a, b, q] of [[-62, 30, 0.2], [48, 62, -0.3]]) { X.fillStyle = "rgba(226,20,60,.92)"; at(a, b, () => { X.beginPath(); X.ellipse(-12, 0, 17, 9, 0.35, 0, 7); X.ellipse(12, 0, 17, 9, -0.35, 0, 7); X.fill(); X.beginPath(); X.ellipse(0, 11, 23, 9, 0, 0, 7); X.fill(); X.strokeStyle = "rgba(110,0,24,.8)"; X.lineWidth = 3; X.beginPath(); X.moveTo(-25, 4); X.quadraticCurveTo(0, 9, 25, 4); X.stroke(); }, { turn: q }); } }, { turn: m > 0 ? 0.16 * exp(-m * 3) * cos(m * 18) + 0.08 : 0.03 });
    chip(0, lerp(300, 760, k) - back * 160, 500 - sin(clamp(t / 0.7) * PI) * 90, d, { turn: m > 0 ? 0.05 : 0.22 * k }); if (m > 0) for (let i = 0; i < 9; i++) { const u = clamp(m / 0.8), a = -PI / 2 + (i - 4) * 0.36; at(900 + cos(a) * u * 420, 420 + sin(a) * u * 380, () => { X.fillStyle = "#ff3d6e"; X.fill(HEART); }, { sx: 1.1 * (1 - u * 0.4), sy: 1.1 * (1 - u * 0.4), turn: (i - 4) * 0.12 }); } say("I kissed the groom…", 800, 800, 118, T, 34.98); }
  /** A bottle of gin, drawn here. */
  const gin = (x, y, h, o) => at(x, y, () => { const k = h / 400; X.scale(k, k); const g = X.createLinearGradient(-80, 0, 80, 0); g.addColorStop(0, "#1d7a58"); g.addColorStop(0.3, "#8fe6bd"); g.addColorStop(0.5, "#38a87c"); g.addColorStop(1, "#0f4d38"); X.fillStyle = g; X.beginPath(); X.moveTo(-28, -170); X.lineTo(28, -170); X.lineTo(28, -105); X.quadraticCurveTo(82, -80, 82, -30); X.lineTo(82, 180); X.quadraticCurveTo(82, 200, 62, 200); X.lineTo(-62, 200); X.quadraticCurveTo(-82, 200, -82, 180); X.lineTo(-82, -30); X.quadraticCurveTo(-82, -80, -28, -105); X.closePath(); X.fill(); X.fillStyle = "#b98a3a"; X.beginPath(); X.roundRect(-33, -204, 66, 44, 8); X.fill(); X.fillStyle = "#fff6de"; X.beginPath(); X.roundRect(-70, -20, 140, 150, 10); X.fill(); X.strokeStyle = "#a81f38"; X.lineWidth = 6; X.beginPath(); X.roundRect(-60, -10, 120, 130, 6); X.stroke(); X.fillStyle = "#3b0f5c"; X.font = `800 76px "${FACE}", serif`; X.textAlign = "center"; X.textBaseline = "middle"; X.fillText("GIN", 0, 58); X.fillStyle = "rgba(255,255,255,.5)"; X.beginPath(); X.roundRect(-66, -60, 12, 36, 6); X.fill(); }, o);
  function blamed(T) { // "and I blamed the gin"
    const t = T - 36.08; camera(800, 450, 1.03); stage(T, 0.45); X.save(); X.globalCompositeOperation = "screen"; X.fillStyle = "rgba(255,240,190,.3)"; X.beginPath(); X.moveTo(760, -50); X.lineTo(840, -50); X.lineTo(1080, 800); X.lineTo(520, 800); X.fill(); X.restore(); shadow(800, 690, 170); gin(800, lerp(-300, 480, spring(t / 0.25)), 430, { turn: sin(T * 40) * 0.02 }); const j = hop(T) * 14; chip(0, 270, 470 - j, 300, { turn: 0.16 }); father(1320, 480 - j, 290, { turn: -0.14 }); say("and I blamed the GIN!", 800, 805, 118, T, 36.1, 1e9, { fill: GOLD }); }
  function ate(T) { // "I ate your cake"
    const t = T - 36.92, bite = T > 37.35, m = T - 37.35; camera(800, 450, 1.03); shake(m, 12); stage(T); glow(800, 430, 600, "255,150,190", 0.25); shadow(860, 745, 260); put(bite ? "bitten" : "cake", 860, 745, bite ? 540 : 480, { foot: true, sy: bite ? 1 + exp(-m * 8) * sin(m * 30) * 0.08 : 1 }); const u = ease(t / 0.4); chip(0, lerp(1650, bite ? 1290 : 1090, bite ? 1 : u) + (bite ? sin(T * 26) * 6 : 0), 430, 330, { turn: -0.14, sx: bite ? 1 + sin(T * 26) * 0.05 : 1, sy: bite ? 1 - sin(T * 26) * 0.05 : 1 });
    if (bite) for (let i = 0; i < 26; i++) { const a = noise(i) * 2 * PI, v = 300 + noise(i * 3) * 700; X.fillStyle = ["#fff2f5", "#ffb3c7", "#e8b56a"][i % 3]; X.beginPath(); X.arc(1000 + cos(a) * v * m, 400 + sin(a) * v * m + 900 * m * m, 9 + noise(i * 7) * 13, 0, 7); X.fill(); } say("I ate your cake", 800, 820, 118, T, 36.95); }
  function broke(T) { // "and I broke your chair"
    const t = T - 37.86, m = T - 38.22, u = clamp(t / 0.36); camera(800, 450, 1.03); shake(m, 26); stage(T); shadow(800, 735, 290); if (m > 0) for (let i = 0; i < 9; i++) { const a = PI + i / 8 * PI, r = easeOut(m / 0.6); X.fillStyle = `rgba(235,220,200,${0.5 * (1 - r)})`; X.beginPath(); X.arc(800 + cos(a) * r * 460, 720 + sin(a) * r * 130, 50 + r * 60, 0, 7); X.fill(); }
    put("chair", 830, 750, 540, { foot: true, sy: m < 0 ? 1 : 1 - exp(-m * 9) * 0.15 }); chip(0, 770, m < 0 ? lerp(-260, 400, easeIn(u)) : 420 - abs(sin(m * 9)) * exp(-m * 4) * 80, 350, { turn: m < 0 ? 0 : 0.14 * sin(m * 14) * exp(-m * 3) }); say("and I broke your chair", 800, 825, 118, T, 37.9); }
  function undies(T) { // "and I'm wearing me sister's underwear": swinging on the church bell
    const t = T - 38.7; camera(800, 450, 1.03); X.drawImage(PICS.village, -160, -350, 2240, 1260); veil("rgba(20,4,40,.2)"); const a = sin((T - 38.7) * BEAT / 2) * 0.42, ring = T > 39.45; at(800, -245, () => { X.strokeStyle = "#5b3a1c"; X.lineWidth = 16; X.beginPath(); X.moveTo(0, -80); X.lineTo(0, 260); X.stroke(); put("bell", 0, 440, 400); X.strokeStyle = "#d9b36a"; X.lineWidth = 9; X.beginPath(); X.moveTo(0, 620); X.lineTo(0, 720); X.stroke(); chip(0, 0, 850, 290, { turn: -a * 0.3 }); put("bloomers", 0, 708, 350, { turn: -a * 0.3, sy: -1 }); }, { turn: a });
    if (ring) for (const s of [-1, 1]) for (let n = 0; n < 3; n++) { const u = ((T - 39.45) * 1.6 + n / 3) % 1; X.strokeStyle = `rgba(255,224,138,${(1 - u) * 0.8})`; X.lineWidth = 9 * (1 - u) + 2; X.beginPath(); X.arc(800, 200, 260 + u * 330, s > 0 ? -0.4 : PI - 0.4, s > 0 ? 0.4 : PI + 0.4); X.stroke(); }
    say("and I’m wearing", 800, 800, 104, T, 38.75, 39.4); say("me sister’s", 800, 800, 110, T, 39.4, 40.02); say("UNDERWEAR!", 800, 820, 160, T, 40.02, 1e9, { fill: "#ff9cc4" }); }
  function title(T) { // on the beat after the verse
    const t = T - 41.1; X.drawImage(PICS.doors, -160, -90, 1920, 1080); veil("rgba(36,8,62,.62)"); rays(800, 420, T, 0.13); glow(800, 420, 640, "255,190,90", 0.3); shake(t - 0.13, 16); const [d, gap] = row(many, 1500, 190); for (let i = 0; i < many; i++) chip(i, 800 + gap(i), 800 - hop(T, i) * 34, d * 0.92, { turn: sin(T * BEAT / 2 + i) * 0.1 });
    const z = t < 0.14 ? lerp(2.2, 1, easeIn(t / 0.14)) : 1 + exp(-(t - 0.14) * 7) * sin((t - 0.14) * 30) * 0.05; put("truth-or-sip", 800, 325, 690, { sx: z, sy: z }); }
  function cheers(T) { // "Cheers, Father!"
    const t = T - 42.85, clink = T - 43.35; camera(800, 470, 1.03 + t * 0.012); shake(clink, 12); singers(T); father(800, 250 - hop(T) * 22, 225, { turn: sin(T * BEAT / 2) * 0.06 }); const [d, gap] = row(pew.length + 1, 1300, 215); [...pew, 0].forEach((_, i) => { const up = spring((t - 0.05) / 0.4), x = 800 + gap(i) * lerp(1.1, 0.92, clink > 0 ? 1 : ease((t - 0.3) / 0.2)); put("pint", x, lerp(1100, 665, up) - (i % 2) * 26, d * 0.62, { turn: (i - pew.length / 2) * -0.05 + (clink > 0 ? exp(-clink * 5) * sin(clink * 26) * 0.12 : 0) }); });
    if (clink > 0) for (let i = 0; i < 30; i++) { const a = -PI * noise(i), v = 300 + noise(i * 3) * 700; X.fillStyle = `rgba(255,248,225,${clamp(1.1 - clink)})`; X.beginPath(); X.arc(800 + (noise(i * 9) - 0.5) * 1100 + cos(a) * v * clink * 0.4, 520 + sin(a) * v * clink + 800 * clink * clink, 6 + noise(i * 7) * 12, 0, 7); X.fill(); } say("Cheers, Father!", 800, 810, 150, T, 42.95, 1e9, { fill: GOLD }); }
  function tag(T) { // the village, fast asleep, until...
    const t = T - 44.9, a = T > 45.35 && T < 47, b = T > 47.55 && T < 48.5; camera(800, lerp(450, 400, ease(t / 4)), 1.02 + t * 0.035); village(T, a ? (T - 45.35) * 0.6 : b ? T - 47.55 : 0, windows(T, [47.0, 47.06, 47.12, 47.16, 47.2, 47.24, 47.28, 47.3, 47.34])); say("I’ve never actually read the book.", 800, 720, 98, T, 45.4, 47.15); say("…Is this thing on?", 800, 720, 130, T, 47.6, 1e9, { fill: GOLD }); }

  const scenes = [[0, testing], [6.2, confess], [9.5, shout], [12.3, couple], [15.4, overheard], [18.9, nervous], [20.7, chair], [23.05, ohNo], [24.05, run], [27.2, nobody], [S, sinned], [34.98, kissed], [36.08, blamed], [36.92, ate], [37.86, broke], [38.7, undies], [41.1, title], [42.85, cheers], [44.9, tag]];
  return (T) => { // every picture starts clean, and the last half second fades to felt green
    const q = X.canvas.width / W, [, scene] = scenes.findLast(([a]) => T >= a) || scenes[0]; X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = "#1a0830"; X.fillRect(0, 0, W, H); X.save(); scene(T); X.restore();
    const out = clamp((T - LEN + 0.5) / 0.45); if (out) { X.fillStyle = `rgba(16,66,48,${out})`; X.fillRect(0, 0, W, H); } };
}
