// Full House's music video (Kevin 2026-12-25: "Maybe a fun music video...."): all of "One Number Away", sung by Dotty and her girl group in the
// jukebox. Whoever is playing needs one more number, Sir Reginald is knocking the place down, and the last ball lands just in time. lib/film.js plays it.
// A beat is .4545 s, the first one at 0. The words of the song are in the notes beside each scene.
// Pictures: tools/full-house (film.py, filmpack.py) and the game's own hall, wrecking ball and bingo cage.
// TO CHANGE THE FILM: edit the scenes, then film the slow TVs' copy again (tools/full-house/film.mjs).
import { castOf } from "./film.js";
import { ballEl, cageReady } from "./ballcage.js";

const W = 1600, H = 900, B = .4545, at = (n) => n * B; // at(n) = when beat n falls
const FACE = "Yesteryear", TEXT = "Open Sans", PLUM = "#7a1240", TEAL = "#0f8f8c", GOLD = "#ffe08a", RED = "#ff4a3a", AMBER = "#ffa21f", MINT = "#1fc0b4";
const DIR = "/brand/full-house/", PICS = {}; let loading = null;
const pic = (n, src) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n] = i; done(true); }; i.onerror = () => done(false); i.src = src; });

export const BINGO_FILM = {
  label: "Full House music video", song: "onenumberaway", length: 26.4, video: DIR + "film/intro.mp4", busy: 18.4,
  /** Fetch everything the film needs, while people are still in the lobby. */
  load: () => (loading ||= Promise.all([...["hall0", "hall1", "hall2", "hall3", "hall4", "hall5", "wrecker", "bricks", "dotty", "diva2", "diva3", "reg", "stand", "back", "front", "crank"].map((n) => pic(n, `${DIR}${n}.webp`)),
    ...["diva1c", "diva2c", "diva3c", "diva1o", "diva2o", "diva3o", "rego", "duck1", "duck2", "cup", "mic", "floor"].map((n) => pic(n, `${DIR}film/${n}.webp`)),
    Promise.all([cageReady(), document.fonts?.load(`100px "${FACE}"`), document.fonts?.load(`800 40px "${TEXT}"`)]).then(() => true, () => true)])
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
const beat = (T) => T / B, mod = (a, n) => ((a % n) + n) % n;
const pulse = (T) => Math.max(0, 1 - mod(beat(T), 1) * 1.7); // 1 on the beat, dying away

// what the girls' mouths do: [from, to, one letter for each sound]. a = wide open, o = an ooh, c = lips together
const SUNG = [[.3, .42, "a"], [.56, .82, "o"], [.94, 1.32, "oa"], [1.46, 2.05, "aaa"], [2.38, 2.66, "o"], [2.76, 3.16, "oa"], [3.3, 3.92, "aaa"], [4.3, 4.48, "o"], [4.54, 4.82, "o"], [4.9, 5.02, "a"], [5.06, 5.24, "a"], [5.3, 5.86, "aca"], [5.96, 6.1, "a"], [6.18, 6.56, "a"], [6.64, 6.98, "a"], [7.06, 7.66, "aa"],
  [8.18, 8.36, "o"], [8.44, 8.78, "aa"], [8.88, 9.52, "oo"], [9.62, 9.78, "a"], [9.84, 9.92, "a"], [9.98, 10.26, "o"], [10.34, 10.58, "o"], [10.68, 11.14, "aa"], [11.6, 11.82, "o"], [11.88, 12, "o"], [12.06, 12.42, "oa"], [12.5, 13.12, "ao"], [13.2, 13.38, "o"], [13.46, 13.82, "o"], [13.9, 14.24, "o"], [14.32, 14.6, "aa"],
  [14.82, 14.98, "a"], [15.08, 15.38, "o"], [15.48, 15.86, "oa"], [16, 16.8, "aaaa"], [23.15, 23.4, "a"], [23.42, 24.1, "ooo"]];
const mouth = (T) => { const w = SUNG.find(([a, b]) => T >= a && T < b); if (!w) return "c"; const p = (T - w[0]) / (w[1] - w[0]) * w[2].length, k = w[2][Math.floor(p)]; return p % 1 > .84 && w[2].length > 1 ? "c" : k; };
const together = (T) => T < 4 || (T > 14.6 && T < 17) || T > 23; // all three sing the tune; the rest of the time the other two sing "ooh"

/** stars = eight chips (the players first). hero = the one who needs the seven. win: the winner's film (lib/fhwin.js) is given the hall, the girls and the rest, and returns its own draw(T). */
export function director(X, stars, hero, win = null) {
  const q = X.canvas.width / W, rest = [...stars.keys()].filter((i) => i !== hero), line = [...rest.slice(0, 3), hero, ...rest.slice(3)];
  const css = getComputedStyle(document.documentElement), ink = (c) => (c.startsWith("--") ? css.getPropertyValue(c).trim() || "#2f7de0" : c), balls = {}, ballPic = (n) => (balls[n] ||= ballEl(n));
  for (const n of [1, 3, 5, 7, 8, 11, 14, 16, 19, 20, 22, 23]) ballPic(n);
  const put = (img, ...a) => X.drawImage(img, ...a);
  const camera = (x, y, zoom, turn = 0) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); if (turn) X.rotate(turn); X.translate(-x, -y); };
  const shake = (t, much = 18) => { if (t >= 0 && t < .45) { const k = much * (1 - t / .45) ** 2; X.translate(Math.sin(t * 95) * k, Math.cos(t * 80) * k); } };
  const flash = (t, len = .3, c = "255,244,226") => { if (t >= 0 && t < len) { X.fillStyle = `rgba(${c},${.85 * (1 - t / len) ** 2})`; X.fillRect(0, 0, W, H); } };
  const dim = (a, c = "74,10,42") => { if (a > 0) { X.fillStyle = `rgba(${c},${a})`; X.fillRect(-W, -H, W * 3, H * 3); } };
  const roundBox = (x, y, w, h, r) => { X.beginPath(); X.roundRect(x, y, w, h, r); };

  /* ---------- words ---------- */
  function word(text, x, y, size, T, from, { to = 1e9, wide = 1400, turn = -.05, align = "center", slam = 1.45, c = "#fff" } = {}) {
    const t = T - from, out = clamp((to - T) / .1); if (t < 0 || out <= 0) return; const k = lerp(slam, 1, easeOut(t / .18)) * (1 + .03 * pulse(T));
    X.save(); X.globalAlpha = clamp(t / .06) * out; X.translate(x, y); X.rotate(turn); X.scale(k, k); X.font = `${size}px "${FACE}"`; X.textAlign = align; X.textBaseline = "alphabetic"; X.lineJoin = "round";
    const len = X.measureText(text).width; if (len > wide) X.scale(wide / len, wide / len); X.strokeStyle = X.fillStyle = PLUM; X.lineWidth = size * .13; X.strokeText(text, 0, size * .055); X.strokeText(text, 0, 0); X.fillStyle = c; X.fillText(text, 0, 0); X.restore();
  }

  /* ---------- everybody, and how they dance ---------- */
  const shade = (x, y, w, a = .34) => { X.fillStyle = `rgba(50,4,26,${a})`; X.beginPath(); X.ellipse(x, y, Math.max(1, w / 2), Math.max(1, w * .1), 0, 0, 7); X.fill(); };
  function chip(i, x, y, d, { turn = 0, sx = 1, sy = 1 } = {}) { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); put(stars[i].chip, -d * .72, -d * .83, d * 1.44, d * 1.5); X.restore(); }
  /** One of the girls or Sir Reginald: their pictures are 600 x 686 with a 275 wide chip at 300, 431. */
  function host(n, x, y, d, { turn = 0, sx = 1, sy = 1 } = {}) { const k = d / 275; X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx * k, sy * k); put(PICS[n], -300, -431); X.restore(); }
  const girl = (g, m) => (m === "a" ? ["dotty", "diva2", "diva3"][g] : `diva${g + 1}${m}`);
  /** One step of a dance: where somebody is off their spot, in their own widths. Everything lands on the beat. */
  const MOVES = {
    hop: (b, i) => { const p = b + (i % 2 ? .5 : 0), s = Math.abs(Math.sin(p * Math.PI)), low = Math.max(0, 1 - s * 4); return { dy: -s * .3, sx: 1 + low * .1, sy: 1 - low * .13, turn: Math.sin(p * Math.PI) * .08 }; },
    twist: (b, i) => { const s = Math.sin(b * Math.PI); return { dx: s * .14, dy: -Math.abs(Math.cos(b * Math.PI)) * .1, turn: s * (i % 2 ? -.32 : .32) }; },
    sway: (b) => { const s = Math.sin(b * Math.PI / 2); return { dx: s * .13, dy: -Math.abs(Math.cos(b * Math.PI)) * .07, turn: s * .16 }; }, // the girl group: all together
    side: (b) => { const n = Math.floor(b), p = ease((b - n) / .55), x = [0, 1, 2, 1]; return { dx: (lerp(x[mod(n, 4)], x[mod(n + 1, 4)], p) - 1) * .32, dy: -Math.sin(p * Math.PI) * .2, turn: Math.sin(p * Math.PI) * [1, 1, -1, -1][mod(n, 4)] * .22 }; },
    wave: (b, i) => { const s = Math.max(0, Math.sin((b / 2 - i / 8) * Math.PI * 2)); return { dy: -s * .6, turn: s * .2 * (i % 2 ? 1 : -1), sy: 1 + s * .06 }; },
    roll: (b) => { const n = Math.floor(b / 2), p = ease((b / 2 - n) / .62); return { dy: -Math.sin(p * Math.PI) * .34, turn: p * Math.PI * 2 * (n % 2 ? -1 : 1) }; },
    fear: (b, i) => ({ dx: Math.sin(b * 60 + i) * .02, dy: .02, sy: .93, sx: 1.05, turn: Math.sin(b * 43 + i) * .03 }),
  };
  const step = (move, T, n) => ({ dx: 0, dy: 0, turn: 0, sx: 1, sy: 1, ...MOVES[move](beat(T), n) });
  function dancer(i, x, y, d, T, move = "hop", { n = i, amp = 1, floor = true } = {}) { const m = step(move, T, n); if (floor) shade(x + m.dx * d * amp, y + d * .5, d * (1 + m.dy * .5)); chip(i, x + m.dx * d * amp, y + m.dy * d * amp + (1 - m.sy) * d * .5, d, { turn: m.turn * (move === "roll" ? 1 : amp), sx: m.sx, sy: m.sy }); }
  /** The girls. g = 0 Dotty, 1 and 2 the other two. */
  function singer(g, x, y, d, T, move = "sway", { amp = 1, floor = true, face } = {}) {
    const lead = mouth(T), m = face || (g === 0 || together(T) ? lead : lead === "c" ? "c" : mod(beat(T), 2) < 1.4 ? "o" : "c"), s = step(move, T, move === "sway" ? 0 : g), w = 1 + (m === "a" ? .02 : 0);
    if (floor) shade(x + s.dx * d * amp, y + d * .5, d * 1.05); host(girl(g, m), x + s.dx * d * amp, y + s.dy * d * amp + (1 - s.sy) * d * .5, d, { turn: s.turn * amp, sx: s.sx, sy: s.sy * w });
  }
  function mic(x, foot, h) { const g = PICS.mic, w = h * g.width / g.height; shade(x, foot, w * 1.5, .3); put(g, x - w / 2, foot - h, w, h); }
  const trio = (x, y, d, gap, T, move, o) => { singer(1, x - gap, y, d * .92, T, move, o); singer(2, x + gap, y, d * .92, T, move, o); singer(0, x, y + d * .08, d, T, move, o); };

  /* ---------- the jukebox hall ---------- */
  const LIGHTS = ["255,70,60", "255,180,50", "40,220,205", "255,110,190"];
  const hall = (n) => put(PICS["hall" + n], -200, -112.5, 2000, 1125);
  function beams(T, much = 1, y = -140) {
    if (much <= 0) return; X.save(); X.globalCompositeOperation = "screen"; const n = Math.floor(beat(T));
    for (let i = 0; i < 6; i++) { const x = 50 + i * 300, a = Math.sin(beat(T) * Math.PI / 2 + i * 1.3) * .42, c = LIGHTS[mod(i + n, 4)], L = 1300; X.save(); X.translate(x, y); X.rotate(a); const g = X.createLinearGradient(0, 0, 0, L); g.addColorStop(0, `rgba(${c},${(.34 + .2 * pulse(T)) * much})`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.beginPath(); X.moveTo(-12, 0); X.lineTo(-190, L); X.lineTo(190, L); X.lineTo(12, 0); X.fill(); X.restore(); }
    X.restore();
  }
  /** Three stripes of the jukebox's glass sweep across, hiding the cut at T = when. */
  function wipe(T, when, dir = 1) {
    const t = (T - when) / .3; if (t < -1 || t > 1) return; X.save(); if (dir < 0) { X.translate(W, 0); X.scale(-1, 1); }
    const mid = lerp(-1350, 2950, (t + 1) / 2); X.translate(mid, 450); X.rotate(.24); [["#e8261a", -930, 640], [AMBER, -310, 640], [MINT, 310, 640]].forEach(([c, x, w]) => { const g = X.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, c); g.addColorStop(.3, "#fff"); g.addColorStop(.36, c); g.addColorStop(1, c); X.fillStyle = c; X.fillRect(x, -900, w, 1800); X.globalAlpha = .45; X.fillStyle = g; X.fillRect(x, -900, w, 1800); X.globalAlpha = 1; X.fillStyle = "#eef3f8"; X.fillRect(x - 14, -900, 28, 1800); }); X.fillStyle = "#eef3f8"; X.fillRect(936, -900, 28, 1800); X.restore();
  }

  /* ---------- bingo ---------- */
  function ball(n, x, y, r, turn = 0, glow = 0) { X.save(); X.translate(x, y); if (glow > 0) { const g = X.createRadialGradient(0, 0, r * .8, 0, 0, r * 2.1); g.addColorStop(0, `rgba(255,232,150,${.85 * glow})`); g.addColorStop(1, "rgba(255,232,150,0)"); X.fillStyle = g; X.beginPath(); X.arc(0, 0, r * 2.1, 0, 7); X.fill(); } X.rotate(turn); put(ballPic(n), -r, -r, r * 2, r * 2); X.restore(); }
  /** The bingo cage, turning. x, y = the middle of its foot, h = how tall. seven = the ball everybody wants, up at the front. */
  function cage(x, y, h, T, { speed = 1, seven = 0 } = {}) {
    const k = h / 848; X.save(); X.translate(x - 440 * k, y - 820 * k); X.scale(k, k); shade(440, 812, 800, .3); put(PICS.stand, 0, 0); const a = T * 5 * speed, f = Math.floor(mod(a / (Math.PI / 12), 1) * 6); put(PICS.back, f * 539, 0, 539, 539, 149, 65, 539, 539);
    [1, 3, 5, 8, 11, 14, 16, 19, 20, 22, 23].forEach((n, i) => { const w = T * (3.1 + noise(i) * 2.4) * speed + i * 2.1, r = 60 + noise(i + 9) * 118; ball(n, 418 + Math.cos(w) * r, 345 + Math.sin(w * 1.13) * r * .8 + 36, 54, w * 1.4); });
    if (seven) ball(7, 418 + Math.sin(beat(T) * Math.PI / 2) * 70, 345 - Math.abs(Math.sin(beat(T) * Math.PI)) * 90 + 70, 66, Math.sin(T * 5) * .3, seven);
    put(PICS.front, f * 539, 0, 539, 539, 149, 65, 539, 539); put(PICS.crank, Math.floor(mod(a / (Math.PI * 2), 1) * 24) * 113, 0, 113, 222, 756, 224, 113, 222); X.restore();
  }
  const CARD = [2, 8, 13, 19, 3, 7, 15, 21, 5, 9, 17, 22, 6, 12, 18, 24], HEAD = [["#e0262f", "1–6"], ["#1f6fe5", "7–12"], ["#18a04a", "13–18"], ["#e98a15", "19–24"]], DAB = ink(stars[hero].color);
  /** The player's card, all but the seven. x, y = its middle, w = how wide. won = seconds since the seven landed. */
  function card(x, y, w, turn, T, won = -1) {
    const c = w * .218, gap = w * .02, pad = w * .034, hh = w * .1, h = pad * 2 + hh + 4 * c + 4 * gap; X.save(); X.translate(x, y); X.rotate(turn); X.shadowColor = "rgba(50,4,26,.5)"; X.shadowBlur = w * .06; X.shadowOffsetY = w * .03; X.fillStyle = "#fff6e6"; roundBox(-w / 2, -h / 2, w, h, w * .05); X.fill(); X.shadowColor = "transparent"; X.textAlign = "center"; X.textBaseline = "middle";
    for (let i = 0; i < 4; i++) { const a = -w / 2 + pad + i * (c + gap), b = -h / 2 + pad; X.fillStyle = HEAD[i][0]; roundBox(a, b, c, hh, w * .02); X.fill(); X.fillStyle = "#fff"; X.font = `800 ${w * .05}px "${TEXT}"`; X.fillText(HEAD[i][1], a + c / 2, b + hh * .54); }
    CARD.forEach((n, i) => { const a = -w / 2 + pad + (i % 4) * (c + gap), b = -h / 2 + pad + hh + gap + (i >> 2) * (c + gap), want = n === 7 && won < 0; X.fillStyle = won >= 0 ? "#ffe08a" : want ? `rgb(255,${lerp(224, 250, 1 - pulse(T))},${lerp(110, 230, 1 - pulse(T))})` : "#fff"; roundBox(a, b, c, c, w * .026); X.fill(); X.lineWidth = w * (want ? .014 : .005); X.strokeStyle = want ? "#e0246e" : "#e7cfae"; X.stroke();
      const on = n === 7 ? won >= 0 ? spring(won / .22) : 0 : 1; if (on > 0) { X.fillStyle = DAB; X.beginPath(); X.arc(a + c / 2, b + c / 2, c * .41 * on, 0, 7); X.fill(); } X.fillStyle = on ? "#fff" : "#2a1650"; X.font = `800 ${w * (want ? .115 + .02 * pulse(T) : .1)}px "${TEXT}"`; X.fillText(n, a + c / 2, b + c * .53); }); X.restore();
  }
  function confetti(T, from, n = 120) { const t = T - from; if (t < 0) return; for (let i = 0; i < n; i++) { const x = noise(i) * W + Math.sin(t * 3 + i) * 40, y = -60 - noise(i + 50) * 700 + t * (420 + noise(i + 90) * 420); if (y > H + 20) continue; X.save(); X.translate(x, y); X.rotate(t * (3 + noise(i) * 6) + i); X.scale(1, Math.cos(t * 9 + i)); X.fillStyle = [GOLD, "#fff", MINT, RED, "#ff8fbe"][i % 5]; X.fillRect(-9, -13, 18, 26); X.restore(); } }

  /* ---------- Sir Reginald ---------- */
  /** The wrecking ball with him on top. x, y = the middle of the ball. */
  function wreck(x, y, k, turn = 0, shock = false) { X.save(); X.translate(x, y); X.scale(k, k); X.rotate(turn); put(PICS.wrecker, -175, -533, 350, 700); host(shock ? "rego" : "reg", 0, -201, 128); X.restore(); }
  function bricks(cx, cy, t, n, much, seed = 0) {
    if (t < 0 || t > 1.9) return; for (let i = 0; i < n; i++) { const a = noise(i + seed) * 6.283, v = much * (.3 + noise(i + seed + 30)), s = 46 + noise(i + seed + 60) * 60, x = cx + Math.cos(a) * (70 + v * t), y = cy + Math.sin(a) * (70 + v * t) - 260 * t + 1500 * t * t / 2 * 1.2; if (y > H + 100) continue; X.save(); X.translate(x, y); X.rotate(a + t * (noise(i + seed + 9) - .5) * 18); const z = s * (1 + t * noise(i + seed + 70) * 1.2); put(PICS.bricks, (i % 4) * 160, 0, 160, 160, -z / 2, -z / 2, z, z); X.restore(); }
    for (let i = 0; i < 12; i++) { const a = noise(i + seed + 5) * 6.283, u = clamp(t / 1.3), r = 60 + 130 * u; X.fillStyle = `rgba(248,214,222,${.4 * (1 - u)})`; X.beginPath(); X.arc(cx + Math.cos(a) * (60 + 260 * u), cy + Math.sin(a) * (50 + 170 * u), r, 0, 7); X.fill(); }
  }
  const HOLE = [1180, 300];
  /** He swings in from outside and hits the wall at T = when. */
  function swing(T, when, { stay = 9, shock = false } = {}) {
    const t = T - when; if (t < -.5 || t > stay) return; if (t < 0) { const p = easeIn(1 + t / .5) * .7 + (1 + t / .5) * .3; wreck(lerp(1500, HOLE[0], p), lerp(-120, HOLE[1], p), lerp(.35, .95, p), lerp(-.5, 0, p)); return; }
    const w = Math.exp(-t * 2.2); wreck(HOLE[0] - Math.sin(t * 6) * 70 * w, HOLE[1] + Math.abs(Math.sin(t * 6)) * 30 * w, 1 + .14 * Math.exp(-t * 6), Math.sin(t * 6) * .16 * w + Math.sin(T * 2) * .03, shock);
  }
  function sign(x, y, k, turn) { X.save(); X.translate(x, y); X.rotate(turn); X.scale(k, k); X.strokeStyle = "#c9d2da"; X.lineWidth = 6; for (const d of [-1, 1]) { X.beginPath(); X.moveTo(d * 90, -120); X.lineTo(d * 40, -260); X.stroke(); } X.fillStyle = "#fff"; roundBox(-190, -128, 380, 256, 22); X.fill(); X.fillStyle = "#143a9a"; roundBox(-180, -118, 360, 236, 16); X.fill(); X.fillStyle = "#fff"; X.textAlign = "center"; X.textBaseline = "middle"; X.font = `800 104px "${TEXT}"`; X.fillText("P", 0, -52); X.font = `800 46px "${TEXT}"`; X.fillText("Car park", 0, 32); X.font = `700 30px "${TEXT}"`; X.fillText("Opens Monday", 0, 82); X.restore(); }

  /* ---------- the dance floor: a giant record. u, v = across and towards us, both -1 to 1 ---------- */
  const spot = (u, v) => { const k = 1 + v * .3; return [800 + u * 548 * k, 541 + v * (v < 0 ? 188 : 276), k]; };
  function floor(T) { put(PICS.floor, 0, 0, W, H); // the light runs round the grooves
    X.save(); X.globalCompositeOperation = "screen"; X.translate(800, 556); X.scale(1, .43); for (let i = 0; i < 4; i++) { const a = beat(T) * .4 + i * Math.PI / 2, g = X.createRadialGradient(0, 0, 175, 0, 0, 548); g.addColorStop(0, `rgba(${LIGHTS[i]},.0)`); g.addColorStop(.2, `rgba(${LIGHTS[i]},${.35 + .3 * pulse(T)})`); g.addColorStop(1, `rgba(${LIGHTS[i]},.12)`); X.fillStyle = g; X.beginPath(); X.moveTo(0, 0); X.arc(0, 0, 548, a, a + .42); X.fill(); } X.restore(); beams(T, .9, -80); }

  /* ---------- 0 to 2.3: "I'm one number away" ---------- */
  function open(T) {
    const z = ease(T / 2.4); X.save(); camera(lerp(744, 744, z), lerp(440, 455, z), lerp(1.02, 1.2, z)); hall(0); const on = clamp((T - .02) / .3); beams(T, on * .8);
    trio(744, 610, 190, 215, T); mic(826, 800, 176); mic(600, 788, 164); mic(1040, 788, 164); X.restore(); dim(.75 * (1 - on), "40,4,24");
    word("One number", 800, 190, 190, T, .52); word("away!", 800, 330, 190, T, 1.46, { c: GOLD });
  }
  /* ---------- 2.3 to 4.1: "one number away" ---------- */
  function need(T) {
    const t = T - at(5), z = ease(t / 1.8); X.save(); X.save(); camera(700, 420, 1.45); hall(0); X.restore(); dim(.42); beams(T, .5); camera(800, 450, lerp(1, 1.05, z)); card(1060, lerp(1300, 455, spring(t / .32)), 600, .05 + Math.sin(beat(T) * Math.PI) * .012, T);
    dancer(hero, 385, 640, 280, T, "hop", { n: 0, amp: .6 }); X.restore(); word("Just the seven", 400, 190, 128, T, 2.76, { wide: 680 }); word("to go!", 400, 300, 128, T, 3.3, { c: GOLD, wide: 680 });
  }
  /* ---------- 4.1 to 5.9: "Oh, call it out, baby" ---------- */
  function call(T) {
    const z = ease((T - at(9)) / 1.8); X.save(); camera(lerp(760, 730, z), 440, lerp(1.08, 1.14, z)); hall(0); beams(T, .7); cage(1010, 745, 560, T, { speed: 1.3 }); singer(0, 530, 525, 240, T, "twist", { amp: .7 }); mic(660, 745, 280);
    [rest[0], rest[1], rest[2], rest[3], rest[4]].forEach((i, k) => dancer(i, [190, 345, 715, 945, 1180][k], 738, 144, T, "hop", { n: k })); X.restore(); word("Call it out!", 800, 190, 190, T, 4.5, { wide: 1100 });
  }
  /* ---------- 5.9 to 8: "and make my day" ---------- */
  const HIT = 6.36;
  function villain(T) {
    const t = T - HIT, z = ease((T - 6.7) / 1.2); X.save(); shake(t, 30); camera(lerp(800, 860, z), lerp(450, 372, z), lerp(1, 1.14, z)); hall(t < 0 ? 0 : 2); bricks(...HOLE, t, 30, 640, 3); swing(T, HIT); if (T > 6.75) sign(1180, lerp(-300, 592, spring((T - 6.75) / .35)), .92, Math.sin(T * 3.2) * .06);
    [rest[0], rest[1], hero, rest[2]].forEach((i, k) => { const x = 190 + k * 190; dancer(i, x - 40 * easeOut(t / .3) * (t > 0), 650, 150, T, t < 0 ? "hop" : "fear", { n: k }); }); X.restore(); flash(t, .2);
    word("Uh oh!", 330, 250, 190, T, HIT + .1, { to: 7.0, c: GOLD }); word("He wants", 440, 230, 160, T, 7.02, { wide: 800 }); word("a car park!", 440, 370, 160, T, 7.3, { wide: 800, c: GOLD });
  }
  /* ---------- 8 to 9.6: "Two little ducks" ---------- */
  function ducks(T) {
    const t = T - at(18) + .18; X.save(); camera(800, 440, 1.1 + .02 * pulse(T)); put(PICS.floor, 0, 0, W, H); beams(T, .7, -80); singer(1, 300, 380, 150, T, "sway"); singer(2, 1300, 380, 150, T, "sway");
    [["duck1", 0, 300], ["duck2", .32, 260]].forEach(([n, lag, h], k) => { const x = lerp(-420, 1010 - k * 420, easeOut((t - lag * .6) / .75)) + t * 60, b = beat(T) * Math.PI, g = PICS[n], w = h * g.width / g.height, y = 700 + k * 10; shade(x, y, w * .85, .35); X.save(); X.translate(x, y - Math.abs(Math.sin(b + k)) * 26); X.rotate(Math.sin(b + k) * .13); put(g, -w / 2, -h, w, h); X.restore(); });
    const bx = lerp(-100, 1330, easeOut(t / .75)) + t * 60; shade(bx, 700, 150); ball(22, bx, 622, 82, (bx - 1360) / 82); X.restore(); word("Two little ducks", 800, 200, 176, T, 8.18, { wide: 1240 });
  }
  /* ---------- 9.6 to 11.4: "and a cup of tea" ---------- */
  const PLOP = 10.72;
  function tea(T) {
    const t = T - 9.6, s = T - PLOP, g = PICS.cup, w = 820, h = w * g.height / g.width, wob = Math.sin(beat(T) * Math.PI) * .03 + (s > 0 ? Math.sin(s * 22) * .06 * Math.exp(-s * 5) : 0); X.save(); shake(s, 10); X.save(); camera(744, 330, 1.35); hall(2); X.restore(); dim(.25); beams(T, .5);
    singer(0, 800, lerp(560, 330, easeOut(t / .4)), 270, T, "sway", { floor: false, amp: .8 }); const y = lerp(1500, 880, easeOut(t / .35)); X.save(); X.translate(800, y); X.rotate(wob); const drop = clamp((T - 10.2) / (PLOP - 10.2)); if (T > 10.2 && s < 0) ball(3, -20, lerp(-1000, -h * .72, easeIn(drop) * .5 + drop * .5), 88, T * 4); put(g, -w / 2, -h, w, h);
    if (s > 0) for (let i = 0; i < 22; i++) { const a = -Math.PI * (.12 + .76 * noise(i)), v = 380 + noise(i + 7) * 420, r = 8 + noise(i + 3) * 15, px = -20 + Math.cos(a) * v * s, py = -h * .84 + Math.sin(a) * v * s + 900 * s * s; if (s < .9 && py < 60) { X.fillStyle = "#b8641f"; X.beginPath(); X.arc(px, py, r * (1 - s * .5), 0, 7); X.fill(); X.fillStyle = "rgba(255,230,190,.7)"; X.beginPath(); X.arc(px - r * .3, py - r * .3, r * .28, 0, 7); X.fill(); } }
    X.restore(); word("Cup of tea", 800, 760, 200, T, 9.98, { c: GOLD }); X.restore();
  }
  /* ---------- 11.4 to 13.2: "Come on, lucky seven" ---------- */
  function lucky(T) {
    const t = T - at(25), z = ease(t / 1.8); X.save(); camera(lerp(790, 800, z), lerp(440, 420, z), lerp(1.02, 1.16, z), Math.sin(beat(T) * Math.PI / 2) * .015); X.save(); camera(700, 400, 1.3); hall(2); X.restore(); dim(.3); beams(T, .8); cage(815, 890, 800, T, { speed: 1.5, seven: .6 + .4 * pulse(T) });
    [[rest[0], 150], [rest[1], 330], [rest[2], 1300], [rest[3], 1480]].forEach(([i, x], n) => dancer(i, x, 700, 170, T, "hop", { n })); X.restore(); word("Lucky seven", 800, 215, 200, T, 12.04, { c: GOLD });
  }
  /* ---------- 13.2 to 14.5: "come home to me" ---------- */
  function home(T) {
    const t = T - at(29), hit = T - at(31); X.save(); shake(hit, 30); camera(800, 450, 1.02); hall(hit < 0 ? 2 : 3); beams(T, .5); bricks(...HOLE, hit, 30, 700, 21); swing(T, at(31)); line.forEach((i, k) => { const m = hit < 0 ? "wave" : "fear"; dancer(i, 130 + k * 186, 690, 158, T, m, { n: k }); }); X.restore(); flash(hit, .2);
    word("Come home", 560, 210, 176, T, 13.2, { wide: 900 }); word("to me!", 560, 350, 176, T, 13.86, { c: GOLD }); return t;
  }
  /* ---------- 14.5 to 16.8: "I'm one number away" ---------- */
  function close(T) {
    const t = T - at(32), z = ease(t / 2.3), hit = T - at(36); X.save(); shake(hit, 26); camera(744, lerp(500, 480, z), lerp(1.12, 1.24, z), lerp(-.03, .03, z)); hall(hit < 0 ? 3 : 4); beams(T, 1); bricks(1180, 300, hit, 26, 640, 44); if (hit > -.5) swing(T, at(36)); trio(744, 570, 300, 335, T, "sway"); X.restore(); flash(hit, .18);
    word("One number", 520, 800, 170, T, 15.04, { turn: -.04 }); word("away!", 1140, 790, 200, T, 16, { c: GOLD, turn: -.04 });
  }
  /* ---------- 16.8 to 22: the band. Everybody dances, and the walls keep coming down ---------- */
  function dance(T) {
    const b = beat(T) - 37, two = b > 9 ? 1 : 0, a0 = b * (two ? -.7 : .5); X.save(); camera(800, lerp(470, 452, ease(b / 2)), lerp(1.14, 1.05, ease(b / 2)), Math.sin(b * Math.PI / 4) * .012); floor(T); const all = line.map((i, k) => { const a = a0 + k * Math.PI / 4; return [i, Math.cos(a) * .8, Math.sin(a) * .8, k]; }), girls = [[0, 0, .16], [1, -.29, -.08], [2, .29, -.08]].map(([g, u, v]) => ["g" + g, u, v, g]);
    [...all, ...girls].sort((p, r) => p[2] - r[2]).forEach(([i, u, v, k]) => { const [x, y, s] = spot(u, v), d = (typeof i === "string" ? 168 : 160) * s; if (typeof i === "string") singer(+i[1], x, y - d * .5, d, T, "twist", { face: mod(b, 2) < 1 ? "o" : "a", amp: .7 }); else dancer(i, x, y - d * .5, d, T, two ? "wave" : b < 3 ? "hop" : "roll", { n: k }); }); X.restore();
    if (!two) { word("Fill your card", 800, 165, 170, T, at(37.5), { wide: 1100 }); flash(T - at(37), .16); } else word("Dance like it’s closing time", 800, 165, 140, T, at(46.2), { wide: 1300, c: GOLD });
  }
  function smash(T) {
    const hit = T - at(44); X.save(); shake(hit, 34); camera(800, 440, 1.03); hall(hit < 0 ? 4 : 5); bricks(...HOLE, hit, 36, 800, 70); bricks(480, 80, hit - .1, 16, 420, 99); swing(T, at(44)); line.forEach((i, k) => { const x = 130 + k * 186, duck = ease((T - at(43.2)) / .2); dancer(i, x, 690 + duck * 26, 158, T, hit < -.3 ? "hop" : "fear", { n: k }); }); X.restore(); flash(hit, .22);
    word("Before the walls", 560, 200, 150, T, at(43), { wide: 900 }); word("fall down!", 560, 330, 170, T, at(44), { c: GOLD, wide: 900 });
  }
  /* ---------- 22 to 23.2: the music stops. One ball is falling ---------- */
  const STOP = 22.05, BINGO = 23.18;
  function hush(T) {
    const t = T - STOP, p = clamp(t / (BINGO - STOP)); X.save(); camera(800, 450, lerp(1, 1.12, p)); X.save(); camera(744, 420, 1.2); hall(5); X.restore(); dim(.72, "30,4,26"); const g = X.createLinearGradient(0, -50, 0, 900); g.addColorStop(0, "rgba(255,240,200,.5)"); g.addColorStop(1, "rgba(255,240,200,.06)"); X.fillStyle = g; X.beginPath(); X.moveTo(700, -60); X.lineTo(320, 960); X.lineTo(1280, 960); X.lineTo(900, -60); X.fill();
    wreck(lerp(1600, 1390, p), lerp(120, 330, p), lerp(.8, 1.05, p), .16 + Math.sin(T * 30) * .006); const y = 560; card(800, 1000 + 20 * (1 - p), 620, 0, T); [[rest[0], 130], [hero, 330]].forEach(([i, x], k) => { const d = k ? 230 : 170; shade(x, 800, d); chip(i, x, 800 - d / 2, d, { turn: -.12 + Math.sin(T * 34 + k) * .02 }); }); ball(7, 760 + Math.sin(t * 5) * 14, lerp(-110, y, p * .55 + p * p * .45), 96, lerp(-2.2, 0, p), .7); X.restore();
  }
  /* ---------- 23.2 on: "Bingo!" ---------- */
  function bingo(T) {
    const t = T - BINGO; X.save(); shake(t, 26); camera(800, 450, 1.02 + .03 * pulse(T)); X.save(); camera(744, 420, 1.1); hall(5); X.restore(); dim(.22); beams(T, 1.1);
    card(1200, 520, 560, .05, T, t); const d = 300, y = 560 - Math.abs(Math.sin(t * 7)) * 120 * Math.exp(-t * .6); shade(400, 760, d); chip(hero, 400, y + 40, d, { turn: Math.sin(t * 12) * .16 }); X.restore(); word("Bingo!", 520, 330, 330, T, BINGO, { slam: 2.2, turn: -.07, wide: 860 }); confetti(T, BINGO); flash(t, .3);
  }
  const END = 24.42;
  function end(T) {
    const t = T - END; X.save(); camera(800, 450, 1.0); hall(5); beams(T, .9); wreck(1410, 262, .72, Math.sin(T * 2.2) * .1, true); line.forEach((i, k) => dancer(i, 130 + k * 186, 762, 150, T, "wave", { n: k })); [[1, 250], [0, 450], [2, 650]].forEach(([g, x]) => singer(g, x, g ? 545 : 560, g ? 165 : 185, T, "sway", { face: "a", floor: true })); X.restore();
    word("Full House", 700, 265, 290, T, END + .05, { slam: 1.6, wide: 1000 }); confetti(T, BINGO); flash(t, .16);
  }

  if (win) return win({ X, q, B, stars, PICS, ink, put, camera, shake, flash, dim, word, shade, chip, host, dancer, singer, mic, hall, beams, wipe, ball, confetti });
  const CUTS = [[0, open], [at(5), need], [at(9), call], [at(13), villain], [8.02, ducks], [9.6, tea], [at(25), lucky], [at(29), home], [at(32), close], [at(37), dance], [at(43) - .15, smash], [at(46), dance], [STOP, hush], [BINGO, bingo], [END, end]];
  const WIPES = [[at(9), 1], [8.02, 1], [at(25), -1], [at(37), 1]];
  return (T) => {
    X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = "source-over"; let s = CUTS[0][1]; for (const [from, fn] of CUTS) if (T >= from) s = fn;
    X.save(); s(T); X.restore(); WIPES.forEach(([w, d]) => wipe(T, w, d)); if (T > 26) dim(.6 * (T - 26) / .4, "40,4,24");
  };
}
