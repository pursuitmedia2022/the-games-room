// Take Your Pick's intro film (Kevin 2026-12-25: "Lets do a video up for this one setting the scene for the game"): 32 seconds cut to the
// words of "Up, Up, Up", starring the chips of whoever is playing. lib/film.js plays it.
// Kevin on the first cut: "I dont think it so much needs to show how to play the game... setting a funny/fun premise of them competing to be the
// headline act". So: tonight's headliner is stuck in the loo, eight acts want the spot, and whoever gets it has the weather to deal with.
// The song runs at 132 beats a minute from .019 s in, so everything below lands on a beat, or on the word being sung.
// TO CHANGE THE FILM: edit the scenes, then film the slow TVs' copy again (tools/fest-climb/film.mjs).
import { castOf, svgPic } from "./film.js";
import { KINDS } from "./typ.js";
import { RUNGS } from "./fest.js";

const W = 1600, H = 900, B = 60 / 132, IN = .019; // laid out like the game's own stage, 1600 x 900
const GOLD = "#ffd23f", INK = "#3a0f4a", NIGHT = "#0c1236";
const FACE = "Shrikhand";
const DIR = "/brand/take-your-pick/", PICS = {}; let loading = null;
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n] = i; done(true); }; i.onerror = () => done(false); i.src = `${DIR}${n}.webp`; });
const logo = () => fetch("/brand/games/take-your-pick.svg").then((r) => r.text()).then((s) => svgPic(s, 1280, 720)).then((c) => { PICS.logo = c; return true; }).catch(() => false);

export const PICK_FILM = {
  label: "Take Your Pick intro film", song: "upupup", length: 32.3, video: DIR + "film/intro.mp4", busy: 20.5,
  /** Fetch everything the film needs, while people are still in the lobby. */
  load: () => (loading ||= Promise.all([...["field", "field-storm", "tower", "tower-storm", "pick", "film/sue", "film/loo", "film/drums", "film/mic"].map(pic), logo(),
    Promise.all([document.fonts?.load(`100px ${FACE}`)]).catch(() => null)])
    .then((l) => { const ok = l.slice(0, 10).every(Boolean); if (!ok) loading = null; return ok; })),
  make: async (ctx, players) => director(ctx, await castOf(players), Math.floor(Math.random() * Math.min(8, players.length))),
};

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };

