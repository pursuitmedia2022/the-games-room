// Timeline's intro film (Kevin 2026-12-25: "a small intro video setting the premise of the game up"): 38 seconds cut to the words of
// "Back to Today", starring the chips of whoever is playing. Dinner's in the oven, somebody pulls the lever, and everyone is stuck in
// the past until they've put history in order. lib/film.js plays it.
// The song is the theme with eight bars taken out of the middle (tools/sounds/timeline.py). A beat is .4918 s, the first one at .49.
// Pictures: tools/timeline-past (worlds.py home, oven, egypt, shipb, shipf, moon, seat0, seat1; pack.py) and tools/trivia-stories/hosts.js.
// TO CHANGE THE FILM: edit the scenes, then film the slow TVs' copy again (tools/timeline-past/film.mjs).
import { castOf, svgPic } from "./film.js";
import { answerChipSvg } from "./chips.js";

const W = 1600, H = 900, B = .4918, IN = .49, at = (n) => IN + n * B; // at(n) = when beat n falls
const FACE = "Gilda Display", TEXT = "Open Sans", PLUM = "#5a1f8e", INK = "#1d0a44", GOLD = "#ffd08a";
const DIR = "/brand/timeline/film/", PICS = {}; let loading = null;
const NAMES = ["home", "oven", "egypt", "shipb", "shipf", "moon", "seat0", "seat1", "swirl", "letters", "pharaoh", "viking", "gudrun", "norman", "wig", "spaceman"];
const pic = (n, src = `${DIR}${n}.webp`) => new Promise((done) => { const i = new Image(); i.onload = () => { PICS[n] = i; done(true); }; i.onerror = () => done(false); i.src = src; });

