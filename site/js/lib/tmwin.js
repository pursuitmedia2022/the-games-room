// Lie Detector's winner's film, "The Professor's Turn" (Kevin's pick 2026-12-26; "music and fun... Doesnt need much of a premise"): the machine asks the Professor one
// question, he fibs, and the winner gets to jump on the lever. By the end the winner has the Professor's place on top of the machine.
// It is "Here Comes the Gunge" cut to 27 seconds (tools/sounds/proffilm.py). song(T) turns the film's time into the song's, and everything is timed by the song's
// beats and words, as in the intro film. It is drawn with the intro film's own laboratory and gunge (director's win, lib/tmfilm.js).
// TO CHANGE THE FILM: edit the scenes, then film the slow TVs' copy again (tools/truth-machine/film.mjs ... win).
import { castOf } from "./film.js";
import { GUNGE_FILM, director } from "./tmfilm.js";

const W = 1600, H = 900, B = .5355, IN = .53, LEN = 26.77, at = (n) => IN + n * B;
/** Which beats of the song are left out: [the last beat heard, the next one]. */
const CUTS = [[4, 8], [24, 28], [43, 47]];
const song = (T) => { for (const [a, b] of CUTS) { if (T < at(a) - 1e-6) break; T += (b - a) * B; } return T; };
/** best = the players who won. They get the lever. */
export const profFilm = (best) => ({ label: "The winner's film", song: "professorsturn", length: LEN, video: "/brand/truth-machine/film/win.mp4", busy: 18, load: GUNGE_FILM.load,
  make: async (ctx, players) => director(ctx, await castOf([...best, ...players.filter((p) => !best.includes(p))]), 0, (kit) => turn(kit, best.length || 1, !best.length)) });

const { sin, cos, abs, PI, floor, min, max, exp } = Math;
const clamp = (v, a = 0, b = 1) => max(a, min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); }, easeOut = (t) => 1 - (1 - clamp(t)) ** 3, easeIn = (t) => clamp(t) ** 3;
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; };
const noise = (n) => { const s = sin(n * 127.1 + 31.7) * 43758.5453; return s - floor(s); };

