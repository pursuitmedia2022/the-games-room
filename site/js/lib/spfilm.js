// Spectrum's intro film (Kevin 2026-12-25: "an intro video setting the stakes of the game, player vs player, so we can play
// the theme song for 20-30 seconds"). Thirty seconds cut to the words of Splash!, starring the chips of whoever is playing.
// draw(T) paints the picture T seconds in, so it runs at whatever speed the TV manages and never loses the beat.
// A TV that is too slow to draw it gets the same film as a video, with the stand-in chips (brand/spectrum/film/intro.mp4).
// TO CHANGE THE FILM: edit the scenes below, or put another video at that address and set DRAWN to false.
// To drop it altogether, take the playFilm() call out of games/spectrum.js.
import { h } from "./util.js";
import { AVATARS } from "../data/avatars.js";
import { playerChipSvg } from "./chips.js";
import { pic, got, loadPaint, paint, washBrushes } from "./sppaint.js";
import { filmSong, loadSong, musicStop } from "./music.js";
import { curtainsOpen } from "./curtain.js";
import { navBar } from "./remote.js";

const DRAWN = true, LENGTH = 30, VIDEO = "/brand/spectrum/film/intro.mp4";
const W = 1920, H = 1080, B = 60 / 116; // the picture is laid out at 1920 x 1080; B = one beat of the song
const INK = "#231f33", YELLOW = "#ffc21a", PINK = "#ff3f9d", PURPLE = "#8b3dff", BLUE = "#2f6bff", RED = "#ff4b3e", TEAL = "#19b5d8", ORANGE = "#ff8a1f";
const RAINBOW = ["#ffc233", "#ff8c33", "#ff5c5c", "#f54094", "#c240c7", "#734de6", "#3380f2", "#1abdd1"];
const PAINT_OF = { "--p1": RED, "--p2": BLUE, "--p3": "#17c07a", "--p4": YELLOW, "--p5": PURPLE, "--p6": ORANGE, "--p7": PINK, "--p8": TEAL };
const ORDER = ["--p1", "--p3", "--p7", "--p2", "--p4", "--p5", "--p8", "--p6"]; // the seats the stand-ins fill first
const GROW = [0, 1, 2, 3, 4, 5]; // each splat and crown is six pictures, small to full size
const SHAPES = [...[0, 1, 2, 3].flatMap((k) => GROW.map((f) => `splat${k}-${f}`)), ...GROW.map((f) => `crown-${f}`), "drip", "curtain", "balloon"];

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const canPlay = () => !!document.createElement("video").canPlayType('video/mp4; codecs="avc1.4d401f"');
let loading = null;
/** Fetch everything the film needs, while people are still in the lobby. */
export function loadFilm() {
  loadSong("splashcut");
  return (loading ||= Promise.all([loadPaint(SHAPES), ...["bench", "tins", "lids", "logo", "swipe-white"].map(pic), document.fonts?.load('100px "Montserrat Black"').catch(() => null)])
    .then((l) => { const ok = l.slice(0, 6).every(Boolean); if (!ok) loading = null; return ok; }));
}