export const PAST_FILM = {
  label: "Timeline intro film", song: "backtotodaycut", length: 37.9, video: DIR + "intro.mp4", busy: 27.2,
  /** Fetch everything the film needs, while people are still in the lobby. */
  load: () => (loading ||= Promise.all([...NAMES.map((n) => pic(n)), pic("ride", "/brand/timeline/ride.webp"), ...[0, 1, 2, 3, 4].map((i) => pic("lever" + i, `/brand/timeline/lever${i}.webp`)),
    ...[0, 1, 2, 3].map((i) => svgPic(answerChipSvg(i), 120, 120).then((c) => (PICS["key" + i] = c))),
    Promise.all([document.fonts?.load(`100px "${FACE}"`), document.fonts?.load(`700 40px "${TEXT}"`)]).then(() => true, () => true)])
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
const mix = (a, b, t) => `rgb(${a.map((v, i) => Math.round(lerp(v, b[i], t))).join()})`;
const TONES = [[255, 214, 140], [255, 150, 74], [240, 82, 96], [186, 44, 150], [104, 34, 178], [62, 30, 150], [44, 22, 118]]; // the tunnel's colours, from the light outwards
const tone = (u) => { u = clamp(u) * (TONES.length - 1); const i = Math.min(TONES.length - 2, Math.floor(u)); return [TONES[i], TONES[i + 1], u - i]; };

/** stars = eight chips (the players first). hero = the one who can't leave the lever alone. */
export function director(X, stars, hero) {
  const q = X.canvas.width / W, rest = [...stars.keys()].filter((i) => i !== hero);
  const put = (img, ...a) => X.drawImage(img, ...a);
  const camera = (x, y, zoom, turn = 0) => { X.translate(W / 2, H / 2); X.scale(zoom, zoom); if (turn) X.rotate(turn); X.translate(-x, -y); };
  const shake = (t, much = 14) => { if (t >= 0 && t < .4) { const k = much * (1 - t / .4) ** 2; X.translate(Math.sin(t * 95) * k, Math.cos(t * 80) * k); } };
  const hop = (T, high = 10, off = 0) => -Math.abs(Math.sin(((T - IN) / B + off) * Math.PI)) * high; // on the beat
  const sway = (T, much = .06, off = 0) => Math.sin(((T - IN) / B / 2 + off) * Math.PI * 2) * much;
  const flash = (t, len = .3, c = "255,246,226") => { if (t >= 0 && t < len) { X.fillStyle = `rgba(${c},${.95 * (1 - t / len) ** 2})`; X.fillRect(0, 0, W, H); } };
  const dim = (a, c = "20,6,52") => { if (a > 0) { X.fillStyle = `rgba(${c},${a})`; X.fillRect(0, 0, W, H); } };

  /* ---------- words: the logo's letters ---------- */
  function word(text, x, y, size, T, from, { to = 1e9, wide = 1440, turn = 0, align = "center", slam = 1.35 } = {}) {
    const t = T - from, out = clamp((to - T) / .16); if (t < 0 || out <= 0) return;
    const k = lerp(slam, 1, easeOut(t / .26));
    X.save(); X.globalAlpha = clamp(t / .1) * out; X.translate(x, y); if (turn) X.rotate(turn); X.scale(k, k);
    X.font = `${size}px "${FACE}"`; X.textAlign = align; X.textBaseline = "alphabetic"; X.lineJoin = "round";
    const len = X.measureText(text).width; if (len > wide) X.scale(wide / len, wide / len);
    const d = Math.max(3, size * .045), s = Math.max(1.5, size * .014);
    X.strokeStyle = "rgba(26,8,64,.62)"; X.lineWidth = size * .16; X.strokeText(text, 0, d * .6);
    X.fillStyle = X.strokeStyle = PLUM; X.lineWidth = s; for (let i = d; i > 0; i -= 1.5) { X.fillText(text, 0, i); X.strokeText(text, 0, i); }
    const g = X.createLinearGradient(0, -size * .74, 0, size * .1); g.addColorStop(0, "#fffdf6"); g.addColorStop(.5, "#ffe9c4"); g.addColorStop(1, "#ffb978");
    X.fillStyle = X.strokeStyle = g; X.strokeText(text, 0, 0); X.fillText(text, 0, 0); X.restore();
  }

  /* ---------- people ---------- */
  // x, y = the middle of the chip, d = how wide it is. The chip picture is 720 x 750 with a 500 wide chip at 360, 415
  function chip(i, x, y, d, { turn = 0, sx = 1, sy = 1 } = {}) { X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); put(stars[i].chip, -d * .72, -d * .83, d * 1.44, d * 1.5); X.restore(); }
  // somebody from the past: a chip is 2 of its 5 units high, its middle .656 of the way down
  const FIG = { cx: .5, cy: .656 };
  function guest(n, x, y, d, { turn = 0, sx = 1, sy = 1 } = {}) { const g = PICS[n], h = d * 2.5, w = h * g.width / g.height; X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(sx, sy); put(g, -w * FIG.cx, -h * FIG.cy, w, h); X.restore(); }
  function flame(k, T, i, power) { // out of the bottom of the armchair
    if (power <= 0) return; const y = 322 * k, w = 46 * k * (1 + .12 * Math.sin(T * 47 + i)), h = 210 * k * power * (1 + .16 * Math.sin(T * 61 + i * 2) + .1 * Math.sin(T * 37 + i));
    for (const [a, b, c] of [[1, 1, "rgba(255,120,40,.85)"], [.68, .74, "#ffb02e"], [.36, .46, "#fff3cf"]]) { X.fillStyle = c; X.beginPath(); X.moveTo(-w * a, y); X.quadraticCurveTo(-w * a * .9, y + h * b * .5, 0, y + h * b); X.quadraticCurveTo(w * a * .9, y + h * b * .5, w * a, y); X.fill(); }
  }
  /** One armchair with its star in it. x, y = the middle of the chip, d = the chip's width. jet 0 = an ordinary armchair. */
  function seat(i, x, y, d, T, { turn = 0, jet = 0, pulled = false, bob = 0, tip = 0, sq = 1 } = {}) {
    const k = d / 211; X.save(); X.translate(x, y); if (turn) X.rotate(turn); X.scale(1, sq);
    flame(k, T, i, jet); put(jet > 0 ? PICS.ride : PICS[pulled ? "seat1" : "seat0"], -320 * k, -456 * k, 640 * k, 800 * k);
    chip(i, 0, bob, d, { turn: tip }); X.restore();
  }
  const SOFT = {}; // round soft puffs, one picture for each colour
  function soft(x, y, r, c, a) { const s = SOFT[c] ||= (() => { const e = document.createElement("canvas"); e.width = e.height = 128; const g = e.getContext("2d"), k = g.createRadialGradient(64, 64, 4, 64, 64, 64); k.addColorStop(0, `rgba(${c},1)`); k.addColorStop(.45, `rgba(${c},.72)`); k.addColorStop(1, `rgba(${c},0)`); g.fillStyle = k; g.fillRect(0, 0, 128, 128); return e; })(); const o = X.globalAlpha; X.globalAlpha = o * clamp(a); put(s, x - r, y - r, r * 2, r * 2); X.globalAlpha = o; }
  const shade = (x, y, w, a = .35) => { X.fillStyle = `rgba(24,4,44,${a})`; X.beginPath(); X.ellipse(x, y, w / 2, w * .13, 0, 0, 7); X.fill(); };
  function puff(x, y, r, t, c = "255,214,170") { if (t < 0 || t > .8) return; for (let i = 0; i < 9; i++) { const a = Math.PI * (1 + i / 8), u = easeOut(t / .8); soft(x + Math.cos(a) * r * u * 1.5, y + Math.sin(a) * r * u * .5, r * (.34 + .36 * u) * (.7 + noise(i) * .6), c, .75 * (1 - t / .8)); } }

  /* ---------- the time tunnel, moving ---------- */
  const N = 27;
  /** go = how far along it we are (rings passed), lx, ly = where the light is, light = how big it is. */
  function tunnel(go, { lx = 800, ly = 420, light = 70, bend = 1, spin = 0, dark = 0 } = {}) {
    X.fillStyle = "#100536"; X.fillRect(-W, -H, W * 3, H * 3); const f = go - Math.floor(go), id0 = Math.floor(go);
    const mid = (u) => [lerp(lx, 800, u) + Math.sin(go * .13 + u * 4) * 60 * bend * u * (1 - u) * 4, lerp(ly, 450, u) + Math.cos(go * .1 + u * 3) * 38 * bend * u * (1 - u) * 4];
    let g = X.createRadialGradient(lx, ly, light * .5, lx, ly, light * 9); g.addColorStop(0, "rgba(255,170,90,.95)"); g.addColorStop(.25, "rgba(226,60,120,.6)"); g.addColorStop(1, "rgba(90,20,168,0)"); X.fillStyle = g; X.fillRect(-W, -H, W * 3, H * 3);
    for (let n = N; n >= 0; n--) {
      const s = 1 - (n - f) / N, id = id0 + n, thick = id % 3 === 0; if (s <= 0) continue; // s = 0 at the light, 1 as it goes past us
      const r = light * .96 + 1080 * s ** 1.65, [x, y] = mid(s ** .8), [a, b, c] = tone(s * 1.18 + .06), w = (thick ? 10 + 62 * s : 3 + 17 * s);
      X.globalAlpha = clamp(s * 9); X.lineWidth = w; X.strokeStyle = mix(a, b, c); X.beginPath(); X.arc(x, y, r, 0, 7); X.stroke();
      if (w > 4) { X.lineWidth = w * .3; X.strokeStyle = mix(a.map((v) => Math.min(255, v + 62)), b.map((v) => Math.min(255, v + 62)), c); X.beginPath(); X.arc(x, y, r - w * .12, 0, 7); X.stroke(); }
    }
    X.globalAlpha = 1; X.lineCap = "round";
    for (let i = 0; i < 34; i++) { const p = (noise(i) + go * (.055 + noise(i + 5) * .03)) % 1, a = noise(i + 50) * 6.283 + spin, d0 = light + 30 + p ** 2.6 * 1150, d1 = d0 + 16 + p * p * 190; X.strokeStyle = ["#ffd98a", "#ff8a5a", "#ff7ad0", "#ffe9bd"][i % 4]; X.globalAlpha = clamp(p * 4) * .9; X.lineWidth = 1.5 + p * p * 7; X.beginPath(); X.moveTo(lx + Math.cos(a) * d0, ly + Math.sin(a) * d0 * .9); X.lineTo(lx + Math.cos(a + .05) * d1, ly + Math.sin(a + .05) * d1 * .9); X.stroke(); }
    X.globalAlpha = 1; g = X.createRadialGradient(lx, ly, 0, lx, ly, light * 1.5); g.addColorStop(0, "#fffaf0"); g.addColorStop(.6, "#fff1d4"); g.addColorStop(.72, "rgba(255,214,140,.8)"); g.addColorStop(1, "rgba(255,160,90,0)"); X.fillStyle = g; X.beginPath(); X.arc(lx, ly, light * 1.5, 0, 7); X.fill();
    dim(dark);
  }
  const vortex = (x, y, d, turn, a = 1) => { X.save(); X.globalAlpha = a; X.translate(x, y); X.rotate(turn); put(PICS.swirl, -d / 2, -d / 2, d, d); X.restore(); };

  /* ---------- tonight ---------- */
  const PULL = at(10), GO = at(11), DROP = 7.76;
  function smoke(x, y, T, n, much, c = "236,226,240") { for (let i = 0; i < n; i++) { const p = (T * (.42 + noise(i) * .2) + noise(i + 3)) % 1; soft(x + (noise(i + 8) - .5) * 170 + Math.sin(p * 5 + i) * 34, y - p * 420, 44 + p * 150 * (.6 + noise(i + 1)), c, .42 * Math.sin(p * Math.PI) * much); } }
  function oven(T) {
    const t = T, k = ease(t / 2.6); X.save(); camera(800, lerp(430, 450, k), lerp(1.12, 1, k)); put(PICS.oven, 0, 0, W, H);
    X.save(); X.globalCompositeOperation = "screen"; const g = X.createRadialGradient(800, 412, 20, 800, 412, 420), a = .3 + .07 * Math.sin(T * 5); g.addColorStop(0, `rgba(255,150,50,${a})`); g.addColorStop(1, "rgba(255,120,40,0)"); X.fillStyle = g; X.fillRect(300, 0, 1000, 900); X.restore();
    X.fillStyle = "#ff9a4a"; X.font = `700 40px "${TEXT}"`; X.textAlign = "center"; X.textBaseline = "middle"; X.fillText(T % .98 < .6 ? "6:30" : "6 30", 800, 115); X.restore();
    word("Dinner’s in the oven", 800, 806, 116, T, at(0), { to: at(4) - .02 });
  }
  // eight armchairs on the rug: x, y of the chip, its width. The hero is in the middle of the front row
  const SPOT = []; { const f = [[380, 640], [610, 652], [150, 622], [840, 640]], b = [[265, 470], [495, 480], [725, 474], [935, 462]], o = [hero, ...rest]; [f[1], f[0], f[3], f[2], b[1], b[2], b[0], b[3]].forEach(([x, y], n) => { SPOT[o[n]] = { x, y, d: y > 560 ? 104 : 82, front: y > 560 }; }); }
  const order = [...stars.keys()].sort((a, b) => SPOT[a].y - SPOT[b].y), me = SPOT[hero], HOLE = [1010, 300];
  function hands(T) { const x = .5722 * W, y = .1925 * H, r = 41, h = (a, l, w) => { X.strokeStyle = INK; X.lineWidth = w; X.lineCap = "round"; X.beginPath(); X.moveTo(x, y); X.lineTo(x + Math.sin(a) * l, y - Math.cos(a) * l); X.stroke(); }; const m = T > GO ? -((T - GO) ** 2) * 9 : 0; h(3.4 + m / 12, r * .5, 7); h(3.14 + m, r * .82, 4); } // half past six, and then it all goes backwards
  function lounge(T) {
    const t = T - at(4), z = ease((T - at(7.4)) / .75), away = ease((T - GO) / .8), u = T - GO;
    X.save(); shake(T - PULL, 16); if (u > 0 && u < 1.9) { const k = 5 * clamp(u); X.translate(Math.sin(T * 71) * k, Math.cos(T * 63) * k); }
    const zoom = lerp(lerp(1.0, 1.05, clamp(t / 1.7)), 2.5, z * (1 - away)); camera(lerp(800, me.x + 20, z * (1 - away)), lerp(450, me.y - 10, z * (1 - away)), Math.max(1, zoom));
    put(PICS.home, 0, 0, W, H); hands(T);
    if (u > 0) { const g = easeOut(u / .9), d = 640 * g * (1 + .02 * Math.sin(T * 12)); X.save(); X.globalCompositeOperation = "screen"; const h = X.createRadialGradient(...HOLE, 40, ...HOLE, d * 1.1 + 1); h.addColorStop(0, "rgba(255,150,90,.8)"); h.addColorStop(.4, "rgba(220,60,170,.45)"); h.addColorStop(1, "rgba(90,30,180,0)"); X.fillStyle = h; X.fillRect(-100, -100, W + 200, H + 200); X.restore(); vortex(...HOLE, d, -T * 5); }
    order.forEach((i, n) => {
      const s = SPOT[i], turnTo = order.length - 1 - n, leave = GO + .55 + turnTo * .17, v = T - leave, foot = s.y + 338 * s.d / 211;
      if (v > .62) return;
      if (v < 0) {
        shade(s.x, foot - 6, s.d * 1.5, .4); const lift = u > 0 ? easeOut(u / .5) * 16 + Math.sin(T * 17 + i) * 5 : 0, nosy = i !== hero && T > PULL ? sway(T, .1, i) : 0, peek = i === hero ? ease((T - at(8)) / .4) * -.2 : i !== hero && T < PULL ? sway(T, .05, i % 2 ? .5 : 0) : 0;
        seat(i, s.x, s.y - lift, s.d, T, { pulled: i === hero && T >= PULL, jet: u > 0 ? clamp(u / .4) * .7 : 0, bob: hop(T, i === hero && z > 0 ? 3 : 6, i % 2 ? .5 : 0) * (s.d / 104), tip: peek + nosy, turn: u > 0 ? Math.sin(T * 13 + i) * .04 : 0 });
      } else { const p = ease(v / .62), a = p * 2.2, dx = s.x - HOLE[0], dy = s.y - 20 - HOLE[1], r = 1 - p; seat(i, HOLE[0] + (dx * Math.cos(a) - dy * Math.sin(a) * .8) * r, HOLE[1] + (dy * Math.cos(a) + dx * Math.sin(a) * .8) * r, s.d * lerp(1, .06, p), T, { jet: 1, turn: p * 5 }); }
    });
    X.restore();
    word("Nobody touch the lever", 800, 852, 104, T, at(4) + .06, { to: at(8) });
    const n = stars[hero].name || "You"; word(`${n} touched the lever`, 800, 852, 104, T, PULL + .05, { to: at(13.6), wide: 1300 });
    flash(T - at(4), .16); if (T > 7.2) dim(easeIn((T - 7.2) / .56), "255,240,214");
  }

  /* ---------- the past ---------- */
  function beams(T, x, y) { X.save(); X.globalCompositeOperation = "screen"; for (let i = 0; i < 6; i++) { const a = Math.PI * .5 + (i - 2.5) * .36 + Math.sin(T * 2.1 + i) * .22, c = ["255,90,190", "120,110,255", "60,220,255", "255,190,70", "255,90,190", "140,255,160"][(i + Math.floor((T - IN) / B)) % 6], g = X.createLinearGradient(x, y, x + Math.cos(a) * 900, y + Math.sin(a) * 900); g.addColorStop(0, `rgba(${c},.5)`); g.addColorStop(1, `rgba(${c},0)`); X.fillStyle = g; X.beginPath(); X.moveTo(x, y); X.lineTo(x + Math.cos(a - .09) * 950, y + Math.sin(a - .09) * 950); X.lineTo(x + Math.cos(a + .09) * 950, y + Math.sin(a + .09) * 950); X.fill(); } X.restore(); }
  function mirror(x, y, r, T) { // Pharaoh's disco ball
    X.strokeStyle = "#ffe9c4"; X.lineWidth = 3; X.beginPath(); X.moveTo(x, -20); X.lineTo(x, y - r); X.stroke(); X.save(); X.beginPath(); X.arc(x, y, r, 0, 7); X.clip();
    for (let j = -5; j < 5; j++) for (let i = -8; i < 8; i++) { const la = (j + .5) * .3, yy = Math.sin(la) * r, lo = ((i + (T * 1.6) % 1) * .2), xx = Math.sin(lo) * Math.cos(la) * r, l = noise(i - Math.floor(T * 1.6) + j * 17); if (Math.abs(lo) > 1.57) continue; X.fillStyle = mix([92, 60, 170], [255, 246, 230], l * (.55 + .45 * Math.cos(lo - .5))); X.fillRect(x + xx - r * .11 * Math.cos(lo) - .5, y + yy - r * .15, r * .22 * Math.cos(lo), r * .28 * Math.max(.3, Math.cos(la))); } X.restore();
  }
  function egypt(T) {
    const t = T - DROP; X.save(); [0, .1, .2, .3].forEach((d) => shake(t - .18 - d, 9)); camera(800, lerp(440, 455, ease(t / 2)), lerp(1.08, 1, ease(t / 2))); put(PICS.egypt, 0, 0, W, H); beams(T, 1120, 170);
    const X0 = [120, 268, 410, 556, 700, 1430, 1530, 60], land = [...rest.slice(0, 2), hero, ...rest.slice(2)];
    land.forEach((i, n) => { const x = X0[n], y = 690 + (n % 2) * 34 - (n > 4 ? 40 : 0), when = .1 + n * .05, v = t - when, d = n > 4 ? 92 : 112, foot = y + 338 * d / 211, p = clamp(v / .16); if (v < 0) return; shade(x, foot - 8, d * 1.5 * p, .3); const sq = v > .16 ? 1 - .16 * Math.exp(-(v - .16) * 9) * Math.cos((v - .16) * 26) : 1.1; seat(i, x, lerp(-300, y, p * p) + (1 - sq) * 200, d, T, { bob: v > .4 ? hop(T, 9, n % 2 ? .5 : 0) : 0, turn: (n % 2 ? 1 : -1) * .07 * clamp(v / .16), tip: Math.sin(T * 9 + n) * .22 * Math.exp(-v * 1.4), sq }); puff(x, foot - 4, d * .8, v - .16); });
    const u = spring((t - .12) / .4), b = (T - IN) / B, side = Math.sin(b * Math.PI) ; mirror(1120, lerp(-90, 128, easeOut(t / .4)), 66, T);
    shade(1090 + side * 46, 818, 300, .35); if (t > .12) guest("pharaoh", 1090 + side * 46, lerp(1180, 660, u) + hop(T, 46), 290, { turn: side * .2, sx: 1 - Math.abs(Math.sin(b * Math.PI)) * .05 });
    X.restore(); word("2560 BC", 470, 250, 165, T, DROP + .2); flash(t, .3);
  }
  const VIK = at(18.76); // "the Vikings"
  function longship(T) {
    const t = T - VIK, x = lerp(-700, 860, easeOut(t / .75)) + t * 46, y = 500 + Math.sin(T * 3.2) * 16, k = 1180 / 1800, roll = Math.sin(T * 3.2 + 1) * .035;
    tunnel(T * 5.5, { lx: 1290, ly: 260, light: 60 });
    const f = [[1390, 610, 100], [1240, 755, 116], [1475, 780, 92]]; [hero, rest[0], rest[1]].forEach((i, n) => { const [a, b, d] = f[n]; seat(i, a + t * 34 + Math.sin(T * 5 + n) * 12, b + Math.cos(T * 4 + n * 2) * 14, d, T, { jet: .9, turn: .12 + Math.sin(T * 6 + n) * .05, tip: -.22 }); });
    X.save(); X.translate(x, y); X.rotate(roll); X.scale(k, k); put(PICS.shipb, -900, -700, 1800, 1400);
    [["viking", -330], ["gudrun", -110], ["viking", 118], ["gudrun", 345]].forEach(([n, a], j) => guest(n, a, -14 + hop(T, 38, j % 2 ? .5 : 0) + Math.abs(a) * -.05, 205, { turn: sway(T, .1, j * .5), sx: j % 3 ? 1 : -1 })); put(PICS.shipf, -900, -700, 1800, 1400); X.restore();
    for (let i = 0; i < 9; i++) { const p = (t - .5 - i * .13) / 1.1; if (p < 0 || p > 1) continue; const s = 20 + noise(i) * 26, hx = x - 260 + noise(i + 4) * 620 + p * 120, hy = y - 150 - p * 300 - noise(i + 2) * 60; X.save(); X.globalAlpha = Math.sin(p * Math.PI) ** .5; X.translate(hx, hy); X.rotate(Math.sin(T * 5 + i) * .25); X.scale(s / 16, s / 16); X.fillStyle = i % 2 ? "#ff5a8e" : "#ff8fb4"; X.beginPath(); X.moveTo(0, 14); X.bezierCurveTo(-22, -2, -14, -18, 0, -7); X.bezierCurveTo(14, -18, 22, -2, 0, 14); X.fill(); X.restore(); }
    word("AD 793", 420, 210, 170, T, VIK + .1, { to: at(20.9) }); word("Call me!", 430, 214, 150, T, at(21), { turn: -.05 }); flash(t, .16);
  }
  const YEARS = ["776 BC", "1215", "44 BC", "1492", "AD 79", "1789", "1912", "1066"];
  function lost(T, from) {
    const t = T - from; tunnel(T * 1.7, { lx: 800, ly: 380, light: 44, bend: 1.6 }); X.save();
    YEARS.forEach((y, i) => { const p = (t * .24 + noise(i + 2)) % 1, a = i * .785 + t * .35, r = 120 + p * 900; X.save(); X.globalAlpha = Math.sin(p * Math.PI) * .8; X.translate(800 + Math.cos(a) * r, 380 + Math.sin(a) * r * .62); X.rotate(Math.sin(t * 1.3 + i) * .3); X.font = `${28 + p * 74}px "${FACE}"`; X.textAlign = "center"; X.fillStyle = "#ffe3b8"; X.fillText(y, 0, 0); X.restore(); });
    [...rest, hero].forEach((i, m) => { const n = (m + 1) % 8, a = n * .785 + t * .3 + .5, rx = n ? 590 : 0, x = 800 + Math.cos(a) * rx, y = n ? 360 + Math.sin(a) * 205 : 370, d = n ? 82 + Math.sin(a) * 20 : 150; seat(i, x, y + Math.sin(T * 1.9 + n) * 12, d, T, { jet: .3, turn: Math.sin(T * 1.2 + n * 1.7) * .22, tip: .25 + Math.sin(T * 1.5 + n) * .1 }); if (n < 4) for (let k = 0; k < 3; k++) { const p = (t * .55 + k / 3 + n * .2) % 1; X.save(); X.globalAlpha = Math.sin(p * Math.PI); X.font = `${d * (.22 + p * .3)}px "${FACE}"`; X.fillStyle = "#fff6e2"; X.fillText("z", x + d * (.5 + p * .7) + Math.sin(p * 6) * 8, y - d * (.45 + p * .9)); X.restore(); } });
    X.restore(); word("Stuck in the past", 800, 838, 138, T, from + .06); flash(t, .16);
  }
  function burning(T, from) {
    const t = T - from; X.save(); camera(800, 440, 1.02 + t * .05); X.translate(Math.sin(T * 60) * 2.5, 0); put(PICS.oven, 0, 0, W, H); X.save(); X.globalCompositeOperation = "screen"; const g = X.createRadialGradient(800, 412, 30, 800, 412, 640), a = .62 + .2 * Math.sin(T * 23) * Math.sin(T * 9); g.addColorStop(0, `rgba(255,96,24,${a})`); g.addColorStop(1, "rgba(255,60,20,0)"); X.fillStyle = g; X.fillRect(0, 0, W, H); X.restore();
    smoke(800, 330, T + 5, 26, 1.5, "74,52,92"); smoke(800, 290, T, 12, 1, "210,190,214"); X.fillStyle = T % .3 < .18 ? "#ff5a3a" : "#5a1410"; X.font = `700 40px "${TEXT}"`; X.textAlign = "center"; X.textBaseline = "middle"; X.fillText("9:55", 800, 115); X.restore();
    word("And dinner’s still in the oven", 800, 806, 110, T, from + .04); flash(t, .14);
  }

  /* ---------- the way home ---------- */
  const EVENTS = [["The Moon landing", "1969"], ["The Great Fire of London", "1666"], ["The Battle of Hastings", "1066"], ["The Great Pyramid", "2560 BC"]], SORT = at(33), LEVER = at(37);
  const WHERE = [[0, 1, 2, 3], [3, 1, 2, 0], [3, 2, 1, 0]]; // slot of each tile: as dealt, after one swap, after two
  function rule(T, from) {
    const t = T - from; tunnel(T * 1.4, { lx: 800, ly: 330, light: 40, dark: .42 });
    EVENTS.forEach(([name, year], i) => {
      const u = spring((t - .08 - i * .07) / .32), s1 = ease((T - SORT) / .36), s2 = ease((T - at(34)) / .36), slot = lerp(lerp(WHERE[0][i], WHERE[1][i], s1), WHERE[2][i], s2), y = 262 + slot * 104, moving = (WHERE[0][i] !== WHERE[1][i] && s1 > 0 && s1 < 1) || (WHERE[1][i] !== WHERE[2][i] && s2 > 0 && s2 < 1), side = moving ? Math.sin((s2 > 0 && s2 < 1 ? s2 : s1) * Math.PI) * (i < 2 ? 46 : -46) : 0, lit = clamp((T - at(35) - slot * .06) / .2), out = easeIn((T - at(36.2) - slot * .04) / .4);
      X.save(); X.translate(lerp(800, 800, u) + side + (i % 2 ? 1 : -1) * lerp(1300, 0, u) + out * -1500, y); X.fillStyle = "rgba(8,2,30,.4)"; X.beginPath(); X.roundRect(-400, -36, 800, 92, 20); X.fill(); const g = X.createLinearGradient(0, -46, 0, 46); g.addColorStop(0, "#4a2496"); g.addColorStop(1, "#28105e"); X.fillStyle = g; X.beginPath(); X.roundRect(-400, -46, 800, 92, 20); X.fill(); X.strokeStyle = lit ? "#ffe3a6" : "rgba(240,200,130,.8)"; X.lineWidth = lit ? 4 : 2.5; X.stroke();
      put(PICS["key" + i], -382, -34, 68, 68); X.textBaseline = "middle"; X.textAlign = "left"; X.font = `700 34px "${TEXT}"`; X.fillStyle = "#fff6e4"; X.fillText(name, -290, 2); if (lit) { X.globalAlpha = lit; X.textAlign = "right"; X.font = `44px "${FACE}"`; X.fillStyle = GOLD; X.fillText(year, 372, 4); } X.restore();
    });
    word("Put history in order", 800, 150, 112, T, from + .06, { to: at(36.3) });
    const l = T - at(36.1); if (l > 0) { const u = spring(l / .32), f = clamp(Math.floor((T - LEVER) / .045), 0, 4), s = 860; X.save(); shake(T - LEVER - .16, 18); put(PICS["lever" + f], 800 - s / 2, lerp(980, 120, u), s, s * 820 / 780); X.restore(); word("Then pull the lever", 800, 180, 122, T, at(36.3)); }
    flash(t, .16); if (T > 19.2) dim(easeIn((T - 19.2) / .2), "255,240,214");
  }
  const fleet = (T, spots, o = {}) => spots.forEach(([i, x, y, d], n) => seat(i, x + Math.sin(T * 2.3 + n * 2) * 12, y + Math.cos(T * 2.9 + n) * 12, d, T, { jet: 1, turn: Math.sin(T * 2.1 + n) * .07, tip: sway(T, .07, n * .3), ...o }));
  const SIX = 19.6, FIRE = 21.58, MOON = 23.56, RACE = at(52), BACK = 28.42, LEAP = 31.72, TITLE = 33.42;
  const quit = (T, when) => easeIn((T - when) / .42); // everybody clears off
  function arrow(x, y, a, s = 1) { X.save(); X.translate(x, y); X.rotate(a); X.scale(s, s); X.lineCap = "butt"; X.strokeStyle = "#e8b878"; X.lineWidth = 8; X.beginPath(); X.moveTo(-150, 0); X.lineTo(0, 0); X.stroke(); X.fillStyle = "#dfe6ee"; X.beginPath(); X.moveTo(26, 0); X.lineTo(-10, -13); X.lineTo(-10, 13); X.fill(); X.fillStyle = "#ff5a6e"; for (const d of [-1, 1]) { X.beginPath(); X.moveTo(-160, 0); X.lineTo(-108, 0); X.lineTo(-126, d * 18); X.lineTo(-172, d * 18); X.fill(); } X.restore(); }
  function hastings(T) {
    const t = T - 19.4, away = quit(T, 21.08); tunnel(T * 4, { lx: 520, ly: 300, light: 52 }); dim(.12, "20,70,40");
    for (let i = 0; i < 16; i++) { const p = ((T - 19.5) * 1.15 + noise(i)) % 1; if (T < 19.55) break; arrow(lerp(1750, -200, p) + noise(i + 4) * 300, lerp(-80, 760, p) + (noise(i + 9) - .5) * 900 + Math.sin(p * 3.1) * -160, Math.PI * .86 - .22 * (.5 - p), .55 + noise(i + 2) * .5); }
    X.save(); X.translate(-away * 1100, -away * 420); const hx = 430, hy = 560, d = 190, w = Math.sin(T * 4) * .05; seat(hero, hx, hy, d, T, { jet: 1, turn: w, tip: T > 20.2 ? Math.sin(T * 26) * .06 : 0 }); [[19.95, 74, -196, 2.5], [20.24, -58, -226, 2.35], [20.56, 128, -60, 2.7]].forEach(([when, ax, ay, a]) => { const v = T - when; if (v > -.18) { const p = clamp(1 + v / .18); arrow(hx + ax + (1 - p) * 900, hy + ay - (1 - p) * 420, a + (v > 0 ? Math.sin(v * 60) * .12 * Math.exp(-v * 9) : 0), .74); } }); X.restore();
    fleet(T, [[rest[2], 140 - away * 600, 720, 96], [rest[3], 800 - away * 1200, 590, 84]]);
    const u = spring((T - SIX) / .34); if (T > SIX) guest("norman", 1160, lerp(1300, 590, u) + hop(T, 22), 330, { turn: sway(T, .07) - away * .3 });
    word("1066", 1150, 250, 230, T, SIX); word("Not here!", 760, 850, 132, T, 20.9, { turn: -.03 }); flash(t, .24);
  }
  function tongue(x, y, w, h, T, i) { const s = Math.sin(T * 9 + i * 1.7) * w * .22, k = 1 + .18 * Math.sin(T * 13 + i * 2.3); for (const [a, c] of [[1, "#ff4a1c"], [.7, "#ff8a1e"], [.4, "#ffd34a"]]) { X.fillStyle = c; X.beginPath(); X.moveTo(x - w * a, y); X.bezierCurveTo(x - w * a * 1.1, y - h * a * k * .5, x - w * a * .2 + s, y - h * a * k * .55, x + s * 1.6, y - h * a * k); X.bezierCurveTo(x + w * a * .35 + s, y - h * a * k * .5, x + w * a * 1.1, y - h * a * k * .4, x + w * a, y); X.fill(); } }
  function fire(T) {
    const t = T - 21.5, away = quit(T, 23.1); tunnel(T * 4, { lx: 1080, ly: 300, light: 52 }); dim(.2, "120,20,0");
    for (let i = 0; i < 17; i++) tongue(i * 104 - 30, 930, 86, 250 + noise(i) * 170, T, i + 9);
    X.save(); X.translate(away * 1100, -away * 420); seat(hero, 1180, 520, 190, T, { jet: 1, turn: Math.sin(T * 4) * .05, tip: Math.sin(T * 22) * .05 }); X.restore(); fleet(T, [[rest[4], 800 + away * 900, 600, 84], [rest[5], 1470 + away * 500, 690, 96]]);
    const u = spring((T - FIRE) / .34), y = lerp(1300, 560, u) + hop(T, 22), a = sway(T, .08) + away * .3; if (T > FIRE) { X.save(); X.translate(440, y); X.rotate(a); X.translate(-440, -y); smoke(440, y - 210, T, 8, .9, "60,40,76"); X.restore(); guest("wig", 440, y, 330, { turn: a }); X.save(); X.translate(440, y); X.rotate(a); [[-66, 78], [4, 118], [70, 84]].forEach(([dx, h], i) => tongue(dx, -188 + Math.abs(dx) * .45, 30, h, T, i)); X.restore(); }
    for (let i = 0; i < 17; i++) tongue(i * 104 + 20, 960, 80, 150 + noise(i + 30) * 110, T, i); word("1666", 450, 250, 230, T, FIRE); word("Not here!", 840, 850, 132, T, 22.88, { turn: .03 }); flash(t, .24);
  }
  function luna(T) {
    const t = T - 23.48, z = ease(t / 2.6); tunnel(T * 2.2, { lx: 830, ly: 330, light: 54 }); X.save(); X.translate(1180, 900); X.rotate(-t * .09); const m = lerp(880, 960, z); put(PICS.moon, -m / 2, -m / 2, m, m); X.restore();
    X.save(); X.translate(1390, 470); X.rotate(.12); X.strokeStyle = "#f4f6fa"; X.lineWidth = 8; X.beginPath(); X.moveTo(0, 70); X.lineTo(0, -190); X.stroke(); X.fillStyle = "#ffb52e"; X.beginPath(); X.moveTo(0, -190); for (let i = 0; i <= 12; i++) X.lineTo(i * 13, -190 + Math.sin(i * .7 + T * 5) * 7); for (let i = 12; i >= 0; i--) X.lineTo(i * 13, -96 + Math.sin(i * .7 + T * 5) * 7); X.fill(); X.restore();
    const u = spring((T - MOON) / .4), y = lerp(-260, 470, u) - Math.abs(Math.sin(t * 1.7)) * 46; if (T > MOON) guest("spaceman", 1100 + t * 22, y, 300, { turn: -.2 + Math.sin(t * 1.5) * .22 });
    fleet(T, [[rest[0], 190, 760, 92], [rest[6], 735, 610, 84], [hero, 420, 570, 178]]); word("1969", 480, 270, 230, T, MOON); word("So near!", 620, 850, 132, T, 24.84); flash(t, .24);
  }
  // everybody for the light
  const LANE = [...stars.keys()].map((n) => ({ x: 170 + n * 180, y: [640, 545, 665, 560, 672, 548, 650, 552][n] })), laneOf = (i) => (i === hero ? 3 : rest.indexOf(i) + (rest.indexOf(i) >= 3 ? 1 : 0));
  function race(T) {
    const t = T - RACE; tunnel(T * 7, { lx: 800, ly: 330, light: lerp(56, 84, ease(t / 2.4)) }); word("Today", 800, 350, 58, T, RACE, { slam: 1 });
    order.slice().sort((a, b) => LANE[laneOf(a)].y - LANE[laneOf(b)].y).forEach((i) => { const l = LANE[laneOf(i)], u = easeOut((t - laneOf(i) * .03) / .5), push = Math.sin(T * 1.7 + laneOf(i) * 2.1) * 40; seat(i, l.x, lerp(1250, l.y, u) - push, 124 - push * .12, T, { jet: 1.1, turn: (l.x - 800) * -.00018 + Math.sin(T * 5 + i) * .03, tip: sway(T, .06, i % 2 ? .5 : 0) }); });
    word("First one home wins", 800, 190, 118, T, at(53)); flash(t, .2);
  }
  const GATES = [["1989", 28.44], ["1999", 29.42], ["2009", 30.4], ["2019", 31.38]];
  function home(T) {
    const t = T - BACK, near = ease(t / 3.4), leap = T - LEAP, go = T * 9 + Math.max(0, leap) ** 2 * 7, light = lerp(74, 150, near) + easeIn(leap / 1.55) * 1500, lx = 800 + Math.sin(t * 1.1) * 60 * (1 - near), ly = 350;
    X.save(); if (leap > 0) { const k = 7 * clamp(leap); X.translate(Math.sin(T * 70) * k, Math.cos(T * 62) * k); } tunnel(go, { lx, ly, light });
    GATES.forEach(([y, when]) => { const p = (T - when + .1) / 1.15; if (p < 0 || p > 1) return; const k = .16 + p ** 2.4 * 4.4, side = y === "1989" || y === "2009" ? -1 : 1; X.save(); X.globalAlpha = clamp(p * 6) * clamp((1 - p) * 5); X.translate(lerp(lx, 800 + side * 1000, p ** 2), lerp(ly, 300, p)); X.scale(k, k); X.font = `120px "${FACE}"`; X.textAlign = "center"; X.textBaseline = "middle"; X.lineJoin = "round"; X.strokeStyle = "rgba(40,12,90,.7)"; X.lineWidth = 14; X.strokeText(y, 0, 0); X.fillStyle = "#fff1d4"; X.fillText(y, 0, 0); X.restore(); });
    const pack = rest.slice(0, 6); pack.forEach((i, n) => { const x = [190, 1410, 330, 1270, 90, 1510][n], y = [610, 620, 480, 470, 440, 450][n], d = [120, 120, 92, 92, 76, 76][n], back = easeIn(leap / 1.1) * 500; seat(i, x + Math.sin(T * 2.2 + n) * 20 + (x - 800) * back * .001, y + Math.cos(T * 2.7 + n) * 18 + back, d, T, { jet: 1.1, turn: (x - 800) * -.0002 + Math.sin(T * 4 + n) * .04, tip: sway(T, .07, n * .5) }); });
    const up = easeIn(leap / 1.5), crouch = leap < 0 ? ease((T - LEAP + .3) / .3) : 1 - easeOut(leap / .2); X.globalAlpha = 1; seat(hero, lerp(800 + Math.sin(t * 1.7) * 70 * (1 - ease((T - 31) / .7)), lx, up), lerp(620 + Math.cos(t * 2.2) * 14 + crouch * 34, ly + 10, up), lerp(182, 16, up), T, { jet: leap > 0 ? 2 : 1.2, turn: Math.sin(t * 1.7 + 1.2) * .09 * (1 - up), tip: sway(T, .06) }); X.restore();
    word("Back to today", 800, 862, 128, T, BACK + .08, { to: at(63.4) }); word("One more jump", 800, 862, 128, T, LEAP, { to: 32.9 }); flash(t, .22); if (leap > .9) dim(ease((leap - .9) / .7), "255,247,230");
  }
  function title(T) {
    const t = T - TITLE, beat = [TITLE, 33.95, 34.4, 34.86].reduce((k, w) => k + (T > w ? .07 * Math.exp(-(T - w) * 6) : 0), 1), turn = -t * .5 - 2.4 * (1 - easeOut(t / 1.2));
    tunnel(T * 2.4, { lx: 800, ly: 400, light: 60, dark: .5 });
    const ring = [...stars.keys()], place = (i) => { const a = i / 8 * 6.283 + t * .42 - .8, u = easeOut((t - .1) / .9); return { i, a, x: 800 + Math.cos(a) * 685 * u, y: 405 + Math.sin(a) * 285 * u, d: 88 + Math.sin(a) * 22 }; };
    ring.map(place).forEach((p) => seat(p.i, p.x, p.y, p.d, T, { jet: .8, turn: Math.cos(p.a) * .16, tip: sway(T, .1, p.i * .5) }));
    vortex(800, 400, 640 * beat * lerp(.3, 1, spring(t / .45)), turn);
    const l = spring((t - .02) / .3), s = 1060 * lerp(1.7, 1, l) * (1 + (beat - 1) * .4); X.save(); X.globalAlpha = clamp(t / .08); put(PICS.letters, 800 - s / 2, 400 - s * .28125 , s, s * .5625); X.restore();
    word("Get home before dinner burns", 800, 836, 74, T, 34.86, { slam: 1.12 }); flash(t, .36, "255,247,230"); if (T > 37.3) dim(ease((T - 37.3) / .55));
  }

  const SLUMBER = 13.66, RULE = at(30.4), CENTURY = 11.62;
  return (T) => {
    X.setTransform(q, 0, 0, q, 0, 0); X.globalAlpha = 1; X.imageSmoothingQuality = "high";
    if (T < at(4)) oven(T); else if (T < DROP) lounge(T); else if (T < VIK) egypt(T); else if (T < CENTURY) longship(T); else if (T < SLUMBER) lost(T, CENTURY); else if (T < RULE) burning(T, SLUMBER);
    else if (T < 19.4) rule(T, RULE); else if (T < 21.5) hastings(T); else if (T < 23.48) fire(T); else if (T < RACE) luna(T); else if (T < BACK) race(T); else if (T < TITLE) home(T); else title(T);
  };
}