/** draw(T) for one cast. winner = the star of the story, who gets the headline spot (always somebody who is playing). */
export function director(X, stars, winner) {
  const q = X.canvas.width / W;
  const rest = [...stars.keys()].filter((i) => i !== winner);

  /* ---------- the props ---------- */
  const put = (img, ...a) => X.drawImage(img, ...a);
  const camera = (x, y, zoom) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); };
  const shake = (t, much = 14) => { if (t >= 0 && t < .4) { const k = much * (1 - t / .4); X.translate(Math.sin(t * 95) * k, Math.cos(t * 80) * k); } };
  const hop = (T, high = 10, off = 0) => -Math.abs(Math.sin(((T - IN) / B + off) * Math.PI)) * high; // on the beat
  const wash = (colour, a) => { if (a > 0) { X.save(); X.globalAlpha = clamp(a); X.fillStyle = colour; X.fillRect(-W, -H, W * 3, H * 3); X.restore(); } };
  const flash = (t, len = .22, much = .95) => { if (t >= 0 && t < len) wash("#fff", much * (1 - t / len)); };
  /** One of the stars. x, y = the middle of the chip, d = how wide it is. */
  function chip(i, x, y, d, { sx = 1, sy = 1, turn = 0 } = {}) {
    X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); put(stars[i].chip, -d * .72, -d * .83, d * 1.44, d * 1.5); X.restore();
  }
  const shade = (x, y, w, a = .4) => { X.fillStyle = `rgba(24,4,36,${a})`; X.beginPath(); X.ellipse(x, y, w / 2, w * .1, 0, 0, 7); X.fill(); };
  /** Big outlined words that slam in at a moment. wide: shrink to fit. */
  function word(text, x, y, size, { fill = "#fff", edge = INK, at = 0, T, turn = 0, wide = 1440 } = {}) {
    const t = T - at; if (t < 0) return;
    const k = lerp(1.8, 1, spring(t / .2));
    X.save(); X.globalAlpha = clamp(t / .05); X.translate(x, y); X.rotate(turn); X.scale(k, k);
    X.font = `${size}px ${FACE}`; const len = X.measureText(text).width; if (len > wide) X.font = `${size = size * wide / len}px ${FACE}`;
    X.textAlign = "center"; X.textBaseline = "middle"; X.lineJoin = "round";
    X.strokeStyle = "rgba(20,4,34,.45)"; X.lineWidth = size * .2; X.strokeText(text, 0, size * .08);
    X.strokeStyle = edge; X.lineWidth = size * .17; X.strokeText(text, 0, 0); X.fillStyle = fill; X.fillText(text, 0, 0); X.restore();
  }
  function rays(x, y, T, colour = "#fff", a = .14) {
    X.save(); X.globalAlpha = a; X.fillStyle = colour; X.translate(x, y); X.rotate(T * .35);
    for (let k = 0; k < 14; k++) { X.rotate(Math.PI / 7); X.beginPath(); X.moveTo(0, 0); X.lineTo(1500, -130); X.lineTo(1500, 130); X.fill(); }
    X.restore();
  }
  function burst(a, b, T) { const g = X.createRadialGradient(800, 450, 60, 800, 450, 1000); g.addColorStop(0, a); g.addColorStop(1, b); X.fillStyle = g; X.fillRect(-60, -60, W + 120, H + 120); rays(800, 450, T * 1.6, "#fff", .15); }
  /** A guitar pick. */
  function pick(x, y, s, { turn = 0, sx = 1 } = {}) { X.save(); X.translate(x, y); X.rotate(turn); X.scale(sx, 1); put(PICS.pick, -s / 2, -s / 2, s, s); X.restore(); }
  /** A prop standing on y, h tall. */
  function prop(n, x, y, h, { turn = 0, sx = 1, sy = 1 } = {}) { const i = PICS["film/" + n], w = h * i.width / i.height; X.save(); X.translate(x, y); X.rotate(turn); X.scale(sx, sy); put(i, -w / 2, -h, w, h); X.restore(); }
  const splat = (t, x, y, colour, big = 1) => { if (t < 0 || t > .6) return; X.fillStyle = colour; for (let m = 0; m < 16; m++) { const g = Math.PI * (1 + m / 15); X.beginPath(); X.arc(x + Math.cos(g) * (40 + t * 420) * big, y + Math.sin(g) * (30 + t * 420) * big + t * t * 900 * big, 12 * big * (1 - t / .6), 0, 7); X.fill(); } };
  const field = (storm = 0) => { put(storm < 1 ? PICS.field : PICS["field-storm"], -260, -180, 2120, 1260); if (storm > 0 && storm < 1) { X.save(); X.globalAlpha = storm; put(PICS["field-storm"], -260, -180, 2120, 1260); X.restore(); } };
  function tower(storm = 0) { shade(1186, 776, 620, .5); put(storm < 1 ? PICS.tower : PICS["tower-storm"], 840, 90, 700, 700); if (storm > 0 && storm < 1) { X.save(); X.globalAlpha = storm; put(PICS["tower-storm"], 840, 90, 700, 700); X.restore(); } }
  function rain(T, a = 1) {
    if (a <= 0) return; X.save(); X.globalAlpha = a; X.strokeStyle = "rgba(213,228,255,.5)"; X.lineWidth = 2.4; X.beginPath();
    for (let i = 0; i < 130; i++) { const v = 1500 + noise(i) * 900, y = (noise(i + 200) * 1000 + T * v) % 1000 - 60, x = (noise(i + 400) * 1900 - y * .25 + 100) % 1800, l = 34 + noise(i + 9) * 40; X.moveTo(x, y); X.lineTo(x - l * .25, y + l); }
    X.stroke(); X.restore();
  }
  /** Lightning down to x, y. */
  function bolt(t, x, y, seed = 3, w = 12) {
    if (t < 0 || t > .5 || (t > .12 && t < .19)) return;
    X.save(); X.globalAlpha = clamp((.5 - t) / .3); X.lineJoin = X.lineCap = "round"; X.shadowColor = "#a9c4ff"; X.shadowBlur = 40 * q; X.strokeStyle = "#f4f8ff";
    const x0 = x + 190, pts = [...Array(10).keys()].map((n) => { const f = n / 9, k = n && n < 9 ? 1 : 0; return [lerp(x0, x, f) + (noise(seed + n) - .5) * 120 * k, lerp(-260, y, f)]; });
    X.lineWidth = w; X.beginPath(); pts.forEach((p, n) => (n ? X.lineTo(...p) : X.moveTo(...p))); X.stroke();
    X.lineWidth = w * .45; X.beginPath(); X.moveTo(...pts[4]); X.lineTo(pts[4][0] + 70, pts[4][1] + 60); X.lineTo(pts[4][0] + 82, pts[4][1] + 130); X.lineTo(pts[4][0] + 150, pts[4][1] + 200); X.stroke(); X.restore();
  }
  function heads(T, y = 850) { // the crowd, bobbing along at the front: only round chips, no bodies (Kevin 2026-12-25)
    X.fillStyle = "#1d0830"; X.fillRect(0, y + 8, W, 300);
    for (let i = 0; i < 25; i++) { const x = -20 + i * 68 + noise(i) * 26, r = 40 + noise(i + 40) * 12; X.beginPath(); X.arc(x, y + hop(T, 15, i % 2 ? .5 : 0), r, 0, 7); X.fill(); }
  }
  function confetti(t) {
    if (t < 0) return;
    for (let i = 0; i < 80; i++) {
      const y = t * (240 + noise(i) * 200) - noise(i + 7) * 600 - 60, x = noise(i + 3) * W + Math.sin(t * 3 + i) * 34; if (y < -40 || y > H + 30) continue;
      X.save(); X.translate(x, y); X.rotate(t * 4 + i); X.scale(1, Math.sin(t * 7 + i)); X.fillStyle = [...KINDS.map((k) => k.cloth), "#fff", GOLD][i % 7]; X.fillRect(-9, -6, 18, 12); X.restore();
    }
  }
  /* ---------- the scenes ---------- */
  // the headliner has a problem
  function loo(T) {
    const beat = (T - IN) / B, bang = T > .5 ? Math.max(0, 1 - (beat % 1) * 2.4) : 0;
    X.save(); camera(800, 470, lerp(1, 1.16, ease(T / 3.6))); field(); shade(800, 760, 420, .5);
    prop("loo", 800 + Math.sin(T * 60) * 9 * bang, 768 - bang * 14, 520, { turn: (Math.floor(beat) % 2 ? .06 : -.06) * bang }); X.restore();
    word("Tonight’s headliner…", 800, 92, 130, { at: .06, T, turn: -.02 });
    if (T > 1.84) word("is stuck in the loo.", 800, 812, 140, { at: 1.84, T, fill: GOLD, turn: .015 });
    word("HELP!", 1210, 380, 120, { at: 2.52, T, fill: "#9fe8ff", turn: .1 }); word("HELLO?", 380, 470, 100, { at: 2.98, T, fill: "#9fe8ff", turn: -.1 });
  }
  // Sue asks for a new one, and gets eight
  const RUSH = [[4.2, 210, 640], [4.58, 1390, 640], [5.0, 420, 780], [5.44, 1180, 780], [5.8, 160, 330], [5.97, 1440, 330], [6.14, 640, 830], [6.37, 960, 830]];
  function me(T) {
    const squash = ease((T - 5.4) / 1); X.save(); camera(800, 450, 1.08); field(); X.restore();
    X.save(); X.translate(800, 0); X.scale(1 - squash * .14, 1); prop("sue", 0, 800 + hop(T, 10), lerp(560, 590, squash)); X.restore();
    RUSH.forEach(([at, x, y], i) => { if (T < at) return; const u = spring((T - at) / .26), side = x < 800 ? -1 : 1, low = y > 750; chip(i, lerp(x + (low ? 0 : side * 420), x, u) - side * squash * 34, lerp(y + (low ? 460 : 60), y, u) + hop(T, 36, i * .37), 220, { turn: -side * .14 + Math.sin(T * 9 + i) * .08 }); });
    if (T < 5.4) word("We need a new one!", 800, 100, 130, { at: 3.68, T, turn: -.02 });
    else for (const [at, x, y, z, a] of [[5.44, 1130, 560, 120, .1], [5.8, 330, 170, 130, -.1], [5.97, 1260, 170, 130, .08], [6.14, 520, 620, 140, -.08], [6.37, 800, 120, 210, 0]]) word(at > 6.3 ? "ME!" : "Me!", x, y, z, { at, T, turn: a, fill: at > 6.3 ? GOLD : "#fff" });
  }
  // the auditions: a high note, a drum solo and a stage dive
  function note(T) {
    const t = T - 7.27, big = ease(t / .5); X.save(); shake(T - 7.73, 26); burst("#ff9a4d", "#a3276f", T); prop("mic", 560, 930, 760, { turn: -.12 - big * .1 });
    chip(rest[0], 850, 640, 370, { sx: 1 - big * .1, sy: 1 + big * .2, turn: -.1 + Math.sin(T * 70) * .03 * big }); word("LAAAAAA!", 800, 130, lerp(130, 215, big), { at: 7.29, T, fill: GOLD, turn: -.04 }); X.restore();
    if (T > 7.73) { X.save(); X.strokeStyle = "rgba(255,255,255,.95)"; X.lineWidth = 5; X.lineJoin = "round"; for (let i = 0; i < 13; i++) { const a = i / 13 * 6.283 + noise(i) * .3; X.beginPath(); X.moveTo(1180, 330); for (let k = 1; k < 7; k++) { const d = k * 190 * clamp((T - 7.73) / .09), e = a + (noise(i * 9 + k) - .5) * .34; X.lineTo(1180 + Math.cos(e) * d, 330 + Math.sin(e) * d); } X.stroke(); } X.lineWidth = 3; for (const d of [90, 210, 380]) { X.beginPath(); for (let i = 0; i <= 13; i++) { const a = i / 13 * 6.283, e = d * (.8 + noise(i % 13 + d) * .4); X.lineTo(1180 + Math.cos(a) * e, 330 + Math.sin(a) * e); } X.stroke(); } X.restore(); flash(T - 7.73, .12); }
  }
  function solo(T) {
    const t = T - 8.2, n = Math.floor(t / (B / 2)), u = (t / (B / 2)) % 1, at = [[610, 500], [990, 500], [430, 640], [1190, 640]], a = at[(n + 3) % 4], b = at[n % 4];
    X.save(); shake(u * B / 2, 12); burst("#7fd0ff", "#4a2a9a", T); prop("drums", 800, 860, 640, { sy: 1 - .06 * (1 - u), sx: 1 + .04 * (1 - u) });
    chip(rest[1], lerp(a[0], b[0], u), lerp(a[1], b[1], u) - 150 - Math.sin(u * Math.PI) * 170, 230, { turn: t * 13 });
    [["BOOM!", 300, 210, -.1], ["TISH!", 1290, 200, .1], ["BANG!", 330, 760, -.06], ["OUCH!", 1270, 760, .08]].forEach(([w, x, y, turn], i) => word(w, x, y, 150, { at: 8.2 + i * B / 2, T, turn, fill: i % 2 ? GOLD : "#fff" })); X.restore();
  }
  function dive(T) {
    const t = T - 9.11, u = clamp(t / .62), down = t > .62, part = ease((t - .2) / .28) * 250, x = lerp(150, 930, u), y = down ? 758 : lerp(330, 740, u * u) - Math.sin(u * Math.PI) * 210;
    X.save(); shake(t - .62, 24); X.save(); camera(800, 420, 1.12); field(); X.restore(); X.fillStyle = "#3a1238"; X.fillRect(-40, 380, 270, 600); X.fillStyle = "#c9824d"; X.fillRect(-40, 380, 290, 34);
    X.fillStyle = "#1d0830"; for (const row of [0, 1]) for (let i = 0; i < 24; i++) { const hx = 250 + i * 60 + row * 28, d = hx - 930, out = Math.abs(d) < 330 ? Math.sign(d || 1) * part * (1 - Math.abs(d) / 330) : 0, by = 800 + row * 60 + hop(T, down ? 0 : 16, i % 2 ? .5 : 0); if (Math.abs(hx + out - 930) < part * .78) continue; X.beginPath(); X.arc(hx + out, by, 42 + noise(i) * 10, 0, 7); X.fill(); X.fillRect(hx + out - 44, by, 88, 200); }
    chip(rest[2], x, down ? 790 : y, 250, { turn: down ? 0 : u * 5.4, sy: down ? lerp(.3, .42, spring((t - .62) / .25)) : 1, sx: down ? 1.4 : 1 }); splat(t - .62, 930, 820, "#7a4a8c", 1.6); X.restore();
    if (!down) word("Catch me!", 940, 130, 170, { at: 9.13, T, fill: GOLD, turn: -.04 }); else word("…Nobody?", 860, 300, 170, { at: 9.75, T, turn: .02 });
  }
  // so they settle it like grown-ups
  function fight(T) {
    const t = T - 10.24; X.save(); shake((T - IN) % B, 16); X.save(); camera(800, 400, 1.2); field(); X.restore(); shade(800, 800, 1000, .5);
    stars.forEach((_, i) => { const a = i * .785 + t * 2.6, r = 1 + .16 * Math.sin(T * 17 + i * 2); chip(i, 800 + Math.cos(a) * 450 * r, 500 + Math.sin(a) * 235 * r, 180, { turn: T * (i % 2 ? 8 : -7) + i }); });
    for (const [n, fill, k] of [[26, "#d9a58f", 1], [26, "#f7dcc3", .86]]) { X.fillStyle = fill; for (let i = 0; i < n; i++) { const a = i * 2.4 + T * 1.8, d = Math.sqrt((i + .5) / n), r = (96 + 34 * Math.sin(T * 13 + i * 1.7)) * k; X.beginPath(); X.arc(800 + Math.cos(a) * 370 * d * k, 510 + Math.sin(a) * 180 * d * k, r, 0, 7); X.fill(); } }
    for (let i = 0; i < 3; i++) { const k = Math.floor(T * 5 + i * .33) + i * 11, p = (T * 5 + i * .33) % 1, who = Math.floor(noise(k) * 8), a = noise(k + 3) * 6.283; chip(who, 800 + Math.cos(a) * 270, 510 + Math.sin(a) * 120, 210 * Math.sin(p * Math.PI), { turn: (noise(k + 5) - .5) * 2.4 }); }
    for (let i = 0; i < 7; i++) { const p = (t * 1.5 + noise(i)) % 1, a = noise(i + 20) * 6.283; pick(800 + Math.cos(a) * p * 900, 500 + Math.sin(a) * p * 560, 90, { turn: T * 9 + i }); }
    X.restore(); word("Eight acts.", 800, 110, 150, { at: 10.3, T, turn: -.02 }); word("One spot.", 800, 800, 170, { at: 11.15, T, fill: GOLD, turn: .02 });
  }
  function race(T) {
    const t = T - 12.04, k = ease((t - .62) / .95), go = T > 13.66;
    X.save(); camera(lerp(1130, 1060, k), lerp(690, 285, k), lerp(1.4, 1.75, k)); field(); tower();
    if (k > .3) { const g = X.createRadialGradient(975, 205, 8, 975, 205, 170); g.addColorStop(0, "rgba(255,222,110,.95)"); g.addColorStop(1, "rgba(255,200,60,0)"); X.save(); X.globalAlpha = .75 + .25 * Math.sin(T * 9); X.fillStyle = g; X.fillRect(800, 30, 350, 350); X.restore(); }
    stars.forEach((_, i) => { const x = 1130 + (i - 3.5) * 104; shade(x, 828, 90); chip(i, x, 778 + hop(T, 18, i % 2 ? .5 : 0), 84); }); X.restore();
    const u = spring(t / .26) * (1 - ease((t - .7) / .3)); if (u > 0) prop("sue", 330, lerp(1500, 900, u), 560, { turn: -.06 + Math.sin(T * 40) * .02 });
    if (t < .72) word("RIGHT!", 1000, 250, 260, { at: 12.08, T, turn: -.05 }); else word("First to the top…", 800, 700, 140, { at: 12.76, T, turn: -.02 }); if (go) word("gets the gig!", 800, 830, 130, { at: 13.66, T, fill: GOLD, turn: .01 });
  }
  const STEP = [[14.64, 1], [15.12, 2], [15.54, 3], [15.92, 4], [16.36, 5], [16.7, 6], [17.08, 7]]; // up, up, up, to, top, we, go
  const px = (l) => [RUNGS[l][0] - 40, RUNGS[l][1] - 30];
  // the climb, with manners
  function climb(T) {
    const cam = (l) => px(clamp(l, 0, 7))[1], done = STEP.filter(([a]) => T >= a), n = done.length, at = n ? done[n - 1][0] : 0, k = n ? ease((T - at) / .3) : 0, y = lerp(cam(n - 1), cam(n), k);
    X.save(); camera(1010, clamp(y + 40, 250, 620), 1.5); field(); tower();
    rest.forEach((i, r) => { // everybody in the way gets bumped off
      const l = r + 1, t = T - STEP[r][0] - .17, [x, y] = px(l), way = l % 2 ? -1 : 1; if (t > 1.2) return;
      if (t < 0) chip(i, x, y + hop(T, 8, r * .5), 66); else chip(i, x + way * t * 420, y - 520 * t + 1500 * t * t, 66 + t * 60, { turn: way * t * 14 });
    });
    { const [x0, y0] = px(Math.max(0, n - 1)), [x1, y1] = px(n), u = clamp((T - at) / .3); chip(winner, lerp(x0, x1, ease(u)), lerp(y0, y1, easeOut(u)) - (n ? Math.sin(u * Math.PI) * 60 : 0), 84, { turn: n ? Math.sin(u * Math.PI) * (n % 2 ? -.35 : .35) : 0 }); }
    X.restore();
    const SAY = [[14.64, "Sorry!"], [15.12, "’Scuse me!"], [15.54, "Coming through!"], [16.1, "Mind your hat!"], [16.7, "Not sorry!"]], [when, line] = SAY.findLast(([a]) => T >= a) || SAY[0], i = SAY.findIndex(([a]) => a === when);
    word(line, 360, [640, 520, 420, 300, 200][i], 130, { at: when, T, turn: i % 2 ? .04 : -.05, fill: i === 4 ? GOLD : "#fff", wide: 640 });
  }
  // top of the bill, until the weather turns
  const LAMPS = [996, 1059, 1121, 1244, 1310, 1374];
  function top(T) {
    const t = T - 18.16, dark = ease((T - 21.1) / .5), [x, y] = px(7);
    X.save(); shake(T - 21.84, 16); camera(1040, lerp(290, 250, ease(t / 3)), lerp(1.75, 2, ease(t / 3.4))); field(dark); tower(dark);
    if (dark < 1) { X.save(); X.globalCompositeOperation = "screen"; LAMPS.forEach((lx, i) => { const ly = 142, sway = Math.sin(T * 3.4 + i) * 160, g = X.createLinearGradient(0, ly, 0, 700); g.addColorStop(0, ["#7fe9ff", "#ffe08a", "#ff9ddb"][i % 3]); g.addColorStop(1, "#00000000"); X.globalAlpha = .4 * (1 - dark); X.fillStyle = g; X.beginPath(); X.moveTo(lx - 13, ly); X.lineTo(lx + 13, ly); X.lineTo(lerp(lx, 1000, .5) + sway + 90, 700); X.lineTo(lerp(lx, 1000, .5) + sway - 90, 700); X.fill(); }); X.restore(); }
    chip(winner, x, y - 8 + (dark ? 0 : hop(T, 34)), 96, { turn: dark ? -.14 * dark : Math.sin(T * 7) * .12 });
    X.restore(); if (!dark) confetti(t); heads(T, lerp(840, 1010, dark)); flash(t, .16); flash(T - 21.84, .3, .8);
    if (T < 21.1) { word("A new headliner!", 800, 720, 160, { at: 18.66, T, fill: GOLD, turn: -.03 }); } else word("Uh-oh.", 1150, 690, 170, { at: 21.38, T, turn: .03 });
  }
  function sue(T) {
    const t = T - 22.2, u = spring(t / .3); X.save(); camera(700, 430, 1.1); field(1); X.restore(); bolt(T - 22.75, 1330, 420, 11, 7); flash(T - 22.75, .2, .35);
    put(PICS["film/sue"], 80, lerp(960, 190, u) + hop(T, 14), 720, 720 * PICS["film/sue"].height / PICS["film/sue"].width); rain(T);
    word("Rain’s", 1170, 280, 170, { at: 22.3, T, turn: -.03 }); word("coming", 1170, 450, 170, { at: 22.76, T, turn: -.03 }); word("down!", 1170, 630, 190, { at: 23.2, T, fill: "#9fd0ff", turn: -.03 });
  }
  function flat(T) {
    const t = T - 23.66, s = T - 25.24, sq = s > 0 ? lerp(1, .5, spring(s / .22)) : 1 - .06 * clamp(t / 1.5), wide = s > 0 ? lerp(1, 1.34, spring(s / .22)) : 1, d = 440, base = 740;
    X.save(); shake(s, 20); X.save(); camera(900, 380, 1.5 + t * .05); field(1); X.restore(); X.fillStyle = "rgba(150,190,255,.35)"; X.beginPath(); X.ellipse(800, base + 6, lerp(200, 480, clamp(t / 1.8)), lerp(24, 54, clamp(t / 1.8)), 0, 0, 7); X.fill();
    chip(winner, 800, base - d / 2 * sq, d, { sx: wide, sy: sq, turn: s > 0 ? 0 : Math.sin(T * 14) * .03 });
    X.fillStyle = "#cfe2ff"; for (let i = 0; i < 16; i++) { const p = (noise(i) + T * 1.3) % 1, a = (i / 15 - .5) * 2; X.globalAlpha = 1 - p * .5; X.beginPath(); X.ellipse(800 + a * 250 * wide, base - d * sq * .9 + Math.abs(a) * 120 + p * 330 * sq, 7, 13, 0, 0, 7); X.fill(); } X.globalAlpha = 1;
    if (s > 0 && s < .5) { X.fillStyle = "#cfe2ff"; for (let i = 0; i < 18; i++) { const a = Math.PI * (1 + i / 17), r = 260 + s * 900; X.beginPath(); X.arc(800 + Math.cos(a) * r, base - 20 + Math.sin(a) * r * .5 + s * s * 900, 13 * (1 - s), 0, 7); X.fill(); } }
    X.restore(); rain(T);
    word("And my hair’s gone…", 800, 120, 120, { at: 23.9, T, turn: -.02 }); word("flat.", 800, 300, 190, { at: 25.24, T, fill: "#9fd0ff" });
  }
  // it's lonely at the top, and pointy
  function finale(T) {
    const zap = 28.66, z = T - zap, drop = T - 29.02, hit = 29.75, [lx, ly] = px(7), LX = 690, ROOF = 520, u = clamp(drop / (hit - 29.02)), inside = T > hit, bump = inside ? Math.max(0, 1 - (T - hit) / .5) : 0;
    const wide = ease((T - 26.34) / 1.3), fall = drop > 0 ? ease(drop / .5) : 0;
    X.save(); shake(z, 22); shake(T - hit, 24); camera(lerp(1000, 860, fall), lerp(lerp(290, 260, wide), 585, fall), lerp(lerp(1.55, 1.9, wide), 1.6, fall)); field(1); tower(1); shade(LX, 800, 250, .5);
    [6, 5, 4].forEach((l, m) => { const at = 26.78 + m * B, k = spring((T - at) / .25); if (T > at) chip(rest[m], px(l)[0], px(l)[1] + lerp(60, 0, clamp(k)) + hop(T, 10, m * .5), 66 * clamp(k, 0, 1.1), { turn: -.12 }); }); // here come the others
    if (!inside) { X.save(); if (z > 0 && drop < 0) { X.shadowColor = "#dfe9ff"; X.shadowBlur = 60 * q; } chip(winner, z > 0 && drop < 0 ? lx + Math.sin(T * 110) * 7 : lerp(lx, LX, u), z > 0 ? lerp(ly, ROOF, u * u) - Math.sin(u * Math.PI) * 90 : ly + hop(T, 22), 84, { turn: drop > 0 ? -drop * 14 : z > 0 ? Math.sin(T * 90) * .2 : Math.sin(T * 6) * .1 }); X.restore(); }
    const pop = spring((T - hit - .16) / .22); if (T > hit + .16) chip(winner, LX, ROOF + lerp(110, 4, pop), 96, { turn: -.12 + Math.sin(T * 9) * .05 }); // head out through the roof
    if (z > 0) prop("loo", LX + Math.sin(T * 70) * 9 * bump, 806, 330, { sy: 1 - .16 * bump, sx: 1 + .1 * bump, turn: Math.sin(T * 34) * .05 * bump }); splat(T - hit, LX, ROOF, "#f4f1ea", 1.1);
    bolt(z, lx, ly - 40, 5, 11); X.restore(); rain(T); flash(z, .3);
    if (z < 0) { if (T < 27.75) word("Nothing can stop me now!", 800, 780, 130, { at: 26.42, T, turn: -.02 }); } else if (T < 29.4) word("ZAP!", 1160, 640, 260, { at: zap, T, fill: GOLD, turn: -.06 }); else if (inside) word("Occupied!", 1080, 200, 190, { at: hit + .05, T, fill: "#9fe8ff", turn: -.04 });
  }
  function title(T) {
    const t = T - 30.4; X.save(); shake(t, 20); burst("#e0509a", "#4b1a78", T);
    for (let i = 0; i < 10; i++) { const p = (noise(i) + t * .35) % 1; pick(noise(i + 5) * W, lerp(-100, 1000, p), 100 + noise(i + 8) * 50, { turn: T * 1.6 + i, sx: Math.cos(T * 3 + i) }); }
    stars.forEach((_, i) => { const up = i % 2, u = spring((t - i * .025) / .26); chip(i, 130 + i * 191, (up ? lerp(-200, 128, u) : lerp(1100, 778, u)) + hop(T, 34, i * .5), 160, { turn: Math.sin(T * 7 + i) * .14 }); });
    const k = lerp(1.7, 1, spring(t / .24)) + .012 * Math.sin(T * 8), w = 1180 * k; put(PICS.logo, 800 - w / 2, 440 - w * .29, w, w * .5625); X.restore(); flash(t, .18);
  }

  const SCENES = [[0, loo], [3.62, me], [7.27, note], [8.2, solo], [9.11, dive], [10.24, fight], [12.04, race], [14.54, climb], [18.16, top], [22.2, sue], [23.66, flat], [26.34, finale], [30.4, title]];
  return (T) => { X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.fillStyle = NIGHT; X.fillRect(0, 0, W, H); SCENES.findLast(([a]) => T >= a - 1e-6)[1](T); };
}