/** Play the film over the whole screen. Resolves when it ends, is skipped, or the game is left. */
export async function playFilm(players) {
  const canvas = h("canvas", { width: 1280, height: 720 });
  const skip = h("button", { type: "button", class: "btn sp-skip" }, "Skip");
  const el = h("div", { class: "sp-film", role: "dialog", "aria-label": "Spectrum intro film" }, canvas, skip);
  let done = false, finish, t0 = Infinity, video = null;
  const over = new Promise((r) => (finish = () => { done = true; r(); }));
  const now = () => (performance.now() - t0) / 1000;
  const key = (e) => { if (["Enter", " ", "Escape"].includes(e.key)) { e.preventDefault(); e.stopPropagation(); finish(); } };
  window.addEventListener("keydown", key, true);
  window.addEventListener("gamesroom:leave", finish);
  skip.addEventListener("click", finish);
  const offBar = navBar([{ id: "skip", label: "Skip" }], finish);
  document.body.append(el);
  skip.focus({ preventScroll: true });
  let stopSong = () => {};
  musicStop(); // nothing plays under the film but its own song

  const ok = await Promise.race([loadFilm(), wait(5000), over]);
  let draw = null;
  if (ok && DRAWN && !done) {
    try {
      draw = director(canvas.getContext("2d"), await castOf(players));
      if (slow(canvas, draw) && canPlay()) draw = null;
      else draw(0);
    } catch (e) { console.warn("film", e); draw = null; }
  }
  await Promise.race([curtainsOpen(), over]);
  const showVideo = async (from) => {
    video = h("video", { src: VIDEO, playsinline: "", muted: "", preload: "auto" });
    video.muted = true; video.currentTime = from;
    video.onended = video.onerror = finish;
    canvas.replaceWith(video);
    await video.play().catch(finish);
  };
  if (!done && (draw || canPlay())) {
    if (!draw) await Promise.race([showVideo(0), over]);
    if (!done) { t0 = performance.now(); stopSong = filmSong("splashcut", now); }
    if (draw) {
      let frames = 0;
      const step = () => {
        if (done || video) return;
        const T = now();
        if (T >= LENGTH) return finish();
        draw(T);
        // far too slow for this screen after all: carry on as a video from the same moment
        if (++frames === 24 && T > 2.4 && canPlay()) { showVideo(T); return; }
        requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
    await Promise.race([over, wait((LENGTH + 1.5) * 1000)]);
  }
  done = true;
  window.removeEventListener("keydown", key, true);
  window.removeEventListener("gamesroom:leave", finish);
  offBar(); stopSong(); washBrushes();
  el.classList.add("out");
  setTimeout(() => { video?.pause(); el.remove(); }, 450);
}

/** Can this screen draw the busiest moments quickly enough? Reading a pixel back makes it finish each one. */
function slow(canvas, draw) {
  const x = canvas.getContext("2d");
  draw(2.5); x.getImageData(0, 0, 1, 1); // the first go also mixes the paint, so it doesn't count
  const t = performance.now();
  for (let i = 0; i < 4; i++) { draw(2.55 + i / 30); x.getImageData(0, 0, 1, 1); }
  return (performance.now() - t) / 4 > 45;
}

/** Eight stars: the players first, then stand-ins in the seats and characters nobody has taken. */
async function castOf(players) {
  const real = players.slice(0, 8).map((p) => ({ color: p.color || "--p4", icon: p.icon, name: p.name || "You" }));
  const used = new Set(real.map((p) => p.color)), faces = new Set(real.map((p) => p.icon));
  const spare = AVATARS.filter((a) => !faces.has(a.id) && ["gauntlet", "shield", "chocs", "fin", "slipper", "hover", "tricorn", "flux"].includes(a.id)).concat(AVATARS.filter((a) => !faces.has(a.id)));
  for (const color of ORDER) if (real.length < 8 && !used.has(color)) { const a = spare.shift(); real.push({ color, icon: a.id, name: a.name || a.n, extra: true }); }
  const css = getComputedStyle(document.documentElement);
  const stars = await Promise.all(real.map(async (p) => {
    const t = document.createElement("template");
    t.innerHTML = playerChipSvg(p.color, p.icon);
    const s = t.content.firstElementChild;
    s.setAttribute("xmlns", "http://www.w3.org/2000/svg");
    s.setAttribute("viewBox", "-22 -33 144 150"); // room for the hats
    s.setAttribute("width", 720); s.setAttribute("height", 750);
    const src = s.outerHTML.replace(/var\((--[\w-]+)\)/g, (_, v) => css.getPropertyValue(v).trim() || "#fff");
    const img = new Image();
    img.src = "data:image/svg+xml;charset=utf8," + encodeURIComponent(src);
    await img.decode();
    const c = document.createElement("canvas"); c.width = 720; c.height = 750;
    c.getContext("2d").drawImage(img, 0, 0, 720, 750);
    return { chip: c, paint: PAINT_OF[p.color] || PINK, name: p.name.toUpperCase(), extra: !!p.extra };
  }));
  const n = players.length, duels = n >= 6 ? [[0, 1], [2, 3], [4, 5]] : n === 5 ? [[0, 1], [2, 3], [4, 0]] : n === 4 ? [[0, 1], [2, 3], [0, 2]] : n === 3 ? [[0, 1], [1, 2], [2, 0]] : n === 2 ? [[0, 1], [1, 0], [0, 1]] : [[0, 1], [0, 2], [0, 3]];
  return { stars, duels, winner: Math.floor(Math.random() * Math.min(8, n)) };
}

/* ---------------- the film ---------------- */
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const easeOut = (t) => 1 - (1 - clamp(t)) ** 3;
const easeIn = (t) => clamp(t) ** 3;
const ease = (t) => { t = clamp(t); return t * t * (3 - 2 * t); };
const spring = (t) => { t = clamp(t); return 1 + 2.9 * (t - 1) ** 3 + 1.9 * (t - 1) ** 2; }; // shoots past, then settles
const noise = (n) => { const s = Math.sin(n * 127.1 + 31.7) * 43758.5453; return s - Math.floor(s); };
const cell = (r, c) => [(341 + c * 34) * 1.2, (231 + r * 34) * 1.2]; // a tin on the bench, as on the game's own stage

function director(X, { stars, duels, winner }) {
  const q = X.canvas.width / W;

  /* ---------- the paintbox ---------- */
  const shadow = (blur, y, a) => { X.shadowColor = `rgba(20,14,40,${a})`; X.shadowBlur = blur * q; X.shadowOffsetY = y * q; };
  const noShadow = () => { X.shadowColor = "transparent"; X.shadowBlur = 0; X.shadowOffsetY = 0; };
  const put = (img, ...a) => { if (img) X.drawImage(img, ...a); };
  /** A splat of paint, t seconds after it hits. */
  function splat(kind, x, y, size, colour, t, turn = 0) {
    if (t < 0) return;
    X.save(); X.translate(x, y); X.rotate(turn); shadow(16, 7, .28);
    put(paint(`splat${kind}-${Math.min(5, Math.floor(t * 30))}`, colour), -size / 2, -size / 2, size, size);
    X.restore();
  }
  /** Paint running down from a splat. */
  function drip(x, y, w, len, colour, t, takes = 1.6) {
    const now = len * easeOut(t / takes);
    if (t < 0 || now < 4) return;
    const src = Math.min(960, now / (w / 160));
    X.save(); shadow(8, 5, .2);
    put(paint("drip", colour), 0, 972 - src, 160, src, x - w / 2, y, w, src * w / 160);
    X.restore();
  }
  /** One of the stars. */
  function chip(i, x, y, size, { sx = 1, sy = 1, turn = 0 } = {}) {
    const tall = size * 750 / 720;
    X.save(); X.translate(x, y); X.rotate(turn); X.scale(sx, sy); shadow(26, 16, .4);
    put(stars[i].chip, -size / 2, -tall / 2, size, tall);
    X.restore();
  }
  function balloon(x, y, size, colour, turn) {
    X.save(); X.translate(x, y); X.rotate(turn); shadow(26, 20, .35);
    put(paint("balloon", colour), -size * .44, -size / 2, size * .88, size);
    X.restore();
  }
  /** Big outlined words that slam in at a moment. wide: shrink to fit this many pixels. */
  function word(text, x, y, size, { fill = "#fff", edge = INK, w = .2, at = 0, T, turn = 0, wide = 0 } = {}) {
    const t = T - at;
    if (t < 0) return;
    const k = lerp(2.1, 1, spring(t / .2));
    X.save(); X.globalAlpha = clamp(t / .05);
    X.translate(x, y); X.rotate(turn); X.scale(k, k);
    X.font = `${size}px "Montserrat Black"`;
    if (wide) { const len = X.measureText(text).width; if (len > wide) X.font = `${size = size * wide / len}px "Montserrat Black"`; }
    X.textAlign = "center"; X.textBaseline = "middle"; X.lineJoin = "round"; shadow(22, 12, .35);
    X.strokeStyle = edge; X.lineWidth = size * w; X.strokeText(text, 0, 0);
    noShadow(); X.fillStyle = fill; X.fillText(text, 0, 0);
    X.restore();
  }
  /** Words on a swipe of white paint, brushed on from the left. */
  function swipe(text, x, y, size, { at, T, turn = 0 }) {
    const t = T - at;
    if (t < 0) return;
    X.save(); X.font = `${size}px "Montserrat Black"`;
    const w = X.measureText(text).width + size * 3.2, tall = size * 1.75;
    X.translate(x, y); X.rotate(turn);
    X.beginPath(); X.rect(-w / 2, -tall, w * easeOut(t / .22), tall * 2); X.clip();
    shadow(14, 8, .3); put(got("swipe-white"), -w / 2, -tall / 2, w, tall); noShadow();
    X.fillStyle = INK; X.textAlign = "center"; X.textBaseline = "middle"; X.fillText(text, 0, size * .04);
    X.restore();
  }
  /** Paint pouring down over the whole screen; k = 0 to 1. */
  function pour(colour, k) {
    if (k <= 0) return;
    const y = lerp(-760, H + 60, k);
    X.save(); X.fillStyle = colour; X.fillRect(0, -10, W, Math.max(0, y + 12)); shadow(24, 14, .35);
    put(paint("curtain", colour), 0, y, W, 700);
    X.restore();
  }
  const bench = () => put(got("bench"), 0, 0, W, H);
  const onBoard = (pic_) => put(got(pic_), 284 * 1.2, 174 * 1.2, 1032 * 1.2, 556 * 1.2);
  const board = () => { bench(); onBoard("tins"); };
  const camera = (x, y, zoom) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); X.translate(-x, -y); };
  function flat(colour) {
    X.fillStyle = colour; X.fillRect(0, 0, W, H);
    const g = X.createRadialGradient(W / 2, H * .42, 100, W / 2, H / 2, 1200);
    g.addColorStop(0, "rgba(255,255,255,.22)"); g.addColorStop(1, colour === YELLOW ? "rgba(230,60,0,.3)" : "rgba(20,0,50,.28)");
    X.fillStyle = g; X.fillRect(0, 0, W, H);
  }
  const shake = (t, much = 16) => { if (t >= 0 && t < .35) { const k = much * (1 - t / .35); X.translate(Math.sin(t * 95) * k, Math.cos(t * 80) * k); } };
  const hop = (T, high = 10, off = 0) => -Math.abs(Math.sin((T / B + off) * Math.PI)) * high; // on the beat
  /** A chip dropping in and squashing as it lands. */
  function land(t) {
    if (t < 0) return null;
    if (t < .16) return { dy: -lerp(900, 0, easeIn(t / .16)), sx: .86, sy: 1.16 };
    const w = Math.exp(-(t - .16) * 9) * Math.cos((t - .16) * 26);
    return { dy: 0, sx: 1 + .28 * w, sy: 1 - .28 * w };
  }

  /* ---------- the scenes ---------- */
  const SPOT = [0, 7, 2, 5, 3, 4, 1, 6].map((i) => [270 + (i % 4) * 460, i < 4 ? 330 : 790]);
  // everyone lands on the bench in a splat of their own paint
  function arrive(T) {
    bench();
    stars.forEach((s, i) => {
      const t = T - i * B / 2, [x, y] = SPOT[i];
      shake(t, 7); splat(i % 4, x, y, 640, s.paint, t, i * 1.3);
      drip(x - 50, y + 90, 28, 190, s.paint, t - .15); drip(x + 60, y + 80, 22, 130, s.paint, t - .25);
    });
    stars.forEach((s, i) => {
      const t = T - i * B / 2 - .06, [x, y] = SPOT[i];
      if (t > 0) chip(i, x, y - 10 + hop(T, 14, i * .5) * clamp((t - .4) * 3), 290 * spring(t / .22), { turn: Math.sin(T * 3 + i) * .06 });
    });
    if (T < 5 * B - .01) word("ONE SECRET COLOUR", 960, 560, 140, { at: 4 * B, T, turn: -.03 });
    else word("NO MERCY", 960, 560, 260, { at: 5 * B, T, fill: YELLOW, turn: -.03 });
  }
  function lob(T, hit, from, to, colour) {
    const k = (T - (hit - .26)) / .26;
    if (k >= 0 && k < 1) balloon(lerp(from[0], to[0], k), lerp(from[1], to[1], k) - Math.sin(k * Math.PI) * 160, 330 * lerp(1.25, .9, k), colour, k * 5 + 1);
  }
  // two of them throw paint at each other
  function messy(T) {
    const t = T - 3.36, zoom = 1 + t * .035, a = T - 4.12, b = T - 5.06, e = easeOut(t / .25), l = stars[0].paint, r = stars[1].paint;
    bench(); splat(0, 430, 560, 1500, l, t + 1, .4); splat(1, 1500, 560, 1500, r, t + 1, 2);
    shake(a); shake(b);
    chip(0, lerp(-500, 540, e) + (a > 0 ? -60 * Math.exp(-a * 7) : 0), 450 + hop(T, 16), 740 * zoom, { turn: a > 0 ? -.2 * Math.exp(-a * 5) : .05 });
    chip(1, lerp(2420, 1390, e) + (b > 0 ? 60 * Math.exp(-b * 7) : 0), 450 + hop(T, 16, .5), 740 * zoom, { turn: b > 0 ? .2 * Math.exp(-b * 5) : -.05 });
    lob(T, 4.12, [1300, 420], [540, 700], r); lob(T, 5.06, [640, 420], [1390, 620], l);
    splat(2, 520, 720, 600, r, a, .5); drip(450, 800, 34, 200, r, a - .1); drip(600, 790, 26, 150, r, a - .2);
    splat(3, 1400, 630, 560, l, b, 1.1); drip(1370, 730, 34, 230, l, b - .1); drip(1470, 720, 26, 170, l, b - .2);
    word("EVERYONE", 575, 985, 110, { at: 3.5, T, turn: -.02 }); word("GETS MESSY", 1350, 985, 110, { at: 3.8, T, fill: YELLOW, turn: -.02 });
    pour(PINK, (T - 5.62) / .62);
  }
  function pink(T) {
    flat(PINK);
    word("PINK ON", 960, 430, 200, { at: 5.95, T, turn: -.03 }); word("THE OUTSIDE", 960, 650, 200, { at: 6.15, T, turn: -.03 });
    pour(PURPLE, (T - 6.62) / .6);
  }
  function colours(T) {
    flat(PURPLE);
    word("392 COLOURS", 960, 480, 220, { at: 7.08, T, turn: -.03 }); word("ONLY ONE IS RIGHT", 960, 690, 96, { at: 7.36, T, fill: YELLOW, turn: -.03 });
  }
  // the board, and the one-word clue
  function clue(T) {
    const t = T - 7.76, k = ease(t / 2.1);
    X.save(); camera(lerp(960, 1010, k), lerp(542, 535, k), lerp(1.15, 1.45, k)); board();
    X.globalCompositeOperation = "soft-light"; // a wave of light runs over the tins
    for (let r = 0; r < 14; r++) for (let c = 0; c < 28; c++) {
      const w = (T - 8.9) * 34 - (c + r * .6);
      if (w > 0 && w < 5) { const [x, y] = cell(r, c); X.fillStyle = `rgba(255,255,255,${.9 * Math.sin(w / 5 * Math.PI)})`; X.beginPath(); X.arc(x, y, 18, 0, 7); X.fill(); }
    }
    X.restore();
    swipe("BUBBLEGUM", 960, 560, 190, { at: 8.24, T, turn: -.03 });
    const l = land(T - 7.84);
    if (l) chip(2, 960, 285 + l.dy + hop(T, 16), 330, l);
    word("ONE WORD.", 960, 830, 130, { at: 8.28, T, fill: YELLOW, turn: .02 });
    if (t < .55) { // the purple falls away
      X.save(); X.translate(0, lerp(0, 1900, easeIn(t / .55))); X.fillStyle = PURPLE; X.fillRect(0, 0, W, H + 20);
      X.scale(1, -1); shadow(24, -10, .3); put(paint("curtain", PURPLE), 0, -2, W, 700); X.restore();
    }
  }
  const GUESS = [[0, ["PEACH?"], "#ffa97a", 9.86], [3, ["PLUM?"], "#8a2f7d", 10.36], [1, ["DEEP", "BLUE SEA?"], "#1263b8", 10.9]];
  function guesses(T) {
    clue(9.8);
    GUESS.forEach(([who, words, colour, at], i) => {
      const t = T - at, x = i * 640, k = easeOut(t / .13), y = i % 2 ? H * (1 - k) : 0;
      if (t < 0) return;
      X.save(); shake(t, 12); X.beginPath(); X.rect(x, 0, 640, H); X.clip();
      X.fillStyle = colour; X.fillRect(x, y, 640, H * k);
      const g = X.createLinearGradient(0, 0, 0, H); g.addColorStop(0, "#fff4"); g.addColorStop(1, "#0004");
      X.fillStyle = g; X.fillRect(x, y, 640, H * k); X.restore();
      const l = land(t);
      chip(who, x + 320, 470 + l.dy * .6 + hop(T, 18, i * .5), 500, l);
      if (words[1]) { word(words[0], x + 320, 800, 104, { at: at + .02, T }); word(words[1], x + 320, 915, 92, { at: at + .3, T }); }
      else word(words[0], x + 320, 860, 120, { at: at + .05, T });
    });
    X.fillStyle = "#fff"; [1, 2].forEach((i) => { if (T > GUESS[i][3]) X.fillRect(i * 640 - 6, 0, 12, H); });
  }
  // the players, two at a time
  function versus(T) {
    const i = clamp(Math.floor(T / B - 23 + 1e-6), 0, 2), [a, b] = duels[i], beat = (23 + i) * B, t = T - beat, e = easeOut((t + .03) / .11);
    X.fillStyle = "#fff"; X.fillRect(0, 0, W, H);
    for (const left of [true, false]) {
      const o = (1 - e) * 1200 * (left ? -1 : 1), edge = left ? [[-10, 0], [1130, 0], [770, H], [-10, H]] : [[1150, 0], [W + 10, 0], [W + 10, H], [790, H]];
      X.save(); X.beginPath(); edge.forEach(([x, y]) => X.lineTo(o + x, y)); X.closePath(); X.clip();
      flat(stars[left ? a : b].paint);
      X.globalAlpha = .16; X.strokeStyle = "#fff"; X.lineWidth = 26;
      for (let k = 0; k < 26; k++) { // rays turning behind them
        const r = k / 26 * 6.283 + T * .5, x = left ? 480 : 1440;
        X.beginPath(); X.moveTo(x + 330 * Math.cos(r), 480 + 330 * Math.sin(r)); X.lineTo(x + 1500 * Math.cos(r), 480 + 1500 * Math.sin(r)); X.stroke();
      }
      X.restore();
    }
    shake(t - .14, 18);
    const size = 760 * (1 + .05 * t), hit = (23 + i + .25) * B;
    chip(a, lerp(-600, 480, e), 470 + hop(T, 18), size, { turn: .07 }); chip(b, lerp(2520, 1440, e), 470 + hop(T, 18, .5), size, { turn: -.07 });
    word(stars[a].name, 430, 930, 150, { at: beat + .04, T, turn: -.04, wide: 680 }); word(stars[b].name, 1500, 930, 150, { at: beat + .08, T, turn: .04, wide: 680 });
    splat(1, 960, 520, 900, YELLOW, T - hit, i * 2); word("VS", 960, 520, 250, { at: hit, T, turn: -.08 });
  }
  function everyone(T) {
    const t = T - 26 * B;
    X.fillStyle = "#fff"; X.fillRect(0, 0, W, H); shake(t, 16);
    stars.forEach((s, i) => {
      const u = t - i * .035, k = spring(u / .16), x = (i % 4) * 480 + 240, y = (i < 4 ? 0 : 540) + 270;
      if (u < 0) return;
      X.save(); X.translate(x, y); X.scale(k, k); X.fillStyle = s.paint; X.fillRect(-236, -266, 472, 532);
      X.fillStyle = "#ffffff22"; X.beginPath(); X.arc(0, 0, 230, 0, 7); X.fill(); X.restore();
      chip(i, x, y + hop(T, 16, i * .5), 380 * k);
    });
    word("EVERY CHIP", 960, 470, 170, { at: 26.4 * B, T, turn: -.03 }); word("FOR ITSELF", 960, 640, 170, { at: 26.7 * B, T, fill: YELLOW, turn: -.03 });
    const k = (T - 27.35 * B) / (.65 * B);
    if (k > 0) balloon(960, lerp(1500, 540, easeOut(k * 1.3)), lerp(300, 2300, easeIn(k)), PINK, Math.sin(k * 9) * .1);
  }
  // the lids slam on, the right tin erupts and the points go up
  function answer(T) {
    const t = T - 28 * B, [x, y] = cell(4, 25), colour = "#f05cb4";
    shake(t, 26); X.save(); camera(x - 190, y + 62, lerp(2.05, 2.35, ease(t / 2.4))); board();
    X.save(); X.beginPath(); X.arc(x, y, 1300 * easeOut((t - .02) / .55) + 1, 0, 7); X.clip(); onBoard("lids"); X.restore();
    const [fx, fy] = cell(2, 23), s = 5 * 34 * 1.2, tins = got("tins"), k = tins.naturalWidth / (1032 * 1.2), ox = fx - 20.4, oy = fy - 20.4;
    put(tins, (ox - 284 * 1.2) * k, (oy - 174 * 1.2) * k, s * k, s * k, ox, oy, s, s); // the five by five round the answer stays open
    splat(3, x, y, 330, colour, t, .4);
    for (let i = 0; i < 9; i++) { const a = i * .7 + .3, d = 150 + noise(i) * 230; splat(i % 4, x + d * Math.cos(a), y + d * Math.sin(a) * .8, 60 + noise(i + 5) * 70, colour, t - .12 - noise(i + 2) * .1, i); }
    const f = easeOut((t - .2) / .25);
    if (f > 0) { X.save(); X.globalAlpha = f; X.strokeStyle = "#fff"; X.lineWidth = 5; shadow(12, 3, .5); X.strokeRect(ox - 3, oy - 3, s + 6, s + 6); X.restore(); }
    if (t > 0 && t < .95) {
      const up = Math.min(5, t < .3 ? Math.floor(t * 20) : Math.max(0, 5 - Math.floor((t - .55) * 15)));
      X.save(); X.globalAlpha = t > .8 ? 1 - (t - .8) / .15 : 1; put(paint("crown-" + up, colour), x - 235, y - 235, 470, 470); X.restore();
    }
    [[3, 6, 23, "+1", 31.5], [5, 3, 26, "+3", 30.7], [0, 3, 24, "+3", 30.3], [1, 4, 25, "+5", 29.6]].forEach(([who, r, c, pts, beat]) => {
      const l = land(T - beat * B + .16), best = who === 1, [cx, cy] = cell(r, c);
      if (!l) return;
      chip(who, cx, cy - 8 + l.dy, best ? 82 : 66, l);
      word(pts, cx + 34, cy - 32, best ? 42 : 32, { at: beat * B, T, w: .26, fill: best ? YELLOW : "#fff" });
    });
    X.restore();
    word("BULLSEYE!", 520, 330, 150, { at: 29.6 * B, T, fill: YELLOW, turn: -.05 });
    word("CLOSE COUNTS", 520, 520, 96, { at: 30.5 * B, T, turn: -.05 }); word("MISS AND GET NOTHING", 520, 650, 58, { at: 31.2 * B, T, turn: -.05 });
    [[17.05, TEAL, 500, 300, 0], [17.3, ORANGE, 1450, 350, 2], [17.55, PURPLE, 930, 800, 1], [17.72, YELLOW, 350, 850, 3], [17.86, YELLOW, 1500, 820, 0], [17.98, YELLOW, 960, 420, 1]]
      .forEach(([at, c, sx, sy, kind], i) => splat(kind, sx, sy, i > 2 ? 2700 : 1500, c, T - at, i));
  }
  function keep(T) {
    flat(YELLOW);
    const t = T - 18.52, u = T - 21.35;
    if (t < 0) {
      word("KEEP YOUR CHIP?", 960, 230, 150, { at: 18.1, T, turn: -.02 });
      chip(3, 960 + Math.sin(T * 60) * 5, 660, 640, { turn: Math.sin(T * 50) * .02 });
    } else {
      shake(t, 24);
      [[BLUE, 400, 330, 0], [PINK, 1540, 360, 3], [TEAL, 430, 850, 2], [RED, 1500, 850, 1]].forEach(([c, x, y, k], i) => splat(k, x, y, 1150, c, t - i * .05, i));
      splat(3, 960, 560, 1500, "#ffffff", t - .05, 1);
      chip(3, 960, 470 + hop(T, 40), 560, { turn: t < .8 ? t / .8 * 6.283 : Math.sin(T * 6) * .08 });
      if (T < 21.4) {
        word("×2", 1390, 420, 330, { at: 18.62, T, fill: YELLOW, turn: .1 });
        word("DOUBLE POINTS", 960, 890, 170, { at: 18.62 + B, T, turn: -.02 }); word("KEEP IT AND BE RIGHT", 960, 120, 84, { at: 18.62 + 3 * B, T });
      }
    }
    if (u > 0) {
      [[2, 420, 560], [0, 1500, 540], [1, 960, 330]].forEach(([who, x, y], i) => { const l = land(u - i * .1); if (l) chip(who, x, y + l.dy, 620, l); });
      word("I WANT ’EM ALL!", 960, 890, 190, { at: 21.45, T, turn: .02 });
    }
    pour("#f4f2f7", (T - 21.98) / .4);
  }
  // the race: paint fills the tubes, and one of the players gets there first
  const DROPS = [22.27, 22.79, 23.33, 23.85];
  function level(i, T) {
    let v = .04;
    DROPS.forEach((t, k) => { v += [.13, .13, .12, .1][k] * (.75 + .5 * noise(i * 7 + k)) * spring((T - t - .12) / .3); });
    const r = clamp((T - 24.3) / 1.8), best = i === winner;
    return clamp(v + (best ? .58 : [.24, .33, .3, .38, .12, .3, .2, .27][i]) * (best ? r ** 2.2 : easeOut(r)), 0, .97);
  }
  function race(T) {
    bench();
    const top = 330, bottom = 960, w = 128;
    stars.forEach((s, i) => {
      const x = 211 + i * 214, y = lerp(bottom, top, level(i, T)), tube = () => { X.beginPath(); X.roundRect(x - w / 2, top - 20, w, bottom - top + 40, w / 2); };
      X.save(); shadow(26, 12, .25); X.fillStyle = "#fff"; tube(); X.fill(); noShadow(); X.clip();
      X.fillStyle = "#e9e6f0"; X.fillRect(x - w / 2, top - 30, w, bottom - top + 60);
      X.fillStyle = s.paint; X.beginPath(); X.moveTo(x - w / 2, bottom + 40);
      for (let k = 0; k <= 20; k++) X.lineTo(x - w / 2 + w * k / 20, y + Math.sin(k * .5 + T * 9 + i) * 7);
      X.lineTo(x + w / 2, bottom + 40); X.fill();
      const g = X.createLinearGradient(x - w / 2, 0, x + w / 2, 0);
      [[0, "#0003"], [.18, "#fff8"], [.3, "#fff0"], [.8, "#0000"], [1, "#0003"]].forEach(([a, c]) => g.addColorStop(a, c));
      X.fillStyle = g; X.fillRect(x - w / 2, top - 30, w, bottom - top + 60); X.restore();
      X.save(); X.strokeStyle = "#fff"; X.lineWidth = 7; tube(); X.stroke(); X.restore();
      for (const at of DROPS) { // a drop falls in on "drip", "drop", "don't you stop"
        const f = (T - at + .2) / .32, d = lerp(-160, y, f ** 1.8);
        if (f <= 0 || f >= 1) continue;
        X.save(); X.beginPath(); X.rect(0, 0, W, y + 20); X.clip(); X.fillStyle = s.paint; X.beginPath(); X.moveTo(x, d - 150);
        X.bezierCurveTo(x + 8, d - 90, x + 34, d - 60, x + 34, d - 32); X.arc(x, d - 32, 34, 0, Math.PI); X.bezierCurveTo(x - 34, d - 60, x - 8, d - 90, x, d - 150); X.fill();
        X.fillStyle = "#fff9"; X.beginPath(); X.ellipse(x - 13, d - 38, 6, 13, .3, 0, 7); X.fill(); X.restore();
      }
      chip(i, x, y - 46 + hop(T, 14, i * .5), 188, { turn: Math.sin(T * 8 + i) * .05 });
    });
    if (T > 25.86) { word("WINNER", 590, 105, 130, { at: 25.86, T }); word("TAKES ALL", 1310, 105, 130, { at: 26.1, T, fill: YELLOW }); }
    else if (T >= 24.2) word("BOTTOM TO TOP", 960, 130, 130, { at: 24.3, T, fill: PURPLE, edge: "#fff", w: .16 });
    else [["DRIP", RED], ["DROP", BLUE], ["DON’T STOP", PINK]].forEach(([s, fill], i) => { if (T >= DROPS[i] && T < (DROPS[i + 1] > 23.8 ? 24.2 : DROPS[i + 1])) word(s, 960, 130, 170, { at: DROPS[i], T, fill, edge: "#fff", w: .16 }); });
  }
  const LETTERS = [0, 440, 602, 756, 918, 1080, 1250, 1414, 1920]; // where each letter of the logo starts
  function title(T) {
    const t = T - 26.84, k = spring((T - 27) / .28) * 1.25, logo = got("logo"), z = logo.naturalWidth / 1920;
    bench(); shake(t, 26);
    for (let i = 0; i < 16; i++) {
      const x = 90 + i * 117 + (noise(i) - .5) * 70, y = i % 2 ? 150 + noise(i + 9) * 110 : 900 + noise(i + 4) * 90, c = RAINBOW[i >> 1];
      splat(i % 4, x, y, 820 + noise(i + 2) * 300, c, t - noise(i + 20) * .18, noise(i) * 6);
      drip(x, y + 90, 36, 200 + noise(i + 3) * 200, c, t - .35 - noise(i) * .3, 2.2);
    }
    if (T > 27) for (let i = 0; i < 8; i++) { // the letters bounce one after another on the sung name
      const w = T - 28.38 - i * .045, up = w > 0 ? -46 * Math.exp(-w * 5) * Math.abs(Math.sin(w * 11)) : 0, a = LETTERS[i], wide = LETTERS[i + 1] - a;
      X.save(); X.translate(960, 520 + up); X.scale(k, k); shadow(24, 16, .35); put(logo, a * z, 0, wide * z, 800 * z, a - 960, -430, wide, 800); X.restore();
    }
    swipe("One word. 392 colours. No mercy.", 960, 800, 80, { at: 28.42, T });
  }

  const SCENES = [[0, arrive], [3.36, messy], [6.24, pink], [7.22, colours], [7.76, clue], [9.86, guesses], [23 * B, versus], [26 * B, everyone], [28 * B, answer], [18.1, keep], [22.38, race], [26.84, title]];
  return (T) => {
    X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; noShadow();
    let scene = arrive;
    for (const [from, s] of SCENES) if (T >= from - 1e-6) scene = s;
    scene(T);
  };
}
