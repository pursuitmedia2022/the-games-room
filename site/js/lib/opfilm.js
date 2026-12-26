// Sound Check's intro film: 11 seconds and nobody talks (Kevin 2026-12-27: "For the rest you decide on what the premise should be"). A night at the opera. Somebody in the choir hits one
// terrible note, the Phantom slowly turns to look, and down comes the chandelier. lib/film.js plays it; the sound is tools/sounds/shortintros.py onewrongnote. The beat is 126 a minute;
// WORDS holds the moment every word of the theme song is sung (from a transcript of the recording). The winner's film (lib/opwin.js) is drawn with the same opera house.
// TO CHANGE THE FILM: edit the scenes, then film the TVs' copy again (tools/sound-check-story/film.mjs).
import { shuffle } from "./util.js";
import { castOf } from "./film.js";
import { DESK_PICS, drawDeskLogo } from "./desklogo.js";

const W = 1600, H = 900, B = 60 / 126, IN = .441, FACE = "Cinzel Decorative", CREAM = "#fff1d6", GOLD = "#ffcf6e";
const DIR = "/brand/sound-check/", PICS = {}; let loading = null;
const S = 4.5, FROM = 41.36; // the song comes in at S, from FROM seconds into it
const NAMES = ["house", ...[0, 1, 2, 3, 4, 5, 6, 7].map((i) => "dark" + i), ...["front", "curtain", "lair", "chandelier", "phantom", "sing", "ooh"].map((n) => "film/" + n)];
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n.replace("film/", "")] = i; done(true); }; i.onerror = () => done(false); i.src = `${DIR}${n}.webp`; });

// the moving logo's pictures, in its own order
const desk = () => Promise.all(DESK_PICS.map((src) => new Promise((done) => { const i = new Image(); i.onload = () => done(i); i.onerror = () => done(null); i.src = src; }))).then((l) => { PICS.desk = l; return l.every(Boolean); });

export const OPERA_FILM = {
  label: "The Phantom’s Last Act intro film", song: "onewrongnote", length: 10.7, video: DIR + "film/intro.mp4", busy: S + 1,
  /** Fetch everything the film needs, while people are still in the lobby. */
  load: () => (loading ||= Promise.all([...NAMES.map(pic), desk(), document.fonts?.load(`900 80px "${FACE}"`).catch(() => null)])
    .then((l) => { const ok = l.slice(0, NAMES.length + 1).every(Boolean); if (!ok) loading = null; return ok; })),
  make: async (ctx, players) => director(ctx, await castOf(shuffle([...players]).slice(0, 8), ["shock", "flat"])),
};

/** The song, line by line: [when the line goes away, [word, sung at], ...] */
const WORDS = [
  [9.36, ["Forty", 7.62], ["years", 8.08], ["beneath", 8.38], ["this", 8.8], ["stage,", 9.02]],
  [11.5, ["I’ve", 9.38], ["waited", 9.54], ["in", 10.06], ["the", 10.24], ["gloom.", 10.4]],
  [13.62, ["Now", 11.7], ["here", 11.92], ["you", 12.18], ["come", 12.38], ["to", 12.62], ["play", 12.82], ["your", 13.1], ["songs", 13.32]],
  [16.6, ["inside", 13.64], ["my", 14.08], ["haunted", 14.32], ["room!", 15.28]],
  [20.6, ["Three", 18.08], ["small", 18.5], ["candles", 19.04], ["keep", 19.54], ["you", 19.78], ["safe,", 20]],
  [22.7, ["so", 20.72], ["answer,", 21], ["get", 21.46], ["it", 21.72], ["right!", 21.92]],
  [24.88, ["Get", 22.86], ["it", 23.08], ["wrong,", 23.28], ["I", 23.64], ["take", 23.82], ["a", 24.1], ["breath,", 24.22]],
  [27.2, ["and", 24.7], ["out", 24.92], ["goes", 25.74], ["your", 26.24], ["light!", 26.68]],
  [30.2, ["Out", 27.22], ["goes", 27.62], ["your", 28.14], ["light!", 28.58]],
  [32.14, ["Lose", 30.48], ["all", 30.76], ["three,", 30.94], ["and", 31.22], ["you’re", 31.44], ["a", 31.74], ["ghost,", 31.9]],
  [34.1, ["but", 32.16], ["ghosts", 32.36], ["can", 32.64], ["still", 32.82], ["play", 33.08], ["too!", 33.36]],
  [35.99, ["Creep", 34.24], ["up", 34.58], ["on", 34.82], ["your", 35.02], ["dearest", 35.26], ["friend", 35.72]],
  [37.19, ["and", 36], ["blow", 36.18], ["their", 36.46], ["candle...", 36.7]],
  [43.7, ["Last", 41.42], ["one", 41.7], ["burning", 41.92], ["takes", 42.38], ["the", 42.64], ["bow!", 42.86]],
];
const SUNG = [...WORDS.flatMap(([, ...l]) => l.map(([w, at]) => [at, w.length])), [37.2, 5], [43.7, 3], [43.78, 9], [44.28, 4], [44.54, 3], [44.72, 6], [45.26, 5], [45.74, 9]].sort((a, b) => a[0] - b[0]);
/** His mouth is a circle while he sings (Kevin 2026-12-26): 2 = wide on every word, 1 = small between words, 0 = the smile, once a line is over. */
const mouth = (T) => { const i = SUNG.findLastIndex(([at]) => T >= at - .03); if (i < 0) return 0; const [at, n] = SUNG[i], next = SUNG[i + 1]?.[0] ?? 99; return T < Math.min(at + .14 + n * .06, Math.max(at + .1, next - .07)) ? 2 : next - at < 1.1 || T < at + .5 ? 1 : 0; };