/** won = how many of the stars won. nameless: no names in it, for the slow TVs' copy. */
export function turn(K, won, nameless = false) {
  const { X, q, stars, PICS, camera, shake, flash, dim, word, chip, prof, shade, MOVES, dancer, wipe, splat, blobs, hat, pipe, pulse, lab, onScreen, print, disco, needle, GUNGE } = K;
  won = min(won, stars.length - 1); const champs = [...stars.keys()].slice(0, won), rest = [...stars.keys()].slice(won), n = rest.length, SMALL = [1, 1, .8, .66, .56, .5, .45, .4][won];
  const names = champs.map((i) => stars[i].name || "You"), one = won === 1 && !nameless, top = nameless ? "We have" : one ? names[0] : won === 2 ? names.join(" & ") : "The winners!", low = nameless ? "a winner!" : one ? (names[0] === "You" ? "win!" : "wins!") : won === 2 ? "win!" : "Hooray!";
  const beat = (S) => (S - IN) / B;

  /** Whoever won, side by side, dancing. */
  function heroes(x, y, d, S, move = "hop", { turn = 0, amp = .6, floor: ground = false } = {}) { const e = d * SMALL; X.save(); X.translate(x, y); if (turn) X.rotate(turn); champs.forEach((i, k) => dancer(i, (k - (won - 1) / 2) * e * 1.14, (d - e) / 2, e, S, move, { floor: ground, n: k, amp })); X.restore(); }
  /** The Professor, with gunge on his head from S = wet on. */
  function professor(x, y, d, S, move, { amp = .6, wet = 1e9, floor: ground = true, big = 1 } = {}) { const m = { dx: 0, ...MOVES[move](beat(S), 1) }, px = x + m.dx * d * amp, py = y + m.dy * d * amp; if (ground) shade(px, y + d * .5, d, .34); prof(px, py, d, { turn: m.turn * amp, sx: m.sx, sy: m.sy }); if (S > wet) { hat(px, py - d * .04, d * big, S - wet, m.turn * amp); for (let i = 0; i < 5; i++) { const p = (S * 1.3 + i * .23) % 1; X.fillStyle = "#7fdc4c"; X.beginPath(); X.ellipse(px + (i - 2) * d * .2, py + d * (.08 + p * p * .5), d * .026 * (1 - p * .4), d * .05, 0, 0, 7); X.fill(); } } }

  /* ---------- the set: the dance floor, a big nozzle over the middle, and the lever ---------- */
  const NOZ = 176, PX = 700, PY = 640, PD = 250; // the mouth of the nozzle, and where the Professor stands
  const metal = (x0, x1, a, b, c) => { const g = X.createLinearGradient(x0, 0, x1, 0); g.addColorStop(0, a); g.addColorStop(.35, b); g.addColorStop(1, c); return g; };
  function nozzle(bulge, wob = 0) {
    pipe(34, 34, bulge); const s = 1 + wob * .12; X.save(); X.translate(PX, 60); X.scale(s, 1);
    X.fillStyle = metal(-62, 62, "#7a3714", "#ffc391", "#5e270c"); X.beginPath(); X.moveTo(-54, 0); X.lineTo(54, 0); X.lineTo(54, 34); X.quadraticCurveTo(58, 72, 92, 104); X.lineTo(-92, 104); X.quadraticCurveTo(-58, 72, -54, 34); X.closePath(); X.fill();
    for (const [y, w] of [[6, 66], [98, 104]]) { X.fillStyle = metal(-w, w, "#8a4a14", "#ffe2a4", "#7a3a10"); X.beginPath(); X.roundRect(-w, y - 10, w * 2, 24, 12); X.fill(); }
    for (let i = 0; i < 5; i++) { X.fillStyle = "#6b3310"; X.beginPath(); X.arc(-80 + i * 40, 101, 5, 0, 7); X.fill(); X.fillStyle = "#fff0c4"; X.beginPath(); X.arc(-81.5 + i * 40, 99.5, 2, 0, 7); X.fill(); } X.restore();
  }
  /** Gunge out of the nozzle. y0 = its tail end, y1 = how far down it has got, w = how wide. */
  function torrent(S, y0, y1, w) {
    if (y1 - y0 < 8) return; const edge = (y, d) => PX + d * (w / 2) * (1 + .1 * sin(y * .022 - S * 26 + d) + .06 * sin(y * .05 - S * 40)); X.beginPath(); for (let y = y0; y <= y1; y += 12) X.lineTo(edge(y, -1), y); for (let y = y1; y >= y0; y -= 12) X.lineTo(edge(y, 1), y); X.closePath(); X.fillStyle = metal(PX - w / 2, PX + w / 2, "#4fae1a", "#c4ff86", "#4fae1a"); X.fill();
    X.save(); X.clip(); for (let i = 0; i < 14; i++) { const y = y0 + ((noise(i) * 900 + S * 1500) % 900), x = PX + (noise(i + 5) - .5) * w * .8; X.fillStyle = i % 2 ? "rgba(240,255,215,.6)" : "rgba(60,140,18,.4)"; X.beginPath(); X.ellipse(x, y, 5 + noise(i + 2) * 7, 30 + noise(i + 3) * 60, 0, 0, 7); X.fill(); } X.restore();
    X.fillStyle = "#a4f45a"; X.beginPath(); X.ellipse(PX, y1, w * .56, w * .2, 0, 0, 7); X.fill();
  }
  const pool = (S, w) => { if (w <= 0) return; const y = PY + PD * .5 + 10; for (const [o, c] of [[9, "#3d8f14"], [0, "#7fdc4c"]]) { X.fillStyle = c; X.beginPath(); for (let i = 0; i <= 60; i++) { const a = i / 60 * PI * 2, r = 1 + .08 * sin(a * 5 + S * 3) + .06 * sin(a * 3 - S * 2); X.lineTo(PX + cos(a) * w * r, y + o + sin(a) * w * .2 * r); } X.fill(); } for (let i = 0; i < 7; i++) { X.fillStyle = "rgba(240,255,215,.7)"; X.beginPath(); X.ellipse(PX + (noise(i) - .5) * w * 1.4, y + (noise(i + 4) - .5) * w * .22, 10 + noise(i) * 26, 4, 0, 0, 7); X.fill(); } };
  /** The lever: p = 0 up, 1 pulled right down. It gives back where its knob is. */
  const LX = 1240, LY = 716;
  function lever(p, S, ready) {
    const a = lerp(-.62, .95, p), L = 262, kx = LX + sin(a) * L, ky = LY - cos(a) * L; shade(LX, 846, 330, .4);
    X.fillStyle = metal(LX - 140, LX + 140, "#a86a1c", "#ffd98a", "#8a4f10"); X.beginPath(); X.roundRect(LX - 140, 770, 280, 74, 18); X.fill(); X.fillStyle = metal(LX - 112, LX + 112, "#c98f3a", "#ffe6a8", "#a8661c"); X.beginPath(); X.moveTo(LX - 118, 778); X.lineTo(LX - 88, 700); X.quadraticCurveTo(LX, 628, LX + 88, 700); X.lineTo(LX + 118, 778); X.closePath(); X.fill();
    X.strokeStyle = "#4a2606"; X.lineWidth = 20; X.lineCap = "round"; X.beginPath(); X.arc(LX, LY, 58, -PI / 2 - .85, -PI / 2 + 1.12); X.stroke();
    for (let i = 0; i < 5; i++) { const on = ready && (i + floor(beat(S) * 2)) % 2 === 0, x = LX - 100 + i * 50; X.fillStyle = on ? "#eaffc8" : "#5a9a34"; X.beginPath(); X.arc(x, 807, 12, 0, 7); X.fill(); if (on) { X.fillStyle = "rgba(170,255,110,.3)"; X.beginPath(); X.arc(x, 807, 26, 0, 7); X.fill(); } }
    X.save(); X.translate(LX, LY); X.rotate(a); X.fillStyle = metal(-13, 13, "#6a7480", "#ffffff", "#56606c"); X.beginPath(); X.roundRect(-13, -L, 26, L + 10, 12); X.fill(); X.restore(); X.fillStyle = metal(LX - 34, LX + 34, "#8a4f10", "#ffe6a8", "#8a4f10"); X.beginPath(); X.arc(LX, LY, 32, 0, 7); X.fill();
    const g = X.createRadialGradient(kx - 14, ky - 16, 4, kx, ky, 44); g.addColorStop(0, "#ffd0c4"); g.addColorStop(.35, "#f0444a"); g.addColorStop(1, "#8e0f1c"); X.fillStyle = g; X.beginPath(); X.arc(kx, ky, 42, 0, 7); X.fill(); return [kx, ky, a];
  }
  const SEATS = [[120, 770], [300, 800], [215, 610], [385, 640], [1500, 610], [1530, 800], [1005, 800]];
  const crowd = (S, move, { back = 0, wet = 1e9 } = {}) => rest.map((i, k) => [i, ...SEATS[(k * 3) % 7], k]).sort((a, b) => a[2] - b[2]).forEach(([i, x, y, k]) => { const d = y > 700 ? 160 : 132, xx = x + (x < PX ? -1 : 1) * back * 26; dancer(i, xx, y, d, S, move, { n: k }); if (S > wet) hat(xx, y - 6, d, S - wet - .04 * k); });

  /* ---------- the band starts, and up comes one last question ---------- */
  const line = (S, y = 775) => rest.forEach((i, k) => { const x = k < n / 2 ? 100 + k * 128 : 1500 - (n - 1 - k) * 150; dancer(i, x, y + (k % 2) * 34, 150, S, "hop", { n: k }); });
  function ask(T, S) {
    const z = ease(T / 4), down = ease((T - 2.2) / .55), q1 = T - at(4); X.save(); camera(800, lerp(400, 440, z), lerp(.9, .98, z)); lab(S, { on: floor(clamp((T - .1) / .8) * 23.99) });
    onScreen(() => { if (q1 < 0) { print("One more question...", 300, 64, "#9aff6a", clamp((T - .55) / .15)); return; } const s = ["Ever told a lie,", "Professor?"]; let c = floor(clamp(q1 / .95) * 26); print(s[0].slice(0, c), 252, 66, "#fff6dc"); c -= 16; if (c > 0) print(s[1].slice(0, c), 348, 84, "#9aff6a"); });
    line(S); if (down > 0) shade(690, 800, 200 * down, .3); const wob = down >= 1 ? sin(T * 34) * .02 : 0;
    prof(lerp(798, 690, down), lerp(74, 690, down) - sin(down * PI) * 150 - (down <= 0 ? abs(sin(beat(S) * PI)) * 26 : 0), lerp(124, 220, down), { turn: down > 0 && down < 1 ? down * PI * 2 : wob }); heroes(985, 712, 200, S, "hop", { floor: true, amp: .8 }); X.restore(); dim(.4 * (1 - clamp(T / .3)));
  }
  /* ---------- "You said it with a smile" ---------- */
  function never(T, S) {
    const t = S - 6.2, z = ease(t / 1.7), wink = 6.86; X.save(); camera(800, 450, lerp(1.02, 1.1, z)); X.save(); camera(700, 380, 1.45); lab(S, { needle: sin(S * 6) * .5, glow: .7 }); X.restore(); dim(.25); const b = beat(S); prof(620, 520 + abs(sin(b * PI)) * -26, 470, { turn: sin(b * PI / 2) * .1 }); heroes(1220, 640, 240, S, "twist", { amp: .3 });
    for (let i = 0; i < 3; i++) { const p = (S * 1.1 + i * .33) % 1; X.fillStyle = `rgba(150,220,255,${1 - p})`; X.beginPath(); X.ellipse(620 + [-215, 225, -190][i], 420 + p * 170, 11, 17, 0, 0, 7); X.fill(); } X.restore(); word("Never!", 1190, 330, 190, S, wink, { turn: -.05, slam: 1.8, wide: 640 });
  }
  /* ---------- "Now there's something green, and it's starting to flow" ---------- */
  function flow(T, S) {
    const t = S - at(16), z = ease(t / 4), up = ease((S - 11.7) / .55), plip = (S - 12.62) / .4; X.save(); camera(lerp(760, 800, z), 450, lerp(1.06, 1, z)); disco(S); pool(S, 0); crowd(S, S < 11.2 ? "side" : "hop", { back: ease((S - 11) / .3) }); professor(PX, PY, PD, S, S < 11.6 ? "twist" : "hop", { amp: S < 11.6 ? .5 : .12 }); nozzle(S < 9.3 ? -1 : lerp(1950, PX, ease((S - 9.3) / 3)), plip > 0 ? .4 * abs(sin(S * 20)) : 0);
    if (plip > 0 && plip < 1) { X.fillStyle = "#8aec44"; X.beginPath(); X.ellipse(PX, NOZ + plip * plip * 330, 13, 20, 0, 0, 7); X.fill(); }
    const [kx, ky] = lever(0, S, true); heroes(lerp(1000, kx, up), lerp(730, ky - 96, up) - sin(up * PI) * 150, 170, S, "hop", { floor: up <= 0, amp: up >= 1 ? .12 : .5 }); X.restore();
    word("Who gets", 370, 270, 100, S, at(17), { to: 11.7, wide: 520, turn: -.04 }); word("the lever?", 370, 385, 100, S, at(17.5), { to: 11.7, wide: 520, turn: -.04 }); word(nameless || won > 1 ? "The winner!" : names[0] === "You" ? "You do!" : `${names[0]}!`, 370, 330, 130, S, 11.75, { ink: "gold", wide: 540, turn: -.04 });
  }
  /* ---------- "Here comes the gunge... Gunge!" ---------- */
  const SHOUT = 18.76, SPLASHES = [at(35), at(36), at(37)], FULL = at(38.05);
  function pull(T, S) {
    const t = S - at(28), p = .12 * ease((S - 16.36) / .4) + .16 * ease((S - 16.98) / .4) + .72 * easeIn((S - 18.2) / .5), z = ease(t / 3); X.save(); shake(S - SHOUT, 28); camera(lerp(800, 830, z), 450, lerp(1, 1.05, z)); disco(S, { drip: 0 }); crowd(S, "wave", { back: 1 }); pool(S, max(0, S - SHOUT) * 700); professor(PX + sin(S * 60) * 4 * z, PY, PD, S, "hop", { amp: .1, wet: SHOUT + .06, big: 1.15 });
    if (S > SHOUT) torrent(S, NOZ, lerp(NOZ, PY - 80, clamp((S - SHOUT + .03) / .06)), 190); nozzle(-1, S > 17.5 ? sin(S * 50) * .6 : 0); const [kx, ky, a] = lever(p, S, true); heroes(kx, ky - 96, 170, S, "hop", { amp: .12, turn: a * .35 + .2 }); blobs(PX, 480, S - SHOUT, 30, 900, 5); X.restore();
    word("Here comes", 370, 270, 112, S, 16.36, { to: SHOUT, wide: 520, turn: -.04 }); word("the gunge", 370, 395, 118, S, 16.98, { to: SHOUT, ink: "goo", wide: 520, turn: -.04 }); if (S > SHOUT) word("Gunge!", 340, 340, 180, S, SHOUT, { ink: "goo", slam: 2.2, turn: -.06, wide: 500 }); flash(S - SHOUT, .25);
  }
  /* ---------- "Down, down, down it comes... Gunge!": the winner likes that lever ---------- */
  function again(T, S) {
    const last = max(...SPLASHES.filter((s) => S >= s), SPLASHES[0]), hit = S >= FULL ? S - FULL : S - last, k = SPLASHES.filter((s) => S >= s).length, p = 1 - .62 * sin(clamp(hit / .5) * PI) * (S < FULL ? 1 : 0); X.save(); [...SPLASHES, FULL].forEach((s) => shake(S - s, 16)); camera(lerp(830, 780, ease((S - at(35)) / .4)), 450, 1.05); disco(S); crowd(S, "hop"); pool(S, 180 + (S - at(35)) * 90); professor(PX, PY, PD, S, "twist", { amp: .3, wet: SHOUT, big: 1.15 + k * .1 });
    if (S >= FULL) torrent(S, NOZ, PY - 90, 330); else torrent(S, lerp(NOZ, 560, easeIn((hit - .12) / .3)), 560, 230); nozzle(-1, sin(S * 50) * .5); const [kx, ky, a] = lever(p, S, true); heroes(kx, ky - 96 - 40 * sin(clamp(hit / .5) * PI), 170, S, "hop", { amp: .1, turn: a * .35 }); blobs(PX, 480, hit, 22, 850, k * 9); X.restore();
    SPLASHES.forEach((s, i) => word("Again!", 345, [250, 350, 450][i], 150, S, s, { to: SPLASHES[i + 1] || FULL, ink: "goo", slam: 1.8, turn: [-.06, .04, -.05][i], wide: 470 })); GUNGE(S, FULL, { y: 400 }); flash(S - FULL, .2);
  }
  /* ---------- "You told a little fib, now you're wearing it, honey" ---------- */
  function wearing(T, S) {
    const t = S - 21.4; X.save(); camera(800, 450, 1.02 + .05 * ease(t / 2)); X.save(); camera(700, 380, 1.45); lab(S, { needle: .87, glow: 1 }); X.restore(); dim(.12); put(PICS.puddle, 330, 330, 620, 660); professor(620, 560, 400, S, "twist", { amp: .4, wet: 0, big: 1.2 }); heroes(1230, 660, 250, S, "hop", { floor: true, amp: .8 }); X.restore(); word("Suits you!", 1190, 330, 150, S, at(41), { ink: "gold", turn: -.05, wide: 660, slam: 1.7 });
  }
  const put = (img, ...a) => X.drawImage(img, ...a);
  /* ---------- the dance break: the winner has the Professor's place ---------- */
  function onTop(T, S, wet) {
    const t = S - at(47), z = ease(t / 3); X.save(); camera(800, lerp(350, 370, z), lerp(.88, .93, z)); lab(S, { needle: -.8, glow: 1.1 }); onScreen(() => { X.save(); const k = 1 + .05 * pulse(S); X.translate(798, 300); X.scale(k, k); X.translate(-798, -300); print(top, 256, 96, "#ffe08a"); print(low, 356, 92, "#9aff6a"); X.restore(); });
    heroes(798, 40, 220, S, "hop", { amp: .5 }); [...rest.slice(0, n >> 1), "prof", ...rest.slice(n >> 1)].forEach((i, k) => { const x = 800 + (k - n / 2) * min(212, 1500 / n), move = wet ? "hop" : S < at(50) ? "side" : "roll"; if (i === "prof") professor(x, 770, 178, S, move === "roll" ? "twist" : move, { wet: 0, big: 1.15, amp: .6 }); else { const m = { dx: 0, ...MOVES[move](beat(S), k) }; dancer(i, x, 775, 158, S, move, { n: k }); if (wet) hat(x + m.dx * 158, 770 + m.dy * 158, 158, .3, m.turn); } });
    for (let i = 0; i < 80; i++) { const v = 190 + noise(i + 4) * 200, tt = max(0, t) + .3, y = -160 + tt * v - noise(i) * 500, x = noise(i + 9) * 1800 - 100 + sin(tt * 3 + i) * 30; if (y > 900 || y < -160) continue; X.save(); X.translate(x, y); X.rotate(tt * 4 + i); X.scale(1, cos(tt * 7 + i)); X.fillStyle = ["#9aff6a", "#ffc04d", "#ff6fb5", "#70d2ff"][i % 4]; X.fillRect(-9, -6, 18, 12); X.restore(); } X.restore();
  }
  /* ---------- "Here comes the gunge... Gunge!": everybody else's turn ---------- */
  const END = 31.6, NAME = 32.12;
  function everyone(T, S) {
    const t = S - at(53.5), p = .3 * ease((S - 29.22) / .3) + .7 * easeIn((S - 31) / .5), hit = S - END; X.save(); shake(hit, 30); camera(800, 450, 1.02 + .03 * ease(t / 2)); disco(S, { drip: hit > 0 ? 1 : clamp((S - 30.7) / 1.4) * .45 }); crowd(S, "wave", { wet: END }); professor(PX, PY, PD * .9, S, "twist", { wet: 0, big: 1.2 }); nozzle(-1, sin(S * 50) * .5 * clamp((S - 30.4) / 1)); const [kx, ky, a] = lever(p, S, true); heroes(kx, ky - 96, 170, S, "hop", { amp: .12, turn: a * .35 + .2 }); X.restore();
    word("Here comes", 370, 270, 112, S, 29.22, { to: END, wide: 520, turn: -.04 }); word("the gunge", 370, 395, 118, S, 29.85, { to: END, ink: "goo", wide: 520, turn: -.04 }); GUNGE(S, END, { y: 400 }); flash(hit, .3, "200,255,150");
  }

  const SCENES = [[0, ask], [6.2, never], [7.88, (T, S) => needle(S)], [at(16), flow], [at(28), pull], [at(35), again], [21.4, wearing], [at(47), onTop], [at(53.5), everyone], [NAME, (T, S) => onTop(T, S, true)]];
  return (T) => {
    X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = "source-over"; const S = song(max(0, T)); X.save(); SCENES.findLast(([a]) => S >= a - 1e-6)[1](T, S); X.restore(); wipe(S, at(53.5)); wipe(S, NAME, .2);
  };
}
