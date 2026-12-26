// Full House's intro film: 12 seconds and nobody talks (Kevin 2026-12-27: "For the rest you decide on what the premise should be"). A silent bingo hall, one number to go. Sir Reginald's
// wrecking ball comes through the wall, and nobody looks up from their card. lib/film.js plays it; the sound is tools/sounds/shortintros.py eyesdown. A beat is .4545 s, the first one at S.
// Pictures: tools/full-house (film.py, filmpack.py) and the game's own hall and wrecking ball. The winner's film (lib/fhwin.js) is drawn with the same hall.
// TO CHANGE THE FILM: edit the scenes, then film the TVs' copy again (tools/full-house/film.mjs).
import { castOf } from "./film.js";
import { ballEl, cageReady } from "./ballcage.js";

const W = 1600, H = 900, B = .4545;
const FACE = "Yesteryear", TEXT = "Open Sans", PLUM = "#7a1240", TEAL = "#0f8f8c", GOLD = "#ffe08a", RED = "#ff4a3a", AMBER = "#ffa21f", MINT = "#1fc0b4";
const DIR = "/brand/full-house/", PICS = {}; let loading = null;
const pic = (n, src) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n] = i; done(true); }; i.onerror = () => done(false); i.src = src; });

export const BINGO_FILM = {
  label: "Full House intro film", song: "eyesdown", length: 12.2, video: DIR + "film/intro.mp4", busy: 4.4,
  /** Fetch everything the film needs, while people are still in the lobby. */
  load: () => (loading ||= Promise.all([...["hall0", "hall1", "hall2", "hall3", "hall4", "hall5", "wrecker", "bricks", "dotty", "diva2", "diva3", "reg"].map((n) => pic(n, `${DIR}${n}.webp`)),
    ...["diva1c", "diva2c", "diva3c", "diva1o", "diva2o", "diva3o", "rego", "cup", "mic"].map((n) => pic(n, `${DIR}film/${n}.webp`)),
    Promise.all([cageReady(), document.fonts?.load(`100px "${FACE}"`), document.fonts?.load(`800 40px "${TEXT}"`)]).then(() => true, () => true)])
    .then((l) => { const ok = l.every(Boolean); if (!ok) loading = null; return ok; }, () => { loading = null; return false; })),
  make: async (ctx, players) => director(ctx, await castOf(players, ["shock", "flat"]), Math.floor(Math.random() * Math.max(1, Math.min(8, players.length)))),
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
  function chip(i, x, y, d, { turn = 0, sx = 1, sy = 1, mood } = {}) { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); put(stars[i][mood] || stars[i].chip, -d * .72, -d * .83, d * 1.44, d * 1.5); X.restore(); }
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
  if (win) return win({ X, q, B, stars, PICS, ink, put, camera, shake, flash, dim, word, shade, chip, host, dancer, singer, mic, hall, beams, wipe, ball, confetti });
  /* ---------- eyes down ---------- */
  const S = 3.3, HUSH = S + 8 * B, BINGO = HUSH + 1.36, END = BINGO + 1.24, LEN = BINGO_FILM.length, song = (T) => (T < HUSH ? T - S : T - HUSH + 48 * B); // the first two lines, then on to where the music stops for the last ball
  const HITS = [S, S + 3 * B, S + 6 * B], X8 = (k) => 116 + k * 195, HALLS = [0, 2, 3, 4];
  /** Everybody with their nose in their card. */
  function row(T, { up = 0, mood = "flat" } = {}) { line.forEach((i, k) => { const jolt = HITS.reduce((a, h) => a + (T > h ? Math.exp(-(T - h) * 9) * Math.abs(Math.sin((T - h) * 24)) * 34 : 0), 0), breathe = Math.sin(T * 2.4 + k) * 3; shade(X8(k), 742, 150); chip(i, X8(k), 668 - jolt + breathe - up * 26, 168, { mood, turn: (k % 2 ? .05 : -.05) * (1 - up), sy: lerp(.94, 1, up) }); card(X8(k), 838 - jolt * .4, 150, (k % 2 ? -.04 : .04), song(T)); }); }
  function quiet(T) { // you could hear a pencil drop
    const near = T > 1.35 && T < 2.3; X.save(); if (near) { X.save(); camera(700, 420, 1.45); hall(0); X.restore(); dim(.42); const t = T - 1.35; camera(800, 450, 1 + t * .04); card(1100, 470, 620, .04, T); shade(420, 760, 330); chip(hero, 420, 600 + Math.sin(T * 3) * 4, 360, { mood: T > 1.85 ? "shock" : "flat", turn: .1 }); }
    else { camera(800, lerp(520, 500, T / 3.3), 1.06 + T * .012); hall(0); row(T); swing(T, S); } X.restore();
  }
  function wrecked(T) { // "I'm one number away, I'm one number away": he tries again. And again
    const n = HITS.filter((h) => T >= h).length, h = HITS[n - 1], t = T - h, next = HITS[n]; X.save(); HITS.forEach((w) => shake(T - w, 32)); camera(800, 490, 1.05); hall(HALLS[n]); beams(song(T), .3); HITS.forEach((w, k) => bricks(...HOLE, T - w, 30, 700, 3 + k * 20)); if (n > 1) bricks(420, 90, T - HITS[1] - .1, 16, 420, 99);
    if (next && T > next - .5) swing(T, next); else swing(T, h, { shock: t > .45 }); row(T); [line[2], line[5]].forEach((i, k) => { if (T > S + .25) { const g = clamp((T - S - .25 - k * .3) / .25), x = X8(k ? 5 : 2) - 30; X.save(); X.translate(x, lerp(-200, 590, easeIn(g))); X.rotate(.4 + k); put(PICS.bricks, k * 160, 0, 160, 160, -36, -36, 72, 72); X.restore(); } }); X.restore(); flash(t, .16);
  }
  function hush(T) { // the last ball. Now they look up
    const p = clamp((T - HUSH) / (BINGO - HUSH)); X.save(); camera(800, 470, lerp(1.02, 1.1, p)); hall(5); dim(.6, "30,4,26"); const g = X.createLinearGradient(0, -50, 0, 900); g.addColorStop(0, "rgba(255,240,200,.5)"); g.addColorStop(1, "rgba(255,240,200,.06)"); X.fillStyle = g; X.beginPath(); X.moveTo(700, -60); X.lineTo(320, 960); X.lineTo(1280, 960); X.lineTo(900, -60); X.fill();
    wreck(1400, 250, .85, Math.sin(T * 2) * .05, true); row(T, { up: ease((T - HUSH - .15) / .2), mood: T > HUSH + .2 ? "shock" : "flat" }); ball(7, 800 + Math.sin(p * 7) * 14, lerp(-110, 500, p * .55 + p * p * .45), 92, lerp(-2.2, 0, p), .7); X.restore();
  }
  function bingo(T) { // "Bingo!"
    const t = T - BINGO, b = song(T); X.save(); shake(t, 26); camera(800, 450, 1.02 + .03 * pulse(b)); X.save(); camera(744, 420, 1.1); hall(5); X.restore(); dim(.22); beams(b, 1.1); card(1180, 500, 600, .05, T, t); const y = 560 - Math.abs(Math.sin(t * 7)) * 130; shade(430, 780, 330); chip(hero, 430, y + 40, 350, { turn: Math.sin(t * 12) * .16 }); X.restore(); confetti(T, BINGO); flash(t, .3);
  }
  function end(T) {
    const t = T - END, b = song(T); X.save(); camera(800, 450, 1.0); hall(5); beams(b, .9); wreck(1410, 262, .72, Math.sin(T * 2.2) * .1, true); line.forEach((i, k) => dancer(i, 130 + k * 186, 762, 150, b, "wave", { n: k })); [[1, 250], [0, 450], [2, 650]].forEach(([g, x]) => singer(g, x, g ? 545 : 560, g ? 165 : 185, b, "sway", { face: "a" })); X.restore();
    word("Full House", 700, 265, 290, T, END + .02, { slam: 1.6, wide: 1000 }); confetti(T, BINGO); flash(t, .16);
  }

  const CUTS = [[0, quiet], [S, wrecked], [HUSH, hush], [BINGO, bingo], [END, end]];
  return (T) => {
    X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = "source-over"; X.save(); CUTS.findLast(([from]) => T >= from)[1](T); X.restore();
    const out = clamp((T - LEN + .5) / .45); if (out) { X.fillStyle = `rgba(16,66,48,${out})`; X.fillRect(0, 0, W, H); }
  };
}