const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const sheet = (w, h) => { const c = document.createElement("canvas"); c.width = w; c.height = h; return [c, c.getContext("2d")]; };
const soft = (stops) => { const [c, g] = sheet(128, 128), r = g.createRadialGradient(64, 64, 2, 64, 64, 64); stops.forEach(([p, k]) => r.addColorStop(p, k)); g.fillStyle = r; g.fillRect(0, 0, 128, 128); return c; };

/** win: the winner's film (lib/opwin.js) is given the opera house, the Phantom and the rest, and returns its own draw(T). */
export function director(X, stars, win = null) {
  const warm = soft([[0, "rgba(255,214,140,.95)"], [.25, "rgba(255,170,70,.45)"], [1, "rgba(255,120,30,0)"]]), cold = soft([[0, "rgba(190,230,255,.8)"], [.4, "rgba(120,180,255,.35)"], [1, "rgba(90,140,255,0)"]]), mist = soft([[0, "rgba(190,215,235,.5)"], [1, "rgba(160,190,220,0)"]]);
  // everyone's ghost, made once: the same chip gone pale and blue
  const ghosts = stars.map((s) => { const [c, g] = sheet(720, 750); g.drawImage(s.chip, 0, 0); g.globalCompositeOperation = "saturation"; g.fillStyle = "#808080"; g.fillRect(0, 0, 720, 750); g.globalCompositeOperation = "soft-light"; g.fillStyle = "#a8d4ff"; g.fillRect(0, 0, 720, 750); g.globalCompositeOperation = "screen"; g.fillStyle = "#1c3c66"; g.fillRect(0, 0, 720, 750); g.globalCompositeOperation = "destination-in"; g.drawImage(s.chip, 0, 0); return c; });

  /* ---------- the props ---------- */
  const beat = (T) => (T - IN) / B;
  const hop = (T, high = 10, off = 0) => -Math.abs(Math.sin((beat(T) + off) * Math.PI)) * high; // on the beat
  const sway = (T, much = .06) => Math.sin(beat(T) * Math.PI / 2) * much;
  const camera = (x, y, zoom) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); };
  const shake = (t, much = 14) => { if (t >= 0 && t < .4) { const k = much * (1 - t / .4); X.translate(Math.sin(t * 95) * k, Math.cos(t * 80) * k); } };
  const at = (img, x, y, w, h, a = 1) => { if (a <= 0) return; X.save(); X.globalAlpha *= clamp(a); X.drawImage(img, x - w / 2, y - h / 2, w, h); X.restore(); };
  const lightUp = (img, x, y, w, h, a = 1) => { if (a <= 0) return; X.save(); X.globalCompositeOperation = "screen"; at(img, x, y, w, h, a); X.restore(); };
  const dim = (a, c = "22,6,20") => { if (a > 0) { X.fillStyle = `rgba(${c},${a})`; X.fillRect(-W, -H, W * 3, H * 3); } };
  /** One of the stars. x, y = the middle of the chip, d = how wide it is. ghost 0 to 1 = how much of a ghost they are. */
  function chip(i, x, y, d, { sx = 1, sy = 1, turn = 0, ghost = 0, a = 1, mood } = {}) {
    if (ghost > 0) lightUp(cold, x, y, d * 2.1, d * 2.1, ghost * .55 * a);
    X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy);
    const box = [-d * .72, -d * .83, d * 1.44, d * 1.5];
    if (ghost < 1) { X.globalAlpha = a * (1 - ghost); X.drawImage(stars[i][mood] || stars[i].chip, ...box); }
    if (ghost > 0) { X.globalAlpha = a * ghost * .82; X.drawImage(ghosts[i], ...box); }
    X.restore();
  }
  /** The Phantom, d = how wide his chip is. */
  function phantom(T, x, y, d, { turn = 0, sx = 1, sy = 1, open = mouth(T), a = 1 } = {}) {
    const k = d / 547; X.save(); X.globalAlpha *= a; X.translate(x, y + d / 2); X.rotate(turn); X.scale(k * sx, k * sy); X.drawImage([PICS.phantom, PICS.ooh, PICS.sing][+open], -330, -823.5, 660, 850); X.restore();
  }
  const shade = (x, y, w, a = .45) => { X.fillStyle = `rgba(10,2,10,${a})`; X.beginPath(); X.ellipse(x, y, w / 2, w * .09, 0, 0, 7); X.fill(); };
  /** A flame standing on x, y. lit and out are moments; lean = the wind on it; big = a flare. */
  function flame(T, x, y, s, { lit = -9, out = 999, lean = 0, big = 0, n = 0 } = {}) {
    if (T < lit) return;
    if (T >= out) { // a curl of smoke
      const t = T - out; if (t > 1.8) return;
      for (let k = 0; k < 7; k++) { const p = t * .9 - k * .09; if (p > 0) at(mist, x + Math.sin(p * 7 + n) * s * .35 * p, y - p * s * 3.4, s * (.4 + p * 1.1), s * (.4 + p * 1.1), (1 - t / 1.8) * .7); }
      return;
    }
    const up = spring((T - lit) / .25) * (1 + big * .55), wob = Math.sin(T * 11 + n * 2.3) * .06 + Math.sin(T * 17.3 + n) * .04;
    lightUp(warm, x, y - s * .5, s * 5.4 * up, s * 5.4 * up, .75 + wob);
    X.save(); X.translate(x, y); X.transform(1, 0, lean + wob, 1, 0, 0); X.scale(s * up, s * up * (1 + wob));
    for (const [c, k] of [["#ff9a2c", 1], ["#ffd45e", .74], ["#fff8dc", .44]]) { X.fillStyle = c; X.beginPath(); X.moveTo(0, .04); X.bezierCurveTo(-.42 * k, -.06, -.3 * k, -.6 * k, 0, -1.25 * k); X.bezierCurveTo(.3 * k, -.6 * k, .42 * k, -.06, 0, .04); X.fill(); }
    X.restore();
  }
  // Set one letter at a time: left to itself this font ties "oo" and "The" together, which is hard to read from the sofa.
  const wide = (text) => [...text].reduce((n, c) => n + X.measureText(c).width, 0);
  const letters = (how, text, x, y) => { for (const c of text) { X[how](c, x, y); x += X.measureText(c).width; } };
  const engrave = (text, x, y, size, { fill, align = "center", edge = "#2a0610", w = .14 } = {}) => {
    X.font = `900 ${size}px "${FACE}"`; X.textAlign = "left"; X.textBaseline = "middle"; X.lineJoin = "round"; X.lineWidth = size * w; if (align === "center") x -= wide(text) / 2;
    X.strokeStyle = "rgba(20,2,8,.5)"; letters("strokeText", text, x, y + size * .07); X.strokeStyle = edge; letters("strokeText", text, x, y); X.fillStyle = fill; letters("fillText", text, x, y);
  };
  const gilt = (y, size) => { const g = X.createLinearGradient(0, y - size * .5, 0, y + size * .5); g.addColorStop(0, "#fff6d4"); g.addColorStop(.48, "#ffcb62"); g.addColorStop(.54, "#d98a24"); g.addColorStop(1, "#ffdf92"); return g; };
  /** Gold words that land at a moment. */
  function title(text, x, y, size, from, T, to = 999) {
    const t = T - from; if (t < 0 || T > to + .3) return;
    const k = lerp(1.35, 1, spring(t / .32)); X.save(); X.globalAlpha = clamp(t / .12) * clamp((to + .3 - T) / .3); X.translate(x, y); X.scale(k, k); engrave(text, 0, 0, size, { fill: gilt(0, size) }); X.restore();
  }
  /** The game's own moving logo, w wide. It lands with the band, jumps to the beat, and goes when the curtain does. */
  function logo(x, y, w, from, T, to) {
    const t = T - from, a = clamp(t / .12) * clamp((to + .3 - T) / .3); if (t < 0 || T > to + .3) return;
    lightUp(warm, x, y, w * 1.18, w * .62, .3 * clamp(t / .3) * clamp((to + .3 - T) / .3)); drawDeskLogo(X, PICS.desk, x, y, w * lerp(1.25, 1, spring(t / .36)), beat(song(T)), a);
  }
  /** The words, the way an opera house shows them: each one turns gold as he sings it. */
  function surtitles(T, y = 797) {
    const l = WORDS.find(([to, ...w]) => T >= w[0][1] - .12 && T < to); if (!l) return;
    const w = l.slice(1), text = w.map(([s]) => s).join(" "); let size = 50; X.font = `900 ${size}px "${FACE}"`; const len = wide(text); if (len > 1060) X.font = `900 ${size = size * 1060 / len}px "${FACE}"`;
    const gap = X.measureText(" ").width, all = wide(text), a = Math.min(clamp((T - w[0][1] + .12) / .12), clamp((l[0] - T) / .1));
    X.save(); X.globalAlpha = a; const g = X.createLinearGradient(0, y - 95, 0, y + 75); g.addColorStop(0, "rgba(24,4,14,0)"); g.addColorStop(.5, "rgba(24,4,14,.62)"); g.addColorStop(1, "rgba(24,4,14,0)"); X.fillStyle = g; X.fillRect(0, y - 95, W, 170);
    let x = W / 2 - all / 2; for (const [s, from] of w) { const len = wide(s), on = T >= from - .02, up = on ? -9 * Math.sin(clamp((T - from) / .26) * Math.PI) : 0; engrave(s, x, y + up, size, { align: "left", fill: on ? GOLD : CREAM }); x += len + gap; X.font = `900 ${size}px "${FACE}"`; }
    X.restore();
  }
  /* ---------- the stage ---------- */
  function drapes(open) { // the curtain, 0 = closed, 1 = pulled back
    const w = lerp(660, 60, open), top = 20, h = 860;
    for (const d of [-1, 1]) { X.save(); X.translate(W / 2 + d * 650, 0); X.scale(-d, 1); X.drawImage(PICS.curtain, 0, top, w, h); X.restore(); }
  }
  /** A scene on the stage: what's painted at the back, then the acting, then the curtain and the gold frame in front of it all. */
  function stage(T, back, open, act, { zoom = 1, x = 800, y = 450, over } = {}) {
    if (open > 0) { X.save(); camera(W / 2, H / 2, 1 + (zoom - 1) * .6); X.drawImage(PICS[back], 20, 12, 1560, 877); X.restore(); X.save(); camera(x, y, zoom); act?.(); X.restore(); }
    drapes(open); over?.();
    X.drawImage(PICS.front, 0, 0, W, H);
    for (let i = 0; i < 12; i++) lightUp(warm, W / 2 + (i - 5.5) * 122, 880, 190, 150, .4 + .12 * Math.sin(T * 5 + i * 2));
  }
  function spot(x, y, r, a = 1) { // a pool of light on whatever is behind
    const g = X.createRadialGradient(x, y, r * .72, x, y, r * 1.05); g.addColorStop(0, "rgba(28,4,16,0)"); g.addColorStop(1, `rgba(28,4,16,${.72 * a})`); X.fillStyle = g; X.fillRect(0, 0, W, H); lightUp(warm, x, y, r * 2.6, r * 2.6, .28 * a);
  }
  function fog(T, y, a = 1) { for (let i = 0; i < 11; i++) { const x = ((i * 190 + T * (26 + noise(i) * 30)) % 2100) - 250; at(mist, x, y + noise(i + 9) * 50, 520, 150, a * (.45 + noise(i + 4) * .3)); } }

  if (win) return win({ X, stars, PICS, warm, mouth, hop, sway, camera, shake, lightUp, dim, chip, phantom, shade, flame, title, surtitles, stage, spot, fog });
  /* ---------- one wrong note ---------- */
  const song = (T) => T - S + FROM, NOTE = 1.95, HUSH = 2.62, TITLE = S + 2.38, LEN = OPERA_FILM.length;
  const CHOIR = [[1, 330, 470], [2, 565, 440], [3, 1035, 440], [4, 1270, 470], [5, 260, 640], [6, 480, 640], [7, 1330, 640]], BAD = [1110, 640]; // star 0 is the one with the voice
  function phantomAt(T) { // floating along at the front, until he isn't
    const hear = T > NOTE + .1, turn = ease((T - HUSH - .25) / .95); return { x: 800 + (hear ? 0 : Math.sin(T * 2.2) * 26) + turn * 60, y: 610 + (hear ? 0 : Math.sin(T * 4.4) * 9), d: 250 + turn * 30, turn: hear ? .24 * turn : Math.sin(T * 2.2) * .1, sx: hear && turn < 1 ? 1 - .22 * Math.sin(turn * Math.PI) : 1 };
  }
  function choir(T) {
    const n = T - NOTE, bad = n > 0 && T < HUSH, still = T >= HUSH, look = ease((T - HUSH) / .35), near = ease((T - HUSH - .2) / 1.1);
    stage(T, "lair", ease(T / .5), () => {
      lightUp(warm, 800, 420, 1500, 900, .4 * (1 - near * .6)); CHOIR.slice(0, 4).concat([[0, ...BAD]], CHOIR.slice(4)).forEach(([i, x, y]) => {
        const sing = !n || n < 0, open = Math.sin(T * 5.2 + (y > 500 ? 1.6 : 0)) > 0, d = y > 500 ? 178 : 158, jit = bad && i ? Math.sin(T * 70 + i) * 3 : 0;
        if (!i) { const big = bad ? spring(n / .16) : 0, small = still ? spring((T - HUSH) / .2) * (.12 + near * .1) : 0; shade(x, 742, d); chip(0, x + (bad ? Math.sin(T * 80) * 6 : still ? Math.sin(T * 46) * 2.4 * near : 0), y + small * 90, d * (1 + big * .34 - small), { mood: sing ? (open ? "shock" : "chip") : bad ? "shock" : "flat", turn: bad ? -.12 + Math.sin(T * 60) * .05 : still ? -.08 : Math.sin(T * 2.6) * .05, sy: 1 + big * .1 }); return; }
        shade(x, y + d * .56, d); chip(i, x + jit, y, d, { mood: sing ? (open ? "shock" : "chip") : "flat", turn: sing ? Math.sin(T * 2.6 + i) * .05 : bad ? (x < BAD[0] ? -.14 : .14) : (x < BAD[0] ? .16 : -.16) * look, sy: bad ? .92 : 1 });
      });
      if (bad) { X.save(); X.translate(BAD[0], BAD[1] - 20); X.strokeStyle = "rgba(255,240,190,.85)"; X.lineWidth = 9; X.lineCap = "round"; for (let i = 0; i < 12; i++) { const a = i * .5236 + .2, r = 165 + (n * 900 + i * 37) % 170; X.beginPath(); X.moveTo(Math.cos(a) * r, Math.sin(a) * r); X.lineTo(Math.cos(a + .05) * (r + 34), Math.sin(a + .05) * (r + 34)); X.lineTo(Math.cos(a - .03) * (r + 60), Math.sin(a - .03) * (r + 60)); X.stroke(); } X.restore(); }
      const p = phantomAt(T); shade(p.x, 768, p.d * .9, .35); phantom(T, p.x, p.y, p.d, { turn: p.turn, sx: p.sx, open: 0 });
    }, { zoom: lerp(1.02, 1.5, near), x: lerp(800, 965, near), y: lerp(450, 560, near) }); dim(.35 * near); shake(n, 14);
    if (T > S - .5) { const u = easeIn((T - S + .5) / .5); X.save(); X.fillStyle = `rgba(8,2,8,${.6 * u})`; X.beginPath(); X.ellipse(1016, 760, 130 + 330 * u, 26 + 40 * u, 0, 0, 7); X.fill(); X.restore(); }
  }
  function crash(T) { // "Last one burning takes the bow": the chandelier
    const t = T - S, up = ease((t - .7) / .7); X.save(); shake(t, 34); stage(T, "lair", 1, () => {
      lightUp(warm, 900, 480, 1500, 1000, .5); CHOIR.forEach(([i, x, y], k) => { const d = y > 500 ? 178 : 158, join = ease((t - .9) / .3); shade(x, y + d * .56, d); chip(i, x - (x < BAD[0] ? 1 : -1) * easeOut(t / .15) * 26 * (1 - join), y - Math.exp(-t * 5) * Math.abs(Math.sin(t * 16)) * 60 + hop(song(T), 18, k * .5) * join, d, { mood: join < .5 ? "shock" : "chip", turn: sway(song(T), .1) * join }); });
      const p = phantomAt(S); phantom(song(T), lerp(p.x, 760, ease(t / .6)), p.y - 20 + hop(song(T), 14), p.d, { turn: sway(song(T), .12) });
      const wob = Math.exp(-t * 5) * Math.sin(t * 26) * .06; shade(BAD[0], 772, 560, .6); X.save(); X.translate(BAD[0], 780); X.rotate(.1 + wob); lightUp(warm, 0, -180, 900, 560, .7); X.drawImage(PICS.chandelier, -290, -430, 580, 580 * 502 / 660); X.restore();
      for (let i = 0; i < 34; i++) { const a = Math.PI * (1 + noise(i)), v = 380 + noise(i + 7) * 760, x = BAD[0] + Math.cos(a) * v * t, y = 700 + Math.sin(a) * v * t + 1100 * t * t; if (y > 800 || t > 1.4) continue; X.save(); X.translate(x, y); X.rotate(t * 9 + i); X.fillStyle = i % 3 ? "rgba(255,236,190,.95)" : "rgba(190,225,255,.95)"; X.beginPath(); X.moveTo(0, -13); X.lineTo(7, 0); X.lineTo(0, 13); X.lineTo(-7, 0); X.fill(); X.restore(); }
      if (up > 0) chip(0, BAD[0] + Math.sin(T * 4) * 16, lerp(660, 330, up), 190, { ghost: 1, turn: Math.sin(T * 5) * .12, a: clamp(up * 2) });
    }, { zoom: lerp(1.22, 1.03, ease(t / .8)), x: lerp(940, 800, ease(t / .8)), y: lerp(540, 455, ease(t / .8)) }); X.restore(); if (t < .2) { X.fillStyle = `rgba(255,246,220,${.85 * (1 - t / .2)})`; X.fillRect(0, 0, W, H); }
  }
  function finale(T) { // "It's the Phantom's last act, starts right now!"
    const t = T - TITLE, b = song(T); stage(T, "lair", 0, null, { over: () => {
      spot(800, 440, 470, clamp(t / .3)); logo(800, 330, 900, TITLE, T, 99); const side = [1, 2, 3, 4, 5, 6].map((i, k) => [i, 800 + (k < 3 ? -1 : 1) * (225 + (k % 3) * 160)]);
      side.forEach(([i, x], k) => { const u = spring((t - .15 - k * .04) / .3); chip(i, x, lerp(1000, 668, u) + hop(b, 18, k * .5), 142, { turn: sway(b, .1) }); }); chip(0, 1270 + Math.sin(T * 3) * 22, 330 + Math.sin(T * 4) * 14, 130, { ghost: 1, turn: Math.sin(T * 4) * .14 }); phantom(b, 800, lerp(1150, 660, spring(t / .35)) + hop(b, 10), 235, { turn: sway(b, .08) });
    } });
  }
  return (T) => { X.setTransform(X.canvas.width / W, 0, 0, X.canvas.width / W, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = "source-over"; X.fillStyle = "#3a0a18"; X.fillRect(0, 0, W, H); X.save(); (T < S ? choir : T < TITLE ? crash : finale)(Math.max(0, T)); X.restore(); dim(clamp((T - LEN + .5) / .45), "16,66,48"); };
}
