// The Phantom's intro film for Sound Check (Kevin 2026-12-25: "a phantom of the opera intro... theatre production with theme song
// explaining the game"): 47 seconds on an opera stage, cut to the words the Phantom sings, starring the chips of whoever is playing.
// lib/film.js plays it. The beat is 126 a minute; WORDS holds the moment every word is sung (from a transcript of the recording).
// TO CHANGE THE FILM: edit the scenes, then film the slow TVs' copy again (tools/sound-check-story/film.mjs).
import { shuffle } from "./util.js";
import { castOf } from "./film.js";
import { BOXES } from "../data/opera.js";
import { DESK_PICS, drawDeskLogo } from "./desklogo.js";

const W = 1600, H = 900, B = 60 / 126, IN = .441, FACE = "Cinzel Decorative", CREAM = "#fff1d6", GOLD = "#ffcf6e";
const DIR = "/brand/sound-check/", PICS = {}; let loading = null;
const NAMES = ["house", "candle", ...BOXES.flatMap((_, i) => ["dark" + i]), ...["front", "curtain", "lair", "crypt", "candle3", "chandelier", "phantom", "sing", "ooh"].map((n) => "film/" + n)];
const pic = (n) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n.replace("film/", "")] = i; done(true); }; i.onerror = () => done(false); i.src = `${DIR}${n}.webp`; });

// the moving logo's pictures, in its own order
const desk = () => Promise.all(DESK_PICS.map((src) => new Promise((done) => { const i = new Image(); i.onload = () => done(i); i.onerror = () => done(null); i.src = src; }))).then((l) => { PICS.desk = l; return l.every(Boolean); });

export const OPERA_FILM = {
  label: "The Phantom’s Last Act intro film", song: "phantomsong", length: 47.3, video: DIR + "film/intro.mp4", busy: 40.2,
  /** Fetch everything the film needs, while people are still in the lobby. */
  load: () => (loading ||= Promise.all([...NAMES.map(pic), desk(), document.fonts?.load(`900 80px "${FACE}"`).catch(() => null)])
    .then((l) => { const ok = l.slice(0, NAMES.length + 1).every(Boolean); if (!ok) loading = null; return ok; })),
  make: async (ctx, players) => director(ctx, await castOf(shuffle([...players]).slice(0, 8)), Math.min(8, Math.max(1, players.length))),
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
export function director(X, stars, real = 8, win = null) {
  // who loses all three candles, who gets the boo, and who takes the bow: with one or two playing, the one who gets the boo still wins
  const HERO = real > 1 ? 0 : 1, FRIEND = 1 - HERO, WINNER = real > 2 ? 2 : FRIEND, N = stars.length;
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
  function chip(i, x, y, d, { sx = 1, sy = 1, turn = 0, ghost = 0, a = 1 } = {}) {
    if (ghost > 0) lightUp(cold, x, y, d * 2.1, d * 2.1, ghost * .55 * a);
    X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy);
    const box = [-d * .72, -d * .83, d * 1.44, d * 1.5];
    if (ghost < 1) { X.globalAlpha = a * (1 - ghost); X.drawImage(stars[i].chip, ...box); }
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
  /** Small white words in the app's own lettering (Kevin 2026-12-25). */
  function plain(text, x, y, size, from, T, to) { const a = clamp((T - from) / .2) * clamp((to + .3 - T) / .3); if (a <= 0) return; X.save(); X.globalAlpha = a; X.font = `600 ${size}px "Open Sans", sans-serif`; X.textAlign = "center"; X.textBaseline = "middle"; X.shadowColor = "rgba(20,2,8,.7)"; X.shadowBlur = 8; X.shadowOffsetY = 2; X.fillStyle = "#fff"; X.fillText(text, x, y); X.restore(); }
  /** The game's own moving logo, w wide. It lands with the band, jumps to the beat, and goes when the curtain does. */
  function logo(x, y, w, from, T, to) {
    const t = T - from, a = clamp(t / .12) * clamp((to + .3 - T) / .3); if (t < 0 || T > to + .3) return;
    lightUp(warm, x, y, w * 1.18, w * .62, .3 * clamp(t / .3) * clamp((to + .3 - T) / .3)); drawDeskLogo(X, PICS.desk, x, y, w * lerp(1.25, 1, spring(t / .36)), beat(T), a);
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
  function letter(l, x, y, d, colour, { k = 1, turn = 0 } = {}) { // an answer chip, A to D
    if (k <= 0) return; X.save(); X.translate(x, y); X.rotate(turn); X.scale(k * d / 100, k * d / 100);
    X.fillStyle = "rgba(8,2,12,.4)"; X.beginPath(); X.arc(0, 6, 50, 0, 7); X.fill(); X.fillStyle = colour; X.beginPath(); X.arc(0, 0, 50, 0, 7); X.fill();
    X.strokeStyle = "#fff"; X.lineWidth = 13; for (let i = 0; i < 8; i++) { X.beginPath(); X.arc(0, 0, 43, i * Math.PI / 4 - .17, i * Math.PI / 4 + .17); X.stroke(); }
    X.fillStyle = "#fffaf0"; X.beginPath(); X.arc(0, 0, 33, 0, 7); X.fill(); X.strokeStyle = colour; X.lineWidth = 2.5; X.beginPath(); X.arc(0, 0, 29, 0, 7); X.stroke();
    X.fillStyle = "#1c0a16"; X.font = `800 40px "Open Sans", sans-serif`; X.textAlign = "center"; X.textBaseline = "middle"; X.fillText(l, 0, 3); X.restore();
  }
  function mark(good, x, y, r, k) { if (k <= 0) return; X.save(); X.translate(x, y); X.scale(k, k); X.fillStyle = good ? "#23a55a" : "#d8203c"; X.strokeStyle = "#fff"; X.lineWidth = r * .16; X.beginPath(); X.arc(0, 0, r, 0, 7); X.fill(); X.stroke(); X.lineWidth = r * .26; X.lineCap = X.lineJoin = "round"; X.beginPath(); if (good) { X.moveTo(-r * .42, 0); X.lineTo(-r * .1, r * .34); X.lineTo(r * .45, -r * .34); } else for (const d of [-1, 1]) { X.moveTo(-r * .34 * d, -r * .34); X.lineTo(r * .34 * d, r * .34); } X.stroke(); X.restore(); }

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

  /* ---------- the scenes ---------- */
  // the overture: the title on the curtain, and up goes the curtain on the lake under the stage
  function overture(T) {
    const open = ease((T - 5.68) / 1.35), rise = easeOut((T - 6.55) / .95);
    stage(T, "lair", open, () => lakeside(T, rise), { zoom: 1, over: () => {
      const s = ease((T - 5.5) / .5), x = T < 2.8 ? 800 + Math.sin((2.8 - T) * 1.9) * 330 * clamp((2.8 - T) / 1.2) : 800; if (s < 1) spot(x, 420, lerp(330, 520, ease((T - 2.2) / .6)), 1 - s);
      title("The Games Room", 800, 370, 74, .45, T, 2.35); plain("proudly presents", 800, 462, 38, 1.39, T, 2.35);
      logo(800, 440, 1024, 2.82, T, 5.35);
    } });
  }
  function lakeside(T, rise = 1) {
    const y = 566 + lerp(330, 0, rise) + hop(T, 9) * rise, d = 262;
    lightUp(warm, 800, 560, 900, 760, .35 * rise);
    X.save(); X.beginPath(); X.rect(0, 0, W, 706); X.ellipse(800, 706, 180, 20, 0, 0, Math.PI); X.clip(); phantom(T, 800, y, d, { turn: sway(T, .07) }); X.restore();
    for (let k = 0; k < 3; k++) { const p = ((T * .55 + k / 3) % 1); X.strokeStyle = `rgba(190,225,240,${(1 - p) * .5 * clamp((T - 6.2) * 2)})`; X.lineWidth = 3; X.beginPath(); X.ellipse(800, 708, 130 + p * 210, 14 + p * 22, 0, 0, 7); X.stroke(); }
    fog(T, 735, .55);
  }
  function lair(T) { const t = (T - 7.5) / 4.1; stage(T, "lair", 1, () => { lakeside(T); dim(.42 * ease((T - 10.35) / .3)); if (T > 10.35) phantomEye(T); }, { zoom: lerp(1, 1.17, ease(t)), y: lerp(450, 505, ease(t)) }); }
  const phantomEye = (T) => { const a = ease((T - 10.35) / .3), t = sway(T, .07); lightUp(warm, 800 + 41 + t * 130, 566 + hop(T, 9) - 17, 120, 120, a); };

  const SEAT = [...(HERO ? [5, 1] : [1, 5]), 0, 4, 3, 7, 2, 6]; // who sits where: star i has box SEAT[i]
  const seat = (i) => BOXES[SEAT[i]];
  function sit(i, T, { from = -9, out = [999, 999, 999], ghost = 0, y = 0, sx = 1, sy = 1, turn = 0, lean = 0, gone = false } = {}) {
    const s = seat(i), d = s.u * 1.27, t = T - from;
    if (t >= 0 && !gone) { const k = t < .42 ? spring(t / .42) : 1, up = t < .42 ? -Math.sin(clamp(t / .42) * Math.PI) * 52 : hop(T, 9, i % 2 ? .5 : 0); chip(i, s.at[0], s.at[1] - d * .5 + up + y, d * k, { ghost, sx, sy, turn }); }
    s.wicks.forEach(([x, y2], k) => flame(T, x, y2, s.u * .27, { lit: from + .1 + k * .07, out: out[k], n: i * 3 + k, lean }));
  }
  const COME = (k) => 11.87 + k * B; // one of them on every beat
  function arrive(T) {
    const t = T - 11.6;
    X.save(); camera(800, 450, lerp(1.1, 1, ease(t / 3.8)) + .05 * ease((T - 15.7) / 2.3)); X.drawImage(PICS.house, -200, -180, 2000, 1260); dim(lerp(.45, .12, clamp(t / 4)));
    const come = easeOut((T - 14) / .5); if (come > 0) { X.save(); X.beginPath(); X.rect(400, 0, 800, 592); X.clip(); phantom(T, 800, 486 + (1 - come) * 260 + hop(T, 8), 176, { turn: sway(T, .1) }); X.restore(); }
    for (let i = 0; i < N; i++) sit(i, T, { from: COME(i) });
    X.restore();
  }

  // three candles, up close
  const CX = [560, 800, 1040], TOP = 497, LIT = [18.08, 18.5, 19.04], OUT = [30.94, 28.58, 26.68], ANS = [["A", 330, "#d6263f"], ["B", 490, "#2467d8"], ["C", 1110, "#1f9a55"], ["D", 1270, "#e08a16"]];
  function candles(T) {
    const open = Math.min(1, ease((T - 17.86) / .4)), blow = (T > 24.92 && T < 27) || (T > 27.3 && T < 28.9) || (T > 30.5 && T < 31.15), good = T - 21.92, bad = T - 23.28, gone = ease((T - 32.1) / .6), ghost = ease((T - 31.5) / .5), here = easeOut((T - 23.6) / .5) * (1 - easeIn((T - 31.3) / .5));
    stage(T, "crypt", 1, () => {
      const lit = CX.filter((_, k) => T >= LIT[k] && T < OUT[k]).length; lightUp(warm, 800, 430, 1500, 1100, .13 * lit * (1 - gone));
      const fear = T > 24.9 && T < 31 ? Math.sin(T * 60) * 3 : 0, free = clamp((T - 32.1) / .4), a = (T - 32.1) * 3.3;
      const x = 800 + fear + free * Math.sin(a) * 330, y = 315 - ghost * 22 + (free ? free * Math.sin(a * 2) * 90 + free * 85 : 0) + (ghost ? Math.sin(T * 4) * 8 : hop(T, good > 0 && good < .9 ? 34 : 10));
      for (let k = 5; k > 0 && free; k--) chip(HERO, 800 + free * Math.sin(a - k * .13) * 330, 378 + Math.sin((a - k * .13) * 2) * 90, 225 * (1 - k * .06), { ghost: 1, a: .16 * (1 - k * .12) });
      chip(HERO, x, y, 232, { ghost, turn: free ? Math.cos(a) * .3 : sway(T, bad > 0 ? .02 : .06), sy: bad > 0 && bad < .3 ? .88 : 1 });
      ANS.forEach(([l, ax, c], k) => { const inn = spring((T - 20.72 - k * .07) / .28), away = easeIn((T - 24.05 - k * .04) / .3); if (T > 20.72 + k * .07 && away < 1) { const mine = k === 1 ? pulse(good) : k === 2 ? pulse(bad) : 1; letter(l, ax, 330 + hop(T, 6, k / 4) - away * 420, 122, c, { k: Math.min(inn, 1.15) * mine }); if (k === 1) mark(true, ax + 48, 280 - away * 420, 27, spring(good / .25) * (good > 0)); if (k === 2) mark(false, ax + 48, 280 - away * 420, 27, spring(bad / .25) * (bad > 0)); } });
      X.save(); X.translate(0, gone * 520);
      CX.forEach((cx, k) => { shade(cx, 742, 190); X.drawImage(PICS.candle3, cx - 95, TOP - 14, 190, 262); flame(T, cx, TOP + 2, 56, { lit: LIT[k], out: OUT[k], n: k, big: good > 0 ? Math.max(0, 1 - Math.abs(good - .2) * 2.2) : 0, lean: blow ? .75 + Math.sin(T * 40) * .12 : 0 }); });
      X.restore();
      if (here > 0) { const puff = T > 23.8 && T < 24.92 ? ease((T - 23.8) / 1) : 0, x = lerp(1700, 1236, here); phantom(T, x - (blow ? 22 : -puff * 10), 545, 268, { sx: 1 + puff * .1, sy: 1 + puff * .07, turn: blow ? -.17 : puff * .1, open: blow ? 1 : mouth(T) }); if (blow) wind(T, x - 140, 612); }
      if (gone > 0) fog(T, 700, gone);
    }, { zoom: lerp(1.01, 1.04, ease((T - 24) / 5)) - .03 * gone, over: open < 1 ? () => drapes(open) : null });
  }
  const pulse = (t) => t > 0 && t < .4 ? 1 + .28 * Math.sin(t / .4 * Math.PI) : 1;
  function wind(T, x, y) { X.save(); X.lineCap = "round"; for (let i = 0; i < 9; i++) { const p = (T * 1.9 + noise(i)) % 1, x0 = x - p * 620, yy = y + (noise(i + 5) - .5) * 50 * (1 + p * 3) - p * 90; X.strokeStyle = `rgba(225,238,250,${Math.sin(p * Math.PI) * .5})`; X.lineWidth = 3 + noise(i + 2) * 4; X.beginPath(); X.moveTo(x0, yy); X.quadraticCurveTo(x0 - 50, yy - 14, x0 - 105, yy); X.stroke(); } X.restore(); }

  // the ghost creeps up on a friend
  const STEPS = [[34.24, 890], [34.58, 960], [35.26, 1030], [35.72, 1080]];
  function creep(T) {
    const boo = T - 37.2, f = seat(FRIEND), d = f.u * 1.27;
    X.save(); shake(boo, 16); camera(lerp(1095, 1130, ease((T - 34) / 3)), 318, lerp(2.15, 2.5, ease((T - 34) / 3)) + (boo > 0 ? .12 * easeOut(boo / .1) : 0));
    X.drawImage(PICS.house, -200, -180, 2000, 1260); dim(.3);
    sit(3, T); // the neighbour
    sit(FRIEND, T, { out: [37.24, 999, 999], y: boo > 0 ? -Math.sin(clamp(boo / .4) * Math.PI) * 46 : 0, turn: boo > 0 ? Math.sin(boo * 40) * .12 * (1 - clamp(boo / .5)) : -.05, sy: boo > 0 && boo < .15 ? 1.2 : 1 });
    let x = 780; for (const [t, to] of STEPS) x = lerp(x, to, ease((T - t) / .24));
    const suck = ease((T - 36.18) / .7) * (boo < 0), k = boo > 0 ? lerp(1, 1.32, spring(boo / .18)) : 1 + suck * .12;
    chip(HERO, x + (boo > 0 ? 22 : -suck * 14), 268 + Math.sin(T * 5) * 4, d * 1.12 * k, { ghost: 1, turn: boo > 0 ? .16 : .1 - suck * .2 });
    X.restore();
    if (boo > 0) { const k2 = lerp(.5, 1, spring(boo / .2)); X.save(); X.translate(800, 690); X.rotate(-.05); X.scale(k2, k2); engrave("Boo!", 0, 0, 230, { fill: gilt(0, 230) }); X.restore(); }
  }

  // the band lets rip: one by one everybody loses their light and goes to dance round the chandelier
  const LOST = [HERO, FRIEND, ...[...Array(N).keys()].filter((i) => i !== HERO && i !== FRIEND)].filter((i) => i !== WINNER), GO = (i) => i === HERO ? 30 : 37.66 + (LOST.indexOf(i) - 1) * B;
  function dance(T) {
    X.save(); camera(800, lerp(440, 425, ease((T - 37.6) / 3.7)), lerp(1.02, 1.1, ease((T - 37.6) / 3.7))); X.drawImage(PICS.house, -200, -180, 2000, 1260); dim(lerp(.15, .5, ease((T - 37.6) / 3)));
    for (let i = 0; i < N; i++) { const g = GO(i), lost = i !== WINNER, b = SEAT[i]; if (lost && T > g) { const [x, y, w, h] = BOXES[b].box; X.globalAlpha = clamp((T - g) / .3); X.drawImage(PICS["dark" + b], x, y, w, h); X.globalAlpha = 1; } }
    const last = ease((T - 40.6) / .35), s = seat(WINNER); lightUp(warm, s.at[0], s.at[1] - 40, 430, 430, last * .9);
    for (const i of LOST) sit(i, T, { out: [GO(i), GO(i), GO(i)], gone: T > GO(i) });
    phantom(T, 800, 486 + hop(T, 14), 176, { turn: sway(T, .22) });
    const ring = LOST.map((i, k) => { const g = GO(i), p = ease((T - g) / .75), a = T * 1.75 + k / LOST.length * Math.PI * 2, q = seat(i), z = Math.sin(a); return { i, p, z, x: lerp(q.at[0], 800 + Math.cos(a) * 385, p), y: lerp(q.at[1] - 45, 215 + z * 92, p) + Math.sin(T * 6 + k) * 7, d: lerp(q.u * 1.27, 112 + z * 26, p), on: T > g }; }).filter((r) => r.on).sort((a, b) => a.z - b.z);
    for (const r of ring) chip(r.i, r.x, r.y, r.d, { ghost: 1, turn: Math.sin(T * 3 + r.i) * .2, a: r.z < 0 ? .8 : 1 });
    sit(WINNER, T, { out: [WINNER === FRIEND ? 37.24 : 39.07, 40.02, 999] }); // last, so no ghost drifts in front of whoever is still in
    X.restore();
  }

  // the last one burning takes the bow
  function bow(T) {
    const inn = easeOut((T - 41.3) / .4), b = Math.max(dip((T - 42.86) / .55), dip((T - 43.4) / .4) * .8);
    stage(T, "lair", 0, null, { over: () => {
      spot(800, 470, 330);
      LOST.forEach((i, k) => { const side = k % 2 ? 1 : -1, n = Math.floor(k / 2), far = 245 + n * 92; chip(i, 800 + side * (far + (1 - inn) * 500), 590 - n * 34 + Math.sin(T * 6 + k * 1.4) * 14, 108, { ghost: 1, turn: side * -.12 + Math.sin(T * 7 + k) * .08 }); });
      shade(800, 742, 250); X.save(); X.translate(800, 735); X.rotate(b * .1); X.scale(1 + b * .1, 1 - b * .3); chip(WINNER, 0, -150 + hop(T, 10) * (1 - b), 285, {}); X.restore();
      const cx = 985, cy = 742; shade(cx, cy, 100); X.drawImage(PICS.candle3, cx - 58, cy - 158, 116, 160); flame(T, cx, cy - 148, 36, { n: 2, big: b * .8 });
    } });
  }
  const dip = (t) => t > 0 && t < 1 ? Math.sin(t * Math.PI) : 0;

  // and the Phantom has the last word, with the chandelier coming down behind him
  function finale(T) {
    const t = T - 43.7, inn = spring(t / .35), now = T - 45.74, end = clamp((T - 46.85) / .45);
    X.save(); shake(T - 46, 13);
    stage(T, "lair", 0, null, { over: () => {
      spot(800, 520, 420, clamp(t / .3));
      const y = lerp(-420, 62, ease(t / .6)) + (now > 0 ? 18 * Math.sin(now * 13) * Math.exp(-now * 3) : 0), turn = Math.sin(T * 2.4) * .035; X.save(); X.translate(800, y - 300); X.rotate(turn); lightUp(warm, 0, 300, 1100, 560, .4); X.drawImage(PICS.chandelier, -330, 20, 660, 502); X.restore();
      phantom(T, 800, lerp(1150, 668, inn) + hop(T, 8), 285, { turn: now > 0 ? sway(T, .03) : sway(T, .08), sx: now > 0 ? 1.04 : 1, sy: now > 0 ? 1.04 : 1, open: now > 0 && T < 46.6 ? 2 : mouth(T) });
      title("The Phantom’s Last Act", 800, 345, 62, 43.78, T);
    } }); X.restore(); dim(end, "58,8,24");
  }

  if (win) return win({ X, stars, PICS, warm, mouth, hop, sway, camera, shake, lightUp, dim, chip, phantom, shade, flame, title, surtitles, stage, spot, fog });
  const SCENES = [[0, overture], [7.5, lair], [11.6, arrive], [17.86, candles], [34.1, creep], [37.6, dance], [41.3, bow], [43.7, finale]];
  return (T) => { X.setTransform(X.canvas.width / W, 0, 0, X.canvas.width / W, 0, 0); X.globalAlpha = 1; X.globalCompositeOperation = "source-over"; X.fillStyle = "#3a0a18"; X.fillRect(0, 0, W, H); SCENES.findLast(([from]) => T >= from)[1](Math.max(0, T)); surtitles(T); };
}
